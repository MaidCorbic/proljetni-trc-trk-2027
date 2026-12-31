// Admin-only registration and public-results controls.
const config = await import("./supabase-config.js").catch(() => ({supabaseUrl:"",supabaseAnonKey:""}));
let client = null;
let signedIn = false;
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const dashboard = document.querySelector("#dashboard");
const body = document.querySelector("#registrations");
const dashboardMessage = document.querySelector("#dashboard-message");
const say = (el, message) => { if (el) el.textContent = message; };
const statusLabels = {pending:"Zaprimljeno",confirmed:"Prijava potvrđena",verified:"Rezultat verifikovan",rejected:"Odbijeno"};

if (config.supabaseUrl && config.supabaseAnonKey && !config.supabaseUrl.includes("YOUR_")) {
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.49.1");
  client = createClient(config.supabaseUrl, config.supabaseAnonKey);
  say(loginMessage, "Supabase konfigurisan. Prijavi se organizatorskim nalogom.");
} else {
  say(loginMessage, "Supabase još nije konfigurisan — pogledaj README.md.");
}

loginForm?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!client) return say(loginMessage, "Nedostaju Supabase URL i publishable/anon ključ.");
  const { data, error } = await client.auth.signInWithPassword({
    email: document.querySelector("#admin-email").value,
    password: document.querySelector("#admin-password").value
  });
  if (error) return say(loginMessage, error.message);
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
  say(dashboardMessage, "Učitavanje prijava…");
  const { data, error } = await client.from("registrations")
    .select("id,full_name,email,city,category,distance_km,payment_status,registration_status,public_display_name,public_results_opt_in,result_verified_at,created_at")
    .order("created_at", {ascending:false});
  if (error) {
    say(dashboardMessage, "Greška pri učitavanju. Provjeri da li je migracija javnih rezultata primijenjena: " + error.message);
    return;
  }
  body.replaceChildren();
  for (const row of data ?? []) {
    const tr = document.createElement("tr");
    const values = [row.full_name,row.city,row.category === "live" ? "LIVE" : "VIRTUAL",row.distance_km + " KM",row.payment_status];
    for (const value of values) {
      const td = document.createElement("td");
      td.textContent = value ?? "—";
      tr.append(td);
    }

    const statusCell = document.createElement("td");
    const statusSelect = document.createElement("select");
    for (const value of ["pending","confirmed","verified","rejected"]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = statusLabels[value] || value;
      option.selected = row.registration_status === value;
      statusSelect.append(option);
    }
    statusSelect.addEventListener("change", async () => {
      const update = {
        registration_status: statusSelect.value,
        result_verified_at: statusSelect.value === "verified" ? (row.result_verified_at || new Date().toISOString()) : null
      };
      statusSelect.disabled = true;
      const { error: updateError } = await client.from("registrations").update(update).eq("id",row.id);
      statusSelect.disabled = false;
      if (updateError) {
        statusSelect.value = row.registration_status;
        say(dashboardMessage, "Status nije sačuvan: " + updateError.message);
      } else {
        row.registration_status = statusSelect.value;
        row.result_verified_at = update.result_verified_at;
        updateVisibility();
        say(dashboardMessage, "Status verifikacije je ažuriran.");
      }
    });
    statusCell.append(statusSelect);
    tr.append(statusCell);

    const publicCell = document.createElement("td");
    const publicWrap = document.createElement("div");
    publicWrap.className = "admin-public-controls";
    const alias = document.createElement("input");
    alias.type = "text";
    alias.maxLength = 60;
    alias.placeholder = "Javni alias";
    alias.value = row.public_display_name || "";
    alias.setAttribute("aria-label","Javni alias učesnika");
    const consentLabel = document.createElement("label");
    consentLabel.className = "admin-consent-label";
    const consent = document.createElement("input");
    consent.type = "checkbox";
    consent.checked = row.public_results_opt_in === true;
    consentLabel.append(consent,document.createTextNode(" Saglasnost evidentirana"));
    const savePublic = document.createElement("button");
    savePublic.type = "button";
    savePublic.className = "admin-btn secondary";
    savePublic.textContent = "Sačuvaj";
    savePublic.addEventListener("click", async () => {
      const publicName = alias.value.trim();
      if (consent.checked && !window.confirm("Potvrđuješ li da je učesnik izričito odobrio objavu ovog javnog aliasa i grada? Označi saglasnost samo ako je zaista pribavljena.")) return;
      if (consent.checked && (publicName.length < 2 || publicName.length > 60)) {
        say(dashboardMessage, "Za javnu objavu unesi alias od 2 do 60 znakova.");
        alias.focus();
        return;
      }
      savePublic.disabled = true;
      const { error: publicError } = await client.from("registrations").update({
        public_display_name: consent.checked ? publicName : null,
        public_results_opt_in: consent.checked
      }).eq("id",row.id);
      savePublic.disabled = false;
      if (publicError) {
        say(dashboardMessage, "Javna postavka nije sačuvana: " + publicError.message);
      } else {
        row.public_display_name = consent.checked ? publicName : null;
        row.public_results_opt_in = consent.checked;
        updateVisibility();
        say(dashboardMessage, consent.checked ? "Saglasnost je evidentirana. Alias će biti javan nakon verifikacije." : "Javna objava je isključena.");
      }
    });
    publicWrap.append(alias,consentLabel,savePublic);
    publicCell.append(publicWrap);
    tr.append(publicCell);

    const actionCell = document.createElement("td");
    const updateVisibility = () => {
      actionCell.textContent = row.registration_status === "verified" && row.public_results_opt_in && row.public_display_name
        ? "Javno objavljeno"
        : row.registration_status === "verified" && row.public_results_opt_in
          ? "Čeka javni alias"
          : "Nije javno";
    };
    updateVisibility();
    tr.append(actionCell);
    body.append(tr);
  }
  say(dashboardMessage,(data?.length ?? 0) + " prijava.");
}

document.querySelector("#refresh")?.addEventListener("click",loadRows);
document.querySelector("#logout")?.addEventListener("click",async () => {
  await client?.auth.signOut();
  signedIn = false;
  dashboard.classList.add("admin-hidden");
  loginForm.classList.remove("admin-hidden");
  say(loginMessage,"Odjavljeni ste.");
});
