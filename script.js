const state = { checks: 0, strong: 0, alerts: 0, activity: [] };
const views = ["dashboard", "analyzer", "search", "activity", "settings"];
const resources = [
  {title:"Create a strong password",desc:"Use a long, unique passphrase and avoid reusing passwords across services.",tags:"password strong passphrase"},
  {title:"Recognise phishing messages",desc:"Check the sender, avoid unexpected links, and verify requests through an official channel.",tags:"phishing email scam link"},
  {title:"Turn on multi-factor authentication",desc:"Add a second verification method to important accounts where it is supported.",tags:"mfa 2fa authentication security"},
  {title:"Back up important files",desc:"Keep protected backups and test that you can restore them.",tags:"backup restore files"},
  {title:"Keep devices updated",desc:"Install operating-system and app updates from official sources.",tags:"update device software"}
];
const $ = id => document.getElementById(id);
function showView(name) {
  views.forEach(v => $(v+"View").classList.toggle("hidden", v !== name));
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  $("pageTitle").textContent = ({dashboard:"Dashboard",analyzer:"Security analyser",search:"Resource search",activity:"Activity",settings:"Settings"})[name];
  if(name==="activity") renderActivity();
  if(name==="search") renderResources();
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
function log(message){state.activity.unshift({message,time:new Date().toLocaleTimeString()});renderActivity();}
function updateStats(){$("checkCount").textContent=state.checks;$("strongCount").textContent=state.strong;$("alertCount").textContent=state.alerts;}
$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
$("year").textContent=new Date().getFullYear();
$("loginForm").addEventListener("submit",e=>{e.preventDefault();$("loginView").classList.add("hidden");$("dashboardView").classList.remove("hidden");log("Opened demo workspace");});
$("logoutBtn").addEventListener("click",()=>{$("loginView").classList.remove("hidden");views.forEach(v=>$(v+"View").classList.add("hidden"));});
$("togglePassword").addEventListener("click",()=>{const p=$("passwordInput");p.type=p.type==="password"?"text":"password";$("togglePassword").textContent=p.type==="password"?"Show":"Hide";});
$("analyseBtn").addEventListener("click",()=>{
  const p=$("passwordInput").value;
  if(!p){$("analysisResult").classList.remove("hidden");$("analysisResult").innerHTML="<h3>Enter a test password</h3><p>Type a password you own to check its strength.</p>";return;}
  let score=0;const checks=[p.length>=12,/[a-z]/.test(p),/[A-Z]/.test(p),/[0-9]/.test(p),/[^A-Za-z0-9]/.test(p)];
  score=checks.filter(Boolean).length;
  const common=/password|123456|qwerty|letmein|admin/i.test(p);
  if(common)score=Math.min(score,1);
  const level=score>=5?"Strong":score>=3?"Moderate":"Weak";
  const advice=[];
  if(p.length<12)advice.push("Use at least 12 characters.");
  if(!checks[2]||!checks[1])advice.push("Mix uppercase and lowercase letters.");
  if(!checks[3])advice.push("Add a number.");
  if(!checks[4])advice.push("Add a special character.");
  if(common)advice.push("Avoid common words or predictable sequences.");
  if(!advice.length)advice.push("Good result. Keep it unique and enable multi-factor authentication.");
  $("analysisResult").classList.remove("hidden");
  $("analysisResult").innerHTML=`<h3>${level} password</h3><p>Strength estimate: ${score}/5 checks passed.</p><div class="meter"><span style="width:${score*20}%"></span></div><p><b>Suggestions</b></p><p>${advice.map(x=>"• "+x).join("<br>")}</p>`;
  state.checks++;if(level==="Strong")state.strong++;else state.alerts++;updateStats();log("Completed a password strength check ("+level+").");
});
function renderResources(){
 const q=$("resourceQuery").value.toLowerCase().trim();
 const found=resources.filter(r=>(r.title+" "+r.desc+" "+r.tags).toLowerCase().includes(q));
 $("resourceResults").innerHTML=found.length?found.map(r=>`<article class="resource-item"><h3>${r.title}</h3><p>${r.desc}</p></article>`).join(""):'<p class="muted">No matching topics. Try another keyword.</p>';
}
$("resourceQuery").addEventListener("input",renderResources);
function renderActivity(){$("activityList").innerHTML=state.activity.length?state.activity.map(a=>`<div class="activity-item">${a.message}<span style="float:right">${a.time}</span></div>`).join(""):'<p class="muted">No activity yet.</p>';}
$("clearActivity").addEventListener("click",()=>{state.activity=[];renderActivity();});
$("locationToggle").addEventListener("change",e=>{log("Location permission preference set to "+(e.target.checked?"ON":"OFF")+".");if(e.target.checked){alert("Location is only a preference in this demo. No location is requested or collected.");}});
$("resetBtn").addEventListener("click",()=>{state.checks=0;state.strong=0;state.alerts=0;state.activity=[];updateStats();renderActivity();$("locationToggle").checked=false;$("passwordInput").value="";$("analysisResult").classList.add("hidden");alert("Demo data reset.");});
renderResources();updateStats();
