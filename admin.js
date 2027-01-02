// Admin-only registration and public-results controls.
const config = await import("./supabase-config.js").catch(() => ({supabaseUrl:"",supabaseAnonKey:""}));
let client = null;
let signedIn = false;
let allRows = [];
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const dashboard = document.querySelector("#dashboard");
const body = document.querySelector("#registrations");
const dashboardMessage = document.querySelector("#dashboard-message");
const searchInput = document.querySelector("#admin-search");
const categoryFilter = document.querySelector("#admin-category");
const statusFilter = document.querySelector("#admin-status-filter");
const paymentFilter = document.querySelector("#admin-payment-filter");
const medalFilter = document.querySelector("#admin-medal-filter");
const dateFilter = document.querySelector("#admin-date-filter");
const syncStatus = document.querySelector("#admin-sync-status");
const say = (el, message) => { if (el) el.textContent = message; };
const statusLabels = {pending:"Zaprimljeno",confirmed:"Prijava potvrđena",verified:"Rezultat verifikovan",rejected:"Odbijeno"};
const visibilityLabel = row => row.registration_status === "verified" && row.public_results_opt_in && row.public_display_name
  ? "Javno objavljeno"
  : row.registration_status === "verified" && row.public_results_opt_in
    ? "Čeka javni alias"
    : "Nije javno";

if (config.supabaseUrl && config.supabaseAnonKey && !config.supabaseUrl.includes("YOUR_")) {
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.49.1");
  client = createClient(config.supabaseUrl, config.supabaseAnonKey);
  say(loginMessage, "Supabase je konfigurisan. Prijavi se organizatorskim nalogom.");
  // Restore an existing organizer session after refresh; reject non-organizer sessions.
  try {
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (!sessionError && sessionData.session) {
      const user = sessionData.session.user;
      if (user?.app_metadata?.role === "organizer") {
        signedIn = true;
        dashboard?.classList.remove("admin-hidden");
        loginForm?.classList.add("admin-hidden");
        say(dashboardMessage, "Organizatorska sesija je obnovljena. Učitavanje podataka…");
        await loadRows();
        await loadMaintenanceSetting();
        await loadRegistrationSetting();
        renderTestLedger();
        await loadGpsEvidence();
      } else {
        await client.auth.signOut();
        say(loginMessage, "Sesija nema administratorsku ulogu. Prijavi se organizatorskim nalogom.");
      }
    }
  } catch {
    say(loginMessage, "Nije moguće provjeriti postojeću sesiju. Prijavi se ponovo.");
  }
  client.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") {
      signedIn = false;
      allRows = [];
      dashboard?.classList.add("admin-hidden");
      loginForm?.classList.remove("admin-hidden");
    }
  });
} else {
  say(loginMessage, "Supabase još nije konfigurisan — pogledaj README.md.");
}

loginForm?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!client) return say(loginMessage, "Nedostaju Supabase URL i publishable/anon ključ.");
  const submit = loginForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  say(loginMessage, "Provjera pristupa…");
  let data, error;
  try {
    ({ data, error } = await client.auth.signInWithPassword({
      email: document.querySelector("#admin-email").value.trim(),
      password: document.querySelector("#admin-password").value
    }));
  } catch (requestError) {
    error = requestError;
  } finally {
    submit.disabled = false;
  }
  if (error) return say(loginMessage, "Prijava nije uspjela. Provjeri podatke i pokušaj ponovo.");
  if (data.user?.app_metadata?.role !== "organizer") {
    await client.auth.signOut();
    return say(loginMessage, "Ovaj nalog nema administratorsku ulogu.");
  }
  signedIn = true;
  dashboard.classList.remove("admin-hidden");
  loginForm.classList.add("admin-hidden");
  await loadRows();
  await loadMaintenanceSetting();
  await loadRegistrationSetting();
  renderTestLedger();
  await loadGpsEvidence();
});

