(() => {
  'use strict';
  const controls = new Map();
  const selector = '.rail,.bar,.mobilebar,.tabs.sectors,.tabs.filters,.px-nav,.policy-level';
  const resizing = new ResizeObserver(entries => entries.forEach(({target}) => position(target)));
  function position(group) {
    const state = controls.get(group);
    if (!state || !group.clientWidth) return;
    const target = state.preview || group.querySelector('[aria-current="true"],[aria-pressed="true"]')
      || (group.matches('.mobilebar') && document.querySelector('#home.active') && group.querySelector('a'));
    group.classList.toggle('lit', Boolean(target));
    if (!target) return;
    group.style.setProperty('--sx', target.offsetLeft+'px');
    group.style.setProperty('--sy', target.offsetTop+'px');
    group.style.setProperty('--sw', target.offsetWidth+'px');
    group.style.setProperty('--sh', target.offsetHeight+'px');
  }
  function connect() {
    for (const group of document.querySelectorAll(selector)) {
      if (!controls.has(group)) {
        const state={preview:null};
        controls.set(group,state);group.classList.add('glass-group');
        if (group.matches('.bar,.mobilebar')) {
          const preview=e=>{state.preview=e.target.closest('button,a');position(group)};
          const clear=()=>{state.preview=null;position(group)};
          group.addEventListener('pointerover',preview);group.addEventListener('pointerleave',clear);
          group.addEventListener('focusin',preview);group.addEventListener('focusout',clear);
        }
        new MutationObserver(()=>position(group)).observe(group,{attributes:true,subtree:true,attributeFilter:['aria-current','aria-pressed']});
        resizing.observe(group);
      }
      position(group);
    }
  }
  ['guide:controls','guide:context','guide:language'].forEach(name=>document.addEventListener(name,connect));
  window.addEventListener('resize',connect);document.fonts.ready.then(connect);connect();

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
      const img=element('img',key);img.src=c.logo[key];img.alt='';wrap.append(img);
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
    const c=selected;panel.append(element('small','subhead',text(c.sector)),element('h2','',text(c.shortName)),element('p','',text(c.fullName)),
      element('strong','case-outcome',text(c.display)),element('p','',text(c.business)),element('p','',text(c.outcome)),
      element('p','resource-note',text(c.disclosure)));
  });
  fetch('data/investments.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(data=>{
    function render(){
      const leads=element('div','lead-cases'),listed=element('div','listed-cases'),grid=element('div','portfolio-grid');
      data.companies.forEach((c,i)=>(i<2?leads:listed).append(company(c,i<2)));
      grid.append(leads,listed);
      area.replaceChildren(element('h3','portfolio-heading',text(['代表性被投企业','Selected portfolio companies'])),grid);
    }
    document.addEventListener('guide:language',render);render();
  }).catch(()=>{area.hidden=true});
})();
