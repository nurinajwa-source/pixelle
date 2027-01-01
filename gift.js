export const themes=['aurora','blush','vintage','midnight'];
const labels={letter:'Little Letters',surprise:'Surprise Box',countdown:'Countdown',memory:'Memory Book'};
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;}
function action(text,fn){const node=el('button',text,'btn');node.type='button';node.addEventListener('click',fn);return node;}
function messagePaper(data){
  const paper=el('article',undefined,'paper');
  paper.append(el('h2','Dear '+(data.recipient||'someone special')+','),el('p',data.message||'Your message goes here.'),el('p','From,\n'+(data.sender||'you'),'signature'));
  return paper;
}
export function renderGift(root,data,{interactive=true}={}){
  if(root._clock)clearInterval(root._clock);
  root.replaceChildren();root.className='gift-preview '+(themes.includes(data.theme)?data.theme:'aurora');
  const type=labels[data.type]?data.type:'letter';
  const title=el('h2',data.title||labels[type]);root.append(title);
  root.append(el('p','For '+(data.recipient||'someone special'),'small'));
  if(type==='letter'){
    const envelope=el('div',undefined,'envelope');envelope.setAttribute('aria-hidden','true');envelope.append(el('span','♡','seal'));
    const open=action('Open your letter ♡',()=>{
      envelope.remove();open.remove();root.append(messagePaper(data),action('Close letter',()=>renderGift(root,data,{interactive})));
    });
    root.append(envelope,open);
  }else if(type==='surprise'){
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
      let diff=Number.isFinite(target)?Math.max(0,Math.ceil((target-Date.now())/1000)):0;
      const values=[Math.floor(diff/86400),Math.floor(diff%86400/3600),Math.floor(diff%3600/60),diff%60];
      units.forEach((u,i)=>{u.textContent=String(values[i]).padStart(2,'0');});
      if(Number.isFinite(target)&&diff===0)timeText.textContent='The day has arrived! ♡';
    };update();if(Number.isFinite(target))root._clock=setInterval(update,1000);
    root.append(el('p','From '+(data.sender||'you'),'small'));
  }
  root.append(el('p','made with pixelle.','small'));
}
