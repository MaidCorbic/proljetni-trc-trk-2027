
"use strict";

/* =========================================================
   PROLJETNI TRČ-TRK TUZLA 2027
   INTERACTIVE EXPERIENCE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  // Render real content immediately; the delayed skeleton caused layout shifts
  // after refresh, particularly on slower mobile connections.
  document.getElementById("siteSkeleton")?.remove();
  document.body.classList.remove("page-loading");

  /* =======================================================
     HELPERS
  ======================================================= */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Portal the shared header to <html>. A fixed element nested inside page
  // wrappers/body can stop tracking the viewport when an ancestor clips,
  // transforms or creates a containing block (notably on mobile browsers).
  const viewportHeader = document.querySelector(".site-header");
  if (viewportHeader && viewportHeader.parentElement !== document.documentElement) {
    document.documentElement.insertBefore(viewportHeader, document.body);
  }
const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const safeText = (element, value) => {
    if (element) element.textContent = value;
  };

  /* =======================================================
     SCROLL PROGRESS
     Lightweight, passive and responsive.
  ======================================================= */

  const visualDistanceKm = 42;
  let progressBar = $("#scrollProgressBar");
  let scrollDistanceValue = $("#scrollDistanceValue");
  let scrollTicking = false;

  // Inner pages share the same tracker even when their HTML has no
  // dedicated progress markup. Keep the homepage's existing elements.
  if (!$("#scrollProgress")) {
    const progressTrack = document.createElement("div");
    progressTrack.className = "scroll-progress";
    progressTrack.id = "scrollProgress";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", "Put kroz sajt");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    progressBar = document.createElement("div");
    progressBar.className = "scroll-progress-bar";
    progressBar.id = "scrollProgressBar";
    progressTrack.appendChild(progressBar);
    document.body.prepend(progressTrack);
  }

  if (!scrollDistanceValue) {
    const distanceLabel = document.createElement("div");
    distanceLabel.className = "scroll-distance-label";
    distanceLabel.setAttribute("aria-label", "Vizuelni napredak kroz stranicu");
    // Shared coral-blue meter styling is supplied by styles.css.
    distanceLabel.innerHTML =
      '<span class="scroll-distance-caption">PUT KROZ SAJT</span>' +
      '<strong id="scrollDistanceValue">0,0</strong>' +
      '<span class="scroll-distance-unit">/ 42 KM</span>';
    const header = $(".site-header");
    (header || document.body).appendChild(distanceLabel);
    scrollDistanceValue = $("#scrollDistanceValue");
  }


  // Canonical mobile header layout, applied after the header is moved to <html>.
  const headerRoot = document.querySelector(".site-header");
  const a11yButton = headerRoot?.querySelector(":scope > .mobile-a11y-toggle");
  const menuToggle = headerRoot?.querySelector(":scope > .menu-toggle");
  const brand = headerRoot?.querySelector(":scope > .brand");
  const distanceLabel = headerRoot?.querySelector(":scope > .scroll-distance-label");
  if (headerRoot && distanceLabel) {
    if (a11yButton && distanceLabel.nextElementSibling !== a11yButton) headerRoot.insertBefore(distanceLabel, a11yButton);
    const imp = (el, prop, value) => el?.style.setProperty(prop, value, "important");
    const mobile = window.matchMedia("(max-width:700px)").matches;
    if (mobile) {
      imp(headerRoot,"display","grid");
      imp(headerRoot,"grid-template-columns","minmax(0,1fr) auto 42px 42px");
      imp(headerRoot,"grid-template-rows","64px"); imp(headerRoot,"align-items","center");
      imp(headerRoot,"column-gap","10px"); imp(headerRoot,"height","64px");
      imp(headerRoot,"min-height","64px"); imp(headerRoot,"padding","0 10px");
      imp(brand,"grid-column","1"); imp(brand,"grid-row","1");
      imp(distanceLabel,"grid-column","2"); imp(distanceLabel,"grid-row","1");
      imp(distanceLabel,"position","static"); imp(distanceLabel,"transform","translateY(9px)");
      imp(distanceLabel,"display","inline-flex"); imp(distanceLabel,"align-items","baseline");
      imp(distanceLabel,"justify-content","flex-end"); imp(distanceLabel,"justify-self","end"); imp(distanceLabel,"width","max-content");
      imp(distanceLabel,"min-width","88px"); imp(distanceLabel,"max-width","104px");
      imp(distanceLabel,"height","40px"); imp(distanceLabel,"min-height","40px");
      imp(distanceLabel,"padding","0"); imp(distanceLabel,"margin","0 3px 0 0"); imp(distanceLabel,"gap","4px");
      imp(distanceLabel,"background","transparent"); imp(distanceLabel,"background-image","none");
      imp(distanceLabel,"border","0"); imp(distanceLabel,"border-radius","0"); imp(distanceLabel,"box-shadow","none");
      imp(distanceLabel,"backdrop-filter","none"); imp(distanceLabel,"overflow","visible");
      imp(menuToggle,"grid-column","3"); imp(menuToggle,"grid-row","1");
      imp(a11yButton,"grid-column","4"); imp(a11yButton,"grid-row","1");
      for (const control of [a11yButton,menuToggle]) {
        imp(control,"position","static"); imp(control,"transform","none");
        imp(control,"width","42px"); imp(control,"min-width","42px"); imp(control,"height","42px");
        imp(control,"min-height","42px"); imp(control,"margin","0"); imp(control,"justify-self","stretch");
        imp(control,"align-self","center");
      }
    }
    imp(distanceLabel.querySelector("strong"),"color","#2f8069");
    imp(distanceLabel.querySelector("strong"),"-webkit-text-fill-color","#2f8069");
    imp(distanceLabel.querySelector("strong"),"font-size",mobile?"26px":"26px");
    imp(distanceLabel.querySelector(".scroll-distance-unit"),"color","#ff765f");
    imp(distanceLabel.querySelector(".scroll-distance-unit"),"-webkit-text-fill-color","#ff765f");
    imp(distanceLabel.querySelector(".scroll-distance-unit"),"font-size","12px");
    imp(distanceLabel.querySelector(".scroll-distance-caption"),"display","none");
  }
  if (!document.getElementById("header-counter-no-shimmer")) {
    const style=document.createElement("style"); style.id="header-counter-no-shimmer";
    style.textContent=".site-header>.scroll-distance-label:before,.site-header>.scroll-distance-label:after{content:none!important;display:none!important;animation:none!important;background:none!important}";
    document.head.appendChild(style);
  }

  // Header positioning is controlled centrally in styles.css for every page and viewport.

  // Measure the complete document, not an individual section. This keeps
  // the scale correct after responsive reflow, image loading and orientation changes.
  function updateScrollProgress() {
    const scroller = document.scrollingElement || document.documentElement;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const scrollableHeight = Math.max(0, scroller.scrollHeight - viewportHeight);
    const scrollPosition = Math.max(0, Math.min(scroller.scrollTop || window.scrollY || 0, scrollableHeight));
    const progress = scrollableHeight > 0 ? scrollPosition / scrollableHeight : 0;
    const percent = progress * 100;

    if (progressBar) {
      progressBar.style.width = percent.toFixed(3) + "%";
      progressBar.parentElement?.setAttribute("aria-valuenow", String(Math.round(percent)));
    }

    // Website-progress metaphor only; it is not participant race data.
    if (scrollDistanceValue) {
      scrollDistanceValue.textContent = (progress * visualDistanceKm).toFixed(1).replace(".", ",");
    }

    scrollTicking = false;
  }

  function onPageScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollProgress);
  }

  window.addEventListener("scroll", onPageScroll, { passive: true });
  window.addEventListener("resize", onPageScroll, { passive: true });
  window.addEventListener("orientationchange", onPageScroll, { passive: true });
  window.visualViewport?.addEventListener("resize", onPageScroll, { passive: true });
  window.visualViewport?.addEventListener("scroll", onPageScroll, { passive: true });
  window.addEventListener("load", onPageScroll, { once: true });
  window.addEventListener("pageshow", onPageScroll, { passive: true });

  // Avoid observing all document size changes; viewport/load events refresh
  // the progress indicator without repeated layout measurements.
  updateScrollProgress();

  /* =======================================================
     MOBILE NAVIGATION
  ======================================================= */

  const menuButton = $(".menu-toggle");
  const nav = $(".nav");

  function closeMenu() {
    if (!nav || !menuButton) return;

    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Otvori navigaciju");
    $(".mobile-bottom-more")?.setAttribute("aria-expanded", "false");
  }

  function toggleMenu() {
    if (!nav || !menuButton) return;

    const isOpen = nav.classList.toggle("open");

    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Zatvori navigaciju" : "Otvori navigaciju"
    );
    $(".mobile-bottom-more")?.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) nav.querySelector("a")?.focus({ preventScroll: true });
  }

  menuButton?.addEventListener("click", toggleMenu);

  $$(".nav a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav?.classList.contains("open")) { closeMenu(); menuButton?.focus(); }
  });

  document.addEventListener("click", event => {
    if (
      nav?.classList.contains("open") &&
      !nav.contains(event.target) &&
      !menuButton?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  /* MOBILE BOTTOM NAV — section highlighting and existing menu access. */
  const bottomNav = $(".mobile-bottom-nav");
  const bottomNavLinks = bottomNav ? $$("a.mobile-bottom-link[href^='#']", bottomNav) : [];
  const bottomMore = $(".mobile-bottom-more", bottomNav || document);

  bottomMore?.addEventListener("click", () => {
    menuButton?.click();
    const expanded = menuButton?.getAttribute("aria-expanded") === "true";
    bottomMore.setAttribute("aria-expanded", String(expanded));
  });

  if ("IntersectionObserver" in window && bottomNavLinks.length) {
    const bottomActiveObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const activeHref = "#" + entry.target.id;
        bottomNavLinks.forEach(link => {
          const active = link.getAttribute("href") === activeHref;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });
    bottomNavLinks.forEach(link => {
      const section = $(link.getAttribute("href"));
      if (section) bottomActiveObserver.observe(section);
    });
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1650) closeMenu();
  });

  /* =======================================================
     HERO PHOTO GALLERY
     Five unique Tuzla photos on desktop; one static image on phones.
  ======================================================= */

  const heroGallery = $(".hero-gallery");
  if (heroGallery) {
    const heroSlides = $(".hero-photo-slide", heroGallery);
    const heroDots = $("[data-hero-dot]", heroGallery);
    const heroPrev = $("[data-hero-prev]", heroGallery);
    const heroNext = $("[data-hero-next]", heroGallery);
    const heroCount = $("[data-hero-count]", heroGallery);
    const mobileHero = window.matchMedia("(max-width: 700px)");
    let activeHeroSlide = 0;
    let heroTimer = null;
    let heroPaused = false;

    function showHeroSlide(nextIndex) {
      if (!heroSlides.length) return;
      activeHeroSlide = (nextIndex + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, index) => {
        const active = index === activeHeroSlide;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      heroDots.forEach((dot, index) => {
        dot.setAttribute("aria-pressed", String(index === activeHeroSlide));
      });
      safeText(heroCount, String(activeHeroSlide + 1).padStart(2, "0") +
        " / " + String(heroSlides.length).padStart(2, "0"));
    }

    function stopHeroTimer() {
      if (heroTimer) {
        clearInterval(heroTimer);
        heroTimer = null;
      }
    }

    function startHeroTimer() {
      stopHeroTimer();
      if (prefersReducedMotion || document.hidden || heroSlides.length < 2) return;
      heroTimer = setInterval(() => {
        if (!heroPaused) showHeroSlide(activeHeroSlide + 1);
      }, 6200);
    }

    heroPrev?.addEventListener("click", () => showHeroSlide(activeHeroSlide - 1));
    heroNext?.addEventListener("click", () => showHeroSlide(activeHeroSlide + 1));
    heroDots.forEach(dot => {
      dot.addEventListener("click", () => {
        const requested = Number(dot.dataset.heroDot);
        if (Number.isInteger(requested)) showHeroSlide(requested);
      });
    });
    heroGallery.addEventListener("keydown", event => {
      if (event.target !== heroGallery) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showHeroSlide(activeHeroSlide - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showHeroSlide(activeHeroSlide + 1);
      }
    });
    let heroTouchStartX = null;
    let heroTouchStartY = null;
    heroGallery.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse" || event.target.closest("button,a")) return;
      heroTouchStartX = event.clientX;
      heroTouchStartY = event.clientY;
    }, {passive:true});
    heroGallery.addEventListener("pointerup", event => {
      if (heroTouchStartX === null || heroTouchStartY === null) return;
      const deltaX = event.clientX - heroTouchStartX;
      const deltaY = event.clientY - heroTouchStartY;
      heroTouchStartX = null;
      heroTouchStartY = null;
      if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
        showHeroSlide(activeHeroSlide + (deltaX < 0 ? 1 : -1));
      }
    }, {passive:true});
    heroGallery.addEventListener("pointercancel", () => {
      heroTouchStartX = null;
      heroTouchStartY = null;
    }, {passive:true});
    heroGallery.addEventListener("pointerenter", () => { heroPaused = true; });
    heroGallery.addEventListener("pointerleave", () => { heroPaused = false; });
    heroGallery.addEventListener("focusin", () => { heroPaused = true; });
    heroGallery.addEventListener("focusout", event => {
      if (!heroGallery.contains(event.relatedTarget)) heroPaused = false;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopHeroTimer();
      else startHeroTimer();
    });
    const handleHeroViewportChange = () => {
      // Keep the same selected slide and controls when crossing the breakpoint.
      startHeroTimer();
    };
    if (typeof mobileHero.addEventListener === "function") {
      mobileHero.addEventListener("change", handleHeroViewportChange);
    } else if (typeof mobileHero.addListener === "function") {
      mobileHero.addListener(handleHeroViewportChange);
    }
    showHeroSlide(0);
    startHeroTimer();
  }

  /* =======================================================
     DISTANCE SELECTOR
     Informational only — no registration.
  ======================================================= */

  const distanceCards = $$(
    ".distance-option[data-race-type][data-distance]"
  );

  const selectionTitle = $("#selection-result strong");
  const selectionText = $("#selection-result p");
  const selectionResult = $("#selection-result");

  const distanceNames = {
    "5": "5K",
    "10": "10K",
    "15": "15K",
    "21": "Polumaraton",
    "42": "Maraton"
  };

  let selectedDistanceCard = null;
  let selectionHistoryAdded = false;

  function clearDistanceSelection() {
    selectedDistanceCard = null;
    distanceCards.forEach(item => {
      item.setAttribute("aria-pressed", "false");
      item.classList.remove("is-selected");
    });

    if (selectionResult) selectionResult.hidden = true;
    safeText(selectionTitle, "");
    safeText(selectionText, "");
  }

  function selectDistance(card) {
    if (!card) return;

    // A single choice across LIVE and VIRTUAL; clicking it again clears it.
    if (selectedDistanceCard === card) {
      clearDistanceSelection();
      if (selectionHistoryAdded) {
        selectionHistoryAdded = false;
        history.replaceState(
          { ...(history.state || {}), distanceChoice: false },
          "",
          location.href
        );
      }
      return;
    }

    selectedDistanceCard = card;
    distanceCards.forEach(item => {
      const selected = item === card;
      item.setAttribute("aria-pressed", String(selected));
      item.classList.toggle("is-selected", selected);
    });

    const type = card.dataset.raceType;
    const distance = card.dataset.distance;
    const label = distanceNames[distance] || `${distance}K`;
    const descriptions = {
      LIVE: {
        "5": "5 kilometara kroz Tuzlu. Izaberi preporučenu crvenu Stazu 3 na Panonskim jezerima ili vlastitu sigurnu i javno dostupnu rutu. Cilj je završiti prijavljenih 5 km i dostaviti GPS dokaz prema konačnim uputama.",
        "10": "10 kilometara u LIVE formatu u Tuzli. Trči Stazu 3 ili odaberi vlastitu sigurnu i javno dostupnu trasu. Ruta je tvoj izbor, a prijavljena GPS distanca ostaje ista za sve učesnike.",
        "15": "15 kilometara za duži proljetni izazov u Tuzli. Možeš koristiti mapiranu Stazu 3 ili vlastitu sigurnu i javno dostupnu rutu. Važno je ostvariti punih 15 km i pratiti službene GPS upute.",
        "21": "21 kilometar — polumaratonska distanca u LIVE formatu. Odaberi Stazu 3 na Panonskim jezerima ili vlastitu sigurnu i javno dostupnu rutu u Tuzli. Za obje opcije važi ista prijavljena distanca i GPS provjera.",
        "42": "42 kilometra — maratonska distanca u LIVE formatu. Učestvuj na preporučenoj Stazi 3 ili na vlastitoj sigurnoj i javno dostupnoj ruti u Tuzli. Planiraj trasu pažljivo i završi prijavljenih 42 km uz GPS dokaz."
      },
      VIRTUAL: {
        "5": "5 kilometara — proljetni izazov koji možeš završiti na lokaciji po izboru, u BiH ili inostranstvu. Odaberi sigurnu rutu, zabilježi aktivnost i prati konačne GPS upute organizatora.",
        "10": "10 kilometara gdje god da se nalaziš. VIRTUAL format ti omogućava da odabereš vlastitu lokaciju u BiH ili inostranstvu i završiš prijavljenih 10 km u objavljenom periodu.",
        "15": "15 kilometara na tvojoj lokaciji. Pridruži se iz BiH ili inostranstva, odaberi sigurnu trasu i ostvari prijavljenu distancu. Način GPS potvrde bit će preciziran u konačnim uputama.",
        "21": "21 kilometar — VIRTUAL polumaratonski izazov bez obzira na tvoju lokaciju. Trči u BiH ili inostranstvu, na sigurnoj ruti po izboru, i zabilježi prijavljenu distancu prema konačnim pravilima.",
        "42": "42 kilometra — VIRTUAL maratonski izazov koji možeš ostvariti na lokaciji po izboru u BiH ili inostranstvu. Isplaniraj sigurnu trasu i prati službene upute za evidentiranje rezultata."
      }
    };
    safeText(selectionTitle, `${type} · ${label} (${distance} km)`);
    safeText(selectionText, descriptions[type]?.[distance] || "Odabrana distanca je dio planiranog programa događaja.");
    if (selectionResult) {
      selectionResult.dataset.raceType = type;
      selectionResult.hidden = false;
      selectionResult.classList.remove("selection-animation");
      void selectionResult.offsetWidth;
      selectionResult.classList.add("selection-animation");
    }

    if (!selectionHistoryAdded) {
      history.pushState(
        { ...(history.state || {}), distanceChoice: true },
        "",
        location.href
      );
      selectionHistoryAdded = true;
    }
  }

  distanceCards.forEach(card => {
    card.setAttribute("aria-pressed", "false");
    card.classList.remove("is-selected");

    card.addEventListener("click", () => selectDistance(card));
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectDistance(card);
      }
    });
  });

  // Clicking anywhere outside the selector clears the current choice.
  document.addEventListener("click", event => {
    if (selectedDistanceCard && !event.target.closest(".distance-option")) {
      clearDistanceSelection();
      selectionHistoryAdded = false;
    }
  });

  // Browser Back and Escape also clear the selection.
  window.addEventListener("popstate", () => {
    clearDistanceSelection();
    selectionHistoryAdded = false;
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && selectedDistanceCard) {
      clearDistanceSelection();
      selectionHistoryAdded = false;
    }
  });

  /* =======================================================
     PACE & FINISH-TIME ESTIMATOR
     Local calculation only — no network or storage.
  ======================================================= */
  const paceMinutesInput = $("#pace-minutes");
  const paceSecondsInput = $("#pace-seconds");
  const paceDistanceInput = $("#pace-distance");
  const paceError = $("#pace-error");
  const paceSummary = $("#pace-summary");
  const paceFinish = $("#pace-finish");
  const pacePredictions = $("#pace-predictions");
  const paceSplitsBody = $("#pace-splits-body");
  const paceSplitsCaption = $("#pace-splits-caption");

  function formatRaceTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      : `${minutes}:${String(seconds).padStart(2, "0")}`;
  }

  function updatePaceEstimate() {
    if (!paceMinutesInput || !paceSecondsInput || !paceDistanceInput) return;
    const minutes = Number(paceMinutesInput.value);
    const seconds = Number(paceSecondsInput.value);
    const distance = Number(paceDistanceInput.value);
    const valid = Number.isInteger(minutes) && minutes >= 3 && minutes <= 20
      && Number.isInteger(seconds) && seconds >= 0 && seconds <= 59
      && [5, 10, 15, 21, 42].includes(distance);

    if (!valid) {
      safeText(paceError, "Unesi tempo od 3:00 do 20:59 min/km i odaberi jednu od ponuđenih distanci.");
      if (paceFinish) safeText(paceFinish, "—");
      if (pacePredictions) pacePredictions.setAttribute("aria-hidden", "true");
      if (paceSplitsBody) paceSplitsBody.replaceChildren();
      return;
    }

    safeText(paceError, "");
    if (pacePredictions) pacePredictions.removeAttribute("aria-hidden");
    const paceSeconds = minutes * 60 + seconds;
    const paceLabel = `${minutes}:${String(seconds).padStart(2, "0")}`;
    if (paceSummary) safeText(paceSummary, `${paceLabel} / km`);
    if (paceFinish) safeText(paceFinish, formatRaceTime(paceSeconds * distance));

    if (pacePredictions) {
      pacePredictions.replaceChildren();
      [5, 10, 15, 21, 42].forEach(km => {
        const tile = document.createElement("div");
        tile.className = "pace-prediction";
        const label = document.createElement("span");
        label.textContent = `${km}K`;
        const value = document.createElement("strong");
        value.textContent = formatRaceTime(paceSeconds * km);
        tile.append(label, value);
        pacePredictions.append(tile);
      });
    }

    if (paceSplitsBody) {
      paceSplitsBody.replaceChildren();
      for (let km = 1; km <= distance; km += 1) {
        const row = document.createElement("tr");
        const distanceCell = document.createElement("th");
        distanceCell.scope = "row";
        distanceCell.textContent = `${km} km`;
        const timeCell = document.createElement("td");
        timeCell.textContent = formatRaceTime(paceSeconds * km);
        row.append(distanceCell, timeCell);
        paceSplitsBody.append(row);
      }
    }
    safeText(paceSplitsCaption, `${distance}K · tempo ${paceLabel} / km`);
  }

  [paceMinutesInput, paceSecondsInput, paceDistanceInput].forEach(control => {
    control?.addEventListener("input", updatePaceEstimate);
    control?.addEventListener("change", updatePaceEstimate);
  });
  updatePaceEstimate();


  /* Reverse pace calculator: target finish time -> average pace and speed. */
  const targetDistanceInput = $("#pace-target-distance");
  const targetHoursInput = $("#pace-target-hours");
  const targetMinutesInput = $("#pace-target-minutes");
  const targetSecondsInput = $("#pace-target-seconds");
  const targetPaceOutput = $("#pace-target-pace");
  const targetSpeedOutput = $("#pace-target-speed");
  const targetErrorOutput = $("#pace-target-error");

  function updateTargetPace() {
    if (!targetDistanceInput || !targetHoursInput || !targetMinutesInput || !targetSecondsInput) return;
    const distance = Number(targetDistanceInput.value);
    const hours = Number(targetHoursInput.value);
    const minutes = Number(targetMinutesInput.value);
    const seconds = Number(targetSecondsInput.value);
    const valid = [5, 10, 15, 21, 42].includes(distance)
      && Number.isInteger(hours) && hours >= 0 && hours <= 24
      && Number.isInteger(minutes) && minutes >= 0 && minutes <= 59
      && Number.isInteger(seconds) && seconds >= 0 && seconds <= 59
      && (hours * 3600 + minutes * 60 + seconds) > 0;
    if (!valid) {
      safeText(targetErrorOutput, "Unesi ispravno ciljno vrijeme veće od nule.");
      safeText(targetPaceOutput, "— / km");
      safeText(targetSpeedOutput, "Prosječna brzina: —");
      return;
    }
    safeText(targetErrorOutput, "");
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    const paceSeconds = totalSeconds / distance;
    const roundedPace = Math.round(paceSeconds);
    const paceLabel = `${Math.floor(roundedPace / 60)}:${String(roundedPace % 60).padStart(2, "0")}`;
    const speed = distance / (totalSeconds / 3600);
    safeText(targetPaceOutput, `${paceLabel} / km`);
    safeText(targetSpeedOutput, `Prosječna brzina: ${speed.toFixed(1).replace(".", ",")} km/h`);
  }

  [targetDistanceInput, targetHoursInput, targetMinutesInput, targetSecondsInput].forEach(control => {
    control?.addEventListener("input", updateTargetPace);
    control?.addEventListener("change", updateTargetPace);
  });
  updateTargetPace();

  /* =======================================================
     COUNTDOWN
     LIVE starts 1 March 2027 at 00:00 Europe/Sarajevo time.
     One-second precision keeps all four displayed units live.
  ======================================================= */

  const countdownNodes = {
    days: $("#count-days"),
    hours: $("#count-hours"),
    minutes: $("#count-minutes"),
    seconds: $("#count-seconds")
  };

  // Explicit Bosnia and Herzegovina time zone (CET, UTC+1).
  const countdownTarget = Date.parse("2027-03-01T00:00:00+01:00");

  let countdownInterval = null;

  function updateCountdown() {
    const remaining = countdownTarget - Date.now();

    if (remaining <= 0) {
      $(".countdown")?.classList.remove("is-loading");

      Object.values(countdownNodes).forEach(node => {
        safeText(node, "00");
      });

      if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }

      return;
    }

    const totalSeconds = Math.floor(remaining / 1000);

    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };

    Object.entries(values).forEach(([key, value]) => {
      safeText(
        countdownNodes[key],
        String(value).padStart(2, "0")
      );
    });

    // Remove the skeleton after the first real countdown values are rendered.
    const countdown = $(".hero-countdown .countdown");
    countdown?.classList.remove("is-loading");
  }

  updateCountdown();

  if (Object.values(countdownNodes).some(Boolean)) {
    countdownInterval = setInterval(updateCountdown, 1000);
  }

  /* =======================================================
     SHARE EVENT
  ======================================================= */

  const shareButton = $("#share-event");
  const toolFeedback = $("#tool-feedback");

  let feedbackTimeout = null;

  function showFeedback(message) {
    safeText(toolFeedback, message);

    if (!toolFeedback) return;

    if (feedbackTimeout) clearTimeout(feedbackTimeout);

    feedbackTimeout = setTimeout(() => {
      safeText(toolFeedback, "");
    }, 6500);
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }

    // Fallback for browsers without Clipboard API.
    const temporary = document.createElement("textarea");

    temporary.value = value;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";

    document.body.appendChild(temporary);
    temporary.select();

    let copied = false;

    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }

    temporary.remove();

    return copied;
  }

  shareButton?.addEventListener("click", async () => {
    const shareData = {
      title: "Proljetni Trč-Trk Tuzla 2027",
      text: "Planirani proljetni trkački događaj u Tuzli i virtualno širom BiH.",
      url: window.location.href
    };

    shareButton.disabled = true;

    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        showFeedback("Dijeljenje je završeno.");
      } else {
        const copied = await copyText(shareData.url);

        showFeedback(
          copied
            ? "Link događaja je kopiran."
            : "Kopiraj adresu stranice iz adresne trake."
        );
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        showFeedback(
          "Dijeljenje trenutno nije dostupno. Kopiraj link stranice ručno."
        );
      }
    } finally {
      shareButton.disabled = false;
    }
  });

  /* =======================================================
     CALENDAR EXPORT
     Planned dates only.
  ======================================================= */

  function escapeICS(value) {
    return String(value)
      .replace(/\\/g, "\\\\")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;")
      .replace(/\r?\n/g, "\\n");
  }

  function downloadCalendar({
    filename,
    summary,
    start,
    end,
    description
  }) {
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");

    const content = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Proljetni Trc-Trk Tuzla 2027//BS",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${filename}@proljetni-trc-trk-2027`,
      `DTSTAMP:${timestamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeICS(summary)}`,
      `DESCRIPTION:${escapeICS(description)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob(
      [content],
      { type: "text/calendar;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${filename}.ics`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    // Give the browser time to start downloading.
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  $("#calendar-live")?.addEventListener("click", () => {
    downloadCalendar({
      filename: "proljetni-trc-trk-live-tuzla-2027",
      summary: "Proljetni Trč-Trk Tuzla 2027 — LIVE period",
      start: "20270301",
      end: "20270421",
      description:
        "LIVE period traje od 1. marta do 20. aprila 2027. Satnica, lokacija i detalji starta biće objavljeni."
    });

    showFeedback(
      "Kalendar za planirani LIVE datum je pripremljen."
    );
  });

  $("#calendar-virtual")?.addEventListener("click", () => {
    downloadCalendar({
      filename: "proljetni-trc-trk-virtual-bilo-gdje-2027",
      summary: "Proljetni Trč-Trk — VIRTUAL period",
      start: "20270305",
      end: "20270426",
      description:
        "VIRTUAL period traje od 5. marta do 25. aprila 2027. na lokaciji po izboru u BiH ili inostranstvu."
    });

    showFeedback(
      "Kalendar za planirani virtualni period je pripremljen."
    );
  });

  /* =======================================================
     SCROLL REVEAL
     Animates existing sections and cards.
  ======================================================= */

  const revealElements = $$(
    ".section-label, .about-grid, .fact-strip, " +
    ".race-card, .distance-panel, .live-grid, " +
    ".race-tools, .steps-grid article, .price-card, " +
    ".medal-grid, .faq-list details, .gps-intro, .gps-mode-card, .gps-flow-step, " +
    ".event-status-card, .city-landmark-grid article, .participant-card, " +
    ".roadmap-stats article, .roadmap-item, .city-map-panel, " +
    ".distance-explainer-grid article, .guide-checklist-grid article, " +
    ".info-hub-card, .info-card, .results-empty, .contact-feature"
  );

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach(element => {
      element.classList.add("reveal-ready");
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("is-visible");
    });
  }

  /* =======================================================
     ACTIVE NAVIGATION
     Highlights the current section.
  ======================================================= */

  const navLinks = $$(".nav a[href^='#']");
  const observedSections = navLinks
    .map(link => $(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length) {
    const activeObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const currentId = `#${entry.target.id}`;

          navLinks.forEach(link => {
            const active = link.getAttribute("href") === currentId;

            if (active) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-25% 0px -65% 0px",
        threshold: 0
      }
    );

    observedSections.forEach(section => {
      activeObserver.observe(section);
    });
  }

  /* =======================================================
     FAQ ENHANCEMENT
     Keep native details behaviour, improve accessibility.
  ======================================================= */

  $$(".faq-list details").forEach((item, index) => {
    const summary = $("summary", item);

    if (!summary) return;

    if (!summary.id) {
      summary.id = `faq-question-${index + 1}`;
    }

    summary.setAttribute("aria-expanded", String(item.open));

    item.addEventListener("toggle", () => {
      summary.setAttribute("aria-expanded", String(item.open));
    });
  });

  /* =======================================================
     FAQ SEARCH
     Filters question and answer text without changing the
     native accessible details/summary interaction.
  ======================================================= */

  const faqSearch = $("#faq-search-input");
  const faqClear = $("#faq-search-clear");
  const faqStatus = $("#faq-search-status");
  const faqItems = $$(".faq-list details");
  const faqGroups = $$(".faq-list .faq-group");
  const faqQuickSearches = $$(".faq-search [data-faq-query]");

  // Normalize Bosnian/Croatian/Serbian diacritics so "trcanje" also
  // finds "trčanje", and ignore punctuation and repeated whitespace.
  const normalizeFaqText = value => String(value || "")
    .toLocaleLowerCase("bs")
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  // Helpful alternative words people may type instead of the exact FAQ wording.
  const faqAliases = {
    6: "treadmill sprava traka trcanje unutra",
    7: "grupa tim grupni timski popust deset posto 10%",
    8: "vise distanci prijava kategorija",
    11: "zamjena promjena formata live virtual",
    12: "maraton zbir sabiranje vise treninga aktivnosti 42k",
    19: "prekid greska problem aplikacije snimanje",
    20: "poredak plasman tabela rangiranje ukupno",
    22: "aplikacija strava garmin sat uredaj",
    23: "slika fotografija screenshot snimak ekrana gpx tcx dokaz",
    24: "kad datum objava plasman",
    25: "garmin sportski sat pametni sat uredaj",
    26: "sacuvati obrisati datoteka fajl gpx",
    28: "cijena iznos novac placanje",
    32: "otkazivanje odgoda novi termin promjena",
    33: "refundacija vracanje novca odustajanje povrat",
    34: "zamjena promjena kilometraza kilometra distance",
    35: "potvrda uplata evidencija tabela registracija",
    36: "slanje dostava postom licno urucenje",
    37: "postarina posta cijena slanje",
    38: "preuzimanje urucenje lokacija dogovor",
    39: "punoljetni punoljetnost maloljetni dob godina",
    42: "vrijeme kisa snijeg nevrijeme odgoda sigurnost",
    43: "pocetnik pocetnici poceti motivacija hodanje",
    44: "kontakt pomoc podrska problem tehnicki",
    46: "hodanje hodati kombinacija tempo"
  };

  if (faqSearch && faqItems.length) {
    const indexedFaq = faqItems.map((item, index) => ({
      item,
      text: normalizeFaqText(item.textContent + " " + (faqAliases[index + 1] || ""))
    }));

    const filterFaq = () => {
      const rawQuery = faqSearch.value.trim();
      const normalizedQuery = normalizeFaqText(rawQuery);
      const terms = normalizedQuery.split(/\s+/).filter(Boolean);
      let visible = 0;

      indexedFaq.forEach(({ item, text }) => {
        const matches = !terms.length || terms.every(term => text.includes(term));
        item.hidden = !matches;
        if (matches) visible += 1;
      });

      faqGroups.forEach(group => {
        group.hidden = !group.querySelector("details:not([hidden])");
      });

      if (faqStatus) {
        faqStatus.textContent = !terms.length
          ? "Prikazano svih " + faqItems.length + " pitanja."
          : visible
            ? "Pronađeno " + visible + (visible === 1 ? " pitanje." : " pitanja.") + " · Pojmovi se mogu kombinovati."
            : "Nema rezultata. Pokušaj kraći pojam, npr. GPS, medalja, grupa ili prijava.";
      }

      if (faqClear) faqClear.disabled = !rawQuery;
    };

    faqSearch.addEventListener("input", filterFaq);
    faqClear?.addEventListener("click", () => {
      faqSearch.value = "";
      filterFaq();
      faqSearch.focus();
    });
    faqSearch.addEventListener("keydown", event => {
      if (event.key === "Escape" && faqSearch.value) {
        faqSearch.value = "";
        filterFaq();
      }
    });
    faqQuickSearches.forEach(button => {
      button.addEventListener("click", () => {
        faqSearch.value = button.dataset.faqQuery || "";
        filterFaq();
        faqSearch.focus();
      });
    });

    filterFaq();
  }

  /* =======================================================
     REGISTRATION SAFETY GUARD
     Public registration remains CLOSED.
  ======================================================= */

  const form = $("#registration-form");

  if (form && form.dataset.liveRegistration !== "true") {
    // Legacy informational forms remain fail-closed. The dedicated registration
    // module uses Supabase Auth + RLS and is controlled by registration_open.
    form.querySelectorAll('button[type="submit"], input[type="submit"]').forEach(control => {
      control.disabled = true;
      control.setAttribute("aria-disabled", "true");
    });

    const message = $("#form-message");
    safeText(
      message,
      "Ovaj informativni obrazac ne šalje niti pohranjuje podatke."
    );

    form.addEventListener("submit", event => {
      event.preventDefault();
      showFeedback("Registracija još nije otvorena.");
    });
  }


  /* =======================================================
     SHARED ACCESSIBILITY SETTINGS
     Same controls on mobile and desktop; persist across pages.
  ======================================================= */
  const a11yToggle = $(".mobile-a11y-toggle");
  const a11yPanel = $("#mobile-a11y-panel");
  const a11yClose = $(".mobile-a11y-close");
  const a11yActions = $$(".mobile-a11y-actions [data-a11y-action]");
  const a11yClasses = {
    larger: "a11y-larger",
    contrast: "a11y-contrast",
    links: "a11y-links",
    motion: "a11y-motion"
  };
  const a11yStorageKey = "proljetni-trc-trk-a11y-settings-v1";
  const readA11ySettings = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(a11yStorageKey) || "{}");
      return Object.fromEntries(Object.keys(a11yClasses).map(key => [key, saved[key] === true]));
    } catch {
      return Object.fromEntries(Object.keys(a11yClasses).map(key => [key, false]));
    }
  };
  let a11ySettings = readA11ySettings();

  const applyA11ySettings = (save = true) => {
    Object.entries(a11yClasses).forEach(([key, className]) => {
      const active = a11ySettings[key] === true;
      document.documentElement.classList.toggle(className, active);
      a11yActions.filter(control => control.dataset.a11yAction === key)
        .forEach(control => control.setAttribute("aria-pressed", String(active)));
    });
    if (save) {
      try { localStorage.setItem(a11yStorageKey, JSON.stringify(a11ySettings)); } catch {}
    }
  };
  applyA11ySettings(false);

  if (a11yToggle && a11yPanel) {
    const closeA11y = () => {
      a11yPanel.hidden = true;
      a11yPanel.classList.remove("is-open");
      a11yToggle.setAttribute("aria-expanded", "false");
    };
    a11yToggle.addEventListener("click", () => {
      const opening = a11yPanel.hidden;
      a11yPanel.hidden = !opening;
      a11yPanel.classList.toggle("is-open", opening);
      a11yToggle.setAttribute("aria-expanded", String(opening));
      if (opening) a11yClose?.focus();
    });
    a11yClose?.addEventListener("click", () => {
      closeA11y();
      a11yToggle.focus();
    });
    a11yActions.forEach(control => {
      control.addEventListener("click", () => {
        const action = control.dataset.a11yAction;
        if (action === "reset") {
          Object.keys(a11yClasses).forEach(key => { a11ySettings[key] = false; });
        } else if (Object.hasOwn(a11yClasses, action)) {
          a11ySettings[action] = !a11ySettings[action];
        } else {
          return;
        }
        applyA11ySettings();
      });
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !a11yPanel.hidden) {
        closeA11y();
        a11yToggle.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!a11yPanel.hidden && !a11yPanel.contains(event.target) && !a11yToggle.contains(event.target)) closeA11y();
    });
  }

  // Keep preferences in sync when another tab or page changes them.
  window.addEventListener("storage", event => {
    if (event.key !== a11yStorageKey && event.key !== null) return;
    a11ySettings = readA11ySettings();
    applyA11ySettings(false);
  });

  /* =======================================================
     INITIAL STATE
  ======================================================= */

  closeMenu();

  console.info(
    "Proljetni Trč-Trk Tuzla 2027 — interaktivni elementi su učitani."
  );

});


