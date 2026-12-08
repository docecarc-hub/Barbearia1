const {useState,useEffect,useLayoutEffect,useRef,useMemo}=React;
const gsap=window.gsap;const ST=window.ScrollTrigger;
if(gsap&&ST){gsap.registerPlugin(ST);ST.config({ignoreMobileResize:true})}

/* ======= CONFIGURAÇÃO: troque aqui para cada barbearia ======= */
const DEF={
  tema:'vinho',
  nome:'Casa Ferro',sobrenome:'Barbearia',
  whatsapp:'5511955550123',fone:'(11) 95555-0123',insta:'@casaferro',
  endereco:'Rua Augusta, 1234, Consolação, São Paulo',
  services:[
    {id:'corte',n:'Corte',d:'Tesoura e máquina, com acabamento na navalha.',p:60,m:45},
    {id:'barba',n:'Barba',d:'Toalha quente, óleo e navalha.',p:45,m:30},
    {id:'combo',n:'Corte e barba',d:'O ritual completo da casa.',p:95,m:75},
    {id:'deg',n:'Degradê',d:'Fade baixo, médio ou alto, bem marcado.',p:65,m:45},
    {id:'pez',n:'Pezinho',d:'Contorno e nuca entre um corte e outro.',p:25,m:15},
    {id:'sob',n:'Sobrancelha',d:'Limpeza na navalha ou na pinça.',p:20,m:15},
    {id:'pig',n:'Pigmentação de barba',d:'Preenche falhas com acabamento natural.',p:40,m:30},
    {id:'kid',n:'Corte infantil',d:'Até 12 anos, com paciência e desenho.',p:50,m:40}
  ],
  barbers:[
    {id:'rafa',n:'Rafael Souza',r:'Cortes clássicos e tesoura',t:['Tesoura','Social'],c:'#c9a46a',h:'#2b1a17'},
    {id:'dudu',n:'Eduardo Lima',r:'Degradê e desenhos',t:['Fade','Freestyle'],c:'#8fb3e6',h:'#1a1a1a'},
    {id:'tiago',n:'Tiago Moreira',r:'Barba e toalha quente',t:['Barba','Navalha'],c:'#e6a38f',h:'#5a3a22'},
    {id:'leo',n:'Leonardo Alves',r:'Cabelo crespo e cacheado',t:['Crespo','Infantil'],c:'#b8d1a1',h:'#0f0f0f'}
  ],
  /* abertura e fechamento por dia da semana (0 = domingo); null = fechado */
  hours:[null,null,['09:00','20:00'],['09:00','20:00'],['09:00','20:00'],['09:00','20:00'],['08:00','18:00']],
  step:30,
  /* foto do topo: deixe vazio para usar a ilustração, ou cole aqui o endereço/arquivo da foto */
  heroFoto:'',
  quotes:[['Marquei pelo celular às 8h e cortei às 10h. Atendimento pontual e o degradê ficou perfeito.','Cliente de exemplo · Degradê'],['A toalha quente na barba vale a visita. Ambiente bonito e café bom.','Cliente de exemplo · Barba'],['Levo meu filho desde os 5 anos. O Leonardo tem uma paciência que eu não tenho.','Cliente de exemplo · Infantil']],
  cuts:[['Degradê alto','#4a0f19','M60 120 Q60 60 100 58 Q140 60 140 120 Q132 84 100 82 Q68 84 60 120Z'],['Social clássico','#1f3f8f','M58 118 Q56 50 108 52 Q146 58 142 104 Q120 72 70 84Z'],['Barba cheia','#2b1a17','M62 96 Q60 56 100 54 Q140 56 138 96 Q120 80 100 80 Q80 80 62 96Z',1],['Topete','#c9a46a','M60 110 Q56 40 120 30 Q150 44 140 100 Q120 66 70 86Z'],['Crespo natural','#5a1521','M52 104 Q44 36 100 34 Q156 36 148 104 Q140 70 100 70 Q60 70 52 104Z'],['Buzz cut','#1b1112','M64 100 Q64 60 100 58 Q136 60 136 100 Q120 82 100 82 Q80 82 64 100Z'],['Navalhado','#3a0b14','M62 104 Q60 58 100 56 Q140 58 138 104 Q122 74 100 74 Q78 74 62 104Z']]
};
const CFGKEY='casaferro-config-v1';
const clone=o=>JSON.parse(JSON.stringify(o));
let CFG=(()=>{try{const v=JSON.parse(localStorage.getItem(CFGKEY));if(v&&v.services)return {...clone(DEF),...v}}catch(e){}return clone(DEF)})();
const saveCfg=()=>{try{localStorage.setItem(CFGKEY,JSON.stringify(CFG))}catch(e){}};
const THEMES={vinho:{n:'Vinho',wine:'#4a0f19',deep:'#2a070d',w1:'#5a1521',w2:'#3a0b14'},preto:{n:'Preto',wine:'#1d1b1c',deep:'#0e0d0d',w1:'#2c2829',w2:'#161414'},azul:{n:'Azul petróleo',wine:'#0f2a3d',deep:'#081a27',w1:'#163a52',w2:'#0b2232'},verde:{n:'Verde garrafa',wine:'#12352a',deep:'#0a2019',w1:'#1a4637',w2:'#0d281f'}};
const applyTheme=()=>{const t=THEMES[CFG.tema]||THEMES.vinho;const r=document.documentElement.style;r.setProperty('--wine',t.wine);r.setProperty('--deep',t.deep);r.setProperty('--wall1',t.w1);r.setProperty('--wall2',t.w2)};
applyTheme();
const SCENE_INNER=__SCENE__;
const MAP=__MAP__;

const DAYN=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const brl=v=>'R$ '+v.toFixed(0);
const KEY='casaferro-agenda-v1';
const NAMES=['Lucas Pereira','Mateus Rocha','Gabriel Santos','Pedro Almeida','Bruno Costa','Felipe Martins','André Ribeiro','Thiago Nunes','Rodrigo Dias','Caio Fernandes','Vitor Gomes','Diego Barros'];
function seedDemo(){const out=[];let n=0;
  for(let i=0;i<4;i++){const d=new Date();d.setDate(d.getDate()+i);const h=CFG.hours[d.getDay()];if(!h)continue;const date=ymd(d);
    CFG.barbers.forEach((b,bi)=>{for(let k=0;k<3;k++){const sv=CFG.services[(n+bi)%CFG.services.length];const slots=Math.floor((toMin(h[1])-toMin(h[0])-sv.m)/CFG.step);
      const start=toMin(h[0])+((bi*3+k*7+i*5)%Math.max(1,slots))*CFG.step;if(!free(out,date,b.id,start,sv.m))continue;n++;
      out.push({code:'EX-'+String(n).padStart(3,'0'),date,time:toT(start),dur:sv.m,svc:sv.id,svcN:sv.n,price:sv.p,bar:b.id,barN:b.n,name:NAMES[n%NAMES.length],phone:'(11) 95555-'+String(1000+n*37).slice(-4),obs:'',status:(i===0&&start+sv.m<new Date().getHours()*60+new Date().getMinutes())?'concluido':'confirmado',ex:true})}})}
  return out}
const load=()=>{try{const v=localStorage.getItem(KEY);if(v)return JSON.parse(v)}catch(e){}const a=seedDemo();save(a);return a};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const toMin=t=>{const[a,b]=t.split(':');return +a*60+ +b};
const toT=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const fmtD=d=>new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
const free=(mem,date,bid,start,dur)=>!mem.some(a=>a.status!=='cancelado'&&a.date===date&&a.bar===bid&&start<toMin(a.time)+a.dur&&toMin(a.time)<start+dur);

/* animações: só quando o usuário não pediu menos movimento */
const motionOK=()=>!!(gsap&&ST)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function useGsap(fn,deps=[]){const ref=useRef(null);
  useLayoutEffect(()=>{if(!motionOK()||!ref.current)return;const ctx=gsap.context(()=>fn(ref.current),ref);return()=>ctx.revert()},deps);
  return ref}
