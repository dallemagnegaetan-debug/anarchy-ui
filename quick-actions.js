// SRA2 14.5.0 private sheet adapter; fail closed on unsupported versions.
export async function nativeRoll(actor,kind,dataset){
 if(game.system.id!=='sra2'||game.system.version!=='14.5.0'||!actor?.isOwner)throw new Error('Adaptateur SRA2 non compatible ou accès refusé.');
 const methods={weapon:'_onRollWeapon',spell:'_onRollSpell',power:'_onRollPower','complex-form':'_onRollComplexForm',cyberdeck:'_onRollCyberdeckAttack',skill:'_onRollSkill',attribute:'_onRollAttribute',specialization:'_onRollSpecialization'};
 const sheet=actor.sheet, method=methods[kind];
 if(!method||typeof sheet?.[method]!=='function')throw new Error('Action native indisponible.');
 if(kind==='attribute'){if(!Object.hasOwn(actor.system.attributes??{},dataset.attribute))throw new Error('Attribut absent.');}
 else {const item=actor.items.get(dataset.itemId);if(!item||item.type!==(['skill','specialization'].includes(kind)?kind:'feat'))throw new Error('Action ou objet absent.');if(item.type==='feat'&&!nativeAssets(actor).some(x=>x.item.id===item.id&&x.kind===kind))throw new Error('Catégorie native non confirmée.');}
 if(kind==='specialization'&&!/^\d+$/.test(String(dataset.effectiveRating)))throw new Error('Valeur native de spécialisation indisponible.');
 const target=document.createElement('button');Object.assign(target.dataset,dataset);
 return await sheet[method]({preventDefault(){},currentTarget:target});
}
export function nativeSpecializations(actor){
 const sheet=actor.sheet, raw=sheet?.element, root=raw instanceof HTMLElement?raw:raw?.[0];
 if(!sheet?.rendered||!root?.querySelectorAll)return [];
 const results=new Map();
 for(const node of root.querySelectorAll('[data-item-id][data-effective-rating]')){
 const item=actor.items.get(node.dataset.itemId),rating=node.dataset.effectiveRating;
 if(item?.type==='specialization'&&/^\d+$/.test(rating))results.set(item.id,{item,rating});
 }
 return [...results.values()];
}

// Only explicit native category markers; never infer an action from an item's name.
const assetKinds=new Map([['weapon','weapon'],['spell','spell'],['power','power'],['complex-form','complex-form'],['cyberdeck','cyberdeck']]);
const actionKinds=new Map([['roll-weapon','weapon'],['roll-spell','spell'],['roll-power','power'],['roll-complex-form','complex-form'],['roll-cyberdeck-attack','cyberdeck']]);
export function nativeAssets(actor){
 const results=new Map();
 for(const item of actor.items){if(item.type!=='feat')continue;const s=item.system??{};const markers=[s.category,s.featType,s.type].filter(x=>typeof x==='string').map(x=>assetKinds.get(x)).filter(Boolean);if(new Set(markers).size===1)results.set(item.id,{item,kind:markers[0]});}
 const sheet=actor.sheet,raw=sheet?.element,root=raw instanceof HTMLElement?raw:raw?.[0];
 if(sheet?.rendered&&root?.querySelectorAll)for(const node of root.querySelectorAll('[data-item-id][data-action]')){const kind=actionKinds.get(node.dataset.action),item=actor.items.get(node.dataset.itemId);if(kind&&item?.type==='feat')results.set(item.id,{item,kind});}
 return [...results.values()];
}
