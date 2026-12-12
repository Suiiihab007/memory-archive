import {useEffect,useRef} from 'react';
import {t} from '../i18n.js';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export const related=(all,m)=>{
  const g=all.filter(x=>x.id===m.id||(m.outfit&&x.outfit===m.outfit)||x.albums?.some(a=>m.albums?.includes(a))),list=g.length>1?g:all;
  return list[(list.findIndex(x=>x.id===m.id)+1)%list.length];
};
export default function Scene({m,title,sub,number,other,scroller,onPhoto,onOther,children,whole,landing,flip,delay=0}){
  const root=useRef();
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const ctx=gsap.context(self=>{
      const q=self.selector,base={scroller:scroller?.current??window,scrub:1};
      if(landing){const on={scroller:window,trigger:q('.frame')[0],start:'top 70%',toggleActions:'play none none reverse'};
        gsap.from(q('.media'),{opacity:0,scale:1.06,duration:1.3,delay,ease:'power3.out',scrollTrigger:on});
        gsap.from(q('.big > *'),{y:60,opacity:0,duration:.9,stagger:.12,delay:delay+.3,ease:'power4.out',scrollTrigger:{...on}});}
      // camera move: the photograph drifts up more slowly than the page while the title leads
      gsap.timeline({scrollTrigger:{...base,trigger:q('.frame')[0],start:'top top',end:'bottom top'},defaults:{ease:'none'}})
        .to(q('.media img'),{yPercent:16,scale:1.06},0).to(q('.big'),{yPercent:-70,opacity:.2},0).to(q('.veil'),{opacity:1},0);
      const enter={...base,trigger:q('.story')[0],start:'top 90%',end:'top 25%'};
      gsap.from(q('.words > *'),{y:70,opacity:0,stagger:.1,ease:'power3.out',scrollTrigger:enter});
      gsap.from(q('.other'),{y:150,opacity:0,scale:1.06,ease:'power3.out',scrollTrigger:{...enter}});
    },root);
    return()=>ctx.revert();
  },[m.id]);
  return <section className="scene" ref={root}>
    <div className="frame"><div className={whole?'media fill':'media'} onClick={onPhoto} style={{'--img':`url("${new URL(m.url,location.href)}")`}}><img src={m.url} alt={m.title} loading="lazy"/><div className="shade"/><div className="veil"/></div>
      <div className="big"><h2>{title??m.title}</h2>{sub&&<p>{sub}</p>}</div>
      <span className="num">{number}</span><span className="meta">{[m.location,m.date].filter(Boolean).join(', ')||t('Scroll for the story')}</span></div>
    <div className={flip?'story flip':'story'}><div className="words"><small>{m.albums?.[0]??t('Memory')}</small><h3>{m.title}</h3><div>{[m.date,m.location].filter(Boolean).join(', ')}</div><p>{m.description}</p>{children}</div>
      {landing?<aside className="other card" aria-hidden="true"><b>{number.split(' ')[0]}</b><span>{m.date||t('Memory')}</span><span>{m.location}</span></aside>
        :other&&other.id!==m.id&&<figure className="other" onClick={onOther}><img src={other.url} alt={other.title} onLoad={()=>ScrollTrigger.refresh()}/><figcaption>{other.title}</figcaption></figure>}</div>
  </section>;
}