const reveal=(root,sel,o={})=>root.querySelectorAll(sel).forEach(el=>gsap.from(el,{y:40,opacity:0,duration:.9,ease:'power3.out',...o,scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
const stagger=(root,parent,items,o={})=>{const p=root.querySelector(parent);if(!p)return;gsap.from(p.querySelectorAll(items),{y:50,opacity:0,duration:.8,ease:'power3.out',stagger:.09,...o,scrollTrigger:{trigger:p,start:'top 85%',once:true}})};

function Face({b,slice}){return(
<svg viewBox="0 0 200 200" preserveAspectRatio={slice?'xMidYMax slice':'xMidYMid meet'} aria-hidden="true"><rect width="200" height="200" fill={b.c}/><circle cx="160" cy="40" r="60" fill="#fff" opacity=".15"/><path d="M30 200 Q30 150 100 145 Q170 150 170 200Z" fill="#2a070d"/><path d="M85 140 L100 165 L115 140Z" fill="#fff"/><rect x="86" y="118" width="28" height="30" fill="#d9a77f"/><ellipse cx="100" cy="92" rx="36" ry="42" fill="#e3b48c"/><path d="M64 88 Q62 46 100 46 Q140 46 136 88 Q130 66 100 64 Q74 64 64 88Z" fill={b.h}/><path d="M70 104 Q100 150 130 104 Q128 124 100 134 Q72 124 70 104Z" fill={b.h} opacity=".85"/><circle cx="86" cy="94" r="3" fill="#2a1a12"/><circle cx="114" cy="94" r="3" fill="#2a1a12"/></svg>)}


/* ======= poste de barbeiro: listras giram com a rolagem ======= */
const POLE_P=72; /* altura de um ciclo de listras */
const poleGroups=new Set();let poleOff=0,poleLoop=false;
function startPoleLoop(){if(poleLoop)return;poleLoop=true;
  const calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastY=window.scrollY,vel=0;
  const tick=()=>{const y=window.scrollY,dy=y-lastY;lastY=y;
    vel+=(dy*0.55-vel)*0.18; /* suaviza a velocidade da rolagem */
    poleOff+=vel+(calm?0:0.18);
    const o=((poleOff%POLE_P)+POLE_P)%POLE_P;
    poleGroups.forEach(g=>g.setAttribute('transform',`translate(0 ${o-POLE_P})`));
    requestAnimationFrame(tick)};
  requestAnimationFrame(tick)}
let poleN=0;
function BarberPole({x=0,y=0,s=1,mount=false}){
  const id=useMemo(()=>'bp'+(poleN++),[]);const g=useRef(null);
  useEffect(()=>{const el=g.current;poleGroups.add(el);startPoleLoop();return()=>poleGroups.delete(el)},[]);
  const bands=[];for(let k=-2;k<9;k++){const y0=k*POLE_P;
    [['#c8202f',0],['#fbf7f2',18],['#1f3f8f',36],['#fbf7f2',54]].forEach(([c,d],j)=>bands.push(<path key={k+'-'+j} d={`M0 ${y0+d+46} L100 ${y0+d} L100 ${y0+d+18.5} L0 ${y0+d+64.5}Z`} fill={c}/>))}
  return(<g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <linearGradient id={id+'b'} x1="0" x2="1"><stop offset="0" stopColor="#6f5228"/><stop offset=".35" stopColor="#f3dcaa"/><stop offset=".55" stopColor="#c9a46a"/><stop offset="1" stopColor="#5c4220"/></linearGradient>
      <radialGradient id={id+'k'} cx=".35" cy=".35" r=".7"><stop offset="0" stopColor="#fff3d6"/><stop offset=".45" stopColor="#d6b277"/><stop offset="1" stopColor="#6f5228"/></radialGradient>
      <linearGradient id={id+'s'} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".55"/><stop offset=".18" stopColor="#000" stopOpacity=".12"/><stop offset=".32" stopColor="#fff" stopOpacity=".0"/><stop offset=".62" stopColor="#000" stopOpacity=".0"/><stop offset="1" stopColor="#000" stopOpacity=".6"/></linearGradient>
      <linearGradient id={id+'g'} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".75"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
      <clipPath id={id+'c'}><rect x="14" y="70" width="72" height="250" rx="4"/></clipPath>
    </defs>
    {mount&&<g><rect x="36" y="48" width="44" height="320" rx="12" fill="#000" opacity=".28" transform="translate(8 10)"/><rect x="32" y="44" width="36" height="320" rx="10" fill={`url(#${id}b)`} opacity=".9"/><circle cx="50" cy="56" r="3" fill="#5c4220"/><circle cx="50" cy="352" r="3" fill="#5c4220"/></g>}
    <circle cx="50" cy="22" r="15" fill={`url(#${id}k)`}/>
    <rect x="46" y="34" width="8" height="8" fill={`url(#${id}b)`}/>
    <path d="M18 62 Q18 42 50 40 Q82 42 82 62Z" fill={`url(#${id}b)`}/>
    <rect x="8" y="58" width="84" height="12" rx="6" fill={`url(#${id}b)`}/>
    <g clipPath={`url(#${id}c)`}>
      <rect x="14" y="70" width="72" height="250" fill="#fbf7f2"/>
      <g ref={g}>{bands}</g>
      <rect x="14" y="70" width="72" height="250" fill={`url(#${id}s)`}/>
      <rect x="30" y="70" width="10" height="250" fill={`url(#${id}g)`}/>
      <rect x="66" y="70" width="4" height="250" fill="#fff" opacity=".22"/>
    </g>
    <rect x="14" y="70" width="72" height="250" rx="4" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5"/>
    <rect x="8" y="318" width="84" height="12" rx="6" fill={`url(#${id}b)`}/>
    <path d="M18 330 L82 330 Q82 350 50 352 Q18 350 18 330Z" fill={`url(#${id}b)`}/>
    <circle cx="50" cy="360" r="8" fill={`url(#${id}k)`}/>
  </g>)}

/* ======= o barbeiro: andando (de lado) e sentado (de frente) ======= */
function MiniPole(){const r=useRef(null);
  useEffect(()=>{const on=()=>r.current&&r.current.classList.toggle('show',window.scrollY>window.innerHeight*.8);window.addEventListener('scroll',on,{passive:true});on();return()=>window.removeEventListener('scroll',on)},[]);
  return(<a ref={r} className="minipole" href="#agendar" aria-label="Agendar horário"><svg viewBox="0 0 100 380" aria-hidden="true"><BarberPole/></svg></a>)}

const LINKS=[['#servicos','Serviços'],['#equipe','Equipe'],['#galeria','Galeria'],['#agendar','Agendar'],['#visite','Visite'],['#painel','Painel']];
function Nav(){const ref=useRef(null);const bar=useRef(null);const menu=useRef(null);const [open,setOpen]=useState(false);
  useEffect(()=>{const on=()=>{const h=document.documentElement;const p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);if(bar.current)bar.current.style.transform=`scaleX(${p})`;ref.current&&ref.current.classList.toggle('scrolled',h.scrollTop>40)};
    window.addEventListener('scroll',on,{passive:true});on();return()=>window.removeEventListener('scroll',on)},[]);
  useEffect(()=>{document.body.style.overflow=open?'hidden':'';const k=e=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',k);
    if(open&&motionOK()&&menu.current){gsap.fromTo(menu.current,{clipPath:'circle(0% at 100% 0%)'},{clipPath:'circle(150% at 100% 0%)',duration:.7,ease:'power3.inOut'});gsap.from(menu.current.querySelectorAll('a'),{y:40,opacity:0,stagger:.06,duration:.6,delay:.2,ease:'power3.out'})}
    return()=>window.removeEventListener('keydown',k)},[open]);
  return(<nav ref={ref}><div className="in"><a className="logo" href="#top">{CFG.nome.split(' ')[0]} <b>{CFG.nome.split(' ').slice(1).join(' ')}</b></a>
    <div className="links">{LINKS.filter(l=>l[0]!=='#agendar').map(([h,t])=><a key={h} href={h}>{t}</a>)}</div>
    <a className="btn" href="#agendar">Agendar</a>
    <button className={'burger'+(open?' x':'')} aria-label={open?'Fechar menu':'Abrir menu'} aria-expanded={open} onClick={()=>setOpen(!open)}><i/><i/><i/></button></div>
    <i className="prog" ref={bar}/>
    {open&&<div className="mmenu" ref={menu} onClick={e=>{if(e.target.closest('a'))setOpen(false)}}>{LINKS.map(([h,t])=><a key={h} href={h}>{t}</a>)}<p>{CFG.fone}<br/>{CFG.endereco}</p></div>}
  </nav>)}

const OD=[1,2,3,4,5,6,0];
const openTxt=()=>{const od=OD.filter(d=>CFG.hours[d]);if(!od.length)return 'Fechado';return od.length===1?DAYN[od[0]].slice(0,3):DAYN[od[0]].slice(0,3)+' a '+DAYN[od[od.length-1]].slice(0,3)};
const hoursTxt=()=>{const h=CFG.hours[OD.find(d=>CFG.hours[d])];const f=t=>{const[a,b]=t.split(':');return (+a)+'h'+(b!=='00'?b:'')};return h?f(h[0])+' às '+f(h[1]):''};
function Hero(){
  const ref=useGsap(root=>{
    const tl=gsap.timeline({defaults:{ease:'power4.out'}});
    tl.from(root.querySelectorAll('h1 .w'),{yPercent:110,duration:1.1,stagger:.08})
      .from(root.querySelectorAll('.copy p,.copy .btn,.facts span'),{y:24,opacity:0,duration:.8,stagger:.07},'-=.7')
      .from(root.querySelector('.lyr-back'),{opacity:0,scale:.92,transformOrigin:'50% 50%',duration:1.2},0)
      .from(root.querySelector('.lyr-chair'),{y:80,opacity:0,duration:1.3},.15)
      .from(root.querySelector('.lyr-pole'),{y:-60,opacity:0,duration:1.2},.3);
    const st={trigger:root,start:'top top',end:'bottom top',scrub:true};
    gsap.to(root.querySelector('.lyr-back'),{y:50,ease:'none',scrollTrigger:st});
    gsap.to(root.querySelectorAll('.lyr-chair'),{y:-40,ease:'none',scrollTrigger:st});
  });
  const words=[CFG.nome,CFG.sobrenome].join(' ').split(' ');
  return(<header className="hero" id="top" ref={ref}><div className="fig">
    {CFG.heroFoto?<div className="scenew"><img className="heroimg" src={CFG.heroFoto} alt=""/></div>:<div className="scenew"><svg className="scene" viewBox="0 0 1200 620" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><g dangerouslySetInnerHTML={{__html:SCENE_INNER}}/><g className="lyr-pole"><BarberPole x={1028} y={70} s={0.92} mount/></g></svg></div>}
    <div className="copy">
      <h1>{words.map((w,i)=><React.Fragment key={i}><span className="ln"><span className="w">{w}</span></span>{' '}</React.Fragment>)}</h1>
      <p>Corte clássico, barba na toalha quente e hora marcada sem espera. Escolha seu barbeiro e o horário em menos de um minuto.</p>
      <a className="btn p" href="#agendar">Agendar horário</a> <a className="btn o" href="#servicos">Ver serviços</a>
      <div className="facts"><span><b>{openTxt()}</b> {hoursTxt()}</span><span><b>{CFG.barbers.length}</b> barbeiros</span><span><b>Centro</b>, São Paulo</span></div>
    </div></div></header>)}

function Services({onPick}){
  const ref=useGsap(root=>{reveal(root,'h2,.lead');stagger(root,'.svc','.sv');
    root.querySelectorAll('.sv').forEach(el=>gsap.from(el,{'--rule':'0%',duration:1.1,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}}))});
  return(<section className="band" id="servicos" ref={ref}><div className="in">
    <h2>Serviços e preços</h2><p className="lead">Cada atendimento inclui lavagem, finalização e uma bebida da casa.</p>
    <div className="svc">{CFG.services.map(s=><div className="sv" key={s.id}><h3>{s.n} <small>{s.m} min</small></h3><span className="pr">{brl(s.p)}</span><p>{s.d}</p><button onClick={()=>onPick(s.id)}>Agendar este serviço →</button></div>)}</div>
  </div></section>)}

function Team(){
  const ref=useGsap(root=>{reveal(root,'h2,.lead');
    gsap.from(root.querySelectorAll('.bb'),{y:90,rotate:i=>i%2?3:-3,opacity:0,duration:1,ease:'power3.out',stagger:.12,scrollTrigger:{trigger:root.querySelector('.team'),start:'top 85%',once:true}});
    root.querySelectorAll('.bb svg').forEach(s=>gsap.fromTo(s,{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom top',scrub:true}}))});
  return(<section className="band paper" id="equipe" ref={ref}><div className="in">
    <h2>A equipe</h2><p className="lead">{CFG.barbers.length} barbeiros, cada um com sua especialidade. Você escolhe com quem quer cortar.</p>
    <div className="team">{CFG.barbers.map(b=><div className="bb" key={b.id}><div className="ph"><Face b={b} slice/></div><div><h3>{b.n}</h3><p>{b.r}</p>{b.t.map(t=><span className="tag" key={t}>{t}</span>)}</div></div>)}</div>
  </div></section>)}

function Gallery(){
  const track=useRef(null);
  const ref=useGsap(root=>{reveal(root,'h2,.lead');
    stagger(root,'.gal','figure',{x:80,y:0});
  });
  const step=d=>{const g=track.current;g.scrollBy({left:d*(g.firstElementChild.offsetWidth+16),behavior:'smooth'})};
  return(<section className="band" id="galeria" ref={ref}><div className="in">
    <div className="ghead"><div><h2>Galeria de cortes</h2><p className="lead">Troque estas ilustrações pelas fotos reais da barbearia.</p></div>
    <div className="arrows"><button aria-label="Anterior" onClick={()=>step(-1)}>‹</button><button aria-label="Próximo" onClick={()=>step(1)}>›</button></div></div>
    <div className="gal" ref={track} tabIndex="0" onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
      {CFG.cuts.map(([n,c,p,beard],i)=><figure key={n}><svg viewBox="0 0 200 250" aria-hidden="true"><rect width="200" height="250" fill={c}/><g opacity=".12">{Array.from({length:8},(_,k)=><circle key={k} cx={(k*53+i*31)%200} cy={(k*71+i*17)%250} r={20+k*4} fill="#fff"/>)}</g><path d="M40 250 Q40 190 100 184 Q160 190 160 250Z" fill="#f2ebe6" opacity=".9"/><rect x="86" y="150" width="28" height="40" fill="#d9a77f"/><ellipse cx="100" cy="112" rx="40" ry="50" fill="#e3b48c"/><path d={p} transform="translate(0 6)" fill="#120a09"/>{beard&&<path d="M62 120 Q100 196 138 120 Q134 152 100 168 Q66 152 62 120Z" fill="#120a09"/>}</svg><figcaption>{n}</figcaption></figure>)}
    </div></div></section>)}

function Quotes(){
  const ref=useGsap(root=>{reveal(root,'h2');stagger(root,'.quotes','.q',{y:60,scale:.96});
    root.querySelectorAll('.stars').forEach(s=>gsap.from(s,{clipPath:'inset(0 100% 0 0)',duration:1,ease:'power2.out',scrollTrigger:{trigger:s,start:'top 90%',once:true}}))});
  return(<section className="band paper" ref={ref}><div className="in"><h2>Quem corta aqui, volta</h2>
    <div className="quotes">{CFG.quotes.map(([t,a])=><div className="q" key={t}><div className="stars">★★★★★</div><p>{t}</p><span>{a}</span></div>)}</div>
    <p className="note">Depoimentos de exemplo. Substitua por avaliações reais dos clientes.</p></div></section>)}

const STEPS=['Serviço','Barbeiro','Data e hora','Seus dados','Pronto'];
function Booking({mem,setMem,pick,openOwner}){
  const [st,setSt]=useState({step:0,svc:null,bar:null,date:null,time:null,name:'',phone:'',obs:''});
  const up=o=>setSt(s=>({...s,...o}));
  useEffect(()=>{if(pick)up({svc:pick.id,step:1,time:null})},[pick]);
  const svc=CFG.services.find(s=>s.id===st.svc);
  const bar=st.bar==='any'?{n:'Sem preferência'}:CFG.barbers.find(b=>b.id===st.bar);
  const slotsFor=date=>{const d=new Date(date+'T12:00');const h=CFG.hours[d.getDay()];if(!h||!svc)return[];const dur=svc.m;const now=new Date();const isToday=date===ymd(now);const nowM=now.getHours()*60+now.getMinutes()+30;
    const ids=st.bar==='any'?CFG.barbers.map(b=>b.id):[st.bar];const out=[];
    for(let m=toMin(h[0]);m+dur<=toMin(h[1]);m+=CFG.step){const who=ids.find(id=>free(mem,date,id,m,dur));out.push({t:toT(m),ok:!!who&&!(isToday&&m<nowM)})}return out};
  const days=useMemo(()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d}),[]);
  useEffect(()=>{if(st.step===2&&!st.date){const f=days.find(d=>CFG.hours[d.getDay()]&&slotsFor(ymd(d)).some(s=>s.ok));if(f)up({date:ymd(f)})}},[st.step,st.date,st.bar,st.svc]);
  const okData=st.name.trim().length>1&&st.phone.replace(/\D/g,'').length>=10;
  const can=[!!st.svc,!!st.bar,!!st.time,okData][st.step];
  const body=useRef(null);
  const ref=useGsap(root=>{reveal(root,'h2,.lead');gsap.from(root.querySelector('.panel'),{y:80,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:root.querySelector('.bk'),start:'top 85%',once:true}});
    gsap.from(root.querySelector('.sum'),{x:60,opacity:0,duration:1,delay:.15,ease:'power3.out',scrollTrigger:{trigger:root.querySelector('.bk'),start:'top 85%',once:true}})});
  useLayoutEffect(()=>{if(!motionOK()||!body.current)return;const ctx=gsap.context(()=>{
    gsap.from(body.current.children,{x:30,opacity:0,duration:.5,ease:'power3.out',stagger:.05});
    const t=body.current.querySelector('.tick');if(t)gsap.from(t,{scale:0,rotate:-90,duration:.8,ease:'back.out(2)'})},body);return()=>ctx.revert()},[st.step]);
  const book=()=>{let bid=st.bar;if(bid==='any')bid=CFG.barbers.map(b=>b.id).find(id=>free(mem,st.date,id,toMin(st.time),svc.m));
    if(!bid||!free(mem,st.date,bid,toMin(st.time),svc.m)){up({step:2,time:null});return}
    const b=CFG.barbers.find(x=>x.id===bid);const code='CF-'+Math.random().toString(36).slice(2,6).toUpperCase();
    const a={status:'confirmado',code,date:st.date,time:st.time,dur:svc.m,svc:svc.id,svcN:svc.n,price:svc.p,bar:bid,barN:b.n,name:st.name.trim(),phone:st.phone,obs:st.obs.trim(),at:new Date().toISOString()};
    const n=[...mem,a];setMem(n);save(n);up({step:4,last:a})};
  const phone=v=>{v=v.replace(/\D/g,'').slice(0,11);return v.length>6?`(${v.slice(0,2)}) ${v.slice(2,v.length-4)}-${v.slice(-4)}`:v.length>2?`(${v.slice(0,2)}) ${v.slice(2)}`:v};
  const sl=st.step===2&&st.date?slotsFor(st.date):[];
  const go=d=>{up({step:st.step+d});ref.current&&ref.current.querySelector('.panel').scrollIntoView({block:'start'})};
  let content=null;
  if(st.step===0)content=[<h3 key="h">Qual serviço?</h3>,<div key="o" className="opts">{CFG.services.map(s=><button key={s.id} className={'op'+(st.svc===s.id?' sel':'')} onClick={()=>up({svc:s.id,time:null})}><span><b>{s.n}</b><small>{s.m} min</small></span><b>{brl(s.p)}</b></button>)}</div>];
  if(st.step===1)content=[<h3 key="h">Com quem?</h3>,<div key="o" className="opts"><button className={'op'+(st.bar==='any'?' sel':'')} onClick={()=>up({bar:'any',date:null,time:null})}><span><b>Sem preferência</b><small>Primeiro horário livre</small></span></button>{CFG.barbers.map(b=><button key={b.id} className={'op'+(st.bar===b.id?' sel':'')} onClick={()=>up({bar:b.id,date:null,time:null})}><Face b={b}/><span style={{flex:1}}><b>{b.n}</b><small>{b.r}</small></span></button>)}</div>];
  if(st.step===2)content=[<h3 key="h">Quando?</h3>,<p key="l1" className="lbl">Dia</p>,
    <div key="d" className="days">{days.map((d,i)=><button key={i} className={'day'+(ymd(d)===st.date?' sel':'')} disabled={!CFG.hours[d.getDay()]} onClick={()=>up({date:ymd(d),time:null})}>{i===0?'Hoje':DAYN[d.getDay()].slice(0,3)}<b>{d.getDate()}</b>{d.toLocaleDateString('pt-BR',{month:'short'}).replace('.','')}</button>)}</div>,
    <p key="l2" className="lbl">Horário {sl.length>0&&<small style={{color:'var(--mute)',fontWeight:500}}>· {sl.filter(s=>s.ok).length} livres</small>}</p>,
    sl.some(s=>s.ok)?<div key="s" className="slots">{sl.map(s=><button key={s.t} className={'slot'+(st.time===s.t?' sel':'')} disabled={!s.ok} onClick={()=>up({time:s.t})}>{s.t}</button>)}</div>:<p key="e" className="empty">Nenhum horário livre neste dia. Tente outro.</p>];
  if(st.step===3)content=[<h3 key="h">Seus dados</h3>,<div key="f"><div className="fld"><label htmlFor="fName">Nome</label><input id="fName" autoComplete="name" value={st.name} placeholder="Como devemos te chamar" onChange={e=>up({name:e.target.value})}/></div>
    <div className="fld"><label htmlFor="fPhone">WhatsApp</label><input id="fPhone" type="tel" inputMode="tel" autoComplete="tel" value={st.phone} placeholder="(11) 90000-0000" onChange={e=>up({phone:phone(e.target.value)})}/></div>
    <div className="fld"><label htmlFor="fObs">Observação (opcional)</label><textarea id="fObs" rows="2" value={st.obs} placeholder="Ex.: quero manter o comprimento em cima" onChange={e=>up({obs:e.target.value})}/></div></div>];
  if(st.step===4&&st.last){const a=st.last;const msg=encodeURIComponent(`Olá! Agendei ${a.svcN} com ${a.barN} em ${fmtD(a.date)} às ${a.time}. Código ${a.code}.`);
    content=[<div key="d" className="done"><div className="tick">✓</div><h3>Horário reservado, {a.name.split(' ')[0]}!</h3><p className="lead" style={{marginInline:'auto'}}>{a.svcN} com {a.barN}, {fmtD(a.date)} às {a.time}.</p><span className="code">{a.code}</span>
      <div className="nav2" style={{justifyContent:'center'}}><a className="btn p" href={`https://wa.me/${CFG.whatsapp}?text=${msg}`}>Confirmar no WhatsApp</a><button className="btn o" onClick={openOwner}>Ver no painel do dono</button><button className="btn o" onClick={()=>up({step:0,svc:null,bar:null,date:null,time:null,obs:''})}>Novo agendamento</button></div>
      <p className="note">Na demonstração, o agendamento aparece no painel do dono (senha 1234).</p></div>]}
  const rows=[['Serviço',svc?svc.n:'—'],['Barbeiro',bar?bar.n:'—'],['Data',st.date&&st.step>=2?fmtD(st.date):'—'],['Horário',st.time||'—'],['Duração',svc?svc.m+' min':'—']];
  return(<section className="band book" id="agendar" ref={ref}><div className="in">
    <h2 style={{color:'#fff'}}>Agende seu horário</h2><p className="lead">Escolha o serviço, o barbeiro e o horário. A confirmação sai na hora.</p>
    <div className="bk"><div className="panel">
      <div className="steps">{STEPS.map((s,i)=><span key={s} className={i===st.step?'on':i<st.step?'ok':''}>{i<st.step?'✓ ':''}{s}</span>)}</div>
      <div ref={body} key={st.step} className="stepbody">{content}</div>
      {st.step<4&&<div className="nav2">{st.step?<button className="btn o" onClick={()=>go(-1)}>Voltar</button>:<span/>}<button className="btn p" disabled={!can} onClick={()=>st.step===3?book():go(1)}>{st.step===3?'Confirmar agendamento':'Continuar'}</button></div>}
    </div>
    <aside className="sum"><h3>Seu agendamento</h3><p className="mini">{[svc&&svc.n,bar&&bar.n,st.time].filter(Boolean).join(' · ')||'Escolha um serviço'}</p><dl>{rows.map(([k,v])=>[<dt key={k}>{k}</dt>,<dd key={k+'v'}>{v}</dd>])}</dl><div className="tot"><span>Total</span><span>{brl(svc?svc.p:0)}</span></div></aside>
    </div></div></section>)}

function Visit(){const today=new Date().getDay();
  const ref=useGsap(root=>{reveal(root,'h2,.lead,.wa');stagger(root,'.hours','tr',{y:0,x:-30});
    gsap.from(root.querySelector('.pin'),{y:-140,opacity:0,duration:1.1,ease:'bounce.out',scrollTrigger:{trigger:root.querySelector('.map'),start:'top 75%',once:true}});
    gsap.from(root.querySelector('.map'),{clipPath:'inset(10% 10% 10% 10% round 22px)',duration:1.2,ease:'power3.out',scrollTrigger:{trigger:root.querySelector('.map'),start:'top 85%',once:true}})});
  return(<section className="band" id="visite" ref={ref}><div className="in visit">
    <div><h2>Visite a casa</h2><p className="lead">{CFG.endereco}. A duas quadras do metrô.</p>
      <p className="wa" style={{margin:'14px 0 0'}}>WhatsApp <a href={'https://wa.me/'+CFG.whatsapp}>{CFG.fone}</a></p>
      <table className="hours"><tbody>{[2,3,4,5,6,0,1].map(d=>{const h=CFG.hours[d];return <tr key={d} className={d===today?'today':''}><td>{DAYN[d]}{d===today?' (hoje)':''}</td><td>{h?h[0].replace(':00','h')+' às '+h[1].replace(':00','h'):'Fechado'}</td></tr>})}</tbody></table></div>
    <div className="map" dangerouslySetInnerHTML={{__html:MAP}}/>
  </div></section>)}

function Panel({openOwner}){
  const ref=useGsap(root=>{reveal(root,'h2,.lead');stagger(root,'.feats','li',{y:30})});
  return(<section className="band paper" id="painel" ref={ref}><div className="in tease">
    <div><h2>Área do dono</h2><p className="lead">Cada agendamento feito no site cai direto no painel. O dono vê a agenda do dia, marca quem veio, encaixa clientes e muda preços sem precisar de programador.</p>
      <p style={{marginTop:20}}><button className="btn p" onClick={openOwner}>Abrir o painel do dono</button></p><p className="note">Demonstração: a senha é 1234.</p></div>
    <ul className="feats"><li><b>Agenda por dia e por barbeiro</b>Confirmado, concluído, faltou ou cancelado, com um toque.</li><li><b>Faturamento do dia</b>Quanto está previsto e quanto já entrou.</li><li><b>Serviços, preços e equipe</b>Edite e o site muda na hora.</li><li><b>Horários e cores</b>Dias de funcionamento e a cor da marca.</li></ul>
  </div></section>)}

const STATUS=[['confirmado','Confirmado'],['concluido','Concluído'],['faltou','Faltou'],['cancelado','Cancelado']];
function NewBooking({date,mem,done}){const [f,setF]=useState({name:'',svc:CFG.services[0]?.id,bar:CFG.barbers[0]?.id,time:''});
  const sv=CFG.services.find(x=>x.id===f.svc),b=CFG.barbers.find(x=>x.id===f.bar),h=CFG.hours[new Date(date+'T12:00').getDay()];
  const times=[];if(h&&sv&&b)for(let m=toMin(h[0]);m+sv.m<=toMin(h[1]);m+=CFG.step)if(free(mem,date,b.id,m,sv.m))times.push(toT(m));
  const ok=f.name.trim()&&f.time&&sv&&b;
  return(<form className="nb" onSubmit={e=>{e.preventDefault();if(!ok)return;done({code:'CF-'+Math.random().toString(36).slice(2,6).toUpperCase(),date,time:f.time,dur:sv.m,svc:sv.id,svcN:sv.n,price:sv.p,bar:b.id,barN:b.n,name:f.name.trim(),phone:'',obs:'Encaixe no balcão',status:'confirmado'})}}>
    <h3>Encaixar cliente em {fmtD(date)}</h3>
    <div className="g4"><div className="fld"><label htmlFor="nbN">Cliente</label><input id="nbN" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></div>
    <div className="fld"><label htmlFor="nbS">Serviço</label><select id="nbS" value={f.svc} onChange={e=>setF({...f,svc:e.target.value,time:''})}>{CFG.services.map(x=><option key={x.id} value={x.id}>{x.n}</option>)}</select></div>
    <div className="fld"><label htmlFor="nbB">Barbeiro</label><select id="nbB" value={f.bar} onChange={e=>setF({...f,bar:e.target.value,time:''})}>{CFG.barbers.map(x=><option key={x.id} value={x.id}>{x.n}</option>)}</select></div>
    <div className="fld"><label htmlFor="nbT">Horário</label><select id="nbT" value={f.time} onChange={e=>setF({...f,time:e.target.value})}><option value="">{h?(times.length?'Escolha':'Sem horário livre'):'Fechado neste dia'}</option>{times.map(t=><option key={t} value={t}>{t}</option>)}</select></div></div>
    <div className="nav2"><button type="button" className="btn o" onClick={()=>done(null)}>Cancelar</button><button className="btn p" type="submit" disabled={!ok}>Salvar</button></div></form>)}

function EditServices({update}){const set=(i,k,v)=>update(c=>{c.services[i][k]=v});
  return(<><p className="hint">Mudou aqui, mudou no site e no agendamento na hora.</p>{CFG.services.map((x,i)=><div className="erow" key={x.id}>
    <div className="fld"><label htmlFor={'sn'+i}>Serviço</label><input id={'sn'+i} value={x.n} onChange={e=>set(i,'n',e.target.value)}/></div>
    <div className="fld"><label htmlFor={'sp'+i}>Preço (R$)</label><input id={'sp'+i} type="number" min="0" value={x.p} onChange={e=>set(i,'p',Math.max(0,+e.target.value||0))}/></div>
    <div className="fld"><label htmlFor={'sm'+i}>Minutos</label><input id={'sm'+i} type="number" min="5" step="5" value={x.m} onChange={e=>set(i,'m',Math.max(5,+e.target.value||5))}/></div>
    <button className="mini" onClick={()=>update(c=>{c.services.splice(i,1)})}>Remover</button>
    <div className="fld wide"><label htmlFor={'sd'+i}>Descrição</label><input id={'sd'+i} value={x.d} onChange={e=>set(i,'d',e.target.value)}/></div></div>)}
    <button className="btn o" onClick={()=>update(c=>{c.services.push({id:'s'+Date.now(),n:'Novo serviço',d:'Descreva o serviço.',p:50,m:30})})}>+ Adicionar serviço</button></>)}

const FACES=[['#c9a46a','#2b1a17'],['#8fb3e6','#1a1a1a'],['#e6a38f','#5a3a22'],['#b8d1a1','#0f0f0f'],['#d7b3e6','#2b1a17']];
function EditTeam({update}){const set=(i,k,v)=>update(c=>{c.barbers[i][k]=v});
  return(<><p className="hint">Cada barbeiro aparece no site e no agendamento.</p>{CFG.barbers.map((b,i)=><div className="erow team2" key={b.id}>
    <div className="av"><Face b={b}/></div>
    <div className="fld"><label htmlFor={'bn'+i}>Nome</label><input id={'bn'+i} value={b.n} onChange={e=>set(i,'n',e.target.value)}/></div>
    <div className="fld"><label htmlFor={'br'+i}>Especialidade</label><input id={'br'+i} value={b.r} onChange={e=>set(i,'r',e.target.value)}/></div>
    <button className="mini" disabled={CFG.barbers.length<2} onClick={()=>update(c=>{c.barbers.splice(i,1)})}>Remover</button></div>)}
    <button className="btn o" onClick={()=>update(c=>{const f=FACES[c.barbers.length%FACES.length];c.barbers.push({id:'b'+Date.now(),n:'Novo barbeiro',r:'Especialidade',t:[],c:f[0],h:f[1]})})}>+ Adicionar barbeiro</button></>)}

function EditHours({update}){
  return(<><p className="hint">Dias fechados somem do agendamento.</p>{OD.map(d=>{const h=CFG.hours[d];return <div className="hrow" key={d}>
    <label className="chk"><input type="checkbox" checked={!!h} onChange={e=>update(c=>{c.hours[d]=e.target.checked?['09:00','19:00']:null})}/> {DAYN[d]}</label>
    {h?<><input aria-label={'Abre '+DAYN[d]} type="time" step="1800" value={h[0]} onChange={e=>update(c=>{c.hours[d][0]=e.target.value||'09:00'})}/><span>às</span><input aria-label={'Fecha '+DAYN[d]} type="time" step="1800" value={h[1]} onChange={e=>update(c=>{c.hours[d][1]=e.target.value||'19:00'})}/></>:<span className="off">Fechado</span>}</div>})}
    <div className="fld" style={{maxWidth:260,marginTop:18}}><label htmlFor="stp">Intervalo entre horários</label><select id="stp" value={CFG.step} onChange={e=>update(c=>{c.step=+e.target.value})}><option value="15">15 minutos</option><option value="30">30 minutos</option><option value="60">1 hora</option></select></div></>)}

function EditLook({update,reset}){const set=(k,v)=>update(c=>{c[k]=v});
  return(<><p className="hint">Personalize para a barbearia do cliente.</p>
    <div className="g2"><div className="fld"><label htmlFor="ln">Nome</label><input id="ln" value={CFG.nome} onChange={e=>set('nome',e.target.value)}/></div>
    <div className="fld"><label htmlFor="ls">Complemento</label><input id="ls" value={CFG.sobrenome} onChange={e=>set('sobrenome',e.target.value)}/></div>
    <div className="fld"><label htmlFor="lf">WhatsApp</label><input id="lf" type="tel" value={CFG.fone} onChange={e=>update(c=>{c.fone=e.target.value;c.whatsapp='55'+e.target.value.replace(/\D/g,'')})}/></div>
    <div className="fld"><label htmlFor="li">Instagram</label><input id="li" value={CFG.insta} onChange={e=>set('insta',e.target.value)}/></div>
    <div className="fld wide"><label htmlFor="le">Endereço</label><input id="le" value={CFG.endereco} onChange={e=>set('endereco',e.target.value)}/></div></div>
    <p className="lbl">Cor da marca</p><div className="swatches">{Object.entries(THEMES).map(([k,t])=><button key={k} className={CFG.tema===k?'on':''} onClick={()=>set('tema',k)}><i style={{background:t.wine}}/>{t.n}</button>)}</div>
    <div className="danger"><b>Recomeçar a demonstração</b><p>Volta nome, cores, serviços e agenda de exemplo ao original.</p><button className="btn o" onClick={reset}>Restaurar demonstração</button></div></>)}

/* ======= painel do dono ======= */
const ICO={
  home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  cal:'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  scis:'M6 7a2.5 2.5 0 1 0 0-.01M6 17a2.5 2.5 0 1 0 0 .01M8 8l12 9M8 16L20 7',
  team:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c2 .7 3.2 2.5 3.5 5.2',
  clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  brush:'M14 4l6 6-8 8H6v-6zM4 20h4',
  out:'M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M10 8l-4 4 4 4M6 12h10',
  site:'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  plus:'M12 5v14M5 12h14', money:'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 10v4M18 10v4',
  check:'M5 12.5l4.5 4.5L19 7', wa:'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z'};
const Ico=({n,s=20})=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICO[n]}/></svg>);
const SC={confirmado:['Confirmado','#2c56b8'],concluido:['Concluído','#1f8a5b'],faltou:['Faltou','#c77d12'],cancelado:['Cancelado','#8a8486']};
const ini=n=>n.split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const barOf=id=>CFG.barbers.find(b=>b.id===id)||{c:'#ccc',h:'#222',n:'—'};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};

