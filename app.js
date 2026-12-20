const STORE_KEY = "my-life-hq-v1";
const defaults = {tasks:[], goals:[], entries:[], folders:[], intention:"", planner:[]};
let data = {...defaults, ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}")};
const $ = id => document.getElementById(id);
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(data)); render(); }
function escapeHTML(value){return String(value).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function makeItem(text, action, done=false){const li=document.createElement("li"); if(done)li.classList.add("done"); li.innerHTML=`<span class="item-text">${escapeHTML(text)}</span><button class="item-action" aria-label="${action==='task'?'Mark complete':'Delete'}">${action==='task'?(done?'↶':'✓'):'×'}</button>`;li.querySelector("button").addEventListener("click",()=>{if(action==="task"){const item=data.tasks.find(x=>x.text===text);if(item)item.done=!item.done;}else{data.goals=data.goals.filter(x=>x!==text);}save();});return li;}
function render(){
  $("task-count").textContent=data.tasks.filter(x=>!x.done).length;
  $("goal-count").textContent=data.goals.length;
  $("entry-count").textContent=data.entries.length;
  $("task-list").innerHTML="";data.tasks.slice(0,5).forEach(t=>$("task-list").append(makeItem(t.text,"task",t.done)));
  $("planner-list").innerHTML="";data.planner.forEach((p,i)=>{const li=document.createElement("li");li.innerHTML=`<span class="item-text">${escapeHTML(p.text)} <small>· ${escapeHTML(p.date)}</small></span><button class="item-action" aria-label="Delete reminder">×</button>`;li.querySelector("button").onclick=()=>{data.planner.splice(i,1);save();};$("planner-list").append(li);});
  $("goal-list").innerHTML="";data.goals.forEach(g=>$("goal-list").append(makeItem(g,"goal")));
  $("journal-list").innerHTML="";data.entries.slice().reverse().forEach((e,i)=>{const card=document.createElement("article");card.className="journal-card";card.innerHTML=`<small>${escapeHTML(e.date)}</small><h3>${escapeHTML(e.title)}</h3><p>${escapeHTML(e.body)}</p><button class="item-action">Delete entry</button>`;card.querySelector("button").onclick=()=>{data.entries.splice(data.entries.length-1-i,1);save();};$("journal-list").append(card);});
  $("folder-list").innerHTML="";data.folders.forEach((f,i)=>{const card=document.createElement("div");card.className="folder-card";card.innerHTML=`<span>▤</span>${escapeHTML(f)}<button class="item-action" style="float:right">×</button>`;card.querySelector("button").onclick=()=>{data.folders.splice(i,1);save();};$("folder-list").append(card);});
  $("intention").value=data.intention;
}
document.querySelectorAll(".nav-link").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.page)));
document.querySelectorAll("[data-go]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.go)));
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));const titles={home:"Welcome home",planner:"Your planner",goals:"Goals & dreams",journal:"Your journal",folders:"My folders",wellness:"Wellness & reset"};$("page-title").textContent=titles[name]||"My Life HQ";window.scrollTo({top:0,behavior:"smooth"});}
$("task-form").addEventListener("submit",e=>{e.preventDefault();data.tasks.push({text:$("task-input").value.trim(),done:false});$("task-input").value="";save();});
$("planner-form").addEventListener("submit",e=>{e.preventDefault();data.planner.push({text:$("planner-task").value.trim(),date:$("planner-date").value});$("planner-task").value="";save();});
$("goal-form").addEventListener("submit",e=>{e.preventDefault();data.goals.push($("goal-input").value.trim());$("goal-input").value="";save();});
$("journal-form").addEventListener("submit",e=>{e.preventDefault();data.entries.push({title:$("journal-title").value.trim(),body:$("journal-text").value.trim(),date:new Date().toLocaleDateString()});$("journal-title").value="";$("journal-text").value="";save();});
$("folder-form").addEventListener("submit",e=>{e.preventDefault();data.folders.push($("folder-input").value.trim());$("folder-input").value="";save();});
$("save-intention").addEventListener("click",()=>{data.intention=$("intention").value;$("intention-status").textContent="Saved ♡";localStorage.setItem(STORE_KEY,JSON.stringify(data));});
$("theme-toggle").addEventListener("click",()=>document.body.classList.toggle("dark"));
const now=new Date();$("today-date").textContent=now.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});$("today-label").textContent=now.toLocaleDateString(undefined,{weekday:"long"}).toUpperCase()+" · YOUR PERSONAL SPACE";$("planner-date").value=now.toISOString().slice(0,10);
render();