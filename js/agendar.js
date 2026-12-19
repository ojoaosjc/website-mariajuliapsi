(function () {
  "use strict";

  var cfg = window.SITE_CONFIG;
  var app = document.getElementById("agendar-app");
  var form = document.getElementById("agendar-form");
  if (!cfg || !cfg.schedule || !app || !form) return;

  var TICK = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.6"/><path d="M5.8 10.4l2.9 2.9 5.5-6.1"/></svg>';
  var nameEl = document.getElementById("nome");
  var daysEl = document.getElementById("days-list");
  var periodsEl = document.getElementById("periods-list");
  var errors = {
    nome: document.getElementById("err-nome"),
    idade: document.getElementById("err-idade"),
    dias: document.getElementById("err-dias"),
    periodos: document.getElementById("err-periodos")
  };

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function choice(type, name, label, extraClass) {
    return '<label class="choice' + (extraClass ? " " + extraClass : "") + '"><input type="' + type +
      '" name="' + name + '" value="' + esc(label) + '"><span class="choice-box">' + TICK +
      "<span>" + esc(label) + "</span></span></label>";
  }

  daysEl.innerHTML =
    cfg.schedule.days.map(function (d) { return choice("checkbox", "dia", d); }).join("") +
    choice("checkbox", "flex", cfg.schedule.flexLabel, "choice-flex");
  periodsEl.innerHTML = cfg.schedule.periods.map(function (p) { return choice("checkbox", "periodo", p); }).join("");

  var dayBoxes = function () { return Array.prototype.slice.call(form.querySelectorAll('input[name="dia"]')); };
  var flexBox = function () { return form.querySelector('input[name="flex"]'); };
  var periodBoxes = function () { return Array.prototype.slice.call(form.querySelectorAll('input[name="periodo"]')); };
  var ageValue = function () { var r = form.querySelector('input[name="idade"]:checked'); return r ? r.value : ""; };

  function cleanName() {
    return nameEl.value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  }
  function selectedDays() {
    if (flexBox().checked) return [cfg.schedule.flexLabel];
    return dayBoxes().filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
  }
  function selectedPeriods() {
    return periodBoxes().filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
  }
  function joinList(arr) {
    if (arr.length <= 1) return arr.join("");
    return arr.slice(0, -1).join(", ") + " e " + arr[arr.length - 1];
  }
  function daysText() {
    var d = selectedDays();
    return d.length === 1 && d[0] === cfg.schedule.flexLabel ? d[0] : joinList(d.map(function (x) { return x.toLowerCase(); }));
  }
  function periodsText() { return joinList(selectedPeriods().map(function (x) { return x.toLowerCase(); })); }
  function ageText() { return ageValue() === "menor" ? "menos de 18 anos" : ageValue() === "adulto" ? "18 anos ou mais" : ""; }

  function buildMessage() {
    return [
      "Olá, Maria Julia! Tudo bem?",
      "",
      "Gostaria de saber mais sobre os atendimentos e verificar a disponibilidade de horários.",
      "",
      "Minhas preferências:",
      "",
      "Nome: " + cleanName(),
      "Idade: " + ageText(),
      "Dias disponíveis: " + daysText(),
      "Melhor período: " + periodsText(),
      "",
      "Aguardo seu retorno. Obrigado!"
    ].join("\n");
  }
  function buildUrl() {
    return "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(buildMessage());
  }

  // Resumo e avisos
  function setText(id, value, empty) {
    var el = document.getElementById(id);
    el.textContent = value || empty;
    el.classList.toggle("is-empty", !value);
  }
  function updateSummary() {
    setText("s-nome", cleanName(), "ainda não preenchido");
    setText("s-idade", ageText(), "ainda não escolhido");
    setText("s-dias", daysText(), "ainda não escolhido");
    setText("s-periodos", periodsText(), "ainda não escolhido");
    document.getElementById("minor-note").hidden = ageValue() !== "menor";
  }

  // Erros
  function setError(key, msg, controlEl) {
    var el = errors[key];
    if (msg) {
      el.textContent = msg;
      el.hidden = false;
    } else {
      el.textContent = "";
      el.hidden = true;
    }
    if (controlEl) {
      if (msg) controlEl.setAttribute("aria-invalid", "true");
      else controlEl.removeAttribute("aria-invalid");
    }
  }
  function clearIfFixed() {
    if (cleanName()) setError("nome", "", nameEl);
    if (ageValue()) setError("idade", "", document.getElementById("fs-idade"));
    if (selectedDays().length) setError("dias", "", document.getElementById("fs-dias"));
    if (selectedPeriods().length) setError("periodos", "", document.getElementById("fs-periodos"));
  }

  function validate() {
    var first = null;
    if (!cleanName()) {
      setError("nome", "Escreva como você gostaria de ser chamado(a).", nameEl);
      first = first || nameEl;
    } else setError("nome", "", nameEl);

    var fsIdade = document.getElementById("fs-idade");
    if (!ageValue()) {
      setError("idade", "Escolha uma das opções de idade.", fsIdade);
      first = first || form.querySelector('input[name="idade"]');
    } else setError("idade", "", fsIdade);

    var fsDias = document.getElementById("fs-dias");
    if (!selectedDays().length) {
      setError("dias", "Marque pelo menos um dia ou \u201C" + cfg.schedule.flexLabel + "\u201D.", fsDias);
      first = first || dayBoxes()[0];
    } else setError("dias", "", fsDias);

    var fsPer = document.getElementById("fs-periodos");
    if (!selectedPeriods().length) {
      setError("periodos", "Marque pelo menos um período.", fsPer);
      first = first || periodBoxes()[0];
    } else setError("periodos", "", fsPer);

    return first;
  }

  // Flexibilidade x dias
  form.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "flex" && t.checked) dayBoxes().forEach(function (b) { b.checked = false; });
    if (t.name === "dia" && t.checked) flexBox().checked = false;
    clearIfFixed();
    updateSummary();
  });
  nameEl.addEventListener("input", function () { clearIfFixed(); updateSummary(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad) { bad.focus(); return; }
    var url = buildUrl();
    window.open(url, "_blank", "noopener,noreferrer");
    var reopen = document.getElementById("reopen");
    reopen.href = url;
    var after = document.getElementById("after-send");
    after.hidden = false;
    if (after.scrollIntoView) after.scrollIntoView({ block: "nearest" });
  });

  app.hidden = false;
  updateSummary();
})();
