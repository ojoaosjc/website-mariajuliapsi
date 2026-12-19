(function () {
  "use strict";

  // WhatsApp: monta o link a partir de js/config.js
  var cfg = window.SITE_CONFIG;
  if (cfg && cfg.whatsappNumber) {
    var url =
      "https://wa.me/" +
      cfg.whatsappNumber +
      "?text=" +
      encodeURIComponent(cfg.whatsappMessage || "");
    document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  // Ano do rodapé
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Sistema global de scroll reveal (sem JS ou com movimento reduzido, o conteúdo já aparece normalmente)
  // - [data-reveal]: elemento revela sozinho; [data-reveal-delay] define um atraso extra em ms.
  // - [data-reveal-group]: os filhos diretos revelam em sequência (stagger).
  if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    var STAGGER_STEP = 90; // ms entre itens de um mesmo grupo
    var revealTargets = [];

    function markReveal(el, delayMs) {
      el.classList.add("reveal");
      if (delayMs) el.style.setProperty("--reveal-delay", delayMs + "ms");
      revealTargets.push(el);
    }

    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      markReveal(el, parseInt(el.getAttribute("data-reveal-delay"), 10) || 0);
    });

    var STAGGER_MAX_STEPS = 5; // limita o atraso acumulado em grupos longos (ex.: lista de dúvidas)

    document.querySelectorAll("[data-reveal-group]").forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        markReveal(child, Math.min(i, STAGGER_MAX_STEPS) * STAGGER_STEP);
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-revealed"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    revealTargets.forEach(function (el) { io.observe(el); });
  }

  // Item ativo do menu conforme a seção visível
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-list a"));
  var spy = links.map(function (a) {
    return { a: a, s: document.querySelector(a.getAttribute("href")) };
  }).filter(function (x) { return x.s; });
  var ticking = false;
  function updateActive() {
    ticking = false;
    var line = window.innerHeight * 0.35;
    var cur = spy[0];
    spy.forEach(function (x) { if (x.s.getBoundingClientRect().top <= line) cur = x; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = spy[spy.length - 1];
    spy.forEach(function (x) {
      if (x === cur) x.a.setAttribute("aria-current", "true");
      else x.a.removeAttribute("aria-current");
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(updateActive); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateActive();

  // Menu hambúrguer
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu");
  if (!toggle || !menu) return;

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia("(min-width: 62em)").addEventListener("change", function (e) {
    if (e.matches) setOpen(false);
  });
})();
