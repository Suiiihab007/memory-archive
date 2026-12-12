import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {t} from '../i18n.js';
import gsap from 'gsap';
import Scene,{related} from './Scene.jsx';
const pad=n=>String(n).padStart(2,'0');
export default function Viewer({items,all,start,from,slideshow,onClose,favs,toggleFav,onEdit,onSeen}){
  const [i,setI]=useState(start),[whole,setWhole]=useState(false),[jump,setJump]=useState(null);
  const dialog=useRef(),opening=useRef(),moved=useRef(false),touch=useRef(),closing=useRef(false);
  const m=jump?all.find(x=>x.id===jump):items[i];
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go=d=>{moved.current=true;setJump(null);setI(n=>(n+d+items.length)%items.length)};
  useLayoutEffect(()=>{dialog.current.showModal();document.body.style.overflow='hidden';return()=>{document.body.style.overflow=''}},[]);
  useLayoutEffect(()=>{
    dialog.current.scrollTop=0;if(calm)return;
    const q=s=>dialog.current.querySelector(s),media=q('.media');
    if(moved.current||!from){gsap.fromTo(media,{opacity:0},{opacity:1,duration:.9,ease:'power2.inOut'});return}
    const r=from.getBoundingClientRect();
    opening.current=gsap.timeline()
      .from(q('.bg'),{opacity:0,duration:.9},0)
      .from(media,{top:r.top,left:r.left,width:r.width,height:r.height,duration:1.1,ease:'power3.inOut'},0)
      .from([q('.big'),q('.num'),q('.meta'),q('.tools')],{opacity:0,y:30,stagger:.1,duration:.7,ease:'power4.out'},.7);
  },[m.id]);
  useEffect(()=>{onSeen(m.id)},[m.id]);
  useEffect(()=>{if(!slideshow)return;const t=setInterval(()=>go(1),7000);return()=>clearInterval(t)},[]);
  const close=()=>{
    if(closing.current)return;closing.current=true;
    const el=dialog.current;
    if(calm)return onClose();
    gsap.to(el,{scrollTop:0,duration:el.scrollTop?.6:0,ease:'power3.inOut',onComplete:()=>gsap.delayedCall(el.scrollTop?0:.2,()=>{
      if(!moved.current&&opening.current)opening.current.eventCallback('onReverseComplete',onClose).timeScale(1.2).reverse();
      else gsap.to(el,{opacity:0,duration:.5,onComplete:onClose})})});
  };
  return <dialog ref={dialog} className="cinema" onCancel={e=>{e.preventDefault();close()}}
    onKeyDown={e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)}}
    onTouchStart={e=>touch.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null}
    onTouchEnd={e=>{if(!touch.current)return;const x=e.changedTouches[0].clientX-touch.current[0],y=e.changedTouches[0].clientY-touch.current[1];if(Math.abs(x)>70&&Math.abs(x)>2*Math.abs(y))go(x<0?1:-1)}}>
    <div className="bg"/>
    <div className="tools"><button onClick={()=>go(-1)}>{t('Previous')}</button><button onClick={()=>go(1)}>{t('Next')}</button><button onClick={close}>{t('Close')}</button></div>
    <Scene key={m.id} m={m} scroller={dialog} whole={whole} onPhoto={()=>setWhole(!whole)} other={related(all,m)}
      onOther={()=>{moved.current=true;setJump(related(all,m).id)}} number={`${pad(all.findIndex(x=>x.id===m.id)+1)} / ${pad(all.length)}`}>
      <div>{m.quote}</div><div>{m.views||0} {t(m.views===1?'view':'views')}</div>
      <div className="ctl"><button onClick={()=>toggleFav(m.id)}>{t(favs.includes(m.id)?'Unfavourite':'Favourite')}</button><button onClick={()=>onEdit(m.id)}>{t('Edit')}</button></div>
    </Scene></dialog>;
}
