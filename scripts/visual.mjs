import {chromium} from 'playwright'
import {execFileSync as run} from 'node:child_process'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
const base='http://127.0.0.1:8099/'
function preview(buf,label){
 if(!process.env.PREVIEW)return
 const b=run('convert',['-','-thumbnail','760x490','-quality','78','jpg:-'],{input:buf}).toString('base64')
 for(let i=0;i<b.length;i+=7500)console.log('FRAME'+label+' '+b.slice(i,i+7500))
}
await page.goto(base+'guide.html?sector=air#ecosystem',{waitUntil:'networkidle'})
preview(await page.screenshot(),'air')
await page.evaluate(()=>selectSector(0))
preview(await page.screenshot(),'ic')
if(process.env.PREVIEW)for(const n of [5,8,11,18,22,39]){
 const buf=run('pdftoppm',['-scale-to','800','-f',String(n),'-l',String(n),'-singlefile','-jpeg','publications/full-zh-wide.pdf'])
 preview(buf,'book'+n)
}
for(const chapter of ['home','ecosystem','space','support','heritage','reach']){
 await page.goto(base+'print.html?mode=current&chapter='+chapter+'&sector=optics&lang=en&format=a4')
 await page.waitForFunction(()=>window.pdfReady||window.pdfError)
 assert(await page.evaluate(()=>window.pdfReady&&!window.overflowPages.length))
 console.log('Single',chapter,await page.evaluate(()=>[window.pdfError,window.overflowPages,document.querySelectorAll('.page').length]))
}
await browser.close()
