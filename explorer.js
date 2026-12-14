(() => {
  'use strict';
  const profiles = {
    ic: ['半导体与集成电路|Semiconductors & ICs','产业链|Value chain','EDA / IP 与材料设备|EDA / IP & materials','芯片设计|Chip design','晶圆制造|Wafer fabrication','封装测试|Packaging & test','终端应用|Applications'],
    optics: ['光通信与光电|Optics & photonics','产业环节|Optical value chain','化合物材料|Compound materials','光芯片|Photonic chips','光器件|Components','光模块|Modules','光交换|Switching','算力互联|Data links'],
    med: ['生物医药与医疗器械|Biomedicine & devices','产品生命周期|Product lifecycle','产品研发|R&D','临床试验|Trials','注册取证|Registration','产业化生产|Production','国际认证|Certification','市场推广|Market access'],
    sw: ['软件与信息服务|Software & services','企业成长阶段|Business growth','初创研发|Early R&D','产品商业化|Commercialisation','营收增长|Revenue growth','规模化经营|Scaling','产业生态|Ecosystem'],
    ai: ['人工智能与机器人|AI & robotics','投入与应用|Investment & application','算力基础设施|Compute','模型与算法|Models','核心零部件|Components','机器人本体|Robotics','行业应用|Applications'],
    energy: ['新能源与智能电网|New energy & grids','能源产业链|Energy value chain','能源材料|Materials','电力装备|Power equipment','储能系统|Storage','智能配电|Distribution','能源管理|Management'],
    air: ['低空经济|Civil low-altitude aviation','适航与运营|Civil aviation lifecycle','整机及零部件|Aircraft R&D','工程样机|Prototypes','测试验证|Testing','适航申请|Certification','生产制造|Production','商业运营|Operations'],
    general: ['通用产业扶持|Cross-industry support','共性支持方向|Support areas','工业投资与技改|Investment','科技创新与转化|Innovation','产业空间与土地|Space & land','企业梯度培育|Qualifications','人才与住房|Talent housing','产业资本与金融|Capital & finance']
  };
  const rosterOrder = ['ic','optics','med','sw','energy','ai','air'];
  const stages = ['研发|R&D','验证|Validation','产业化|Production','市场拓展|Market','增资扩产|Expansion'];
  const levels = {city:'珠海市|Municipal',zone:'高新区|Zone'};
  const topics = {rd:'研发创新|Research',equipment:'设备投资|Equipment',space:'厂房与空间|Premises',cert:'注册及认证|Certification',market:'市场推广|Market access',talent:'人才支持|Talent'};
  const statuses = {active:'现行有效|In force',soon:'临近到期|Expiring soon',future:'即将实施|Upcoming',repealed:"已废止|Repealed",suspended:"停止执行|Suspended",expired:'已到期|Expired',review:'待核实|Under review'};
  const features = {ic:['eda','mask14','mask','risc'],optics:['upgrade','mask14','clean'],med:['medplant','trial','park'],sw:['swrd','swplatform','swcert'],ai:['robot','innovation','compute','model'],energy:['upgrade','green','digital'],air:['airlarge','aircargo','airmid'],general:['upgrade','green','centre']};
  const qualifications = ['科技型中小企业|Technology SME','高新技术企业|High-tech enterprise','创新型中小企业|Innovative SME','专精特新中小企业|Specialised SME','专精特新“小巨人”|Little Giant','制造业单项冠军|Manufacturing champion'];
  const isEn = () => document.documentElement.lang.startsWith('en');
  const t = value => (Array.isArray(value) ? value : value.split('|'))[isEn()?1:0];
  const el = (tag,attrs={},...children) => {
    const node=document.createElement(tag);
    Object.entries(attrs).forEach(([name,value])=>node.setAttribute(name,value));
    node.append(...children); return node;
  };
  const button=(label,action,cls='')=>{
    const b=el('button',{type:'button',class:cls},label); b.onclick=action; return b;
  };
  const {today,status,current}=Policy;
  const money=n=>isEn()?(n>=100?'RMB '+n/100+'m':'RMB '+n*10+'k'):n.toLocaleString('zh-CN')+'万元';
  const dataFile=guideData;
  const nodeLogos=(items)=>{
    const list=el('ul',{class:'node-logos'});
    for(const item of items){
      const cell=el('li',{}),name=el('span',{class:'brand-name'},isEn()?item.labelEn:item.shortName);
      if(item.logo){
        const mark=el('span',{class:'brand-mark-slot'}),pic=el('img',{src:item.darkLogo||item.logo,alt:'',decoding:'async',loading:'lazy'});
        pic.onerror=()=>{mark.remove();cell.classList.add('brand-text')}; mark.append(pic);
        if(item.darkLogo && item.colorLogo && item.colorLogo!==item.darkLogo){
          const reveal=()=>{
            if(mark.children.length>1)return;
            const colour=el('img',{alt:'',class:'brand-colour',decoding:'async'});
            colour.onload=()=>mark.classList.add('has-colour');
            mark.append(colour);colour.src=item.colorLogo;
          };
          for(const event of ['pointerenter','focusin','click'])cell.addEventListener(event,reveal,{once:true});
        }
        cell.append(mark);
      }else cell.className='brand-text';
      const trigger=el('button',{type:'button',class:'brand-trigger','data-enterprise':item.id});
      trigger.append(...cell.childNodes,name);
      if(['signed','project','platform','reference'].includes(item.localStatus)){
        trigger.append(el('small',{class:'flag '+item.localStatus},t(({signed:'签约|Signed',project:'项目|Project',platform:'共建|Joint',reference:'关联|Related'})[item.localStatus])));
      }
      trigger.onclick=()=>{
        const map=trigger.closest('.network');
        if(map){one('.chosen',map)?.classList.remove('chosen');trigger.classList.add('chosen')}
        document.dispatchEvent(new CustomEvent('guide:opencompany',{detail:item}));
      };
      cell.append(trigger);list.append(cell);
    }
    return list;
  };
  const roles={base:'已有基础|Established',project:'在建或签约|Project',seek:'重点招商|Priority',link:'潜在协作|Potential',use:'应用场景|End use'};
  const states={signed:'已签约 · 进度待核|Signed · delivery unconfirmed',project:'项目建设或扩展|Development or expansion',platform:'平台合作|Joint platform',local:'本地企业或基地|Local entity or site',reference:'关联资源 · 范围待核|Related resource · scope to confirm'};
  const arrow=()=>{
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('aria-hidden','true');
    path.setAttribute('d','M3 13 13 3M3 3h10v10');svg.append(path);return svg;
  };
  const action=(name,fn,cls='atlas-link')=>{
    const b=button(t(name),fn,cls);b.append(arrow());return b;
  };
  const ordinal=i=>String(i+1).padStart(2,'0');
  function mountCharts([rows,{industries,connections},metrics]){
    const byId=new Map(rows.map(c=>[c.id,c]));
    const companies=n=>n.companies.map(id=>byId.get(id)).filter(c=>c?.industryRoles);
    const sectorName=k=>one('.sectors [data-select-sector="'+rosterOrder.indexOf(k)+'"]').textContent.trim();
    let view,historyStack=[];
    function show(next,nested=false){
      if(nested)historyStack.push({view,y:dialog.scrollTop});
      else historyStack=[];
      view=next;openSheet('enterprise');
    }
    function back(){
      const last=historyStack.pop();view=last.view;openSheet('enterprise');dialog.scrollTop=last.y;
    }
    function switchTo(k){
      if(dialog.open)closeSheet();
      selectSector(rosterOrder.indexOf(k));
      const tab=one('.sectors [aria-pressed=true]');
      if(tab){
        const bar=tab.parentElement;
        const a=tab.getBoundingClientRect(),b=bar.getBoundingClientRect();
        bar.scrollLeft+=a.left-b.left-(bar.clientWidth-tab.offsetWidth)/2;
        if(!desktopOn&&(b.bottom<65||b.top>innerHeight))window.scrollBy({top:b.top-76,behavior:reduced.matches?'instant':'smooth'});
      }
    }
    function priorities(k,indices,nested=false){
      const area=el('div',{class:'atlas-options'});
      for(const i of indices){
        const op=industries[k].opportunities[i];
        area.append(action(op.name,()=>show({k,op},nested)));
      }
      return area;
    }
    function field(i,title,...content){
      return el('div',{class:'dossier-part'},el('h3',{},el('small',{},ordinal(i-1)),t(title)),...content);
    }
    const copy=s=>el('p',{},t(s));
    const tags=s=>el('div',{class:'dossier-tags'},...t(s).split(/、|, /).map(item=>el('span',{},item)));
    function identity(k,c){
      const role=c.industryRoles[k],node=industries[k].nodes[role.node];
      const header=el('div',{class:'dossier-name'});
      if(c.colorLogo)header.append(el('img',{src:c.colorLogo,alt:''}));
      const names=[c.fullName,c.englishName].filter(n=>n&&n!==t([c.shortName,c.labelEn]));
      header.append(el('h2',{},isEn()?c.labelEn:c.shortName),
        el('p',{},[...new Set(names)].join(' · ')),
        el('small',{},[t(states[c.localStatus]),c.stockCode,c.founded&&t('成立于 |Founded ')+c.founded].filter(Boolean).join('　/　')));
      const path=el('p',{class:'dossier-role'},sectorName(k)+'　/　'+t(node.title)+'　/　'+t(role.focus));
      return [header,path];
    }
    function profile(box,k,c){
      const business=el('ol',{class:'dossier-lines'});
      c.businessSegments.forEach(({title,description},i)=>business.append(el('li',{},el('small',{},ordinal(i)),el('b',{},t(title)),el('span',{},t(description)))));
      const links=el('div',{class:'atlas-options'});
      for(const other of c.sectors)if(other!==k)links.append(action([sectorName(other),sectorName(other)],()=>switchTo(other)));

      box.append(...identity(k,c),field(1,'企业简介|Company overview',copy(c.profile.business)),
        field(2,'主营业务|Core business',business),field(3,'产品与技术路线|Products & technology',tags(c.profile.products)),
        field(4,'应用领域|Applications',tags(c.applications)),field(5,'珠海高新区实际布局|Local presence',copy(c.profile.local)),
        field(6,'潜在产业协作|Industrial synergy',copy(c.synergies),links));
      if(c.website)box.append(el('a',{class:'atlas-link',href:c.website,target:'_blank',rel:'noopener'},t('企业官网|Company website'),arrow()));
    }
    function detail(){
      if(!view)return;
      const {k,c,n,op}=view,atlas=industries[k];
      const box=el('div',{class:'atlas-detail'});
      const lang=button(t('English|简体中文'),()=>one('#lang').click(),'atlas-lang');
      box.append(lang);
      if(historyStack.length)box.append(action('返回上一级|Back',back,'atlas-link atlas-return'));
      if(c)profile(box,k,c);
      else if(view.resources){
        const resources=el('div',{class:'atlas-resources'});
        document.dispatchEvent(new CustomEvent('guide:atlasresources',{detail:resources}));
        box.append(el('small',{},sectorName(k)),el('h2',{},t('落地资源|Local resources')),resources);
      }
      else{
        const node=n||atlas.nodes[op.node],items=companies(node);
        box.append(el('small',{},sectorName(k)+'　/　'+(op?t('重点招商|Investment priority'):t(roles[node.status]))),
          el('h2',{},t(op?op.name:node.title)));
        if(op)box.append(copy(op.detail));
        box.append(field(1,'二级环节与技术路线|Products & technology routes',copy(node.routes)));
        if(items.length)box.append(field(2,'企业与项目|Companies & projects',nodeLogos(items)));
        else box.append(field(2,'应用与验证|Applications & validation',copy(atlas.nodes.at(-1).routes)));
        if(!op)box.append(field(3,'重点招商方向|Investment priorities',priorities(k,[node.priority],true),copy(atlas.opportunities[node.priority].detail)));
        else box.append(field(3,'产业协作|Potential synergies',copy(atlas.relation),copy(atlas.position)));
        const resources=el('div',{class:'atlas-resources'});
        document.dispatchEvent(new CustomEvent('guide:atlasresources',{detail:resources}));
        box.append(field(4,'落地资源|Local resources',resources));
      }
      panel.replaceChildren(box);
    }
    function draw(article){
      const k=rosterOrder[+article.dataset.sector],atlas=industries[k];
      const graph=el('div',{class:'network chart-'+k});
      atlas.nodes.forEach((n,i)=>{
        const title=button('',()=>show({k,n}),'atlas-node');
        title.append(el('small',{},ordinal(i)+'　'+t(roles[n.status])),el('b',{},t(n.title),arrow()),el('span',{},t(n.focus)));
        const cell=el('div',{class:'node '+n.status},title);
        cell.style.setProperty('--slot',String.fromCharCode(97+i));
        if(n.companies.length)cell.append(nodeLogos(companies(n)));
        graph.append(cell);
      });
      const strip=el('div',{class:'metrics'});
      for(const m of metrics[k])strip.append(el('div',{class:'metric'},el('strong',{},t(m.value)),el('small',{},t(m.scope))));
      const options=el('div',{class:'record'},el('b',{},t('重点招商|Priorities')),priorities(k,atlas.opportunities.map((_,i)=>i)));
      const cross=el('div',{class:'atlas-options'});
      for(const edge of connections.filter(e=>e.sectors.includes(k))){
        const other=edge.sectors.find(id=>id!==k);
        const b=action([sectorName(other),sectorName(other)],()=>switchTo(other));
        b.append(el('small',{},t(edge.focus)));b.title=t(edge.focus);b.setAttribute('aria-label',sectorName(other)+' · '+b.title);cross.append(b);
      }
      const note=el('small',{class:'scope-note'},t(atlas.relation)+' '+t('连线不代表供货或投资关系。|Links imply no commercial relationship.'));
      article.replaceChildren(one('h3',article),el('p',{},t(atlas.position)),strip,
        el('div',{class:'sector-map'},graph,note),options,el('div',{class:'record atlas-cross'},el('b',{},t('跨产业协作|Connections')),cross));
    }
    const redraw=()=>all('#ecosystem .sector').forEach(draw);
    document.addEventListener('guide:atlasmatch',()=>show({k:rosterOrder[sector],resources:true}));
    document.addEventListener('guide:opencompany',e=>show({k:rosterOrder[sector],c:e.detail},dialog.open&&dialogType==='enterprise'));
    document.addEventListener('guide:company',detail);
    document.addEventListener('guide:language',()=>{
      redraw();
      if(dialog.open&&dialogType==='enterprise'){const y=dialog.scrollTop;detail();dialog.scrollTop=y;one('.atlas-lang',panel)?.focus({preventScroll:true})}
    });
    dialog.addEventListener('close',()=>{if(!dialog.open){view=null;historyStack=[]}});
    redraw();
  }
  function mountPolicies(docs){
    const fallback=document.querySelector('#support .policy, #support .policygrid');
    if(!fallback)return;
    const all=docs.flatMap(doc=>doc.measures.map(m=>({...m,doc})));
    const shell=el('div',{class:'policy-explorer'});
    const pane=el('dialog',{class:'policy-drawer','aria-labelledby':'policy-detail-title'});
    document.body.append(pane);
    let wheelHoldUntil=0;
    window.addEventListener('wheel',e=>{
      if(performance.now()>=wheelHoldUntil || e.ctrlKey || !document.documentElement.matches('.deck,.fullpage'))return;
      wheelHoldUntil=performance.now()+220;e.preventDefault();e.stopImmediatePropagation();
    },{capture:true,passive:false});
    const initial=new URL(location.href).searchParams;
    let sector=initial.get('policy')==='general'?'general':rosterOrder.includes(initial.get('sector'))?initial.get('sector'):'ic',level='',stage='',topic='',revenue='',opening=null,restore=null;
    const close=()=>{if(pane.open)pane.close()};
    pane.addEventListener('close',()=>{
      opening=null;wheelHoldUntil=performance.now()+220;document.documentElement.classList.remove('policy-open');
      if(restore?.isConnected)restore.focus({preventScroll:true});
    });
    pane.addEventListener('click',e=>{
      if(e.target!==pane)return;const r=pane.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    });
    function line(label,value){return el('div',{class:'policy-line'},el('dt',{},t(label)),el('dd',{},value))}
    function calculator(m){
      const box=el('div',{class:'estimate'}),label=el('label',{},t(m.estimate.basis)+' · '+t('万元人民币|RMB 10,000'));
      const input=el('input',{type:'number',min:'0',step:'any',inputmode:'decimal',placeholder:'0.00'});
      const result=el('output',{'aria-live':'polite'});label.append(input);
      box.append(el('h5',{},t('理论奖补上限测算|Estimate the award ceiling')),label);
      let tier;
      if(m.estimate.tiers){tier=el('select',{'aria-label':t('适用档位|Applicable tier')});
        m.estimate.tiers.forEach((v,i)=>tier.append(el('option',{value:i},t(v.name))));box.append(tier)}
      function compute(){
        result.textContent='';
        if(!current(m)||!input.value||!input.validity.valid)return;
        const n=input.valueAsNumber,opt=tier?m.estimate.tiers[Number(tier.value)]:m;
        if(!Number.isFinite(n)||n<0)return;
        const max=Math.min(m.estimate.capWan??opt.capWan,n*opt.ratePercent/100);
        if(n<(m.estimate.minBasisWan||0)){result.textContent=t('低于本条款的计算基数门槛|Below this measure’s qualifying base');return}
        if(max<(m.estimate.minAwardWan||0)){result.textContent=t('低于文件列明的奖补金额区间，需单独核定|Below the stated award range; assessment required');return}
        result.textContent=t('理论上限 |Theoretical cap ')+new Intl.NumberFormat(isEn()?'en':'zh-CN',{style:'currency',currency:'CNY',maximumFractionDigits:2}).format(Math.floor(max*1000000+.000001)/100);
      }
      input.oninput=compute;if(tier)tier.onchange=compute;
      box.append(result,el('small',{},t('仅对输入的合资格基数按条款估算。单企年度或累计剩余额度、申报资格、批次、评审及实际兑付另行核定。|Estimate for the eligible base entered. Remaining annual or cumulative allowance, eligibility, application round, approval and payment require separate assessment.')));
      return box;
    }
    function detail(m){
      const state=status(m.doc,today(),m), dl=el('dl');
      dl.append(line('适用主体|Who can apply',t(m.doc.eligibility)));
      if(current(m) && m.capWan!==null)dl.append(line('金额上限|Award ceiling',money(m.capWan)));
      if(current(m) && m.ratePercent!==null)dl.append(line('支持比例|Support rate',m.ratePercent+'%'));
      if(current(m))dl.append(line('条件与计算口径|Conditions & calculation',t(m.basis)));
      const from=m.doc.effectiveFrom||t('自印发之日|Date of issue');
      dl.append(line('有效期|Validity',m.doc.effectiveTo?from+' — '+m.doc.effectiveTo:t('有效期限待正式文件确认|Dates pending verification')));
      dl.append(line('申报窗口|Application window',Policy.windows(m.doc,m).length?Policy.windows(m.doc,m).map(w=>w.start+' – '+w.end).join(', '):state==='expired'?t('已失效|Expired'):m.doc.id==='zsoft'?t('已核实的2026批次已截止。|The verified 2026 round has closed.'):t('当前受理窗口待核对当期通知。|Check the current call for an open application window.')));
      const article=el('article',{class:'policy-clause'},el('small',{},t(levels[m.doc.level])+' · '+t(statuses[state])),el('h4',{},t(m.title)),dl);
      if(m.estimate&&current(m))article.append(calculator(m));
      return article;
    }
    function open(label,items,extra=''){
      if(!pane.open)restore=document.activeElement;
      opening={label,items,extra};
      const title=el('h3',{id:'policy-detail-title'},t(label));
      const dismiss=button('×',close,'drawer-close');dismiss.setAttribute('aria-label',t('关闭详情|Close details'));
      pane.replaceChildren(el('div',{class:'drawer-head'},el('small',{},t('政策详情|POLICY DETAIL')),dismiss),title);
      if(extra)pane.append(el('p',{},t(extra)));
      pane.append(...items.map(detail));
      if(items.length)pane.append(el('p',{class:'drawer-note'},t('项目对接时请带上主体资质、项目投入及发生日期，核对当期窗口、财政预算与重复资助规则。|For project matching, bring eligibility evidence, expenditure and dates. Confirm the current call, budget and overlap rules.')));
      if(!pane.open){pane.showModal();document.documentElement.classList.add('policy-open')}
      pane.scrollTop=0;dismiss.focus({preventScroll:true});
    }
    function choice(label,values,value,set,key){
      const select=el('select',{'aria-label':t(label),'data-filter':key});
      select.append(el('option',{value:''},t(label)));
      Object.entries(values).forEach(([v,name])=>select.append(el('option',{value:v},t(name))));
      select.value=value;select.onchange=()=>{set(select.value);render();shell.querySelector('[data-filter="'+key+'"]').focus({preventScroll:true})};
      return select;
    }
    const capital='产业基金按市场化股权投资机制对接，项目需经过尽调和投资决策。基金规模单列于资本章节。|Industry funds invest equity following due diligence and investment approval. Fund size is shown separately in the capital section.';
    const nav=el('nav',{class:'px-nav'});
    Object.entries(profiles).forEach(([id,profile])=>{
        const b=button(t(profile[0]),()=>{
          sector=id;level=stage=topic=revenue='';
          if(id!=='general'&&typeof selectSector==='function')selectSector(rosterOrder.indexOf(id));
          else if(id==='general'){const link=new URL(location.href);link.searchParams.set('policy','general');if(!offline)history.replaceState(null,'',link)}
          render();document.dispatchEvent(new Event('guide:context'));
          const target=shell.querySelector('[aria-pressed="true"]');target.focus({preventScroll:true});
          if(nav.clientWidth<nav.scrollWidth)target.scrollIntoView({block:'nearest',inline:'nearest'});
        });
        b.dataset.id=id;nav.append(b);
      });
    const levelGroup=el('div',{class:'policy-level',role:'group'});
    for(const id of ['',...Object.keys(levels)]){
      const b=button('',()=>{level=id;render()});
      b.dataset.level=id;levelGroup.append(b);
    }
    const layout=el('div',{class:'px-layout'},nav),bodyHost=el('div',{class:'px-body'});
    layout.append(bodyHost);shell.append(el('div',{class:'px-eyebrow'},'INDUSTRIAL POLICY EXPLORER'),layout);
    const stableFilters=el('div',{class:'px-filters'},levelGroup);
    const accepting=d=>Policy.windows(d).length>0;
    const views={all:'全部|All',repealed:statuses.repealed,active:statuses.active,open:'正在申报|Open calls',future:statuses.future,soon:statuses.soon,expired:statuses.expired,review:statuses.review};
    let calendarView='all',calendarOpen=false;
    function calendar(){
      const box=el('details',{class:'calendar'});
      box.open=calendarOpen;box.ontoggle=()=>{calendarOpen=box.open;document.dispatchEvent(new Event('guide:controls'))};
      box.append(el('summary',{},t('政策动态日历|Policy calendar')+'   /   '+today()+'   ·   '+t(views.soon)+' '+docs.filter(d=>status(d)==='soon').length));
      const tabs=el('div',{class:'tabs cal-tabs'}),rows=el('div',{class:'cal-rows'});
      function refresh(){
        for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.view===calendarView));
        rows.replaceChildren();
        const eligible=docs.filter(d=>calendarView==='all'||(calendarView==='open'?accepting(d):status(d)===calendarView));
        eligible.sort((a,b)=>(a.effectiveTo||'9999').localeCompare(b.effectiveTo||'9999'));
        for(const d of eligible){
          const title=[d.title,d.titleEn],range=d.repealedOn|| (d.documentStatus==='partial'?t('部分条款停止执行|Partially suspended')+' · ':'') + (d.effectiveTo?(d.effectiveFrom||t('印发起|Issue'))+' – '+d.effectiveTo:'—');
          const row=button('',()=>open(title,all.filter(m=>m.doc===d&&current(m)),[range+' · '+statuses[status(d)].split('|')[0],range+' · '+statuses[status(d)].split('|')[1]]));
          row.append(el('time',{},range),el('span',{},t(title)),el('b',{},t(statuses[status(d)])+(accepting(d)?' · '+t(views.open):'')));
          rows.append(row);
        }
        if(!eligible.length)rows.append(el('p',{},t('暂无已核实的对应记录。|No verified entries for this filter.')));
      }
      for(const [id,label] of Object.entries(views)){
        const b=button(t(label),()=>{calendarView=id;refresh()});b.dataset.view=id;tabs.append(b);
      }
      refresh();box.append(tabs,el('p',{},t('日期为政策有效期。仅有明确受理通知的批次列入正在申报。|Dates show policy validity. Open calls require a separate verified notice.')),rows);
      return box;
    }
    function render(){
      const p=profiles[sector];
      const lookup=all.filter(m=>m.sectors.includes(sector)&&current(m));
      const matches=lookup.filter(m=>(!level||m.doc.level===level)&&(stage===''||m.stage===Number(stage))&&(!topic||m.topic===topic)&&
        (!revenue||!m.minRevenueWan||Number(revenue)>m.minRevenueWan||(Number(revenue)===m.minRevenueWan&&!m.strictMinimum)));
      nav.dataset.measureIds=matches.map(m=>m.id).join(',');
      nav.setAttribute('aria-label',t('产业政策分类|Policy sectors'));
      for(const b of nav.querySelectorAll('button')){
        b.textContent=t(profiles[b.dataset.id][0]);
        b.setAttribute('aria-pressed',String(b.dataset.id===sector));
      }
      levelGroup.setAttribute('aria-label',t('政策层级|Policy level'));
      for(const b of levelGroup.querySelectorAll('button')){
        b.textContent=t(levels[b.dataset.level]||'全部层级|All levels');
        b.setAttribute('aria-pressed',String(b.dataset.level===level));
      }
      const body=document.createDocumentFragment(),head=el('div',{class:'px-head'},el('h3',{},t(p[0])));
      const filters=stableFilters;
      filters.querySelectorAll('select').forEach(s=>s.remove());
      filters.append(choice('发展阶段|Stage',stages,stage,v=>stage=v,'stage'),choice('扶持方向|Topic',topics,topic,v=>topic=v,'topic'));
      if(sector==='sw')filters.append(choice('年营收|Annual revenue',{'4999':'低于5000万元|Below RMB 50m','10000':'5000万至1亿元|RMB 50m–100m','10001':'超过1亿元|Above RMB 100m'},revenue,v=>revenue=v,'revenue'));
      const cards=el('div',{class:'px-kpis'});
      const preferred=features[sector].map(id=>matches.find(m=>m.id===id));
      const highlighted=[...new Set([...preferred,...matches])].filter(m=>m && current(m) && m.capWan!==null).slice(0,features[sector].length);
      for(const m of highlighted){
        const b=button('',()=>open(m.title,[m]),'px-kpi');
        const figure=isEn()?el('strong',{},money(m.capWan)):el('strong',{},m.capWan.toLocaleString('zh-CN'),el('sup',{},'万元'));
        b.append(el('small',{},t(levels[m.doc.level])+' · '+t('最高|Up to')),figure,el('span',{},t(m.title)));
        if(m.ratePercent!==null)b.append(el('i',{style:'--rate:'+m.ratePercent+'%'},el('em',{},m.ratePercent+'%')));
        cards.append(b);
      }
      const chart=el('div',{class:'px-path path-'+sector});
      p.slice(2).forEach((node,i)=>{
        const list=matches.filter(m=>m.nodes[sector]?.includes(i)), finance=sector==='general'&&i===5;
        const b=button(t(node),()=>open(node,list,finance?capital:''));b.disabled=!list.length&&!finance;chart.append(b);
      });
      const matrix=el('table',{class:'px-matrix'},el('caption',{},t('市区政策 × 企业阶段|Support by level and stage')));
      const header=el('tr',{},el('th',{scope:'col'},t('层级|Level')),...stages.map(s=>el('th',{scope:'col'},t(s))));
      matrix.append(el('thead',{},header));
      const rows=el('tbody');
      Object.entries(levels).forEach(([id,label])=>{
        const tr=el('tr',{},el('th',{scope:'row'},t(label)));
        stages.forEach((stageLabel,i)=>{
          const set=matches.filter(m=>m.doc.level===id&&m.stage===i);
          const td=el('td');if(set.length){const b=button(String(set.length),()=>open(label,set));b.setAttribute('aria-label',[t(label),t(stageLabel),set.length].join(' · '));td.append(b)}tr.append(td);
        });rows.append(tr);
      });matrix.append(rows);
      const entries=el('details',{class:'px-list'},el('summary',{},t('查看匹配条款|View matching measures')+' ('+matches.length+')'));
      matches.forEach(m=>entries.append(button(t(m.title)+' · '+t(statuses[status(m.doc)]),()=>open(m.title,[m]))));
      if(!bodyHost.contains(filters))bodyHost.append(filters);
      const oldHead=bodyHost.querySelector('.px-head');if(oldHead)oldHead.remove();
      bodyHost.prepend(head);while(filters.nextElementSibling)filters.nextElementSibling.remove();
      if(cards.childElementCount)body.append(cards);
      if(!matches.length)body.append(el('p',{role:'status'},t('当前条件下没有已收录的匹配条款。|No recorded measure matches these filters.')));
      body.append(calendar(),el('h4',{},t(p[1])),chart);
      if(sector==='air'){
        const bars=el('div',{class:'px-bars'});
        highlighted.filter(m=>['airlarge','aircargo','airmid'].includes(m.id)).forEach(m=>{
          const b=button('',()=>open(m.title,[m]));b.append(el('span',{},t(m.title)),el('i',{style:'--bar:'+m.capWan/5+'%'}),el('b',{},money(m.capWan)));bars.append(b)
        });if(bars.childElementCount)body.append(el('h4',{},t('TC / PC 申请正式受理|TC / PC application accepted')),bars);
      }
      if(sector==='general'){
        const rent=matches.find(m=>m.id==='rent'&&current(m));
        if(rent){const rentChart=el('div',{class:'px-rent'});rent.annualRentPercent.forEach((n,i)=>rentChart.append(button(t('第'+(i+1)+'年 · 应付市场租金|Year '+(i+1)+' · rent payable')+' '+n+'%',()=>open(rent.title,[rent]))));body.append(rentChart)}
        if(matches.some(m=>m.id==='hitech'))body.append(el('p',{class:'px-qual'},t('独立资质类别|Independent qualifications')+' · '+qualifications.map(t).join(' / ')));
      }
      body.append(matrix,entries);
      bodyHost.append(body);
      document.dispatchEvent(new Event('guide:controls'));

    }

    document.addEventListener('guide:sector',e=>{
      if(e.detail!==sector){sector=e.detail;level=stage=topic=revenue='';render()}
    });
    document.addEventListener('guide:history',()=>{
      if(new URL(location.href).searchParams.get('policy')==='general'){sector='general';level=stage=topic=revenue='';render()}
    });
    document.addEventListener('guide:policyrequest',e=>{
      const record=all.find(m=>m.id===e.detail&&m.sectors.includes(sector)&&current(m));
      if(record)open(record.title,record.doc.id==='land'?all.filter(m=>m.doc.id==='land'&&current(m)):[record]);
    });
    render();fallback.replaceWith(shell);
    document.dispatchEvent(new Event('guide:controls'));
    document.addEventListener('guide:language',()=>{render();;if(opening)open(opening.label,opening.items,opening.extra)});
    let day=today();const refresh=()=>{const now=today();if(now===day)return;day=now;if(pane.open)close();render();document.dispatchEvent(new Event("guide:day"));};
    setInterval(()=>{if(!document.hidden)refresh()},60000);
    addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh);
  }
  dataFile('policies').then(mountPolicies).catch(e=>console.warn('Policy explorer:',e.message));
  function ensureAtlas(){
    if(!window.atlasReady){
      window.atlasReady=Promise.all(['enterprises','industry-chains','industry-metrics'].map(dataFile)).then(mountCharts);
      window.atlasReady.catch(e=>console.warn('Industrial atlas:',e.message));
    }
  }
  nearChapter('ecosystem').then(ensureAtlas);
  document.addEventListener('guide:visit',ensureAtlas);
})();
