import { renderGift } from './gift.js';
const root=document.getElementById('sample-gift');
const create=document.getElementById('sample-create');
const routes={letter:'letters.html',surprise:'surprise.html',countdown:'countdown.html',memory:'memory.html'};
const sampleData={
 letter:{type:'letter',theme:'rose',design:{template:'love',font:'script',envelope:'ribbon',decoration:'hearts',effect:'hearts'},title:'A little letter',recipient:'Someone special',sender:'Your favourite person',message:'Some days are ordinary, but having you in them makes them special. Thank you for all the little moments we get to share. ♡'},
 surprise:{type:'surprise',theme:'aurora',title:'Just because',recipient:'You',sender:'Someone who cares',message:'A few reasons why you make the world brighter.',items:['You make me laugh when I least expect it.','You remember the little things.','I am so glad our paths crossed.']},
 countdown:{type:'countdown',theme:'midnight',title:'Our next adventure',recipient:'You',sender:'Me',message:'Counting down to another little moment together.',targetAt:new Date(Date.now()+7*86400000).toISOString()},
 memory:{type:'memory',theme:'vintage',title:'Our little memories',recipient:'My favourite person',sender:'Me',message:'A few things I never want to forget.',items:['Our first long conversation.','The afternoon we got lost and found our favourite cafe.','The small things that always make me smile.']}
};
function choose(type){
 if(!Object.hasOwn(sampleData,type))return;
 document.querySelectorAll('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sample===type)));
 create.href='./'+routes[type];renderGift(root,sampleData[type]);
}
document.querySelectorAll('[data-sample]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.sample)));
choose('letter');