/* COOL FM: show in the strip below the header, hide after page scrolling. */
(function(){
  const dock=document.querySelector('.radio-dock');
  if(!dock) return;
  let scheduled=false;
  const updateRadioDock=()=>{
    dock.classList.toggle('is-scroll-hidden',window.scrollY>12);
    scheduled=false;
  };
  updateRadioDock();
  window.addEventListener('scroll',()=>{
    if(scheduled) return;
    scheduled=true;
    window.requestAnimationFrame(updateRadioDock);
  },{passive:true});
})();


/* Previous-event aggregate stats: official privacy-safe totals + on-scroll count-up. */
(function initLegacyRaceStats(){
  const root=document.querySelector("[data-legacy-stats]");
  if(!root) return;
  const status=document.querySelector("[data-legacy-status]");
  const nodes={
    participants:root.querySelector('[data-legacy-count="participants"]'),
    kilometres:root.querySelector('[data-legacy-count="kilometres"]'),
    pace:root.querySelector('[data-legacy-count="pace"]')
  };
  const locale="bs-BA";
  let values=null,started=false;
  const intFormat=new Intl.NumberFormat(locale,{maximumFractionDigits:0});
  const kmFormat=new Intl.NumberFormat(locale,{minimumFractionDigits:1,maximumFractionDigits:1});
  const paceFormat=seconds=>{
    if(!Number.isFinite(seconds)||seconds<=0) return "N/D";
    const rounded=Math.round(seconds);
    return Math.floor(rounded/60)+":"+String(rounded%60).padStart(2,"0");
  };
  function animate(node,target,formatter){
    if(!node) return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){node.textContent=formatter(target);return;}
    const start=performance.now(),duration=1500;
    const frame=now=>{
      const progress=Math.min(1,(now-start)/duration);
      node.textContent=formatter(target*(1-Math.pow(1-progress,4)));
      if(progress<1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  function reveal(){
    if(started||!values) return;
    started=true;
    animate(nodes.participants,values.participants,n=>intFormat.format(Math.round(n)));
    animate(nodes.kilometres,values.kilometres,n=>kmFormat.format(n));
    if(nodes.pace) nodes.pace.textContent=paceFormat(values.paceSeconds);
  }
  let observer=null;
  if("IntersectionObserver" in window){
    observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){reveal();observer.disconnect();}
    },{threshold:.25});
    observer.observe(root);
  }else{
    window.addEventListener("load",reveal,{once:true});
  }
  async function load(){
    try{
      const config=await import("./supabase-config.js");
      if(!config.supabaseUrl||!config.supabaseAnonKey||config.supabaseUrl.includes("YOUR_")) throw new Error("Javni izvor nije konfigurisan.");
      const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2.49.1");
      const client=createClient(config.supabaseUrl,config.supabaseAnonKey);
      const {data,error}=await client.rpc("get_public_event_stats");
      if(error) throw error;
      const participants=Number(data?.participants),kilometres=Number(data?.kilometres);
      if(!Number.isFinite(participants)||participants<0||!Number.isFinite(kilometres)||kilometres<0) throw new Error("Zbirna statistika nije validna.");

      // Paginate the existing public leaderboard to include all approved registrations,
      // then calculate a genuinely distance-weighted pace from the public per-person pace.
      const pageSize=50,people=[];
      let offset=0,totalCount=null;
      do{
        const {data:page,error:pageError}=await client.rpc("get_public_rankings",{p_sort_by:"km",p_limit:pageSize,p_offset:offset});
        if(pageError) throw pageError;
        if(!Array.isArray(page)) throw new Error("Javni podaci o paceu nisu validni.");
        if(totalCount===null) totalCount=Number(page[0]?.total_count ?? page.length);
        people.push(...page);
        if(page.length<pageSize||people.length>=totalCount) break;
        offset+=pageSize;
      }while(offset<50000);
      let weightedSeconds=0,weightedKm=0,paceRows=0;
      for(const person of people){
        const pace=Number(person.average_pace_seconds_per_km);
        const distance=Number(person.total_km);
        if(Number.isFinite(pace)&&pace>0&&Number.isFinite(distance)&&distance>0){
          weightedSeconds+=pace*distance;
          weightedKm+=distance;
          paceRows++;
        }
      }
      // Pace coverage is partial if some approved participants have no complete valid timed run.
      // The stored per-person pace is itself weighted over approved running/walking submissions.
      const paceSeconds=weightedKm>0&&paceRows>0?weightedSeconds/weightedKm:null;
      values={participants,kilometres,paceSeconds};
      if(status){
        status.textContent=paceSeconds
          ? "Prijave i kilometri su zvanični zbir iz baze. Ponderisani pace je izračunat iz potvrđenih tempo-podataka učesnika; prikazana je pokrivenost " + paceRows + " učesnika."
          : "Prijave i kilometri učitani su iz zvanične statistike. Za ponderisani pace nema dovoljno javno dostupnih validnih podataka.";
      }
      if(root.getBoundingClientRect().top<window.innerHeight) reveal();
    }catch(error){
      console.warn("Previous race public statistics unavailable:",error);
      if(status) status.textContent="Zbirna statistika trenutno nije dostupna. Ne prikazujemo probne ni izmišljene vrijednosti.";
      Object.values(nodes).forEach(node=>{if(node) node.textContent="—";});
    }
  }
  load();
})();