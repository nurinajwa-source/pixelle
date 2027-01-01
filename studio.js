import { watchAuth } from './auth.js';
import { types, labels, saveCreation, getCreation, shareURL, copyText } from './creations.js';
import { renderGift, themes } from './gift.js';
import { mountLetterStudio } from './letter-studio.js';
const $=id=>document.getElementById(id);
const form=$('studio-form'), entries=$('entries'), status=$('studio-status'), preview=$('preview');
const params=new URLSearchParams(location.search);
const routes={letter:'letters.html',surprise:'surprise.html',countdown:'countdown.html',memory:'memory.html'};
const initialType=document.body.dataset.studioType;
let type=types.includes(params.get('type'))?params.get('type'):types.includes(initialType)?initialType:'letter';
const routeFor=t=>initialType?'./'+(routes[t]||routes.letter):'./letters.html?type='+encodeURIComponent(t);
let id=params.get('id');let currentUser=null,ready=false,busy=false,loaded=false,loadError=false;
const letterStudio=mountLetterStudio(form,preview,refresh);
const descriptions={letter:'Write something meaningful and send it to someone special.',surprise:'Create a gift with little messages to reveal one at a time.',countdown:'Count down to an upcoming birthday, anniversary or special day.',memory:'Write a collection of favourite memories and keep them together.'};

