const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM_BINARY || '/usr/bin/chromium',args:['--no-sandbox']});
 try {
  for (const saved of [null, '["Nobody"]', '{bad json', '{}', '[null,"unknown\\\"key"]']) {
   const page = await browser.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(value=>{if(value!==null)localStorage.setItem('wastelandBabyPuzzleProgress',value)},saved);
   let release;
   const gate=new Promise(resolve=>{release=resolve});
   await page.route('**/shared/mobile-navigation.js',async route=>{await gate;await route.continue()});
   await page.goto(`${process.env.TEST_ORIGIN || 'http://localhost:3000'}/wasteland_baby/`,{waitUntil:'commit'});
   await page.waitForFunction(()=>document.querySelector('.image-map-targets')?.getAttribute('viewBox'));
   await page.evaluate(()=>document.querySelector('#wordMenu').style.display='none');
   await page.locator('.image-map-targets [aria-label="Elemento escondido 9"]').click();
   assert.equal(await page.locator('#counter').textContent(),'1 / 14','Artwork click before page load must work');
   assert.equal(await page.evaluate(()=>localStorage.getItem('wastelandBabyPuzzleProgress')),saved,'Early click must not overwrite saved progress before restoration');
   release();
   await page.waitForLoadState('load');
   assert.equal(await page.locator('#counter').textContent(),saved==='["Nobody"]'?'2 / 14':'1 / 14');
   const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('wastelandBabyPuzzleProgress')));
   assert(restored.includes('NoPlan'));
   if(saved==='["Nobody"]')assert(restored.includes('Nobody'));
   assert.deepEqual(errors,[]);
   console.log('PASS early artwork click and restoration:',saved);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
