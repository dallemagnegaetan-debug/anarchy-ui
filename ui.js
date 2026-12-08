const ID='anarchy-ui';
function apply(){
 const b=document.body;
 b.classList.toggle('anarchy-chromatic',game.settings.get(ID,'enabled'));
 b.dataset.anarchyIntensity=game.settings.get(ID,'intensity');
 b.dataset.anarchyProfile=game.settings.get(ID,'profile');
 b.classList.toggle('anarchy-motion',game.settings.get(ID,'motion'));
 b.classList.toggle('anarchy-clean',game.settings.get(ID,'clean'));
 b.style.setProperty('--anarchy-opacity',String(game.settings.get(ID,'opacity')));
 b.style.setProperty('--anarchy-halo',String(game.settings.get(ID,'halo')/100));
}
Hooks.once('init',()=>{
 const settings={
 enabled:{name:'Activer Neon Profiles',type:Boolean,default:true},
 profile:{name:'Profil chromatique',type:String,choices:{glacier:'Glacier — Bleu électrique',ghost:'Ghost — Vert acide',inferno:'Inferno — Orange incandescent',eclipse:'Eclipse — Violet ultraviolet'},default:'glacier'},
 intensity:{name:'Intensité chromatique',type:String,choices:{subtle:'Discrète',normal:'Standard',strong:'Intense'},default:'normal'},
 halo:{name:'Halo néon (%)',type:Number,range:{min:0,max:100,step:5},default:35},
 opacity:{name:'Opacité des panneaux',type:Number,range:{min:0.75,max:1,step:0.05},default:0.95},
 clean:{name:'Surfaces noires épurées',hint:'Réduit les textures des panneaux et modernise les titres de navigation.',type:Boolean,default:true},
 motion:{name:'Transitions visuelles',type:Boolean,default:false}};
 for(const [key,data] of Object.entries(settings)) game.settings.register(ID,key,{scope:'client',config:true,...data,onChange:apply});
});
Hooks.once('ready',apply);
