/* Single COOL FM controller — one click handler per control */
(function(){
  function init(){
    const toggle=document.getElementById('radioToggle');
    const panel=document.getElementById('radioPanel');
    const play=document.getElementById('radioPlay');
    const audio=document.getElementById('coolFmAudio');
    const status=document.getElementById('radioStatus');
    if(!toggle||!panel||!play||!audio||toggle.dataset.radioBound==='yes') return;
    toggle.dataset.radioBound='yes';

    const streams=[
      'https://live.coolradio.rs/cool128',
      'https://live.coolradio.rs/cool320',
      'https://live.coolradio.rs/coolaac'
    ];
    let streamIndex=0;
    let retrying=false;

    function setPanel(open){
      panel.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
    }
    function setStatus(message){if(status) status.textContent=message;}
    function setPlaying(active){
      play.innerHTML=active
        ? '<span aria-hidden="true">Ⅱ</span> PAUZIRAJ RADIO'
        : '<span aria-hidden="true">▶</span> PUSTI RADIO';
      if(active) setStatus('Sada svira COOL FM');
    }
    async function startStream(){
      setStatus('Povezivanje sa COOL FM…');
      for(streamIndex=0;streamIndex<streams.length;streamIndex++){
        audio.src=streams[streamIndex];
        audio.load();
        try{
          await audio.play();
          setPlaying(true);
          return true;
        }catch(error){
          if(error && error.name==='NotAllowedError'){
            setStatus('Dodirni PUSTI RADIO za početak slušanja.');
            return false;
          }
        }
      }
      setStatus('Stream trenutno nije dostupan. Pokušaj ponovo.');
      setPlaying(false);
      return false;
    }

    toggle.addEventListener('click',function(event){
      event.preventDefault();
      event.stopPropagation();
      const open=panel.hidden;
      setPanel(open);
      // Start playback directly from the user's tap on the main radio button.
      // This preserves the browser's media-gesture permission on mobile.
      if(open && (audio.paused || audio.ended)) void startStream();
    });
    play.addEventListener('click',async function(event){
      event.preventDefault();
      event.stopPropagation();
      if(!audio.paused&&!audio.ended){
        audio.pause();
        setPlaying(false);
        setStatus('Radio je pauziran');
        return;
      }
      await startStream();
    });
    audio.addEventListener('playing',function(){setPlaying(true);});
    audio.addEventListener('pause',function(){
      if(!audio.ended) setPlaying(false);
    });
    audio.addEventListener('waiting',function(){setStatus('Učitavanje COOL FM streama…');});
    audio.addEventListener('error',async function(){
      if(retrying||audio.paused) return;
      retrying=true;
      const next=streamIndex+1;
      if(next<streams.length){
        streamIndex=next;
        audio.src=streams[streamIndex];
        audio.load();
        try{await audio.play();setPlaying(true);}
        catch(e){setStatus('Stream nije dostupan. Pokušaj ponovo.');setPlaying(false);}
      }else{
        setStatus('Stream trenutno nije dostupan. Pokušaj ponovo.');
        setPlaying(false);
      }
      retrying=false;
    });
    document.addEventListener('click',function(event){
      if(!panel.hidden&&!panel.contains(event.target)&&!toggle.contains(event.target)) setPanel(false);
    });
    document.addEventListener('keydown',function(event){
      if(event.key==='Escape'&&!panel.hidden){setPanel(false);toggle.focus();}
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
