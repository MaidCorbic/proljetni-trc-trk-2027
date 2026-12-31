/* Live pace calculator for the homepage and results page. Calculates on every edit. */
(() => {
  const init = () => {
    const minutes = document.querySelector("#pace-minutes");
    const seconds = document.querySelector("#pace-seconds");
    const hours = document.querySelector("#pace-hours");
    const distance = document.querySelector("#pace-distance");
    const paceOutput = document.querySelector("#pace-average");
    const speedOutput = document.querySelector("#pace-speed");
    const summaryOutput = document.querySelector("#pace-summary");
    const finishOutput = document.querySelector("#pace-finish");
    const error = document.querySelector("#pace-error");
    const predictions = [...document.querySelectorAll("[data-prediction]")];
    const predictionCards = [...document.querySelectorAll("#pace-predictions .pace-prediction")];
    const splitsBody = document.querySelector("#pace-splits-body");
    const splitsCaption = document.querySelector("#pace-splits-caption");
    if (!minutes || !seconds || !distance) return;

    const duration = total => {
      const n = Math.max(0, Math.round(total));
      const h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), s = n % 60;
      return h ? `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}` : `${m}:${String(s).padStart(2,"0")}`;
    };
    const pace = total => {
      const n = Math.round(total);
      return `${Math.floor(n / 60)}:${String(n % 60).padStart(2,"0")}`;
    };
    const showError = message => {
      if (error) error.textContent = message;
      [paceOutput,speedOutput,summaryOutput,finishOutput].filter(Boolean).forEach(el => el.textContent = "—");
      predictions.forEach(el => el.textContent = "—");
      predictionCards.forEach(card => { const strong=card.querySelector("strong"); if(strong) strong.textContent="—"; });
      if (splitsBody) splitsBody.innerHTML = '<tr><td colspan="3">Unesi ispravne podatke za izračun.</td></tr>';
      if (splitsCaption) splitsCaption.textContent = "Čekaju se ispravni podaci";
    };
    const calculate = () => {
      const h = hours ? Number(hours.value || 0) : 0;
      const m = Number(minutes.value);
      const s = Number(seconds.value);
      const km = Number(distance.value);
      const valid = [h,m,s,km].every(Number.isFinite) && h >= 0 && h <= 99 &&
        m >= 0 && m <= 59 && s >= 0 && s <= 59 && km > 0 &&
        (h*3600 + m*60 + s) > 0;
      if (!valid) { showError("Unesi vrijeme između 0 i 99 sati, 0–59 minuta i 0–59 sekundi, te odaberi distancu."); return; }
      if (error) error.textContent = "";
      const total = h*3600 + m*60 + s;
      const secondsPerKm = total/km;
      const paceText = pace(secondsPerKm) + " / km";
      if (paceOutput) paceOutput.textContent = paceText;
      if (summaryOutput) summaryOutput.textContent = paceText;
      if (speedOutput) speedOutput.textContent = (km/(total/3600)).toFixed(1).replace(".",",") + " km/h";
      if (finishOutput) finishOutput.textContent = duration(total);
      const targets = [5,10,15,21,42];
      targets.forEach(target => {
        const predicted = total * Math.pow(target/km, 1.06);
        const node = predictions.find(el => Number(el.dataset.prediction) === target);
        if (node) node.textContent = duration(predicted);
        const card = predictionCards.find(el => Number((el.querySelector("span")?.textContent || "").replace(/[^0-9.]/g,"")) === target);
        if (card) { const strong=card.querySelector("strong"); if(strong) strong.textContent=duration(predicted); }
      });
      if (splitsBody) {
        const fragment = document.createDocumentFragment();
        const maxRows = Math.min(42, Math.floor(km));
        const threeCols = splitsBody.closest("table")?.querySelectorAll("thead th").length >= 3;
        for (let mark=1; mark<=maxRows; mark++) {
          const row=document.createElement("tr");
          const label=document.createElement("th"); label.scope="row"; label.textContent=mark+" km"; row.append(label);
          if (threeCols) { const segment=document.createElement("td"); segment.textContent=duration(secondsPerKm); row.append(segment); }
          const overall=document.createElement("td"); overall.textContent=duration(secondsPerKm*mark); row.append(overall);
          fragment.append(row);
        }
        splitsBody.replaceChildren(fragment);
      }
      if (splitsCaption) splitsCaption.textContent = `Ravnomjeran tempo / ${paceText}`;
    };
    [hours,minutes,seconds,distance].filter(Boolean).forEach(control => {
      control.addEventListener("input", calculate);
      control.addEventListener("change", calculate);
    });
    calculate();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();