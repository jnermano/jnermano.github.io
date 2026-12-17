/* =========================================================
   jnermano.com — interactions (sans dépendance, sans suivi)
   ========================================================= */

const CONFIG = {
  contactEmail: "jnermano86@gmail.com",
  // Point de terminaison d'un service de formulaires sans serveur (ex. Formspree : https://formspree.io/f/xxxxxxx).
  // Laisser vide pour le mode courriel (Gmail / mailto) avec résumé structuré.
  formEndpoint: "https://formspree.io/f/xwlbkanl",
  // Lien de prise de rendez-vous (ex. Google Calendar « Planification de rendez-vous », Calendly).
  // Laisser vide pour masquer le bouton de réservation directe.
  bookingUrl: "https://calendar.app.google/ZtY5M43i1NBS5y4T6",
  essorDeadline: "2027-03-31"
};

const LANG = (document.documentElement.lang || "fr").toLowerCase().startsWith("en") ? "en" : "fr";
const LOCALE = LANG === "en" ? "en-CA" : "fr-CA";
const SLUGS = {
  "/": "/en/", "/services/": "/en/services/", "/subventions/": "/en/grants/", "/realisations/": "/en/case-studies/",
  "/a-propos/": "/en/about/", "/contact/": "/en/contact/", "/confidentialite/": "/en/privacy/"
};
const CONTACT_PATH = LANG === "en" ? "/en/contact/" : "/contact/";
const T = {
  fr: {
    themeDark: "Passer au mode sombre", themeLight: "Passer au mode clair",
    menuOpen: "Ouvrir le menu", menuClose: "Fermer le menu",
    filterStatus: (n) => `${n} réalisation${n > 1 ? "s" : ""} affichée${n > 1 ? "s" : ""}.`,
    deadlineDays: (d) => `Il reste ${d} jours avant l'échéance du volet 1B (31 mars 2027)`,
    deadlineLast: "Dernier jour avant l'échéance du volet 1B (31 mars 2027)",
    deadlinePast: "Échéance du volet 1B (31 mars 2027) dépassée — vérifier la reconduction du programme",
    simPlaceholder: (m) => `Répondez aux ${m === 3 ? "trois" : m === 1 ? "dernière" : "deux dernières"} question${m > 1 ? "s" : ""} pour voir l'orientation recommandée.`,
    simEyebrow: "Orientation indicative",
    simRule: "<strong>Règle d'or ESSOR :</strong> aucun contrat signé, aucun acompte versé avant le dépôt officiel de la demande dans ClicSÉQUR Entreprises. Sinon, les dépenses deviennent inadmissibles.",
    simCta: "Valider mon admissibilité en 30 min",
    simNote: "Repères indicatifs fondés sur les critères publiés en décembre 2026; l'admissibilité finale est confirmée par Investissement Québec ou PME MTL.",
    profile: "Profil", consentLine: "Consentement à la politique de confidentialité : oui",
    sentEndpoint: "Votre demande a bien été transmise. Vous recevrez une proposition de créneau sous deux jours ouvrables.",
    sentEmail: "Votre client de messagerie s'est ouvert avec ce résumé. Si ce n'est pas le cas, copiez-le et envoyez-le à l'adresse ci-dessous.",
    copied: "Résumé copié", copyFail: "Sélectionnez le texte pour le copier",
    mailSubject: "Demande de cadrage de 30 minutes",
    mailBody: (summary) => `Bonjour Ermano,\n\nVoici ma demande de cadrage :\n\n${summary}\n\nMerci,`,
    formInvalid: "Veuillez remplir les champs obligatoires avant d'envoyer.",
    formPending: "Envoi en cours…",
    formEndpointError: "Le service d'envoi n'a pas répondu. Votre demande s'ouvre dans votre messagerie.",
    formSubject: "Demande de cadrage — jnermano.com"
  },
  en: {
    themeDark: "Switch to dark mode", themeLight: "Switch to light mode",
    menuOpen: "Open menu", menuClose: "Close menu",
    filterStatus: (n) => `${n} project${n > 1 ? "s" : ""} shown.`,
    deadlineDays: (d) => `${d} days left before the Component 1B deadline (March 31, 2027)`,
    deadlineLast: "Last day before the Component 1B deadline (March 31, 2027)",
    deadlinePast: "Component 1B deadline (March 31, 2027) has passed — check whether the program was renewed",
    simPlaceholder: (m) => `Answer the ${m === 3 ? "three" : m === 1 ? "last" : "last two"} question${m > 1 ? "s" : ""} to see the recommended path.`,
    simEyebrow: "Indicative guidance",
    simRule: "<strong>ESSOR golden rule:</strong> no contract signed and no deposit paid before the application is officially filed in ClicSÉQUR Entreprises. Otherwise the expenses become ineligible.",
    simCta: "Confirm my eligibility in 30 minutes",
    simNote: "Indicative guidance based on the criteria published in December 2026; final eligibility is confirmed by Investissement Québec or PME MTL.",
    profile: "Profile", consentLine: "Consent to the privacy policy: yes",
    sentEndpoint: "Your request has been sent. You will receive a proposed time slot within two business days.",
    sentEmail: "Your email client opened with this summary. If it did not, copy it and send it to the address below.",
    copied: "Summary copied", copyFail: "Select the text to copy it",
    mailSubject: "30-minute scoping call request",
    mailBody: (summary) => `Hello Ermano,\n\nHere is my scoping call request:\n\n${summary}\n\nThank you,`,
    formInvalid: "Please fill in the required fields before sending.",
    formPending: "Sending…",
    formEndpointError: "The sending service did not respond. Your request is opening in your email client.",
    formSubject: "Scoping call request — jnermano.com"
  }
}[LANG];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/* ---------- Thème ---------- */
function initTheme() {
  const toggle = $(".theme-toggle");
  if (!toggle) return;
  const apply = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    toggle.setAttribute("aria-label", theme === "dark" ? T.themeLight : T.themeDark);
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

  const path = location.pathname.replace(/index\.html$/, "") || "/";
  const homes = ["/", "/en/"];
  $$("a", nav).forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || link.closest(".nav-cta")) return;
    const isCurrent = homes.includes(href) ? path === href : path.startsWith(href);
    if (isCurrent) link.setAttribute("aria-current", "page");
  });

  const langSwitch = $(".lang-switch");
  if (langSwitch) {
    const pairs = Object.entries(SLUGS);
    let target;
    if (LANG === "fr") { const hit = pairs.find(([fr]) => fr === path); target = hit ? hit[1] : "/en/"; }
    else { const hit = pairs.find(([, en]) => en === path); target = hit ? hit[0] : "/"; }
    langSwitch.href = target + location.hash;
  }

  if (!menuButton) return;
  const setOpen = (isOpen) => {
    nav.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? T.menuClose : T.menuOpen);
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
  const out = value.toLocaleString(LOCALE, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return LANG === "fr" ? out.replace(/\u00a0/g, "\u202f") : out;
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
    if (status) status.textContent = T.filterStatus(visible);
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
    element.textContent = days > 1 ? T.deadlineDays(formatNumber(days, 0)) : days === 1 ? T.deadlineLast : T.deadlinePast;
  });
}