function StatusPills({a,setStatus}){return(<div className="pills">{Object.entries(SC).map(([k,[t,c]])=>
  <button key={k} className={(a.status||'confirmado')===k?'on':''} style={{'--c':c}} onClick={()=>setStatus(a.code,k)}>{t}</button>)}</div>)}

function Sheet({a,setStatus,del,close}){const b=barOf(a.bar);
  return(<div className="sheetbg" onClick={e=>{if(e.target===e.currentTarget)close()}}><div className="sheet" role="dialog" aria-label={'Agendamento de '+a.name}>
    <div className="shead"><span className="avt" style={{background:b.c}}>{ini(a.name)}</span><div><h3>{a.name}</h3><small>{fmtD(a.date)} · {a.time}</small></div><button className="xbtn" aria-label="Fechar" onClick={close}>×</button></div>
    <dl className="sdl"><dt>Serviço</dt><dd>{a.svcN}</dd><dt>Barbeiro</dt><dd>{a.barN}</dd><dt>Valor</dt><dd>{brl(a.price)}</dd><dt>Duração</dt><dd>{a.dur} min</dd>{a.phone&&<><dt>WhatsApp</dt><dd>{a.phone}</dd></>}{a.obs&&<><dt>Observação</dt><dd>{a.obs}</dd></>}<dt>Código</dt><dd>{a.code}</dd></dl>
    <p className="lbl">Situação</p><StatusPills a={a} setStatus={setStatus}/>
    <div className="nav2">{a.phone?<a className="btn wa" href={'https://wa.me/55'+a.phone.replace(/\D/g,'')}><Ico n="wa"/> WhatsApp</a>:<span/>}<button className="btn o" onClick={()=>{del(a.code);close()}}>Apagar</button></div>
  </div></div>)}

