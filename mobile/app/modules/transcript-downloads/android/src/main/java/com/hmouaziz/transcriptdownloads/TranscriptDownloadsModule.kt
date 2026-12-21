package com.hmouaziz.transcriptdownloads

import android.content.ContentValues
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Writes app-created transcript files only; never reads existing user files. */
class TranscriptDownloadsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TranscriptDownloads")
    Constants("supported" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q))

    // Expo runs AsyncFunction on its worker queue, keeping file IO off the UI thread.
    AsyncFunction("saveAsync") { name: String, mimeType: String, text: String ->
      check(Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        "Saving directly to Downloads requires Android 10 or newer."
      }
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
      val values = ContentValues().apply {
        put(MediaStore.MediaColumns.DISPLAY_NAME, name)
        put(MediaStore.MediaColumns.MIME_TYPE, mimeType)
        put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Relay")
        put(MediaStore.MediaColumns.IS_PENDING, 1)
      }
      // MediaStore inserts a fresh item and handles duplicate names without overwriting.
      val uri = requireNotNull(resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)) {
        "Could not create a file in Downloads."
      }
      try {
        requireNotNull(resolver.openOutputStream(uri, "w")) { "Could not open the download." }
          .use { it.write(bytes) }
        val published = resolver.update(uri, ContentValues().apply {
          put(MediaStore.MediaColumns.IS_PENDING, 0)
        }, null, null)
        check(published == 1) { "Could not finish the download." }
        uri.toString()
      } catch (error: Exception) {
        // Remove only the incomplete row created by this call.
        try { resolver.delete(uri, null, null) } catch (_: Exception) { }
        throw error
      }
    }
  }
}
