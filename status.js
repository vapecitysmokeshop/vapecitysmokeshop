function isOpenNow(){
  const now = new Date();
  const day = now.getDay();
  const minutes = now.getHours()*60 + now.getMinutes();
  const ranges = {
    0: [[10*60, 22*60]],
    1: [[9*60, 22*60]],
    2: [[9*60, 22*60]],
    3: [[9*60, 22*60]],
    4: [[9*60, 22*60]],
    5: [[9*60, 22*60]],
    6: [[9*60, 22*60]]
  };
  const spans = ranges[day] || [];
  return spans.some(([s,e]) => minutes>=s && minutes<=e);
}
function renderStatus(){
  const el = document.getElementById("openStatus");
  if(!el) return;
  const open = isOpenNow();
  el.textContent = open ? "Open Now" : "Closed Now";
  el.className = "status " + (open ? "open" : "closed");
}
setInterval(renderStatus, 30000);
window.addEventListener("DOMContentLoaded", renderStatus);