function Timeline({list,date,open}){
  const h=CFG.hours[new Date(date+'T12:00').getDay()];if(!h)return <p className="empty">A barbearia está fechada neste dia.</p>;
  const t0=toMin(h[0]),t1=toMin(h[1]),PX=1.3,hrs=[];for(let m=Math.ceil(t0/60)*60;m<=t1;m+=60)hrs.push(m);
  const isToday=date===ymd(new Date()),nm=nowMin();
  return(<div className="tl"><div className="tlgrid" style={{gridTemplateColumns:`52px repeat(${CFG.barbers.length},minmax(130px,1fr))`}}>
    <div className="tlh"/>{CFG.barbers.map(b=><div key={b.id} className="tlh"><span className="avt sm" style={{background:b.c}}>{ini(b.n)}</span>{b.n.split(' ')[0]}</div>)}
    <div className="tlcol times" style={{height:(t1-t0)*PX}}>{hrs.map(m=><span key={m} style={{top:(m-t0)*PX}}>{toT(m)}</span>)}</div>
    {CFG.barbers.map(b=><div key={b.id} className="tlcol" style={{height:(t1-t0)*PX}}>
      {hrs.map(m=><i key={m} className="hl" style={{top:(m-t0)*PX}}/>)}
      {isToday&&nm>t0&&nm<t1&&<i className="now" style={{top:(nm-t0)*PX}}/>}
      {list.filter(a=>a.bar===b.id).map(a=>{const st=a.status||'confirmado';return <button key={a.code} className={'blk st-'+st} onClick={()=>open(a)} style={{top:(toMin(a.time)-t0)*PX,height:Math.max(26,a.dur*PX-3),'--bc':b.c,'--sc':SC[st][1]}}>
        <b>{a.time} {a.name.split(' ')[0]}</b>{a.dur>=40&&<small>{a.svcN}</small>}</button>})}
    </div>)}
  </div></div>)}

