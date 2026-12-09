// SRA2 14.5.0 private sheet adapter; fail closed on unsupported versions.
export async function nativeRoll(actor,kind,dataset){
 if(game.system.id!=='sra2'||game.system.version!=='14.5.0'||!actor?.isOwner)throw new Error('Adaptateur SRA2 non compatible ou accès refusé.');
 const methods={skill:'_onRollSkill',attribute:'_onRollAttribute',specialization:'_onRollSpecialization'};
 const sheet=actor.sheet, method=methods[kind];
 if(!method||typeof sheet?.[method]!=='function')throw new Error('Action native indisponible.');
 if(kind==='attribute'){if(!Object.hasOwn(actor.system.attributes??{},dataset.attribute))throw new Error('Attribut absent.');}
 else {if(actor.items.get(dataset.itemId)?.type!==kind)throw new Error('Compétence absente.');}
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