function setStatus(t,ok=false){status.textContent=t;status.classList.toggle('ok',ok);}
function updateType(){
  letterStudio.setType(type);
  $('studio-heading').textContent=(id?'Edit ':'')+labels[type];$('studio-description').textContent=descriptions[type];document.title=labels[type]+' | Pixelle';
  document.querySelectorAll('[data-type]').forEach(a=>{a.classList.toggle('active',a.dataset.type===type);if(id)a.hidden=a.dataset.type!==type;});
  $('date-field').hidden=type!=='countdown';$('target').required=type==='countdown';
  $('entry-field').hidden=!['surprise','memory'].includes(type);
  $('entry-label').textContent=type==='memory'?'Memory pages':'Surprise notes';
  $('add-entry').textContent=type==='memory'?'+ Add memory':'+ Add note';
  if(['surprise','memory'].includes(type)&&!entries.children.length)addEntry();
}
function addEntry(value=''){
  if(entries.children.length>=7)return;
  const row=document.createElement('div');row.className='entry-row';
  const area=document.createElement('textarea');area.maxLength=600;area.placeholder=type==='memory'?'Write a memory (include a date if you like)':'Write a surprise note';area.setAttribute('aria-label',type==='memory'?'Memory page':'Surprise note');area.value=value;
  const remove=document.createElement('button');remove.type='button';remove.className='btn-ghost';remove.textContent='Remove';remove.addEventListener('click',()=>{row.remove();$('add-entry').disabled=entries.children.length>=7;refresh();});
  row.append(area,remove);entries.append(row);$('add-entry').disabled=entries.children.length>=7;
}
function data(){
  const local=$('target').value;
  const timestamp=local?new Date(local):null;
  const record={type,title:$('title').value.trim(),recipient:$('recipient').value.trim(),sender:$('sender').value.trim(),theme:themes.includes($('theme').value)?$('theme').value:'aurora',message:$('message').value.trim(),items:['surprise','memory'].includes(type)?[...entries.querySelectorAll('textarea')].map(x=>x.value.trim()).filter(Boolean):[],targetAt:type==='countdown'&&timestamp&&Number.isFinite(timestamp.getTime())?timestamp.toISOString():'',isPublic:$('isPublic').checked};
  if(type==='letter')record.design=letterStudio.read();
  return record;
}
function refresh(){renderGift(preview,data(),{initiallyOpen:type==='letter'&&letterStudio.isOpened(),onLetterStateChange:letterStudio.setOpened});}
function localDate(iso){const d=new Date(iso);if(!Number.isFinite(d.getTime()))return '';return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
function fill(record){
  type=types.includes(record.type)?record.type:'letter';
  updateType();
  letterStudio.write(record.design);
  letterStudio.setOpened(false);
  for(const key of ['title','recipient','sender','theme','message'])$(key).value=record[key]|| (key==='theme'?'aurora':'');
  $('isPublic').checked=record.isPublic===true;
  $('target').value=record.targetAt?localDate(record.targetAt):'';
  entries.replaceChildren();(Array.isArray(record.items)?record.items:[]).slice(0,7).forEach(addEntry);
  updateType();refresh();
}
function updateShare(publicFlag){
  $('share-box').hidden=false;
  const url=shareURL(id);$('share-url').value=url;$('open-link').href=url;
  $('whatsapp').hidden=!publicFlag;$('whatsapp').href='https://wa.me/?text='+encodeURIComponent('A little something for you! '+url);
  $('share-note').textContent=publicFlag?'Anyone with this link can view the saved creation.':'This creation is private. Only your signed-in account can open it. Enable link sharing and save if you want to send it.';
}
function loadDraft(){
  if(id)return;
  try{const draft=JSON.parse(sessionStorage.getItem('pixelleDraft')||'null');if(draft?.type===type){fill(draft);sessionStorage.removeItem('pixelleDraft');}}catch{}
  try{const template=sessionStorage.getItem('pixelleTemplate');if(template&&type==='letter'&&!$('message').value){$('message').value=template;sessionStorage.removeItem('pixelleTemplate');}}catch{}
}
updateType();loadDraft();refresh();
$('add-entry').addEventListener('click',()=>{addEntry();refresh();});
form.addEventListener('input',refresh);
form.addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox]'))refresh();});
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||loadError)return;
  if(!ready){setStatus('Connecting to Firebase… Please wait.');return;}
  const record=data();
  if(!record.title||!record.recipient||!record.sender||!record.message){setStatus('Please complete the title, names and message.');return;}
  if(type==='countdown'&&!record.targetAt){setStatus('Choose a valid date and time.');return;}
  if(['surprise','memory'].includes(type)&&!record.items.length){setStatus('Add at least one note or memory.');return;}
  if(!currentUser){
    try{sessionStorage.setItem('pixelleDraft',JSON.stringify(record));}catch{}
    const next=routeFor(type);
    location.href='./login.html?next='+encodeURIComponent(next);return;
  }
  busy=true;$('save').disabled=true;setStatus('Saving…',true);
  try{
    id=await saveCreation(currentUser.uid,record,id);
    const url=new URL(location.href);url.searchParams.set('id',id);url.searchParams.set('type',type);history.replaceState(null,'',url);
    loaded=true;updateType();updateShare(record.isPublic);setStatus('Saved successfully!',true);
    $('save').textContent='Save changes';
  }catch(error){setStatus('Unable to save: '+(error.code||error.message||'Try again.'));}
  finally{busy=false;$('save').disabled=false;}
});
$('copy-link').addEventListener('click',async()=>{try{await copyText($('share-url').value);setStatus('Link copied.',true);}catch(e){setStatus(e.message);}});
watchAuth(async user=>{
  ready=true;currentUser=user;
  if(id&&!loaded){
    if(!user){location.replace('./login.html?next='+encodeURIComponent(routeFor(type)+(routeFor(type).includes('?')?'&':'?')+'id='+encodeURIComponent(id)));return;}
    $('save').disabled=true;
    try{
      const record=await getCreation(id);
      if(!record||record.ownerId!==user.uid)throw new Error('You do not have permission to edit this creation.');
      loaded=true;fill(record);updateShare(record.isPublic===true);$('save').textContent='Save changes';setStatus('');
    }catch(e){loadError=true;setStatus(e.message||'Unable to load creation.');}
    finally{$('save').disabled=loadError;}
  }else if(!user){setStatus('Preview for free. Sign in to save your creation.',true);}
  else{setStatus('');}
});
