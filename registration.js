/* Registration preview only. No network requests, storage, database writes or payment calls. */
(() => {
  const form = document.querySelector("#registration-form");
  if (!form) return;
  const steps = [...form.querySelectorAll("[data-step]")];
  const bars = [...document.querySelectorAll("[data-progress]")];
  const format = document.querySelector("#format");
  const distance = document.querySelector("#distance");
  const medal = document.querySelector("#medal");
  let step = 1;
  const options = [5,10,15,21,42];
  function show(next) {
    step = next;
    steps.forEach(section => section.classList.toggle("reg-hidden", Number(section.dataset.step) !== step));
    bars.forEach(bar => bar.classList.toggle("active", Number(bar.dataset.progress) <= step));
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    window.scrollTo({top:0,behavior:reduceMotion?"auto":"smooth"});
  }
  function validate(section) {
    const fields = [...section.querySelectorAll("input,select")].filter(el => el.required && !el.disabled);
    for (const field of fields) {
      if (!field.checkValidity()) { field.reportValidity(); field.focus(); return false; }
    }
    return true;
  }
  function updateDistances() {
    distance.innerHTML = '<option value="">Odaberi distancu</option>';
    options.forEach(km => {
      const option = document.createElement("option");
      option.value = String(km);
      option.textContent = km + "K";
      distance.append(option);
    });
  }
  format?.addEventListener("change", updateDistances);
  document.querySelector("#next-step")?.addEventListener("click", () => {
    if (!validate(steps[0])) return;
    if (medal?.checked) {
      show(2);
      const deliveryCity = document.querySelector("#delivery-city");
      if (!deliveryCity.value) deliveryCity.value = document.querySelector("#city").value;
    } else {
      renderSummary();
      show(3);
    }
  });
  document.querySelector("#back-step")?.addEventListener("click", () => show(1));
  document.querySelector("#review-step")?.addEventListener("click", () => {
    if (!validate(steps[1])) return;
    renderSummary();
    show(3);
  });
  document.querySelector("#edit-step")?.addEventListener("click", () => show(medal?.checked ? 2 : 1));
  function renderSummary() {
    const data = new FormData(form);
    const values = [
      ["UČESNIK", data.get("full_name")],
      ["EMAIL", data.get("email")],
      ["GODINE", data.get("age")],
      ["GRAD", data.get("city")],
      ["KLUB / TIM", data.get("club") || "Nije navedeno"],
      ["FORMAT", data.get("category") === "live" ? "LIVE · Tuzla" : "VIRTUAL · BiH"],
      ["DISTANCA", data.get("distance_km") + "K"],
      ["MEDALJA", medal.checked ? "Da" : "Ne"]
    ];
    if (medal.checked) {
      values.push(["ADRESA", [data.get("address"),data.get("postal_code"),data.get("delivery_city"),data.get("country")].filter(Boolean).join(", ")]);
      values.push(["TELEFON ZA DOSTAVU", data.get("phone")]);
    }
    const summary = document.querySelector("#registration-summary");
    summary.replaceChildren();
    values.forEach(([label,value]) => {
      const item = document.createElement("div");
      const small = document.createElement("small");
      const strong = document.createElement("strong");
      small.textContent = label;
      strong.textContent = value == null || value === "" ? "—" : String(value);
      item.append(small,strong);
      summary.append(item);
    });
  }
  form.addEventListener("submit", event => event.preventDefault());
  updateDistances();
})();