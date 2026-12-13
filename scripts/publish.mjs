import './photos.mjs'
import './check.mjs'
import {chromium} from 'playwright'
import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='publications'
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch()
const generated=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
const docs=JSON.parse(fs.readFileSync('data/policies.json'))
const dates=docs.flatMap(d=>[d,...d.measures]).flatMap(x=>[x.effectiveTo,...[x.effectiveFrom,x.repealedOn,x.suspendedOn].filter(Boolean).map(d=>new Date(Date.parse(d)-86400000).toISOString().slice(0,10))]).filter(d=>d>=generated).sort()
const index={digest:process.env.INPUT_DIGEST,version:'4.4.0',generated,verified:'2026-12-13',validThrough:dates[0],files:{}}
const cache=new Map()
const origin='http://127.0.0.1:8099/'
const page=await browser.newPage({viewport:{width:1560,height:960}})
await page.emulateMedia({media:'print',reducedMotion:'reduce'})
const errors=[]
page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,130))})
await page.route('**/*.webp',async route=>{
 const path=new URL(route.request().url()).pathname.slice(1)
 if(/(tingshu|guoan|shaoyi|suzhaozheng)\.webp/.test(path)||!path.startsWith('assets/')||!fs.existsSync(path))return route.continue()
 if(!cache.has(path))cache.set(path,run('convert',[path,'-resize','1650x1450>','-quality','87','jpg:-'],{maxBuffer:8000000}))
 return route.fulfill({body:cache.get(path),contentType:'image/jpeg'})
})
try{
 for(const id of ['full','ic','optics','med','sw','energy','ai','air']){
 for(const lang of ['zh','en'])for(const format of ['wide','a4']){
   const name=[id,lang,format].join('-')+'.pdf'
   const file=dir+'/'+name
   await page.goto(origin+'print.html?mode='+(id==='full'?'full':'sector')+'&sector='+id+'&lang='+lang+'&format='+format)
   await page.waitForFunction(()=>window.pdfReady||window.pdfError,null,{timeout:45000})
   const check=await page.evaluate(()=>({error:window.pdfError,overflow:window.overflowPages,count:document.querySelectorAll('.page').length,chapters:new Set([...document.querySelectorAll('.page')].map(x=>x.dataset.chapter)).size}))
   console.log(name,JSON.stringify(check))
   if(check.error)throw Error(check.error)
   assert.equal(errors.length,0)
   if(id==='full')assert.equal(check.chapters,13)
   assert.deepEqual(check.overflow,[])
   await page.pdf({path:file,printBackground:true,preferCSSPageSize:true,tagged:false})
   const size=fs.statSync(file).size
   const pages=Number(run('pdfinfo',[file]).toString().match(/Pages:\s+(\d+)/)[1])
   console.log('pages',pages,'bytes',size)
   assert.equal(pages,check.count)
   const content=run('pdftotext',[file,'-']).toString().replace(/\s/g,'')
   assert(content.includes('xiangexie@88.com')&&!content.includes('null'))
   assert(!/珠高科〔2025〕368号|规上企业营收增长|招商总监|InvestmentDirector/.test(content))
   if(id==='full')assert(content.includes(lang==='en'?'Aero-Chips':'航宇微'))
   index.files[name]={pages,size}
 }
 }
 fs.writeFileSync(dir+'/index.json',JSON.stringify(index,null,2)+'\n')
}finally{await browser.close()}