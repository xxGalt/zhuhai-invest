import {chromium} from 'playwright'
const browser=await chromium.launch()
const page=await browser.newPage()
page.on('pageerror',e=>console.log('ERROR',e.message))
await page.goto('http://127.0.0.1:8099/guide.html')
console.log('Sections',await page.locator("main > section").count())
await browser.close()

import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'

let url="https://www.zhuhai-hitech.gov.cn/attachment/0/406/406983/3806529.pdf"
let parts=await Promise.all(Array.from({length:16},async (_,i)=>{
 try{
 const res=await fetch(url,{headers:{Range:'bytes='+i*5000000+'-'+Math.min(79124259,(i+1)*5000000-1)},signal:AbortSignal.timeout(145000)})
 if(res.status===206)return Buffer.from(await res.arrayBuffer())
 console.log(res.status);await res.body.cancel()
 }catch(e){console.log(e.message)}
}))
if(parts.every(Boolean)){
 fs.writeFileSync('/tmp/map.pdf',Buffer.concat(parts))
 const txt=run('pdftotext',['/tmp/map.pdf','-']).toString()
 console.log('PLAN',txt.split('\f').map((s,i)=>[i+1,s.trim().slice(0,42)]))
}
