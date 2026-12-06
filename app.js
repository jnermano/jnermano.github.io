/* =========================================================
   jnermano.com — interactions (sans dépendance, sans suivi)
   ========================================================= */

const CONFIG = {
  contactEmail: "jnermano86@gmail.com",
  // Point de terminaison d'un service de formulaires sans serveur (ex. Formspree : https://formspree.io/f/xxxxxxx).
  // Laisser vide pour le mode courriel (Gmail / mailto) avec résumé structuré.
  formEndpoint: "",
  // Lien de prise de rendez-vous (ex. Google Calendar « Planification de rendez-vous », Calendly).
  // Laisser vide pour masquer le bouton de réservation directe.
  bookingUrl: "",
  essorDeadline: "2027-03-31"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/* ---------- Thème ---------- */
function initTheme() {
  const toggle = $(".theme-toggle");
  if (!toggle) return;
  const apply = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    toggle.setAttribute("aria-label", theme === "dark" ? "Passer au mode clair" : "Passer au mode sombre");
  };
  apply(document.documentElement.getAttribute("data-theme") || "light");
  toggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("enj-theme", next); } catch (_) { /* stockage indisponible */ }
  });
}

/* ---------- Navigation ---------- */
function initNavigation() {
  const menuButton = $(".menu-toggle");
  const nav = $(".site-nav");
  if (!nav) return;

  const path = location.pathname.replace(/index\.html$/, "");
  $$("a", nav).forEach((link) => {
    const href = link.getAttribute("href");
    const isHome = href === "/" && (path === "/" || path === "");
    if (isHome || (href !== "/" && path.startsWith(href))) link.setAttribute("aria-current", "page");
  });

  if (!menuButton) return;
  const setOpen = (isOpen) => {
    nav.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  };
  menuButton.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  $$("a", nav).forEach((link) => link.addEventListener("click", () => setOpen(false)));
  window.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
  window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => { if (event.matches) setOpen(false); });
}

/* ---------- Apparition au défilement ---------- */
function initReveal() {
  const elements = $$(".reveal");
  if (!elements.length) return;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: "0px 0px -24px 0px" });
  elements.forEach((element) => observer.observe(element));
}

/* ---------- Compteurs animés ---------- */
function formatNumber(value, decimals) {
  return value.toLocaleString("fr-CA", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).replace(/ /g, " ");
}

function initCounters() {
  const counters = $$("[data-count]");
  if (!counters.length) return;

  const render = (element, value) => {
    const decimals = Number(element.dataset.decimals || 0);
    element.textContent = `${element.dataset.prefix || ""}${formatNumber(value, decimals)}${element.dataset.suffix || ""}`;
  };

  const animate = (element) => {
    const target = Number(element.dataset.count);
    const duration = Number(element.dataset.duration || 1400);
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      render(element, target * eased);
      if (progress < 1) requestAnimationFrame(step);
      else render(element, target);
    };
    requestAnimationFrame(step);
  };

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    counters.forEach((element) => render(element, Number(element.dataset.count)));
    return;
  }
  counters.forEach((element) => render(element, 0));
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animate(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  counters.forEach((element) => observer.observe(element));
}

/* ---------- Sélecteur de besoin (accueil) ---------- */
function initNeedSelector() {
  const chips = $$(".need-chip");
  const panels = $$(".need-panel");
  if (!chips.length) return;
  const select = (key) => {
    chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.need === key)));
    panels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.need === key));
  };
  chips.forEach((chip) => chip.addEventListener("click", () => select(chip.dataset.need)));
  select(chips[0].dataset.need);
}

