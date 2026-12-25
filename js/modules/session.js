import {getState,update} from "./storage.js";
import {getExercise,getTypeName} from "./planner.js";
import {el,toast,renderDashboard,renderJournal} from "./ui.js";
let index=0,timer=null,remaining=0,running=false;
const fmt=n=>`${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
function plan(){return getState().currentPlan}
export function openSession(){if(!plan())return;index=plan().items.findIndex(i=>i.status==="pending");if(index<0)index=0;renderCurrent()}
function renderCurrent(){
 const p=plan();if(!p)return;
 if(index>=p.items.length){finishSession();return}
 const item=p.items[index],e=getExercise(item.id);if(!e)return;
 el("#workout-empty").classList.add("hidden");el("#workout-active").classList.remove("hidden");
 el("#session-kind").textContent=p.title.toUpperCase();el("#session-progress").textContent=`${index+1} / ${p.items.length}`;el("#session-progress-bar").style.width=`${(index/p.items.length)*100}%`;
 el("#exercise-category").textContent=e.category.toUpperCase();el("#exercise-name").textContent=e.name;el("#exercise-dose").textContent=e.kind==="time"?`${e.seconds} секунд · один спокойный интервал`:`${e.sets} подхода · ${e.reps} повторений`;
 el("#exercise-level").textContent=e.level===1?"НАЧАЛЬНЫЙ":"СРЕДНИЙ";el("#exercise-cue").textContent=e.cue;el("#warning-text").textContent=e.warning;el("#exercise-warning").classList.remove("hidden");
 const stage=el("#media-stage");stage.innerHTML=e.video?`<video src="${e.video}" autoplay muted loop playsinline controls></video>`:`<div class="demo-placeholder"><span class="demo-orbit"></span><b>VIDEO SOON</b><small>Для этого движения ещё не добавлен проверенный видеоролик.</small></div>`;
 el("#timer-box").classList.toggle("hidden",e.kind!=="time");remaining=e.seconds||0;stopTimer();el("#timer-display").textContent=fmt(remaining);el("#timer-toggle").textContent="Старт";
 el("#set-controls").classList.toggle("hidden",e.kind==="time");el("#sets-list").innerHTML=(item.sets||[]).map((done,i)=>`<div class="set-row"><label><input type="checkbox" data-set="${i}" ${done?"checked":""}> Подход ${i+1}</label><span>${e.reps}</span></div>`).join("");
 el("#session-list").innerHTML=p.items.map((it,i)=>`<div class="session-item ${i===index?"current":""} ${it.status==="done"?"done":""}"><span>${String(i+1).padStart(2,"0")}</span><span>${getExercise(it.id)?.name||it.id}</span></div>`).join("");
}
function stopTimer(){if(timer)clearInterval(timer);timer=null;running=false}
function startTimer(){if(running){stopTimer();el("#timer-toggle").textContent="Продолжить";return}running=true;el("#timer-toggle").textContent="Пауза";timer=setInterval(()=>{remaining--;el("#timer-display").textContent=fmt(remaining);if(remaining<=0){stopTimer();el("#timer-toggle").textContent="Готово";toast("Время интервала закончилось. Отметь упражнение, если готова.")}},1000)}
function saveItem(status){const p=plan();if(!p)return;const item=p.items[index];item.status=status;update(s=>{s.currentPlan=p});}
function next(){stopTimer();index++;if(index>=plan().items.length)finishSession();else renderCurrent()}
export function bindSession(){
 el("#prepare-workout").addEventListener("click",()=>{if(!getState().profile){el("#onboarding-dialog").showModal();return}import("./planner.js").then(m=>{m.makePlan();openSession()}).catch(err=>{console.error(err);toast("Не удалось подготовить тренировку. Проверь консоль браузера.")})});
 el("#complete-exercise").addEventListener("click",()=>{const p=plan(),item=p?.items[index];if(!item)return;const e=getExercise(item.id);if(e.kind==="sets"&&item.sets.some(x=>!x)){if(!confirm("Не все подходы отмечены. Сохранить упражнение как сокращённое?"))return;saveItem("partial")}else saveItem("done");next()});
 el("#skip-exercise").addEventListener("click",()=>{if(!confirm("Отметить упражнение как пропущенное?"))return;saveItem("skipped");next()});
 el("#timer-toggle").addEventListener("click",startTimer);el("#timer-reset").addEventListener("click",()=>{stopTimer();remaining=getExercise(plan().items[index].id).seconds;el("#timer-display").textContent=fmt(remaining);el("#timer-toggle").textContent="Старт"});
 el("#sets-list").addEventListener("change",ev=>{if(!ev.target.matches("[data-set]"))return;const p=plan(),i=Number(ev.target.dataset.set);p.items[index].sets[i]=ev.target.checked;update(s=>{s.currentPlan=p})});
 el("#finish-session").addEventListener("click",()=>{if(confirm("Завершить и сохранить текущую тренировку?"))finishSession()});
}
export function finishSession(){
 stopTimer();const p=plan();if(!p)return;
 const record={...p,items:p.items.map(i=>({...i,sets:[...(i.sets||[])]})),status:"complete",finishedAt:new Date().toISOString()};
 update(s=>{s.sessions.push(record);const today=new Date().toISOString().slice(0,10);if(!s.activity.includes(today))s.activity.push(today);s.currentPlan=null});
 el("#workout-active").classList.add("hidden");el("#workout-empty").classList.remove("hidden");el("#workout-empty h2").textContent="Тренировка сохранена";el("#workout-empty p").textContent="Хорошая работа. Восстановление — тоже часть прогресса.";renderDashboard();renderJournal();toast("Тренировка сохранена в дневнике.");
}
