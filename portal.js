'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
function uiArrow(direction=''){
  const icon=one('#home .round .ui-arrow').cloneNode(true);
  if(direction)icon.classList.add(direction);
  return icon;
}
function withArrow(el,direction=''){
  el.append(' ',uiArrow(direction));
  return el;
}
const main = one('main');
const offline=window.guideBundle;
const release=offline?.version||new URL(document.currentScript.src).searchParams.get('v');
function nearChapter(id){
  return new Promise(resolve=>{
    const index=chapters.findIndex(s=>s.id===id);
    function check(){
      if(offline||window!==top||current===index||current===index-1){
        document.removeEventListener('guide:context',check);resolve();
      }
    }
    document.addEventListener('guide:context',check);check();
  });
}
function scrollEdges(el){
  const left=Math.max(0,el.scrollLeft),end=el.scrollWidth-el.clientWidth;
  el.classList.toggle('more-left',left>1);
  el.classList.toggle('more-right',end-left>1);
}
const datasets=new Map();
function guideData(name){
  if(offline)return Promise.resolve(offline.data[name]);
  if(!datasets.has(name))datasets.set(name,fetch('data/'+name+'.json?v='+release)
    .then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.json()})
    .catch(err=>{datasets.delete(name);if(!one('.retry-data')){
      const retry=document.createElement('button');retry.className='retry-data';
      retry.textContent=document.documentElement.lang==='en'?'Data unavailable · Retry':'资料加载失败 · 重新加载';retry.onclick=()=>location.reload();document.body.append(retry)
    }throw err}));
  return datasets.get(name);
}
const aliases={industries:'industry',companies:'ecosystem',policy:'support',policies:'support',parks:'space',funds:'capital',lifestyle:'living',history:'heritage',contact:'reach'};
function route(){
  const url=new URL(location.href),key=url.hash.slice(1);
  if(Object.prototype.hasOwnProperty.call(aliases,key))url.hash=aliases[key];
  if(['ic','med','sw','optics','ai','air','energy'].includes(key)){url.searchParams.set('sector',key);url.hash='ecosystem'}
  if(url.href!==location.href)history.replaceState(null,'',url);
  return url;
}
const initialRoute=route();
const sectorKeys=['ic','optics','med','sw','energy','ai','air'];
const contextChanged=()=>document.dispatchEvent(new Event('guide:context'));
function sharedSector(){return sectorKeys.indexOf(new URL(location.href).searchParams.get('sector'))}
const chapters = all('main > section');
const rail = one('.rail');
const dialog = one('#sheet');
const panel = one('#dialogbody');
const desktop = matchMedia('screen and (min-width:1024px) and (hover:hover) and (pointer:fine)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
let english = false;
try { english = localStorage.getItem('zhuhai-language') === 'en'; } catch {}
if(initialRoute.searchParams.has('lang'))english=initialRoute.searchParams.get('lang')==='en';
let current = 0, sector = 0, desktopOn = false, animation = 0, moving = false;
let lastWheel = -Infinity, consumed = false, accumulated = 0, direction = 0;
let lastFocus, noticeTimer, dialogType = '', presentation = false;
const visitState = {track:0, stage:0, need:0, generated:false, park:''};
const words = (zh,en) => english ? en : zh;
function translate(root = document) {
  for (const el of all('[data-en]',root)) {
    if (el.dataset.zh === undefined) el.dataset.zh = el.textContent;
    el.textContent = words(el.dataset.zh,el.dataset.en);
  }
  for (const el of all('[data-alt], [data-label]',root)) {
    const attr = el.hasAttribute('data-alt') ? 'alt' : 'aria-label';
    if (el.dataset.original === undefined) el.dataset.original = el.getAttribute(attr);
    el.setAttribute(attr, words(el.dataset.original, el.dataset.alt || el.dataset.label));
  }
}
function setLanguage() {
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  translate();
  document.title = words('珠海高新区 · 数字招商门户 4.4.2','Zhuhai High-Tech Zone · Investment Guide 4.4.2');
  one('#lang').textContent = words('English','简体中文');
  updatePresentation();
  mark(current,false);
  document.dispatchEvent(new Event('guide:language'));
}
const menuItems=one('template#menuview').content.querySelectorAll('a span');
function chapterName(i) {
  const item = menuItems[i];
  return words(item.textContent,item.dataset.en);
}
const dots = chapters.map((s,i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-controls',s.id);
  b.append(document.createElement('span'));
  b.onclick = () => navigate(i,{reset:true,history:'push'});
  rail.append(b); return b;
});
const progress = document.createElement('output');
progress.className='reading-progress';
one('header').insertBefore(progress,one('.bar'));
one('#notice').textContent='';
function loadPhotos(section){
  if(!section)return;
  for(const img of all('img[data-src]',section)){
    if(img.dataset.srcset){img.srcset=img.dataset.srcset;delete img.dataset.srcset}
    img.src=img.dataset.src;delete img.dataset.src;
  }
}
if(window!==top||offline)loadPhotos(main);
else{
  const prime=()=>loadPhotos(chapters[1]);
  for(const event of ['wheel','touchstart','keydown'])window.addEventListener(event,prime,{once:true,passive:true});
}
function mark(i,url=true) {
  current = i;
  loadPhotos(chapters[i]);
  if(i>0)loadPhotos(chapters[i+1]);
  dots.forEach((b,j) => {
    const label = chapterName(j);
    b.setAttribute('aria-current',String(i===j));
    b.setAttribute('aria-label',label);
    b.firstChild.textContent = label;
    chapters[j].classList.toggle('active',j===i);
  });
  progress.textContent = String(i+1).padStart(2,'0')+' / '+chapters.length+'　'+chapterName(i);
  contextChanged();
  if (url && location.hash !== '#'+chapters[i].id) history.replaceState(null,'','#'+chapters[i].id);
}
function indexFromHash() {
  const id = route().hash.slice(1);
  // Preserve the old meeting-tool link after merging its section into Contact.
  const found = chapters.findIndex(s => s.id === (id==='contact'?'reach':id));
  return Math.max(0,found);
}
let destination=0, travel=0, anchorFrame=0;
function alignMobile(target){
  cancelAnimationFrame(anchorFrame);
  const align=()=>window.scrollTo(0,Math.round(scrollY+target.getBoundingClientRect().top));
  align();
  anchorFrame=requestAnimationFrame(()=>{
    align();
    anchorFrame=requestAnimationFrame(()=>{align();anchorFrame=0});
  });
}
function stopAnimation() {
  cancelAnimationFrame(animation);main.style.opacity=''; moving=false;main.classList.remove('moving');
}
function navigate(index,options={}) {
  const i=Math.max(0,Math.min(chapters.length-1,index)), target=chapters[i];
  stopAnimation();queued=0;
  loadPhotos(target);
  if(options.reset) target.scrollTop=0;
  destination=i;
  function arrive(){
    const hash='#'+target.id;
    if(options.history==='push'&&location.hash!==hash)history.pushState(null,'',hash);
    mark(i,options.history!=='silent');
  }
  if(!desktopOn){arrive();alignMobile(target);return}
  const start=main.scrollTop, end=target.offsetTop-main.offsetTop;
  if(options.focus!==false){moving=true;target.focus({preventScroll:true});moving=false}
  if(reduced.matches||options.instant||Math.abs(end-start)<1){main.scrollTop=end;arrive();return}
  const distance=end-start;travel=Math.sign(distance);
  if(Math.abs(distance)>main.clientHeight*1.15){
    moving=true;
    const begin=performance.now();let switched=false;
    function crossfade(now){
      const t=Math.min(1,(now-begin)/475);
      main.style.opacity=String(1-.95*Math.sin(Math.PI*t)**2);
      if(t>=.5&&!switched){switched=true;main.scrollTop=end;arrive()}
      if(t<1)animation=requestAnimationFrame(crossfade);
      else{stopAnimation();if(queued&&now<queueUntil&&!inPanel())requestTurn(queued,now)}
    }
    animation=requestAnimationFrame(crossfade);return;
  }
  const then=performance.now(),duration=560+Math.min(1,Math.abs(distance)/main.clientHeight)*100;
  target.querySelector('figure')?.animate?.([{transform:'translateY('+Math.sign(distance)*14+'px)'},{transform:'none'}],{duration,easing:'ease-out'});
  main.classList.add('moving');moving=true;
  function step(now){
    const t=Math.min(1,Math.max(0,(now-then)/duration));
    main.scrollTop=start+(end-start)*(1-(1-t)**4*(1+3*t));
    if(current!==i&&Math.abs(end-main.scrollTop)<=Math.abs(distance)*.48)mark(i,false);
    if(t<1)animation=requestAnimationFrame(step);
    else{
      main.scrollTop=end;arrive();stopAnimation();
      const dir=queued;queued=0;
      if(dir&&now<queueUntil&&!inPanel())requestTurn(dir,now);
    }
  }
  animation=requestAnimationFrame(step);
}
function configure(){
  const index = location.hash ? indexFromHash() : current;
  desktopOn=desktop.matches;stopAnimation();
  document.documentElement.classList.toggle('deck',desktopOn);
  if(desktopOn){window.scrollTo(0,0);navigate(index,{instant:true,focus:false,history:'silent'})}
  else if(location.hash){navigate(index,{instant:true,focus:false,history:'silent'})}
}
function canScroll(el,dir){return dir>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2}
let lastDelta=0,turnAt=-Infinity,queued=0,queueUntil=0;
function inPanel(){return !!one('dialog[open]')||document.documentElement.classList.contains('policy-open')}
function requestTurn(dir,now){
  if(moving){
    if(dir===travel&&canScroll(chapters[destination],dir)){queued=0;return}
    if(dir===-travel){turnAt=now;navigate(destination+dir);return}
    queued=dir;queueUntil=now+620;return
  }
  turnAt=now;navigate(current+dir);
}
document.addEventListener('wheel',e=>{
  if(!desktopOn||inPanel()||e.shiftKey||e.defaultPrevented||e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(e.target.closest('input,select,textarea,[contenteditable=true],.mapart.zoomed'))return;
  if(e.target.closest('.tabs,.archive-track,.table-scroll,.parkgrid,.px-nav,#shelf')&&Math.abs(e.deltaX)>4)return;
  e.preventDefault();
  const now=performance.now(),gap=now-lastWheel;
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?main.clientHeight:1),delta=Math.abs(dy),dir=Math.sign(dy);
  const reverse=dir!==direction,discrete=e.deltaMode!==0||(Number.isInteger(delta)&&delta>=80);
  const fresh=gap>(discrete?110:185)||(gap>74&&delta>Math.max(lastDelta*2.7,32));
  lastWheel=now;lastDelta=delta;
  if(reverse&&delta<3&&!fresh)return;
  if(reverse||fresh){accumulated=0;consumed=false;direction=dir}
  if(consumed)return;
  const s=chapters[current];
  if(!moving&&canScroll(s,dir)){
    s.scrollTop+=dy;accumulated=0;consumed=!canScroll(s,dir);return;
  }
  accumulated+=delta;
  if(accumulated<34)return;
  consumed=true;
  requestTurn(dir,now);
},{passive:false});
document.addEventListener('keydown',e=>{
  if(one('.plan-zoom[open],#pdf-options[open]'))return;
  if(e.key==='Escape'&&dialog.open){closeSheet();return}
  if(!desktopOn||dialog.open||document.documentElement.classList.contains("policy-open")||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
  if(e.target.closest('input,select,textarea,summary,[contenteditable=true],.mapart.zoomed'))return;
  if(e.target.closest('.tabs,.archive-track,.table-scroll,.parkgrid,.px-nav,#shelf')&&['ArrowLeft','ArrowRight'].includes(e.key))return;
  const steps={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1};
  if(!(e.key in steps)&&e.key!=='Home'&&e.key!=='End')return;
  e.preventDefault();if(e.repeat)return;
  if(e.key==='Home'||e.key==='End'){navigate(e.key==='Home'?0:chapters.length-1,{reset:true});return}
  const dir=steps[e.key],s=chapters[current];
  if(moving){requestTurn(dir,performance.now());return}
  if(!['ArrowLeft','ArrowRight'].includes(e.key)&&canScroll(s,dir)){s.scrollTop+=dir*(e.key.startsWith('Page')?s.clientHeight*.85:90);return}
  navigate(current+dir);
});
let scrollFrame=0;
window.addEventListener('scroll',()=>{
  if(desktopOn||inPanel()||scrollFrame||anchorFrame)return;
  scrollFrame=requestAnimationFrame(()=>{
    scrollFrame=0;if(anchorFrame||desktopOn||inPanel())return;
    const i=chapters.reduce((last,s,j)=>s.getBoundingClientRect().top<=innerHeight*.38?j:last,0);
    if(i!==current)mark(i);
  });
},{passive:true});
main.addEventListener('focusin',e=>{
  if(!desktopOn||moving)return;
  const index=chapters.indexOf(e.target.closest('section'));
  if(index>=0&&index!==current)navigate(index,{instant:true,focus:false});
});
window.addEventListener('popstate',()=>{const selected=sharedSector();selectSector(Math.max(0,selected),false);document.dispatchEvent(new Event('guide:history'))});
window.addEventListener('hashchange',()=>navigate(indexFromHash(),{instant:true,history:'silent'}));
desktop.addEventListener('change',configure);
window.addEventListener('resize',()=>{if(desktopOn)navigate(current,{instant:true,focus:false,history:'silent'})});
function selectSector(i,updateURL=true){
  if(i<0||i>=sectorKeys.length)return;
  sector=i;visitState.track=i;
  if(updateURL&&!offline){
    const link=new URL(location.href);link.searchParams.set('sector',sectorKeys[i]);link.searchParams.delete('policy');
    history.replaceState(null,'',link);
  }
  all('[data-select-sector]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  all('.sector[data-sector]').forEach((s,j)=>s.hidden=j!==i);
  document.dispatchEvent(new CustomEvent('guide:sector',{detail:sectorKeys[i]}));
  contextChanged();
}
function selectPoint(map,i){
  all('[data-point]',map).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.point===i)));
  all('[data-note]',map).forEach(n=>n.hidden=+n.dataset.note!==i);
}
function filterParks(i){
  all('#space button[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.filter===i)));
  all('.park').forEach(p=>p.hidden=i!==0&&!p.dataset.filters.split(' ').includes(String(i)));
  document.dispatchEvent(new Event('guide:parkfilter'));
}
function openSheet(type){
  if(moving)navigate(current,{instant:true,focus:false});
  if(!dialog.open)lastFocus=document.activeElement;
  panel.replaceChildren();dialogType=type;
  if(type==='menu'||type==='visit')panel.append(one('#'+type+'view').content.cloneNode(true));
  else if(type==='contact')panel.append(one('.contact-card',one('#reach')).cloneNode(true));
  else if(type==='heritage')document.dispatchEvent(new Event('guide:heritage'));
  else if(type==='investment')document.dispatchEvent(new Event('guide:investment'));
  else if(type==='enterprise')document.dispatchEvent(new Event('guide:company'));
  else if(type.startsWith('park')){
    const card=all('.park')[Number(type.slice(4))];
    panel.append(card.querySelector('h3').cloneNode(true),...Array.from(card.querySelector('.parkcopy').children).map(x=>x.cloneNode(true)));
    const b=one('[data-visit]').cloneNode(true);b.dataset.parkName=card.querySelector('h3 span').dataset.zh;panel.append(b);
    document.dispatchEvent(new CustomEvent('guide:parkdetails',{detail:Number(type.slice(4))}));
  }else{
    const wechat=type==='wechat',title=document.createElement('h2'),im=document.createElement('img'),hint=document.createElement('p');
    title.textContent=wechat?words('添加招商联系人','Connect on WeChat'):words('分享投资指南','Share the investment guide');
    im.src=!wechat&&offline?offline.qr(shareBase()+'#'+chapters[current].id):wechat?'wechat-qr.svg':'assets/guide-qr.svg';im.className='largeqr';im.alt=title.textContent;
    hint.textContent=words('用微信扫一扫，或长按二维码保存、识别。','Scan in WeChat or press and hold the code to save it.');
    panel.append(title,im,hint);
    if(!wechat){const b=document.createElement('button');b.dataset.copyChapter='';b.textContent=words('复制当前章节链接','Copy chapter link');b.className='outline';panel.append(b)}
  }
  loadPhotos(panel);translate(panel);
  if(type==='visit' && visitState.park){
    const title=all('.park')[Number(visitState.park.slice(4))].querySelector('h3').textContent.trim();
    const note=document.createElement('p');note.dataset.selectedPark='';note.textContent=words('拟考察园区 · ','Selected facility · ')+title;
    panel.querySelector('h2').after(note);
  }
  if(type==='visit'){document.dispatchEvent(new Event('guide:visit'));for(const key of ['track','stage','need'])one('#'+key).value=visitState[key];if(visitState.generated)generate()}
  if(!dialog.open){
    try{dialog.showModal()}catch{dialog.setAttribute('open','');dialog.classList.add('sheet-fallback')}
    document.body.classList.add('modal');
  }
  all('[data-menu]').forEach(b=>b.setAttribute('aria-expanded',String(type==='menu')));
  dialog.scrollTop=0;one('[data-close]',dialog).focus({preventScroll:true});
}
function closeSheet(){if(dialog.close)dialog.close();else dialog.removeAttribute('open');document.body.classList.remove('modal');if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})}
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  dialog.classList.remove('sheet-fallback');
  document.body.classList.remove('modal');
  all('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()}});
async function generate(){
  const advice=one('#advice');
  if(!one('.network')){
    advice.textContent=words('正在匹配产业资料…','Matching sector information…');
    try{await window.atlasReady}catch{advice.textContent=words('请重新加载资料','Reload the guide to retry');return}
    if(!advice.isConnected||!dialog.open)return;
  }
  for(const key of ['track','stage','need'])visitState[key]=+one('#'+key).value;
  visitState.generated=true;
  const sectorPanel=all('.sector')[visitState.track];
  const stages=words(['准备核心团队履历、知识产权清单和原型验证结果。','记录中试批量、工艺参数和拟验证的质量指标。','列明扩产规模、设备到场时间、订单及分期用地需求。','说明总部职能、团队规模和与本地制造基地的分工。'],['Bring the team profile, IP register and prototype results.','Specify pilot lot size, process parameters and quality criteria.','Provide a capacity plan, delivery dates, orders and phased site requirements.','Outline HQ functions, headcount and responsibilities shared with local operations.']);
  const needs=words(['现场核对层高、荷载、供电与交付清单。','与平台确认检测资质、样品要求及排期。','准备融资规模、资金用途、股权结构和财务预测。','梳理招聘岗位、入职时间及人才住房申请类别。'],['Verify height, load rating, power and handover terms on site.','Confirm accreditation, sample requirements and the testing schedule.','Prepare the funding target, use of funds, cap table and forecasts.','List vacancies, start dates and relevant housing categories.']);
  const out=one('#advice');out.replaceChildren();
  for(const s of [sectorPanel.querySelector('h3').textContent,sectorPanel.querySelector('.record:last-child>div').textContent,stages[visitState.stage],needs[visitState.need]]){const p=document.createElement('p');p.textContent=s;out.append(p)}
  document.dispatchEvent(new Event('guide:advice'));
}
function toast(s){clearTimeout(noticeTimer);one('#notice').textContent=s;noticeTimer=setTimeout(()=>one('#notice').textContent='',2300)}
function shareBase(){
 const u=new URL(offline?.site||location.href);u.hash='';u.searchParams.delete('export');
 if(offline){
   u.searchParams.set('sector',sectorKeys[sector]);
   const h=one('#heritage');
   if(h.dataset.topic){u.searchParams.set('heritage',h.dataset.topic);u.searchParams.set('entry',h.dataset.entry)}
 }
 u.searchParams.set('lang',english?'en':'zh');return u.href;
}
async function copyLink(chapter){
 const url=shareBase()+(chapter?'#'+chapters[current].id:'');
 try{await navigator.clipboard.writeText(url);toast(words('链接已复制','Link copied'))}
 catch{window.prompt(words('复制此链接','Copy this link'),url)}
}
async function share(){
 const url=shareBase()+'#'+chapters[current].id;
 if(navigator.share){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}}
 openSheet('guide');
}
function updatePresentation(){one('#present').textContent=presentation?words('退出演示','Exit show'):words('演示','Present')}
function fullscreenChanged(){presentation=Boolean(document.fullscreenElement||document.webkitFullscreenElement);updatePresentation()}
document.addEventListener('fullscreenchange',fullscreenChanged);document.addEventListener('webkitfullscreenchange',fullscreenChanged);
async function togglePresentation(){
 try{
   if(presentation){await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}
   else{const el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}
 }catch{toast(words('请使用浏览器全屏菜单','Use your browser’s full-screen command'))}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.matches('a[href^="#"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){const index=chapters.findIndex(s=>'#'+s.id===b.hash);if(index<0)return;e.preventDefault();if(dialog.open)closeSheet();if(b.hasAttribute('data-sector-link'))selectSector(+b.dataset.sectorLink);navigate(index,{reset:true,history:'push'});return}
 if(b.id==='lang'){english=!english;if(!offline)history.replaceState(null,'',shareBase()+location.hash);try{localStorage.setItem('zhuhai-language',english?'en':'zh')}catch{}setLanguage();return}
 if(b.id==='present')togglePresentation();
 else if(b.hasAttribute('data-contact'))openSheet('contact');
 else if(b.hasAttribute('data-menu'))openSheet('menu');
 else if(b.hasAttribute('data-close'))closeSheet();
 else if(b.hasAttribute('data-visit')){visitState.park=dialogType.startsWith('park') && dialog.open ? dialogType : '';openSheet('visit')}
 else if(b.hasAttribute('data-generate'))generate();
 else if(b.hasAttribute('data-select-sector'))selectSector(+b.dataset.selectSector);
 else if(b.matches('#space button[data-filter]'))filterParks(+b.dataset.filter);
 else if(b.hasAttribute('data-point'))selectPoint(b.closest('.atlas'),+b.dataset.point);
 else if(b.hasAttribute('data-park'))openSheet('park'+b.dataset.park);
 else if(b.hasAttribute('data-qr'))openSheet(b.dataset.qr);
 else if(b.hasAttribute('data-share'))share();
 else if(b.hasAttribute('data-copy'))copyLink(false);
 else if(b.hasAttribute('data-copy-chapter'))copyLink(true);
 else if(b.hasAttribute('data-print')){if(dialog.open)closeSheet();showExport()}
});
panel.addEventListener('change',e=>{if(['track','stage','need'].includes(e.target.id)){visitState[e.target.id]=+e.target.value;if(e.target.id==='track'){selectSector(visitState.track);visitState.park='';panel.querySelector('[data-selected-park]')?.remove()}
 if(visitState.generated)generate()}});
