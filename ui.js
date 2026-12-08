const ID='anarchy-ui';
let revealed=false;
const get=k=>game.settings.get(ID,k);
const set=(k,v)=>game.settings.set(ID,k,v).catch(e=>{console.error(ID,e);ui.notifications.error("Anarchy UI : réglage non enregistré.");});
function desktop(){
 const b=document.body, enabled=get('enabled');
 const mode=enabled?get('desktop'):'standard';
 b.dataset.anarchyDesktop=mode;
 b.classList.toggle('anarchy-revealed',revealed);
 b.classList.toggle('anarchy-hide-macros',enabled&&get('hideMacros'));
 let bar=document.getElementById('anarchy-desktop');
 if(!enabled){bar?.remove();return;}
 if(!bar){
  bar=document.createElement('nav');bar.id='anarchy-desktop';bar.setAttribute('aria-label','Anarchy Desktop');
  const label=document.createElement('span');label.className='anarchy-brand';label.textContent='ANARCHY 2080';bar.append(label);
  const modes=document.createElement('select');modes.setAttribute('aria-label','Mode affichage');
  for(const [v,t] of [['standard','Standard'],['immersion','Immersion'],['cinema','Cinéma']])modes.add(new Option(t,v));
  modes.dataset.control='mode';modes.addEventListener('change',()=>{revealed=false;set('desktop',modes.value);});bar.append(modes);
  const profiles=document.createElement('select');profiles.setAttribute('aria-label','Profil chromatique');
  for(const [v,t] of [['glacier','Glacier'],['ghost','Ghost'],['inferno','Inferno'],['eclipse','Eclipse']])profiles.add(new Option(t,v));
  profiles.dataset.control='profile';profiles.addEventListener('change',()=>set('profile',profiles.value));bar.append(profiles);
  const button=(name,action)=>{const x=document.createElement('button');x.type='button';x.textContent=name;x.addEventListener('click',action);bar.append(x);return x;};
  const toggle=button('Outils',()=>{revealed=!revealed;desktop();});toggle.dataset.control='reveal';
  button('Retour',()=>{revealed=false;set('desktop','standard');});
  document.body.append(bar);
 }
 bar.querySelector('[data-control=mode]').value=mode;
 bar.querySelector('[data-control=profile]').value=get('profile');
 const toggle=bar.querySelector('[data-control=reveal]');toggle.hidden=mode==='standard';toggle.setAttribute('aria-pressed',String(revealed));toggle.textContent=revealed?'Masquer':'Outils';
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
 desktop();
}
Hooks.once('init',()=>{
 const settings={
 desktop:{name:'Mode affichage',type:String,choices:{standard:'Standard',immersion:'Immersion',cinema:'Cinéma'},default:'standard'},
 hideMacros:{name:'Masquer la barre de macros en immersion',type:Boolean,default:true},
 enabled:{name:'Activer Neon Profiles',type:Boolean,default:true},
 profile:{name:'Profil chromatique',type:String,choices:{glacier:'Glacier — Bleu électrique',ghost:'Ghost — Vert acide',inferno:'Inferno — Orange incandescent',eclipse:'Eclipse — Violet ultraviolet'},default:'glacier'},
 intensity:{name:'Intensité chromatique',type:String,choices:{subtle:'Discrète',normal:'Standard',strong:'Intense'},default:'normal'},
 halo:{name:'Halo néon (%)',type:Number,range:{min:0,max:100,step:5},default:35},
 opacity:{name:'Opacité des panneaux',type:Number,range:{min:0.75,max:1,step:0.05},default:0.95},
 clean:{name:'Surfaces noires épurées',hint:'Réduit les textures des panneaux et modernise les titres de navigation.',type:Boolean,default:true},
 motion:{name:'Transitions visuelles',type:Boolean,default:false}};
 for(const [key,data] of Object.entries(settings)) game.settings.register(ID,key,{scope:'client',config:true,...data,onChange:apply});
});
Hooks.once('ready',()=>{
 apply();
 document.addEventListener('keydown',e=>{
  if(e.code==='KeyI'&&e.altKey&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!e.target?.closest?.('input,textarea,select,[contenteditable=true]')&&get('enabled')){
   e.preventDefault();revealed=false;set('desktop',get('desktop')==='standard'?'immersion':'standard');
  }
 });
});
