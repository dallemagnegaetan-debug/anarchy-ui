// Read-only Foundry effect presentation. No rule calculations or document writes.
export function effectSnapshot(actor){
 const entries=[],seen=new Set();
 const source=typeof actor.allApplicableEffects==='function'?actor.allApplicableEffects():actor.effects??[];
 for(const e of source){if(!e||seen.has(e.uuid??e.id))continue;seen.add(e.uuid??e.id);
 const duration=e.duration??{},remaining=Number.isFinite(duration.remaining)?duration.remaining:null;
 entries.push({name:e.name||'Effet',img:e.img||e.icon||'icons/svg/aura.svg',disabled:e.disabled===true,suppressed:e.isSuppressed===true,temporary:e.isTemporary===true,duration:remaining===null?null:{remaining,units:duration.units??'',label:duration.label??''},changes:Array.from(e.changes??[],c=>({key:String(c.key??''),value:String(c.value??'')}))});}
 return {entries,statuses:[...(actor.statuses??[])].map(String)};
}
