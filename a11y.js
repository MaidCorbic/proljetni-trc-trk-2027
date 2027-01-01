(() => {
  "use strict";
  const init = () => {
    const root = document.documentElement;
    const toggle = document.querySelector(".mobile-a11y-toggle");
    const panel = document.getElementById("mobile-a11y-panel");
    const close = document.querySelector(".mobile-a11y-close");
    if (!toggle || !panel) return;
    const controls = [...panel.querySelectorAll("[data-a11y-action]")];
    const keys = ["larger", "contrast", "links", "motion"];
    const storageKey = "proljetni-trc-trk-a11y-settings-v2";
    const read = () => {
      try {
        const value = JSON.parse(localStorage.getItem(storageKey) || "{}");
        return Object.fromEntries(keys.map(key => [key, value[key] === true]));
      } catch { return Object.fromEntries(keys.map(key => [key, false])); }
    };
    let settings = read();
    const apply = () => {
      keys.forEach(key => {
        root.classList.toggle("a11y-" + key, settings[key]);
        controls.filter(button => button.dataset.a11yAction === key)
          .forEach(button => button.setAttribute("aria-pressed", String(settings[key])));
      });
      try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch {}
    };
    const closePanel = () => {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    };
    apply();
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", event => {
      event.preventDefault();
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) close?.focus();
    });
    close?.addEventListener("click", closePanel);
    controls.forEach(button => button.addEventListener("click", () => {
      const action = button.dataset.a11yAction;
      if (action === "reset") keys.forEach(key => { settings[key] = false; });
      else if (keys.includes(action)) settings[action] = !settings[action];
      else return;
      apply();
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) { closePanel(); toggle.focus(); }
    });
    document.addEventListener("click", event => {
      if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target)) closePanel();
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
