const menuButton=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");
menuButton?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));});
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuButton?.setAttribute("aria-expanded","false");}));
const category=document.querySelector("#category");
const distanceWrap=document.querySelector("#distance-wrap");
const addressWrap=document.querySelector("#address-wrap");
const syncCategory=()=>{const virtual=category?.value==="virtual";distanceWrap?.classList.toggle("hidden",!virtual);addressWrap?.classList.toggle("hidden",!virtual);};
category?.addEventListener("change",syncCategory);syncCategory();
const form=document.querySelector("#registration-form");
const submit=form?.querySelector('button[type="submit"]');
if(submit){submit.disabled=true;submit.textContent="Registracija još nije otvorena";}
form?.querySelectorAll("input,select").forEach(control=>{control.disabled=true;});
const msg=document.querySelector("#form-message");
if(msg)msg.textContent="Registracija je trenutno zatvorena. Ovo je samo pregled formulara; podaci se ne šalju niti pohranjuju. Organizator će objaviti početak prijava nakon završetka svih provjera.";
form?.addEventListener("submit",event=>{event.preventDefault();if(msg)msg.textContent="Registracija još nije otvorena.";});
