import {useEffect,useRef,useState} from 'react';
export default function Player({tracks}){
  const audio=useRef(new Audio()).current,fade=useRef(),wanted=useRef(localStorage.paused!=='1');
  const [n,setN]=useState(0),[playing,setPlaying]=useState(false),t=tracks[n%tracks.length];
  const [level,setLevel]=useState(+(localStorage.vol??.5));
  const ramp=(to,done)=>{clearInterval(fade.current);fade.current=setInterval(()=>{const d=to-audio.volume;
    if(Math.abs(d)<.04){audio.volume=to;clearInterval(fade.current);done?.()}else audio.volume+=Math.sign(d)*.03},60)};
  const start=()=>{audio.volume=0;audio.play().then(()=>ramp(level)).catch(()=>{})};
  useEffect(()=>{audio.src=t.src;if(wanted.current)start()},[t.src]);
  useEffect(()=>{const go=e=>{if(wanted.current&&audio.paused&&!e.target.closest?.('#player'))start()},ev=['click','keydown','touchend'];
    ev.forEach(x=>addEventListener(x,go,true));return()=>ev.forEach(x=>removeEventListener(x,go,true))},[]);
  audio.loop=tracks.length===1;audio.onended=()=>setN(n+1);audio.onplay=()=>setPlaying(true);audio.onpause=()=>setPlaying(false);
  const toggle=()=>{wanted.current=audio.paused;localStorage.paused=audio.paused?'':'1';audio.paused?start():ramp(0,()=>audio.pause())};
  const volume=e=>{clearInterval(fade.current);const v=+e.target.value;audio.volume=v;localStorage.vol=v;setLevel(v)};
  return <div className="soundbox"><button className={playing?'sound on':'sound'} onClick={toggle} aria-pressed={playing} aria-label="Sound" title={t.name}>
      {playing?<><i/><i/><i/><i/></>:<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9.5l5 5M22 9.5l-5 5"/></svg>}</button>
    {playing&&<input id="vol" type="range" min="0" max="1" step=".05" value={level} onChange={volume} aria-label="Volume up and down"/>}</div>;
}
