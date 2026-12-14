import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const errors=[]
try{
for(const width of [1440,390]){
const page=await browser.newPage({viewport:{width,height:width>500?900:844},isMobile:width<500,hasTouch:width<500})
page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack)})
page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())})
await page.goto('http://127.0.0.1:8099/guide.html?sector=air#ecosystem',{waitUntil:'networkidle'})
console.log('Sections',await page.locator('main > section').count(),width)
console.log(await page.evaluate(async()=>{
 const d=await guideData('policies')
 return JSON.stringify({parks:all('.park').length,charts:all('.network').length,companies:all('.chart-air .brand-name').map(n=>n.textContent),policy:Policy.valid(d,'2026-12-13').filter(m=>['growth','ic'].includes(m.doc.id)).map(m=>m.id),overflow:all('main>section').map(s=>[s.id,s.scrollWidth-s.clientWidth,s.scrollHeight-s.clientHeight]),ww:document.body.scrollWidth})
}))
await page.evaluate(async()=>{
  await window.atlasReady
  if(one('.chart-air .brand-name').textContent!=='中国通号')throw Error('air lead')
  const expected=await guideData('enterprises')
  for(const c of expected){
    const found=all('.network .brand-trigger').filter(b=>b.dataset.enterprise===c.id)
    if(c.localStatus==='unverified'){if(found.length)throw Error('Unverified '+c.id);continue}
    if(found.length!==c.sectors.length||!found.every(b=>b.querySelector('.brand-name').textContent===c.shortName))throw Error('Placement '+c.id)
  }
  for(const network of all('.network')){
    const brands=all('.brand-name',network).map(b=>b.textContent)
    if(new Set(brands).size!==brands.length)throw Error('Duplicate company')
  }
  if(one('.brand-record,#indCompanies'))throw Error('legacy directory')
  if(all('.park').length!==11||all('.network').length!==7||all('main>section').length!==13)throw Error('structure')
  const d=await guideData('policies')
  if(Policy.valid(d,'2026-12-13').some(m=>m.doc.id==='growth')||Policy.valid(d,'2027-01-01').some(m=>['ic','air'].includes(m.doc.id)))throw Error('expired')
  if(Policy.valid(d,'2026-12-13').filter(m=>m.doc.id==='ic').length!==4)throw Error('clauses')
  one('.chart-air .brand-trigger').click()
  if(!dialog.open||all('.dossier-part').length!==6||getComputedStyle(one('.dossier-name')).position==='fixed'||one('.dossier-part').offsetHeight>=innerHeight)throw Error('company')
  closeSheet()
  for(const [i,k] of sectorKeys.entries()){
    selectSector(i)
    const article=one('.sector:not([hidden])'),buttons=all('.atlas-node',article)
    if(buttons.length<6||buttons.length>10)throw Error(k+' nodes')
    const cell=one('.brand-trigger',article).closest('.node')
    one('.atlas-node',cell).click()
    one('.brand-trigger',panel).click()
    if(all('.dossier-part').length!==6||!one('.atlas-return'))throw Error('detail '+k)
    one('.atlas-return').click()
    if(!one('.atlas-resources'))throw Error('return '+k)
    closeSheet()
    one('.record .atlas-link',article).click()
    if(!dialog.open||!one('.atlas-resources'))throw Error('priority '+k)
    closeSheet()
    one('.atlas-cross .atlas-link',article).click()
    if(sector===i)throw Error('connections '+k)
  }
  selectSector(6)
  one('[data-park="8"]').click()
  if(!dialog.open||!one('.facility-gallery img'))throw Error('park')
  closeSheet()
  one('.compare-options input:not(:checked)').click()
  if(all('.comparison tr:first-child th').length!==4)throw Error('compare')
  showExport('full');one('#pdf-options').close()
  navigate(11,{instant:true});await window.heritageReady
  if(!one('#exhibit').children.length)throw Error('heritage')
  for(const tab of all('#heritage-tabs button'))tab.click()
  navigate(4,{instant:true})
})
if(width>700){
console.log('HEIGHTS',await page.evaluate(()=>['.inner','.folio','h2','.sectors','.sector:not([hidden]) h3','.sector:not([hidden]) p','.sector:not([hidden]) .metrics','.chart-air','.match-strip'].map(x=>[x,one('#ecosystem '+x)?.offsetHeight])))
await page.evaluate(()=>{navigate(0,{instant:true})})
await page.mouse.wheel(0,100)
await page.waitForTimeout(840)
assert.equal(await page.evaluate(()=>current),1)
}
await page.evaluate(()=>one('#lang').click())
console.log(await page.evaluate(()=>[document.body.scrollWidth,all('.network').length,all('.park').length,document.documentElement.lang]))
for(const k of ['ic','optics','med','sw','energy','ai','air']){
 const o=await page.evaluate(k=>{
 selectSector(sectorKeys.indexOf(k))
 return [one('#ecosystem').scrollWidth-one('#ecosystem').clientWidth,one('#ecosystem').scrollHeight-one('#ecosystem').clientHeight]
 },k)
 console.log('Chart',width,k,o)
}
await page.close()
}
assert.equal(errors.length,0)
}finally{await browser.close()}
