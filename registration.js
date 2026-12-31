/* Isolated local test registrations. No personal data, network writes or payment calls. */
(() => {
  const form = document.querySelector("#registration-form");
  if (!form) return;
  const key = "trctrk_test_registrations_v1";
  form.innerHTML = `
    <section class="reg-test-panel">
      <p class="reg-step-label">TESTNI REŽIM / BEZ STVARNIH PODATAKA</p>
      <h2>Testna prijava</h2>
      <p class="reg-intro">Ova demonstracija čuva samo sintetički testni zapis u ovom pregledniku. Ne unosi ime, email, adresu ili telefon stvarne osobe. Ne šalje podatke na server i ne naplaćuje.</p>
      <div class="reg-grid">
        <div class="reg-field"><label for="test-format">FORMAT</label><select id="test-format" required><option value="live">LIVE · Tuzla</option><option value="virtual">VIRTUAL · BiH</option></select></div>
        <div class="reg-field"><label for="test-distance">DISTANCA</label><select id="test-distance" required><option>5</option><option>10</option><option>15</option><option>21</option><option>42</option></select></div>
        <div class="reg-field"><label for="test-city">TESTNI GRAD</label><select id="test-city"><option>Tuzla (test)</option><option>Sarajevo (test)</option><option>Banja Luka (test)</option><option>Mostar (test)</option><option>Drugi grad (test)</option></select></div>
        <div class="reg-field"><label for="test-medal">MEDALJA</label><select id="test-medal"><option value="yes">Da — test</option><option value="no">Ne</option></select></div>
      </div>
      <div class="reg-payment"><strong>TESTNI ZAPIS</strong><p>Klikom se generiše TEST ID i čuva lokalno. Ovo nije registracija za događaj niti potvrda mjesta.</p></div>
      <div class="reg-actions"><span class="reg-help">Samo sintetički podaci</span><button class="reg-btn primary" type="submit">SAČUVAJ TESTNU PRIJAVU</button></div>
      <p class="reg-legal" id="test-result" role="status" aria-live="polite"></p>
    </section>`;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const record = {
      id: "TEST-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2,6).toUpperCase(),
      full_name: "TEST UČESNIK",
      email: "",
      city: document.querySelector("#test-city").value,
      category: document.querySelector("#test-format").value,
      distance_km: Number(document.querySelector("#test-distance").value),
      medal_status: document.querySelector("#test-medal").value === "yes" ? "test_requested" : "not_requested",
      payment_status: "test_only_not_paid",
      registration_status: "test_only",
      created_at: new Date().toISOString(),
      test_record: true
    };
    try {
      const rows = JSON.parse(localStorage.getItem(key) || "[]");
      rows.unshift(record);
      localStorage.setItem(key, JSON.stringify(rows.slice(0,500)));
      document.querySelector("#test-result").textContent = "Testni zapis sačuvan: " + record.id + ". Vidljiv je u admin panelu samo u ovom pregledniku.";
    } catch {
      document.querySelector("#test-result").textContent = "Preglednik nije dozvolio lokalno čuvanje. Provjeri postavke privatnosti.";
    }
  });
})();