async function loadRows() {
  if (!client || !signedIn) return;
  const refresh = document.querySelector("#refresh");
  if (refresh) refresh.disabled = true;
  say(dashboardMessage, "Učitavanje prijava…");
  let data, error;
  try {
    ({ data, error } = await client.from("registrations")
      .select("id,full_name,email,city,country,address,age,club,social_link,medal_requested,category,distance_km,payment_status,medal_status,registration_status,public_display_name,public_results_opt_in,result_proof_url,result_verified_at,created_at")
      .order("created_at", {ascending:false}));
  } catch (requestError) {
    error = requestError;
  } finally {
    if (refresh) refresh.disabled = false;
  }
  if (error) {
    say(dashboardMessage, "Greška pri učitavanju. Provjeri migracije i administratorske dozvole: " + error.message);
    return;
  }
  allRows = data ?? [];
  updateSummary();
  renderRows();
  say(syncStatus,"Zadnje osvježenje: " + new Date().toLocaleTimeString("bs-BA") + " · automatski svakih 60 sekundi.");
}

function updateSummary() {
  const set = (id, value) => { const el = document.querySelector(id); if (el) el.textContent = String(value); };
  const verified = allRows.filter(row => row.registration_status === "verified");
  const paid = allRows.filter(row => ["paid","succeeded","successful","completed"].includes(String(row.payment_status || "").toLowerCase()));
  const paymentBreakdown = [...new Set(allRows.map(row => row.payment_status || "Nije navedeno"))]
    .map(value => value + ": " + allRows.filter(row => (row.payment_status || "Nije navedeno") === value).length)
    .join(" · ");
  set("#stat-total", allRows.length);
  set("#stat-confirmed", allRows.filter(row => ["confirmed","verified"].includes(row.registration_status)).length);
  set("#stat-verified", verified.length);
  set("#stat-public", verified.filter(row => row.public_results_opt_in && row.public_display_name).length);
  set("#stat-live", allRows.filter(row => row.category === "live").length);
  set("#stat-virtual", allRows.filter(row => row.category === "virtual").length);
  set("#stat-pending", allRows.filter(row => row.registration_status === "pending").length);
  set("#stat-rejected", allRows.filter(row => row.registration_status === "rejected").length);
  [5,10,15,21,42].forEach(km => set("#stat-distance-" + km, allRows.filter(row => Number(row.distance_km) === km).length));
  set("#payment-overview", "Evidentirane uplate: " + paid.length + " · Statusi: " + (paymentBreakdown || "nema podataka") + ". Status uplate se prikazuje onako kako je zapisan u bazi.");
}

function getFilteredRows() {
  const query = (searchInput?.value || "").trim().toLocaleLowerCase("bs");
  const category = categoryFilter?.value || "";
  const status = statusFilter?.value || "";
  const payment = paymentFilter?.value || "";
  const medal = medalFilter?.value || "";
  const days = Number(dateFilter?.value || 0);
  const cutoff = days ? Date.now() - days * 86400000 : 0;
  return allRows.filter(row => {
    const matchesText = !query || [row.full_name,row.city,row.country,row.address,row.email,row.club].some(value => String(value || "").toLocaleLowerCase("bs").includes(query));
    const matchesDate = !cutoff || (row.created_at && new Date(row.created_at).getTime() >= cutoff);
    return matchesText && (!category || row.category === category) &&
      (!status || row.registration_status === status) &&
      (!payment || (row.payment_status || "pending") === payment) &&
      (!medal || (row.medal_status || "not_ready") === medal) && matchesDate;
  });
}

