/* Verified Supabase registration. Public intake is controlled by site_settings.registration_open (default false). */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { supabaseUrl, supabaseAnonKey, turnstileSiteKey } from "./supabase-config.js";

const form = document.querySelector("#registration-form");
const statusBox = document.querySelector("#registration-status");
const say = (element, message) => { if (element) element.textContent = message; };

if (form && supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("YOUR_")) {
  const client = createClient(supabaseUrl, supabaseAnonKey);
  let registrationOpen = false;
  let currentSession = null;

  const setStatus = (message, isError = false) => {
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.classList.toggle("reg-error", isError);
    const strong = statusBox.querySelector("strong");
    if (strong) strong.textContent = isError ? "INFORMACIJA O PRIJAVI" : "STATUS PRIJAVA";
    const content = statusBox.querySelector("div");
    if (content) {
      const detail = content.querySelector("[data-status-detail]") || document.createElement("span");
      detail.dataset.statusDetail = "true";
      detail.textContent = message;
      if (!detail.parentElement) content.append(detail);
    }
  };

  const renderForm = () => {
    if (!registrationOpen) {
      form.replaceChildren();
      setStatus("Javne prijave su zatvorene. Organizator ih može otvoriti iz administratorskog panela. Ne prikupljaju se podaci.", false);
      return;
    }

    form.innerHTML = `
      <section class="reg-official-preview">
        <p class="reg-step-label">PRIJAVA / PROLJETNI TRČ-TRK 2027</p>
        <h2>Prijavi svoje učešće.</h2>
        <p class="reg-intro">Prvo potvrdi e-mail adresu. Nakon potvrde popuni prijavu. Nema online naplate.</p>

        <div class="reg-payment" style="margin-bottom:18px">
          <strong>IZABERI FORMAT</strong>
          <div class="reg-choice-grid" role="radiogroup" aria-label="Format učešća">
            <label class="reg-choice"><input type="radio" name="category" value="live" checked><span><strong>LIVE · TUZLA</strong><small>Trčanje isključivo na označenoj ruti unutar kompleksa Panonskih jezera u Tuzli. Ne bira se druga ruta.</small></span></label>
            <label class="reg-choice"><input type="radio" name="category" value="virtual"><span><strong>VIRTUAL · BILO GDJE</strong><small>Trčanje s lokacije po vlastitom izboru, uz GPS dokaz prema pravilima.</small></span></label>
          </div>
        </div>

        <div class="reg-grid">
          <div class="reg-field full">
            <label for="reg-email">E-MAIL ADRESA</label>
            <input id="reg-email" type="email" maxlength="160" autocomplete="email" required placeholder="ime@email.com">
            <button id="reg-send-link" class="reg-btn primary" type="button" style="margin-top:10px">POŠALJI LINK ZA POTVRDU E-MAILA</button>
            <span class="reg-help" id="reg-auth-message" role="status">Zaštita prijave: potvrđen e-mail i jedna prijava po formatu.</span>
          </div>
        </div>

        <fieldset id="reg-details" disabled style="border:0;padding:0;margin:22px 0 0">
          <div class="reg-grid">
            <div class="reg-field"><label for="reg-name">IME I PREZIME</label><input id="reg-name" type="text" minlength="2" maxlength="100" autocomplete="name" required></div>
            <div class="reg-field"><label for="reg-city">GRAD</label><input id="reg-city" type="text" minlength="2" maxlength="80" autocomplete="address-level2" required></div>
            <div class="reg-field full"><label for="reg-country">DRŽAVA</label><input id="reg-country" type="text" minlength="2" maxlength="100" autocomplete="country-name" required placeholder="Npr. Bosna i Hercegovina"></div>
            <div class="reg-field"><label for="reg-age">GODINE</label><input id="reg-age" type="number" min="18" max="120" step="1" inputmode="numeric" autocomplete="off" required placeholder="18 ili više"></div>
            <div class="reg-field"><label for="reg-club">KLUB (OPCIONALNO)</label><input id="reg-club" type="text" maxlength="120" autocomplete="organization" placeholder="Naziv kluba ili tima"></div>
            <div class="reg-field full"><label for="reg-social">INSTAGRAM / FACEBOOK LINK (OPCIONALNO)</label><input id="reg-social" type="url" maxlength="300" inputmode="url" placeholder="https://instagram.com/... ili facebook.com/..."><span class="reg-help">Unesi samo javni profil ako želiš. Lozinku ili privatne podatke ne tražimo.</span></div>
            <div class="reg-field full">
              <label for="reg-distance">DISTANCA</label>
              <select id="reg-distance" required>
                <option value="5">5K · 5 kilometara</option>
                <option value="10">10K · 10 kilometara</option>
                <option value="15">15K · 15 kilometara</option>
                <option value="21">21K · Polumaraton</option>
                <option value="42">42K · Maraton</option>
              </select>
            </div>
          </div>
          <div class="reg-payment reg-medal-choice" style="margin-top:18px">
            <strong>MEDALJA</strong>
            <label class="reg-choice"><input id="reg-medal" type="checkbox"><span><strong>ŽELIM MEDALJU</strong><small>Označi ako želiš medalju. Adresa se traži samo za prijave koje odaberu medalju.</small></span></label>
            <div class="reg-field full" id="reg-address-wrap" hidden style="margin-top:12px">
              <label for="reg-address">ADRESA ZA DOSTAVU / PREUZIMANJE</label>
              <input id="reg-address" type="text" maxlength="240" autocomplete="street-address" placeholder="Ulica i broj, naselje">
              <span class="reg-help">Unesi adresu samo ako tražiš medalju. Organizator će objaviti način dostave ili preuzimanja.</span>
            </div>
          </div>
          <div class="reg-age" style="margin-top:18px">
            <span class="reg-age-mark" aria-hidden="true">18+</span>
            <label style="display:flex;gap:10px;align-items:flex-start"><input id="reg-adult" type="checkbox" required style="margin-top:4px"><span><strong>POTVRDA PUNOLJETNOSTI</strong>Potvrđujem da imam najmanje 18 godina na dan početka odabranog formata.</span></label>
          </div>
          <div class="reg-age" style="margin-top:12px">
            <label style="display:flex;gap:10px;align-items:flex-start"><input id="reg-rules" type="checkbox" required style="margin-top:4px"><span>Pročitao/la sam i prihvatam <a href="./pravila.html" target="_blank" rel="noopener">pravila događaja</a>.</span></label>
          </div>
          <div class="reg-age" style="margin-top:12px">
            <label style="display:flex;gap:10px;align-items:flex-start"><input id="reg-privacy" type="checkbox" required style="margin-top:4px"><span>Pročitao/la sam obavijest o <a href="./privatnost.html" target="_blank" rel="noopener">privatnosti</a> i razumijem obradu podataka potrebnu za prijavu.</span></label>
          </div>
          <p class="reg-help" style="margin-top:12px">U ovoj fazi ne tražimo adresu za dostavu medalje. Organizator će naknadno objaviti način preuzimanja ili dostave.</p>
          <div class="reg-actions">
            <span class="reg-help">Uplata nije uključena. Status uplate ostaje „na čekanju”.</span>
            <button class="reg-btn primary" id="reg-submit" type="submit">POŠALJI PRIJAVU</button>
          </div>
        </fieldset>
        <p class="reg-help" id="reg-result" role="status" aria-live="polite"></p>
      </section>`;

    const email = form.querySelector("#reg-email");
    const incomingEmail = new URLSearchParams(window.location.search).get("email");
    if (incomingEmail && !email.value) email.value = incomingEmail.trim().slice(0,160);
    const linkButton = form.querySelector("#reg-send-link");
    const authMessage = form.querySelector("#reg-auth-message");
    const details = form.querySelector("#reg-details");
 
    const syncSession = session => {
      currentSession = session;
      const user = session?.user;
      const verified = Boolean(user?.email_confirmed_at || user?.confirmed_at);
      if (verified && user.email) {
        email.value = user.email;
        email.readOnly = true;
        linkButton.hidden = true;
        details.disabled = false;
        authMessage.textContent = "E-mail je potvrđen. Možeš popuniti prijavu.";
      } else {
        details.disabled = true;
        authMessage.textContent = "Prvo pošalji link za potvrdu e-maila i otvori ga iz istog preglednika.";
      }
    };

    syncSession(currentSession);
    if (currentSession?.user && (currentSession.user.email_confirmed_at || currentSession.user.confirmed_at)) {
      client.from("registrations").select("id,category,distance_km").eq("user_id",currentSession.user.id).then(({data,error}) => {
        if (!error) (data || []).forEach(row => renderGpsUpload(row.id));
      });
    }
    linkButton.addEventListener("click", async () => {
      const address = email.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        authMessage.textContent = "Unesi ispravnu e-mail adresu.";
        return;
      }
      linkButton.disabled = true;
      authMessage.textContent = "Slanje linka za potvrdu…";
      try {
        const redirectTo = new URL("./registration.html", window.location.href).toString();
        const { error } = await client.auth.signInWithOtp({
          email: address,
          options: { shouldCreateUser: true, emailRedirectTo: redirectTo }
        });
        authMessage.textContent = error
          ? "Link nije poslan: " + error.message + ". Provjeri Auth podešavanja i dozvoljeni Redirect URL u Supabaseu."
          : "Link za potvrdu je poslan. Otvori ga iz ovog preglednika, zatim popuni prijavu.";
      } catch {
        authMessage.textContent = "Zahtjev nije uspio. Provjeri internet vezu i pokušaj ponovo.";
      } finally {
        linkButton.disabled = false;
      }
    });

    // renderForm() may run again after an Auth state change. Bind the submit
    // handler only once so a confirmed magic-link session cannot create
    // duplicate INSERT requests from stacked listeners.
    if (form.dataset.submitBound !== "true") {
      form.dataset.submitBound = "true";
      form.addEventListener("submit", async event => {
      event.preventDefault();
      const activeSubmitButton = form.querySelector("#reg-submit");
      const activeAuthMessage = form.querySelector("#reg-auth-message");
      if (!currentSession?.user) {
        activeAuthMessage.textContent = "Prvo potvrdi e-mail adresu.";
        return;
      }
      const user = currentSession.user;
      if (!(user.email_confirmed_at || user.confirmed_at)) {
        activeAuthMessage.textContent = "E-mail još nije potvrđen. Otvori link iz poruke.";
        return;
      }
      if (!form.reportValidity()) return;
      activeSubmitButton.disabled = true;
      say(form.querySelector("#reg-result"), "Slanje prijave…");
      const category = form.querySelector('input[name="category"]:checked')?.value;
      const payload = {
        user_id: user.id,
        full_name: form.querySelector("#reg-name").value.trim(),
        email: user.email.toLowerCase(),
        city: form.querySelector("#reg-city").value.trim(),
        country: form.querySelector("#reg-country").value.trim(),
        address: form.querySelector("#reg-medal").checked ? form.querySelector("#reg-address").value.trim() : null,
        medal_requested: form.querySelector("#reg-medal").checked,
        birth_year: null,
        age: Number(form.querySelector("#reg-age").value),
        club: form.querySelector("#reg-club").value.trim() || null,
        social_link: form.querySelector("#reg-social").value.trim() || null,
        category,
        distance_km: Number(form.querySelector("#reg-distance").value),
        adult_confirmation: form.querySelector("#reg-adult").checked,
        rules_consent: form.querySelector("#reg-rules").checked,
        privacy_consent: form.querySelector("#reg-privacy").checked,
        guardian_consent: false,
        payment_status: "pending",
        registration_status: "pending",
        medal_status: "not_ready",
        public_results_opt_in: false,
        public_display_name: null
      };
      let data, error;
      try {
        ({ data, error } = await client.from("registrations")
          .insert(payload)
          .select("id,category,distance_km,registration_status,created_at")
          .single());
      } catch {
        error = { message: "Provjeri internet vezu i pokušaj ponovo." };
      }
      activeSubmitButton.disabled = false;
      const result = form.querySelector("#reg-result");
      if (error) {
        if (error.code === "23505") {
          say(result, "Za ovaj format već postoji prijava s ove e-mail adrese. Za drugi format izaberi LIVE ili VIRTUAL.");
        } else if (error.code === "42501" || error.code === "PGRST301") {
          say(result, "Prijava nije prihvaćena. Provjeri da li je registracija još otvorena i da li je e-mail potvrđen.");
        } else {
          say(result, "Prijava nije poslana: " + error.message);
        }
        return;
      }
      say(result, "Prijava je zaprimljena. Referenca: " + data.id + ". Status: zaprimljeno. Plaćanje nije izvršeno.");
      activeSubmitButton.disabled = true;
      renderGpsUpload(data.id);
      });
    }
  };

  try {
    const [{ data: settings, error: settingsError }, { data: authData, error: authError }] = await Promise.all([
      client.from("site_settings").select("registration_open").eq("setting_key", "public_site").single(),
      client.auth.getSession()
    ]);
    if (settingsError) throw settingsError;
    if (authError) throw authError;
    registrationOpen = Boolean(settings?.registration_open);
    currentSession = authData.session;
    renderForm();
    if (registrationOpen) {
      client.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
          currentSession = session;
          renderForm();
        }
      });
      setStatus("Prijave su otvorene. Potrebna je potvrda e-mail adrese prije slanja.", false);
    }
  } catch (error) {
    form.replaceChildren();
    setStatus("Nije moguće provjeriti status prijava. Iz sigurnosnih razloga slanje je onemogućeno. " + error.message, true);
  }

  async function renderGpsUpload(registrationId) {
    let holder = form.querySelector("#gps-upload-panels");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "gps-upload-panels";
      form.querySelector("#reg-result")?.after(holder);
    }
    if (holder.querySelector('[data-registration-id="' + registrationId + '"]')) return;
    const panel = document.createElement("section");
    panel.dataset.registrationId = registrationId;
    panel.className = "reg-payment";
    panel.style.marginTop = "22px";
    holder.append(panel);
    const heading = document.createElement("h3");
    heading.textContent = "GPS DOKAZ";
    const note = document.createElement("p");
    note.className = "reg-help";
    note.textContent = "Pošalji GPX ili TCX zapis za ovu prijavu. Datoteka ostaje privatna i čeka ručni pregled organizatora. FIT trenutno nije podržan.";
    panel.append(heading,note);
    if (!turnstileSiteKey) {
      const missing = document.createElement("p");
      missing.className = "reg-help";
      missing.textContent = "GPS slanje još nije aktivirano: organizator treba podesiti javni CAPTCHA ključ.";
      panel.append(missing);
      return;
    }
    const file = document.createElement("input");
    file.type = "file"; file.accept = ".gpx,.tcx,application/gpx+xml,application/xml,text/xml";
    file.required = true; file.setAttribute("aria-label","GPS datoteka GPX ili TCX");
    const captcha = document.createElement("div");
    captcha.className = "cf-turnstile";
    captcha.dataset.sitekey = turnstileSiteKey;
    const button = document.createElement("button");
    button.type = "button"; button.className = "reg-btn primary"; button.textContent = "POŠALJI GPS DOKAZ";
    const message = document.createElement("p");
    message.className = "reg-help"; message.setAttribute("role","status"); message.setAttribute("aria-live","polite");
    panel.append(file,captcha,button,message);
    if (!window.turnstile) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true; script.defer = true;
      document.head.append(script);
      await new Promise(resolve => { script.addEventListener("load",resolve,{once:true}); script.addEventListener("error",resolve,{once:true}); });
    }
    if (!window.turnstile) { message.textContent = "CAPTCHA se nije učitao. Pokušaj ponovo kasnije."; return; }
    const widgetId = window.turnstile.render(captcha,{sitekey:turnstileSiteKey});
    button.addEventListener("click",async () => {
      if (!file.files?.[0]) { message.textContent = "Odaberi GPX ili TCX datoteku."; return; }
      const session = (await client.auth.getSession()).data.session;
      if (!session?.access_token) { message.textContent = "Prijavi se ponovo prije slanja."; return; }
      const token = window.turnstile.getResponse(widgetId);
      if (!token) { message.textContent = "Prvo završi CAPTCHA provjeru."; return; }
      const payload = new FormData();
      payload.append("registrationId",registrationId);
      payload.append("turnstileToken",token);
      payload.append("file",file.files[0]);
      button.disabled = true; message.textContent = "Provjera i slanje GPS zapisa…";
      try {
        const response = await fetch(supabaseUrl + "/functions/v1/gps-evidence-upload",{
          method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:supabaseAnonKey},body:payload
        });
        const result = await response.json().catch(()=>({}));
        message.textContent = response.ok
          ? "GPS dokaz je zaprimljen i čeka ručni pregled. Izračunata udaljenost: " + result.calculatedDistanceKm + " km."
          : "GPS dokaz nije poslan (" + (result.code || response.status) + ").";
        if (response.ok) { file.disabled = true; button.disabled = true; }
        else { window.turnstile.reset(widgetId); button.disabled = false; }
      } catch {
        message.textContent = "Mrežna greška. Pokušaj ponovo.";
        window.turnstile.reset(widgetId); button.disabled = false;
      }
    });
  }

} else if (form) {
  form.replaceChildren();
  if (statusBox) statusBox.textContent = "Supabase nije konfigurisan. Slanje prijava nije dostupno.";
}