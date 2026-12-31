/* Polished registration preview. Public submissions and payment intentionally remain disabled. */
(() => {
  const form = document.querySelector("#registration-form");
  if (!form) return;

  form.innerHTML = `
    <section class="reg-official-preview">
      <div class="reg-progress" aria-label="Pregled prijave: informativni korak">
        <span class="active"></span><span></span><span></span>
      </div>
      <p class="reg-step-label">KORAK 01 / IZBOR FORMATA</p>
      <h2>Odaberi svoj start.</h2>
      <p class="reg-intro">Odaberi format i distancu da pregledaš planirane detalje. Ovaj pregled ne prikuplja lične podatke i ne šalje prijavu.</p>

      <div class="reg-choice-grid" role="radiogroup" aria-label="Format učešća">
        <label class="reg-choice">
          <input type="radio" name="official-format" value="live" checked>
          <span><strong>LIVE · TUZLA</strong><small>Planirana startna i ciljna zona kod Panonskih jezera</small></span>
        </label>
        <label class="reg-choice">
          <input type="radio" name="official-format" value="virtual">
          <span><strong>VIRTUAL · BILO GDJE</strong><small>Učešće s lokacije po izboru, u BiH ili inostranstvu</small></span>
        </label>
      </div>

      <div class="reg-grid" style="margin-top:22px">
        <div class="reg-field full">
          <label for="official-distance">ODABERI DISTANCU</label>
          <select id="official-distance">
            <option value="5">5K · 5 kilometara</option>
            <option value="10">10K · 10 kilometara</option>
            <option value="15">15K · 15 kilometara</option>
            <option value="21">21K · Polumaraton</option>
            <option value="42">42K · Maraton</option>
          </select>
          <span class="reg-help">Planirane distance događaja: 5K, 10K, 15K, 21K i 42K.</span>
        </div>
      </div>

      <div class="reg-summary" aria-live="polite" style="margin-top:22px">
        <div><small>FORMAT</small><strong id="official-summary-format">LIVE · TUZLA</strong></div>
        <div><small>DISTANCA</small><strong id="official-summary-distance">5K</strong></div>
        <div><small>PLANIRANA KOTIZACIJA</small><strong id="official-summary-price">25 KM*</strong></div>
        <div><small>MEDALJA</small><strong>Planirana</strong></div>
        <div><small>PLANIRANI PERIOD</small><strong id="official-summary-period">1. mart – 20. april 2027.</strong></div>
        <div><small>STATUS</small><strong>Prijave nisu aktivne</strong></div>
      </div>

      <div class="reg-payment">
        <strong id="official-route-heading">LIVE · TUZLA</strong>
        <p id="official-route-copy">LIVE koncept predviđa startnu i ciljnu zonu kod Panonskih jezera. Tačna trasa, način starta i sigurnosni uslovi još nisu potvrđeni.</p>
      </div>
      <div class="reg-payment">
        <strong>ŠTA JE PLANIRANO</strong>
        <p id="official-package-copy">Planirana kotizacija je 25 KM. Plaćanje je planirano bankovnim transferom na račun organizatora; broj računa i instrukcije bit će objavljeni prije otvaranja prijava. Medalja je planirana, a način uručenja i eventualna poštarina bit će potvrđeni prije prijava.</p>
      </div>

      <div class="reg-age">
        <span class="reg-age-mark" aria-hidden="true">18+</span>
        <div><strong>USLOV UČEŠĆA</strong>Prijava i učešće namijenjeni su isključivo osobama koje imaju najmanje 18 godina na dan početka odabranog formata.</div>
      </div>

      <div class="reg-closed reg-submit-locked" role="status" style="margin-top:20px">
        <div><strong>JAVNA REGISTRACIJA JOŠ NIJE OTVORENA</strong>Slanje prijave i plaćanje su isključeni. Organizator je Maid Čorbić, a pravila događaja su definisana. Prije aktivacije potrebno je dovršiti i provjeriti konačnu obavijest o privatnosti, potvrditi podatke koji se prikupljaju, unijeti broj računa i objaviti tačne instrukcije za bankovnu uplatu.</div>
      </div>
      <div class="reg-actions">
        <span class="reg-help">Informativni pregled · bez slanja podataka</span>
        <button class="reg-btn primary" type="button" disabled aria-disabled="true">REGISTRACIJA ZATVORENA</button>
      </div>
    </section>`;

  const formatInputs = [...form.querySelectorAll('input[name="official-format"]')];
  const distance = form.querySelector("#official-distance");

  const refresh = () => {
    const live = formatInputs.find(input => input.checked)?.value === "live";
    const formatName = live ? "LIVE · TUZLA" : "VIRTUAL · BILO GDJE";
    form.querySelector("#official-summary-format").textContent = formatName;
    form.querySelector("#official-summary-distance").textContent = distance.value + "K";
    form.querySelector("#official-summary-price").textContent = live ? "25 KM*" : "20 KM*";
    form.querySelector("#official-summary-period").textContent = live
      ? "1. mart – 20. april 2027."
      : "5. mart – 25. april 2027.";
    form.querySelector("#official-route-heading").textContent = live
      ? "LIVE · TUZLA"
      : "VIRTUAL · UČEŠĆE BILO GDJE";
    form.querySelector("#official-route-copy").textContent = live
      ? "LIVE koncept predviđa startnu i ciljnu zonu kod Panonskih jezera. Tačna trasa, način starta i sigurnosni uslovi još nisu potvrđeni. Planirani period: 1. mart – 20. april 2027."
      : "VIRTUAL format je planiran za učešće s lokacije po izboru, u zemlji ili inostranstvu. Planirani period: 5. mart – 25. april 2027.";
    form.querySelector("#official-package-copy").textContent = live
      ? "Planirana kotizacija je 25 KM. Plaćanje će biti bankovnim transferom na račun organizatora; broj računa i instrukcije bit će objavljeni prije otvaranja prijava. Medalja je planirana, a način uručenja i eventualna poštarina bit će potvrđeni prije prijava."
      : "Planirana kotizacija je 20 KM. Plaćanje će biti bankovnim transferom na račun organizatora; broj računa i instrukcije bit će objavljeni prije otvaranja prijava. Medalja je planirana, a način uručenja i eventualna poštarina bit će potvrđeni prije prijava.";
  };


  // Public preview only: no simulation of consent or registration is exposed.
  formatInputs.forEach(input => input.addEventListener("change", refresh));
  distance.addEventListener("change", refresh);
  refresh();
})();