/* ---------- Onglets (services) ---------- */
function initTabs() {
  $$(".tabs").forEach((tabs) => {
    const tabButtons = $$("[role='tab']", tabs);
    const panels = $$("[role='tabpanel']", tabs);
    if (!tabButtons.length) return;

    const activate = (tab, focus = false) => {
      tabButtons.forEach((button) => {
        const selected = button === tab;
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => { panel.hidden = panel.id !== tab.getAttribute("aria-controls"); });
      if (focus) tab.focus();
      if (tab.id && history.replaceState) history.replaceState(null, "", `#${tab.id}`);
    };

    tabButtons.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: tabButtons.length - 1 - index };
        if (!(event.key in keys)) return;
        event.preventDefault();
        const next = (index + keys[event.key] + tabButtons.length) % tabButtons.length;
        activate(tabButtons[next], true);
      });
    });

    const fromHash = tabButtons.find((tab) => tab.id && `#${tab.id}` === location.hash);
    activate(fromHash || tabButtons.find((tab) => tab.getAttribute("aria-selected") === "true") || tabButtons[0]);
    if (fromHash) setTimeout(() => fromHash.scrollIntoView({ block: "center", behavior: prefersReducedMotion ? "auto" : "smooth" }), 50);
  });
}

/* ---------- Filtres et fiches détaillées (réalisations) ---------- */
function initWorkFilters() {
  const buttons = $$(".filter-button");
  const cards = $$(".work-card");
  if (!buttons.length) return;

  const apply = (filter) => {
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
    let visible = 0;
    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !match);
      card.classList.remove("is-entering");
      if (match) { visible += 1; void card.offsetWidth; card.classList.add("is-entering"); }
    });
    const status = $("#filter-status");
    if (status) status.textContent = `${visible} réalisation${visible > 1 ? "s" : ""} affichée${visible > 1 ? "s" : ""}.`;
    if (history.replaceState) history.replaceState(null, "", filter === "all" ? location.pathname : `#${filter}`);
  };

  buttons.forEach((button) => button.addEventListener("click", () => apply(button.dataset.filter)));
  const fromHash = location.hash.slice(1);
  apply(buttons.some((button) => button.dataset.filter === fromHash) ? fromHash : "all");
}

function initDialogs() {
  $$("[data-dialog]").forEach((opener) => {
    const dialog = document.getElementById(opener.dataset.dialog);
    if (!dialog || typeof dialog.showModal !== "function") return;
    opener.addEventListener("click", () => dialog.showModal());
  });
  $$("dialog.sheet").forEach((dialog) => {
    $$("[data-close]", dialog).forEach((button) => button.addEventListener("click", () => dialog.close()));
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  });
}

/* ---------- Ligne du temps (à propos) ---------- */
function initTimeline() {
  $$(".timeline-toggle").forEach((toggle) => {
    const detail = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!detail) return;
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      detail.hidden = expanded;
    });
  });
}

/* ---------- Échéance ESSOR ---------- */
function initDeadline() {
  const targets = $$("[data-deadline]");
  if (!targets.length) return;
  const deadline = new Date(`${CONFIG.essorDeadline}T23:59:59-04:00`);
  const days = Math.ceil((deadline - new Date()) / 86400000);
  targets.forEach((element) => {
    element.textContent = days > 1
      ? `Il reste ${formatNumber(days, 0)} jours avant l'échéance du volet 1B (31 mars 2027)`
      : days === 1 ? "Dernier jour avant l'échéance du volet 1B (31 mars 2027)" : "Échéance du volet 1B (31 mars 2027) dépassée — vérifier la reconduction du programme";
  });
}

