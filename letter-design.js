// Shared, whitelisted appearance values. Old records without a design use defaults.
export const THEME_NAMES=Object.freeze({
  aurora:'Aurora Night',blush:'Blush',vintage:'Vintage',midnight:'Midnight',
  rose:'Rose Garden',sky:'Blue Sky',garden:'Botanical',celebrate:'Birthday Confetti',
  lavender:'Lavender Dream',peach:'Peach Glow'
});
export const themes=Object.keys(THEME_NAMES);
const palettes={
  aurora:{bg:'radial-gradient(ellipse at 12% 12%,#57406f,#292b42 54%,#284c45)',copy:'#fff9ff',paper:'#faf4ed',ink:'#433148',env:'#d9c4e9',flap:'#b79acb',fold:'#ede0f3',seal:'#86589e',accent:'#c595ed'},
  blush:{bg:'linear-gradient(145deg,#f8dce8,#e8c6dd)',copy:'#543344',paper:'#fff7fa',ink:'#713e56',env:'#efc5d7',flap:'#d79fb8',fold:'#f8dfeb',seal:'#ad5d84',accent:'#a25273'},
  vintage:{bg:'linear-gradient(145deg,#f0dfbe,#dbc3a0)',copy:'#554232',paper:'#fffae7',ink:'#604734',env:'#dcc09b',flap:'#bd9772',fold:'#f0ddbd',seal:'#9b593e',accent:'#825739'},
  midnight:{bg:'linear-gradient(145deg,#16192d,#303e65)',copy:'#f5f4ff',paper:'#eef2ff',ink:'#293453',env:'#a6b8de',flap:'#8198c7',fold:'#d6e1f4',seal:'#4a6199',accent:'#aac4ff'},
  rose:{bg:'linear-gradient(155deg,#ffdde2,#f0b9cb)',copy:'#64233f',paper:'#fff6f1',ink:'#742b48',env:'#f1aabb',flap:'#d6829e',fold:'#ffd5dc',seal:'#a9436a',accent:'#b72e62'},
  sky:{bg:'linear-gradient(145deg,#dcf1ff,#c5d5f5)',copy:'#314564',paper:'#f7fbff',ink:'#2e4261',env:'#bfd9ee',flap:'#94b5d8',fold:'#e3f0ff',seal:'#587eac',accent:'#4973aa'},
  garden:{bg:'linear-gradient(140deg,#e1eed2,#bfdcc5)',copy:'#30523d',paper:'#fffcf0',ink:'#3b5844',env:'#c4dcbf',flap:'#97bca5',fold:'#e2efcf',seal:'#64866d',accent:'#527a60'},
  celebrate:{bg:'linear-gradient(135deg,#fff0bc,#f2c3d9 55%,#c7d8fb)',copy:'#614758',paper:'#fffaf0',ink:'#614758',env:'#f4d39f',flap:'#edb4a3',fold:'#ffe9ca',seal:'#b66d98',accent:'#b85c82'},
  lavender:{bg:'linear-gradient(145deg,#f1defb,#d7caf4)',copy:'#4e3a71',paper:'#fff8ff',ink:'#564171',env:'#d9c2ed',flap:'#b5a1dd',fold:'#edddf7',seal:'#8968b7',accent:'#8054aa'},
  peach:{bg:'linear-gradient(145deg,#ffe6ce,#f0c8bd)',copy:'#673f3a',paper:'#fff7ee',ink:'#6a463e',env:'#efc0a9',flap:'#db9b86',fold:'#ffe0c9',seal:'#bd725e',accent:'#ae614b'}
};
export const FONT_CHOICES={serif:'Classic serif',handwritten:'Handwritten',script:'Elegant cursive',modern:'Clean & modern',typewriter:'Typewriter'};
export const ENVELOPE_CHOICES={classic:'Classic wax seal',ribbon:'Ribbon',floral:'Pressed flower',stamp:'Postage stamp'};
export const DECORATION_CHOICES={none:'No decorations',hearts:'Little hearts',flowers:'Wildflowers',stars:'Stars',ribbons:'Bows',confetti:'Celebration'};
export const EFFECT_CHOICES={none:'No celebration',hearts:'Floating hearts',petals:'Flower petals',sparkles:'Sparkles',confetti:'Confetti'};
const defaults=Object.freeze({template:'custom',font:'serif',envelope:'classic',decoration:'none',effect:'hearts',background:'',paper:''});
export const LETTER_TEMPLATES=[
 {id:'classic',name:'Aurora',occasion:'Everyday',theme:'aurora',font:'serif',envelope:'classic',decoration:'stars',effect:'sparkles'},
 {id:'love',name:'Sweetheart',occasion:'Love',theme:'rose',font:'script',envelope:'ribbon',decoration:'hearts',effect:'hearts'},
 {id:'birthday',name:'Birthday Wish',occasion:'Birthday',theme:'celebrate',font:'modern',envelope:'ribbon',decoration:'confetti',effect:'confetti'},
 {id:'anniversary',name:'Forever Note',occasion:'Anniversary',theme:'vintage',font:'handwritten',envelope:'classic',decoration:'ribbons',effect:'hearts'},
 {id:'friendship',name:'Bloom Together',occasion:'Friendship',theme:'garden',font:'handwritten',envelope:'floral',decoration:'flowers',effect:'petals'},
 {id:'gratitude',name:'Little Thanks',occasion:'Appreciation',theme:'sky',font:'serif',envelope:'stamp',decoration:'stars',effect:'sparkles'},
 {id:'dream',name:'Lavender Dream',occasion:'Just because',theme:'lavender',font:'script',envelope:'floral',decoration:'flowers',effect:'petals'},
 {id:'peach',name:'Sunshine Note',occasion:'Encouragement',theme:'peach',font:'modern',envelope:'stamp',decoration:'hearts',effect:'sparkles'}
];
const templateIds=new Set(['custom',...LETTER_TEMPLATES.map(t=>t.id)]);
const has=(obj,key)=>typeof key==='string'&&Object.prototype.hasOwnProperty.call(obj,key);
function choice(obj,v,fallback){return has(obj,v)?v:fallback;}
function safeColor(v){return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():'';}
export function normaliseDesign(value){
  const d=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  return {template:templateIds.has(d.template)?d.template:'custom',font:choice(FONT_CHOICES,d.font,defaults.font),envelope:choice(ENVELOPE_CHOICES,d.envelope,defaults.envelope),decoration:choice(DECORATION_CHOICES,d.decoration,defaults.decoration),effect:choice(EFFECT_CHOICES,d.effect,defaults.effect),background:safeColor(d.background),paper:safeColor(d.paper)};
}
function textOnColor(hex){
  const channel=i=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
  const l=.2126*channel(1)+.7152*channel(3)+.0722*channel(5);
  return l>.179?'#111111':'#ffffff';
}
export function appearance(theme,value){
 const p=palettes[choice(palettes,theme,'aurora')];const design=normaliseDesign(value);
 return {...p,bg:design.background||p.bg,copy:design.background?textOnColor(design.background):p.copy,paper:design.paper||p.paper,ink:design.paper?textOnColor(design.paper):p.ink,sealText:textOnColor(p.seal),design};
}
export function setLetterPalette(node,theme,design){
 const p=appearance(theme,design);
 for(const k of ['bg','copy','paper','ink','env','flap','fold','seal','accent','sealText'])node.style.setProperty('--letter-'+k,p[k]);
 return p.design;
}
export function clearLetterPalette(node){
 for(const k of ['bg','copy','paper','ink','env','flap','fold','seal','accent','sealText'])node.style.removeProperty('--letter-'+k);
}
export function ensureLetterStyles(){
 if(typeof document==='undefined'||document.querySelector('link[data-pixelle-letters]'))return;
 const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./letter.css',import.meta.url).href;link.dataset.pixelleLetters='true';document.head.append(link);
}
