"use strict";
(() => {
  const fileInput=document.getElementById("gpsFile");
  const analyzeBtn=document.getElementById("analyzeBtn");
  const resetBtn=document.getElementById("resetBtn");
  const fileInfo=document.getElementById("fileInfo");
  const result=document.getElementById("result");
  const distanceSelect=document.getElementById("distanceSelect");
  const thresholds={5:4.90,10:9.80,15:14.70,21:20.58,42:41.16};
  const MAX_FILE_BYTES=25*1024*1024;
  let lastDistance=null;
  const fmt=n=>Number(n).toLocaleString("bs-BA",{minimumFractionDigits:2,maximumFractionDigits:2});
  const haversine=(a,b)=>{
    const rad=x=>x*Math.PI/180,R=6371;
    const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);
    const q=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
    return 2*R*Math.asin(Math.min(1,Math.sqrt(q)));
  };
  const validatePoints=points=>{
    const clean=points.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>=-90&&p.lat<=90&&p.lon>=-180&&p.lon<=180&&p.time instanceof Date&&!Number.isNaN(p.time.getTime()));
    clean.sort((a,b)=>a.time-b.time);
    const unique=[];
    for(const p of clean){const prev=unique[unique.length-1];if(!prev||p.time>prev.time)unique.push(p);}
    if(unique.length<2)throw new Error("Datoteka nema najmanje dvije valjane GPS tačke s vremenskim oznakama.");
    let km=0,segments=0,largeJumps=0,outlierSegments=0;
    for(let i=1;i<unique.length;i++){
      const d=haversine(unique[i-1],unique[i]);
      const seconds=(unique[i].time-unique[i-1].time)/1000;
      if(seconds>0&&d<100){km+=d;segments++;if(seconds>300)largeJumps++;}
      else if(d>=100){outlierSegments++;}
    }
    return {points:unique,distance:km,largeJumps,outlierSegments,segments};
  };
  const parseXml=(text,type)=>{
    const doc=new DOMParser().parseFromString(text,"application/xml");
    if(doc.querySelector("parsererror"))throw new Error("XML datoteka nije ispravna.");
    const points=[];
    if(type==="GPX"){
      doc.querySelectorAll("trkpt").forEach(el=>{
        const latText=el.getAttribute("lat"),lonText=el.getAttribute("lon"),time=el.querySelector("time")?.textContent?.trim();
        if(latText!==null&&latText.trim()!==""&&lonText!==null&&lonText.trim()!==""&&time){
          points.push({lat:Number(latText),lon:Number(lonText),time:new Date(time)});
        }
      });
    }else{
      doc.querySelectorAll("Trackpoint").forEach(el=>{
        const pos=el.querySelector("Position"),lat=Number(pos?.querySelector("LatitudeDegrees")?.textContent),lon=Number(pos?.querySelector("LongitudeDegrees")?.textContent),time=el.querySelector("Time")?.textContent?.trim();
        if(pos&&time)points.push({lat,lon,time:new Date(time)});
      });
    }
    return validatePoints(points);
  };
  const fitParse=buffer=>{
    const bytes=new Uint8Array(buffer),view=new DataView(buffer);
    if(bytes.length<14)throw new Error("FIT datoteka je prekratka.");
    const headerSize=bytes[0],dataSize=view.getUint32(4,true);
    if(headerSize<12||headerSize+dataSize>bytes.length)throw new Error("Neispravno FIT zaglavlje ili veličina podataka.");
    const signature=String.fromCharCode(...bytes.slice(8,12));
    if(signature!==".FIT")throw new Error("Nedostaje FIT potpis.");
    const points=[],defs={},lastTime={};
    let pos=headerSize,end=headerSize+dataSize;
    // FIT base types use distinct widths and signedness. Masking the
    // architecture flag (0x80) leaves the base-type number.
    const baseInfo={
      0:{size:1,kind:"u8"},1:{size:1,kind:"s8"},2:{size:1,kind:"u8"},
      3:{size:2,kind:"s16"},4:{size:2,kind:"u16"},
      5:{size:4,kind:"s32"},6:{size:4,kind:"u32"},
      7:{size:1,kind:"str"},8:{size:4,kind:"f32"},9:{size:8,kind:"f64"},
      10:{size:1,kind:"u8"},11:{size:2,kind:"u16"},12:{size:4,kind:"u32"},
      13:{size:1,kind:"byte"},14:{size:8,kind:"s64"},15:{size:8,kind:"u64"},
      16:{size:8,kind:"u64"}
    };
    const read=(at,size,kind,little)=>{
      if(at+size>bytes.length)return null;
      if(kind==="s8")return view.getInt8(at);
      if(kind==="u8"||kind==="byte")return view.getUint8(at);
      if(kind==="s16")return view.getInt16(at,little);
      if(kind==="u16")return view.getUint16(at,little);
      if(kind==="s32")return view.getInt32(at,little);
      if(kind==="u32")return view.getUint32(at,little);
      if(kind==="f32")return view.getFloat32(at,little);
      if(kind==="f64")return view.getFloat64(at,little);
      if(kind==="s64"&&view.getBigInt64)return Number(view.getBigInt64(at,little));
      if(kind==="u64"&&view.getBigUint64)return Number(view.getBigUint64(at,little));
      return null;
    };
    while(pos<end){
      const h=bytes[pos++],compressed=(h&0x80)!==0,isDef=!compressed&&(h&0x40)!==0,local=compressed?((h>>5)&0x03):(h&0x0f);
      if(isDef){
        if(compressed)throw new Error("FIT compressed definition poruka nije podržana.");
        if(pos+5>end)throw new Error("Prekinuta FIT definicija.");
        pos++;const little=bytes[pos++]===0;
        const global=little?view.getUint16(pos,true):view.getUint16(pos,false);pos+=2;
        const count=bytes[pos++],fields=[];
        for(let i=0;i<count;i++){if(pos+3>end)throw new Error("Prekinuta FIT definicija polja.");fields.push({num:bytes[pos],size:bytes[pos+1],base:bytes[pos+2]&31});pos+=3;}
        let dev=[];
        if(h&0x20){if(pos>=end)throw new Error("Prekinuta FIT developerska definicija.");const n=bytes[pos++];for(let i=0;i<n;i++){dev.push({size:bytes[pos+1]});pos+=3;}}
        defs[local]={global,little,fields,dev};
      }else{
        const def=defs[local];if(!def)throw new Error("FIT zapis koristi nepoznatu definiciju poruke.");
        let lat=null,lon=null,timestamp=null;
        for(const f of def.fields){
          const info=baseInfo[f.base]||baseInfo[f.base&31],size=f.size;
          if(!info){pos+=size;continue;}
          const value=read(pos,Math.min(size,info.size),info.kind,def.little);
          if(def.global===20){
            if(f.num===0&&value!==null)lat=value*180/2147483648;
            if(f.num===1&&value!==null)lon=value*180/2147483648;
            if(f.num===253&&value!==null)timestamp=new Date(Date.UTC(1989,11,31)+value*1000);
          }
          pos+=size;
        }
        for(const d of def.dev)pos+=d.size;
        if(def.global===20&&lat!==null&&lon!==null){
          if(!timestamp&&compressed){const offset=h&31,base=lastTime[local];if(base)timestamp=new Date(base.getTime()+((offset-(base.fitOffset||0)+32)%32)*1000);}
          if(timestamp){timestamp.fitOffset=timestamp.getTime()/1000%32;lastTime[local]=timestamp;points.push({lat,lon,time:timestamp});}
        }
      }
      if(pos>end)throw new Error("FIT poruka prelazi granice datoteke.");
    }
    return validatePoints(points);
  };
  const render=(parsed,format,name)=>{
    lastDistance=parsed.distance;
    document.getElementById("distanceOut").textContent=fmt(parsed.distance)+" km";
    document.getElementById("pointsOut").textContent=String(parsed.points.length);
    document.getElementById("durationOut").textContent=((parsed.points[parsed.points.length-1].time-parsed.points[0].time)/3600000).toFixed(2)+" h";
    document.getElementById("formatOut").textContent=format;
    const notes=document.getElementById("notesOut");notes.innerHTML="";
    const add=s=>{const li=document.createElement("li");li.textContent=s;notes.appendChild(li);};
    add("Datoteka je obrađena lokalno; nije poslana na server.");
    add("Izračun koristi zbir udaljenosti između uzastopnih valjanih GPS tačaka.");
    if(parsed.largeJumps)add("Uočeno je "+parsed.largeJumps+" vremenskih razmaka dužih od 5 minuta; potrebna je ručna provjera.");
    if(parsed.outlierSegments)add("Izostavljeno je "+parsed.outlierSegments+" GPS segmenata s pomakom od najmanje 100 km između dvije uzastopne tačke; zapis zahtijeva ručnu provjeru.");
    if(parsed.points.length<10)add("Mali broj GPS tačaka; rezultat je posebno osjetljiv na grešku mjerenja.");
    add("Algoritam ne zamjenjuje službenu verifikaciju i može se razlikovati od mjerenja uređaja.");
    result.classList.remove("validator-hidden");updateThreshold();
  };
  const updateThreshold=()=>{
    if(lastDistance===null)return;
    const d=Number(distanceSelect.value),t=thresholds[d],ok=lastDistance>=t;
    document.getElementById("thresholdOut").textContent=fmt(t)+" km";
    document.getElementById("comparisonOut").textContent="Izračun: "+fmt(lastDistance)+" km · "+(ok?"prag dostignut":"prag nije dostignut");
    const box=document.getElementById("statusOut");box.className="validator-status "+(ok?"good":"warn");
    box.textContent=ok?"Zapis prelazi predloženi prag od 98%. Ovo nije potvrda službenog rezultata.":"Zapis je ispod predloženog praga od 98%. Ovo nije automatska odluka o odbijanju.";
  };
  fileInput.addEventListener("change",()=>{
    const f=fileInput.files?.[0];analyzeBtn.disabled=!f;result.classList.add("validator-hidden");lastDistance=null;
    fileInfo.textContent=f?f.name+" · "+(f.size/1024).toFixed(1)+" KB":"Nijedna datoteka nije odabrana.";
  });
  distanceSelect.addEventListener("change",updateThreshold);
  analyzeBtn.addEventListener("click",async()=>{
    const f=fileInput.files?.[0];if(!f)return;
    analyzeBtn.disabled=true;fileInfo.textContent="Analiza je u toku…";
    try{
      if(f.size>MAX_FILE_BYTES)throw new Error("Datoteka je veća od dozvoljenih 25 MB.");
      const ext=f.name.split(".").pop().toLowerCase();
      if(!["gpx","fit","tcx"].includes(ext))throw new Error("Nepodržana ekstenzija. Odaberi GPX, FIT ili TCX.");
      let parsed,format;
      if(ext==="gpx"||ext==="tcx"){format=ext.toUpperCase();parsed=parseXml(await f.text(),format);}
      else if(ext==="fit"){format="FIT";parsed=fitParse(await f.arrayBuffer());}
      else throw new Error("Nepodržana ekstenzija. Odaberi GPX, FIT ili TCX.");
      render(parsed,format,f.name);fileInfo.textContent="Analiza završena: "+f.name;
    }catch(e){result.classList.add("validator-hidden");fileInfo.textContent="Greška: "+(e?.message||"Datoteku nije moguće analizirati.");}
    finally{analyzeBtn.disabled=false;}
  });
  resetBtn.addEventListener("click",()=>{fileInput.value="";analyzeBtn.disabled=true;fileInfo.textContent="Nijedna datoteka nije odabrana.";result.classList.add("validator-hidden");lastDistance=null;});
})();