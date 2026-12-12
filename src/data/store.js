// The only file that touches storage. For Supabase, write the same functions in a new file.
export const ANIMS=['zoom','polaroid','film','dissolve','album','focus','slide','develop'];
const OLD=['Looking out at the sea','Between the cliffs','Still water, evening light','On the boat','Night at the table','The city after dark','A road in the sun','White panjabi, after rain'];
const DEMO=[
['Looking out at the sea','White polo','Leaning on the rail, watching the waves roll in. For a while there was nothing to do but look.'],
['Between the cliffs','Cream long sleeve','Bare feet on a bamboo raft, green water below and stone walls rising on both sides. The quiet felt enormous.'],
['White panjabi, after rain','White panjabi','Wet pavement, soft light, an archway behind me. Rolling up a sleeve and looking somewhere else.'],
['On the boat','White shirt and beige trousers','Sitting at the front of the boat with hills on every side and a sky full of clouds.'],
['Suit and city lights','Navy suit','Dressed up for the evening, the street glowing behind the bars and the table holding a second reflection.'],
['By the water at golden hour','White panjabi','Warm sun on an old painted table, the river behind, and a moment spent looking away.'],
['A road in the sun','Green half-zip','Blue sky, power lines and trees beside the road. Sunglasses on, face turned to the light.'],
['Rooftop night','Striped shirt','A small round table, a warm wall lamp and the city blinking far below.']];
const open=new Promise((res,rej)=>{const r=indexedDB.open('memory-archive',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('memories',{keyPath:'id'});r.result.createObjectStore('meta',{keyPath:'key'})};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function run(name,mode,fn){const db=await open;return new Promise((res,rej)=>{const t=db.transaction(name,mode),q=fn(t.objectStore(name));
  t.oncomplete=()=>res(q?.result);t.onerror=t.onabort=()=>rej(t.error)})}
const urls=new WeakMap(),cache=new Map();
function url(key,blob){const c=cache.get(key);if(c&&c.size===blob.size)return c.u;if(c)URL.revokeObjectURL(c.u);const u=URL.createObjectURL(blob);cache.set(key,{u,size:blob.size});return u}
export const getMeta=async(key,fallback)=>(await run('meta','readonly',s=>s.get(key)))?.value??fallback;
export const setMeta=(key,value)=>run('meta','readwrite',s=>{s.put({key,value})});
const BN=[
['সমুদ্রের দিকে চেয়ে','রেলিংয়ে ভর দিয়ে ঢেউ দেখা। কিছুক্ষণ শুধু তাকিয়ে থাকা ছাড়া আর কিছু করার ছিল না।'],
['পাহাড়ের ফাঁকে','বাঁশের ভেলায় খালি পায়ে, নিচে সবুজ জল আর দুপাশে পাথরের দেয়াল। চারদিক ছিল ভীষণ নীরব।'],
['বৃষ্টির পরে সাদা পাঞ্জাবি','ভেজা পথ, নরম আলো, পেছনে একটি তোরণ। হাতা গুটিয়ে অন্যদিকে তাকিয়ে থাকা।'],
['নৌকায়','নৌকার সামনে বসে, চারপাশে পাহাড় আর মেঘে ভরা আকাশ।'],
['স্যুট আর শহরের আলো','সন্ধ্যার জন্য সেজেগুজে, পেছনে আলোকিত রাস্তা আর টেবিলে প্রতিচ্ছবি।'],
['সোনালি আলোয় জলের ধারে','পুরোনো রঙিন টেবিলে উষ্ণ রোদ, পেছনে নদী, আর অন্যমনস্ক একটি মুহূর্ত।'],
['রোদেলা পথ','নীল আকাশ, বিদ্যুতের তার আর রাস্তার পাশে গাছ। চোখে রোদচশমা, মুখে আলো।'],
['ছাদের রাত','ছোট গোল টেবিল, দেয়ালের উষ্ণ বাতি আর দূরে ঝিকমিক শহর।']];
export async function list(){
  if(!await getMeta('seeded')){
    await run('memories','readwrite',s=>{DEMO.forEach(([title,outfit,description],i)=>s.put({outfit,description,id:'demo'+i,title,order:i,animation:ANIMS[i],albums:[[0,1,3,6].includes(i)?'Travel':'Random Days'],src:`media/${i+1}.jpg`,thumbSrc:`thumbs/${i+1}.jpg`}))});
    await setMeta('seeded',true);await setMeta('v2',true)}
  if(!await getMeta('v2')){ // fix mismatched sample titles without touching edited text
    const old=await run('memories','readonly',s=>s.getAll());
    await save(...old.filter(m=>/^demo\d$/.test(m.id)).map(m=>{const i=+m.id.slice(4),[title,outfit,description]=DEMO[i];
      return {...m,outfit:m.outfit??outfit,title:m.title===OLD[i]?title:m.title,description:m.description?.startsWith('Sample text')?description:m.description}}));
    await setMeta('v2',true)}
  if(!await getMeta('v3')){ // move Bangla text into its own fields
    const old=await run('memories','readonly',s=>s.getAll()),line=/\n[\u0980-\u09FF].*$/gm;
    await save(...old.map(m=>{const b=/^demo\d$/.test(m.id)?BN[+m.id.slice(4)]:null,own=m.description?.match(line)?.join('').trim();
      return {...m,description:m.description?.replace(line,''),titleBn:m.titleBn??b?.[0],descriptionBn:m.descriptionBn??b?.[1]??own}}));
    await setMeta('v3',true)}
  const all=await run('memories','readonly',s=>s.getAll());
  const early=all.filter(m=>m.order<0); // earlier uploads were placed first: move them to the end
  if(early.length){early.forEach(m=>m.order=-m.order);await save(...early)}
  return all.sort((a,b)=>a.order-b.order).map(m=>({...m,url:m.image?url(m.id,m.image):m.src,thumbUrl:m.thumb?url(m.id+'t',m.thumb):m.thumbSrc}));
}
export const save=(...items)=>run('memories','readwrite',s=>{items.forEach(({url,thumbUrl,...m})=>s.put(m))});
export const remove=id=>run('memories','readwrite',s=>{s.delete(id)});
async function resize(file,max){const b=await createImageBitmap(file),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');
  c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.88))}
