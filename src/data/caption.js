// Looks at the surroundings with a free in-browser model (CLIP). The photo never leaves the device.
// [what the model looks for, English title, English description, Bangla title, Bangla description]
const SCENES=[
['the sea or a beach','By the sea','Waves, open sky and salt in the air. A good place to stand still.','সমুদ্রের ধারে','ঢেউ, খোলা আকাশ আর নোনা হাওয়া। একটু থেমে থাকার মতো জায়গা।'],
['a river or a lake','Beside the water','Calm water nearby and a slow, unhurried moment.','জলের পাশে','পাশে শান্ত জল, আর ধীর একটি মুহূর্ত।'],
['a ride on a boat','On the water','Drifting along, with the view changing slowly all around.','নৌকার দিনে','ভেসে চলা, চারপাশের দৃশ্য ধীরে বদলায়।'],
['hills or mountains','Among the hills','Green slopes and wide sky, far from the usual noise.','পাহাড়ের কোলে','সবুজ ঢাল আর বিশাল আকাশ, চেনা কোলাহল থেকে দূরে।'],
['a forest or many trees','Under the trees','Leaves all around and the quiet that comes with them.','গাছের ছায়ায়','চারদিকে পাতা আর তাদের নীরবতা।'],
['city lights at night','City after dark','The evening lit up, and the city still awake.','রাতের শহর','আলোয় ভরা সন্ধ্যা, শহর তখনও জেগে।'],
['a restaurant or cafe table','Across the table','A seat, a table and time to sit for a while.','টেবিলের ধারে','একটি চেয়ার, একটি টেবিল আর কিছুটা অবসর।'],
['a road or street outdoors','On the road','Out on the road, somewhere between one place and the next.','পথের ধারে','পথে বেরিয়ে, এক জায়গা থেকে আরেক জায়গার মাঝে।'],
['the inside of a room','Indoors','A still moment inside, worth remembering.','ঘরের ভেতরে','ভেতরের একটি শান্ত মুহূর্ত, মনে রাখার মতো।'],
['a building or a campus','Around the campus','Walls, windows and a day that happened here.','ভবনের সামনে','দেয়াল, জানালা আর এখানে কাটানো একটি দিন।'],
['a group of friends together','Together','Good company, caught in one frame.','একসাথে','প্রিয় সঙ্গ, এক ফ্রেমে ধরা।'],
['a wedding or festival celebration','A day of celebration','Colour, occasion and something to celebrate.','উৎসবের দিন','রঙ, আয়োজন আর আনন্দের উপলক্ষ।'],
['food on a plate','Something delicious','A plate worth a photograph before the first bite.','মজার খাবার','প্রথম কামড়ের আগে তুলে রাখা একটি ছবি।']];
const pick=s=>({title:s[1],description:s[2],titleBn:s[3],descriptionBn:s[4]});
// instant placeholder from light and colour
export async function quick(blob){
  const b=await createImageBitmap(blob),c=document.createElement('canvas');c.width=c.height=24;
  const x=c.getContext('2d');x.drawImage(b,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let light=0;
  for(let i=0;i<d.length;i+=4)light+=(d[i]+d[i+1]+d[i+2])/1728;
  return pick(light<75?['','An evening to keep','A moment after the light went soft.','মনে রাখা এক সন্ধ্যা','আলো নরম হয়ে আসার পরের একটি মুহূর্ত।']
    :['','A day to keep','A small moment worth remembering.','মনে রাখা একটি দিন','মনে রাখার মতো ছোট্ট একটি মুহূর্ত।']);
}
let model;
async function load(){
  const {pipeline,env}=await import(/* @vite-ignore */'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
  env.allowLocalModels=false;
  return pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32');
}
export async function suggest(blob){
  const url=URL.createObjectURL(blob);
  try{
    model??=load();
    const run=model.then(m=>m(url,SCENES.map(s=>s[0]),{hypothesis_template:'a photo of {}'}));
    const out=await Promise.race([run,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),180000))]);
    return {...pick(SCENES.find(s=>s[0]===out[0].label)),smart:true};
  }catch(e){console.warn('Surroundings model unavailable',e);model=undefined;return quick(blob)}
  finally{URL.revokeObjectURL(url)}
}
