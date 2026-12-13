/* Corporación Dactiva — interacción
   Menú móvil · sección activa · fachada del recorrido 360° · consentimiento de medición */
(function () {
  "use strict";

  var head = document.querySelector(".site-head");
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  var mq = window.matchMedia("(max-width: 860px)");

  /* ---------- 1. Menú móvil ---------- */
  function setMenu(open, returnFocus) {
    if (!head || !menuBtn || !nav) return;
    head.dataset.open = open ? "true" : "false";
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú de secciones" : "Abrir menú de secciones");
    document.body.classList.toggle("nav-open", open && mq.matches);

    if (open) {
      var first = nav.querySelector("a");
      if (first) window.requestAnimationFrame(function () { first.focus({ preventScroll: true }); });
    } else if (returnFocus) {
      try { menuBtn.focus({ preventScroll: true }); } catch (e) { menuBtn.focus(); }
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(head.dataset.open !== "true", false);
    });
  }

  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && mq.matches) setMenu(false, true);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (!head || head.dataset.open !== "true") return;

    if (e.key === "Escape") {
      setMenu(false, true);
      return;
    }

    if (e.key === "Tab" && mq.matches) {
      var items = Array.prototype.filter.call(
        head.querySelectorAll("a[href], button:not([disabled])"),
        function (el) { return el.offsetParent !== null; }
      );
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  function closeOnDesktop() {
    if (!mq.matches && head && head.dataset.open === "true") setMenu(false, false);
  }
  if (mq.addEventListener) mq.addEventListener("change", closeOnDesktop);
  else if (mq.addListener) mq.addListener(closeOnDesktop);

  /* ---------- 2. Sección activa ---------- */
  var links = nav
    ? Array.prototype.filter.call(nav.querySelectorAll('a[href^="#"]'), function (a) {
        return !a.classList.contains("nav-wa");
      })
    : [];
  var targets = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  function spy() {
    if (!targets.length) return;
    var current = null;
    targets.forEach(function (t) {
      if (t.getBoundingClientRect().top <= 140) current = t;
    });
    links.forEach(function (a, i) {
      if (targets[i] === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      spy();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  spy();

  /* ---------- 3. Recorrido 360°: cargar solo a pedido ---------- */
  var tour = document.querySelector("[data-tour]");
  if (tour) {
    tour.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tour-load]");
      if (!btn) return;

      var frame = document.createElement("iframe");
      frame.className = "tour-frame"; frame.height = "600"; frame.width = "100%";
      frame.src = "https://app.lapentor.com/sphere/los-faisanes-de-pimentel-ii";
      frame.title = "Recorrido virtual 360° — Los Faisanes de Pimentel II (proyecto de referencia)";
      frame.loading = "lazy";
      frame.tabIndex = 0;
      frame.setAttribute("allow", "vr; gyroscope; accelerometer; fullscreen");
      frame.setAttribute("allowfullscreen", "");

      tour.replaceWith(frame);
      frame.focus({ preventScroll: true });
    });
  }

  /* ---------- 4. Consentimiento de medición ---------- */
  var KEY = "dactiva_consent_v1";
  var banner = document.querySelector("[data-consent-banner]");
  var consentLink = document.querySelector("[data-consent-open]");

  function loadGTM() {
    if (window.__gtmLoaded) return;
    window.__gtmLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=GTM-PZGSL8WK";
    document.head.appendChild(s);
  }
  function readConsent() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function writeConsent(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function showBanner(focus) {
    if (!banner) return;
    banner.hidden = false;
    document.body.dataset.consent = "pending";
    if (focus) {
      var b = banner.querySelector("button");
      if (b) b.focus({ preventScroll: true });
    }
  }
  function hideBanner() {
    if (!banner) return;
    banner.hidden = true;
    delete document.body.dataset.consent;
  }

  var stored = readConsent();
  if (stored === "granted") loadGTM();
  else if (!stored) showBanner(false);

  if (banner) {
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-choice]");
      if (!b) return;
      var choice = b.dataset.choice;
      writeConsent(choice);
      if (choice === "granted") loadGTM();
      hideBanner();
      if (consentLink) consentLink.focus({ preventScroll: true });
    });
  }

  if (consentLink) {
    consentLink.addEventListener("click", function (e) {
      e.preventDefault();
      showBanner(true);
    });
  }
})();

var f=document.getElementById("filters");
if(f)f.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
f.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)});
document.querySelectorAll(".proj").forEach(function(p){p.hidden=!(b.dataset.f==="all"||p.dataset.c===b.dataset.f)})});
