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
});

async function loadRows() {
  if (!client || !signedIn) return;
  const refresh = document.querySelector("#refresh");
  if (refresh) refresh.disabled = true;
  say(dashboardMessage, "Učitavanje prijava…");
  let data, error;
  try {
    ({ data, error } = await client.from("registrations")
      .select("id,full_name,email,city,category,distance_km,payment_status,registration_status,public_display_name,public_results_opt_in,result_verified_at,created_at")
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
}

function updateSummary() {
  const count = id => { const el = document.querySelector(id); if (el) el.textContent = String(counts[id] ?? 0); };
  const counts = {
    "#stat-total": allRows.length,
    "#stat-confirmed": allRows.filter(row => ["confirmed","verified"].includes(row.registration_status)).length,
    "#stat-verified": allRows.filter(row => row.registration_status === "verified").length,
    "#stat-public": allRows.filter(row => row.registration_status === "verified" && row.public_results_opt_in && row.public_display_name).length
  };
  Object.keys(counts).forEach(count);
}

function renderRows() {
  if (!body) return;
  const query = (searchInput?.value || "").trim().toLocaleLowerCase("bs");
  const category = categoryFilter?.value || "";
  const status = statusFilter?.value || "";
  const rows = allRows.filter(row => {
    const matchesText = !query || [row.full_name,row.city,row.email].some(value => String(value || "").toLocaleLowerCase("bs").includes(query));
    return matchesText && (!category || row.category === category) && (!status || row.registration_status === status);
  });
  body.replaceChildren();
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.className = "admin-empty";
    td.textContent = allRows.length ? "Nema prijava koje odgovaraju odabranim filterima." : "Trenutno nema zaprimljenih prijava.";
    tr.append(td);
    body.append(tr);
  }
  rows.forEach(row => body.append(createRow(row)));
  say(document.querySelector("#admin-visible-count"), rows.length + (rows.length === 1 ? " prikazana prijava" : " prikazanih prijava"));
  say(dashboardMessage, allRows.length + (allRows.length === 1 ? " prijava u evidenciji." : " prijava u evidenciji."));
}

function createRow(row) {
  const tr = document.createElement("tr");
  const values = [
    row.full_name,
    row.city,
    row.category === "live" ? "LIVE" : "VIRTUAL",
    row.distance_km + " KM",
    row.payment_status || "—"
  ];
  values.forEach(value => {
    const td = document.createElement("td");
    td.textContent = value ?? "—";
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
    statusSelect.append(option);
  }
  statusSelect.addEventListener("change", async () => {
    const nextStatus = statusSelect.value;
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
  tr.append(visibilityCell);
  return tr;
}

[searchInput,categoryFilter,statusFilter].forEach(control => control?.addEventListener("input",renderRows));
document.querySelector("#refresh")?.addEventListener("click",loadRows);
document.querySelector("#logout")?.addEventListener("click",async () => {
  await client?.auth.signOut();
  signedIn = false;
  allRows = [];
  dashboard.classList.add("admin-hidden");
  loginForm.classList.remove("admin-hidden");
  loginForm.reset();
  say(loginMessage,"Odjavljeni ste.");
});