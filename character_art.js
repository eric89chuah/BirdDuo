// Original, small cartoon illustrations for the character picker.
const wrap = body => '<svg xmlns="http://www.w3.org/2000/svg" width="88" height="72" viewBox="0 0 88 72" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const dark='#303047';
function humanoid(kind) {
  const naruto=kind==='naruto', luffy=kind==='luffy', goku=kind==='goku';
  const hair=naruto?'#f8c83f':luffy?'#242434':'#202638';
  const shirt=naruto?'#ed8435':luffy?'#d84d42':'#f39132';
  const skin=luffy?'#e7a96f':'#f3bd88';
  const back=naruto?'<path d="M29 40 L13 43 5 53 25 49 34 55Z" fill="#354565" stroke="'+dark+'" stroke-width="2"/>':
    '<path d="M27 43 Q14 44 10 55 L28 51 37 55Z" fill="'+shirt+'" stroke="'+dark+'" stroke-width="2.5"/>';
  const body='<path d="M30 42 Q44 37 57 44 L66 61 Q52 67 24 62Z" fill="'+shirt+'" stroke="'+dark+'" stroke-width="3"/>'+
    '<path d="M39 42 L46 56 54 43" fill="'+(luffy?skin:'#354b73')+'" stroke="'+dark+'" stroke-width="2"/>'+
    '<path d="M28 51 Q17 53 17 60 Q25 65 38 57Z" fill="'+(luffy?skin:shirt)+'" stroke="'+dark+'" stroke-width="2.5"/>';
  const face='<path d="M30 20 Q38 10 53 16 Q67 20 66 32 L71 36 65 39 Q63 48 52 49 Q39 49 32 38Z" fill="'+skin+'" stroke="'+dark+'" stroke-width="2.5"/>'+
    '<ellipse cx="33" cy="34" rx="5" ry="6" fill="'+skin+'" stroke="'+dark+'" stroke-width="2"/>'+
    '<path d="M53 27 Q58 24 62 28" fill="none" stroke="'+dark+'" stroke-width="2.5"/>'+
    '<ellipse cx="59" cy="31" rx="2.8" ry="4.5" fill="'+dark+'"/><circle cx="60" cy="29" r="1" fill="white"/>'+
    '<path d="M56 41 Q61 43 65 40" fill="none" stroke="#9a5847" stroke-width="1.8"/>';
  let top='';
  if(naruto) top='<path d="M29 29 L22 23 28 21 21 13 34 16 33 5 42 13 48 4 52 13 63 8 62 17 69 16 65 25 49 20Z" fill="'+hair+'" stroke="'+dark+'" stroke-width="2.5"/>'+
    '<path d="M28 23 Q45 15 65 20 L65 26 Q45 21 29 30Z" fill="#354565" stroke="'+dark+'" stroke-width="2"/>'+
    '<rect x="43" y="17" width="15" height="8" rx="2" fill="#cbd5dc" stroke="'+dark+'" stroke-width="1.5"/>'+
    '<path d="M49 22 Q52 17 55 21 Q54 24 51 23" fill="none" stroke="#526074" stroke-width="1.2"/>'+
    '<path d="M49 34 L54 35 M48 37 L53 38 M47 40 L52 41" stroke="#9d5d4c" stroke-width="1.5"/>';
  if(luffy) top='<path d="M28 26 L31 36 36 29 39 34 44 22 59 24 65 19Z" fill="'+hair+'"/>'+
    '<path d="M27 20 Q29 4 46 5 Q60 5 64 20Z" fill="#f2c45b" stroke="'+dark+'" stroke-width="2.5"/>'+
    '<path d="M29 15 Q45 10 62 16 L64 21 28 23Z" fill="#bd4d40"/>'+
    '<path d="M19 23 Q42 15 72 20 L75 24 Q47 22 23 29Z" fill="#f6d47a" stroke="'+dark+'" stroke-width="2.5"/>'+
    '<path d="M54 36 L60 37 M56 34 L57 39" stroke="#9b5a49" stroke-width="1.5"/>';
  if(goku) top='<path d="M29 31 L22 23 15 15 30 19 25 6 39 15 43 2 50 15 64 5 61 18 72 14 65 24 50 20 38 26 35 32Z" fill="'+hair+'" stroke="'+dark+'" stroke-width="2.5"/>'+
    '<path d="M33 17 L40 22 M46 10 L48 18 M59 15 L55 19" stroke="#50536c" stroke-width="1.6"/>';
  return wrap(back+body+face+top);
}
const toothless=wrap(
  '<path d="M26 42 Q11 41 5 33 Q4 45 17 51 L34 51Z" fill="#353c50" stroke="#22273a" stroke-width="2.5"/>'+
  '<path d="M29 39 Q13 19 6 9 Q25 12 40 27 L52 20 48 39Z" fill="#46516a" stroke="#22273a" stroke-width="2.5"/>'+
  '<path d="M15 17 L32 35 24 30Z" fill="#637087"/>'+
  '<ellipse cx="40" cy="43" rx="24" ry="17" fill="#373e51" stroke="#22273a" stroke-width="3"/>'+
  '<path d="M31 39 Q17 29 15 21 Q31 25 42 38 L32 46Z" fill="#515b70" stroke="#22273a" stroke-width="2"/>'+
  '<path d="M45 22 L40 9 50 17 55 8 60 18 67 12 66 25 Q75 30 72 38 Q67 45 53 45 Q42 42 40 32Z" fill="#343b4e" stroke="#22273a" stroke-width="2.5"/>'+
  '<ellipse cx="58" cy="29" rx="8" ry="9" fill="#8cdc6a"/><ellipse cx="60" cy="29" rx="3" ry="7" fill="#202839"/><circle cx="62" cy="25" r="2" fill="#eaffcc"/>'+
  '<path d="M64 40 Q69 41 72 36" fill="none" stroke="#191f30" stroke-width="2"/>'+
  '<path d="M28 53 Q35 56 39 52" fill="none" stroke="#657087" stroke-width="2"/>');
