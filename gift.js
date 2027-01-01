import {themes,normaliseDesign,setLetterPalette,clearLetterPalette,ensureLetterStyles} from './letter-design.js';
export {themes};
ensureLetterStyles();
const labels={letter:'Little Letters',surprise:'Surprise Box',countdown:'Countdown',memory:'Memory Book'};
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;}
function action(text,fn,cls='btn'){const node=el('button',text,cls);node.type='button';node.addEventListener('click',fn);return node;}
function messagePaper(data){
 const paper=el('article',undefined,'paper');
 paper.append(el('h2','Dear '+(data.recipient||'someone special')+','),el('p',data.message||'Your message goes here.'),el('p','From,\n'+(data.sender||'you'),'signature'));
 return paper;
}
const icons={none:'',hearts:'♡',flowers:'✿',stars:'✦',ribbons:'୨୧',confetti:'✧'};
const seals={classic:'♡',ribbon:'୨୧',floral:'✿',stamp:'✦'};
function reducedMotion(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
function letterPaper(data,design,animate){
 const paper=el('article',undefined,'letter-paper'+(animate?' revealing':''));
 paper.dataset.font=design.font;paper.dataset.decoration=design.decoration;paper.tabIndex=-1;
 if(design.decoration!=='none'){
  const a=el('span',icons[design.decoration],'letter-paper-deco top'),b=el('span',icons[design.decoration],'letter-paper-deco bottom');a.setAttribute('aria-hidden','true');b.setAttribute('aria-hidden','true');paper.append(a,b);
 }
 const content=el('div',undefined,'letter-paper-content');
 content.append(el('h3','Dear '+(data.recipient||'someone special')+',','letter-paper-greeting'),el('p',data.message||'Your message goes here.','letter-paper-message'),el('p','From,\n'+(data.sender||'you'),'letter-paper-signature'));paper.append(content);
 return paper;
}
function envelopeStage(design){
 const stage=el('div',undefined,'letter-stage');stage.setAttribute('aria-hidden','true');
 const envelope=el('div',undefined,'letter-envelope');envelope.dataset.envelope=design.envelope;
 const paper=el('div',undefined,'l-envelope-paper');paper.append(el('span','♡'),el('i'),el('i'));
 envelope.append(el('div',undefined,'l-envelope-back'),paper,el('div',undefined,'l-envelope-fold'),el('div',undefined,'l-envelope-bottom'),el('div',undefined,'l-envelope-flap'),el('span',seals[design.envelope],'l-envelope-seal'));stage.append(envelope);return stage;
}
function celebration(root,effect){
 if(effect==='none'||reducedMotion())return;
 const layer=el('div',undefined,'letter-effects '+effect);layer.setAttribute('aria-hidden','true');
 const colors=effect==='hearts'?['#ff8ea6','#f9bdca','#e8acd9','#ffcad9']:effect==='petals'?['#f6a6ca','#ffdded','#f5bcd7','#dd9fee']:['#ffd58b','#b8e0d2','#cbb6ff','#f5a9c8','#fff3c2'];
 const glyph=effect==='hearts'?'♥':effect==='petals'?'✿':effect==='sparkles'?'✦':'';
 for(let i=0;i<24;i++){
  const part=el('i',glyph,'letter-particle');const random=Math.random;part.style.setProperty('--x',(7+random()*86)+'%');part.style.setProperty('--y',effect==='confetti'?(random()*30)+'%':(38+random()*55)+'%');part.style.setProperty('--sz',(13+random()*15)+'px');part.style.setProperty('--particle',colors[i%colors.length]);part.style.setProperty('--dur',(1.4+random()*.8)+'s');part.style.setProperty('--delay',(random()*.45)+'s');part.style.setProperty('--drift',(-75+random()*150)+'px');part.style.setProperty('--rot',(-110+random()*240)+'deg');layer.append(part);
 }
 root.append(layer);root._effectTimer=setTimeout(()=>layer.remove(),3000);
}
function renderLetter(root,data,options){
 const design=normaliseDesign(data.design);root.classList.add('letter-experience');setLetterPalette(root,data.theme,design);
 const heading=el('h2',data.title||'Little Letters','letter-heading'),recipient=el('p','For '+(data.recipient||'someone special'),'letter-for');
 root.append(heading,recipient);
 const brand=el('p','made with pixelle.','letter-brand');
 function showPaper(animate=false,notify=false){
  root.replaceChildren(heading,recipient);
  const article=letterPaper(data,design,animate);
  const close=action('Close letter',()=>{
    options.onLetterStateChange?.(false);
    renderGift(root,data,{...options,initiallyOpen:false});
    root.querySelector('.letter-action')?.focus();
  },'letter-action letter-close');
  root.append(article,close,brand);
  if(animate)celebration(root,design.effect);
  if(notify){options.onLetterStateChange?.(true);article.focus({preventScroll:true});}
 }
 if(options.initiallyOpen){showPaper();return;}
 const stage=envelopeStage(design);
 const open=action('Open your letter ♡',()=>{
  if(open.disabled)return;
  open.disabled=true;
  if(reducedMotion()){showPaper(false,true);return;}
  stage.classList.add('opening');
  open.textContent='Opening…';
  root._letterTimer=setTimeout(()=>{if(root.contains(stage))showPaper(true,true);},990);
 },'letter-action');
 root.append(stage,open,brand);
}
export function renderGift(root,data,options={}){
 if(root._clock)clearInterval(root._clock);
 if(root._letterTimer)clearTimeout(root._letterTimer);
 if(root._effectTimer)clearTimeout(root._effectTimer);
 root._clock=root._letterTimer=root._effectTimer=null;
 root.replaceChildren();clearLetterPalette(root);
 const type=Object.hasOwn(labels,data.type)?data.type:'letter';
 const theme=themes.includes(data.theme)?data.theme:'aurora';
 root.className='gift-preview '+theme;
 if(type==='letter'){renderLetter(root,data,options);return;}
 // All existing non-letter experiences are kept unchanged.
 const title=el('h2',data.title||labels[type]);root.append(title);
 root.append(el('p','For '+(data.recipient||'someone special'),'small'));
 if(type==='surprise'){
   root.append(el('p',data.message||'A little surprise for you.'));
   const items=Array.isArray(data.items)?data.items:[];
   items.forEach((item,i)=>{
     const button=el('button','✧ Open surprise '+(i+1),'gift-item');button.type='button';button.setAttribute('aria-expanded','false');
     let revealed=false;
     button.addEventListener('click',()=>{revealed=!revealed;button.textContent=revealed?item:'✧ Open surprise '+(i+1);button.setAttribute('aria-expanded',String(revealed));});
     root.append(button);
   });
   if(!items.length)root.append(el('p','Add a surprise note to preview it.','small'));
   root.append(el('p','From '+(data.sender||'you'),'small'));
 }else if(type==='memory'){
   root.append(messagePaper(data));
   (Array.isArray(data.items)?data.items:[]).forEach((item,i)=>{
     const article=el('article',undefined,'paper');article.append(el('h2','Memory '+(i+1)),el('p',item));root.append(article);
   });
 }else if(type==='countdown'){
   root.append(el('p',data.message||'Something wonderful is coming.'));
   const clock=el('div',undefined,'countdown-clock');
   const units=['Days','Hours','Minutes','Seconds'].map(x=>{
     const box=el('div',undefined,'count-unit');const strong=el('strong','00');box.append(strong,el('span',x));clock.append(box);return strong;
   });
   root.append(clock);
   const target=Date.parse(data.targetAt||'');
   const timeText=el('p',Number.isFinite(target)?new Date(target).toLocaleString():'Choose a target date.','small');root.append(timeText);
   const update=()=>{
     const diff=Number.isFinite(target)?Math.max(0,Math.ceil((target-Date.now())/1000)):0;
     const values=[Math.floor(diff/86400),Math.floor(diff%86400/3600),Math.floor(diff%3600/60),diff%60];
     units.forEach((u,i)=>{u.textContent=String(values[i]).padStart(2,'0');});
     if(Number.isFinite(target)&&diff===0)timeText.textContent='The day has arrived! ♡';
   };update();if(Number.isFinite(target))root._clock=setInterval(update,1000);
   root.append(el('p','From '+(data.sender||'you'),'small'));
 }
 root.append(el('p','made with pixelle.','small'));
}
