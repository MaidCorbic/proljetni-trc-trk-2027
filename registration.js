/* Official-style registration preview. Real submissions and payment remain disabled. */
(() => {
  const form = document.querySelector("#registration-form");
  if (!form) return;
  form.innerHTML = `
    <section class="reg-official-preview">
      <p class="reg-step-label">PROLJETNI TRČ-TRK / TUZLA 2027</p>
      <h2>Odaberi svoj start.</h2>
      <p class="reg-intro">Izaberi format i distancu da vidiš planirane uslove prijave. Ovaj obrazac je informativni pregled; ne traži lične podatke i ne šalje prijavu.</p>
      <div class="reg-grid">
        <div class="reg-field"><label for="official-format">FORMAT UČEŠĆA</label><select id="official-format"><option value="live">LIVE · TUZLA</option><option value="virtual">VIRTUAL · BiH</option></select></div>
        <div class="reg-field"><label for="official-distance">DISTANCA</label><select id="official-distance"><option value="5">5K</option><option value="10">10K</option><option value="15">15K</option><option value="21">21K · POLUMARATON</option><option value="42">42K · MARATON</option></select></div>
      </div>
      <div class="reg-summary" aria-live="polite">
        <div><small>FORMAT</small><strong id="official-summary-format">LIVE · TUZLA</strong></div>
        <div><small>DISTANCA</small><strong id="official-summary-distance">5K</strong></div>
        <div><small>PLANIRANA KOTIZACIJA</small><strong id="official-summary-price">25 KM</strong></div>
        <div><small>MEDALJA</small><strong>Planirana za učesnike</strong></div>
        <div><small>PLANIRANI PERIOD</small><strong id="official-summary-period">1. mart – 20. april 2027.</strong></div>
      </div>
      <div class="reg-payment"><strong id="official-route-heading">LIVE · INDIVIDUALNI IZAZOV</strong><p id="official-route-copy">LIVE je zamišljen kao samostalni rekreativni trening-izazov u Tuzli. Učesnik bira sigurnu rutu i vlastiti tempo; nema službene trase, zajedničkog starta, okupljanja, policijske pratnje ni zatvaranja saobraćaja. Period: 1. mart – 20. april 2027.</p></div><div class="reg-payment"><strong>ŠTA JE UKLJUČENO</strong><p>Planirana kotizacija: LIVE 25 KM · VIRTUAL 20 KM. Medalja je planirana za učesnike; dostava za VIRTUAL format može imati dodatni trošak. Cijene i uslovi podliježu konačnoj potvrdi organizatora.</p></div>
      <div class="reg-closed reg-submit-locked" role="status"><div><strong>PRIJAVE JOŠ NISU OTVORENE</strong>Zvanični prijavni obrazac i plaćanje biće aktivirani nakon potvrde organizatora, pravila događaja i uslova privatnosti.</div></div>
      <div class="reg-actions"><span class="reg-help">Informativni pregled · bez slanja podataka</span><button class="reg-btn primary" type="button" disabled aria-disabled="true">PRIJAVE USKORO</button></div>
    </section>`;
  const format = form.querySelector("#official-format");
  const distance = form.querySelector("#official-distance");
  const refresh = () => {
    const live = format.value === "live";
    form.querySelector("#official-summary-format").textContent = live ? "LIVE · TUZLA" : "VIRTUAL · BiH";
    form.querySelector("#official-summary-distance").textContent = distance.value + "K";
    form.querySelector("#official-summary-price").textContent = live ? "25 KM*" : "20 KM*";
    form.querySelector("#official-summary-period").textContent = live ? "1. mart – 20. april 2027." : "5. mart – 25. april 2027.";
    form.querySelector("#official-route-heading").textContent = live ? "LIVE · INDIVIDUALNI IZAZOV" : "VIRTUAL · UČEŠĆE IZ BiH";
    form.querySelector("#official-route-copy").textContent = live
      ? "LIVE je samostalni rekreativni trening-izazov u Tuzli, na sigurnoj ruti po izboru učesnika. Nema službene trase, okupljanja, policijske pratnje ni zatvaranja saobraćaja. Period: 1. mart – 20. april 2027."
      : "Virtualni učesnici mogu trčati na lokaciji po vlastitom izboru u Bosni i Hercegovini. Planirani period: 5. mart – 25. april 2027.";
  };
  format.addEventListener("change", refresh);
  distance.addEventListener("change", refresh);
  refresh();
})();