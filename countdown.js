const end = Date.now() + 60*60*1000;
const el = document.getElementById("countdown");
function fmt(n){return String(n).padStart(2,'0')}
const timer = setInterval(()=>{
  const diff = Math.max(0, end - Date.now());
  const d=Math.floor(diff/(1000*60*60*24));
  const h=Math.floor((diff%(1000*60*60*24))/(1000*60*60));
  const m=Math.floor((diff%(1000*60*60))/(1000*60));
  const s=Math.floor((diff%(1000*60))/1000);
  if(diff<=0){ clearInterval(timer); el.textContent = "Launching Soon"; return; }
  el.textContent = `${fmt(d)}d : ${fmt(h)}h : ${fmt(m)}m : ${fmt(s)}s`;
}, 250);