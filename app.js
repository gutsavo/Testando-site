const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const stacks = {
  LX: [
    {code:"LX 001",name:"Luz geral azul",detail:"Aplicar azul no grupo Palco.",duration:"2 s",target:"Palco"},
    {code:"LX 002",name:"Blackout",detail:"Apagar os fixtures controlados.",duration:"0.5 s",target:"Todos"},
    {code:"LX 003",name:"Foco central",detail:"Foco branco quente no centro.",duration:"1.5 s",target:"Fixture individual"}
  ],
  SC: [
    {code:"SC 001",name:"Preparar cortina",detail:"Maincurtain no Preset A.",duration:"5 s",target:"Maincurtain · Preset A"},
    {code:"SC 002",name:"Revelar cenário",detail:"Maincurtain no Preset B.",duration:"5 s",target:"Maincurtain · Preset B"},
    {code:"SC 003",name:"Retorno",detail:"Maincurtain no Preset C.",duration:"4 s",target:"Maincurtain · Preset C"}
  ],
  AU: [
    {code:"AU 001",name:"Abertura",detail:"Reproduzir áudio de abertura.",duration:"Até terminar",target:"Audio asset"},
    {code:"AU 002",name:"Transição",detail:"Reproduzir áudio de transição.",duration:"Até terminar",target:"Audio asset"}
  ]
};
const state = {index:{LX:0,SC:0,AU:0},done:{LX:new Set(),SC:new Set(),AU:new Set()},held:{LX:false,SC:false,AU:false},logs:[],audio:[]};
let dialogType = "LX", selectedPreset = "Preset A", selectedKind = "Cenários";
const names = {dashboard:"Dashboard",show:"Show Control",lighting:"Lighting Console",scenery:"Scenery Console",audio:"Audio Console",servers:"Servers",admin:"Administration"};
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function goPage(p){$$(".page").forEach(x=>x.classList.toggle("active",x.id==="page-"+p));$$(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.page===p));$("#pageTitle").textContent=names[p];$("#crumb").textContent=p==="dashboard"?"OVERVIEW":p.toUpperCase();$("#sidebar").classList.remove("open")}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>goPage(b.dataset.page)));
$$("[data-go-page]").forEach(b=>b.addEventListener("click",()=>goPage(b.dataset.goPage)));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
function log(msg){state.logs.unshift({msg,time:new Date().toLocaleTimeString("pt-BR")});state.logs=state.logs.slice(0,8);$("#activityLog").innerHTML=state.logs.map(x=>`<div class="log-item"><span class="dot"></span><div><b>${escapeHtml(x.msg)}</b><small>${x.time} · demonstração local</small></div></div>`).join("")}
function renderStack(key){
 const el=$("#list"+key), items=stacks[key], idx=state.index[key];
 el.innerHTML=items.map((c,i)=>`<button class="cue-row ${i===idx?"selected":""} ${state.done[key].has(i)?"done":""}" data-select="${key}:${i}"><span class="cue-code">${c.code}</span><span><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.detail)}</small></span><span class="cue-state">${state.done[key].has(i)?"✓":i===idx?"● SELECTED":""}</span></button>`).join("");
 el.querySelectorAll("[data-select]").forEach(b=>b.addEventListener("click",()=>{const [k,n]=b.dataset.select.split(":");state.index[k]=Number(n);renderAll()}));
 $("#state"+key).textContent=state.held[key]?"HOLD · sequência pausada":state.done[key].has(idx)?"Cue concluída · aguardando GO":"Pronta para GO";
}
function renderMonitor(key){
 const list=$("#monitor"+key+"List"),items=stacks[key],idx=state.index[key];
 list.innerHTML=items.map((c,i)=>`<div class="cue-row ${i===idx?"selected":""} ${state.done[key].has(i)?"done":""}"><span class="cue-code">${c.code}</span><span><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.detail)}</small></span><span class="cue-state">${state.done[key].has(i)?"✓":i===idx?"● NEXT":""}</span></div>`).join("");
 $("#monitor"+key).textContent=state.done[key].has(idx)?"Concluída":"Aguardando";
 $("#monitor"+key+"Next").textContent="Próxima: "+(items[idx]?.code||"Fim da fila");
}
function renderAudio(){const el=$("#audioLibrary");el.innerHTML=state.audio.length?state.audio.map(a=>`<div class="cue-row"><span class="cue-code">♫</span><span><b>${escapeHtml(a.name)}</b><small>Asset ID: ${escapeHtml(a.id)}</small></span></div>`).join(""):'<div class="empty-state">Adicione os assets de áudio que serão usados.</div>'}
function renderAll(){
 ["LX","SC","AU"].forEach(k=>{renderStack(k);renderMonitor(k)});
 $("#statLX").textContent=stacks.LX.length.toString().padStart(2,"0");$("#statSC").textContent=stacks.SC.length.toString().padStart(2,"0");$("#statAU").textContent=stacks.AU.length.toString().padStart(2,"0");
 renderAudio();
}
function fire(key){
 if(state.held[key]){toast("Sequência em HOLD.");return}
 const i=state.index[key], cue=stacks[key][i];
 if(!cue){toast("Fim da sequência "+key+".");return}
 if(state.done[key].has(i)){toast("Cue já concluída. Use BACK ou RESET.");return}
 state.done[key].add(i);log(`${cue.code} · ${cue.name} [${key}]`);
 toast(`${cue.code} executada apenas na simulação local.`);
 if(i<stacks[key].length-1)state.index[key]=i+1;
 renderAll();
}
function back(key){if(state.index[key]>0){state.index[key]--;renderAll()}else toast("Primeira cue da sequência.");}
function reset(key){state.index[key]=0;state.done[key].clear();state.held[key]=false;renderAll();toast("Sequência "+key+" reiniciada.")}
["LX","SC","AU"].forEach(k=>{
 $("#go"+k).addEventListener("click",()=>fire(k));
 $("#back"+k).addEventListener("click",()=>back(k));
 $("#reset"+k).addEventListener("click",()=>reset(k));
});
function nextCode(key){return `${key} ${String(Math.max(0,...stacks[key].map(x=>Number(x.code.split(" ")[1])))+1).padStart(3,"0")}`}
function openDialog(key){dialogType=key;$("#dialogTitle").textContent="Nova cue "+key;$("#cueName").value="";$("#cueDescription").value="";$("#cueDialog").showModal()}
$("#addLX").addEventListener("click",()=>openDialog("LX"));$("#addSC").addEventListener("click",()=>openDialog("SC"));$("#addAU").addEventListener("click",()=>openDialog("AU"));
$("#cueForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#cueName").value.trim();if(!name)return;const key=dialogType;stacks[key].push({code:nextCode(key),name,detail:$("#cueDescription").value.trim()||"Cue criada pelo operador.",duration:"A configurar",target:"A configurar"});$("#cueDialog").close();log("Nova cue "+key+" · "+name);renderAll();toast("Cue adicionada à sequência "+key+".")});
$$(".tab").forEach(b=>b.addEventListener("click",()=>{$$(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");selectedKind=b.dataset.kind;const opts={Cenários:["Maincurtain","CenarioPrincipal","Backdrop"],Aéreo:["Maincurtain","FlyRail","PortalAereo"],Chão:["PisoCentral","CarroCenario","Plataforma"],Lifts:["Lift01","Lift02","ElevadorCenario"]};$("#scObject").innerHTML=opts[selectedKind].map(x=>`<option>${x}</option>`).join("");}));
$("#presetList").querySelectorAll(".preset").forEach(b=>b.addEventListener("click",()=>{$("#presetList").querySelectorAll(".preset").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");selectedPreset=b.dataset.preset}));
$("#goScenery").addEventListener("click",()=>{log(`SC manual · ${$("#scObject").value} → ${selectedPreset} · ${$("#scDuration").value}s · ${$("#scEnvironment").value}`);toast("Movimento simulado. Ainda sem conexão com Roblox.")});
$("#recordLX").addEventListener("click",()=>{const c=stacks.LX;const code=nextCode("LX");c.push({code,name:"Estado LX gravado",detail:`${$("#lxTarget").value} · cor ${$("#lxColor").value} · intensidade ${$("#lxIntensity").value}%`,duration:$("#lxFade").value+" s",target:$("#lxTarget").value});log(code+" gravada a partir do estado atual");renderAll();toast(code+" adicionada à sequência LX.")});
$("#addAudio").addEventListener("click",()=>{const name=$("#audioName").value.trim(),id=$("#audioId").value.trim();if(!name||!id){toast("Informe nome e Asset ID.");return}state.audio.push({name,id});$("#audioName").value="";$("#audioId").value="";renderAudio();log("Áudio adicionado à biblioteca · "+name);toast("Áudio adicionado.")});
renderAll();
