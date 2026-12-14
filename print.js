'use strict';
const query=new URLSearchParams(location.search), en=query.get('lang')==='en',a4=query.get('format')==='a4';
const root=document.querySelector('main'), output=document.querySelector('output');
const keys=['ic','optics','med','sw','energy','ai','air','general'];
const key=keys.slice(0,7).includes(query.get('sector'))?query.get('sector'):'ic';
const mode=query.get('mode'), special=mode==='sector', single=mode==='current',day=Policy.today();
const t=(z,e)=>Array.isArray(z)?z[+en]:e===undefined?z.split('|')[+en]:en?e:z;
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const photo=(path,cls='')=>'<img class="'+cls+'" src="'+esc(path)+'" alt="">';
const linkArrow='<svg class="ui-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const base='https://xxgalt.github.io/zhuhai-invest/guide.html';
const chunk=(arr,n,cb)=>{
 let i=0;
 while(i<arr.length){
  const count=Math.ceil((arr.length-i)/Math.ceil((arr.length-i)/n));
  cb(arr.slice(i,i+count),i);i+=count;
 }
};
const paper=a4?'297mm 210mm':'16in 9in';
document.documentElement.lang=en?'en':'zh-CN';
document.body.classList.toggle('a4',a4);
const style=document.createElement('style');style.textContent='@page{size:'+paper+';margin:0}';document.head.append(style);
function fail(e){window.pdfError=String(e);console.error(e);output.textContent=t('加载失败，请重试','Could not prepare guide. Please retry.');document.querySelector('nav button:last-child').hidden=false}
async function build(){
 const iframe=document.createElement('iframe');
 const params=new URLSearchParams(query);params.delete('export');params.set('lang',en?'en':'zh');params.set('sector',key);
 iframe.src='guide.html?'+params+'#home';
 const loaded=new Promise(r=>iframe.onload=r);document.body.append(iframe);await loaded;
 const w=iframe.contentWindow,d=iframe.contentDocument,$=(sel,ctx=d)=>ctx.querySelector(sel),many=(sel,ctx=d)=>[...ctx.querySelectorAll(sel)];
 const [docs,inv,h,companies]=await Promise.all(['policies','investments','heritage','enterprises'].map(n=>w.guideData(n)));
 await Promise.all([w.atlasReady,w.heritageReady]);
 const valid=Policy.valid(docs,day),parks=w.parkCatalog;
 const sections=many('main>section'),active=sections.findIndex(s=>s.id===query.get('chapter'))+1||1;
 const include=n=>single?active===n:!special||[1,2,3,5,6,7,9,10,13].includes(n);
 const sectors=many('.sector[data-sector]'),names=sectors.map(n=>$('h3',n).textContent.trim());names.push(t('通用产业扶持','Cross-industry support'));
 const idx=keys.indexOf(key);
 const html=(sel,parent=d)=>$(sel,parent)?.outerHTML||'';
 const title=n=>$('h2',sections[n-1])?.textContent.trim();
 const num=n=>String(n).padStart(2,'0');
 const link=(n,id=key)=>base+'?lang='+(en?'en':'zh')+'&sector='+id+(id==='general'?'&policy=general':'')+'#'+sections[n-1].id;
 document.title=(special?names[idx]:single&&active>1?title(active):t('珠海高新区招商画册','Invest in Zhuhai'))+' · 4.4.2';
 function page(n,heading,content,cls='',id=key){
   const el=document.createElement('section');el.className='page ch'+n+' '+cls;el.dataset.chapter=n;
   el.innerHTML='<header><b>'+num(n)+' / 13</b><span>'+esc($('.folio',sections[n-1]).textContent.replace(/\d+\s*\/\s*13/,'').trim())+'</span><i></i> ZHUHAI　·　4.4.2</header><div class="body"><h1>'+esc(heading)+'</h1>'+content+'</div><footer><a href="'+link(n,id)+'">ZHUHAI HIGH-TECH ZONE　'+linkArrow+'</a><span>'+t('数据核验','Data review')+' 2026.12.13　 /　'+t('生成','Published')+' '+day+'</span><strong></strong></footer>';
   for(const im of many('img',el)){im.removeAttribute('loading');im.removeAttribute('srcset')}
   many('.brand-colour, .contact-actions, .contact-qr span, .ctas, .map-controls, .archive-back',el).forEach(x=>x.remove());
   many('button',el).forEach(b=>{const span=document.createElement('div');span.className=b.className;span.append(...b.childNodes);b.replaceWith(span)});
   many('a[href^="#"]',el).forEach(a=>a.href=base+'?lang='+(en?'en':'zh')+a.hash);
   root.append(el)
 }
 if(include(1))page(1,special?names[idx]:t('珠海高新区','Zhuhai High-Tech Zone'),'<p class="deck">'+t('珠海国家高新区　 /　','Zhuhai National High-Tech Zone　 /　')+(special?t('专项产业指南','Industry guide'):t('投资指南','Investment guide'))+'</p>'+photo('assets/coastline-2048.webp','panorama')+'<p class="edition">INDUSTRIAL INTELLIGENCE & COMPANY PROFILES EDITION</p>','cover');
 if(include(2))page(2,title(2),html('#overview .split')+html('#overview .why'));
 if(include(3))page(3,title(3),html('.bay-report'));
 if(include(4))page(4,title(4),'<div class="pair"><div><strong class="big">3+3+1</strong>'+html('#industry .split p')+photo('assets/industry.webp')+'</div><div>'+names.slice(0,7).map((name,i)=>'<a class="entry" href="'+link(5,keys[i])+'">'+num(i+1)+'　'+name+' '+linkArrow+'</a>').join('')+'</div></div>');
 if(include(5))sectors.forEach((s,i)=>{
    if((special||single)&&i!==idx)return;
    w.selectSector(i,false);
    const links=[6,7,10,13].map(n=>'<a href="'+link(n,keys[i])+'">'+title(n)+' '+linkArrow+'</a>').join('　');
    page(5,names[i],html('p',s)+html('.metrics',s)+html('.sector-map',s)+html('.record',s)+'<div class="refs">'+links+'</div>','industry',keys[i]);
    if(!single){
      const entries=many('.brand-trigger',s).map(b=>companies.find(c=>c.id===b.dataset.enterprise));
      chunk(entries,6,items=>page(5,names[i]+' · '+t('企业档案','Company profiles'),'<div class="company-pages">'+items.map(c=>
        '<article>'+(c.logo?photo(c.logo):'')+'<h3>'+esc(en?c.labelEn:c.shortName)+'</h3><small>'+esc(t(c.industryRoles[keys[i]].focus))+'</small><p>'+esc(t(c.profile.products))+'</p><p>'+esc(t(c.profile.local))+'</p></article>'
      ).join('')+'</div>','company-edition',keys[i]));
    }
    if(special)page(5,t('招商方向与项目对接','Investment opportunities'),'<div class="pair"><div>'+photo('assets/industry.webp')+html('.record',s)+'</div><div>'+many('.match-strip>div').slice(0,4).map(x=>'<p class="entry">'+[...x.children].map(n=>[...n.children].length>1?[...n.children].map(b=>esc(b.textContent)).join(' · '):esc(n.textContent)).join('<br>')+'</p>').join('')+'</div></div>');
 });
 if(include(6)){
   if(!special)page(6,title(6),html('.research-stats')+html('.lab-layout'));
   else{
     w.selectSector(idx,false);
     const ids=[[0,2],[2],[2],[0,1,2],[2],[0,1,3],[2,3]][idx];
     page(6,title(6),'<div class="pair"><div>'+photo('assets/research.webp')+html('#innovation .resource-context')+'</div><div>'+ids.map(i=>many('.lab-list article')[i].outerHTML).join('')+'</div></div>')
   }
 }
 if(include(7)){
   let filtered=parks.filter((p,i)=>special?p.sectors.includes(key):!single||!query.get('parks')||query.get('parks').split(',').includes(String(i)));
   chunk(filtered,3,rows=>page(7,title(7),'<div class="parks count'+rows.length+'">'+rows.map(p=>'<article>'+(p.photos[0]?photo(p.photos[0]):'<div class="area">'+t(p.size)+'</div>')+'<h3><a href="'+esc(p.url)+'">'+t(p.name)+' '+linkArrow+'</a></h3><b>'+t(p.focus)+'</b><p>'+t(p.address)+'</p><p>'+t(p.size)+'</p><p>'+t(p.spec)+'</p><p>'+t(p.status)+'</p></article>').join('')+'</div><p>'+t('面积含不同分期及子载体，不累加。可用面积、承重、供电和交期须按单元确认。','Areas overlap. Check availability, load limits, power and handover for each unit.')+'</p>'))
 }
 if(include(8)){
   const terms=valid.filter(m=>['instalments','schedule'].includes(m.id));
   page(8,title(8),html('#land .inner>p')+'<div class="pair"><div>'+html('#land svg')+'<small>'+t('片区关系示意 · 非地块红线','Schematic only · no parcel boundaries')+'</small></div>'+html('.reserve')+'</div>'+html('.land-update')+terms.map(m=>'<p><b>'+t(m.title)+'</b>　'+t(m.basis)+'</p>').join(''));
 }
 if(include(9)){
   const cases=[...inv.companies,...inv.growth.filter(x=>x.verification==='reported')];
   const selected=special?cases.filter((x,i)=>[['med'],['ic','energy'],['air','ai'],['ic'],['energy'],['med'],['air','ai']][i].includes(key)):cases;
   page(9,title(9),html('#capital .capital')+'<div class="cases">'+selected.map(c=>'<article>'+(c.logo?photo(c.logo.white):'')+'<h3>'+t(c.shortName)+'　'+t(c.display)+'</h3><small>'+t(c.sector)+'</small><p>'+t(c===cases[0]?c.caption:c.business)+'</p>'+(c.verification?'<p>'+t(c.outcome)+'</p>':'')+'</article>').join('')+'</div>'+(!selected.length?html('#capital .chain'):''));
 }
 if(include(10)){
  const policyKey=query.get('policy')==='general'?'general':key;
  keys.forEach((id,i)=>{
   if(single&&id!==policyKey||special&&id!==key&&id!=='general')return;
   const ms=valid.filter(m=>m.sectors.includes(id)&&(!single||!query.has("measures")||query.get("measures").split(',').includes(m.id)));
   if(single&&!ms.length)page(10,names[i],'<p>'+t('当前筛选无有效条款，请联系招商团队核对资格。','No measures match the current filters. Check eligibility with the investment team.')+'</p>');
   const limit=en?4:6;
   chunk(ms,limit,items=>{
    page(10,names[i],'<p>'+t('政策有效期与申报窗口分别管理。资格、基数与批次按正式通知核定。','Validity dates do not imply an open call. Confirm eligibility and the assessment basis for each round.')+'</p><div class="measures count'+items.length+'">'+items.map(m=>{
      const amount=m.capWan!=null?(en?'RMB '+(m.capWan/100)+'m':m.capWan+'万元'):'';
      const rate=m.ratePercent==null?'':m.ratePercent+'%';
      return '<article style="--rate:'+Math.min(100,Math.max(0,m.ratePercent||0))+'%"><small>'+(m.doc.documentNumber||t([m.doc.title,m.doc.titleEn]))+'　·　'+t('有效至 ','Valid to ')+m.doc.effectiveTo+'　'+(Policy.status(m.doc,day,m)==='soon'?t('临近到期','Expiring soon'):t('有效','In force'))+'</small><h3>'+t(m.title)+'</h3><strong>'+[rate,amount].filter(Boolean).join('　/　')+'</strong><p>'+t(m.basis)+'</p></article>'
    }).join('')+'</div>','policy',id)
   })
  })
 }
 if(include(11)){
   const life=$('.lifegrid').cloneNode(true);
   many('details',life).forEach(x=>x.open=true);
   if(!valid.some(m=>m.id==='rent'))many('.metrics,details',life).forEach(n=>n.remove());
   page(11,title(11),life.outerHTML)
 }
 if(include(12)){
   const types={events:'历史沿革|Timeline',people:'近代名人|People',places:'古镇古村|Villages',living:'非遗民俗|Living heritage',venues:'文化场馆|Cultural venues'};
   const art=id=>{const p=h.photography[id];return '<figure>'+photo(p.path)+'<figcaption>'+t(p.name)+(p.author?' · <a href="'+esc(p.source)+'">'+p.author+'</a> / <a href="'+p.licenseURL+'">'+p.license+'</a> · WebP':'')+'</figcaption></figure>'};
   if(!single)page(12,$('#heritage .intro h3').textContent.trim(),'<div class="pair"><div>'+art('villa')+html('#heritage .intro p')+'</div><div>'+photo('assets/harbour-960.webp')+'<p>'+t('港湾1号 · 当代科创园区','Tech Bay 1 · modern science park')+'</p>'+html('#heritage .archive-mark')+'</div></div>','history-opener');
   for(const [id,label] of Object.entries(types)){
     if(single&&id!==(query.get('heritage')||'events'))continue;
     let rows=h[id];
     if(single)rows=[rows.find(x=>x.id===query.get('entry'))||rows[0]];
     chunk(rows,id==='people'?4:3,items=>page(12,t(label),'<div class="archive '+id+' count'+items.length+'">'+items.map(x=>'<article>'+(x.image?art(x.image):'<div class="year">'+t(x.time)+'</div>')+'<h3>'+t(x.name)+'</h3><small>'+t(x.place)+'</small><p>'+t(x.summary)+'</p></article>').join('')+'</div>','history'))
   }
 }
 if(include(13))page(13,title(13),html('.contact-card')+'<a class="entry" href="'+base+'">xxgalt.github.io/zhuhai-invest　'+linkArrow+'</a>');
 iframe.remove();
 if(!root.children.length)throw Error('No content');
 await Promise.all(many('main img',document).map(async im=>{try{await im.decode()}catch{throw Error('Image '+im.src)}}));
 await document.fonts.ready;
 const over=[];
 for(const [i,p] of [...root.children].entries()){
   $('footer strong',p).textContent=num(i+1)+'　/　'+num(root.children.length);
   const content=$('.body',p);
   let scale=1;
   while((content.offsetHeight>p.clientHeight*.79||content.scrollWidth>content.clientWidth+2)&&scale>.72){scale-=.025;content.style.zoom=scale;if(content.getBoundingClientRect().height<p.clientHeight*.79&&content.scrollWidth<=content.clientWidth+2)break}
   if(content.getBoundingClientRect().bottom>p.getBoundingClientRect().top+p.clientHeight*.915||p.scrollWidth>p.clientWidth+3)over.push([i+1,p.className,content.offsetHeight,p.scrollWidth]);
 }
 window.overflowPages=over;
 output.textContent=root.children.length+t(' 页 · 打印时开启背景图形并关闭页眉页脚',' pages · Enable backgrounds and disable browser headers');
 document.querySelector('nav button').hidden=false;
 window.pdfReady=true;
}
build().catch(fail);