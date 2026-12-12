import {useState} from 'react';
import * as db from '../data/store.js';
import {suggest} from '../data/caption.js';
const FIELDS=[['title','Title'],['titleBn','Title (Bangla)'],['date','Date taken','date'],['location','Location'],['albums','Albums, separated by commas'],['tags','Tags'],['outfit','Outfit (same name groups photos together)'],['quote','Quote'],['mood','Mood']];
export default function Manage({all,editId,setEditId,refresh,settings,saveSettings}){
  const [status,setStatus]=useState(''),m=all.find(x=>x.id===editId);
  const task=async(fn,done='Saved')=>{try{setStatus('Working…');await fn();await refresh();setStatus(done)}catch(e){setStatus('Not saved: '+e.message)}};
  const submit=e=>{e.preventDefault();const form=e.target,d=new FormData(form),row={descriptionBn:d.get('descriptionBn'),description:d.get('description')};
    FIELDS.forEach(([k])=>row[k]=d.get(k));row.albums=row.albums.split(',').map(s=>s.trim()).filter(Boolean);
    task(async()=>{if(m)await db.save({...m,...row});
      else{const files=d.getAll('files');for(const [i,f] of files.entries()){setStatus(`Uploading ${i+1} of ${files.length}`);const r=await db.addPhoto(f,row,Date.now()+i);r?.done.then(refresh)}}
      form.reset();setEditId(null)})};
  const idea=async e=>{const form=e.target.form;setStatus('Looking at the photo…');
    try{const s=await suggest(await(await fetch(m.thumbUrl)).blob());form.elements.title.value=s.title;form.elements.description.value=s.description;form.elements.titleBn.value=s.titleBn;form.elements.descriptionBn.value=s.descriptionBn;setStatus('Suggestion filled in. Edit it, then Save.')}catch(x){setStatus('Could not suggest: '+x.message)}};
  const move=(i,d)=>{const a=all[i],b=all[i+d];if(b)task(()=>db.save({...a,order:b.order},{...b,order:a.order}))};
  const albums=[...new Set(all.flatMap(x=>x.albums??[]))];
  const rename=(old,next)=>task(()=>db.save(...all.filter(x=>x.albums?.includes(old)).map(x=>({...x,albums:[...new Set(x.albums.flatMap(a=>a===old?(next?[next]:[]):[a]))]}))));
  const backup=()=>task(async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await db.exportAll());a.download='memory-archive-backup.json';a.click()},'Backup downloaded');
  return <section className="page"><h2>{m?'Edit memory':'Add memories'}</h2><p role="status">{status}</p>
    <form key={editId??'new'} onSubmit={submit}>
      {!m&&<input name="files" type="file" accept="image/*" multiple required aria-label="Choose or drop photos"/>}
      {FIELDS.map(([k,label,type])=><label key={k}>{label}<input name={k} type={type??'text'} defaultValue={k==='albums'?m?.albums?.join(', '):m?.[k]}/></label>)}
      <label>Description (Bangla)<textarea name="descriptionBn" rows="4" defaultValue={m?.descriptionBn}/></label>
      <label>Description<textarea name="description" rows="6" defaultValue={m?.description}/></label>
      <button>Save</button>{m&&<button type="button" onClick={idea}>Suggest name and description</button>}{m&&<button type="button" onClick={()=>setEditId(null)}>Cancel</button>}</form>
    <h3>Photographs</h3>{all.map((x,i)=><div className="row" key={x.id}><img src={x.thumbUrl} alt=""/><span>{x.title}</span>
      <button onClick={()=>{setEditId(x.id);scrollTo(0,0)}}>Edit</button><button onClick={()=>move(i,-1)} aria-label="Move up">↑</button><button onClick={()=>move(i,1)} aria-label="Move down">↓</button>
      <button onClick={()=>confirm(`Delete "${x.title}" for good?`)&&task(()=>db.remove(x.id),'Deleted')}>Delete</button></div>)}
    <h3>Albums</h3>{albums.map(a=><div className="row" key={a}><span>{a}</span><button onClick={()=>{const n=prompt('New album name',a)?.trim();if(n)rename(a,n)}}>Rename</button>
      <button onClick={()=>confirm(`Remove album "${a}"? Photos are kept.`)&&rename(a)}>Delete</button></div>)}
    <h3>Website</h3><form onSubmit={e=>{e.preventDefault();saveSettings(Object.fromEntries(new FormData(e.target)))}} key={settings.title}>
      <label>Title<input name="title" defaultValue={settings.title} required/></label><label>Subtitle<input name="subtitle" defaultValue={settings.subtitle}/></label><button>Save title</button></form>
    <label>Add your own music<input type="file" accept="audio/*" onChange={e=>{const f=e.target.files[0];if(f)task(async()=>db.setMeta('tracks',[...await db.getMeta('tracks',[]),{name:f.name,blob:f}]),'Track added')}}/></label>
    <h3>Backup</h3><div className="ctl"><button onClick={backup}>Export backup</button></div>
    <label>Restore from backup<input type="file" accept=".json" onChange={e=>{const f=e.target.files[0];if(f)task(()=>db.importAll(f),'Restored')}}/></label>
  </section>;
}
