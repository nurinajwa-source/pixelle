const templates=[
['love','A little love note','Thank you for being my safe place and my favourite part of the day. I hope we keep choosing each other, even in the ordinary little moments.'],
['love','Long distance','Even when we are far apart, I carry a little piece of you with me. I cannot wait for the next time we get to make memories together.'],
['birthday','Birthday wishes','Happy birthday! I hope this year brings you quiet happiness, big dreams, good health and people who make you feel loved.'],
['birthday','For someone special','Another year of you making the world a little brighter. I hope today feels as wonderful as you make the people around you feel.'],
['appreciation','Thank you','I may not say it enough, but I notice the little things you do. Thank you for showing up, listening, and making life feel a little lighter.'],
['friendship','My favourite people','Life feels more fun with you in it. Thank you for the random conversations, little adventures and memories we will laugh about for years.'],
['apology','A sincere apology','I am sorry for the way my actions affected you. Your feelings matter, and I want to take responsibility and do better. I understand if you need time.'],
['encouragement','One day at a time','You do not have to have everything figured out today. Take it one step at a time. I am proud of how far you have come.'],
['love','Good night','Rest well tonight. I hope tomorrow is gentle with you and gives you a hundred little reasons to smile.'],
['love','Untuk awak','terima kasih sebab sentiasa ada. saya harap kita terus menghargai setiap momen kecil dan saling memilih, walaupun hari tidak selalu mudah.'],
['birthday','Ucapan hari lahir','selamat hari lahir! semoga setiap urusan dipermudahkan, dikurniakan kesihatan yang baik dan sentiasa dikelilingi orang yang menyayangi awak.'],
['friendship','Untuk sahabat','terima kasih sebab jadi kawan yang selalu buat hari biasa terasa istimewa. semoga kita terus cipta banyak kenangan bersama.'],
['appreciation','For my family','Thank you for all the ways you have cared for me, especially the quiet ones I sometimes forget to acknowledge. I am grateful for you.']
];
const root=document.querySelector('#templates'),filter=document.querySelector('#category'),status=document.querySelector('#message-status');
function make(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
async function copy(text){try{await navigator.clipboard.writeText(text);status.textContent='Copied. Make it yours!';status.classList.add('ok');}catch{status.textContent='Copy is unavailable. Select the text and copy manually.';status.classList.remove('ok');}}
function render(){
  root.replaceChildren();
  templates.filter(t=>filter.value==='all'||t[0]===filter.value).forEach(([category,title,message])=>{
    const card=make('article',undefined,'panel template-card');
    const area=document.createElement('textarea');area.value=message;area.maxLength=3000;area.setAttribute('aria-label',title);
    const actions=make('div',undefined,'actions');
    const copyBtn=make('button','Copy','btn-ghost');copyBtn.addEventListener('click',()=>copy(area.value));
    const use=make('button','Use in letter','btn');use.addEventListener('click',()=>{try{sessionStorage.setItem('pixelleTemplate',area.value);location.href='./letters.html?type=letter';}catch{status.textContent='Browser storage unavailable. Copy the message instead.';}});
    actions.append(copyBtn,use);card.append(make('span',category,'badge'),make('h3',title),area,actions);root.append(card);
  });
}
filter.addEventListener('change',render);render();
