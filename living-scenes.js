// Living Scenes: presentation only, no canvas or scene mutations.
const ID='anarchy-ui';let root,bar,ignored='',generation=0;
const get=k=>game.settings.get(ID,k);
const node=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label!==undefined)e.textContent=label;return e;};
function btn(label,fn){const b=node('button','',label);b.type='button';b.addEventListener('click',fn);return b;}
function close(){generation++;root?.remove();root=null;document.body.classList.remove('anarchy-living-active');}
function state(){return get('livingState')??{};}
async function publish(mode){if(!game.user.isGM)return;const s=canvas?.scene;if(!s||s.id!==game.scenes.active?.id){ui.notifications.warn('Active la scène avant de la présenter.');return;}if(mode==='narrative'&&!s.background?.src){ui.notifications.warn('La scène active ne possède pas de fond.');return;}try{await game.settings.set(ID,'livingState',{mode,sceneId:s.id,revision:foundry.utils.randomID()});}catch(e){ui.notifications.error('Living Scenes : '+e.message);}}
export function refreshLiving(){
 if(!game.ready)return;
 const enabled=get('enabled')&&get('livingEnabled');
 if(!enabled){close();bar?.remove();bar=null;return;}
 if(!bar){bar=node('div','anarchy-living-bar');bar.id='anarchy-living-bar';document.body.append(bar);}
 const st=state(),s=canvas?.scene;
 bar.replaceChildren();
 if(game.user.isGM){bar.append(btn('Narratif',()=>publish('narrative')),btn('Tactique',()=>publish('tactical')),btn('Standard',()=>publish('standard')));}
 if(st.mode==='narrative'&&st.sceneId===s?.id){bar.append(btn(ignored===st.revision?'Rejoindre':'Quitter le décor',()=>{ignored=ignored===st.revision?'':st.revision;refreshLiving();}));}
 bar.hidden=!bar.childElementCount;
 const src=s?.background?.src;
 if(st.mode!=='narrative'||!st.revision||ignored===st.revision||st.sceneId!==s?.id||s?.id!==game.scenes.active?.id||!src){close();return;}
 if(root?.dataset.revision===st.revision&&root.dataset.src===src)return;
 close();const token=++generation;
 const image=node('img','anarchy-living-image');image.alt='';image.addEventListener('load',()=>{if(token!==generation||!root)return;document.body.classList.add('anarchy-living-active');},{once:true});image.addEventListener('error',()=>{if(token!==generation)return;close();ui.notifications.warn('Living Scenes : fond indisponible, carte conservée.');},{once:true});
 root=node('section','anarchy-living-scene');root.id='anarchy-living-scene';root.dataset.revision=st.revision;root.dataset.src=src;root.setAttribute('aria-label','Présentation narrative');root.append(image);document.body.append(root);image.src=src;
}
Hooks.once('init',()=>{game.settings.register(ID,'livingEnabled',{name:'Living Scenes — présentation narrative',scope:'client',config:true,type:Boolean,default:true,onChange:refreshLiving});game.settings.register(ID,'livingState',{scope:'world',config:false,type:Object,default:{mode:'standard'},onChange:refreshLiving});});
Hooks.once('ready',()=>{refreshLiving();for(const h of ['canvasReady','updateScene','canvasTearDown'])Hooks.on(h,()=>{if(h==='canvasTearDown')close();else refreshLiving();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root){ignored=state().revision;close();refreshLiving();}});});
