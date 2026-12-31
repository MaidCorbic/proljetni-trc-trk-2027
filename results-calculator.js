/* Pace and finish-time estimator. All calculations stay in the browser. */
(() => {
  const hours = document.querySelector("#pace-hours");
  const minutes = document.querySelector("#pace-minutes");
  const seconds = document.querySelector("#pace-seconds");
  const distance = document.querySelector("#pace-distance");
  const paceOutput = document.querySelector("#pace-average");
  const speedOutput = document.querySelector("#pace-speed");
  const error = document.querySelector("#pace-error");
  const predictions = [...document.querySelectorAll("[data-prediction]")];
  const splitsBody = document.querySelector("#pace-splits-body");
  const splitsCaption = document.querySelector("#pace-splits-caption");
  if (![hours, minutes, seconds, distance, paceOutput, speedOutput, error].every(Boolean)) return;

  const formatDuration = totalSeconds => {
    const rounded = Math.max(0, Math.round(totalSeconds));
    const h = Math.floor(rounded / 3600);
    const m = Math.floor((rounded % 3600) / 60);
    const s = rounded % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`
      : `${m}:${String(s).padStart(2,"0")}`;
  };
  const formatPace = secondsPerKm => {
    const rounded = Math.round(secondsPerKm);
    return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2,"0")} /km`;
  };
  const calculate = () => {
    const h = Number(hours.value);
    const m = Number(minutes.value);
    const s = Number(seconds.value);
    const km = Number(distance.value);
    const valid = [h,m,s,km].every(Number.isFinite)
      && h >= 0 && h <= 99 && m >= 0 && m <= 59 && s >= 0 && s <= 59
      && km > 0 && (h * 3600 + m * 60 + s) > 0;
    if (!valid) {
      paceOutput.textContent = "—";
      speedOutput.textContent = "—";
      predictions.forEach(node => { node.textContent = "—"; });
      if (splitsBody) splitsBody.replaceChildren();
      if (splitsCaption) splitsCaption.textContent = "Unesi ispravne podatke";
      error.textContent = "Unesi ispravno vrijeme i odaberi distancu.";
      return;
    }
    error.textContent = "";
    const totalSeconds = h * 3600 + m * 60 + s;
    const paceSeconds = totalSeconds / km;
    paceOutput.textContent = formatPace(paceSeconds);
    speedOutput.textContent = `${(km / (totalSeconds / 3600)).toFixed(1).replace(".",",")} km/h`;
    predictions.forEach(node => {
      const targetKm = Number(node.dataset.prediction);
      // Riegel estimate: T2 = T1 × (D2 / D1)^1.06.
      const predictedSeconds = totalSeconds * Math.pow(targetKm / km, 1.06);
      node.textContent = formatDuration(predictedSeconds);
    });
    if (splitsBody) {
      const fragment = document.createDocumentFragment();
      for (let kmMark = 1; kmMark <= km; kmMark += 1) {
        const row = document.createElement("tr");
        const kmCell = document.createElement("th");
        kmCell.scope = "row";
        kmCell.textContent = `${kmMark}. km`;
        const segmentCell = document.createElement("td");
        segmentCell.textContent = formatDuration(paceSeconds);
        const totalCell = document.createElement("td");
        totalCell.textContent = formatDuration(paceSeconds * kmMark);
        row.append(kmCell, segmentCell, totalCell);
        fragment.append(row);
      }
      splitsBody.replaceChildren(fragment);
    }
    if (splitsCaption) splitsCaption.textContent = `Ravnomjeran tempo / ${formatPace(paceSeconds)}`;
  };
  [hours,minutes,seconds,distance].forEach(control => {
    control.addEventListener("input", calculate);
    control.addEventListener("change", calculate);
  });
  calculate();
})();
