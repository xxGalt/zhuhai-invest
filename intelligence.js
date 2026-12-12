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
    {parks:[2,0],lab:'RISC-V生态应用创新中心|RISC-V ecosystem innovation centre',scenario:'芯片开发工具、流片及封测试用|Design tools, tape-out and packaging validation',policies:['eda','mask14','clean']},
    {parks:[2,0],lab:'高校光电研究团队与公共检测平台|University photonics teams and shared testing',scenario:'高速光器件接口与可靠性验证|High-speed interface and reliability testing',policies:['upgrade','clean','lab']},
    {parks:[1],lab:'广东省医疗器械质量监督检验所珠海实验室|Zhuhai medical-device quality testing laboratory',scenario:'核对注册检验范围与洁净生产条件|Review registration testing and clean production',policies:['trial','medplant','foreigncert']},
    {parks:[3],lab:'人工智能创新中心与珠西科学城智算资源|AI innovation centre and Science City computing resources',scenario:'行业软件、数据治理与场景试点|Enterprise software, data governance and pilots',policies:['swrd','swplatform','swcert']},
    {parks:[0,2],lab:'高校电力电子与控制研究团队|University power electronics and control groups',scenario:'储能设备、配电及能源管理验证|Storage, distribution and energy-management validation',policies:['green','digital','upgrade']},
    {parks:[3,0],lab:'人工智能与具身智能创新中心|AI and embodied intelligence innovation centres',scenario:'机器人样机、产线及巡检验证|Robot prototyping, line integration and inspection trials',policies:['robot','compute','model']},
    {parks:[0],lab:'高校与公共技术服务平台|Universities and shared technical services',scenario:'民用产品测试、适航文件与试验排期|Civil product testing, certification records and scheduling',policies:['flight','airlarge','landingsite']}
  ];
  const facilities=[
    {sectors:['energy','ai','air','optics','ic'],process:['assembly','volume'],address:'金唐路沿线|Jintang Road corridor',size:'约60万㎡ · 项目总建面|Approx. 600,000 m² · entire project',spec:'部分厂房层高最高7.8米，单层超过5,000㎡。|Selected buildings offer heights up to 7.8 m and floors above 5,000 m².',status:'已开园投产|Operating park',photos:['assets/factory.webp','assets/bay7-exterior.webp'],captions:['厂房内部|Workshop interior','园区外景|Park exterior'],url:'https://www.zhuhai-hitech.gov.cn/gxxw/mtkt/content/mpost_3477245.html'},
    {sectors:['med'],process:['clean','testing','assembly'],address:'高新区香山路1888号|1888 Xiangshan Road, High-Tech Zone',size:'约60万㎡ · 项目整体|Approx. 600,000 m² · overall programme',spec:'按产品分类核对洁净分区、排放许可及注册检验。|Review clean zoning, discharge approvals and registration testing by product.',status:'分地块建设与交付，已有企业进驻|Phased delivery with tenant occupancy',photos:['assets/medical.webp'],captions:['厂房内部|Workshop interior'],url:'https://zhgxjs.com/info/41.html'},
    {sectors:['ic','optics','energy'],process:['clean','assembly','volume','testing'],address:'北围片区 · 新沙五路625号|625 Xinsha Fifth Road, Beiwei',size:'一期一号厂房单层约1.2万㎡|Approx. 12,000 m² per floor in Phase I, Building 1',spec:'一期一号厂房首层10米，货梯最大载重5吨。|Phase I Building 1: 10 m ground floor and freight lifts up to 5 tonnes.',status:'按具体栋号核对单元及交期|Check unit and handover by building',photos:['assets/chip.webp'],captions:['厂房内部|Workshop interior'],url:'https://www.zhuhai-hitech.gov.cn/zhgxztzcjzx/gkmlpt/content/3/3504/mpost_3504319.html'},
    {sectors:['ai','sw'],process:['assembly','testing'],address:'京珠高速西侧 · 京珠西B组团|West of the expressway · Jingzhuxi Cluster B',size:'约10.2万㎡ · 园区建筑面积|Approx. 102,000 m² · gross floor area',spec:'B组团定位于人工智能与机器人制造，A组团以研发办公与配套为主。|Cluster B focuses on AI and robotics manufacturing. Cluster A serves R&D offices and supporting uses.',status:'已建成运营，空置单元按批核实|Operating; unit availability requires confirmation',photos:['assets/parks/floor-a.webp','assets/parks/floor-b.webp','assets/parks/offices.webp'],captions:['京珠西A组团 · A1塔楼奇数层（2023）|Cluster A · A1 odd floors (2023)','京珠西A组团 · A1塔楼偶数层（2023）|Cluster A · A1 even floors (2023)','京珠西A组团 · 独栋办公三层（2023）|Cluster A · detached offices, level 3 (2023)'],url:'https://zhgxjs.com/info/37.html'}
  ];
  const processTypes={assembly:'设备装配|Equipment assembly',testing:'中试检测|Pilot testing',volume:'规模制造|Volume production',clean:'洁净工艺对接|Clean-process review'};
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
  const printFacts=node('div',{class:'facility-print'});
  facilities.forEach((f,i)=>{const title=parkCards[i].querySelector('h3').cloneNode(true);printFacts.append(title,facilityFacts(i))});
  one('.parkgrid').after(printFacts);
  const facts=['园区定位|Focus','适配产业|Industries','建筑面积|Gross floor area','可供厂房面积|Available area','标准层面积|Typical floor','建筑层高|Floor height','楼面承重|Floor load','货梯参数|Freight lift','供电容量|Power','洁净空间|Clean space','建设及交付|Delivery'];
  const specs=[
    ['智造超级工厂|Advanced manufacturing','部分厂房超5,000㎡|Over 5,000 m² in select buildings','最高7.8 m|Up to 7.8 m'],
    ['医疗器械与生物医药|Medical devices & biomedicine',null,null,null,'按产品核对分区与排放|Check zoning & discharge by product'],
    ['半导体制造|Semiconductor manufacturing','一期1号约12,000㎡|Phase I Bldg 1, ~12,000 m²','一期1号首层10 m|Phase I Bldg 1, ground floor 10 m','一期1号最大5 t|Phase I Bldg 1, up to 5 t'],
    ['B组团智能制造，A组团研发办公|B manufacturing, A offices','A组团塔楼1,300–1,400㎡|A towers 1,300–1,400 m²','A组团塔楼4.5 m，独栋4.2 m|A towers 4.5 m, detached offices 4.2 m']
  ];
  const comparison=node('details',{class:'comparison'});
  const table=node('table'),scroll=node('div',{class:'table-scroll',tabindex:'0'},table);
  comparison.append(node('summary',{},label('对比园区参数|Compare facilities')),scroll,
    node('p',{},label('“—” 表示需按楼栋核实。可供面积、负荷及交付日期请联系招商团队确认。|A dash means building-specific confirmation is needed. Contact the team for availability, loads and handover.')),btn('联系招商团队|Contact the team',()=>openSheet('contact')));
  one('#facility-filters').after(comparison);
  function compare(printing=false){
    const ids=facilities.map((f,i)=>i).filter(i=>!parkCards[i].hidden||printing);
    comparison.hidden=!ids.length;
    table.replaceChildren(node('tr',{},node('th',{},tr('项目|Parameter')),...ids.map(i=>node('th',{},parkName(i)))));
    facts.forEach((key,j)=>{
      const row=node('tr',{},node('th',{scope:'row'},tr(key)));
      ids.forEach(i=>{
        const f=facilities[i],s=specs[i];
        const val=[s[0],null,f.size,null,s[1],s[2],null,s[3],null,s[4],f.status][j];
        row.append(node('td',{},j===1?f.sectors.map(k=>tr(names[sectorKeys.indexOf(k)])).join(' / '):val?tr(val):'—'));
      });table.append(row);
    });
  }
  document.addEventListener('guide:language',()=>compare());
  addEventListener('beforeprint',()=>compare(true));addEventListener('afterprint',()=>compare());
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
    parkEmpty.hidden=parkCards.some(p=>!p.hidden);compare();
  }
  sSelect.onchange=()=>{if(sSelect.value)selectSector(sectorKeys.indexOf(sSelect.value));filter()};pSelect.onchange=filter;
  document.addEventListener('guide:parkfilter',filter);
  document.addEventListener('guide:parkdetails',({detail:i})=>{
    const f=facilities[i],gallery=node('div',{class:'facility-gallery'});
    f.photos.forEach((src,j)=>gallery.append(node('figure',{},node('img',{src,alt:tr(f.captions[j]),tabindex:'0',role:'button'}),node('figcaption',{},label(f.captions[j])))));
    panel.querySelector('h3').after(gallery,facilityFacts(i),node('a',{class:'operator',href:f.url,target:'_blank',rel:'noopener'},label('园区公开介绍与图集 ↗|Park profile and imagery ↗')));
  });
  let company;
  document.addEventListener('guide:opencompany',e=>{company=e.detail;openSheet('enterprise')});
  document.addEventListener('guide:company',()=>{
    if(!company)return;
    panel.append(node('h2',{},company.shortName));
    if(company.profile?.localEnglishName && english)panel.append(node('p',{},company.profile.localEnglishName));
    if(company.fullName)panel.append(node('p',{class:'legal-name',lang:'zh-CN'},company.fullName));
    panel.append(field('产业归属|Industries',company.sectors.map(k=>tr(names[sectorKeys.indexOf(k)])).join(' / ')+'|'+company.sectors.map(k=>names[sectorKeys.indexOf(k)].split('|')[1]).join(' / ')));
    const profile=company.profile||{};
    for(const [k,title] of Object.entries({business:'主营业务|Business',products:'核心产品|Products',chain:'产业链环节|Value chain',local:'珠海布局|Zhuhai operations'}))if(profile[k])panel.append(field(title,profile[k]));
    if(!profile.local)panel.append(node('p',{class:'resource-note'},label('本地项目主体、场地及投产进度需与企业核实。|Confirm the local project entity, site and delivery stage with the company.')));
    if(company.website)panel.append(node('a',{class:'operator',href:company.website,target:'_blank',rel:'noopener'},label('企业官网 ↗|Company website ↗')));
  });
  let policies=[];
  guideData('policies').then(d=>{policies=d;renderMatch()}).catch(()=>{});
  function shortlist(stageIndex,needIndex){
    const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const ms=policies.filter(d=>d.status==='verified'&&d.effectiveTo>=now&&(!d.effectiveFrom||d.effectiveFrom<=now)).flatMap(d=>d.measures).filter(m=>m.sectors.includes(sectorKeys[sector]));
    const stages=[[0,1],[1,2],[4,2],[3,4]][stageIndex]||[];
    const needs=[['space','equipment'],['cert','rd'],['rd','market','equipment'],['talent']][needIndex]||[];
    const score=m=>(stages.includes(m.stage)?3:0)+(needs.includes(m.topic)?4:0)+(resources[sector].policies.includes(m.id)?2:0);
    return ms.sort((a,b)=>score(b)-score(a)).slice(0,3)
  }
  const match=node('div',{class:'match-strip'});one('#ecosystem .inner').append(match);
  function openPark(i){openSheet('park'+i)}
  function renderMatch(){
    const r=resources[sector],actions=node('div',{class:'match-actions'});
    actions.append(link('匹配政策|Policies','support'),link('考察园区|Facilities','space'),link('创新平台|Research','innovation'),link('产业资本|Capital','capital'),btn('对接项目|Project enquiry',()=>{visitState.park='';openSheet('visit')}));
    actions.addEventListener('click',e=>{
      if(e.target.closest('a[href="#space"],a[href="#support"]'))selectSector(sector);
    });
    const parkLinks=node('div',{class:'match-actions'}),policyLinks=node('div',{class:'match-actions'});
    r.parks.forEach(i=>parkLinks.append(btn(parkName(i)+'|'+parkName(i),()=>openPark(i))));
    const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const available=policies.filter(d=>d.status==='verified'&&d.effectiveTo>=now&&(!d.effectiveFrom||d.effectiveFrom<=now)).flatMap(d=>d.measures);
    for(const id of r.policies){
      const measure=available.find(m=>m.id===id&&m.sectors.includes(sectorKeys[sector]));
      if(measure)policyLinks.append(btn(measure.title,()=>{
        selectSector(sector);
        document.dispatchEvent(new CustomEvent('guide:policyrequest',{detail:id}));
      }));
    }
    match.replaceChildren(field('创新平台|Innovation resources',r.lab),field('应用与验证|Applications & validation',r.scenario),
      node('div',{},label('意向园区|Facilities to visit'),parkLinks),node('div',{},label('可核对条款|Relevant measures'),policyLinks),actions);
    one('#innovation .resource-context')?.replaceChildren(label(r.lab),document.createTextNode(' · '),label(r.scenario));
    one('#capital .resource-context')?.replaceChildren(label(names[sector]),document.createTextNode(' · '),label('可对接天使投资与产业基金，按阶段准备融资规模、资金用途和股权结构。|Discuss angel and industrial funds with a stage-specific funding target, use of proceeds and cap table.'));
  }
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
  // Nodes in the local resource diagram are grouped by function, not surveyed coordinates.
  const localExtras=[
    ['港湾7号|Tech Bay 7',24,62,facilities[0].address,0],
    ['港湾8号|Tech Bay 8',54,75,facilities[1].address,1],
    ['格创·芯谷|Chip Valley',29,18,facilities[2].address,2],
    ['港湾5号|Tech Bay 5',19,35,facilities[3].address,3],
    ['珠海北站|Zhuhai North',62,14,'已运营 · 广珠城际交通节点。|Operating station on the Guangzhou–Zhuhai intercity railway.'],
    ['唐家湾站|Tangjiawan station',48,56,'已运营 · 服务唐家湾的广珠城际车站。|Operating intercity station serving Tangjiawan.'],
    ['高校与科研|Universities',76,48,'北京师范大学珠海校区位于金凤路18号，可对接高校团队与成果转化。|Beijing Normal University’s Zhuhai campus is at 18 Jinfeng Road. Discuss collaboration and research transfer.'],
    ['医疗器械检验|Device testing',76,85,'省医疗器械质量监督检验所珠海实验室落地港湾8号，检测资质与排期按项目确认。|The provincial medical-device testing institute has a Zhuhai laboratory at Tech Bay 8. Confirm scope and availability.'],
    ['兴业快线东线隧道|Xingye eastern tunnel',35,84,'在建 · 东线隧道工程仍在推进，通车以正式公告为准。|Under construction. Opening is subject to an official announcement.']
  ];
  function addMapNode(map,stage,entry,i){
    const [title,x,y,copy,park]=entry;
    const pin=node('button',{type:'button',class:'pin','data-point':i,'aria-label':tr(title),'data-label':title.split('|')[1],style:'left:'+x+'%;top:'+y+'%'},String(i+1).padStart(2,'0'));stage.append(pin);
    const tab=node('button',{type:'button','data-point':i},label(title));one('.maptabs',map).append(tab);
    const art=node('article',{class:'mapnote','data-note':i,hidden:''},node('h3',{},label(title)),node('p',{},label(copy)));
    if(park!==undefined)art.append(btn('查看园区资料|View facility',()=>openPark(park),'operator'));
    one('.mapnote',map).parentElement.append(art);
  }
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
  const local=one('[data-map=land]'),localSelect=selectBox('按产业查看园区|Facilities by industry',Object.fromEntries(sectorKeys.map((k,i)=>[k,names[i]]))).lastElementChild;
  localSelect.setAttribute('aria-label',tr('产业地图筛选|Filter industry map'));
  function syncLocalMap(){localSelect.value=sectorKeys[sector];markLocal()}
  function markLocal(){
    facilities.forEach((f,i)=>{for(const n of all('[data-point="'+(i+5)+'"]',local)){
      const matched=!localSelect.value||f.sectors.includes(localSelect.value);
      n.hidden=!matched;n.classList.toggle('matched',Boolean(localSelect.value&&matched));
    }});
    const selected=one('.maptabs [aria-pressed=true]',local);if(selected?.hidden)selectPoint(local,0);
  }
  localSelect.onchange=()=>{if(localSelect.value)selectSector(sectorKeys.indexOf(localSelect.value));markLocal()};
  {
    const map=local;
    const viewport=one('.mapart',map),stage=node('div',{class:'map-stage'});
    const visual=node('div',{class:'map-visual'});viewport.before(visual);visual.append(viewport);
    const caption=one('small',viewport);stage.append(...Array.from(viewport.children).filter(x=>x!==caption));viewport.prepend(stage);
    viewport.tabIndex=0;viewport.setAttribute('aria-label',tr('互动地图，可放大后拖动|Interactive map. Zoom to pan.'));
      localExtras.forEach((a,i)=>addMapNode(map,stage,a,i+5));
      caption.replaceChildren(label('产业资源关系示意 · 非测绘点位|Resource diagram · positions are schematic'));
      one('.maptabs',map).before(localSelect);
    const statuses={open:'已运营|Operating',building:'在建|Under construction',planned:'规划研究|Planning study'};
    const transport={9:'open',10:'open',13:'building'};
    for(const [id,key] of Object.entries(transport)){
      for(const marker of all('[data-point="'+id+'"]',map))marker.dataset.status=key;
      const note=one('[data-note="'+id+'"]',map);
      note.prepend(node('small',{class:'node-status','data-status':key},label(statuses[key])));
    }
    const legend=node('div',{class:'map-legend'});
    for(const key of new Set(Object.values(transport)))legend.append(node('small',{'data-status':key},label(statuses[key])));
    zoomable(map,stage,viewport);visual.append(legend);selectPoint(map,0);
  }
  if(sharedSector()>=0){sSelect.value=sectorKeys[sector];syncLocalMap()}
  filter();renderMatch();
  const printDirectory=node('div',{class:'enterprise-print'});
  document.addEventListener('guide:directory',e=>{
    e.detail.forEach(c=>{const entry=node('article',{},node('strong',{},c.shortName));
      if(c.fullName)entry.append(node('p',{},c.fullName));
      if(c.profile)for(const key of ['business','products','chain','local'])if(c.profile[key])entry.append(node('p',{},label(c.profile[key])));
      printDirectory.append(entry)});
    one('#ecosystem .inner').append(printDirectory);
  });
  document.addEventListener('guide:language',()=>{renderMatch();localSelect.setAttribute('aria-label',tr('产业地图筛选|Filter industry map'));});
})();
