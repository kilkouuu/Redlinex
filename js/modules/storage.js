const KEY = "redline.v1";
const defaults = {profile:null, sessions:[], activity:[], visits:[], currentPlan:null, lastVisit:null, streak:0, settings:{}, schema:1};
export function loadState(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return structuredClone(defaults)}}
let state=loadState();
export function getState(){return state}
export function saveState(){localStorage.setItem(KEY,JSON.stringify(state));window.dispatchEvent(new CustomEvent("redline:change",{detail:state}));}
export function updateState(patch){state={...state,...patch};saveState();return state}
export function update(mutator){mutator(state);saveState();return state}
export function exportState(){return JSON.stringify({...state,exportedAt:new Date().toISOString(),app:"Redline"},null,2)}
export function importState(data){if(!data||data.app!=="Redline"||!Array.isArray(data.sessions)||!Array.isArray(data.activity))throw new Error("Это не резервная копия Redline.");state={...defaults,...data};saveState()}
export function resetState(){state=structuredClone(defaults);saveState()}
