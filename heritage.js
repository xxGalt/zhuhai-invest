(() => {
  'use strict';
  const host=one('#heritage'),tabs=one('#heritage-tabs'),view=one('#exhibit'),shelf=one('#shelf');
  const labels={events:['历史沿革','Timeline'],people:['近代名人','People'],places:['古镇古村','Villages'],living:['非遗民俗','Living heritage'],venues:['文化场馆','Museums']};
  const choices={events:'listing',people:'tingshu',places:'garden',living:'jinhua',venues:'memorial'};
  const t=pair=>pair[english?1:0];
  const make=(tag,cls='',value='')=>{
    const el=document.createElement(tag);el.className=cls;if(value)el.textContent=value;return el;
  };
  const action=(caption,fn,cls='')=>{const b=make('button',cls,caption);b.type='button';b.onclick=fn;return b};
  function link(url,label){
    const a=make('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
  }
  let db,topic='events',opened;
  const emit=name=>document.dispatchEvent(new Event('guide:'+name));
  function routeState(){
    const q=new URL(location.href).searchParams;
    topic=Object.keys(labels).includes(q.get('heritage'))?q.get('heritage'):'events';
    if(db[topic].some(item=>item.id===q.get('entry')))choices[topic]=q.get('entry');
  }
  function select(key,id){
    topic=key;if(id)choices[key]=id;
    const u=new URL(location.href);
    u.searchParams.set('heritage',key);u.searchParams.set('entry',choices[key]);history.replaceState(null,'',u);
    render();emit('context');
  }
  function show(item){opened=item;openSheet('heritage')}
  function picture(id){
    const p=db.photography[id],fig=make('figure',p.author?'site-photo':'portrait');
    const img=make('img');img.loading='lazy';img.decoding='async';img.alt=t(p.name);img.referrerPolicy='no-referrer';
    const caption=make('figcaption','',t(p.name));
    if(p.author)caption.append('  ·  ',link(p.source,p.author),'  /  ',link(p.licenseURL,p.license));
    img.onerror=()=>{
      if(!fig.isConnected)return;
      if(p.author){
        const alt=id==='temples'?['guoan','tingshu']:['shaoyi','guoan'];
        const fallback=make('div','archive-pair');
        for(const key of alt)fallback.append(picture(key));
        fig.replaceWith(fallback);
      }else fig.replaceWith(make('b','portrait-label',t(p.name)));
    };
    img.src=p.path;fig.append(img,caption);return fig;
  }
  function nowPhoto(){
    const fig=make('figure','site-photo'),img=make('img');
    img.loading='lazy';img.src='assets/harbour-960.webp';img.alt=words('港湾一号','Tech Bay No. 1');
    fig.append(img,make('figcaption','',img.alt));return fig;
  }
  const related=(a,b)=>a.relatedPeople.some(k=>b.relatedPeople.includes(k));
  function details(){
    const item=opened;if(!item)return;
    panel.append(make('small','subhead',t(labels[item.category])+'   /   '+t(item.time)),make('h2','',t(item.name)));
    if(!english)panel.append(make('small','archive-en',item.name[1]));
    if(item.image)panel.append(picture(item.image));
    panel.append(make('p','',t(item.summary)));
    const connections=make('div','connections');
    for(const cat of ['people','events','places','venues']){
      if(cat===item.category)continue;
      for(const row of db[cat].filter(x=>related(item,x)).slice(0,3))
        connections.append(action(t(row.name)+' ↗',()=>show(row)));
    }
    panel.append(connections);
    if(['places','venues'].includes(item.category)){
      const query=item.id==='home'?'唐绍仪故居':item.name[0];
      panel.append(link('https://uri.amap.com/search?keyword='+encodeURIComponent('珠海市 '+query)+'&city=珠海&callnative=0',words('在高德地图中查找 ↗','Find on Amap ↗')));
    }
    panel.append(action(words('返回图鉴','Back to collection'),closeSheet,'archive-back'));
  }
  document.addEventListener('guide:heritage',details);
  function drawView(item){
    const key=item.image||({events:'villa',places:'garden',living:'hall',venues:'villa'})[topic];
    const box=make('div','exhibit-body'),copy=make('div','exhibit-note');
    if(item.id==='today')box.append(picture('garden'),nowPhoto());
    else if(key)box.append(picture(key));
    else box.append(make('div','archive-type',item.name[0]));
    const title=item.id==='today'?words('开放求新，崇文重教。','Openness, learning and discovery.'):t(item.name);
    copy.append(make('small','',t(item.time)+'   /   '+t(item.place)),action(title+'  ↗',()=>show(item)),make('p','',item.id==='today'?words('从近代实业先驱，到今天的科技创新。','From industrial pioneers to the innovators of today.'):t(item.summary)));
    if(topic==='events')for(const id of item.relatedPeople){
      const p=db.people.find(x=>x.id===id);if(p)copy.append(action(t(p.name),()=>show(p),'person-link'));
    }
    view.replaceChildren(box,copy);
  }
  function drag(track){
    let start,suppress=false;
    track.onpointerdown=e=>{
      if(e.pointerType!=='mouse'||e.button!==0)return;
      start={x:e.clientX,left:track.scrollLeft};suppress=false;
    };
    track.onpointermove=e=>{
      if(!start||!(e.buttons&1))return;
      const dx=e.clientX-start.x;
      if(Math.abs(dx)>5){suppress=true;track.setPointerCapture?.(e.pointerId);track.scrollLeft=start.left-dx}
    };
    track.onpointerup=track.onpointercancel=()=>{start=null};
    track.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false}},true);
  }
  function keepVisible(row,el){
    if(!el||row.scrollWidth<=row.clientWidth)return;
    const offset=el.offsetLeft-row.scrollLeft;
    if(offset<0||offset+el.offsetWidth>row.clientWidth)
      row.scrollTo({left:el.offsetLeft-(row.clientWidth-el.offsetWidth)/2,behavior:reduced.matches?'auto':'smooth'});
  }
  function render(){
    if(!db)return;
    const changed=host.dataset.topic!==topic;
    host.dataset.topic=topic;
    for(const b of tabs.children){
      b.textContent=t(labels[b.dataset.key]);b.setAttribute('aria-pressed',String(topic===b.dataset.key));
    }
    keepVisible(tabs,tabs.querySelector('[aria-pressed=true]'));
    const item=db[topic].find(row=>row.id===choices[topic]);
    const old=one('.archive-track',shelf),offset=changed?0:old?.scrollLeft||0;
    drawView(item);
    const track=make('div','archive-track '+topic);
    const bar=make('div','archive-nav');
    const move=dir=>track.scrollBy({left:dir*track.clientWidth*.75,behavior:reduced.matches?'auto':'smooth'});
    bar.append(make('span','',topic==='living'?words('活着的文化  /  LIVING HERITAGE','LIVING HERITAGE'):t(labels[topic])+'   /   '+db[topic].length));
    if(topic==='events')bar.append(action(words('探索人物 ↗','People ↗'),()=>select('people')),action(words('文化地标 ↗','Landmarks ↗'),()=>select('places')));
    for(const dir of [-1,1]){
      const b=action(dir===1?'→':'←',()=>move(dir),'track-move');
      b.setAttribute('aria-label',dir===1?words('下一组','Next group'):words('上一组','Previous group'));bar.append(b)
    }
    for(const [index,row] of db[topic].entries()){
      const btn=action('',()=>{
        if(item!==row)select(row.category,row.id);
        if(row.category!=='events'||item===row)show(row)
      });
      btn.setAttribute('aria-pressed',String(row===item));
      const line=make('small','',topic==='events'?t(row.time):String(index+1).padStart(2,'0'));
      if(topic==='people'&&row.image){
        const img=make('img');img.src=row.imagePath;img.loading='lazy';img.alt='';img.draggable=false;line.replaceChildren(img);
      }
      btn.append(line,make('b','',t(row.name)));
      if(topic==='people')btn.append(make('em','',english?row.name[0]:row.name[1]));
      if(topic!=='events'&&topic!=='venues')btn.append(make('span','',t(row.heading)));
      if(topic==='events')btn.append(make('span','event-mini',t(row.summary)));
      track.append(btn);
    }
    drag(track);shelf.replaceChildren(bar,track);track.scrollLeft=offset;
    keepVisible(track,track.querySelector('[aria-pressed=true]'));emit('controls');
  }
  function printArchive(){
    if(!db)return;
    const out=one('#history-print');out.replaceChildren();
    for(const key of Object.keys(labels)){
      out.append(make('h3','',t(labels[key])));
      for(const row of db[key])out.append(make('p','',(key==='events'?t(row.time)+'   ':'')+t(row.name)+'  ·  '+t(row.summary)));
    }
  }
  const activate=()=>{if(db&&!host.dataset.topic&&(host.classList.contains('active')||one('#living.active')||location.hash==='#heritage')){render();emit('context')}};
  document.addEventListener('guide:context',activate);
  document.addEventListener('guide:history',()=>{if(db){routeState();render()}});
  document.addEventListener('guide:language',()=>{if(host.dataset.topic)render()});
  window.addEventListener('beforeprint',printArchive);
  async function init(){
    try{
      db=await guideData('heritage');routeState();
      for(const key of Object.keys(labels)){
        const b=action('',()=>select(key));b.dataset.key=key;tabs.append(b)
      }
      activate();
    }catch(e){view.replaceChildren(action(words('重新加载人文图鉴','Reload collection'),init));console.warn(e)}
  }
  init();
})();