import { MINES } from '@/app/demo/_data/mines';
import type { AtlasConfig, Site } from './model';
export const config:AtlasConfig={name:'MotherLode CMI',kind:'mine',unit:'Redig potential',region:'Golden–Nederland corridor',accent:'#deb66b',featured:'lamartine',caption:'Lamartine Mine, Colorado',preview:'Predicted Ge · 12–40 g/t',bands:[{name:'High',color:'#77d4a0'},{name:'Medium',color:'#e4b466'},{name:'Lower',color:'#a7bac3'}]};
export const sites:Site[]=MINES.map(m=>{
  const bycatch=(m.critical_minerals_bycatch||[]).map(v=>({name:v.split(' (')[0],text:v+' · predicted bycatch. This demo record does not report a confidence interval.'}));
  return {id:m.id,name:m.name,lat:m.lat,lng:m.lng,place:m.town,group:'Front Range',formation:m.geological_formation,
    score:m.redig_potential_score,band:m.redig_potential_score>=80?'High':m.redig_potential_score>=60?'Medium':'Lower',
    facts:[['Primary commodity',m.commodity_primary],['Operating period',m.operational_period],['Geology',m.geological_formation]],
    evidence:[...bycatch,{name:m.commodity_primary+' · estimated remaining grade',text:[m.estimated_remaining_grade_low,m.estimated_remaining_grade_high].join(' to ')+' · representative site estimate.'},{name:'Site record',text:m.close_reason}]};
});
