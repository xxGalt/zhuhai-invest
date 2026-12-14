import fs from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const read=path=>fs.readFileSync(path,'utf8')
const manifest='publications/index.json', file='publications/zhuhai-invest-offline.html'
const {version,generated}=JSON.parse(read(manifest))
const site='https://xxgalt.github.io/zhuhai-invest/guide.html'
const media={}, data={},scripts=[]
const types={webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',vcf:'text/vcard'}
function asset(path){
  const name=path.split('?')[0]
  if(!media[name]){
    const mime=types[name.split('.').pop()]
    assert(mime,name)
    media[name]='data:'+mime+';base64,'+fs.readFileSync(name).toString('base64')
  }
  return media[name]
}
for(const filename of fs.readdirSync('data').filter(n=>n.endsWith('.json'))){
  data[filename.slice(0,-5)]=JSON.parse(read('data/'+filename),(k,v)=>{
    if(typeof v==='string'&&/^assets\/.*\.(webp|svg|png|jpg)$/.test(v)&&fs.existsSync(v))asset(v)
    return v
  })
}
const safe=s=>s.replace(/<\/script/gi,'<\\/script')
let html=read('guide.html')
 .replace(/<link rel="preload"[^>]*>/g,'')
 .replace(/<link rel="stylesheet" href="([^?"]+)[^"]*">/g,(_,path)=>'<style>'+read(path)+'</style>')
 .replace(/<script defer src="([^?"]+)[^"]*">\s*<\/script>/g,(_,path)=>{
    scripts.push(read(path).replace(/(['"])((?:assets\/[\w./-]+|wechat-qr)\.(?:svg|webp|png|jpg))\1/g,(_,quote,file)=>{
      asset(file);return 'window.guideBundle.media['+JSON.stringify(file)+']'
    }))
    return ''
 })
 .replace(/ (?:data-)?srcset="[^"]*"/g,'')
 .replace(/(src|href)="((?:assets\/|wechat-qr)[^"]+)"/g,(_,attr,path)=>attr+'="'+asset(path)+'"')
 .replace(' download href=', ' download="contact.vcf" href=')
 .replace('</head>', '<style>html{overflow-anchor:none}a[href^="http"]::after{content:" · 联网";font-size:11px}html:lang(en) a[href^="http"]::after{content:" · online"}@media print{main>section:not(.active){display:none!important}main>section.active{break-before:auto!important}#ecosystem .atlas-node,#ecosystem .atlas-link,#ecosystem .brand-trigger{display:block!important}}</style></head>')
const qrPath=createRequire(import.meta.url).resolve('qrcode-generator')
const init='window.guideBundle='+JSON.stringify({version,generated,site,media})+';\n'+
  'window.guideBundle.data=JSON.parse('+JSON.stringify(JSON.stringify(data))+',(k,v)=>typeof v==="string"&&Object.hasOwn(guideBundle.media,v)?guideBundle.media[v]:v);\n'+
  read(qrPath)+'\n'+
  'window.guideBundle.qr=url=>{const code=qrcode(0,"M");code.addData(url);code.make();return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(code.createSvgTag(5,20))}'
html=html.replace('</body>',()=>[init,...scripts].map(s=>'<script>'+safe(s)+'</script>').join('\n')+'</body>')
fs.writeFileSync(file,html)
const index=JSON.parse(read(manifest))
index.offline={size:fs.statSync(file).size,generated,version}
console.log('OFFLINE',index.offline)
fs.writeFileSync(manifest,JSON.stringify(index,null,2)+'\n')

const browser=await chromium.launch()
try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
  page.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
  await page.goto(pathToFileURL(file).href)
  await page.evaluate(async()=>{await Promise.all([window.atlasReady,window.heritageReady])})
  await page.locator('header [data-menu]').click()
  await page.locator('#sheet a[href="#ecosystem"]').click()
  await page.locator('[data-select-sector="6"]').click()
  await page.locator('.chart-air .brand-trigger').first().click()
  assert.equal(await page.locator('.dossier-part').count(),6)
  await page.locator('[data-close]').first().click()
  await page.locator('#lang').click()
  await page.evaluate(async()=>{
    if(!shareBase().startsWith('https:')||!shareBase().includes('sector=air'))throw Error('Share URL')
    if(all('.network').length!==7||!one('.policy-explorer')||all('.park').length!==11)throw Error('Offline data')
    navigate(11,{instant:true})
    if(!one('#exhibit').children.length)throw Error('No exhibit')
    openSheet('guide')
    await one('#sheet img').decode()
    closeSheet()
    const imgs=all('img[src]')
    await Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()}))
  })
  assert.deepEqual(errors,[])
}finally{await browser.close()}
