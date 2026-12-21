package com.hmouaziz.transcriptdownloads

import android.content.ContentResolver
import android.content.ContentUris
import android.content.ContentValues
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.DocumentsContract
import android.provider.MediaStore
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Checks destination names and writes new exports; never overwrites existing documents. */
class TranscriptDownloadsModule : Module() {
  companion object { private val saveLock = Any() }

  override fun definition() = ModuleDefinition {
    Name("TranscriptDownloads")
    Constants("supported" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q))

    AsyncFunction("saveOnceAsync") { name: String, mimeType: String, text: String, folder: String? ->
      synchronized(saveLock) {
        require(name.isNotBlank() && name.toByteArray(Charsets.UTF_8).size <= 240 &&
          name.none { it == '/' || it == '\\' || it.code < 32 } && !name.startsWith('.')) {
          "Invalid transcript filename."
        }
        require(mimeType in setOf("text/plain", "text/csv", "application/json", "text/vtt", "application/x-subrip")) {
          "Unsupported transcript format."
        }
        val bytes = text.toByteArray(Charsets.UTF_8)
        require(bytes.size <= 8 * 1024 * 1024) { "Transcript exceeds the download size limit." }
        val resolver = requireNotNull(appContext.reactContext) { "App context unavailable." }.contentResolver
        if (folder != null) saveToFolder(resolver, Uri.parse(folder), name, mimeType, bytes)
        else saveToDownloads(resolver, name, mimeType, bytes)
      }
    }
  }

  // Recognise old timestamp-counter and Android numbered suffixes as existing copies.
  private fun matches(existing: String, name: String): Boolean {
    if (existing == name) return true
    val dot = name.lastIndexOf('.')
    if (dot <= 0) return false
    return Regex("^" + Regex.escape(name.substring(0, dot)) +
      "(?: \\(\\d+(?:-\\d+)?\\))+" + Regex.escape(name.substring(dot)) + "$").matches(existing)
  }

  private fun receipt(name: String, uri: Uri, existing: Boolean) =
    mapOf("name" to name, "uri" to uri.toString(), "existing" to existing)

  private fun saveToDownloads(resolver: ContentResolver, name: String, mime: String, bytes: ByteArray): Map<String, Any> {
    check(Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) { "Saving directly to Downloads requires Android 10 or newer." }
    val collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI
    val path = Environment.DIRECTORY_DOWNLOADS + "/Relay/"
    requireNotNull(resolver.query(collection,
      arrayOf(MediaStore.MediaColumns._ID, MediaStore.MediaColumns.DISPLAY_NAME),
      "(${MediaStore.MediaColumns.RELATIVE_PATH} = ? OR ${MediaStore.MediaColumns.RELATIVE_PATH} = ?) AND ${MediaStore.MediaColumns.IS_PENDING} = 0",
      arrayOf(path, path.trimEnd('/')), null)) { "Could not check existing downloads." }.use { cursor ->
      while (cursor.moveToNext()) {
        val existingName = cursor.getString(1) ?: continue
        if (matches(existingName, name)) return receipt(existingName, ContentUris.withAppendedId(collection, cursor.getLong(0)), true)
      }
    }
    val values = ContentValues().apply {
      put(MediaStore.MediaColumns.DISPLAY_NAME, name)
      put(MediaStore.MediaColumns.MIME_TYPE, mime)
      put(MediaStore.MediaColumns.RELATIVE_PATH, path)
      put(MediaStore.MediaColumns.IS_PENDING, 1)
    }
    val uri = requireNotNull(resolver.insert(collection, values)) { "Could not create a file in Downloads." }
    try {
      requireNotNull(resolver.openOutputStream(uri, "w")) { "Could not open the download." }.use { it.write(bytes) }
      check(resolver.update(uri, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null) == 1) {
        "Could not finish the download."
      }
      return receipt(displayName(resolver, uri, name), uri, false)
    } catch (error: Exception) {
      try { resolver.delete(uri, null, null) } catch (_: Exception) { }
      throw error
    }
  }

  private fun saveToFolder(resolver: ContentResolver, tree: Uri, name: String, mime: String, bytes: ByteArray): Map<String, Any> {
    require(tree.scheme == "content" && DocumentsContract.isTreeUri(tree)) { "Invalid download folder." }
    val treeId = DocumentsContract.getTreeDocumentId(tree)
    val children = DocumentsContract.buildChildDocumentsUriUsingTree(tree, treeId)
    requireNotNull(resolver.query(children,
      arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME),
      null, null, null)) { "Could not check the download folder." }.use { cursor ->
      while (cursor.moveToNext()) {
        val existingName = cursor.getString(1) ?: continue
        if (matches(existingName, name)) return receipt(existingName,
          DocumentsContract.buildDocumentUriUsingTree(tree, cursor.getString(0)), true)
      }
    }
    val parent = DocumentsContract.buildDocumentUriUsingTree(tree, treeId)
    val uri = requireNotNull(DocumentsContract.createDocument(resolver, parent, mime, name)) { "Could not create the export." }
    try {
      requireNotNull(resolver.openOutputStream(uri, "w")) { "Could not open the export." }.use { it.write(bytes) }
      return receipt(displayName(resolver, uri, name), uri, false)
    } catch (error: Exception) {
      try { DocumentsContract.deleteDocument(resolver, uri) } catch (_: Exception) { }
      throw error
    }
  }

  private fun displayName(resolver: ContentResolver, uri: Uri, fallback: String): String {
    resolver.query(uri, arrayOf(MediaStore.MediaColumns.DISPLAY_NAME), null, null, null)?.use {
      if (it.moveToFirst()) return it.getString(0) ?: fallback
    }
    return fallback
  }
}
