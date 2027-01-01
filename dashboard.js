import { watchAuth } from './auth.js';
import { labels, listCreations, removeCreation, changeSharing, shareURL, copyText } from './creations.js';
const list=document.querySelector('#creation-list'),empty=document.querySelector('#empty'),status=document.querySelector('#dashboard-status'),refresh=document.querySelector('#refresh');
let user=null,busy=false;
function tell(t,ok=false){status.textContent=t;status.classList.toggle('ok',ok);}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(text,fn,cls='btn-ghost'){const e=node('button',text,cls);e.type='button';e.addEventListener('click',fn);return e;}
function link(text,href,cls='btn-ghost'){const e=node('a',text,cls);e.href=href;return e;}
async function load(){
  if(!user||busy)return;busy=true;refresh.disabled=true;tell('Loading creations…',true);
  try{
    const records=await listCreations(user.uid);list.replaceChildren();empty.hidden=records.length!==0;
    for(const record of records){
      const card=node('article',undefined,'panel creation-card');
      const badge=node('span',record.isPublic?'Shared link':'Private','badge'+(record.isPublic?' public':''));
      const title=node('h3',record.title||'Untitled');
      const info=node('p',(labels[record.type]||'Creation')+' · To '+(record.recipient||'—'),'small');
      const updated=record.updatedAt?.toDate?.();const date=node('p',updated?'Updated '+updated.toLocaleDateString():'Saved','small');
      const actions=node('div',undefined,'actions');
      const editPages={letter:'letters.html',surprise:'surprise.html',countdown:'countdown.html',memory:'memory.html'};
      const editPage=Object.hasOwn(editPages,record.type)?editPages[record.type]:'letters.html';
      actions.append(link('Edit','./'+editPage+'?id='+encodeURIComponent(record.id),'btn'),link('Open',shareURL(record.id)));
      if(record.isPublic)actions.append(button('Copy link',async()=>{try{await copyText(shareURL(record.id));tell('Link copied.',true);}catch(e){tell(e.message);}}));
      actions.append(button(record.isPublic?'Make private':'Enable sharing',async()=>{
        if(!record.isPublic&&!confirm('Anyone with the link will be able to read this creation. Enable sharing?'))return;
        try{await changeSharing(record.id,!record.isPublic);await load();tell('Sharing updated.',true);}catch(e){tell('Unable to update sharing: '+(e.code||e.message));}
      }));
      actions.append(button('Delete',async()=>{
        if(!confirm('Delete this creation permanently? Shared links will stop working.'))return;
        try{await removeCreation(record.id);await load();tell('Creation deleted.',true);}catch(e){tell('Unable to delete: '+(e.code||e.message));}
      },'btn-ghost danger'));
      card.append(badge,title,info,date,actions);list.append(card);
    }
    tell(records.length+' creation'+(records.length===1?'':'s')+' saved',true);
  }catch(e){tell('Unable to load creations: '+(e.code||e.message||'Try again.'));}
  finally{busy=false;refresh.disabled=false;}
}
refresh.addEventListener('click',load);
watchAuth(u=>{if(!u){location.replace('./login.html');return;}user=u;document.querySelector('#welcome').textContent=u.displayName?'Hello, '+u.displayName+'.':'My creations';load();});
