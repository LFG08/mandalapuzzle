const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const puzzles=['wasteland_baby/','cores/','ajna/','unrealunearth/','arcane/','bichanos/','celtic/','fundodomar/level3.html','goya/','LAURA/','losgatos/','mais_gatos/','margrego/','rotadeseda/','tarits/','vibevegana/','yaga/index_abruxa.html','LispenardStreet/'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BINARY||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const puzzle of puzzles){
   const page=await browser.newPage();
   await page.goto(`${process.env.TEST_ORIGIN||'http://localhost:3000'}/${puzzle}`);
   await page.waitForLoadState('networkidle');
   const result=await page.evaluate(()=>{
    const snapshot=()=>JSON.stringify({found:[...document.querySelectorAll('#wordList li.found')].map(e=>e.id),counter:document.querySelector('#counter')?.textContent,clips:document.querySelectorAll('.answerClip.visible').length,storage:Object.fromEntries(Object.entries(localStorage).filter(([key])=>/progress/i.test(key)))});
    const before=snapshot();
    document.querySelectorAll('#wordList li').forEach(li=>li.click());
    return{before,after:snapshot()};
   });
   assert.equal(result.after,result.before,`${puzzle}: list click changed progress`);
   console.log('PASS',puzzle);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
