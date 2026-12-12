const Policy=(()=>{
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
  function status(d,date=today(),m={}){
    for(const x of [d,m]){
      const state=x.measureStatus||x.documentStatus||x.status;
      if(x.repealedOn?date>=x.repealedOn:state==='repealed')return 'repealed';
      if(x.suspendedOn?date>=x.suspendedOn:state==='suspended')return 'suspended';
      if(state==='expired'||x.effectiveTo&&date>x.effectiveTo)return 'expired';
      if(x.effectiveFrom&&date<x.effectiveFrom)return 'future';
      if(state==='review'||x.status==='review')return 'review';
    }
    if(d.suspensions?.some(s=>date>=s.suspendedOn&&(s.articleNumber!=null&&s.articleNumber===m.articleNumber||s.id&&s.id===m.id)))return 'suspended';
    if(!d.effectiveTo)return 'review';
    const end=m.effectiveTo&&m.effectiveTo<d.effectiveTo?m.effectiveTo:d.effectiveTo;
    return (Date.parse(end)-Date.parse(date))/86400000<=30?'soon':'active';
  }
  const current=(m,date=today())=>['active','soon'].includes(status(m.doc,typeof date==="string"?date:today(),m));
  const valid=(docs,date=today())=>docs.flatMap(doc=>doc.measures.map(m=>({...m,doc}))).filter(m=>current(m,date));
  const windows=(d,m={},date=today())=>['active','soon'].includes(status(d,date,m))?
    (m.applicationWindows||d.applicationWindows||[]).filter(w=>w.verified&&w.source&&w.start<=date&&date<=w.end&&(!w.measureIds||!m.id||w.measureIds.includes(m.id))):[];
  return {today,status,current,valid,windows};
})();