/* ---------- Simulateur d'admissibilité ---------- */
const PROGRAMS = {
  fr: {
    essor1b: { title: "ESSOR — Volet 1B (diagnostic)", text: "Contribution non remboursable jusqu'à 50 % des honoraires externes du diagnostic, plafond de 20 000 $ (demandes jusqu'au 31 mars 2027)." },
    essor1c: { title: "ESSOR — Volet 1C (mise en œuvre)", text: "Jusqu'à 50 % des coûts admissibles de la mise en œuvre, plafond de 50 000 $. Exige un apport privé d'au moins 20 %." },
    circuit: { title: "Circuit Numérique — PME MTL", text: "Accompagnement de 9 000 $ (environ 75 heures) en intégration ERP/CRM/API et migration. Frais d'inscription de 3 300 $ plus taxes; un plan de maturité numérique préalable est requis." },
    direct: { title: "Mandat direct de diagnostic", text: "Diagnostic d'architecture, données et automatisation sans subvention, avec crédit partiel ou total des honoraires sur la phase de mise en œuvre." }
  },
  en: {
    essor1b: { title: "ESSOR — Component 1B (assessment)", text: "Non-repayable contribution of up to 50% of external assessment fees, capped at $20,000 (applications until March 31, 2027)." },
    essor1c: { title: "ESSOR — Component 1C (implementation)", text: "Up to 50% of eligible implementation costs, capped at $50,000. Requires a private-source contribution of at least 20%." },
    circuit: { title: "Circuit Numérique — PME MTL", text: "$9,000 of support (about 75 hours) for ERP/CRM/API integration and migration. $3,300 registration fee plus taxes; a prior digital maturity plan is required." },
    direct: { title: "Direct assessment engagement", text: "Architecture, data and automation assessment without a grant, with partial or full credit of the fees toward the implementation phase." }
  }
}[LANG];

