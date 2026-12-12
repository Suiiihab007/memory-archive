import {t} from '../i18n.js';
import {motion} from 'framer-motion';
export default function Grid({items,film,onOpen}){
  return <div className={film?'strip':'grid'}>{items.map((m,i)=>
    <motion.figure key={m.id} tabIndex={0} initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}} whileHover={{y:-8}} whileTap={{scale:.95}} viewport={{once:true}} transition={{duration:.8}}
      onClick={e=>onOpen(items,i,e.currentTarget.querySelector('img'))} onKeyDown={e=>e.key==='Enter'&&e.currentTarget.click()}>
      <div className="shot"><img src={m.thumbUrl} alt={m.title} loading="lazy"/></div><figcaption>{m.title}<small>{m.views||0} {t(m.views===1?'view':'views')}</small></figcaption></motion.figure>)}</div>;
}