function Home({mem,saveMem,go,open}){
  const today=ymd(new Date()),nm=nowMin();
  const td=mem.filter(a=>a.date===today&&a.status!=='cancelado').sort((a,b)=>a.time.localeCompare(b.time));
  const prev=td.filter(a=>a.status!=='faltou').reduce((t,a)=>t+a.price,0),got=td.filter(a=>a.status==='concluido').reduce((t,a)=>t+a.price,0);
  const next=td.find(a=>a.status==='confirmado'&&toMin(a.time)+a.dur>nm);
  const done=td.filter(a=>a.status==='concluido').length;
  const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+i);const k=ymd(d);const l=mem.filter(a=>a.date===k&&a.status!=='cancelado');return {k,d,n:l.length,v:l.reduce((t,a)=>t+a.price,0)}});
  const max=Math.max(1,...week.map(w=>w.n));
  const setStatus=(code,v)=>saveMem(mem.map(a=>a.code===code?{...a,status:v}:a));
  const mins=next?toMin(next.time)-nm:0;
  return(<>
    <div className="kgrid">
      <div className="kc hero"><Ico n="cal" s={22}/><b>{td.length}</b><span>agendamentos hoje</span><small>{done} concluído{done===1?'':'s'}</small></div>
      <div className="kc"><i style={{background:'#2c56b822',color:'#2c56b8'}}><Ico n="money"/></i><b>{brl(prev)}</b><span>previsto hoje</span></div>
      <div className="kc"><i style={{background:'#1f8a5b22',color:'#1f8a5b'}}><Ico n="check"/></i><b>{brl(got)}</b><span>já recebido</span><div className="meter"><u style={{width:(prev?got/prev*100:0)+'%'}}/></div></div>
      <div className="kc"><i style={{background:'#c9a46a33',color:'#8a6a2e'}}><Ico n="clock"/></i><b>{week.reduce((t,w)=>t+w.n,0)}</b><span>na semana · {brl(week.reduce((t,w)=>t+w.v,0))}</span></div>
    </div>
    <div className="hgrid">
      <div className="card nextc">{next?<>
        <p className="kick">Próximo cliente · {mins>0?(mins<60?`em ${mins} min`:`às ${next.time}`):'agora'}</p>
        <div className="nrow"><span className="avt lg" style={{background:barOf(next.bar).c}}>{ini(next.name)}</span><div><h3>{next.name}</h3><p>{next.svcN} com {next.barN.split(' ')[0]} · {brl(next.price)}</p></div><time>{next.time}</time></div>
        <div className="nav2"><button className="btn p" onClick={()=>setStatus(next.code,'concluido')}><Ico n="check"/> Concluir</button>{next.phone&&<a className="btn wa" href={'https://wa.me/55'+next.phone.replace(/\D/g,'')}><Ico n="wa"/> WhatsApp</a>}<button className="btn o" onClick={()=>setStatus(next.code,'faltou')}>Faltou</button></div>
      </>:<><p className="kick">Próximo cliente</p><h3>Nenhum cliente pendente hoje</h3><p className="hint">Quando alguém agendar pelo site, aparece aqui.</p></>}</div>
      <div className="card"><p className="kick">Agendamentos da semana</p><div className="wk">{week.map(w=><button key={w.k} className={w.k===today?'on':''} onClick={()=>go('agenda',w.k)}><span className="bar"><u style={{height:(w.n/max*100)+'%'}}/></span><b>{w.n}</b><small>{DAYN[w.d.getDay()].slice(0,3)}</small></button>)}</div></div>
    </div>
    <div className="card"><div className="chead"><p className="kick">Hoje</p><button className="link" onClick={()=>go('agenda',today)}>Ver agenda completa →</button></div>
      <div className="mlist">{td.length?td.map(a=><button key={a.code} className={'mrow st-'+(a.status||'confirmado')} onClick={()=>open(a)}><time>{a.time}</time><span className="avt sm" style={{background:barOf(a.bar).c}}>{ini(a.name)}</span><span className="mn"><b>{a.name}</b><small>{a.svcN} · {a.barN.split(' ')[0]}</small></span><span className="tag2" style={{'--c':SC[a.status||'confirmado'][1]}}>{SC[a.status||'confirmado'][0]}</span></button>):<p className="empty">Nenhum agendamento hoje.</p>}</div></div>
  </>)}

