(() => {
  "use strict";
  const STORAGE = "proljetni-trc-trk-a11y-settings-v3";
  const KEYS = ["larger", "contrast", "links", "motion"];
  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) || "{}");
      return Object.fromEntries(KEYS.map(key => [key, saved[key] === true]));
    } catch (_) {
      return Object.fromEntries(KEYS.map(key => [key, false]));
    }
  };
  let settings = read();
  const apply = () => {
    KEYS.forEach(key => document.documentElement.classList.toggle("a11y-" + key, !!settings[key]));
    document.querySelectorAll("[data-a11y-action]").forEach(button => {
      const key = button.getAttribute("data-a11y-action");
      if (KEYS.includes(key)) button.setAttribute("aria-pressed", String(!!settings[key]));
      else if (key === "reset") button.setAttribute("aria-pressed", "false");
    });
    try { localStorage.setItem(STORAGE, JSON.stringify(settings)); } catch (_) {}
  };
  const getPanel = () => document.getElementById("mobile-a11y-panel");
  const getToggle = () => document.querySelector(".mobile-a11y-toggle");
  const closePanel = () => {
    const panel = getPanel(), toggle = getToggle();
    if (!panel) return;
    panel.classList.remove("is-open");
    panel.hidden = true;
    toggle?.setAttribute("aria-expanded", "false");
  };
  const openPanel = () => {
    const panel = getPanel(), toggle = getToggle();
    if (!panel) return;
    panel.hidden = false;
    panel.classList.add("is-open");
    toggle?.setAttribute("aria-expanded", "true");
  };
  apply();
  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;
    const toggle = target.closest(".mobile-a11y-toggle");
    if (toggle) {
      event.preventDefault();
      event.stopPropagation();
      const panel = getPanel();
      if (panel?.classList.contains("is-open")) closePanel();
      else openPanel();
      return;
    }
    if (target.closest(".mobile-a11y-close")) {
      event.preventDefault();
      event.stopPropagation();
      closePanel();
      return;
    }
    const actionButton = target.closest("#mobile-a11y-panel [data-a11y-action]");
    if (actionButton) {
      event.preventDefault();
      event.stopPropagation();
      const action = actionButton.getAttribute("data-a11y-action");
      if (action === "reset") KEYS.forEach(key => { settings[key] = false; });
      else if (KEYS.includes(action)) settings[action] = !settings[action];
      else return;
      apply();
      return;
    }
    const panel = getPanel();
    if (panel?.classList.contains("is-open") && !target.closest("#mobile-a11y-panel")) closePanel();
  }, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && getPanel()?.classList.contains("is-open")) {
      closePanel();
      getToggle()?.focus();
    }
  });
})();