const RESULTS = {
  fr: {
    hors: ["Mandat direct recommandé", "Les programmes ESSOR et Circuit Numérique s'adressent aux entreprises établies au Québec. D'autres leviers peuvent exister dans votre province; nous en discutons lors du cadrage."],
    both: ["Double levier possible : ESSOR puis Circuit Numérique", "Scénario type : le diagnostic est financé par ESSOR 1B, puis la mise en œuvre par ESSOR 1C ou par Circuit Numérique selon la nature du projet. Les deux ne se cumulent pas sur les mêmes dépenses."],
    essor: ["Profil compatible avec ESSOR (volets 1B et 1C)", "Circuit Numérique (PME MTL) vise les entreprises de 10 à 200 employés; votre taille vous oriente plutôt vers ESSOR."],
    maybeCircuit: ["Circuit Numérique accessible; ESSOR si votre chiffre d'affaires dépasse 2,5 M$", "Vérifiez votre chiffre d'affaires du dernier exercice : au-delà de 2,5 M$, ESSOR 1B devient le levier le plus avantageux pour le diagnostic."],
    maybe: ["ESSOR possible selon votre chiffre d'affaires", "ESSOR exige un chiffre d'affaires annuel d'au moins 2,5 M$. En dessous de ce seuil, le diagnostic se fait en mandat direct, avec crédit sur la mise en œuvre."],
    circuit: ["Profil compatible avec Circuit Numérique (PME MTL)", "Circuit Numérique exige un plan de maturité numérique préalable (PCAN, ESSOR ou Circuit 4.0). Le diagnostic en mandat direct peut tenir ce rôle."],
    direct: "Mandat direct de diagnostic",
    directBig: "Au-delà de 250 employés, ESSOR 1B/1C ne s'applique pas; d'autres mesures (dont la RS&DE et le CDAEIA pour les projets d'IA) peuvent être pertinentes.",
    directSmallMtl: "Circuit Numérique vise les entreprises de 10 employés et plus. Un diagnostic ciblé en mandat direct reste la voie la plus rapide.",
    directOther: "Les seuils actuels ne vous ouvrent pas ESSOR ni Circuit Numérique. Un diagnostic ciblé reste possible, avec crédit des honoraires sur la mise en œuvre."
  },
  en: {
    hors: ["Direct engagement recommended", "ESSOR and Circuit Numérique are for businesses established in Québec. Other programs may exist in your province; we cover them during the scoping call."],
    both: ["Two levers available: ESSOR, then Circuit Numérique", "Typical scenario: the assessment is funded by ESSOR 1B, then the implementation by ESSOR 1C or by Circuit Numérique depending on the project. The two cannot be stacked on the same expenses."],
    essor: ["Profile compatible with ESSOR (Components 1B and 1C)", "Circuit Numérique (PME MTL) targets businesses with 10 to 200 employees; your size points you toward ESSOR instead."],
    maybeCircuit: ["Circuit Numérique available; ESSOR if your revenue exceeds $2.5M", "Check last year's revenue: above $2.5M, ESSOR 1B becomes the most advantageous lever for the assessment."],
    maybe: ["ESSOR possible depending on your revenue", "ESSOR requires annual revenue of at least $2.5M. Below that threshold, the assessment is a direct engagement, with credit toward the implementation."],
    circuit: ["Profile compatible with Circuit Numérique (PME MTL)", "Circuit Numérique requires a prior digital maturity plan (PCAN, ESSOR or Circuit 4.0). A direct assessment engagement can fill that role."],
    direct: "Direct assessment engagement",
    directBig: "Above 250 employees, ESSOR 1B/1C does not apply; other measures (including SR&ED and the CDAEIA for AI projects) may be relevant.",
    directSmallMtl: "Circuit Numérique targets businesses with 10 employees or more. A focused assessment as a direct engagement remains the fastest path.",
    directOther: "Current thresholds do not open ESSOR or Circuit Numérique to you. A focused assessment remains possible, with fees credited toward the implementation."
  }
}[LANG];