// Outfit guess: compares clothing colours in the lower middle of each photo
async function signature(src){
  const img=new Image();img.src=src;await img.decode();
  const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(img,img.width*.32,img.height*.52,img.width*.36,img.height*.3,0,0,32,32);
  const d=x.getImageData(0,0,32,32).data,h=Array(64).fill(0);
  for(let i=0;i<d.length;i+=4)h[(d[i]>>6)*16+(d[i+1]>>6)*4+(d[i+2]>>6)]+=1/1024;
  return h;
}
import {suggest,quick} from './caption.js';
export async function addPhoto(file,fields,order){
  if((await run('memories','readonly',s=>s.getAll())).some(m=>m.original?.size===file.size&&m.original?.name===file.name))return null; // already added
  const image=await resize(file,2200),thumb=await resize(file,700),temp=URL.createObjectURL(thumb),sig=await signature(temp);URL.revokeObjectURL(temp);
  let best,score=.72;
  if(!fields.outfit)for(const m of await list()){const other=m.sig??await signature(m.thumbUrl),v=sig.reduce((n,p,i)=>n+Math.min(p,other[i]),0);if(v>score){best=m;score=v}}
  const outfit=fields.outfit||(best?best.outfit||`Outfit ${Date.now()%10000}`:'');
  if(best&&!best.outfit)await save({...best,outfit});
  // save first so the photo appears at once; name it from its surroundings afterwards
  const hold=await quick(thumb),keys=['title','description','titleBn','descriptionBn'];
  const id=crypto.randomUUID?.()??`${Date.now()}-${Math.random()}`,row={...fields,id,outfit,sig,views:0,order,image,thumb,original:file};
  keys.forEach(k=>row[k]=fields[k]||hold[k]);
  await save(row);
  navigator.storage?.persist?.();
  const done=suggest(thumb).then(async idea=>{
    const now=await run('memories','readonly',s=>s.get(id));if(!now)return false;
    keys.forEach(k=>{if(!fields[k]&&now[k]===hold[k])now[k]=idea[k]});await save(now);return !!idea.smart});
  return {id,done};
}
const BLOBS=['image','thumb','original'];
const toText=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
export async function exportAll(){
  const parts=['{"app":"memory-archive","memories":['];
  for(const [i,m] of (await run('memories','readonly',s=>s.getAll())).entries()){const o={...m};for(const k of BLOBS)if(o[k])o[k]=await toText(o[k]);parts.push((i?',':'')+JSON.stringify(o))}
  parts.push(`],"settings":${JSON.stringify(await getMeta('settings',{}))}}`);
  return new Blob(parts,{type:'application/json'});
}
export async function importAll(file){
  const data=JSON.parse(await file.text());
  if(data.app!=='memory-archive')throw new Error('This is not a Memory Archive backup.');
  for(const m of data.memories){for(const k of BLOBS)if(m[k])m[k]=await(await fetch(m[k])).blob();await save(m)}
  if(data.settings)await setMeta('settings',data.settings);
}
