import {chromium} from 'playwright'
const browser=await chromium.launch()
const page=await browser.newPage()
page.on('pageerror',e=>console.log('ERROR',e.message))
await page.goto('http://127.0.0.1:8099/guide.html')
console.log('Sections',await page.locator("main > section").count())
await browser.close()

import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
function grab(url,dst){
 try {run('curl',['-fsSL','--max-time','165','-A','ZhuhaiGuide/4.3 (https://xxgalt.github.io/zhuhai-invest/)','-o',dst,url]);return true}catch{return false}
}
for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync("data/heritage.json")).photography)){
 if(!v.path.startsWith('https:'))continue
 const original=v.path.replace('thumb.','upload.').replace('/thumb/','/').split('/1280px-')[0]
 for(const url of [original,v.path.replace('thumb.','upload.'),v.path]){
 if(!grab(url,'/tmp/img'))continue
 try{run('convert',['/tmp/img','-auto-orient','-resize','1600x1600>','-quality','90','assets/heritage/'+k+'.webp']);console.log('PHOTO',k,url);break}catch(e){console.log(e.message)}
 }
}
if(grab('https://www.zhuhai-hitech.gov.cn/attachment/0/406/406983/3806529.pdf','/tmp/map.pdf')){
 const txt=run('pdftotext',['/tmp/map.pdf','-']).toString()
 console.log("PLAN",txt.split('\f').map((s,i)=>[i+1,s.trim().slice(0,32)]))
}
