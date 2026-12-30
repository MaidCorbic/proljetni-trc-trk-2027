const menuButton=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");
menuButton?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));});
nav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuButton?.setAttribute("aria-expanded","false");}));
const form=document.querySelector("#registration-form");
if(form){
  form.querySelectorAll("input,select,button").forEach(control=>{control.disabled=true;});
  const message=document.querySelector("#form-message");
  if(message)message.textContent="Registracija je trenutno zatvorena. Podaci se ne šalju niti pohranjuju.";
  form.addEventListener("submit",event=>event.preventDefault());
}
