/* Dedicated COOL FM controller; independent from the rest of app.js */
(function(){
  function init(){
    const toggle=document.getElementById('radioToggle');
    const panel=document.getElementById('radioPanel');
    const play=document.getElementById('radioPlay');
    const audio=document.getElementById('coolFmAudio');
    const status=document.getElementById('radioStatus');
    if(!toggle||!panel||!play||!audio||toggle.dataset.radioBound==='yes') return;
    toggle.dataset.radioBound='yes';
    function setPanel(open){
      panel.hidden=!open;
      toggle.setAttribute('aria-expanded',open?'true':'false');
    }
    function statusText(message){if(status) status.textContent=message;}
    function sync(){
      const active=!audio.paused&&!audio.ended;
      play.textContent=active?'Ⅱ  PAUZIRAJ RADIO':'▶  PUSTI RADIO';
      if(active) statusText('Sada svira COOL FM');
    }
    toggle.addEventListener('click',function(){setPanel(panel.hidden);});
    play.addEventListener('click',async function(){
      if(!audio.paused){audio.pause();sync();statusText('Radio je pauziran');return;}
      statusText('Povezivanje sa COOL FM…');
      try{await audio.play();sync();}
      catch(e){statusText('Stream nije dostupan. Pokušaj ponovo.');play.textContent='▶  POKUŠAJ PONOVO';}
    });
    audio.addEventListener('playing',sync);
    audio.addEventListener('pause',sync);
    audio.addEventListener('error',function(){statusText('Greška streama. Pokušaj ponovo kasnije.');sync();});
    document.addEventListener('click',function(e){
      if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target)) setPanel(false);
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&!panel.hidden){setPanel(false);toggle.focus();}
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();