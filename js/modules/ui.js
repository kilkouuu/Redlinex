import {EXERCISES} from "../data/exercises.js";
import {getState} from "./storage.js";
import {getTypeName} from "./planner.js";
const $=s=>document.querySelector(s);
export const el=$;
export function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
export function setView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${name}`));document.querySelectorAll(".nav-link").forEach(v=>v.classList.toggle("active",v.dataset.nav===name));}
export function renderDashboard(){
 const s=getState(),today=new Date(),date=today.toISOString().slice(0,10),days=new Set(s.visits||[]);
 $("#today-label").textContent=today.toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});
 $("#sessions-value").textContent=s.sessions.length;
 const streak=calcStreak(s.visits||[]);$("#streak-value").innerHTML=`${streak} <small>дней</small>`;$("#streak-note").textContent=streak?"Продолжай в комфортном ритме":"Серия начнётся с отметки активности";
 let count=0;for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);if(days.has(d.toISOString().slice(0,10)))count++}
 $("#week-value").innerHTML=`${count} <small>/ 7</small>`;
 $("#onboarding-banner").classList.toggle("hidden",!!s.profile);
 const plan=s.currentPlan;
 $("#next-title").textContent=plan?plan.title:(s.profile?"План на сегодня готовится":"Сначала познакомимся");
 $("#next-description").textContent=plan?`${plan.items.length} упражнений · домашний формат`:(s.profile?"Подготовь следующую тренировку, когда будешь готова.":"Заполни вводные данные, чтобы подобрать спокойный старт.");
 $("#next-meta").textContent=plan?`${plan.items.filter(i=>i.status==="done").length}/${plan.items.length} упражнений выполнено`:"Без оборудования · с восстановлением";
 $("#main-action").textContent=plan?"Открыть тренировку →":(s.profile?"Подготовить план →":"Настроить профиль →");
 renderCalendar();
 $("#profile-summary").innerHTML=s.profile?`Опыт: ${escapeHtml(s.profile.experience)}<br>Дней в неделю: ${s.profile.days}<br>Оборудование: ${escapeHtml(s.profile.equipment)}<br><br>${escapeHtml(s.profile.notes||"Дополнительных заметок нет.")}`:"Вводные данные ещё не заполнены.";
}
function calcStreak(arr){const set=new Set(arr),d=new Date();let key=d.toISOString().slice(0,10);if(!set.has(key)){d.setDate(d.getDate()-1);key=d.toISOString().slice(0,10);if(!set.has(key))return 0}let n=0;while(set.has(key)){n++;d.setDate(d.getDate()-1);key=d.toISOString().slice(0,10)}return n}
function renderCalendar(){const d=new Date(),y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,total=new Date(y,m+1,0).getDate(),s=getState(),activity=new Set(s.activity);$("#month-label").textContent=d.toLocaleDateString("ru-RU",{month:"long",year:"numeric"});const grid=$("#calendar-grid");grid.innerHTML="";for(let i=0;i<first;i++){const x=document.createElement("span");grid.append(x)}for(let day=1;day<=total;day++){const date=`${y}-${String(m+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`,b=document.createElement("button");b.textContent=day;if(date===d.toISOString().slice(0,10))b.classList.add("today");if(activity.has(date))b.classList.add("done");else if(date<d.toISOString().slice(0,10))b.classList.add("missed");b.title=activity.has(date)?"Была активность":date<d.toISOString().slice(0,10)?"День без отметки":"Сегодня или будущая дата";grid.append(b)}}
export function renderJournal(){const s=getState(),root=$("#journal-list");$("#journal-count").textContent=`${s.sessions.length} записей`;if(!s.sessions.length){root.innerHTML='<p class="muted">Пока записей нет. Первая тренировка появится здесь.</p>';return}root.innerHTML=s.sessions.slice().reverse().map(x=>`<div class="journal-entry"><div><strong>${escapeHtml(x.title||getTypeName(x.type))}</strong><p>${new Date(x.date+"T12:00:00").toLocaleDateString("ru-RU")} · ${(x.items||[]).filter(i=>i.status==="done").length}/${(x.items||[]).length} выполнено</p><p>${(x.items||[]).filter(i=>i.status!=="done").map(i=>escapeHtml(EXERCISES.find(e=>e.id===i.id)?.name||i.id)+(i.status==="skipped"?" (пропущено)":" (сокращено)")).join(" · ")||"Все упражнения отмечены"}</p></div><span class="journal-status">${x.status==="complete"?"ЗАВЕРШЕНО":"СОХРАНЕНО"}</span></div>`).join("")}
export function renderLibrary(){const q=$("#exercise-search").value.toLowerCase(),cat=$("#category-filter").value;const list=EXERCISES.filter(e=>(cat==="all"||e.category===cat)&&(e.name.toLowerCase().includes(q)||e.muscles.join(" ").includes(q)));$("#exercise-library").innerHTML=list.map(e=>`<article class="exercise-card" data-exercise="${e.id}"><p class="eyebrow">${categoryName(e.category)}</p><h3>${escapeHtml(e.name)}</h3><p>${escapeHtml(e.muscles.join(" · "))}</p><footer><span>${e.level===1?"НАЧАЛЬНЫЙ":"СРЕДНИЙ"}</span><span>${e.kind==="time"?`${e.seconds} СЕК`:`${e.sets} ПОДХОДА`}</span></footer></article>`).join("")||'<p class="muted">Ничего не найдено.</p>'}
export function showExercise(e){$("#exercise-detail").innerHTML=`<div class="exercise-detail"><p class="eyebrow">${categoryName(e.category)}</p><h2>${escapeHtml(e.name)}</h2><p>${escapeHtml(e.cue)}</p><div class="detail-warning">${escapeHtml(e.warning)}</div><p><b>Нагрузка:</b> ${e.kind==="time"?`${e.seconds} секунд в комфортном темпе`:`${e.sets} подхода · ${e.reps}`}</p><p class="muted">Видеофайл пока не прикреплён. Не выполняй упражнение только по названию — сначала изучи технику.</p></div>`;$("#exercise-dialog").showModal()}
function categoryName(c){return ({upper:"ВЕРХ ТЕЛА",lower:"НОГИ И ЯГОДИЦЫ",core:"КОРПУС",mobility:"ПОДВИЖНОСТЬ",cardio:"ВЫНОСЛИВОСТЬ"})[c]||c}
function escapeHtml(x=""){return String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
