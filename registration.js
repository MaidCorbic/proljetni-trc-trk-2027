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
          <span><strong>LIVE · TUZLA</strong><small>Samostalni izazov u Tuzli</small></span>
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
          <span class="reg-help">Dostupnost svih distanci zavisi od konačne potvrde organizatora.</span>
        </div>
      </div>

      <div class="reg-summary" aria-live="polite" style="margin-top:22px">
        <div><small>FORMAT</small><strong id="official-summary-format">LIVE · TUZLA</strong></div>
        <div><small>DISTANCA</small><strong id="official-summary-distance">5K</strong></div>
        <div><small>PLANIRANA KOTIZACIJA</small><strong id="official-summary-price">25 KM*</strong></div>
        <div><small>MEDALJA</small><strong>Uključena u kotizaciju</strong></div>
        <div><small>PLANIRANI PERIOD</small><strong id="official-summary-period">1. mart – 20. april 2027.</strong></div>
        <div><small>STATUS</small><strong>Prijave nisu aktivne</strong></div>
      </div>

      <div class="reg-payment">
        <strong id="official-route-heading">LIVE · INDIVIDUALNI IZAZOV</strong>
        <p id="official-route-copy">LIVE je planiran kao samostalni izazov u Tuzli, bez zajedničkog starta i organizovanog okupljanja. Učesnik sam bira sigurnu rutu i vlastiti tempo.</p>
      </div>
      <div class="reg-payment">
        <strong>ŠTA JE PLANIRANO</strong>
        <p id="official-package-copy">Kotizacija 25 KM, s uključenom finišerskom medaljom. Za područje Tuzlanskog kantona planirano je lično uručenje; za ostala mjesta dostava poštom, uz poštarinu prema važećoj proceduri Pošte.</p>
      </div>

      <div class="reg-age">
        <span class="reg-age-mark" aria-hidden="true">18+</span>
        <div><strong>USLOV UČEŠĆA</strong>Prijava i učešće namijenjeni su isključivo osobama koje imaju najmanje 18 godina na dan početka odabranog formata.</div>
      </div>

      <div class="reg-closed reg-submit-locked" role="status" style="margin-top:20px">
        <div><strong>JAVNA REGISTRACIJA JOŠ NIJE OTVORENA</strong>Slanje prijave i plaćanje su isključeni. Prije aktivacije moraju biti potvrđeni odgovorni organizator, konačna pravila, obavijest o obradi ličnih podataka i način naplate.</div>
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
      ? "LIVE · INDIVIDUALNI IZAZOV"
      : "VIRTUAL · UČEŠĆE BILO GDJE";
    form.querySelector("#official-route-copy").textContent = live
      ? "LIVE je planiran kao samostalni izazov u Tuzli, bez zajedničkog starta i organizovanog okupljanja. Učesnik sam bira sigurnu rutu i vlastiti tempo. Planirani period: 1. mart – 20. april 2027."
      : "VIRTUAL format je planiran za učešće s lokacije po izboru, u zemlji ili inostranstvu. Planirani period: 5. mart – 25. april 2027.";
    form.querySelector("#official-package-copy").textContent = live
      ? "Kotizacija iznosi 25 KM, a finišerska medalja je uključena. Na području TK planirano je lično uručenje; izvan TK dostava poštom uz poštarinu prema važećoj proceduri Pošte."
      : "Kotizacija iznosi 20 KM, a finišerska medalja je uključena. Na području TK planirano je lično uručenje; izvan TK dostava poštom uz poštarinu prema važećoj proceduri Pošte.";
  };


  // Browser-only simulation. No personal data, network request, database write,
  // payment, or persistent storage is used by this test flow.
  const testFlow = document.createElement("section");
  testFlow.className = "reg-payment";
  testFlow.id = "registration-test-flow";
  testFlow.setAttribute("aria-live", "polite");
  testFlow.innerHTML = `
    <strong>TESTNI TOK PRIJAVE</strong>
    <p>Provjeri korake prijave bez unošenja ličnih podataka. Ovo je samo simulacija i ne predstavlja stvarnu prijavu.</p>
    <div id="test-flow-content" style="margin-top:14px">
      <button type="button" class="reg-btn" id="test-flow-start">POKRENI SIMULACIJU</button>
    </div>
  `;
  form.querySelector(".reg-official-preview").append(testFlow);

  let testStep = 0;
  let termsChecked = false;
  let privacyChecked = false;
  const flowContent = testFlow.querySelector("#test-flow-content");

  function renderTestStep() {
    if (testStep === 0) {
      flowContent.innerHTML = `
        <p><strong>Korak 1 od 3 · Izbor</strong></p>
        <p>Odabrano: <strong>${formatInputs.find(input => input.checked)?.value === "live" ? "LIVE · TUZLA" : "VIRTUAL · BILO GDJE"}</strong>, distanca <strong>${distance.value}K</strong>.</p>
        <p class="reg-help">Promijeni format ili distancu iznad ako želiš testirati drugu kombinaciju.</p>
        <button type="button" class="reg-btn" id="test-flow-next">NASTAVI</button>
      `;
    } else if (testStep === 1) {
      flowContent.innerHTML = `
        <p><strong>Korak 2 od 3 · Simulacija potvrda</strong></p>
        <label class="reg-medal" style="display:flex;margin:12px 0">
          <input type="checkbox" id="test-terms" ${termsChecked ? "checked" : ""}>
          <span><strong>Test potvrde pravila</strong><small>Simuliram da je ovaj korak potvrđen. Ovo nije stvarna saglasnost.</small></span>
        </label>
        <label class="reg-medal" style="display:flex;margin:12px 0">
          <input type="checkbox" id="test-privacy" ${privacyChecked ? "checked" : ""}>
          <span><strong>Test potvrde obavijesti o privatnosti</strong><small>Simuliram da je ovaj korak pregledan. Ne prikupljaju se lični podaci.</small></span>
        </label>
        <div class="reg-actions">
          <button type="button" class="reg-btn" id="test-flow-back">NAZAD</button>
          <button type="button" class="reg-btn primary" id="test-flow-next" ${termsChecked && privacyChecked ? "" : "disabled"}>NASTAVI</button>
        </div>
      `;
      flowContent.querySelector("#test-terms").addEventListener("change", event => {
        termsChecked = event.target.checked;
        renderTestStep();
      });
      flowContent.querySelector("#test-privacy").addEventListener("change", event => {
        privacyChecked = event.target.checked;
        renderTestStep();
      });
    } else {
      flowContent.innerHTML = `
        <p><strong>Korak 3 od 3 · Završna provjera</strong></p>
        <p>Simulacija je završena za izbor <strong>${formatInputs.find(input => input.checked)?.value === "live" ? "LIVE" : "VIRTUAL"}</strong>, distancu <strong>${distance.value}K</strong>.</p>
        <p><strong>TEST USPJEŠAN — NIJE POSLANA PRIJAVA.</strong></p>
        <p class="reg-help">Nisu poslani podaci, nije izvršen upis u Supabase, nije pokrenuto plaćanje i ništa nije sačuvano u pregledniku.</p>
        <button type="button" class="reg-btn" id="test-flow-reset">PONOVI SIMULACIJU</button>
      `;
    }
    flowContent.querySelector("#test-flow-next")?.addEventListener("click", () => {
      if (testStep === 0) testStep = 1;
      else if (termsChecked && privacyChecked) testStep = 2;
      renderTestStep();
    });
    flowContent.querySelector("#test-flow-back")?.addEventListener("click", () => {
      testStep = 0;
      renderTestStep();
    });
    flowContent.querySelector("#test-flow-reset")?.addEventListener("click", () => {
      testStep = 0;
      termsChecked = false;
      privacyChecked = false;
      renderTestStep();
    });
  }

  testFlow.querySelector("#test-flow-start").addEventListener("click", () => {
    testStep = 0;
    termsChecked = false;
    privacyChecked = false;
    renderTestStep();
  });

  formatInputs.forEach(input => input.addEventListener("change", refresh));
  distance.addEventListener("change", refresh);
  refresh();
})();