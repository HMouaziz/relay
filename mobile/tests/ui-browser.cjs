// UI-only browser fixture: inject synthetic React state, never fetch real captions.
// Native extraction, share intents and directory permissions require separate device tests.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:390,height:844},colorScheme:'dark'});await page.goto('http://localhost:8090');await page.getByRole('button',{name:'Settings',exact:true}).waitFor();await page.waitForTimeout(500);
const inject=async()=>page.evaluate(()=>{
 let provider;for(const element of document.querySelectorAll('*')){
  const key=Object.keys(element).find(k=>k.startsWith('__reactFiber'));if(!key)continue;
  let f=element[key];while(f){if(f.type?.name==='ModelProvider'){provider=f;break;}f=f.return;}if(provider)break;
 }
 if(!provider)throw Error('Model provider not found');
 const hooks=[];let h=provider.memoizedState;while(h){hooks.push(h);h=h.next;}
 const result={videoId:'M7lc1UVf-VE',title:'Interview | August 1965',language:'en',selectedIndex:0,captionTracks:[{index:0,language:'en',label:'English',automatic:false},{index:1,language:'fr',label:'French',automatic:true}],cues:Array.from({length:577},(_,i)=>({text:i===0?'I want to be quite frank with you here.':i===1?'If the British withdraw, I’m prepared to go on with the Australians and the New Zealanders.':`Research fixture segment ${i+1}: readable words, quotations and Unicode 🌍.`,start:i*3,duration:3}))};
 hooks[2].queue.dispatch('https://www.youtube.com/watch?v=M7lc1UVf-VE');hooks[3].queue.dispatch(result);hooks[4].queue.dispatch('success');
});
const inputBox=await page.getByRole('textbox',{name:'Video URL'}).boundingBox();assert(inputBox.y>250&&inputBox.y<550,'Empty input should be within reach near vertical centre');
await page.getByRole('textbox',{name:'Video URL'}).fill('https://youtu.be/M7lc1UVf-VE');await page.waitForTimeout(250);
const typedBox=await page.getByRole('textbox',{name:'Video URL'}).boundingBox();assert(Math.abs(typedBox.y-inputBox.y)<8,'Typing must not move the form to the top');
await page.getByRole('button',{name:'Clear URL',exact:true}).click();await page.waitForTimeout(250);
await page.context().grantPermissions(['clipboard-read','clipboard-write']);
await page.evaluate(()=>navigator.clipboard.writeText('A video title\nhttps://youtu.be/M7lc1UVf-VE'));
await page.getByRole('button',{name:'Paste from clipboard',exact:true}).click();
await page.waitForFunction(()=>document.querySelector('input').value.includes('M7lc1UVf-VE'));
assert((await page.getByRole('textbox',{name:'Video URL'}).inputValue()).startsWith('https://'));
await page.evaluate(()=>navigator.clipboard.writeText('x'.repeat(20000)));
await page.getByRole('button',{name:'Paste from clipboard',exact:true}).click();
await page.getByText('Paste a video link rather than the full text.',{exact:true}).waitFor();
await page.getByRole('textbox',{name:'Video URL'}).fill('x'.repeat(8000));await page.waitForTimeout(220);
const longButton=await page.getByRole('button',{name:'Get transcript',exact:true}).boundingBox();assert(longButton.y+longButton.height<844);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.getByRole('button',{name:'Clear URL',exact:true}).click();await page.waitForTimeout(220);
await page.screenshot({path:'/tmp/relay-centred-empty.png'});
await inject();await page.getByRole('button',{name:'Copy',exact:true}).waitFor();await page.waitForTimeout(200);
await page.getByRole('button',{name:'Clear URL',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Copy',exact:true}).count(),0);
await page.getByRole('button',{name:'Restore previous transcript',exact:true}).click();await page.getByRole('button',{name:'Copy',exact:true}).waitFor();
await page.getByRole('button',{name:'Clear URL',exact:true}).click();await page.getByRole('textbox',{name:'Video URL'}).fill('https://youtu.be/M7lc1UVf-VE?si=ignored');await page.getByRole('button',{name:'Get transcript',exact:true}).click();await page.getByRole('button',{name:'Copy',exact:true}).waitFor();
// Web cannot perform extraction: success here proves the same-URL cache short circuit.
await page.waitForTimeout(200);await page.screenshot({path:'/tmp/relay-success-dark.png'});
for(const size of [{width:320,height:568},{width:844,height:390}]){await page.setViewportSize(size);await page.waitForTimeout(100);for(const name of ['Copy','Download','Share']){const box=await page.getByRole('button',{name,exact:true}).boundingBox();assert(box&&box.y>=0&&box.y+box.height<=size.height,`${name} outside viewport ${JSON.stringify(size)} ${JSON.stringify(box)}`);}assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Plain text (.txt)',exact:true}).click();await page.getByRole('radio',{name:'CSV (.csv)',exact:true}).click();assert(await page.getByText('I want to be quite frank with you here.',{exact:false}).count());
await page.context().grantPermissions(['clipboard-read','clipboard-write']);
await page.getByRole('button',{name:'Copy',exact:true}).click();
assert((await page.evaluate(()=>navigator.clipboard.readText())).startsWith('"text"\r\n'));
let currentFormat='CSV (.csv)';
for(const nextFormat of ['JSON (.json)','SubRip (.srt)','WebVTT (.vtt)','Plain text (.txt)','CSV (.csv)']){
 await page.getByRole('button',{name:currentFormat,exact:true}).click();await page.getByRole('radio',{name:nextFormat,exact:true}).click();
 await page.getByRole('button',{name:nextFormat,exact:true}).waitFor();
 await page.getByRole('button',{name:'Copy',exact:true}).click();await page.waitForTimeout(100);
 const copied=await page.evaluate(()=>navigator.clipboard.readText());
 const firstChunk=copied.replace(/\r\n/g,'\n').split('\n').slice(0,30).join('\n');
 assert(await page.getByText(firstChunk,{exact:true}).count(),nextFormat+' preview must match exported content');
 assert.equal(await page.getByText(/^Copied .* to clipboard\.$/).count(),0);
 currentFormat=nextFormat;
}
// Hold an actual Copy operation open: busy state must not dim or remount the screen.
await page.evaluate(()=>{const original=navigator.clipboard.writeText.bind(navigator.clipboard);window.restoreClipboard=()=>{navigator.clipboard.writeText=original;};navigator.clipboard.writeText=text=>new Promise(resolve=>{window.finishCopy=()=>original(text).then(resolve);});window.originalInput=document.querySelector('input');});
await page.getByRole('button',{name:'Copy',exact:true}).click();
await page.waitForTimeout(350);
assert.equal(await page.getByRole('button',{name:'Copy',exact:true}).getAttribute('aria-disabled'),'true');
assert(await page.evaluate(()=>typeof window.finishCopy==='function'));
assert.equal(await page.getByRole('button',{name:'Download',exact:true}).evaluate(el=>getComputedStyle(el).opacity),'1');
assert(await page.evaluate(()=>document.querySelector('input')===window.originalInput&&!window.originalInput.readOnly),'Export must retain the editable input without remounting');
await page.evaluate(async()=>{await window.finishCopy();window.restoreClipboard();});
await page.waitForFunction(()=>document.querySelector('[aria-label="Copy"]').getAttribute('aria-disabled')!=='true');
await page.evaluate(()=>{let provider;for(const element of document.querySelectorAll('*')){const key=Object.keys(element).find(k=>k.startsWith('__reactFiber'));if(!key)continue;let f=element[key];while(f){if(f.type?.name==='ModelProvider'){provider=f;break;}f=f.return;}if(provider)break;}let h=provider.memoizedState;for(let i=0;i<10;i++)h=h.next;h.queue.dispatch({name:'Test transcript.txt',uri:'content://fixture',existing:false,location:'Downloads/Relay'});});
await page.getByRole('heading',{name:'Downloaded',exact:true}).waitFor();await page.waitForTimeout(300);const receiptBox=await page.getByRole('heading',{name:'Downloaded',exact:true}).boundingBox();assert(receiptBox&&receiptBox.y>200&&receiptBox.y<600,'Download confirmation should appear centrally');await page.screenshot({path:'/tmp/relay-download-confirmation.png'});
assert.equal(await page.getByRole('button',{name:'Close download confirmation',exact:true}).count(),0);
await page.getByRole('button',{name:'Dismiss download confirmation',exact:true}).click({position:{x:10,y:10}});
await page.getByRole('heading',{name:'Downloaded',exact:true}).waitFor({state:'hidden',timeout:5000});
await page.getByRole('button',{name:'Settings',exact:true}).click();assert.equal(await page.getByRole('button',{name:/Accent colour/}).count(),0);
const toggle=page.getByRole('switch',{name:'Include timestamps'});const before=await toggle.boundingBox();await toggle.click();await page.waitForTimeout(200);assert.equal(await toggle.getAttribute('aria-checked'),'true');const after=await toggle.boundingBox();assert.deepEqual(after,before,'Switch control must not scale or change position');await toggle.click();
await page.getByRole('button',{name:'Privacy and help',exact:true}).click();await page.waitForTimeout(650);const helpBox=await page.getByText('Cleared a link by mistake? Restore your last transcript without downloading it again.',{exact:true}).boundingBox();assert(helpBox&&helpBox.y>=0&&helpBox.y+helpBox.height<=844,'Expanded help should scroll into view without manual scrolling');
await page.getByRole('button',{name:'Privacy and help',exact:true}).click();await page.waitForTimeout(220);assert.equal(await page.getByRole('button',{name:'Privacy and help',exact:true}).getAttribute('aria-expanded'),'false');
await page.getByRole('button',{name:/Preferred caption language/}).click();await page.getByRole('radio',{name:'English',exact:true}).click();
await page.getByRole('button',{name:/Preferred caption language/}).click();await page.getByRole('textbox',{name:'Preferred language code'}).fill('nl');await page.getByRole('button',{name:'Apply',exact:true}).click();
await page.getByRole('button',{name:/Theme/}).click();await page.getByRole('radio',{name:'Light',exact:true}).click();await page.getByRole('button',{name:/Default output format/}).click();await page.getByRole('radio',{name:'JSON (.json)',exact:true}).click();
await page.screenshot({path:'/tmp/relay-settings-light.png'});await page.getByRole('button',{name:'Back',exact:true}).click();await page.screenshot({path:'/tmp/relay-success-light.png'});
await page.reload();await page.getByRole('button',{name:'Settings',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Copy',exact:true}).count(),0);await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:/Default output format JSON/}).waitFor();await page.getByRole('button',{name:/Theme Light/}).waitFor();await page.getByRole('button',{name:'Back',exact:true}).click();
await page.getByRole('textbox',{name:'Video URL'}).fill('invalid');await page.getByRole('button',{name:'Get transcript',exact:true}).click();assert(await page.getByText('Paste one supported YouTube video URL, then try again.',{exact:true}).count());
await page.waitForTimeout(250);const errorInput=await page.getByRole('textbox',{name:'Video URL'}).boundingBox();assert(errorInput.y>250&&errorInput.y<550,'Error state should keep the URL form centred');
console.log('PASS centred empty state, clear/restore/same-URL cache, language menu, expandable help, fixed sage; selected CSV clipboard output, persisted theme/default format, safe invalid-URL error; rendered success at phone/landscape sizes, five-format menu, readable preview, appearance change, no persisted transcript.');await browser.close();})();
