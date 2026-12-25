import {EXERCISES} from "../data/exercises.js";
import {getState,update} from "./storage.js";
const TYPES = [
 {id:"full",name:"Full Body",desc:"Спокойная общая подготовка",cats:["upper","lower","core","mobility"]},
 {id:"mobility",name:"Mobility & Yoga",desc:"Подвижность, баланс и восстановление",cats:["mobility","core"]},
 {id:"lower",name:"Ноги и ягодицы",desc:"Нижняя часть тела и устойчивость",cats:["lower","core","mobility"]},
 {id:"upper",name:"Верх тела",desc:"Грудь, плечи, руки и верх спины",cats:["upper","core","mobility"]},
 {id:"cardio",name:"Лёгкая выносливость",desc:"Движение в разговорном темпе",cats:["cardio","mobility","core"]}
];
const pick=(arr,n)=>arr.slice().sort(()=>Math.random()-.5).slice(0,n);
export function makePlan(){
 const s=getState(), profile=s.profile||{experience:"beginner",days:3};
 const recent=s.sessions.slice(0,2).map(x=>x.type);
 let pool=TYPES.filter(t=>!recent.includes(t.id));
 if(!pool.length)pool=TYPES.filter(t=>t.id!==(recent[0]||""));
 const type=pick(pool,1)[0]||TYPES[0];
 const previousIds=new Set(s.sessions.slice(0,3).flatMap(x=>(x.items||[]).map(i=>i.id)));
 const maxLevel=profile.experience==="regular"?2:1;
 let candidates=EXERCISES.filter(e=>type.cats.includes(e.category)&&e.level<=maxLevel&&!previousIds.has(e.id));
 if(candidates.length<4)candidates=EXERCISES.filter(e=>type.cats.includes(e.category)&&e.level<=maxLevel);
 const chosen=pick(candidates, type.id==="full"?5:4);
 const items=chosen.map(e=>({id:e.id,status:"pending",sets:Array.from({length:e.sets||1},()=>false)}));
 const plan={id:crypto.randomUUID(),date:new Date().toISOString().slice(0,10),type:type.id,title:type.name,description:type.desc,items};
 update(st=>{st.currentPlan=plan});
 return plan;
}
export function getExercise(id){return EXERCISES.find(e=>e.id===id)}
export function getTypeName(id){return TYPES.find(t=>t.id===id)?.name||"Тренировка"}