function renderRows() {
  if (!body) return;
  const rows = getFilteredRows();
  body.replaceChildren();
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 9;
    td.className = "admin-empty";
    td.textContent = allRows.length ? "Nema prijava koje odgovaraju odabranim filterima." : "Trenutno nema zaprimljenih prijava.";
    tr.append(td);
    body.append(tr);
  }
  rows.forEach(row => body.append(createRow(row)));
  say(document.querySelector("#admin-visible-count"), rows.length + (rows.length === 1 ? " prikazana prijava" : " prikazanih prijava"));
  say(dashboardMessage, allRows.length + (allRows.length === 1 ? " prijava u evidenciji." : " prijava u evidenciji."));
}
function exportCsv() {
  if (!signedIn) return;
  const rows = getFilteredRows();
  const columns = [
    ["Ime i prezime","full_name"],["Email","email"],["Grad","city"],["Država","country"],["Adresa","address"],["Medalja tražena","medal_requested"],["Format","category"],
    ["Distanca KM","distance_km"],["Status uplate","payment_status"],["Status medalje","medal_status"],["Status prijave","registration_status"],
    ["Javni alias","public_display_name"],["Saglasnost za objavu","public_results_opt_in"],["Kreirano","created_at"]
  ];
  const escape = value => { const raw = String(value ?? ""); const safe = (/^[=+@-]/.test(raw) || raw.charCodeAt(0) === 9 || raw.charCodeAt(0) === 13) ? "'" + raw : raw; return '"' + safe.replace(/"/g,'""') + '"'; };
  const csv = "\uFEFF" + [columns.map(([label]) => escape(label)).join(","), ...rows.map(row => columns.map(([,key]) => escape(row[key])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "trc-trk-prijave-" + new Date().toISOString().slice(0,10) + ".csv";
  document.body.append(link); link.click(); link.remove();
  URL.revokeObjectURL(url);
  say(dashboardMessage, "CSV izvoz je pripremljen (" + rows.length + " zapisa). Čuvaj datoteku privatno.");
}

document.querySelector("#export-csv")?.addEventListener("click", exportCsv);

async function loadMaintenanceSetting() {
  if (!client || !signedIn) return;
  let data, error;
  try {
    ({ data, error } = await client.from("site_settings").select("maintenance_enabled").eq("setting_key","public_site").single());
  } catch (requestError) {
    error = requestError;
  }
  if(error){say(document.querySelector("#maintenance-state"),"Status nije dostupan: "+error.message);return;}
  const enabled=Boolean(data.maintenance_enabled);
  const state=document.querySelector("#maintenance-state");
  if(state) state.textContent=enabled ? "UKLJUČENO — javni posjetioci vide ekran održavanja" : "ISKLJUČENO — javni sajt je vidljiv";
  const button=document.querySelector("#toggle-maintenance");
  if(button){button.dataset.enabled=String(enabled);button.textContent=enabled?"Isključi održavanje":"Uključi održavanje";button.disabled=false;}
}
document.querySelector("#toggle-maintenance")?.addEventListener("click",async event=>{
  const button=event.currentTarget; const next=button.dataset.enabled!=="true";
  if(!window.confirm(next?"Uključiti režim održavanja za javne posjetioce?":"Isključiti režim održavanja i prikazati javni sajt?"))return;
  button.disabled=true;
  let error;
  try {
    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError || !userData.user || userData.user.app_metadata?.role !== "organizer") {
      throw userError || new Error("Organizatorska sesija nije važeća.");
    }
    const { data: savedSetting, error: saveError } = await client.from("site_settings")
      .update({maintenance_enabled:next,updated_at:new Date().toISOString(),updated_by:userData.user.id})
      .eq("setting_key","public_site").select("maintenance_enabled").single();
    error = saveError || (!savedSetting || Boolean(savedSetting.maintenance_enabled) !== next
      ? new Error("Baza nije potvrdila promjenu režima održavanja. Provjeri RLS dozvole i red public_site.") : null);
  } catch (requestError) {
    error = requestError;
  } finally {
    button.disabled=false;
  }
  if(error){say(dashboardMessage,"Promjena režima nije sačuvana: "+error.message);return;}
  await loadMaintenanceSetting();
  say(dashboardMessage,next?"Režim održavanja je uključen.":"Režim održavanja je isključen.");
});

async function loadRegistrationSetting() {
  if (!client || !signedIn) return;
  let data, error;
  try {
    ({ data, error } = await client.from("site_settings").select("registration_open").eq("setting_key","public_site").single());
  } catch (requestError) { error = requestError; }
  const state = document.querySelector("#registration-admin-state");
  const button = document.querySelector("#toggle-registration");
  if (error) {
    say(state, "Status prijava nije dostupan: " + error.message);
    return;
  }
  const enabled = Boolean(data.registration_open);
  say(state, enabled
    ? "OTVORENO — potvrđeni e-mail nalozi mogu poslati prijavu"
    : "ZATVORENO — obrazac ne prima prijave");
  if (button) {
    button.dataset.enabled = String(enabled);
    button.textContent = enabled ? "Zatvori prijave" : "Otvori prijave";
    button.disabled = false;
  }
}

document.querySelector("#toggle-registration")?.addEventListener("click", async event => {
  const button = event.currentTarget;
  const next = button.dataset.enabled !== "true";
  const prompt = next
    ? "Samo odgovorna punoljetna osoba nakon pregleda i odobrenja obavijesti o privatnosti smije otvoriti prijave. Otvoriti prijave? Potvrđeni e-mail i izjava 18+ su obavezni. Nema naplate."
    : "Zatvoriti prijave?";
  if (!window.confirm(prompt)) return;
  button.disabled = true;
  let error;
  try {
    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError || !userData.user || userData.user.app_metadata?.role !== "organizer") {
      throw userError || new Error("Organizatorska sesija nije važeća.");
    }
    const { data: savedSetting, error: saveError } = await client.from("site_settings")
      .update({ registration_open: next, updated_at: new Date().toISOString(), updated_by: userData.user.id })
      .eq("setting_key","public_site").select("registration_open").single();
    error = saveError || (!savedSetting || Boolean(savedSetting.registration_open) !== next
      ? new Error("Baza nije potvrdila promjenu. Provjeri administratorsku RLS dozvolu i red public_site u site_settings.") : null);
  } catch (requestError) {
    error = requestError;
  } finally {
    button.disabled = false;
  }
  if (error) {
    say(dashboardMessage, "Promjena statusa prijava nije sačuvana: " + error.message);
    return;
  }
  await loadRegistrationSetting();
  say(dashboardMessage, next
    ? "Prijave su otvorene. Nema naplate; u bazu mogu upisati samo potvrđeni e-mail nalozi."
    : "Prijave su zatvorene. Novi unosi su blokirani na nivou baze.");
});

function createRow(row) {
  const tr = document.createElement("tr");
  const values = [
    row.full_name,
    row.city,
    row.category === "live" ? "LIVE" : "VIRTUAL",
    row.distance_km + " KM",
    row.payment_status || "—"
  ];
  values.forEach((value, index) => {
    const td = document.createElement("td");
    if (index === 0) {
      const name = document.createElement("strong");
      name.textContent = value ?? "—";
      const email = document.createElement("small");
      email.textContent = row.email || "";
      email.style.cssText = "display:block;margin-top:4px;font-size:10px;font-weight:500;color:#777087;overflow-wrap:anywhere";
      const profile = document.createElement("small");
      profile.textContent = [row.age ? row.age + " god." : "", row.club || "", row.country || "", row.address || "", row.medal_requested ? "Traži medalju" : "Bez medalje", row.social_link || ""].filter(Boolean).join(" · ");
      profile.style.cssText = "display:block;margin-top:4px;font-size:10px;font-weight:500;color:#777087;overflow-wrap:anywhere";
      if (row.social_link) {
        const social = document.createElement("a");
        social.href = row.social_link;
        social.target = "_blank";
        social.rel = "noopener noreferrer";
        social.textContent = row.social_link;
        profile.append(document.createTextNode(" · "), social);
      }
      td.append(name, email, profile);
    } else {
      td.textContent = value ?? "—";
    }
    tr.append(td);
  });

  const statusCell = document.createElement("td");
  const statusSelect = document.createElement("select");
  statusSelect.setAttribute("aria-label","Status prijave za " + (row.full_name || "učesnika"));
  for (const value of ["pending","confirmed","verified","rejected"]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = statusLabels[value];
    option.selected = row.registration_status === value;
    if (value === "verified" && !row.result_proof_url && row.registration_status !== "verified") {
      option.disabled = true;
      option.textContent = "Rezultat verifikovan (potreban GPS dokaz)";
    }
    statusSelect.append(option);
  }
  statusSelect.addEventListener("change", async () => {
    const nextStatus = statusSelect.value;
    if (nextStatus === "verified" && !row.result_proof_url) {
      statusSelect.value = row.registration_status;
      say(dashboardMessage, "Rezultat se ne može označiti verifikovanim bez evidentiranog GPS dokaza. GPS upload još nije aktivan.");
      return;
    }
    const update = {
      registration_status: nextStatus,
      result_verified_at: nextStatus === "verified" ? (row.result_verified_at || new Date().toISOString()) : null
    };
    statusSelect.disabled = true;
    let error;
    try {
      ({ error } = await client.from("registrations").update(update).eq("id",row.id));
    } catch (requestError) {
      error = requestError;
    } finally {
      statusSelect.disabled = false;
    }
    if (error) {
      statusSelect.value = row.registration_status;
      say(dashboardMessage, "Status nije sačuvan: " + error.message);
      return;
    }
    row.registration_status = nextStatus;
    row.result_verified_at = update.result_verified_at;
    updateSummary();
    renderRows();
  });
  statusCell.append(statusSelect);
  tr.append(statusCell);

  const operationsCell = document.createElement("td");
  const operations = document.createElement("div");
  operations.className = "admin-public-controls";
  const payment = document.createElement("select");
  payment.setAttribute("aria-label","Status evidencije uplate");
  [["pending","Nije evidentirano"],["paid","Evidentirano kao plaćeno"],["refunded","Vraćeno"]].forEach(([value,label]) => {
    const option=document.createElement("option"); option.value=value; option.textContent=label; option.selected=(row.payment_status || "pending")===value; payment.append(option);
  });
  const medal = document.createElement("select");
  medal.setAttribute("aria-label","Status medalje");
  [["not_ready","Nije spremna"],["ready","Spremna"],["sent","Poslana"],["collected","Preuzeta"]].forEach(([value,label]) => {
    const option=document.createElement("option"); option.value=value; option.textContent=label; option.selected=(row.medal_status || "not_ready")===value; medal.append(option);
  });
  const saveOps = document.createElement("button");
  saveOps.type="button"; saveOps.className="admin-btn secondary"; saveOps.textContent="Sačuvaj operativni status";
  saveOps.addEventListener("click", async () => {
    saveOps.disabled=true;
    const nextPayment=payment.value, nextMedal=medal.value;
    let error;
    try {
      if (!signedIn) throw new Error("Organizatorska sesija nije aktivna.");
      ({ error } = await client.from("registrations").update({payment_status:nextPayment,medal_status:nextMedal}).eq("id",row.id));
    } catch (requestError) {
      error = requestError;
    } finally {
      saveOps.disabled=false;
    }
    if(error){say(dashboardMessage,"Operativni status nije sačuvan: "+error.message);return;}
    row.payment_status=nextPayment; row.medal_status=nextMedal;
    updateSummary(); renderRows();
    say(dashboardMessage,"Status evidencije uplate i medalje je sačuvan. Nije izvršena nikakva naplata.");
  });
  operations.append(payment,medal,saveOps); operationsCell.append(operations);

  const publicCell = document.createElement("td");
  const publicWrap = document.createElement("div");
  publicWrap.className = "admin-public-controls";
  const alias = document.createElement("input");
  alias.type = "text";
  alias.maxLength = 60;
  alias.placeholder = "Javni alias (2–60 znakova)";
  alias.value = row.public_display_name || "";
  alias.setAttribute("aria-label","Javni alias učesnika");
  const consentLabel = document.createElement("label");
  consentLabel.className = "admin-consent-label";
  const consent = document.createElement("input");
  consent.type = "checkbox";
  consent.checked = row.public_results_opt_in === true;
  consentLabel.append(consent,document.createTextNode(" Saglasnost pribavljena"));
  const savePublic = document.createElement("button");
  savePublic.type = "button";
  savePublic.className = "admin-btn secondary";
  savePublic.textContent = "Sačuvaj objavu";
  savePublic.addEventListener("click", async () => {
    const publicName = alias.value.trim();
    if (consent.checked && !window.confirm("Potvrđuješ li da je učesnik izričito odobrio objavu ovog javnog aliasa i grada? Označi saglasnost samo ako je zaista pribavljena.")) return;
    if (consent.checked && (publicName.length < 2 || publicName.length > 60)) {
      say(dashboardMessage, "Za javnu objavu unesi alias od 2 do 60 znakova.");
      alias.focus();
      return;
    }
    savePublic.disabled = true;
    let error;
    try {
      ({ error } = await client.from("registrations").update({
        public_display_name: consent.checked ? publicName : null,
        public_results_opt_in: consent.checked
      }).eq("id",row.id));
    } catch (requestError) {
      error = requestError;
    } finally {
      savePublic.disabled = false;
    }
    if (error) {
      say(dashboardMessage, "Javna postavka nije sačuvana: " + error.message);
      return;
    }
    row.public_display_name = consent.checked ? publicName : null;
    row.public_results_opt_in = consent.checked;
    updateSummary();
    renderRows();
  });
  publicWrap.append(alias,consentLabel,savePublic);
  publicCell.append(publicWrap);
  tr.append(publicCell);

  const visibilityCell = document.createElement("td");
  visibilityCell.className = "admin-table-status";
  visibilityCell.textContent = visibilityLabel(row);
  tr.append(publicCell, visibilityCell, operationsCell);
  return tr;
}

[searchInput,categoryFilter,statusFilter,paymentFilter,medalFilter,dateFilter].forEach(control => control?.addEventListener("input",renderRows));
document.querySelector("#admin-reset-filters")?.addEventListener("click",() => {
  [searchInput,categoryFilter,statusFilter,paymentFilter,medalFilter,dateFilter].forEach(control => { if (control) control.value = ""; });
  renderRows();
});
document.querySelector("#refresh")?.addEventListener("click",async () => {
  await loadRows();
  await loadRegistrationSetting();
  await loadMaintenanceSetting();
  await loadGpsEvidence();
});
function refreshRowsIfIdle() {
  if (!signedIn || document.visibilityState !== "visible") return;
  const active = document.activeElement;
  if (body && active && body.contains(active)) {
    say(syncStatus,"Automatsko osvježavanje pauzirano dok uređuješ prijavu.");
    return;
  }
  loadRows();
}
document.addEventListener("visibilitychange",refreshRowsIfIdle);
window.setInterval(refreshRowsIfIdle,60000);
document.querySelector("#logout")?.addEventListener("click",async () => {
  await client?.auth.signOut();
  signedIn = false;
  allRows = [];
  dashboard.classList.add("admin-hidden");
  loginForm.classList.remove("admin-hidden");
  loginForm.reset();
  say(loginMessage,"Odjavljeni ste.");
});

/* Isolated browser-local test ledger. Never writes to the production registrations table. */
const TEST_LEDGER_KEY = "trctrk_test_registrations_v1";
function readTestLedger() {
  try {
    const value = JSON.parse(localStorage.getItem(TEST_LEDGER_KEY) || "[]");
    return Array.isArray(value) ? value.filter(row => row && row.test_record === true) : [];
  } catch { return []; }
}
function renderTestLedger() {
  if (!dashboard || dashboard.classList.contains("admin-hidden")) return;
  let panel = document.querySelector("#local-test-ledger");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "local-test-ledger";
    panel.className = "admin-card";
    panel.innerHTML = `
      <div class="section-kicker">ODVOJENO OD PRODUKCIJE</div>
      <h2>Lokalne testne prijave</h2>
      <p class="admin-help">Ovi sintetički zapisi postoje samo u ovom pregledniku i nisu poslani u Supabase. Nisu stvarne prijave niti uplate.</p>
      <div class="admin-toolbar">
        <label class="admin-filter">Format<select id="test-ledger-format"><option value="">Svi formati</option><option value="live">LIVE</option><option value="virtual">VIRTUAL</option></select></label>
        <label class="admin-filter">Distanca<select id="test-ledger-distance"><option value="">Sve distance</option><option value="5">5K</option><option value="10">10K</option><option value="15">15K</option><option value="21">21K</option><option value="42">42K</option></select></label>
        <button type="button" class="admin-btn secondary" id="test-ledger-add">Dodaj sintetički test</button>
        <button type="button" class="admin-btn secondary" id="test-ledger-export">Izvezi testni CSV</button>
        <button type="button" class="admin-btn secondary" id="test-ledger-clear">Obriši testne zapise</button>
      </div>
      <div class="admin-results-line"><span id="test-ledger-count" class="admin-status"></span></div>
      <div class="table-wrap"><table><thead><tr><th>Test ID</th><th>Grad</th><th>Format</th><th>Distanca</th><th>Medalja</th><th>Vrijeme</th></tr></thead><tbody id="test-ledger-rows"></tbody></table></div>`;
    dashboard.append(panel);
    panel.querySelector("#test-ledger-format").addEventListener("change", renderTestLedger);
    panel.querySelector("#test-ledger-distance").addEventListener("change", renderTestLedger);
    panel.querySelector("#test-ledger-export").addEventListener("click", exportTestLedger);
    panel.querySelector("#test-ledger-add").addEventListener("click", addSyntheticTestRecord);
    panel.querySelector("#test-ledger-clear").addEventListener("click", () => {
      if (!window.confirm("Obrisati lokalne testne zapise iz ovog preglednika?")) return;
      localStorage.removeItem(TEST_LEDGER_KEY);
      renderTestLedger();
    });
  }
  const format = panel.querySelector("#test-ledger-format").value;
  const distance = panel.querySelector("#test-ledger-distance").value;
  const rows = readTestLedger().filter(row => (!format || row.category === format) && (!distance || String(row.distance_km) === distance));
  const tbody = panel.querySelector("#test-ledger-rows");
  tbody.replaceChildren();
  rows.forEach(row => {
    const tr = document.createElement("tr");
    [row.id,row.city,row.category === "live" ? "LIVE" : "VIRTUAL",row.distance_km + "K",row.medal_status === "test_requested" ? "Da (test)" : "Ne",new Date(row.created_at).toLocaleString("bs-BA")].forEach(value => {
      const td = document.createElement("td"); td.textContent = String(value ?? "—"); tr.append(td);
    });
    tbody.append(tr);
  });
  say(panel.querySelector("#test-ledger-count"), rows.length + " testnih zapisa prikazano · ukupno " + readTestLedger().length);
}
function addSyntheticTestRecord() {
  const existing = readTestLedger();
  const nextNumber = existing.length + 1;
  const record = {
    id: "TEST-" + Date.now().toString(36).toUpperCase(),
    test_record: true,
    city: "Tuzla (TEST)",
    category: nextNumber % 2 ? "live" : "virtual",
    distance_km: [5,10,15,21,42][(nextNumber - 1) % 5],
    medal_status: "test_requested",
    payment_status: "pending",
    created_at: new Date().toISOString()
  };
  localStorage.setItem(TEST_LEDGER_KEY, JSON.stringify([...existing, record]));
  renderTestLedger();
  say(dashboardMessage, "Dodan je sintetički testni zapis. Nije poslan u Supabase i ne predstavlja stvarnu prijavu.");
}
function exportTestLedger() {
  const panel = document.querySelector("#local-test-ledger");
  const format = panel.querySelector("#test-ledger-format").value;
  const distance = panel.querySelector("#test-ledger-distance").value;
  const rows = readTestLedger().filter(row => (!format || row.category === format) && (!distance || String(row.distance_km) === distance));
  const columns = [["Test ID","id"],["Grad","city"],["Format","category"],["Distanca","distance_km"],["Medalja","medal_status"],["Status uplate","payment_status"],["Vrijeme","created_at"]];
  const esc = value => { const raw = String(value ?? ""); const safe = (/^[=+@-]/.test(raw) || raw.charCodeAt(0) === 9 || raw.charCodeAt(0) === 13) ? "'" + raw : raw; return '"' + safe.replace(/"/g,'""') + '"'; };
  const csv = "\uFEFF" + [columns.map(([label])=>esc(label)).join(","),...rows.map(row=>columns.map(([,key])=>esc(row[key])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a"); link.href=url; link.download="trc-trk-test-prijave.csv"; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}


async function loadGpsEvidence() {
  if (!client || !signedIn || !dashboard) return;
  let panel = document.querySelector("#gps-review-panel");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "gps-review-panel";
    panel.className = "admin-card";
    panel.innerHTML = `
      <div class="section-kicker">PRIVATNI DOKAZI / GPS</div>
      <h2>Pregled GPS dokaza</h2>
      <p class="admin-help">Samo organizator može pregledati metapodatke i preuzeti privatnu datoteku. Prihvatanje GPS dokaza ne mijenja automatski status prijave ili javne rezultate.</p>
      <div class="admin-results-line"><span id="gps-review-message" class="admin-status" role="status">Učitavanje GPS dokaza…</span><button type="button" class="admin-btn secondary" id="gps-review-refresh">Osvježi GPS dokaze</button></div>
      <div class="table-wrap"><table><thead><tr><th>Prijava</th><th>Format / distanca</th><th>Izračunato</th><th>Trajanje</th><th>Datoteka</th><th>Pregled</th></tr></thead><tbody id="gps-review-rows"><tr><td colspan="6" class="admin-empty">Učitavanje…</td></tr></tbody></table></div>`;
    dashboard.append(panel);
    panel.querySelector("#gps-review-refresh").addEventListener("click",loadGpsEvidence);
  }
  const tbody = panel.querySelector("#gps-review-rows");
  const message = panel.querySelector("#gps-review-message");
  tbody.replaceChildren();
  let data,error;
  try {
    ({data,error}=await client.from("gps_evidence").select("id,registration_id,user_id,storage_path,file_format,file_size_bytes,calculated_distance_km,started_at,ended_at,review_status,created_at").order("created_at",{ascending:false}));
  } catch (requestError) { error=requestError; }
  if(error) {
    say(message,"GPS evidencija nije dostupna. Provjeri primjenu migracije i administratorsku RLS politiku.");
    const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=6;cell.className="admin-empty";cell.textContent="Nije moguće učitati GPS dokaze.";row.append(cell);tbody.append(row);return;
  }
  say(message,(data?.length||0)+" GPS dokaza u evidenciji.");
  if(!data?.length) {
    const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=6;cell.className="admin-empty";cell.textContent="Još nema predanih GPS dokaza.";row.append(cell);tbody.append(row);return;
  }
  for(const evidence of data) {
    const row=document.createElement("tr");
    const add=(value)=>{const cell=document.createElement("td");cell.textContent=String(value??"—");row.append(cell);return cell;};
    add(evidence.registration_id);
    add(evidence.file_format+" · "+(evidence.file_size_bytes/1024/1024).toFixed(2)+" MB");
    add(Number(evidence.calculated_distance_km).toFixed(3)+" km");
    add(new Date(evidence.started_at).toLocaleString("bs-BA")+" – "+new Date(evidence.ended_at).toLocaleString("bs-BA"));
    const fileCell=add("");
    const download=document.createElement("button");download.type="button";download.className="admin-btn secondary";download.textContent="Preuzmi privatni zapis";
    download.addEventListener("click",async()=>{
      download.disabled=true;
      const {data:link,error:linkError}=await client.storage.from("gps-evidence").createSignedUrl(evidence.storage_path,60);
      download.disabled=false;
      if(linkError||!link?.signedUrl){say(message,"Privatna datoteka nije dostupna.");return;}
      window.open(link.signedUrl,"_blank","noopener,noreferrer");
    });
    fileCell.append(download);
    const reviewCell=add("");
    const select=document.createElement("select");
    [["pending","Čeka pregled"],["needs_review","Dodatna provjera"],["accepted","Prihvaćen dokaz"],["rejected","Odbijen dokaz"]].forEach(([value,label])=>{
      const option=document.createElement("option");option.value=value;option.textContent=label;option.selected=evidence.review_status===value;select.append(option);
    });
    select.setAttribute("aria-label","Status GPS dokaza");
    const save=document.createElement("button");save.type="button";save.className="admin-btn secondary";save.textContent="Sačuvaj pregled";
    save.addEventListener("click",async()=>{
      if(!signedIn||!window.confirm("Sačuvati status GPS pregleda? Ova radnja ne mijenja status prijave.")){select.value=evidence.review_status;return;}
      save.disabled=true;
      const {error:updateError}=await client.from("gps_evidence").update({review_status:select.value}).eq("id",evidence.id);
      save.disabled=false;
      if(updateError){say(message,"Status GPS pregleda nije sačuvan.");select.value=evidence.review_status;return;}
      evidence.review_status=select.value;say(message,"Status GPS dokaza je sačuvan.");
    });
    reviewCell.append(select,save);
    tbody.append(row);
  }
}
