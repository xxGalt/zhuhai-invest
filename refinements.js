(() => {
  'use strict';
  const controls = new WeakMap();
  const selector = '.rail,.bar,.mobilebar,.tabs.sectors,.tabs.filters,#heritage-tabs,.cal-tabs,.export-tabs,.px-nav,.policy-level';
  const resizing = typeof ResizeObserver==='function'?new ResizeObserver(entries=>entries.forEach(({target})=>position(target.closest('.glass-group')))):null;
  const changes=new MutationObserver(records=>{
    const groups=new Set(records.map(r=>r.target.closest('.glass-group')));
    groups.forEach(group=>{if(group)position(group)});
  });
  let observed=[];
  function position(group,reveal=true) {
    const state = controls.get(group);
    if (!state || !group.clientWidth) return;
    const target = state.preview || group.querySelector('[aria-current="true"],[aria-pressed="true"]')
      || (group.matches('.mobilebar') && document.querySelector('#home.active') && group.querySelector('a'));
    group.classList.toggle('lit', Boolean(target));
    if(group.matches('.sectors'))scrollEdges(group);
    if(state.active!==target){
      if(state.active&&!group.matches('.sectors'))resizing?.unobserve(state.active);
      state.active=target;
      if(target)resizing?.observe(target);
    }
    if (!target) return;
    const tabs=group.matches('.tabs');
    const layout=tabs && (state.lang!==document.documentElement.lang||state.width!==group.clientWidth);
    if(layout){
      state.lang=document.documentElement.lang;state.width=group.clientWidth;
      group.classList.add('realign');
      requestAnimationFrame(()=>group.classList.remove('realign'));
    }
    if(reveal&&tabs&&!state.preview&&group.scrollWidth>group.clientWidth){
      const left=target.offsetLeft-group.scrollLeft;
      if(left<12||left+target.offsetWidth>group.clientWidth-12)group.scrollTo({left:target.offsetLeft-(group.clientWidth-target.offsetWidth)/2,behavior:layout||reduced.matches?'auto':'smooth'});
    }
    group.style.setProperty('--sx', target.offsetLeft+'px');
    group.style.setProperty('--sy', target.offsetTop+'px');
    group.style.setProperty('--sw', target.offsetWidth+'px');
    group.style.setProperty('--sh', target.offsetHeight+'px');
  }
  function connect() {
    if(observed.some(el=>!el.isConnected)){changes.disconnect();resizing?.disconnect();observed=[];}
    for (const group of document.querySelectorAll(selector)) {
      if (!controls.has(group)) {
        const state={preview:null};
        if(group.matches('.sectors')){
          const edges=()=>scrollEdges(group);
          group.addEventListener('scrollend',()=>position(group,false));
          group.addEventListener('scroll',edges,{passive:true});
          group.addEventListener('transitionend',edges);
        }
        controls.set(group,state);group.classList.add('glass-group');
        if (group.matches('.bar,.mobilebar')) {
          const preview=e=>{state.preview=e.target.closest('button,a');position(group)};
          const clear=()=>{state.preview=null;position(group)};
          group.addEventListener('pointerover',preview);group.addEventListener('pointerleave',clear);
          group.addEventListener('focusin',preview);group.addEventListener('focusout',clear);
        }
      }
      if(!observed.includes(group)){
        observed.push(group);
        changes.observe(group,{attributes:true,subtree:true,attributeFilter:['aria-current','aria-pressed']});
        resizing?.observe(group);
        if(group.matches('.sectors'))for(const b of group.children)resizing?.observe(b);
        controls.get(group).active=null;
      }
      position(group);
    }
  }
  let pending;
  function schedule(){
    cancelAnimationFrame(pending);pending=requestAnimationFrame(connect);
  }
  ['guide:controls','guide:context','guide:language'].forEach(name=>document.addEventListener(name,schedule));
  window.addEventListener('resize',schedule);document.fonts.ready.then(schedule);connect();

  const area=document.querySelector('#portfolio');
  let selected;
  function text(pair){return pair[document.documentElement.lang==='en'?1:0]}
  function element(tag,cls,value) {
    const n=document.createElement(tag);
    if(cls)n.className=cls;if(value)n.textContent=value;return n;
  }
  function logo(c) {
    if(!c.logo)return null;
    const wrap=element('span','portfolio-mark');
    for(const key of ['white','color']){
      const img=element('img',key);img.loading='lazy';img.src=c.logo[key];img.alt='';wrap.append(img);
    }
    return wrap;
  }
  function company(c,featured){
    const b=element('button',featured?'lead-case':'listed-case');b.type='button';
    const mark=logo(c);if(mark)b.append(mark);
    b.append(element('strong','company-name',text(c.shortName)));
    b.append(element('span','capital-result',text(c.display)));
    b.append(element('span','capital-caption',text(featured?c.caption:c.business)));
    b.onclick=()=>{selected=c;openSheet('investment')};return b;
  }
  document.addEventListener('guide:investment',()=>{
    if(!selected)return;
    const c=selected;panel.append(element('small','subhead',text(c.sector)),element('h2','',text(c.shortName)),element('p','',english?text(c.fullName)+' · '+c.fullName[0]:text(c.fullName)),
      element('strong','case-outcome',text(c.display)),element('p','',text(c.business)),element('p','',text(c.outcome)),
      element('p','resource-note',text(c.disclosure)));
  });
  nearChapter('capital').then(()=>guideData('investments')).then(data=>{
    function render(){
      const grid=element('div','portfolio-grid');
      const groups=[['并购案例','Acquisition'],['上市案例','Listings'],['成长型投资','Early & growth capital']];
      [[data.companies[0]],data.companies.slice(1),data.growth.filter(x=>x.verification==='reported')].forEach((items,i)=>{
        const group=element('div','case-group');
        group.append(element('h3','portfolio-heading',text(groups[i])));
        items.forEach(c=>{
          const b=company(c,i===0);
          b.append(element('small','case-sector',text(c.sector)),element('p','print-copy',text(c.outcome)+' '+text(c.disclosure)));
          group.append(b);
        });grid.append(group);
      });area.replaceChildren(grid);
    }
    document.addEventListener('guide:language',render);render();
  }).catch(()=>{area.hidden=true});
})();