/* ---------- Simulateur d'admissibilité ---------- */
const PROGRAMS = {
  essor1b: {
    title: "ESSOR — Volet 1B (diagnostic)",
    text: "Contribution non remboursable jusqu'à 50 % des honoraires externes du diagnostic, plafond de 20 000 $ (demandes jusqu'au 31 mars 2027)."
  },
  essor1c: {
    title: "ESSOR — Volet 1C (mise en œuvre)",
    text: "Jusqu'à 50 % des coûts admissibles de la mise en œuvre, plafond de 50 000 $. Exige un apport privé d'au moins 20 %."
  },
  circuit: {
    title: "Circuit Numérique — PME MTL",
    text: "Accompagnement de 9 000 $ (environ 75 heures) en intégration ERP/CRM/API et migration. Frais d'inscription de 3 300 $ plus taxes; un plan de maturité numérique préalable est requis."
  },
  direct: {
    title: "Mandat direct de diagnostic",
    text: "Diagnostic d'architecture, données et automatisation sans subvention, avec crédit partiel ou total des honoraires sur la phase de mise en œuvre."
  }
};

function evaluateEligibility(answers) {
  const { location: where, employees, revenue } = answers;
  const programs = [];
  const notes = [];
  let title = "";

  if (where === "hors") {
    title = "Mandat direct recommandé";
    programs.push("direct");
    notes.push("Les programmes ESSOR et Circuit Numérique s'adressent aux entreprises établies au Québec. D'autres leviers peuvent exister dans votre province; nous en discutons lors du cadrage.");
    return { title, programs, notes };
  }

  const under250 = ["lt10", "10-200", "201-250"].includes(employees);
  const essor = under250 && revenue === "yes";
  const essorMaybe = under250 && revenue === "unknown";
  const circuit = where === "montreal" && employees === "10-200";

  if (essor && circuit) {
    title = "Double levier possible : ESSOR puis Circuit Numérique";
    programs.push("essor1b", "essor1c", "circuit");
    notes.push("Scénario type : le diagnostic est financé par ESSOR 1B, puis la mise en œuvre par ESSOR 1C ou par Circuit Numérique selon la nature du projet. Les deux ne se cumulent pas sur les mêmes dépenses.");
  } else if (essor) {
    title = "Profil compatible avec ESSOR (volets 1B et 1C)";
    programs.push("essor1b", "essor1c");
    if (where === "montreal") notes.push("Circuit Numérique (PME MTL) vise les entreprises de 10 à 200 employés; votre taille vous oriente plutôt vers ESSOR.");
  } else if (essorMaybe && circuit) {
    title = "Circuit Numérique accessible; ESSOR si votre chiffre d'affaires dépasse 2,5 M$";
    programs.push("circuit", "essor1b");
    notes.push("Vérifiez votre chiffre d'affaires du dernier exercice : au-delà de 2,5 M$, ESSOR 1B devient le levier le plus avantageux pour le diagnostic.");
  } else if (essorMaybe) {
    title = "ESSOR possible selon votre chiffre d'affaires";
    programs.push("essor1b", "direct");
    notes.push("ESSOR exige un chiffre d'affaires annuel d'au moins 2,5 M$. En dessous de ce seuil, le diagnostic se fait en mandat direct, avec crédit sur la mise en œuvre.");
  } else if (circuit) {
    title = "Profil compatible avec Circuit Numérique (PME MTL)";
    programs.push("circuit", "direct");
    notes.push("Circuit Numérique exige un plan de maturité numérique préalable (PCAN, ESSOR ou Circuit 4.0). Le diagnostic en mandat direct peut tenir ce rôle.");
  } else {
    title = "Mandat direct de diagnostic";
    programs.push("direct");
    if (employees === "gt250") notes.push("Au-delà de 250 employés, ESSOR 1B/1C ne s'applique pas; d'autres mesures (dont la RS&DE et le CDAEIA pour les projets d'IA) peuvent être pertinentes.");
    else if (employees === "lt10" && where === "montreal") notes.push("Circuit Numérique vise les entreprises de 10 employés et plus. Un diagnostic ciblé en mandat direct reste la voie la plus rapide.");
    else notes.push("Les seuils actuels ne vous ouvrent pas ESSOR ni Circuit Numérique. Un diagnostic ciblé reste possible, avec crédit des honoraires sur la mise en œuvre.");
  }
  return { title, programs, notes };
}

