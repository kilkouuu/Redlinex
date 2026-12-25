import {getState,update,updateState,exportState,importState,resetState} from "./modules/storage.js";
import {renderDashboard,renderJournal,renderLibrary,setView,el,toast,showExercise} from "./modules/ui.js";
import {bindSession,openSession} from "./modules/session.js";
import {makePlan} from "./modules/planner.js";
import {EXERCISES} from "./data/exercises.js";
import {initCloud,cloudConfigured,currentUser,signIn,signUp,pushCloud,pullCloud} from "./modules/cloud.js";
let cloudReady=false;
function download(name,content){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type:"application/json"}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function refresh(){renderDashboard();renderJournal();renderLibrary()}
function visit(){
 const today=new Date().toISOString().slice(0,10),s=getState();
 if(s.lastVisit&&s.lastVisit!==today){const prev=new Date(s.lastVisit+"T12:00:00"),now=new Date(today+"T12:00:00"),gap=Math.round((now-prev)/86400000);if(gap>1)toast(`Ты вернулась после перерыва в ${gap-1} дн. Ничего наверстывать не нужно.`)}
 update(st=>{st.lastVisit=today;if(!st.visits)st.visits=[];if(!st.visits.includes(today))st.visits.push(today)});
}
function bindNav(){document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>{setView(b.dataset.nav);if(b.dataset.nav==="workout"&&getState().currentPlan)openSession()}))}
function bindOnboarding(){
 el("#start-onboarding").onclick=()=>el("#onboarding-dialog").showModal();el("#edit-profile").onclick=()=>el("#onboarding-dialog").showModal();
 el("#onboarding-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const profile=Object.fromEntries(f.entries());for(const k of ["pushups","squats","plank"])profile[k]=profile[k]===""?null:Number(profile[k]);profile.days=Number(profile.days);updateState({profile});el("#onboarding-dialog").close();refresh();toast("Профиль сохранён. Теперь можно подготовить план.");});
}
function bindDashboardAction(){
 el("#main-action").onclick=()=>{
  const s=getState();
  if(!s.profile){el("#onboarding-dialog").showModal();return}
  if(!s.currentPlan)makePlan();
  setView("workout");
  openSession();
  refresh();
 };
}
function bindMisc(){
 document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>el("#"+b.dataset.close).close()));
 el("#exercise-search").addEventListener("input",renderLibrary);el("#category-filter").addEventListener("change",renderLibrary);
 el("#exercise-library").addEventListener("click",e=>{const card=e.target.closest("[data-exercise]");if(card)showExercise(EXERCISES.find(x=>x.id===card.dataset.exercise))});
 el("#export-data").onclick=el("#backup-button").onclick=()=>download(`redline-backup-${new Date().toISOString().slice(0,10)}.json`,exportState());
 el("#import-file").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{importState(JSON.parse(await file.text()));refresh();toast("Резервная копия восстановлена.")}catch(err){toast(err.message||"Не удалось импортировать файл.")}e.target.value=""});
 el("#reset-data").onclick=()=>{if(confirm("Удалить все локальные данные Redline? Сначала скачай резервную копию, если она нужна.")){resetState();refresh();toast("Локальные данные сброшены.")}};
 el("#account-button").onclick=()=>el("#login-dialog").showModal();el("#login-button").onclick=()=>el("#login-dialog").showModal();
 el("#register-button").addEventListener("click",async()=>{const f=new FormData(el("#login-form")),msg=el("#auth-message");msg.textContent="Создаём аккаунт...";try{const result=await signUp(f.get("email"),f.get("password"));if(!result.user||!result.session){msg.textContent="Аккаунт создан. Подтверди email, затем войди.";return}const remote=await pullCloud();if(!remote)await pushCloud(getState());msg.textContent="Аккаунт создан и подключён.";setCloudLabel();refresh()}catch(err){msg.textContent=err.message}});
 el("#login-form").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget),msg=el("#auth-message");msg.textContent="Подключаемся...";try{let u=await signIn(f.get("email"),f.get("password"));if(!u){msg.textContent="Проверь почту: возможно, нужно подтвердить регистрацию.";return}const remote=await pullCloud();if(remote){if(confirm("В облаке найдены данные. Заменить ими локальные данные?"))importState(remote);else await pushCloud(getState())}else await pushCloud(getState());msg.textContent="Синхронизация включена.";setCloudLabel();refresh();toast("Облачный аккаунт подключён.")}catch(err){msg.textContent=err.message}});
}
function setCloudLabel(){const online=!!currentUser();el("#sync-dot").classList.toggle("online",online);el("#sync-label").textContent=online?"Облако подключено":"Локальный режим";el("#cloud-status").textContent=online?`Подключено: ${currentUser().email}`:cloudConfigured()?"Настроено, вход не выполнен":"Не настроена — см. README";}
async function main(){
 bindNav();bindOnboarding();bindDashboardAction();bindMisc();bindSession();visit();refresh();
 const result=await initCloud();cloudReady=result.configured;setCloudLabel();
 if(cloudReady&&currentUser()){try{const remote=await pullCloud();if(remote&&(!getState().sessions.length||confirm("Найдены данные в облаке. Загрузить их?")))importState(remote);refresh()}catch(e){console.warn(e)}}
 let syncTimer;window.addEventListener("redline:change",()=>{if(!currentUser())return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>pushCloud(getState()).catch(e=>{console.warn(e);toast("Не удалось синхронизировать. Проверь интернет.")}),1200)});
 if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(console.warn));
}
main();
