import {refreshLiving} from './living-scenes.js';
import {refreshHUD} from './runner-hud.js';
const ID='anarchy-ui';
const get=k=>game.settings.get(ID,k);
const set=(k,v)=>game.settings.set(ID,k,v).catch(e=>{console.error(ID,e);ui.notifications.error("Anarchy UI : réglage non enregistré.");});
function toggle(){return set('desktop',get('desktop')==='cinema'?'standard':'cinema');}
function desktop(){
 const b=document.body, enabled=get('enabled'), cinema=enabled&&get('desktop')==='cinema';
 b.dataset.anarchyDesktop=cinema?'cinema':'standard';
 let button=document.getElementById('anarchy-desktop');
 if(!enabled){button?.remove();return;}
 if(!button){
  button=document.createElement('button');button.id='anarchy-desktop';button.type='button';
  button.addEventListener('click',toggle);b.append(button);
 }
 button.textContent=cinema?'Standard':'Cinématique';
 button.title=button.textContent+' — Alt + Maj + I';
 button.setAttribute('aria-label',cinema?'Revenir au mode standard':'Activer le mode cinématique');
 button.setAttribute('aria-pressed',String(cinema));
}
function markSheet(app,html){
 const actor=app.actor??app.document??app.object;
 if(actor?.documentName!=='Actor')return;
 const root=html instanceof HTMLElement?html:html?.[0]??app.element?.[0]??app.element;
 if(root instanceof HTMLElement)root.classList.add('anarchy-actor-sheet');
}
function apply(){
 const b=document.body;
 b.classList.toggle('anarchy-chromatic',game.settings.get(ID,'enabled'));
 b.dataset.anarchyIntensity=game.settings.get(ID,'intensity');
 b.dataset.anarchyProfile=game.settings.get(ID,'profile');
 b.classList.toggle('anarchy-motion',game.settings.get(ID,'motion'));
 b.classList.toggle('anarchy-clean',game.settings.get(ID,'clean'));
 b.style.setProperty('--anarchy-opacity',String(game.settings.get(ID,'opacity')));
 b.style.setProperty('--anarchy-halo',String(game.settings.get(ID,'halo')/100));
 b.classList.toggle('anarchy-character',get('character'));
 desktop();
 refreshHUD();
 refreshLiving();
}
Hooks.once('init',()=>{
 const settings={
 desktop:{name:'Mode affichage',type:String,choices:{standard:'Standard',cinema:'Cinématique'},default:'standard'},
 character:{name:'Character Experience — fiches modernisées',type:Boolean,default:true},
 enabled:{name:'Activer Neon Profiles',type:Boolean,default:true},
 profile:{name:'Profil chromatique',type:String,choices:{glacier:'Glacier — Bleu électrique',ghost:'Ghost — Vert acide',inferno:'Inferno — Orange incandescent',eclipse:'Eclipse — Violet ultraviolet'},default:'glacier'},
 intensity:{name:'Intensité chromatique',type:String,choices:{subtle:'Discrète',normal:'Standard',strong:'Intense'},default:'normal'},
 halo:{name:'Halo néon (%)',type:Number,range:{min:0,max:100,step:5},default:35},
 opacity:{name:'Opacité des panneaux',type:Number,range:{min:0.75,max:1,step:0.05},default:0.95},
 clean:{name:'Surfaces noires épurées',hint:'Réduit les textures des panneaux et modernise les titres de navigation.',type:Boolean,default:true},
 motion:{name:'Transitions visuelles',type:Boolean,default:false}};
 for(const [key,data] of Object.entries(settings)) game.settings.register(ID,key,{scope:'client',config:true,...data,onChange:apply});
});

Hooks.on('renderActorSheet',markSheet);
Hooks.on('renderApplicationV2',markSheet);
Hooks.once('ready',()=>{
 apply();
 if(get('desktop')==='immersion')set('desktop','standard');
 document.addEventListener('keydown',e=>{
  if(e.code==='KeyI'&&e.altKey&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!e.target?.closest?.('input,textarea,select,[contenteditable=true]')&&get('enabled')){
   e.preventDefault();toggle();
  }
 });
});

/* Read-only sheet inspector. No actor values, text, images or HTML exported. */
function inspectSheets(){
 if(!game.user.isGM)return;
 const roots=[...document.querySelectorAll('.anarchy-actor-sheet,.sheet.actor')].filter(e=>e.getClientRects().length);
 if(!roots.length){ui.notifications.warn('Ouvre au moins une fiche de personnage avant le diagnostic.');return;}
 const props=['color','background-color','font-family','font-size','font-weight','border-top-color','border-bottom-color','border-radius','padding','gap','display','grid-template-columns','text-shadow','box-shadow'];
 const safeClass=e=>[...e.classList].filter(x=>/^[a-zA-Z_][a-zA-Z0-9_-]{0,80}$/.test(x)).slice(0,20);
 const describe=e=>({tag:e.tagName.toLowerCase(),classes:safeClass(e)});
 const sheets=roots.map(root=>{
  const groups=new Map();
  const elements=[root,...root.querySelectorAll('*')].slice(0,6000);
  for(const e of elements){
   const style=getComputedStyle(e);
   const path=[];let p=e;
   while(p&&path.length<5){path.unshift(describe(p));if(p===root)break;p=p.parentElement;}
   const styles=Object.fromEntries(props.map(k=>[k,style.getPropertyValue(k)]));
   const key=JSON.stringify([path,styles]);
   if(groups.has(key)){groups.get(key).count++;continue;}
   groups.set(key,{path,styles,count:1});
  }
  const style=getComputedStyle(root);
  const variables={};
  for(let i=0;i<style.length;i++){const k=style[i];if(k.startsWith('--')&&/color|font|border|background|accent|shadow|anarchy/i.test(k)){const v=style.getPropertyValue(k).trim();if(!/url\s*\(/i.test(v))variables[k]=v;}}
  return {root:describe(root),elementsScanned:elements.length,truncated:root.querySelectorAll('*').length>=6000,variables,groups:[...groups.values()]};
 });
 const report={version:game.modules.get(ID).version,foundry:game.version,system:game.system.id,systemVersion:game.system.version,profile:get('profile'),characterTheme:get('character'),sheets};
 const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='anarchy-sheet-inspector.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 ui.notifications.info('Diagnostic exporté : '+sheets.length+' fiche(s).');
}
Hooks.once('ready',()=>{
 if(!game.user.isGM)return;
 game.modules.get(ID).api={inspectSheets};
});
Hooks.once('init',()=>{
 game.keybindings.register(ID,'inspectSheets',{name:'Sheet Inspector — exporter le diagnostic',restricted:true,editable:[{key:'KeyD',modifiers:['Alt','Shift']}],onDown:()=>{inspectSheets();return true;}});
});
