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
