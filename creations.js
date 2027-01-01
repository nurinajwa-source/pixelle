import { db } from './firebase.js';
import { collection, doc, addDoc, setDoc, getDoc, getDocs, query, where, deleteDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const entries=collection(db,'creations');
export const types=['letter','surprise','countdown','memory'];
export const labels={letter:'Little Letters',surprise:'Surprise Box',countdown:'Countdown',memory:'Memory Book'};
export async function saveCreation(uid,data,id=null){
  const record={...data,ownerId:uid,updatedAt:serverTimestamp()};
  if(id){
    await setDoc(doc(entries,id),record,{merge:true});
    return id;
  }
  const ref=await addDoc(entries,{...record,createdAt:serverTimestamp()});
  return ref.id;
}
export async function getCreation(id){
  const snapshot=await getDoc(doc(entries,id));
  return snapshot.exists()?{...snapshot.data(),id:snapshot.id}:null;
}
export async function listCreations(uid){
  const snapshots=await getDocs(query(entries,where('ownerId','==',uid)));
  return snapshots.docs.map(s=>({...s.data(),id:s.id})).sort((a,b)=>(b.updatedAt?.seconds||0)-(a.updatedAt?.seconds||0));
}
export async function removeCreation(id){await deleteDoc(doc(entries,id));}
export async function changeSharing(id,isPublic){
  await setDoc(doc(entries,id),{isPublic,updatedAt:serverTimestamp()},{merge:true});
}
export function shareURL(id){
  const url=new URL('./view.html',location.href);
  url.searchParams.set('id',id);
  return url.href;
}
export async function copyText(text){
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);return;}catch{}}
  const el=document.createElement('textarea');el.value=text;el.style.position='fixed';el.style.opacity='0';document.body.append(el);el.select();
  try{if(!document.execCommand('copy'))throw new Error('Copy is unavailable. Select and copy the link manually.');}finally{el.remove();}
}