selectSector(Math.max(0,sharedSector()),false);filterParks(0);all('.atlas').forEach(m=>selectPoint(m,0));setLanguage();configure();
// Only animate the visible total; the report always retains its exact value.
const headlineTotal = one('.fundnum > span');
let counterFrame = 0;
const counterObserver = new IntersectionObserver(entries => {
  cancelAnimationFrame(counterFrame);
  const value = words('173.09','17.309');
  headlineTotal.textContent=value;
  if (!entries[0].isIntersecting || reduced.matches || matchMedia('print').matches) return;
  const started=performance.now(), originalLanguage=english;
  function tick(now){
    if(english!==originalLanguage||reduced.matches||matchMedia('print').matches){headlineTotal.textContent=words('173.09','17.309');return}
    const fraction=Math.min(1,(now-started)/500);
    headlineTotal.textContent=(Number(value)*(1-Math.pow(1-fraction,3))).toFixed(english?3:2);
    if(fraction<1)counterFrame=requestAnimationFrame(tick);
  }
  counterFrame=requestAnimationFrame(tick);
},{threshold:.5});
counterObserver.observe(headlineTotal);
window.addEventListener('beforeprint',()=>{cancelAnimationFrame(counterFrame);headlineTotal.textContent=words('173.09','17.309')});
const panorama=one('.panorama');
panorama.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!desktopOn||reduced.matches)return;
  const bounds=panorama.getBoundingClientRect();
  panorama.style.setProperty('--drift',((e.clientX-bounds.left)/bounds.width-.5)*4+'px');
});
panorama.addEventListener('pointerleave',()=>panorama.style.removeProperty('--drift'));