function AgendaV({mem,saveMem,date,setDate,open}){
  const today=ymd(new Date());const [view,setView]=useState(()=>window.innerWidth<700?'lista':'barbeiros');const [adding,setAdding]=useState(false);
  const days=useMemo(()=>Array.from({length:17},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-3);return d}),[]);
  const list=mem.filter(a=>a.date===date).sort((a,b)=>a.time.localeCompare(b.time));
  const act=list.filter(a=>a.status!=='cancelado');
  const setStatus=(code,v)=>saveMem(mem.map(a=>a.code===code?{...a,status:v}:a));
  return(<>
    <div className="days odays">{days.map(d=>{const k=ymd(d);const n=mem.filter(a=>a.date===k&&a.status!=='cancelado').length;return <button key={k} className={'day'+(k===date?' sel':'')} disabled={!CFG.hours[d.getDay()]} onClick={()=>{setDate(k);setAdding(false)}}>{k===today?'Hoje':DAYN[d.getDay()].slice(0,3)}<b>{d.getDate()}</b>{CFG.hours[d.getDay()]?(n?n+' ag.':'livre'):'fechado'}</button>})}</div>
    <div className="abar"><div><h3>{fmtD(date)}</h3><small>{act.length} agendamento{act.length===1?'':'s'} · {brl(act.filter(a=>a.status!=='faltou').reduce((t,a)=>t+a.price,0))}</small></div>
      <div className="seg"><button className={view==='barbeiros'?'on':''} onClick={()=>setView('barbeiros')}>Por barbeiro</button><button className={view==='lista'?'on':''} onClick={()=>setView('lista')}>Lista</button></div></div>
    {adding&&<NewBooking date={date} mem={mem} done={n=>{if(n)saveMem([...mem,n]);setAdding(false)}}/>}
    {!adding&&<button className="btn p addb" onClick={()=>setAdding(true)}><Ico n="plus"/> Encaixar cliente</button>}
    {view==='barbeiros'?<Timeline list={list} date={date} open={open}/>:
      <div className="cards2">{list.length?list.map(a=><div key={a.code} className={'acard st-'+(a.status||'confirmado')} style={{'--bc':barOf(a.bar).c}}>
        <button className="atop" onClick={()=>open(a)}><time>{a.time}</time><span className="avt" style={{background:barOf(a.bar).c}}>{ini(a.name)}</span><span className="mn"><b>{a.name}{a.ex&&<em> exemplo</em>}</b><small>{a.svcN} · {a.barN.split(' ')[0]} · {brl(a.price)}</small></span></button>
        <StatusPills a={a} setStatus={setStatus}/></div>):<p className="empty">Nenhum agendamento neste dia.</p>}</div>}
  </>)}