const charizard=wrap(
  '<path d="M29 43 Q13 50 10 35" fill="none" stroke="#703e45" stroke-width="9"/>'+
  '<path d="M29 43 Q13 50 10 35" fill="none" stroke="#ef873b" stroke-width="5"/>'+
  '<path d="M10 39 Q1 32 8 21 L11 27 16 20 Q19 32 12 39Z" fill="#f66a3e" stroke="#8b4442" stroke-width="2"/>'+
  '<path d="M10 36 Q7 31 12 27 Q15 33 10 36Z" fill="#ffdf66"/>'+
  '<path d="M29 37 Q17 20 20 7 L35 16 45 10 43 32Z" fill="#ed8135" stroke="#713e43" stroke-width="2.5"/>'+
  '<path d="M25 15 L35 22 41 17 38 31Z" fill="#348eaa"/>'+
  '<ellipse cx="40" cy="45" rx="21" ry="16" fill="#ee883b" stroke="#713e43" stroke-width="2.5"/>'+
  '<path d="M41 40 Q51 35 56 28 L62 34 Q58 52 43 57Z" fill="#ffd38a"/>'+
  '<path d="M48 30 L49 15 55 20 63 12 62 23 Q73 24 75 32 L81 35 75 41 62 42 51 39Z" fill="#ed8435" stroke="#713e43" stroke-width="2.5"/>'+
  '<path d="M57 26 Q63 23 68 27" fill="none" stroke="#713e43" stroke-width="2"/>'+
  '<ellipse cx="65" cy="30" rx="3" ry="4" fill="#f5f0dd"/><ellipse cx="66" cy="30" rx="1.6" ry="3" fill="#306d80"/>'+
  '<path d="M68 38 L76 37 M28 46 Q35 38 42 44 L35 50Z" fill="#e17b36" stroke="#713e43" stroke-width="2"/>');
const pikachu=wrap(
  '<path d="M22 39 L9 33 14 27 5 20 16 17 25 29 19 35 29 39Z" fill="#f4c445" stroke="#754746" stroke-width="2.5"/>'+
  '<path d="M31 25 Q23 12 25 3 Q35 8 41 23Z M51 22 Q55 8 63 3 Q67 14 59 27Z" fill="#f8cf4b" stroke="#754746" stroke-width="2.5"/>'+
  '<path d="M25 3 Q31 5 35 12 L27 15Z M63 3 Q66 10 62 16 L56 12Z" fill="#353345"/>'+
  '<ellipse cx="39" cy="48" rx="20" ry="14" fill="#f6c948" stroke="#754746" stroke-width="2.5"/>'+
  '<path d="M27 28 Q36 17 53 21 Q68 23 71 36 Q72 46 59 50 L37 48 Q25 43 27 28Z" fill="#ffda53" stroke="#754746" stroke-width="2.5"/>'+
  '<ellipse cx="57" cy="31" rx="4.5" ry="6" fill="#303047"/><circle cx="58" cy="29" r="1.6" fill="white"/>'+
  '<circle cx="55" cy="41" r="5" fill="#f16c49"/><path d="M63 40 Q67 42 70 39" fill="none" stroke="#754746" stroke-width="1.8"/>');
module.exports=[
  {id:'toothless',name:'Toothless',color:'#46516a',svg:toothless},
  {id:'charizard',name:'Charizard',color:'#ed8435',svg:charizard},
  {id:'naruto',name:'Naruto',color:'#ed8435',svg:humanoid('naruto')},
  {id:'luffy',name:'Luffy',color:'#d84d42',svg:humanoid('luffy')},
  {id:'goku',name:'Goku',color:'#f39132',svg:humanoid('goku')},
  {id:'pikachu',name:'Pikachu',color:'#ffda53',svg:pikachu}
];
