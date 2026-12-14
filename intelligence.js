(() => {
  'use strict';
  const tr=value=>Array.isArray(value)?value[english?1:0]:value.split('|')[english?1:0];
  function node(tag,attrs={},...children){
    const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    n.append(...children);return n;
  }
  const label=(text)=>{const [zh,en]=Array.isArray(text)?text:text.split('|');return node('span',{'data-zh':zh,'data-en':en},words(zh,en))};
  const btn=(text,action,cls='')=>{const n=node('button',{type:'button',class:cls},label(text));n.onclick=action;return n};
  const link=(text,hash)=>node('a',{href:'#'+hash},label(text));
  const names=['半导体与集成电路|Semiconductors & ICs','光通信与光电|Optical communications','生物医药与医疗器械|Biomedicine & devices','软件与信息服务|Software & services','新能源与智能电网|New energy & grids','人工智能与机器人|AI & robotics','低空经济|Civil aviation'];
  const resources=[
    {parks:[2,5,0],lab:'RISC-V生态应用创新中心|RISC-V ecosystem innovation centre',scenario:'芯片开发工具、流片及封测试用|Design tools, tape-out and packaging validation',policies:['eda','mask14','clean']},
    {parks:[2,0],lab:'高校光电研究团队与公共检测平台|University photonics teams and shared testing',scenario:'高速光器件接口与可靠性验证|High-speed interface and reliability testing',policies:['upgrade','clean','lab']},
    {parks:[1,10],lab:'广东省医疗器械质量监督检验所珠海实验室|Zhuhai medical-device quality testing laboratory',scenario:'核对注册检验范围与洁净生产条件|Review registration testing and clean production',policies:['trial','medplant','foreigncert']},
    {parks:[4,8,7],lab:'AI+ OPC 创客社区与智算资源|AI+ OPC community and computing',scenario:'行业软件、数据治理与场景试点|Enterprise software, data governance and pilots',policies:['swrd','swplatform','swcert']},
    {parks:[0,9,2],lab:'高校电力电子与控制研究团队|University power electronics and control groups',scenario:'储能设备、配电及能源管理验证|Storage, distribution and energy-management validation',policies:['green','digital','upgrade']},
    {parks:[3,0],lab:'具身智能创新中心与 OPC 社区|Embodied AI centre & OPC',scenario:'机器人样机、产线及巡检验证|Robot prototyping, line integration and inspection trials',policies:['robot','compute','model']},
    {parks:[0],lab:'银坑动态测试基地|Yinkeng flight tests',scenario:'民用产品测试、适航文件与试验排期|Civil product testing, certification records and scheduling',policies:['flight','airlarge','landingsite']}
  ];
  const facilities=[
  {
    "sectors": [
      "energy",
      "ai",
      "air",
      "optics",
      "ic"
    ],
    "process": [
      "assembly",
      "volume"
    ],
    "address": "金唐路沿线|Jintang Road corridor",
    "size": "约60万㎡ · 项目总建面|Approx. 600,000 m² · entire project",
    "spec": "部分厂房层高最高7.8米，单层超过5,000㎡。|Selected buildings offer heights up to 7.8 m and floors above 5,000 m².",
    "status": "已开园投产|Operating park",
    "photos": [
      "assets/factory.webp",
      "assets/bay7-exterior.webp"
    ],
    "captions": [
      "厂房内部|Workshop interior",
      "园区外景|Park exterior"
    ],
    "url": "https://www.zhuhai-hitech.gov.cn/gxxw/mtkt/content/mpost_3477245.html",
    "name": "港湾7号 · 智造超级工厂|Tech Bay 7 · Superfactory",
    "groups": "3",
    "focus": "先进制造|Manufacturing",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "med"
    ],
    "process": [
      "clean",
      "testing",
      "assembly"
    ],
    "address": "高新区香山路1888号|1888 Xiangshan Road, High-Tech Zone",
    "size": "约60万㎡ · 项目整体|Approx. 600,000 m² · overall programme",
    "spec": "按产品分类核对洁净分区、排放许可及注册检验。|Review clean zoning, discharge approvals and registration testing by product.",
    "status": "分地块建设与交付，已有企业进驻|Phased delivery with tenant occupancy",
    "photos": [
      "assets/medical.webp"
    ],
    "captions": [
      "厂房内部|Workshop interior"
    ],
    "url": "https://zhgxjs.com/info/41.html",
    "name": "港湾8号 · 大湾区医疗器械生物医药产业园|Tech Bay 8 · Medical & Biopharma",
    "groups": "4",
    "focus": "医疗器械与生物医药|Medical devices & biomedicine",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "ic",
      "optics",
      "energy"
    ],
    "process": [
      "clean",
      "assembly",
      "volume",
      "testing"
    ],
    "address": "北围片区 · 新沙五路625号|625 Xinsha Fifth Road, Beiwei",
    "size": "一期一号厂房单层约1.2万㎡|Approx. 12,000 m² per floor in Phase I, Building 1",
    "spec": "一期一号厂房首层10米，货梯最大载重5吨。|Phase I Building 1: 10 m ground floor and freight lifts up to 5 tonnes.",
    "status": "按具体栋号核对单元及交期|Check unit and handover by building",
    "photos": [
      "assets/chip.webp"
    ],
    "captions": [
      "厂房内部|Workshop interior"
    ],
    "url": "https://www.zhuhai-hitech.gov.cn/zhgxztzcjzx/gkmlpt/content/3/3504/mpost_3504319.html",
    "name": "格创 · 芯谷|Gechuang · Chip Valley",
    "groups": "3 4",
    "focus": "集成电路与智能制造|ICs & smart manufacturing",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "ai",
      "sw"
    ],
    "process": [
      "assembly",
      "testing"
    ],
    "address": "京珠高速西侧 · 京珠西B组团|West of the expressway · Jingzhuxi Cluster B",
    "size": "约10.2万㎡ · 园区建筑面积|Approx. 102,000 m² · gross floor area",
    "spec": "B组团定位于人工智能与机器人制造，A组团以研发办公与配套为主。|Cluster B focuses on AI and robotics manufacturing. Cluster A serves R&D offices and supporting uses.",
    "status": "已建成运营，空置单元按批核实|Operating; unit availability requires confirmation",
    "photos": [],
    "captions": [],
    "url": "https://zhgxjs.com/info/37.html",
    "name": "港湾5号 · 人工智能与机器人产业园|Tech Bay 5 · AI & Robotics",
    "groups": "3 4",
    "focus": "B组团 · 机器人制造|Cluster B · robotics",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "ic",
      "sw",
      "ai"
    ],
    "process": [
      "office"
    ],
    "size": "28万㎡ · 全园|280,000 m² overall",
    "address": "唐家湾港湾大道旁|Gangwan Avenue",
    "spec": "港区、湾区及创意云端，含办公与孵化空间。|Three precincts offer offices and incubation space.",
    "status": "已有企业入驻|Occupied",
    "url": "https://zhgxjs.com/info/29.html",
    "photos": [
      "assets/harbour-960.webp"
    ],
    "captions": [
      "港湾1号 · 科创园|Tech Bay 1 · Science Park"
    ],
    "name": "港湾1号 · 科创园|Tech Bay 1 · Science Park",
    "groups": "1",
    "focus": "孵化、软件与芯片设计|Incubation, software and IC design",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "ic"
    ],
    "process": [
      "office"
    ],
    "size": "2.6万㎡ · 产业空间|26,000 m² business space",
    "address": "港湾1号科创园内|Within Science Park",
    "spec": "另配约8,000㎡配套，部分复式办公层高6.5米。子载体面积不另累加。|About 8,000 m² of amenities alongside 6.5 m duplex offices. Included in the parent park.",
    "status": "单元按期核实|Verify individual units",
    "url": "https://zhgxjs.com/info/30.html",
    "photos": [],
    "captions": [],
    "name": "港湾1号 · 创意云端|Tech Bay 1 · Creative Cloud",
    "groups": "1 4",
    "focus": "集成电路设计孵化|IC design incubation",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "sw",
      "ic",
      "ai",
      "med",
      "optics",
      "energy",
      "air"
    ],
    "process": [
      "office"
    ],
    "size": "6万㎡|60,000 m²",
    "address": "科技创新海岸|Innovation Coast",
    "spec": "孵化、成果展示及项目路演。|Incubation, technology showcases and pitching.",
    "status": "国家级科技企业孵化器|National technology incubator",
    "url": "https://zhgxjs.com/info/18.html",
    "photos": [],
    "captions": [],
    "name": "港湾2号 · 双博基地|Tech Bay 2 · Research Incubator",
    "groups": "1",
    "focus": "博士博士后创业与成果转化|Doctoral and postdoctoral ventures",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "sw",
      "ai",
      "ic",
      "optics"
    ],
    "process": [
      "office"
    ],
    "size": "24.5万㎡|245,000 m²",
    "address": "京珠高速出口处|Jingzhu Expressway exit",
    "spec": "共7栋，含3栋独栋办公产品。|Seven buildings including three standalone offices.",
    "status": "交付按栋确认|Confirm handover by building",
    "url": "https://zhgxjs.com/info/33.html",
    "photos": [],
    "captions": [],
    "name": "港湾3号 · 总部经济园|Tech Bay 3 · Headquarters",
    "groups": "2",
    "focus": "企业总部与研发办公|Headquarters and R&D",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "sw",
      "ai",
      "ic",
      "optics"
    ],
    "process": [
      "office"
    ],
    "size": "10.9万㎡|109,000 m²",
    "address": "京珠西A组团|Jingzhuxi Cluster A",
    "spec": "研发与技术服务。A1塔楼标准层约1,300至1,400㎡。|Technology services. Typical A1 floors span 1,300–1,400 m².",
    "status": "按单元核实|Check individual units",
    "url": "https://zhgxjs.com/info/35.html",
    "photos": [
      "assets/parks/floor-a.webp",
      "assets/parks/floor-b.webp",
      "assets/parks/offices.webp"
    ],
    "captions": [
      "京珠西A组团 · A1塔楼奇数层（2023）|Cluster A · A1 odd floors (2023)",
      "京珠西A组团 · A1塔楼偶数层（2023）|Cluster A · A1 even floors (2023)",
      "京珠西A组团 · 独栋办公三层（2023）|Cluster A · detached offices, level 3 (2023)"
    ],
    "name": "港湾5号 · 科技创新走廊|Tech Bay 5 · Innovation Corridor",
    "groups": "1 2",
    "focus": "A组团 · 科研办公|Cluster A · research offices",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "ai",
      "energy",
      "ic",
      "air"
    ],
    "process": [
      "volume",
      "assembly"
    ],
    "size": "7.6万㎡ · 一二期|76,000 m² · both phases",
    "address": "金鼎片区|Jinding",
    "spec": "两期两栋厂房，设吊装口和工业电梯。|Two blocks with hoisting openings and industrial lifts.",
    "status": "已有企业入驻|Operating",
    "url": "https://zhgxjs.com/info/38.html",
    "photos": [],
    "captions": [],
    "name": "港湾6号 · 金鸿工业园|Tech Bay 6 · Jinhong",
    "groups": "3",
    "focus": "工业上楼与研发制造|Multi-storey manufacturing",
    "verifiedAt": "2026-12-13"
  },
  {
    "sectors": [
      "med",
      "ai"
    ],
    "process": [
      "volume"
    ],
    "size": "26.19万㎡ · 项目|261,900 m² project",
    "address": "那洲与会同片区|Nazhou–Huitong",
    "spec": "规划甲类库房、污水处理、双回路供电与冷链。|Plans include Class A storage, wastewater treatment, dual feeds and cold chains.",
    "status": "建设进度与交付待核|Verify construction and handover",
    "url": "https://zhgxjs.com/info/772.html",
    "photos": [],
    "captions": [],
    "name": "港湾9号 · 大湾区生物智造健康产业园|Tech Bay 9 · Biomanufacturing",
    "groups": "4",
    "focus": "生物制造、健康食品与新材料|Biomanufacturing, food and materials",
    "verifiedAt": "2026-12-13"
  }
];
  window.parkCatalog=facilities;
  const grid=one('.parkgrid');
  facilities.forEach((f,i)=>{
    const card=node('article',{class:'park','data-filters':f.groups});
    if(i<3||i===4)card.append(node('img',{'data-src':f.photos[0],alt:tr(f.name),loading:'lazy'}));
    else card.append(node('div',{class:'facility-area'},label(f.size)));
    card.append(node('h3',{},label(f.name)),node('button',{'data-park':i,type:'button'},label('查看园区|View park'),uiArrow()),node('div',{class:'parkcopy'},node('p',{},label(f.focus))));
    grid.append(card);
  });
  const browse=node('div',{class:'park-browse'});
  for(const dir of [-1,1]){
    const arrow=btn(dir===1?'下一组|Next':'上一组|Previous',()=>moveParks(dir));
    if(dir===1)withArrow(arrow,'right');else arrow.prepend(uiArrow('left'),' ');
    browse.append(arrow);
  }
  one('#facility-filters').append(browse);
  function moveParks(dir){
    const cards=all('.park:not([hidden])',grid);
    if(cards.length<2)return;
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    grid.scrollBy({left:dir*step*Math.max(1,Math.floor(grid.clientWidth/step)),behavior:reduced.matches?'auto':'smooth'});
  }
  function syncBrowse(){
    scrollEdges(grid);
    browse.firstChild.disabled=!grid.classList.contains('more-left');
    browse.lastChild.disabled=!grid.classList.contains('more-right');
  }
  grid.addEventListener('scroll',syncBrowse,{passive:true});
  grid.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveParks(e.key==='ArrowLeft'?-1:1)}
  });
  if(window.ResizeObserver)new ResizeObserver(syncBrowse).observe(grid);
  nearChapter('space').then(()=>loadPhotos(grid));
  const processTypes={office:'研发办公|R&D offices',assembly:'设备装配|Equipment assembly',testing:'中试检测|Pilot testing',volume:'规模制造|Volume production',clean:'洁净工艺对接|Clean-process review'};
  const parkCards=all('#space .park');
  const parkName=i=>parkCards[i].querySelector('h3').textContent.trim();
  function field(heading,body){return node('div',{class:'resource-field'},node('small',{},label(heading)),node('p',{},label(body)))}
  function facilityFacts(i){
    const f=facilities[i];
    return node('div',{class:'facility-facts'},field('项目位置|Location',f.address),field('面积口径|Area basis',f.size),
      field('建筑与工艺|Building & process',f.spec),field('建设及交付|Delivery status',f.status),
      field('考察前逐栋确认|Confirm for the unit','标准层图纸、承重、可用电量、消防环保、洁净等级、货梯净尺寸及数量。租售方式、报价及可供面积由运营方确认。|Ask for a floor plan, load rating, power, fire and environmental approvals, cleanroom rating and lift dimensions. Confirm tenure, pricing and available area with the operator.'));
  }
  function selectBox(caption,options){
    const s=node('select');s.append(node('option',{value:''},label(caption).textContent));
    s.firstChild.dataset.zh=caption.split('|')[0];s.firstChild.dataset.en=caption.split('|')[1];
    for(const [id,item] of Object.entries(options)){const [zh,en]=item.split('|');s.append(node('option',{value:id,'data-en':en,'data-zh':zh},tr(item)))}
    return node('label',{},label(caption),s);
  }
  const sectorFilter=selectBox('全部产业|All sectors',Object.fromEntries(sectorKeys.map((k,i)=>[k,names[i]])));
  const processFilter=selectBox('全部工艺需求|All process needs',processTypes);
  const parkEmpty=node('p',{hidden:''},label('当前筛选条件下没有已收录的园区。|No listed facility matches these filters.'));
  const sSelect=sectorFilter.lastChild,pSelect=processFilter.lastChild;
  one('#facility-filters').append(sectorFilter,processFilter,parkEmpty);
  const facts=['园区定位|Focus','适配产业|Industries','面积及口径|Area & scope','项目位置|Location','工艺条件|Specifications','交付状态|Status'];
  const comparison=node('details',{class:'comparison'});
  const table=node('table'),scroll=node('div',{class:'table-scroll',tabindex:'0'},table);
  comparison.append(node('summary',{},label('对比园区参数|Compare facilities')),scroll,
    node('p',{},label('“—” 表示需按楼栋核实。可供面积、负荷及交付日期请联系招商团队确认。|A dash means building-specific confirmation is needed. Contact the team for availability, loads and handover.')),btn('联系招商团队|Contact the team',()=>openSheet('contact')));
  one('#facility-filters').after(comparison);
  const picked=new Set([0,2]), options=node('div',{class:'compare-options'});
  comparison.firstChild.after(options);
  facilities.forEach((f,i)=>{
    const input=node('input',{type:'checkbox'});
    input.checked=picked.has(i);
    input.onchange=()=>{if(input.checked)picked.add(i);else picked.delete(i);compare()};
    options.append(node('label',{},input,label(f.name)));
  });
  function compare(){
    const ids=[...picked];
    all('input',options).forEach(n=>n.disabled=n.checked?ids.length<=2:ids.length>=4);
    table.replaceChildren(node('tr',{},node('th',{},'2 – 4'),...ids.map(i=>node('th',{},parkName(i)))));
    facts.forEach((title,j)=>table.append(node('tr',{},node('th',{},tr(title)),...ids.map(i=>{
      const f=facilities[i];
      return node('td',{},j===1?f.sectors.map(k=>tr(names[sectorKeys.indexOf(k)])).join(' / '):tr([f.focus,null,f.size,f.address,f.spec,f.status][j]));
    }))));
  }
  document.addEventListener('guide:language',compare);
  const zoom=node('dialog',{class:'plan-zoom'});
  const full=node('img'),exit=btn('关闭|Close',()=>zoom.close());
  zoom.append(exit,full);document.body.append(zoom);zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
  panel.addEventListener('keydown',e=>{if(e.target.matches('.facility-gallery img')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}});
  panel.addEventListener('click',e=>{
    const img=e.target.closest('.facility-gallery img');
    if(!img)return;
    full.src=img.src;full.alt=img.alt;zoom.showModal()
  });
  function filter(){
    const mode=one('#space [data-filter][aria-pressed=true]')?.dataset.filter||'0';
    parkCards.forEach((p,i)=>{const f=facilities[i];p.hidden=(mode!=='0'&&!p.dataset.filters.split(' ').includes(mode))||
      (sSelect.value&&!f.sectors.includes(sSelect.value))||(pSelect.value&&!f.process.includes(pSelect.value))});
    browse.hidden=parkCards.filter(p=>!p.hidden).length<2;
    grid.scrollLeft=0;syncBrowse();parkEmpty.hidden=parkCards.some(p=>!p.hidden);compare();
  }
  sSelect.onchange=()=>{if(sSelect.value)selectSector(sectorKeys.indexOf(sSelect.value));filter()};pSelect.onchange=filter;
  document.addEventListener('guide:parkfilter',filter);
  document.addEventListener('guide:parkdetails',({detail:i})=>{
    const f=facilities[i],gallery=node('div',{class:'facility-gallery'});
    f.photos.forEach((src,j)=>gallery.append(node('figure',{},node('img',{src,alt:tr(f.captions[j]),tabindex:'0',role:'button'}),node('figcaption',{},label(f.captions[j])))));
    panel.querySelector('h3').after(gallery,facilityFacts(i),node('a',{class:'operator',href:f.url,target:'_blank',rel:'noopener'},label('园区公开介绍与图集|Park profile and imagery'),uiArrow()));
  });
  let policies=[];
  guideData('policies').then(d=>{policies=d;renderMatch()}).catch(()=>{});
  function shortlist(stageIndex,needIndex){
    const ms=Policy.valid(policies).filter(m=>m.sectors.includes(sectorKeys[sector]));
    const stages=[[0,1],[1,2],[4,2],[3,4]][stageIndex]||[];
    const needs=[['space','equipment'],['cert','rd'],['rd','market','equipment'],['talent']][needIndex]||[];
    const score=m=>(stages.includes(m.stage)?3:0)+(needs.includes(m.topic)?4:0)+(resources[sector].policies.includes(m.id)?2:0);
    return ms.sort((a,b)=>score(b)-score(a)).slice(0,3)
  }
  const match=node('div',{class:'match-strip'});one('#ecosystem .inner').append(match);
  function openPark(i){openSheet('park'+i)}
  document.addEventListener("guide:day",renderMatch);
  document.addEventListener('guide:atlasresources',e=>fillResources(e.detail));
  function fillResources(target){
    const r=resources[sector],actions=node('div',{class:'match-actions'});
    const labs={
      med:'珠西科学城生命健康应用场景创新中心 · 医疗器械注册检验咨询|Zhuxi Science City Life and Health Application Innovation Centre · device testing enquiries',
      sw:'人工智能创新中心暨大湾区国产算力适配中心 · AI+ OPC 创客社区|AI Innovation Centre & Greater Bay Area Domestic Computing Adaptation Centre · AI+ OPC community',
      ai:'珠海具身智能应用创新中心 · 人工智能创新中心 · OPC 创客社区|Zhuhai Embodied AI Centre · AI Innovation Centre · OPC community',
      air:'湾区低空研究院 · 银坑动态测试基地（运营） · 港湾5号静态测试基地（在建）|Bay Area institute · Yinkeng (operating) · Tech Bay 5 (under construction)'
    };
    if(target===match)actions.append(btn('落地资源|Local resources',()=>document.dispatchEvent(new Event('guide:atlasmatch'))));
    actions.append(link('匹配政策|Policies','support'),link('考察园区|Facilities','space'),link('创新平台|Research','innovation'),link('产业资本|Capital','capital'),btn('对接项目|Project enquiry',()=>{visitState.park='';openSheet('visit')}));
    actions.addEventListener('click',e=>{
      if(e.target.closest('a[href="#space"],a[href="#support"]'))selectSector(sector);
    });
    const parkLinks=node('div',{class:'match-actions'}),policyLinks=node('div',{class:'match-actions'});
    r.parks.forEach(i=>parkLinks.append(btn(parkName(i)+'|'+parkName(i),()=>openPark(i))));
    const available=Policy.valid(policies);
    for(const id of r.policies){
      const measure=available.find(m=>m.id===id&&m.sectors.includes(sectorKeys[sector]));
      if(measure)policyLinks.append(btn(measure.title,()=>{
        if(dialog.open)closeSheet();
        selectSector(sector);
        document.dispatchEvent(new CustomEvent('guide:policyrequest',{detail:id}));
      }));
    }
    target.replaceChildren(field('创新平台|Innovation resources',labs[sectorKeys[sector]]||r.lab),field('应用与验证|Applications & validation',r.scenario),
      node('div',{},label('意向园区|Facilities to visit'),parkLinks),node('div',{},label('可核对条款|Relevant measures'),policyLinks),actions);
  }
  function renderMatch(){
    const r=resources[sector];
    fillResources(match);
    one('#innovation .resource-context')?.replaceChildren(label(r.lab),document.createTextNode(' · '),label(r.scenario));
    one('#capital .resource-context')?.replaceChildren(label(names[sector]),document.createTextNode(' · '),label('可对接天使投资与产业基金，按阶段准备融资规模、资金用途和股权结构。|Discuss angel and industrial funds with a stage-specific funding target, use of proceeds and cap table.'));
  }
  const emblems=all('.universities .campus-mark');
  emblems.forEach(mark=>mark.onclick=()=>{
    emblems.forEach(el=>el.setAttribute('aria-pressed',el===mark&&el.getAttribute('aria-pressed')!=='true'));
  });
  ['innovation','capital'].forEach(id=>one('#'+id+' h2').after(node('p',{class:'resource-context'})));
  document.addEventListener('guide:sector',()=>{sSelect.value=sectorKeys[sector];filter();renderMatch();syncLocalMap()});
  document.addEventListener('guide:advice',()=>{
    const r=resources[sector],out=one('#advice'),selected=visitState.park?+visitState.park.slice(4):null;
    const types=[['1','2'],['2'],['3','4'],['1']][visitState.stage];
    const preferred=selected!==null?[selected]:r.parks.slice().sort((a,b)=>{
      const rank=i=>Number(types.some(t=>parkCards[i].dataset.filters.split(' ').includes(t)))+
        Number(visitState.need===1&&facilities[i].process.includes('testing'));
      return rank(b)-rank(a);
    });
    const list=node('div',{class:'match-actions'});
    preferred.forEach(i=>list.append(btn(parkName(i)+'|'+parkName(i),()=>openPark(i))));
    out.append(field('对接创新平台|Innovation resources',r.lab),field('应用与测试方向|Application and testing',r.scenario),list);
    const ms=shortlist(visitState.stage,visitState.need);
    if(ms.length)out.append(field('可进一步核对的政策|Policy shortlist',ms.map(m=>m.title[0]).join('、')+'|'+ms.map(m=>m.title[1]).join(' · ')),link('查看政策条件与测算|Review policy conditions and estimates','support'));
    if(visitState.need===2)out.append(link('对接产业基金与资本|Explore industry funds and capital','capital'));
    if(visitState.need===3)out.append(link('查看人才住房与安居服务|Explore talent and housing','living'));
    out.append(node('p',{class:'resource-note'},label('初步匹配，具体资格、场地条件和考察时间由招商团队核对。信息只在本机处理。|Preliminary matches. Confirm eligibility, premises and visit dates with the team. Inputs stay on this device.')));
  });
  function zoomable(map,stage,viewport){
    let scale=1,x=0,y=0,drag=null;
    const tools=node('div',{class:'map-controls'});
    const zoomOut=btn('缩小|Zoom out',()=>zoom(-.5)),zoomIn=btn('放大|Zoom in',()=>zoom(.5)),reset=btn('复位|Reset',()=>{scale=1;x=y=0;paint()});
    tools.append(zoomOut,zoomIn,reset);viewport.after(tools);
    function paint(){
      const maxX=viewport.clientWidth*(scale-1)/2,maxY=viewport.clientHeight*(scale-1)/2;
      x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));
      stage.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';stage.style.setProperty('--inv-zoom',1/scale);
      viewport.classList.toggle('zoomed',scale>1);zoomOut.disabled=reset.disabled=scale===1;zoomIn.disabled=scale>=4;
    }
    function zoom(d){scale=Math.min(4,Math.max(1,scale+d));paint()}
    viewport.addEventListener('pointerdown',e=>{if(scale===1||e.target.closest('button')||e.button!==0)return;drag={id:e.pointerId,px:e.clientX-x,py:e.clientY-y};viewport.setPointerCapture(e.pointerId)});
    viewport.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;x=e.clientX-drag.px;y=e.clientY-drag.py;paint()});
    viewport.addEventListener('lostpointercapture',()=>drag=null);
    viewport.addEventListener('keydown',e=>{if(e.target!==viewport||scale===1)return;const dirs={ArrowUp:[0,30],ArrowDown:[0,-30],ArrowRight:[-30,0],ArrowLeft:[30,0]};if(dirs[e.key]){e.preventDefault();x+=dirs[e.key][0];y+=dirs[e.key][1];paint()}});
    if(typeof ResizeObserver==='function')new ResizeObserver(paint).observe(viewport);paint();
  }
  const local=one('[data-map=land]'),viewport=one('.mapart',local),stage=node('div',{class:'map-stage'});
  const visual=node('div',{class:'map-visual'});
  viewport.before(visual);visual.append(viewport);
  stage.append(one('svg',viewport));viewport.prepend(stage);viewport.tabIndex=0;
  zoomable(local,stage,viewport);
  const sites=node('div',{class:'match-actions'});
  visual.append(sites);
  function syncLocalMap(){
    sites.replaceChildren(...resources[sector].parks.map(i=>btn(facilities[i].name,()=>openPark(i))));
  }
  syncLocalMap();
  if(sharedSector()>=0){sSelect.value=sectorKeys[sector];syncLocalMap()}
  filter();renderMatch();

  document.addEventListener('guide:language',()=>{renderMatch();syncLocalMap();});
})();
