import "./supabase-config.js";
const list = document.querySelector("#results-list");
const search = document.querySelector("#results-search");
const format = document.querySelector("#results-format");
const distance = document.querySelector("#results-distance");
const status = document.querySelector("#results-status");
const count = document.querySelector("#results-count");
const total = document.querySelector("#results-total");
const liveTotal = document.querySelector("#results-live-total");
const virtualTotal = document.querySelector("#results-virtual-total");
const reset = document.querySelector("#results-reset");
let records = [];
let loadFailed = false;
const formatName = value => value === "live" ? "LIVE TUZLA" : "VIRTUAL BiH";
function setNumber(el, value) { if (el) el.textContent = String(value); }
function render() {
  if (!list) return;
  if (loadFailed) return;
  const term = (search?.value || "").trim().toLocaleLowerCase("bs");
  const filtered = records.filter(row => {
    const text = [row.public_display_name, row.city].filter(Boolean).join(" ").toLocaleLowerCase("bs");
    return (!term || text.includes(term))
      && (format?.value === "all" || row.category === format.value)
      && (distance?.value === "all" || Number(row.distance_km) === Number(distance.value))
      && (status?.value === "all" || row.registration_status === status.value);
  });
  setNumber(count, filtered.length + (filtered.length === 1 ? " FINIŠER" : " FINIŠERA"));
  if (!filtered.length) {
    list.innerHTML = '<div class="results-empty"><span class="results-empty-symbol">T·T</span><strong>' + (records.length ? "Nema rezultata za odabrane filtere" : "Službeni rezultati još nisu objavljeni") + '</strong><p>' + (records.length ? "Promijeni pretragu ili poništi filtere da pregledaš ostale potvrđene finišere." : "Kada organizator potvrdi rezultate i odobri javni prikaz, finišeri će se pojaviti ovdje. Trenutno nema objavljenih zapisa.") + '</p></div>';
    return;
  }
  list.replaceChildren();
  filtered.forEach((row, index) => {
    const item = document.createElement("article");
    item.className = "results-row";
    const idx = document.createElement("span"); idx.className = "results-row-index"; idx.textContent = String(index + 1).padStart(2,"0");
    const person = document.createElement("div"); person.className = "results-person";
    const name = document.createElement("strong"); name.textContent = row.public_display_name || "Učesnik";
    const sub = document.createElement("small"); sub.textContent = formatName(row.category);
    person.append(name, sub);
    const city = document.createElement("div"); city.className = "results-city"; city.textContent = row.city || "—";
    const dist = document.createElement("div"); dist.className = "results-distance"; dist.textContent = String(row.distance_km);
    const unit = document.createElement("small"); unit.textContent = "KM"; dist.append(unit);
    const badge = document.createElement("span"); badge.className = "results-badge"; badge.textContent = "Potvrđeno";
    item.append(idx, person, city, dist, badge);
    list.append(item);
  });
}
function setError(message) {
  loadFailed = true;
  if (list) {
    list.innerHTML = '<div class="results-empty is-error"><span class="results-empty-symbol">!</span><strong>Rezultati trenutno nisu dostupni</strong><p>' + message + '</p></div>';
    list.setAttribute("aria-busy","false");
  }
  setNumber(count, "Privremeno nedostupno");
}
async function load() {
  try {
    const config = await import("./supabase-config.js");
    if (!config.supabaseUrl || !config.supabaseAnonKey) throw new Error("Javni izvor rezultata nije konfigurisan.");
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.49.1");
    const client = createClient(config.supabaseUrl, config.supabaseAnonKey);
    const { data, error } = await client.from("public_results").select("id,public_display_name,city,category,distance_km,registration_status,result_verified_at").order("result_verified_at",{ascending:true});
    if (error) throw error;
    records = Array.isArray(data) ? data : [];
    setNumber(total, records.length);
    setNumber(liveTotal, records.filter(r => r.category === "live").length);
    setNumber(virtualTotal, records.filter(r => r.category === "virtual").length);
    if (list) list.setAttribute("aria-busy","false");
    render();
  } catch (error) {
    setError("Javna evidencija još nije povezana ili je privremeno nedostupna. Ne prikazujemo probne ni izmišljene rezultate.");
    [total,liveTotal,virtualTotal].forEach(el => setNumber(el,"—"));
    console.error("Results directory unavailable:", error);
  }
}
[search,format,distance,status].forEach(el => el?.addEventListener("input",render));
reset?.addEventListener("click",() => {
  if (search) search.value = "";
  if (format) format.value = "all";
  if (distance) distance.value = "all";
  if (status) status.value = "all";
  render();
});
load();