function evaluateEligibility(answers) {
  const { location: where, employees, revenue } = answers;
  const R = RESULTS;
  if (where === "hors") return { title: R.hors[0], programs: ["direct"], notes: [R.hors[1]] };

  const under250 = ["lt10", "10-200", "201-250"].includes(employees);
  const essor = under250 && revenue === "yes";
  const essorMaybe = under250 && revenue === "unknown";
  const circuit = where === "montreal" && employees === "10-200";

  if (essor && circuit) return { title: R.both[0], programs: ["essor1b", "essor1c", "circuit"], notes: [R.both[1]] };
  if (essor) return { title: R.essor[0], programs: ["essor1b", "essor1c"], notes: where === "montreal" ? [R.essor[1]] : [] };
  if (essorMaybe && circuit) return { title: R.maybeCircuit[0], programs: ["circuit", "essor1b"], notes: [R.maybeCircuit[1]] };
  if (essorMaybe) return { title: R.maybe[0], programs: ["essor1b", "direct"], notes: [R.maybe[1]] };
  if (circuit) return { title: R.circuit[0], programs: ["circuit", "direct"], notes: [R.circuit[1]] };
  const note = employees === "gt250" ? R.directBig : employees === "lt10" && where === "montreal" ? R.directSmallMtl : R.directOther;
  return { title: R.direct, programs: ["direct"], notes: [note] };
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
      output.innerHTML = `<p class="result-placeholder">${T.simPlaceholder(missing)}</p>`;
      return;
    }
    const result = evaluateEligibility(answers);
    const programs = result.programs.map((key) => `<div class="result-program"><strong>${PROGRAMS[key].title}</strong><span>${PROGRAMS[key].text}</span></div>`).join("");
    const notes = result.notes.map((note) => `<p class="muted">${note}</p>`).join("");
    output.innerHTML = `
      <div class="result-card">
        <p class="eyebrow">${T.simEyebrow}</p>
        <h3>${result.title}</h3>
        <div class="result-programs">${programs}</div>
        ${notes}
        <div class="callout" role="note">
          <svg class="icon" aria-hidden="true"><use href="/img/icons.svg#alert"/></svg>
          <p>${T.simRule}</p>
        </div>
        <p style="margin-top:18px"><a class="button button-primary" href="${CONTACT_PATH}?programme=${result.programs[0]}"><svg class="icon" aria-hidden="true"><use href="/img/icons.svg#calendar"/></svg>${T.simCta}</a></p>
        <p class="muted" style="margin-top:12px;font-size:13px">${T.simNote}</p>
      </div>`;
  };

  form.addEventListener("change", render);
  form.addEventListener("submit", (event) => { event.preventDefault(); render(); output.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" }); });
  render();
}

/* ---------- Formulaire de cadrage ---------- */
const PROFILE_LABELS = {
  fr: { dirigeant: "Dirigeant ou dirigeante de PME", prescripteur: "Prescripteur ou partenaire", dsi: "Organisation cherchant un architecte ou DSI à temps partagé" },
  en: { dirigeant: "SME owner or executive", prescripteur: "Referral partner or agency", dsi: "Organization seeking a solutions architect or fractional CIO" }
}[LANG];

function labelFor(field) {
  const wrapper = field.closest(".field");
  const label = wrapper ? $("label, legend", wrapper) : null;
  return (label ? label.textContent : field.name).replace(/\s*\*$/, "").trim();
}

function buildSummary(form) {
  const lines = [];
  const profile = form.elements.profile.value;
  const sep = LANG === "fr" ? " : " : ": ";
  lines.push(`${T.profile}${sep}${PROFILE_LABELS[profile] || profile}`);
  $$("input, select, textarea", form).forEach((field) => {
    if (!field.name || field.type === "hidden" || field.name === "website" || field.name === "profile" || field.name === "consent") return;
    if (field.closest("fieldset.conditional")?.hidden) return;
    if ((field.type === "radio" || field.type === "checkbox") && !field.checked) return;
    if (!field.value || !field.value.trim()) return;
    const value = field.tagName === "SELECT" ? field.options[field.selectedIndex]?.text : field.value;
    lines.push(`${labelFor(field)}${sep}${value.trim()}`);
  });
  lines.push(`${T.consentLine} (${new Date().toLocaleDateString(LOCALE)})`);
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
  const intention = params.get("intention");
  const intentionField = form.elements.intention;
  if (intention && intentionField && [...intentionField.options].some((o) => o.value === intention)) {
    intentionField.value = intention;
    if (intention === "partenariat") {
      const partnerRadio = $("input[name='profile'][value='prescripteur']", form);
      if (partnerRadio) { partnerRadio.checked = true; showProfile("prescripteur"); }
    }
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
    if (sentNote) sentNote.textContent = mode === "endpoint" ? T.sentEndpoint : T.sentEmail;
    const fallbacks = $(".email-fallbacks", success);
    if (fallbacks) fallbacks.hidden = mode === "endpoint";
    const successBooking = $("#success-booking", success);
    if (successBooking) {
      if (mode === "endpoint" && CONFIG.bookingUrl) { successBooking.href = CONFIG.bookingUrl; successBooking.hidden = false; }
      else successBooking.hidden = true;
    }
    success.scrollIntoView({ block: "start", behavior: prefersReducedMotion ? "auto" : "smooth" });
    const copyButton = $("#copy-summary", success);
    copyButton?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(summary); copyButton.textContent = T.copied; }
      catch (_) { copyButton.textContent = T.copyFail; }
    });
  };

  const openEmail = (summary) => {
    const subject = T.mailSubject;
    const body = T.mailBody(summary);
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
      setStatus("error", T.formInvalid);
      return;
    }
    const summary = buildSummary(form);
    const submitButton = $("button[type='submit']", form);
    submitButton.disabled = true;
    setStatus("pending", T.formPending);

    if (CONFIG.formEndpoint) {
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        delete payload.website;
        payload._subject = T.formSubject;
        payload.langue = LANG;
        payload.page = location.pathname;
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
        setStatus("error", T.formEndpointError);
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
