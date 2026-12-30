const menuButton=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");

menuButton?.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded",String(open));
});

nav?.querySelectorAll("a").forEach(link=>{
  link.addEventListener("click",()=>{
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded","false");
  });
});

// Distance cards: informational selection only. No registration or data submission.
const distanceCards=[...document.querySelectorAll(".distance-option[data-race-type][data-distance]")];
const selectionTitle=document.querySelector("#selection-result strong");
const selectionText=document.querySelector("#selection-result p");

function selectDistance(card){
  distanceCards.forEach(item=>{
    const selected=item===card;
    item.setAttribute("aria-pressed",String(selected));
    item.classList.toggle("is-selected",selected);
  });
  const type=card.dataset.raceType;
  const distance=card.dataset.distance;
  const label=distance==="21"?"Polumaraton":distance==="42"?"Maraton":distance+"K";
  if(selectionTitle) selectionTitle.textContent=type+" · "+label+" ("+distance+" km)";
  if(selectionText) selectionText.textContent="Ovo je informativni izbor. Prijave još nisu otvorene i odabir ne rezerviše mjesto.";
}

distanceCards.forEach(card=>{
  card.addEventListener("click",()=>selectDistance(card));
  card.addEventListener("keydown",event=>{
    if(event.key==="Enter"||event.key===" "){
      event.preventDefault();
      selectDistance(card);
    }
  });
});

// Countdown to the planned event date. No start time is implied.
const countdownTarget=new Date(2027,2,1,0,0,0).getTime();
const countdownNodes={
  days:document.querySelector("#count-days"),
  hours:document.querySelector("#count-hours"),
  minutes:document.querySelector("#count-minutes"),
  seconds:document.querySelector("#count-seconds")
};
function updateCountdown(){
  const remaining=countdownTarget-Date.now();
  if(remaining<=0){
    if(countdownNodes.days) countdownNodes.days.textContent="0";
    if(countdownNodes.hours) countdownNodes.hours.textContent="0";
    if(countdownNodes.minutes) countdownNodes.minutes.textContent="0";
    if(countdownNodes.seconds) countdownNodes.seconds.textContent="0";
    return;
  }
  const totalSeconds=Math.floor(remaining/1000);
  const values={
    days:Math.floor(totalSeconds/86400),
    hours:Math.floor((totalSeconds%86400)/3600),
    minutes:Math.floor((totalSeconds%3600)/60),
    seconds:totalSeconds%60
  };
  Object.entries(values).forEach(([key,value])=>{
    if(countdownNodes[key]) countdownNodes[key].textContent=String(value).padStart(2,"0");
  });
}
updateCountdown();
if(Object.values(countdownNodes).some(Boolean)) setInterval(updateCountdown,1000);

// Share event using the native share sheet when available, otherwise copy the page URL.
const shareButton=document.querySelector("#share-event");
const toolFeedback=document.querySelector("#tool-feedback");
shareButton?.addEventListener("click",async()=>{
  const shareData={
    title:"Proljetni Trč-Trk Tuzla 2027",
    text:"Planirani proljetni trkački događaj u Tuzli i virtualno širom BiH.",
    url:window.location.href
  };
  try{
    if(navigator.share){
      await navigator.share(shareData);
      if(toolFeedback) toolFeedback.textContent="Dijeljenje je pokrenuto.";
    }else if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(shareData.url);
      if(toolFeedback) toolFeedback.textContent="Link događaja je kopiran.";
    }else{
      if(toolFeedback) toolFeedback.textContent="Kopiraj adresu stranice iz adresne trake preglednika.";
    }
  }catch(error){
    if(error?.name!=="AbortError"&&toolFeedback) toolFeedback.textContent="Dijeljenje trenutno nije dostupno. Kopiraj link stranice ručno.";
  }
});

// Create simple all-day calendar files for the planned dates.
function downloadCalendar({filename,summary,start,end,description}){
  const escapeICS=value=>String(value).replace(/\\/g,"\\\\").replace(/,/g,"\\,").replace(/;/g,"\\;").replace(/\n/g,"\\n");
  const content=[
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Proljetni Trc-Trk Tuzla 2027//BS",
    "CALSCALE:GREGORIAN","BEGIN:VEVENT",
    "UID:"+filename+"@proljetni-trc-trk-2027",
    "DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),
    "DTSTART;VALUE=DATE:"+start,
    "DTEND;VALUE=DATE:"+end,
    "SUMMARY:"+escapeICS(summary),
    "DESCRIPTION:"+escapeICS(description),
    "END:VEVENT","END:VCALENDAR"
  ].join("\r\n");
  const blob=new Blob([content],{type:"text/calendar;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download=filename+".ics";
  document.body.appendChild(link);link.click();link.remove();
  URL.revokeObjectURL(url);
}
document.querySelector("#calendar-live")?.addEventListener("click",()=>{
  downloadCalendar({
    filename:"proljetni-trc-trk-live-tuzla-2027",
    summary:"Proljetni Trč-Trk Tuzla 2027 — planirani LIVE datum",
    start:"20270301",end:"20270302",
    description:"Planirani datum LIVE događaja. Tačno vrijeme i lokacija još nisu potvrđeni."
  });
  if(toolFeedback) toolFeedback.textContent="Kalendar za planirani LIVE datum je pripremljen.";
});
document.querySelector("#calendar-virtual")?.addEventListener("click",()=>{
  downloadCalendar({
    filename:"proljetni-trc-trk-virtual-bih-2027",
    summary:"Proljetni Trč-Trk — planirani VIRTUAL period",
    start:"20270227",end:"20270308",
    description:"Planirani virtualni period od 27. februara do 7. marta 2027. Konačni uslovi još nisu potvrđeni."
  });
  if(toolFeedback) toolFeedback.textContent="Kalendar za planirani virtualni period je pripremljen.";
});

// Defensive guard: any legacy registration form remains closed.
const form=document.querySelector("#registration-form");
if(form){
  form.querySelectorAll("input,select,button").forEach(control=>{control.disabled=true;});
  const message=document.querySelector("#form-message");
  if(message) message.textContent="Registracija je trenutno zatvorena. Podaci se ne šalju niti pohranjuju.";
  form.addEventListener("submit",event=>event.preventDefault());
}