function initSimulator() {
  const form = $("#simulateur-form");
  const output = $("#simulateur-result");
  if (!form || !output) return;

  const render = () => {
    const data = new FormData(form);
    const answers = { location: data.get("location"), employees: data.get("employees"), revenue: data.get("revenue") };
    if (!answers.location || !answers.employees || !answers.revenue) {
      const missing = 3 - Object.values(answers).filter(Boolean).length;
      output.innerHTML = `<p class="result-placeholder">Répondez aux ${missing === 3 ? "trois" : missing === 1 ? "dernière" : "deux dernières"} question${missing > 1 ? "s" : ""} pour voir l'orientation recommandée.</p>`;
      return;
    }
    const result = evaluateEligibility(answers);
    const programs = result.programs.map((key) => `<div class="result-program"><strong>${PROGRAMS[key].title}</strong><span>${PROGRAMS[key].text}</span></div>`).join("");
    const notes = result.notes.map((note) => `<p class="muted">${note}</p>`).join("");
    output.innerHTML = `
      <div class="result-card">
        <p class="eyebrow">Orientation indicative</p>
        <h3>${result.title}</h3>
        <div class="result-programs">${programs}</div>
        ${notes}
        <div class="callout" role="note">
          <svg class="icon" aria-hidden="true"><use href="/img/icons.svg#alert"/></svg>
          <p><strong>Règle d'or ESSOR :</strong> aucun contrat signé, aucun acompte versé avant le dépôt officiel de la demande dans ClicSÉQUR Entreprises. Sinon, les dépenses deviennent inadmissibles.</p>
        </div>
        <p style="margin-top:18px"><a class="button button-primary" href="/contact/?programme=${result.programs[0]}"><svg class="icon" aria-hidden="true"><use href="/img/icons.svg#calendar"/></svg>Valider mon admissibilité en 30 min</a></p>
        <p class="muted" style="margin-top:12px;font-size:13px">Repères indicatifs fondés sur les critères publiés en décembre 2026; l'admissibilité finale est confirmée par Investissement Québec ou PME MTL.</p>
      </div>`;
  };

  form.addEventListener("change", render);
  form.addEventListener("submit", (event) => { event.preventDefault(); render(); output.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" }); });
  render();
}

/* ---------- Formulaire de cadrage ---------- */
const PROFILE_LABELS = {
  dirigeant: "Dirigeant ou dirigeante de PME",
  prescripteur: "Cabinet ou partenaire prescripteur",
  dsi: "Organisation cherchant un architecte ou DSI à temps partagé"
};

function labelFor(field) {
  const wrapper = field.closest(".field");
  const label = wrapper ? $("label, legend", wrapper) : null;
  return (label ? label.textContent : field.name).replace(/\s*\*$/, "").trim();
}

function buildSummary(form) {
  const lines = [];
  const profile = form.elements.profile.value;
  lines.push(`Profil : ${PROFILE_LABELS[profile] || profile}`);
  $$("input, select, textarea", form).forEach((field) => {
    if (!field.name || field.type === "hidden" || field.name === "website" || field.name === "profile" || field.name === "consent") return;
    if (field.closest("fieldset.conditional")?.hidden) return;
    if ((field.type === "radio" || field.type === "checkbox") && !field.checked) return;
    if (!field.value || !field.value.trim()) return;
    const value = field.tagName === "SELECT" ? field.options[field.selectedIndex]?.text : field.value;
    lines.push(`${labelFor(field)} : ${value.trim()}`);
  });
  lines.push(`Consentement à la politique de confidentialité : oui (${new Date().toLocaleDateString("fr-CA")})`);
  return lines.join("\n");
}

function initContactForm() {
  const form = $("#cadrage-form");
  if (!form) return;

  const conditionals = $$("fieldset.conditional", form);
  const showProfile = (profile) => {
    conditionals.forEach((fieldset) => {
      const active = fieldset.dataset.profile === profile;
      fieldset.hidden = !active;
      $$("input, select, textarea", fieldset).forEach((field) => { field.disabled = !active; });
    });
  };
  $$("input[name='profile']", form).forEach((radio) => radio.addEventListener("change", () => showProfile(radio.value)));
  showProfile($("input[name='profile']:checked", form)?.value || "dirigeant");

  const params = new URLSearchParams(location.search);
  const programme = params.get("programme");
  const programmeField = form.elements.programme;
  if (programme && programmeField) {
    const map = { essor1b: "essor", essor1c: "essor", circuit: "circuit", direct: "aucun" };
    programmeField.value = map[programme] || programmeField.value;
  }

  const booking = $("#booking-link");
  if (booking) {
    if (CONFIG.bookingUrl) booking.href = CONFIG.bookingUrl;
    else booking.closest(".booking-block")?.setAttribute("hidden", "");
  }

  const status = $("#form-status");
  const setStatus = (state, message) => { if (status) { status.dataset.state = state; status.textContent = message; } };

  const showSuccess = (summary, mode) => {
    const success = $("#form-success");
    if (!success) return;
    form.hidden = true;
    success.hidden = false;
    $("#summary-output", success).textContent = summary;
    const sentNote = $("#success-mode", success);
    if (sentNote) sentNote.textContent = mode === "endpoint"
      ? "Votre demande a bien été transmise. Vous recevrez une proposition de créneau sous deux jours ouvrables."
      : "Votre client de messagerie s'est ouvert avec ce résumé. Si ce n'est pas le cas, copiez-le et envoyez-le à l'adresse ci-dessous.";
    success.scrollIntoView({ block: "start", behavior: prefersReducedMotion ? "auto" : "smooth" });
    const copyButton = $("#copy-summary", success);
    copyButton?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(summary); copyButton.textContent = "Résumé copié"; }
      catch (_) { copyButton.textContent = "Sélectionnez le texte pour le copier"; }
    });
  };

  const openEmail = (summary) => {
    const subject = "Demande de cadrage de 30 minutes";
    const body = `Bonjour Ermano,\n\nVoici ma demande de cadrage :\n\n${summary}\n\nMerci,`;
    const gmail = `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: CONFIG.contactEmail, su: subject, body })}`;
    const mailto = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const mailtoLink = $("#mailto-fallback");
    if (mailtoLink) mailtoLink.href = mailto;
    const gmailLink = $("#gmail-fallback");
    if (gmailLink) gmailLink.href = gmail;
    window.location.href = mailto;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.elements.website && form.elements.website.value) return; // pot de miel
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("error", "Veuillez remplir les champs obligatoires avant d'envoyer.");
      return;
    }
    const summary = buildSummary(form);
    const submitButton = $("button[type='submit']", form);
    submitButton.disabled = true;
    setStatus("pending", "Envoi en cours…");

    if (CONFIG.formEndpoint) {
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        delete payload.website;
        payload._subject = "Demande de cadrage — jnermano.com";
        payload.resume = summary;
        const response = await fetch(CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setStatus("success", "");
        showSuccess(summary, "endpoint");
        return;
      } catch (error) {
        setStatus("error", "Le service d'envoi n'a pas répondu. Votre demande s'ouvre dans votre messagerie.");
      } finally {
        submitButton.disabled = false;
      }
    }
    submitButton.disabled = false;
    setStatus("success", "");
    showSuccess(summary, "email");
    openEmail(summary);
  });
}

/* ---------- Divers ---------- */
function initYear() {
  $$("[data-year]").forEach((element) => { element.textContent = String(new Date().getFullYear()); });
}

initTheme();
initNavigation();
initReveal();
initCounters();
initNeedSelector();
initTabs();
initWorkFilters();
initDialogs();
initTimeline();
initDeadline();
initSimulator();
initContactForm();
initYear();
