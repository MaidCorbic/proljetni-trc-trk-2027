import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { DOMParser } from "npm:@xmldom/xmldom@0.8.10";

const cors = {
  "Access-Control-Allow-Origin": "https://maidcorbic.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Vary": "Origin",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};
const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

const MAX_BYTES = 25 * 1024 * 1024;
const radians = (n: number) => n * Math.PI / 180;
function haversine(a: {lat:number;lon:number}, b: {lat:number;lon:number}) {
  const dLat = radians(b.lat-a.lat), dLon = radians(b.lon-a.lon);
  const q = Math.sin(dLat/2)**2 + Math.cos(radians(a.lat))*Math.cos(radians(b.lat))*Math.sin(dLon/2)**2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(q)));
}
function parseTrack(xml: string, format: "GPX"|"TCX") {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error("DOCTYPE/ENTITY nisu dozvoljeni.");
  const doc = new DOMParser({
    errorHandler: {
      warning: () => {},
      error: (message) => { throw new Error(message); },
      fatalError: (message) => { throw new Error(message); },
    },
  }).parseFromString(xml, "application/xml");
  const nodes = format === "GPX"
    ? Array.from(doc.getElementsByTagName("trkpt"))
    : Array.from(doc.getElementsByTagName("Trackpoint"));
  if (nodes.length < 2 || nodes.length > 250000) throw new Error("Broj GPS tačaka nije dozvoljen.");
  const childText = (node: Element, tag: string) =>
    node.getElementsByTagName(tag)[0]?.textContent?.trim() || "";
  const points: {lat:number;lon:number;time:number}[] = [];
  for (const node of nodes) {
    let lat: number, lon: number, stamp: string;
    if (format === "GPX") {
      lat = Number(node.getAttribute("lat"));
      lon = Number(node.getAttribute("lon"));
      stamp = childText(node, "time");
    } else {
      lat = Number(childText(node, "LatitudeDegrees"));
      lon = Number(childText(node, "LongitudeDegrees"));
      stamp = childText(node, "Time");
    }
    const time = Date.parse(stamp);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180 || !Number.isFinite(time)) {
      throw new Error("GPS tačka nema ispravne koordinate i vremensku oznaku.");
    }
    points.push({lat,lon,time});
  }
  points.sort((a,b)=>a.time-b.time);
  for(let i=1;i<points.length;i++) if(points[i].time<=points[i-1].time) throw new Error("Vremenske oznake nisu jedinstvene i rastuće.");
  let km=0;
  for(let i=1;i<points.length;i++) {
    const segment=haversine(points[i-1],points[i]);
    const seconds=(points[i].time-points[i-1].time)/1000;
    if(segment>100 || (seconds>0 && segment/seconds*3600>45)) throw new Error("Zapis sadrži neuobičajen GPS skok i zahtijeva ručnu provjeru.");
    km += segment;
  }
  if(km<=0 || points.at(-1)!.time-points[0].time < 60_000) throw new Error("GPS zapis nema dovoljan vremenski raspon.");
  return { km, startedAt: new Date(points[0].time).toISOString(), endedAt: new Date(points.at(-1)!.time).toISOString() };
}

Deno.serve(async (request: Request) => {
  if (request.headers.get("Origin") !== "https://maidcorbic.github.io") return reply(403,{ok:false,code:"ORIGIN_NOT_ALLOWED"});
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
  if (request.method !== "POST") return reply(405,{ok:false,code:"METHOD_NOT_ALLOWED"});
  const url=Deno.env.get("SUPABASE_URL"), anon=Deno.env.get("SUPABASE_ANON_KEY"), service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), turnstileSecret=Deno.env.get("TURNSTILE_SECRET_KEY");
  if(!url||!anon||!service||!turnstileSecret) return reply(503,{ok:false,code:"SERVER_NOT_CONFIGURED"});
  const authorization=request.headers.get("Authorization")||"";
  const token=authorization.replace(/^Bearer\s+/i,"");
  if(!token || token===authorization) return reply(401,{ok:false,code:"AUTH_REQUIRED"});
  const userClient=createClient(url,anon,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:userData,error:userError}=await userClient.auth.getUser(token);
  const user=userData.user;
  if(userError||!user||!user.email_confirmed_at) return reply(401,{ok:false,code:"VERIFIED_EMAIL_REQUIRED"});

  const form=await request.formData().catch(()=>null);
  if(!form) return reply(400,{ok:false,code:"INVALID_MULTIPART"});
  const registrationId=String(form.get("registrationId")||"");
  const captcha=String(form.get("turnstileToken")||"");
  const file=form.get("file");
  if(!/^[0-9a-f-]{36}$/i.test(registrationId)||!(file instanceof File)||!captcha) return reply(400,{ok:false,code:"MISSING_FIELDS"});
  if(file.size<1||file.size>MAX_BYTES) return reply(413,{ok:false,code:"FILE_SIZE_LIMIT"});
  const name=file.name.toLowerCase();
  const format=name.endsWith(".gpx")?"GPX":name.endsWith(".tcx")?"TCX":null;
  if(!format) return reply(415,{ok:false,code:"ONLY_GPX_TCX_SUPPORTED"});
  const captchaBody=new URLSearchParams({secret:turnstileSecret,response:captcha,remoteip:request.headers.get("cf-connecting-ip")||""});
  const captchaResponse=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:captchaBody});
  const captchaResult=await captchaResponse.json().catch(()=>({success:false}));
  if(!captchaResponse.ok||captchaResult.success!==true) return reply(403,{ok:false,code:"CAPTCHA_FAILED"});

  const {data:allowed,error:limitError}=await userClient.rpc("trctrk_claim_gps_upload");
  if(limitError||allowed!==true) return reply(429,{ok:false,code:"UPLOAD_RATE_LIMIT"});
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:registration,error:registrationError}=await admin.from("registrations").select("id,user_id,registration_status,category,distance_km").eq("id",registrationId).eq("user_id",user.id).maybeSingle();
  if(registrationError||!registration) return reply(404,{ok:false,code:"REGISTRATION_NOT_FOUND"});
  if(registration.registration_status==="rejected") return reply(409,{ok:false,code:"REGISTRATION_NOT_ELIGIBLE"});
  const xml=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
  let parsed;
  try { parsed=parseTrack(xml,format); } catch { return reply(422,{ok:false,code:"GPS_FILE_INVALID"}); }
  const storagePath=`${user.id}/${registration.id}/${crypto.randomUUID()}.${format.toLowerCase()}`;
  const {error:uploadError}=await admin.storage.from("gps-evidence").upload(storagePath,new TextEncoder().encode(xml),{contentType:"application/xml",upsert:false});
  if(uploadError) return reply(503,{ok:false,code:"PRIVATE_STORAGE_UNAVAILABLE"});
  const {data:evidence,error:evidenceError}=await admin.from("gps_evidence").insert({
    registration_id:registration.id,user_id:user.id,storage_path:storagePath,file_format:format,
    file_size_bytes:file.size,calculated_distance_km:Number(parsed.km.toFixed(3)),
    started_at:parsed.startedAt,ended_at:parsed.endedAt,review_status:"pending"
  }).select("id,review_status,calculated_distance_km").single();
  if(evidenceError) {
    await admin.storage.from("gps-evidence").remove([storagePath]);
    return reply(503,{ok:false,code:"EVIDENCE_RECORD_FAILED"});
  }
  return reply(201,{ok:true,evidenceId:evidence.id,status:evidence.review_status,calculatedDistanceKm:evidence.calculated_distance_km});
});
