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
  const statuses = {active:'现行有效|In force',soon:'临近到期|Expiring soon',future:'即将实施|Upcoming',expired:'已失效|Expired',review:'待核实|Under review'};
  const features = {ic:['eda','mask14','mask','risc'],optics:['upgrade','mask14','clean'],med:['medplant','trial','park'],sw:['swrd','swplatform','swgrowth'],ai:['robot','innovation','compute','model'],energy:['upgrade','green','digital'],air:['airlarge','aircargo','airmid'],general:['upgrade','green','centre']};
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
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  function status(d,date=today()){
    if(d.effectiveTo && date>d.effectiveTo)return 'expired';
    if(d.status==='review')return 'review';
    if(d.effectiveFrom && date<d.effectiveFrom)return 'future';
    if(!d.effectiveTo)return 'review';
    return (Date.parse(d.effectiveTo)-Date.parse(date))/86400000<=30?'soon':'active';
  }
  const current=m=>['active','soon'].includes(status(m.doc));
  const money=n=>isEn()?(n>=100?'RMB '+n/100+'m':'RMB '+n*10+'k'):n.toLocaleString('zh-CN')+'万元';
  const dataFile=async name=>{
    const resp=await fetch(new URL('data/'+name+'.json',document.baseURI));
    if(!resp.ok)throw Error(String(resp.status));return resp.json();
  };
  const wall=(items)=>{
    const list=el('ul',{class:'brand-wall'});
    for(const item of items){
      const cell=el('li',{}),name=el('span',{class:'brand-name'},item.shortName);
      if(item.logo){
        const mark=el('span',{class:'brand-mark-slot'}),pic=el('img',{src:item.darkLogo||item.logo,alt:'',decoding:'async'});
        pic.onerror=()=>{mark.remove();cell.classList.add('brand-text')}; mark.append(pic);
        if(item.darkLogo && item.colorLogo && item.colorLogo!==item.darkLogo){
          const colour=el('img',{src:item.colorLogo,alt:'',class:'brand-colour',decoding:'async'});
          colour.onload=()=>mark.classList.add('has-colour');mark.append(colour);
        }
        cell.append(mark);
      }else cell.className='brand-text';
      const trigger=el('button',{type:'button',class:'brand-trigger'});
      trigger.append(...cell.childNodes,name);
      trigger.onclick=()=>document.dispatchEvent(new CustomEvent('guide:opencompany',{detail:item}));
      cell.append(trigger);list.append(cell);
    }
    return list;
  };
  function mountBrands(enterprises){
    document.dispatchEvent(new CustomEvent('guide:directory',{detail:enterprises}));
    const group=i=>enterprises.filter(x=>x.sectors.includes(rosterOrder[i]));
    const root=document.querySelector('#indCompanies');
    if(root){
      const render=()=>root.replaceChildren(wall(group(Number(root.dataset.sector||0))));
      root.className='';render();
      root.addEventListener('industrychange',render);
      const print=el('div',{class:'brand-print'});
      rosterOrder.forEach((id,i)=>print.append(el('h4',{},t(profiles[id][0])),wall(group(i))));
      root.after(print);
    }
    document.querySelectorAll('.sector[data-sector]').forEach(article=>{
      const record=article.querySelector('.record');
      record.classList.add('brand-record');
      record.lastElementChild.replaceChildren(wall(group(Number(article.dataset.sector))));
    });
  }
  function mountPolicies(docs){
    const fallback=document.querySelector('#support .policy, #support .policygrid');
    if(!fallback)return;
    const all=docs.flatMap(doc=>doc.measures.map(m=>({...m,doc})));
    const shell=el('div',{class:'policy-explorer'}),print=el('div',{class:'policy-print'});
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
      const state=status(m.doc), dl=el('dl');
      dl.append(line('适用主体|Who can apply',t(m.doc.eligibility)));
      if(current(m) && m.capWan!==null)dl.append(line('金额上限|Award ceiling',money(m.capWan)));
      if(current(m) && m.ratePercent!==null)dl.append(line('支持比例|Support rate',m.ratePercent+'%'));
      dl.append(line('条件与计算口径|Conditions & calculation',t(m.basis)));
      const from=m.doc.effectiveFrom||t('自印发之日|Date of issue');
      dl.append(line('有效期|Validity',m.doc.effectiveTo?from+' — '+m.doc.effectiveTo:t('有效期限待正式文件确认|Dates pending verification')));
      dl.append(line('申报窗口|Application window',m.doc.id==='zsoft'?t('已核实的2026批次已截止。|The verified 2026 round has closed.'):t('当前受理窗口待核对当期通知。|Check the current call for an open application window.')));
      const article=el('article',{class:'policy-clause'},el('small',{},t(levels[m.doc.level])+' · '+t(statuses[state])),el('h4',{},t(m.title)),dl);
      if(m.estimate&&current(m)&&!printing)article.append(calculator(m));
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
          else if(id==='general'){const link=new URL(location.href);link.searchParams.set('policy','general');history.replaceState(null,'',link)}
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
    function render(){
      const p=profiles[sector];
      const lookup=all.filter(m=>m.sectors.includes(sector)&&status(m.doc)!=='expired');
      const matches=lookup.filter(m=>(!level||m.doc.level===level)&&(stage===''||m.stage===Number(stage))&&(!topic||m.topic===topic)&&
        (!revenue||!m.minRevenueWan||Number(revenue)>m.minRevenueWan||(Number(revenue)===m.minRevenueWan&&!m.strictMinimum)));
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
      body.append(el('h4',{},t(p[1])),chart);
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
    let printing=false;
    function printAll(){
      printing=true;
      print.replaceChildren();
      Object.entries(profiles).forEach(([id,p])=>{
        const list=all.filter(m=>m.sectors.includes(id)&&status(m.doc)!=='expired');
        print.append(el('h3',{},t(p[0])),...list.map(detail));
        if(id==='general')print.append(el('p',{},t(capital)));
      });printing=false;
    }
    document.addEventListener('guide:sector',e=>{
      if(e.detail!==sector){sector=e.detail;level=stage=topic=revenue='';render()}
    });
    document.addEventListener('guide:history',()=>{
      if(new URL(location.href).searchParams.get('policy')==='general'){sector='general';level=stage=topic=revenue='';render()}
    });
    document.addEventListener('guide:policyrequest',e=>{
      const record=all.find(m=>m.id===e.detail&&m.sectors.includes(sector)&&status(m.doc)!=='expired');
      if(record)open(record.title,[record]);
    });
    render();printAll();fallback.replaceWith(shell,print);
    document.dispatchEvent(new Event('guide:controls'));
    new MutationObserver(()=>{render();printAll();if(opening)open(opening.label,opening.items,opening.extra)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    let day=today();const refresh=()=>{const now=today();if(now===day)return;day=now;if(pane.open)close();render();printAll()};
    addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh);setInterval(refresh,60000);
  }
  dataFile('policies').then(mountPolicies).catch(e=>console.warn('Policy explorer:',e.message));
  dataFile('enterprises').then(mountBrands).catch(e=>console.warn('Enterprise directory:',e.message));
})();
