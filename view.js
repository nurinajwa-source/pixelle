import { watchAuth } from './auth.js';
import { getCreation } from './creations.js';
import { renderGift } from './gift.js';
const status=document.querySelector('#view-status'),gift=document.querySelector('#gift'),signIn=document.querySelector('#sign-in-link');
const id=new URLSearchParams(location.search).get('id');
if(!id||!/^[A-Za-z0-9_-]{1,150}$/.test(id))status.textContent='This link is missing or invalid.';
else{
  let request=0;
  watchAuth(async user=>{
    const token=++request;gift.hidden=true;status.textContent='Opening your creation…';signIn.hidden=true;
    try{
      const record=await getCreation(id);
      if(token!==request)return;
      if(!record)throw new Error('Not available');
      renderGift(gift,record);gift.hidden=false;status.textContent='';
    }catch(e){
      if(token!==request)return;
      status.textContent='This creation is private, has been deleted, or could not be loaded.';
      signIn.hidden=!!user;
    }
  });
}
