(() => {
  const host=document.querySelector('.ambient');
  const track=host.firstElementChild;
  const palette=['#487fc5','#234d8c','#375faa','#367d80','#788fa7','#655780','#766f78','#968574','#225957','#9c6537'];
  const scenes=[[1,0,6],[4,3,1],[1,3,0],[2,4,1],[1,4,2],[5,2,4],[4,6,1],[3,4,1],[4,7,1],[0,4,1],[3,6,1],[7,8,9],[1,0,4]];
  const sectors={ic:[0,4,1],optics:[1,5,4],med:[3,4,1],sw:[1,2,4],ai:[0,5,1],energy:[3,1,4],air:[0,4,2]};
  const range=(min,max)=>min+Math.random()*(max-min);
  const anchors=[[-24,-34],[38,-21],[-16,29],[42,39],[8,3]];
  const fields=anchors.map(([x,y],i)=>{
    const f=document.createElement('i');f.className='light-field';
    const vars={x:x+range(-9,9)+'%',y:y+range(-10,10)+'%',w:range(52,96)+'vw',h:range(52,91)+'vh',
      dx:(Math.random()<.5?-1:1)*range(10,25)+'vw',dy:(Math.random()<.5?-1:1)*range(8,20)+'vh',soft:range(26,42)+'px',alpha:range(.4,.54),
      delay:-range(2,65)+'s',drift:range(18,45)+'s',morph:range(20,45)+'s',breath:range(12,30)+'s',
      shape:Array.from({length:4},()=>range(21,78)+'%').join(' ')};
    Object.entries(vars).forEach(([key,val])=>f.style.setProperty('--'+key,val));track.append(f);return f;
  });
  const slots=[0,1,0,1,2];
  for(let i=slots.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];
  }
  function theme(){
    const section=document.querySelector('main>section.active');
    const selected=section?.id==='support'?document.querySelector('.px-nav [aria-pressed=true]')?.dataset.id:
      section?.id==='ecosystem'?new URL(location.href).searchParams.get('sector')||'ic':null;
    const index=Array.from(document.querySelectorAll('main>section')).indexOf(section);
    const warm={events:[7,8,9],people:[8,7,9],places:[7,9,8],living:[9,7,8],venues:[8,9,7]};
    const colours=(section?.id==='heritage'&&warm[section.dataset.topic])||sectors[selected]||scenes[Math.max(0,index)];
    fields.forEach((f,i)=>f.style.color=palette[colours[slots[i]]]);
  }
  const motion=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
  const limits=/MicroMessenger/i.test(navigator.userAgent)||navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2;
  const mode=()=>host.classList.toggle('static',Boolean(limits||motion.matches));
  let frame=0,mx=0,my=0;
  function follow(){frame=0;track.style.setProperty('--mx',mx+'px');track.style.setProperty('--my',my+'px')}
  function pointer(e){if(host.classList.contains('static')||!fine.matches||document.hidden)return;
    mx=e?(e.clientX/innerWidth-.5)*30:0;my=e?(e.clientY/innerHeight-.5)*28:0;if(!frame)frame=requestAnimationFrame(follow)}
  window.addEventListener('pointermove',pointer,{passive:true});document.documentElement.addEventListener('pointerleave',()=>pointer(null));
  document.addEventListener('visibilitychange',()=>host.classList.toggle('paused',document.hidden));
  document.addEventListener('guide:context',theme);motion.addEventListener?.('change',mode);
  mode();theme();
})();