const TABS=[['inicio','Início','home'],['agenda','Agenda','cal'],['servicos','Serviços','scis'],['equipe','Equipe','team'],['horarios','Horários','clock'],['aparencia','Aparência','brush']];
function Owner({mem,setMem,update,close}){
  const [ok,setOk]=useState(()=>{try{return sessionStorage.getItem('cf-dono')==='1'}catch(e){return false}});
  const [pin,setPin]=useState('');const [err,setErr]=useState('');const [tab,setTab]=useState('inicio');const [date,setDate]=useState(ymd(new Date()));const [sel,setSel]=useState(null);
  const box=useRef(null),pane=useRef(null);
  useEffect(()=>{document.body.style.overflow='hidden';const k=e=>{if(e.key==='Escape'){if(sel)setSel(null);else close()}};window.addEventListener('keydown',k);
    return()=>{document.body.style.overflow='';window.removeEventListener('keydown',k)}},[sel]);
  useLayoutEffect(()=>{if(motionOK()&&box.current)gsap.from(box.current,{opacity:0,y:30,duration:.4,ease:'power3.out',clearProps:'all'})},[]);
  useLayoutEffect(()=>{if(motionOK()&&pane.current&&ok){const c=pane.current.querySelectorAll('.kc,.card,.acard,.blk,.mrow,.erow,.hrow');gsap.from(c,{y:18,opacity:0,duration:.45,stagger:.025,ease:'power2.out',clearProps:'transform,opacity'})}},[tab,ok]);
  const enter=e=>{e.preventDefault();if(pin.trim()==='1234'){setOk(true);try{sessionStorage.setItem('cf-dono','1')}catch(x){}}else setErr('Senha incorreta. Na demonstração, a senha é 1234.')};
  const saveMem=n=>{setMem(n);save(n)};
  const setStatus=(code,v)=>{saveMem(mem.map(a=>a.code===code?{...a,status:v}:a));setSel(s=>s&&s.code===code?{...s,status:v}:s)};
  const del=code=>saveMem(mem.filter(a=>a.code!==code));
  const reset=()=>{update(c=>{Object.keys(c).forEach(k=>delete c[k]);Object.assign(c,clone(DEF))});saveMem(seedDemo())};
  const go=(t,d)=>{if(d)setDate(d);setTab(t);pane.current&&pane.current.scrollTo&&pane.current.scrollTo(0,0)};
  const hr=new Date().getHours(),greet=hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
  const title={inicio:greet+'!',agenda:'Agenda',servicos:'Serviços e preços',equipe:'Equipe',horarios:'Horários de funcionamento',aparencia:'Aparência do site'}[tab];
  if(!ok)return(<div className="owner login-bg" ref={box}><form className="lcard" onSubmit={enter}>
    <div className="lmark"><svg viewBox="0 0 100 380" aria-hidden="true"><BarberPole/></svg></div>
    <h2>{CFG.nome}</h2><p className="lead">Painel do dono</p>
    <div className="fld"><label htmlFor="pin">Senha</label><input id="pin" type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={e=>{setPin(e.target.value);setErr('')}} placeholder="••••"/></div>
    <p className="err">{err}</p><button className="btn p wide" type="submit">Entrar</button>
    <p className="note">Demonstração: a senha é <b>1234</b>.</p><button type="button" className="link" onClick={close}>← Voltar ao site</button></form></div>);
  return(<div className="owner adm" ref={box}>
    <aside className="side"><div className="brand"><span className="logo">{CFG.nome}</span><small>Painel do dono</small></div>
      <div className="snav" role="navigation">{TABS.map(([k,t,i])=><button key={k} className={tab===k?'on':''} onClick={()=>go(k)}><Ico n={i}/><span>{t}</span></button>)}</div>
      <div className="sfoot"><button onClick={close}><Ico n="site"/><span>Ver o site</span></button><button onClick={()=>{setOk(false);setPin('');try{sessionStorage.removeItem('cf-dono')}catch(x){}}}><Ico n="out"/><span>Sair</span></button></div></aside>
    <main className="amain" ref={pane}>
      <header className="atopbar"><div><h2>{title}</h2><small>{new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</small></div>
        <div className="tbtns"><button className="btn sm o mob" onClick={close}>Site</button>{tab!=='agenda'&&<button className="btn sm p" onClick={()=>go('agenda',ymd(new Date()))}><Ico n="plus" s={18}/> Agenda</button>}</div></header>
      <div className="acont">
        {tab==='inicio'&&<Home mem={mem} saveMem={saveMem} go={go} open={setSel}/>}
        {tab==='agenda'&&<AgendaV mem={mem} saveMem={saveMem} date={date} setDate={setDate} open={setSel}/>}
        {tab==='servicos'&&<div className="card"><EditServices update={update}/></div>}
        {tab==='equipe'&&<div className="card"><EditTeam update={update}/></div>}
        {tab==='horarios'&&<div className="card"><EditHours update={update}/></div>}
        {tab==='aparencia'&&<div className="card"><EditLook update={update} reset={reset}/></div>}
      </div>
    </main>
    {sel&&<Sheet a={mem.find(x=>x.code===sel.code)||sel} setStatus={setStatus} del={del} close={()=>setSel(null)}/>}
  </div>)}

function App(){const [mem,setMem]=useState(load);const [pick,setPick]=useState(null);const [,setVer]=useState(0);
  const [owner,setOwner]=useState(()=>location.hash==='#dono');
  useEffect(()=>{if(!ST)return;const t=setTimeout(()=>ST.refresh(),400);document.fonts&&document.fonts.ready.then(()=>ST.refresh());return()=>clearTimeout(t)},[]);
  useEffect(()=>{const h=()=>setOwner(location.hash==='#dono');window.addEventListener('hashchange',h);return()=>window.removeEventListener('hashchange',h)},[]);
  const update=fn=>{fn(CFG);saveCfg();applyTheme();setVer(v=>v+1)};
  const openOwner=()=>{setOwner(true);try{history.replaceState(null,'','#dono')}catch(e){}};
  const closeOwner=()=>{setOwner(false);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}};
  const onPick=id=>{setPick({id,t:Date.now()});document.getElementById('agendar').scrollIntoView()};
  return(<>
    <div className="demobar"><span>Demonstração interativa: agende um horário e veja ele chegar no painel do dono.</span><button onClick={openOwner}>Abrir painel do dono</button></div>
    <Nav/><MiniPole/><Hero/><Services onPick={onPick}/><Team/><Gallery/><Quotes/>
    <Booking mem={mem} setMem={setMem} pick={pick} openOwner={openOwner}/><Visit/><Panel openOwner={openOwner}/>
    <footer className="band"><div className="in"><span>{CFG.nome} {CFG.sobrenome} · {CFG.endereco}</span><span>{CFG.fone} · {CFG.insta}</span><span>Nome, endereço e contatos são de exemplo.</span></div></footer>
    {owner&&<Owner mem={mem} setMem={setMem} update={update} close={closeOwner}/>}
  </>)}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
