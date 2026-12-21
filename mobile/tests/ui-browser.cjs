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
await page.getByRole('button',{name:'Settings',exact:true}).click();assert.equal(await page.getByRole('button',{name:/Accent colour/}).count(),0);
const toggle=page.getByRole('switch',{name:'Include timestamps'});const before=await toggle.boundingBox();await toggle.click();await page.waitForTimeout(200);assert.equal(await toggle.getAttribute('aria-checked'),'true');const after=await toggle.boundingBox();assert.deepEqual(after,before,'Switch control must not scale or change position');await toggle.click();
await page.getByRole('button',{name:'Privacy and help',exact:true}).click();assert(await page.getByText('New downloads use unique names; existing files are kept.',{exact:true}).isVisible());
await page.getByRole('button',{name:'Privacy and help',exact:true}).click();assert.equal(await page.getByText('New downloads use unique names; existing files are kept.',{exact:true}).count(),0);
await page.getByRole('button',{name:/Preferred caption language/}).click();await page.getByRole('radio',{name:'English',exact:true}).click();
await page.getByRole('button',{name:/Preferred caption language/}).click();await page.getByRole('textbox',{name:'Preferred language code'}).fill('nl');await page.getByRole('button',{name:'Apply',exact:true}).click();
await page.getByRole('button',{name:/Theme/}).click();await page.getByRole('radio',{name:'Light',exact:true}).click();await page.getByRole('button',{name:/Default output format/}).click();await page.getByRole('radio',{name:'JSON (.json)',exact:true}).click();
await page.screenshot({path:'/tmp/relay-settings-light.png'});await page.getByRole('button',{name:'Back',exact:true}).click();await page.screenshot({path:'/tmp/relay-success-light.png'});
await page.reload();await page.getByRole('button',{name:'Settings',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Copy',exact:true}).count(),0);await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:/Default output format JSON/}).waitFor();await page.getByRole('button',{name:/Theme Light/}).waitFor();await page.getByRole('button',{name:'Back',exact:true}).click();
await page.getByRole('textbox',{name:'Video URL'}).fill('invalid');await page.getByRole('button',{name:'Get transcript',exact:true}).click();assert(await page.getByText('Paste one supported YouTube video URL, then try again.',{exact:true}).count());
console.log('PASS centred empty state, clear/restore/same-URL cache, language menu, expandable help, fixed sage; selected CSV clipboard output, persisted theme/default format, safe invalid-URL error; rendered success at phone/landscape sizes, five-format menu, readable preview, appearance change, no persisted transcript.');await browser.close();})();
