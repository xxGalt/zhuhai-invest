function showExport(mode='current'){
  const box=document.querySelector('#pdf-options')||document.createElement('dialog');
  box.id='pdf-options';box.replaceChildren();document.body.append(box);
  const state={mode,lang:english?'en':'zh',format:'wide',industry:sectorKeys[sector]};
  const make=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt||'';box.append(el);return el};
  const close=make('button','×');close.style.cssText='float:right;font-size:28px';close.onclick=()=>box.close();
  close.setAttribute('aria-label',words('关闭','Close'));
  make('h2',words('导出与分享','Export & share'));
  const copy=()=>{
    const b=make('button',words('复制在线链接','Copy online link'));
    b.className='share-link';b.onclick=()=>copyLink(true);
  };
  if(offline){
    make('p',words('离线版 · 数据更新 ','Offline · Data updated ')+offline.generated);
    const save=make('button',words('打印当前章节 / 保存为 PDF','Print chapter / Save as PDF'));
    save.className='share-link';save.onclick=async()=>{
      box.close();
      if(current===4)await window.atlasReady;
      if(current===11)await window.heritageReady;
      await Promise.all(all('img',chapters[current]).filter(i=>i.offsetWidth).map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));
      window.print();
    };
    make('p',words('企业官网、在线地图和在线链接需要联网。','Company websites, maps and online links require internet access.'));
    copy();box.showModal();return;
  }
  function group(key,label,items){
    make('p',label);
    const bar=make('div');bar.className='export-tabs';
    for(const [id,title] of Object.entries(items)){
      const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',String(id===state[key]));
      b.onclick=()=>{state[key]=id;for(const el of bar.children)el.setAttribute('aria-pressed',String(el===b));refresh()};
      bar.append(b);
    }
  }
  group('mode',words('导出范围','Scope'),{full:words('完整招商画册','Full guide'),sector:words('专项产业指南','Industry'),current:words('当前页面','Current')});
  const select=make('select');select.setAttribute('aria-label',words('选择产业','Select industry'));
  all('.sector h3').forEach((n,i)=>select.add(new Option(n.textContent.trim(),sectorKeys[i])));
  select.value=state.industry;select.onchange=()=>{state.industry=select.value;refresh()};
  group('lang',words('画册语言','Language'),{zh:'简体中文',en:'English'});
  group('format',words('页面规格','Format'),{wide:words('16:9 数字画册','16:9 digital'),a4:words('A4 横版','A4 landscape')});
  const status=make('p');status.role='status';
  const download=make('a',words('下载 PDF','Download PDF')),preview=make('a',words('预览并保存为 PDF','Preview & save as PDF'));
  withArrow(download,'down');withArrow(preview);
  preview.target='_blank';preview.rel='noopener';
  const retry=make('button',words('重新加载','Retry'));
  const html=make('a',words('下载离线交互网页 HTML','Download offline HTML'));
  html.download='zhuhai-invest-offline.html';html.hidden=true;
  const meta=make('small');
  make('p',words('下载后可在电脑浏览器中离线打开。手机文件预览可能不支持全部交互功能。','Open the downloaded file in a desktop browser. Mobile previews may not support every interaction.'));
  copy();
  let index,failed=false;
  async function init(){
    failed=false;refresh();
    try{const r=await fetch('publications/index.json?v='+release,{cache:'no-cache'});if(!r.ok)throw Error();index=await r.json()}catch{failed=true}
    refresh();
  }
  function refresh(){
    if(index?.offline&&index.version===release){
      html.href='publications/'+html.download+'?v='+index.digest;
      html.hidden=false;meta.textContent=(index.offline.size/1e6).toFixed(2)+' MB · '+index.generated;
    }
    const custom=state.mode==='current';
    select.hidden=state.mode!=='sector';retry.hidden=!failed||custom;
    const q=new URLSearchParams(location.search);
    q.delete('export');q.set('mode',state.mode);q.set('lang',state.lang);q.set('format',state.format);q.set('chapter',chapters[current].id);q.set('sector',custom?sectorKeys[sector]:state.industry);
    if(custom&&chapters[current].id==='space')q.set('parks',all('.park:not([hidden]) [data-park]').map(x=>x.dataset.park).join(','));
    if(custom&&chapters[current].id==='heritage'){
      const h=one('#heritage');q.set('heritage',h.dataset.topic||'events');q.set('entry',h.dataset.entry||'listing');
    }
    if(custom&&chapters[current].id==='support'&&one('.px-nav'))q.set('measures',one('.px-nav').dataset.measureIds||'');
    preview.href='print.html?'+q;
    const name=[state.mode==='sector'?state.industry:'full',state.lang,state.format].join('-')+'.pdf';
    const ready=!custom&&index?.version===release&&index.files[name]&&(!index.validThrough||index.validThrough>=Policy.today());
    download.hidden=!ready;
    if(ready){download.href='publications/'+name+'?v='+index.digest;download.download=name}
    if(custom)status.replaceChildren(words('打开预览，选择打印 ','Open preview, then choose Print '),uiArrow('right'),words(' 存储为 PDF。',' Save as PDF.'));
    else status.textContent=ready?index.generated+' · '+index.files[name].pages+words(' 页',' pages'):failed||index?words('下载版本暂不可用，请使用预览保存。','Use the preview to save this edition.'):words('正在检查画册…','Checking edition…');
  }
  retry.onclick=init;box.showModal();init();
  document.dispatchEvent(new Event('guide:controls'));
}
if(window===top&&['sector','full','current'].includes(initialRoute.searchParams.get('export')))addEventListener('load',()=>showExport(initialRoute.searchParams.get('export')),{once:true});