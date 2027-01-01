// Rebuild the shared bird illustrations and the embedded browser artwork.
const fs = require('node:fs');
const path = require('node:path');
const birds = [
  {id:'goldfinch', name:'Goldfinch', body:'#ffc857', light:'#ffe49b', wing:'#ee9442', beak:'#fa795e', detail:'stripe'},
  {id:'bluejay', name:'Blue jay', body:'#65aaff', light:'#b7dcff', wing:'#3978cc', beak:'#f4a351', detail:'crest'},
  {id:'robin', name:'Robin', body:'#fa8066', light:'#ffd1a9', wing:'#b95348', beak:'#ffc857', detail:'breast'},
  {id:'owl', name:'Owl', body:'#ad91ed', light:'#e6d8ff', wing:'#7656ba', beak:'#ffc857', detail:'owl'},
  {id:'parakeet', name:'Parakeet', body:'#65d992', light:'#c8f5ac', wing:'#2fa870', beak:'#fa795e', detail:'parrot'},
  {id:'kingfisher', name:'Kingfisher', body:'#42c8cf', light:'#a8f0dd', wing:'#258da9', beak:'#f29b54', detail:'long'}
];
function art(b) {
  const crest = b.detail==='crest' ? '<path d="M32 20 Q27 8 16 5 Q34 5 43 18Z" fill="'+b.wing+'"/>' :
    b.detail==='owl' ? '<path d="M29 22 L24 8 39 19 48 9 52 23Z" fill="'+b.wing+'"/>' : '';
  const eye = b.detail==='owl'
    ? '<ellipse cx="55" cy="29" rx="11" ry="13" fill="#eee5ff"/><ellipse cx="56" cy="29" rx="6" ry="8" fill="#27354a"/><circle cx="58" cy="26" r="2" fill="white"/>'
    : '<ellipse cx="55" cy="27" rx="10" ry="11" fill="#fff9e9" stroke="#633e49" stroke-width="2"/><ellipse cx="58" cy="27" rx="4.5" ry="6" fill="#26354a"/><circle cx="59" cy="24" r="1.8" fill="white"/>';
  const beak = b.detail==='long' ? '<path d="M64 32 L86 37 64 40Z" fill="'+b.beak+'" stroke="#633e49" stroke-width="2.5" stroke-linejoin="round"/>' :
    b.detail==='parrot' ? '<path d="M64 30 Q78 29 76 40 Q71 46 66 39Z" fill="'+b.beak+'" stroke="#633e49" stroke-width="2.5"/>' :
    '<path d="M64 32 L79 36 65 41Z" fill="'+b.beak+'" stroke="#633e49" stroke-width="2.5" stroke-linejoin="round"/>';
  const breast=b.detail==='breast'||b.detail==='long' ? '<path d="M40 37 Q54 32 63 39 Q59 54 42 55Z" fill="'+b.light+'"/>' : '';
  const stripe=b.detail==='stripe'||b.detail==='crest' ? '<path d="M20 39 L34 43 M22 44 L34 47" stroke="'+b.light+'" stroke-width="2.4" stroke-linecap="round"/>' : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 72" width="88" height="72">'+
    '<path d="M23 36 L5 29 11 39 4 45 26 46Z" fill="'+b.wing+'" stroke="#633e49" stroke-width="2.5" stroke-linejoin="round"/>'+
    crest+'<ellipse cx="40" cy="36" rx="27" ry="23" fill="'+b.body+'" stroke="#633e49" stroke-width="3"/>'+
    '<ellipse cx="36" cy="23" rx="12" ry="5" fill="'+b.light+'"/>'+breast+
    '<path d="M18 38 Q26 30 41 37 Q47 43 39 49 Q25 53 18 43Z" fill="'+b.wing+'" stroke="#633e49" stroke-width="2"/>'+
    stripe+eye+beak+'</svg>';
}
const catalog = [...birds.map(b=>({id:b.id,name:b.name,color:b.body,svg:art(b)})),...require('./character_art')];
const artMap = Object.fromEntries(catalog.map(b=>[b.id,b.svg]));
const dir = path.join(__dirname,'avatars');
fs.mkdirSync(dir,{recursive:true});
for(const [id,svg] of Object.entries(artMap)) fs.writeFileSync(path.join(dir,id+'.svg'),svg);
const htmlPath=path.join(__dirname,'preview.html');
let html=fs.readFileSync(htmlPath,'utf8');
const embedded='/* AVATAR_ART_START */\nconst avatarCatalog = '+JSON.stringify(catalog)+';\n/* AVATAR_ART_END */';
const marker=/\/\* AVATAR_ART_START \*\/[\s\S]*?\/\* AVATAR_ART_END \*\//;
if(marker.test(html)) html=html.replace(marker,()=>embedded);
else html=html.replace('(()=>{\n','(()=>{\n'+embedded+'\n');
fs.writeFileSync(htmlPath,html);
console.log('Avatar artwork generated.');
