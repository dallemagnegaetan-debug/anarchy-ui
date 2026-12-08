const ID='anarchy-ui';
function apply(){const b=document.body; b.classList.toggle('anarchy-chromatic',game.settings.get(ID,'enabled')); b.dataset.anarchyIntensity=game.settings.get(ID,'intensity'); b.classList.toggle('anarchy-motion',game.settings.get(ID,'motion')); b.style.setProperty('--anarchy-opacity',String(game.settings.get(ID,'opacity')));}
Hooks.once('init',()=>{
 const settings={enabled:{name:'Activer Chromatic Interface',type:Boolean,default:true},intensity:{name:'Intensité chromatique',type:String,choices:{subtle:'Discrète',normal:'Standard',strong:'Intense'},default:'normal'},motion:{name:'Transitions visuelles',type:Boolean,default:false},opacity:{name:'Opacité des panneaux',type:Number,range:{min:0.75,max:1,step:0.05},default:0.95}};
 for(const [key,data] of Object.entries(settings)) game.settings.register(ID,key,{scope:'client',config:true,...data,onChange:apply});
});
Hooks.once('ready',apply);