import {THEME_NAMES,LETTER_TEMPLATES,FONT_CHOICES,ENVELOPE_CHOICES,DECORATION_CHOICES,EFFECT_CHOICES,normaliseDesign,setLetterPalette,ensureLetterStyles} from './letter-design.js';
const baseThemes=new Set(['aurora','blush','vintage','midnight']);
function element(tag,text,className){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;}
function selectField(id,label,choices){
 const wrap=element('div',undefined,'field');const lab=element('label',label,'label');lab.htmlFor=id;const select=element('select');select.id=id;
 for(const [v,t] of Object.entries(choices)){const opt=element('option',t);opt.value=v;select.append(opt);}
 wrap.append(lab,select);return {wrap,select};
}
function colorField(id,label,fallback){
 const wrap=element('div',undefined,'letter-color-control');
 const check=element('input');check.type='checkbox';check.id=id+'-enable';
 const checkLabel=element('label',undefined,'check-row');checkLabel.append(check,element('span',label));
 const color=element('input');color.type='color';color.value=fallback;color.id=id;color.setAttribute('aria-label',label);color.hidden=true;
 wrap.append(checkLabel,color);
 return {wrap,check,color};
}
export function mountLetterStudio(form,preview,refresh){
 ensureLetterStyles();
 const theme=document.getElementById('theme');
 const themeField=theme.closest('.field');
 const gallery=element('section',undefined,'letter-template-section');gallery.setAttribute('aria-label','Letter templates');
 gallery.append(element('h3','Choose a letter style'));
 gallery.append(element('p','Pick a design for the occasion, then customise the details.','note'));
 const list=element('div',undefined,'letter-templates');gallery.append(list);
 themeField.before(gallery);
 let template='custom',opened=false,active=false,writing=false;
 const buttons=[];
 for(const t of LETTER_TEMPLATES){
  const button=element('button',undefined,'letter-template');button.type='button';button.dataset.template=t.id;button.setAttribute('aria-pressed','false');
  const art=element('span',undefined,'letter-template-art');art.setAttribute('aria-hidden','true');setLetterPalette(art,t.theme,{});
  const mini=element('span',undefined,'letter-template-envelope');mini.append(element('span',t.decoration==='flowers'?'✿':t.decoration==='stars'?'✦':t.decoration==='confetti'?'✧':'♡'));
  art.append(mini);
  const text=element('span',undefined,'letter-template-name');text.append(element('strong',t.name),element('small',t.occasion));
  button.append(art,text);list.append(button);buttons.push(button);
  button.addEventListener('click',()=>{
    if(!active)return;
    theme.value=t.theme;write({...t,template:t.id,background:'',paper:''});
    refresh();
  });
 }
 const settings=element('details',undefined,'letter-appearance');settings.open=true;
 settings.append(element('summary','Customise your letter'));
 const grid=element('div',undefined,'two letter-option-grid');
 const font=selectField('letter-font','Font',FONT_CHOICES);
 const envelope=selectField('letter-envelope','Envelope',ENVELOPE_CHOICES);
 const decoration=selectField('letter-decoration','Stickers & decoration',DECORATION_CHOICES);
 const effect=selectField('letter-effect','Opening celebration',EFFECT_CHOICES);
 grid.append(font.wrap,envelope.wrap,decoration.wrap,effect.wrap);settings.append(grid);
 const colors=element('div',undefined,'two letter-color-grid');
 const backdrop=colorField('letter-background','Custom background','#ddc8eb');
 const paper=colorField('letter-paper','Custom paper colour','#fff5f0');
 colors.append(backdrop.wrap,paper.wrap);settings.append(colors);
 themeField.after(settings);
 const previewHeading=preview.parentElement.querySelector('h2');
 const previewTools=element('div',undefined,'letter-preview-tabs');previewTools.setAttribute('role','group');previewTools.setAttribute('aria-label','Letter preview state');
 const closedButton=element('button','Envelope','btn-ghost');closedButton.type='button';
 const openedButton=element('button','Opened letter','btn-ghost');openedButton.type='button';
 previewTools.append(closedButton,openedButton);
 if(previewHeading)previewHeading.after(previewTools);else preview.before(previewTools);
 function updatePressed(){
  for(const btn of buttons)btn.setAttribute('aria-pressed',String(btn.dataset.template===template));
  closedButton.setAttribute('aria-pressed',String(!opened));
  openedButton.setAttribute('aria-pressed',String(opened));
 }
 function setOpened(next){opened=!!next;updatePressed();}
 closedButton.addEventListener('click',()=>{setOpened(false);refresh();});openedButton.addEventListener('click',()=>{setOpened(true);refresh();});
 function read(){
  return normaliseDesign({template,font:font.select.value,envelope:envelope.select.value,decoration:decoration.select.value,effect:effect.select.value,background:backdrop.check.checked?backdrop.color.value:'',paper:paper.check.checked?paper.color.value:''});
 }
 function write(value){
  const d=normaliseDesign(value);writing=true;template=d.template;
  font.select.value=d.font;envelope.select.value=d.envelope;decoration.select.value=d.decoration;effect.select.value=d.effect;
  for(const [field,v] of [[backdrop,d.background],[paper,d.paper]]){
   field.check.checked=!!v;field.color.hidden=!v;if(v)field.color.value=v;
  }
  writing=false;updatePressed();
 }
 function custom(){if(writing||!active)return;template='custom';updatePressed();}
 for(const field of [font,envelope,decoration,effect]){field.select.addEventListener('input',custom);field.select.addEventListener('change',custom);}
 theme.addEventListener('input',custom);theme.addEventListener('change',custom);
 for(const field of [backdrop,paper]){
   const toggle=()=>{field.color.hidden=!field.check.checked;custom();};field.check.addEventListener('input',toggle);field.check.addEventListener('change',toggle);
   field.color.addEventListener('input',custom);
 }
 function setType(type){
   active=type==='letter';
   gallery.hidden=settings.hidden=previewTools.hidden=!active;
   // Choices conditional on letter type; no disruption to other gift studios.
   if(active){
    for(const [v,t] of Object.entries(THEME_NAMES)){
     if([...theme.options].some(option=>option.value===v))continue;
     const option=element('option',t);option.value=v;option.dataset.letterTheme='true';theme.append(option);
    }
   }else{
    for(const option of theme.querySelectorAll('[data-letter-theme]'))option.remove();
    if(!baseThemes.has(theme.value))theme.value='aurora';
   }
 }
 write({});updatePressed();
 return {setType,read,write,setOpened,isOpened:()=>opened};
}
