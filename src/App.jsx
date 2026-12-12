import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import * as db from './data/store.js';
import Scene from './components/Scene.jsx';
import {t,setLang,localise} from './i18n.js';
import Grid from './components/Grid.jsx';
import Viewer from './components/Viewer.jsx';
import Player from './components/Player.jsx';
import Manage from './components/Manage.jsx';
const DEFAULTS={title:'The Memory Archive',subtitle:'Some moments deserve to live forever.',cover:'demo0'};
const BGM={name:"Can't Help Falling in Love (violin)",src:'media/bgm.mp3'};
const groups=(a,key)=>Object.entries(a.reduce((g,m)=>{[].concat(key(m)).forEach(k=>(g[k]??=[]).push(m));return g},{}));
export default function App(){
  const [all,setAll]=useState([]),[settings,setSettings]=useState(DEFAULTS),[tracks,setTracks]=useState([BGM]),[error,setError]=useState('');
  const [route,setRoute]=useState(location.hash.slice(1)||'home'),[view,setView]=useState(null),[editId,setEditId]=useState(null);
  const [film,setFilm]=useState(false),[query,setQuery]=useState(''),[limit,setLimit]=useState(24),[album,setAlbum]=useState(null),[by,setBy]=useState('month');
  const [favs,setFavs]=useState(()=>JSON.parse(localStorage.favs||'[]')),[day,setDay]=useState(localStorage.day==='1');
  const [intro,setIntro]=useState(true);
  const refresh=async()=>{setAll(await db.list());setSettings({...DEFAULTS,...await db.getMeta('settings',{})});
    const own=await db.getMeta('tracks',[]);setTracks(t=>[BGM,...own.map((x,i)=>t[i+1]??{name:x.name,src:URL.createObjectURL(x.blob)})])};
  useEffect(()=>{refresh().catch(e=>setError('Could not open browser storage: '+e.message));
    const h=()=>{setRoute(location.hash.slice(1)||'home');setAlbum(null);scrollTo(0,0)};addEventListener('hashchange',h);return()=>removeEventListener('hashchange',h)},[]);
  useEffect(()=>{const id=setTimeout(()=>setIntro(false),3000);return()=>clearTimeout(id)},[]);
  useEffect(()=>{document.documentElement.classList.toggle('day',day);localStorage.day=day?'1':''},[day]);
  useEffect(()=>{document.body.className=route==='home'?'home':'';document.title=settings.title},[route,settings]);
  const [lang,setL]=useState(localStorage.lang||'en'),[scenes,setScenes]=useState(6),more=useRef();setLang(lang);
  const view_=all.map(localise),bn=lang==='bn';
  useEffect(()=>{if(!more.current)return;const o=new IntersectionObserver(([e])=>{if(e.isIntersecting)setScenes(n=>n+4)},{rootMargin:'150% 0px'});o.observe(more.current);return()=>o.disconnect()},[route,scenes,all.length]);
  const title=bn&&settings.title===DEFAULTS.title?'স্মৃতির আর্কাইভ':settings.title,subtitle=bn&&settings.subtitle===DEFAULTS.subtitle?'কিছু মুহূর্ত চিরকাল বেঁচে থাকার যোগ্য।':settings.subtitle;
  const open=(items,start,from)=>setView({items:items.map(x=>x.id),start,from});
  const toggleFav=id=>{const n=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];localStorage.favs=JSON.stringify(n);setFavs(n)};
  const saveSettings=async s=>{const n={...settings,...s};await db.setMeta('settings',n);setSettings(n)};
  const seen=id=>setAll(prev=>prev.map(x=>{if(x.id!==id)return x;const n={...x,views:(x.views||0)+1};db.save(n);return n}));
  const [busy,setBusy]=useState('');
  const [note,setNote]=useState('');
  const upload=async e=>{const input=e.target,files=[...input.files],jobs=[],failed=[];let same=0;if(!files.length)return;
    for(const [i,f] of files.entries()){setBusy(`${t('Upload')} ${i+1}/${files.length}…`);
      try{const r=await db.addPhoto(f,{animation:'zoom',albums:[],description:''},Date.now()+i);r?jobs.push(r.done):same++}catch(x){console.error(x);failed.push(`${f.name}: ${x.message}`)}}
    input.value='';setBusy('');await refresh();setQuery('');setLimit(100000);location.hash='gallery';
    setTimeout(()=>[...document.querySelectorAll('.grid figure,.strip figure')].at(-1)?.scrollIntoView({behavior:'smooth',block:'center'}),600);
    const sum=[jobs.length&&`${jobs.length} added.`,same&&`${same} already on the website.`,failed.length&&`Could not add ${failed.join('; ')}`].filter(Boolean).join(' ');
    setNote(jobs.length?sum+' Looking at the surroundings to name them…':sum);
    if(jobs.length){const smart=(await Promise.all(jobs.map(j=>j.catch(()=>false)))).filter(Boolean).length;await refresh();
      setNote(sum+(smart===jobs.length?' Names and descriptions are ready.':' The naming model did not load for some, so they have simple names. Use Edit to change them.'))}};
  const grid=items=><Grid items={items} film={film} onOpen={open}/>;
  const page=(h,body)=><section className="page"><h2>{h}</h2>{body}</section>;
  const cover=view_.find(m=>m.id===settings.cover)??view_[0];
  const today=new Date().toLocaleDateString('en-CA').slice(5),then=view_.filter(m=>m.date?.slice(5)===today);
  const found=view_.filter(m=>[m.title,m.description,m.date,m.location,m.albums,m.tags].join(' ').toLowerCase().includes(query.toLowerCase()));
  const when=m=>!m.date?t('Undated'):by==='year'?m.date.slice(0,4):new Date(m.date+'T00:00').toLocaleDateString(bn?'bn-BD':'en',{year:'numeric',month:'long',...(by==='day'&&{day:'numeric'})});
  let body;
  if(route==='manage')body=<Manage {...{all,editId,setEditId,refresh,settings,saveSettings}}/>;
  else if(route==='timeline')body=page(t('Timeline'),<><div className="bar">{['year','month','day'].map(k=><button key={k} onClick={()=>setBy(k)}>{t('By '+k)}</button>)}</div>
    {groups([...all].sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),when).sort(([,a],[,b])=>(a[0].date||'9').localeCompare(b[0].date||'9')).map(([k,a])=><div className="line" key={k}><h3>{k}</h3>{grid(a)}</div>)}</>);
  else if(route==='albums'){
    const sets=[...(favs.length?[[t('Favourites'),view_.filter(m=>favs.includes(m.id))]]:[]),...groups(view_.filter(m=>m.outfit),m=>m.outfit).filter(([,a])=>a.length>1).map(([k,a])=>[t('Same outfit')+': '+k,a]),...groups(view_,m=>m.albums??[])];
    const chosen=sets.find(([k])=>k===album);
    body=page(chosen?.[0]??t('Albums'),chosen?<><div className="bar"><button onClick={()=>setAlbum(null)}>{t('All albums')}</button></div>{grid(chosen[1])}</>
      :<div className="grid">{sets.map(([k,a])=><motion.figure key={k} tabIndex={0} whileHover={{rotate:-2,y:-6}} whileTap={{scale:.95}} onClick={()=>setAlbum(k)} onKeyDown={e=>e.key==='Enter'&&setAlbum(k)}><div className="shot"><img src={a[0].thumbUrl} alt=""/></div><figcaption>{k}, {a.length}</figcaption></motion.figure>)}</div>)}
  else if(route==='home'){
    const seen_=new Set(),order=view_.filter(m=>{const k=m.original?`${m.original.size}`:m.src??m.id;return !seen_.has(k)&&seen_.add(k)}),num=m=>String(view_.indexOf(m)+1).padStart(2,'0');
    body=<>{order.slice(0,scenes).map((m,i)=><Scene key={m.id} landing delay={i===0&&intro?2.8:0} m={m} flip={i%2===1}
      title={i?undefined:title} sub={i?undefined:subtitle} number={`${num(m)} / ${String(view_.length).padStart(2,'0')}`}
      onPhoto={e=>open(view_,view_.indexOf(m),e.currentTarget)}/>)}
      {scenes<order.length&&<div ref={more} style={{height:1}}/>}</>}
  else body=page(t('Gallery'),<><div className="bar"><input type="search" placeholder={t('Search memories')} value={query} onChange={e=>setQuery(e.target.value)}/>
      <button onClick={()=>setFilm(false)}>{t('Editorial')}</button><button onClick={()=>setFilm(true)}>{t('Film strip')}</button>
      <button onClick={()=>view_.length&&setView({items:view_.map(x=>x.id),start:0,slideshow:true})}>{t('Slideshow')}</button>
      <button onClick={()=>view_.length&&open(view_,Math.random()*view_.length|0)}>{t('Random memory')}</button></div>
      {then.length>0&&<><h3>{t('On this day')}</h3>{grid(then)}</>}{grid(found.slice(0,limit))}{found.length>limit&&<button onClick={()=>setLimit(limit+24)}>{t('Show more')}</button>}</>);

  const shown=view?view.items.map(id=>view_.find(m=>m.id===id)).filter(Boolean):[];
  return <>
    <AnimatePresence>{intro&&<motion.div id="intro" exit={{opacity:0}} transition={{duration:.8}}><h1>{title}</h1><p>{subtitle}</p></motion.div>}</AnimatePresence>
    <header><a href="#home" id="brand">{title}</a><nav>{['gallery','albums','timeline'].map(r=><a key={r} href={'#'+r} className={r===route?'on':''}>{t(r[0].toUpperCase()+r.slice(1))}</a>)}
      <label className="upload">{busy||t('Upload')}<input type="file" accept="image/*" multiple disabled={!!busy} onChange={upload}/></label>
</nav></header>
    <motion.main key={route} initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.6}}>{error&&<p className="page" role="alert">{error}</p>}{body}</motion.main>
    <footer><a href="#manage">{t('Manage photos and backup')}</a></footer>
    {note&&<div className="note" role="status">{note} <button onClick={()=>setNote('')}>{t('Close')}</button></div>}
    <div id="player">
      <button aria-label="Language" onClick={()=>{const n=bn?'en':'bn';localStorage.lang=n;setL(n)}}>{bn?'EN':'বাং'}</button>
      <Player tracks={tracks}/>
      <button aria-label={day?'Night mode':'Day mode'} onClick={()=>setDay(!day)}>{day?'☾':'☼'}</button></div>
    {shown.length>0&&<Viewer {...view} items={shown} all={view_} favs={favs} toggleFav={toggleFav} onSeen={seen} onClose={()=>setView(null)} onEdit={id=>{setView(null);setEditId(id);location.hash='manage'}}/>}
  </>;
}
