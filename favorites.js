const ID='anarchy-ui';
const kinds=new Set(['skill','attribute','specialization','weapon','spell','power','complex-form','cyberdeck']);
const scope=a=>JSON.stringify([game.world.id,game.user.id,a.uuid]);
export function favorites(a){const v=game.settings.get(ID,'runnerFavorites')?.[scope(a)];return Array.isArray(v)?v.filter(x=>x&&kinds.has(x.kind)&&typeof x.id==='string'):[];}
export function favoriteKey(kind,data){return {kind,id:kind==='attribute'?data.attribute:data.itemId};}
export function hasFavorite(a,kind,data){const k=favoriteKey(kind,data);return favorites(a).some(x=>x.kind===k.kind&&x.id===k.id);}
let pending=Promise.resolve();
export function toggleFavorite(a,kind,data){const k=favoriteKey(kind,data);if(!a.isOwner||!kinds.has(kind)||typeof k.id!=='string')return Promise.reject(new Error('Favori invalide'));const task=pending.catch(()=>{}).then(async()=>{const all=game.settings.get(ID,'runnerFavorites')??{},list=favorites(a),exists=list.some(x=>x.kind===k.kind&&x.id===k.id);if(!exists&&list.length>=40)throw new Error('Maximum 40 favoris par personnage.');await game.settings.set(ID,'runnerFavorites',{...all,[scope(a)]:exists?list.filter(x=>x.kind!==k.kind||x.id!==k.id):[...list,k]});});pending=task;return task;}
export function resolveFavorite(a,f,specs,assets){const data=f.kind==='attribute'?{attribute:f.id}:{itemId:f.id};if(f.kind==='attribute'){const v=a.system.attributes?.[f.id];return Number.isFinite(v)?{label:game.i18n.localize('SRA2.ATTRIBUTES.'+f.id.toUpperCase())+' · '+v,data}:null;}
const item=a.items.get(f.id);if(!item)return null;
if(f.kind==='skill'&&item.type==='skill')return {label:item.name+' · '+((a.system.attributes?.[item.system.linkedAttribute||'strength']||0)+(item.system.rating||0)),data};
if(f.kind==='specialization'&&item.type==='specialization'){const spec=specs.find(x=>x.item.id===f.id);return {label:item.name+(spec?' · '+((a.system.attributes?.[item.system.linkedAttribute||'strength']||0)+Number(spec.rating)):' · ouvrir la fiche'),data};}
if(assets.some(x=>x.item.id===f.id&&x.kind===f.kind))return {label:item.name+(item.system.active===false?' · inactif':''),data};return null;}
