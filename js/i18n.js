/* ============================================================
   js/i18n.js — Traduction intégrale Français <-> Anglais
   Niveau 1 : Dictionnaire comptable SYSCOHADA instantané (0 ms, hors-ligne)
   Niveau 2 : Traduction automatique complète en cache pour tous les contenus
   ============================================================ */
(function () {
  const STORAGE_KEY = "cg1-lang";
  const CACHE_KEY = "cg1-i18n-en-v1";
  const MAX_CACHE = 800;

  const EXACT = {
    // Navigation & Chrome
    "Aller au contenu": "Skip to content",
    "Comptabilité SYSCOHADA": "SYSCOHADA Accounting",
    "Comptabilité Générale I": "General Accounting I",
    "Comptabilité Générale II": "General Accounting II",
    "Comptabilité des sociétés": "Corporate Accounting",
    "1re année": "1st Year",
    "2e année": "2nd Year",
    "3e année": "3rd Year",
    "Initiation & opérations courantes": "Fundamentals & Day-to-Day Operations",
    "1re année · Compta Générale I": "1st Year · General Accounting I",
    "2e année · Travaux d'inventaire": "2nd Year · Year-End Adjustments",
    "3e année · Compta des sociétés": "3rd Year · Corporate Accounting",
    "Accueil": "Home",
    "Cours": "Courses",
    "Exercices": "Exercises",
    "Outils": "Tools",
    "Quiz": "Quiz",
    "Fiches": "Study Sheets",
    "Glossaire": "Glossary",
    "Progression": "Progress",
    "Progrès": "Progress",
    "Rechercher": "Search",
    "Déconnexion": "Sign out",
    "Niveau :": "Level:",
    "En ligne": "Online",
    "Hors ligne": "Offline",
    "Échap": "Esc",

    // Hero
    "La comptabilité": "Accounting",
    "devient": "becomes",
    "visuelle & interactive": "visual & interactive",
    "Démarrer gratuitement": "Start for free",
    "Reprendre le cours": "Resume course",
    "Annales & Fiches": "Past Papers & Sheets",
    "Quiz officiel": "Official Quiz",
    "Chapitres": "Chapters",
    "Questions QCM": "MCQ Questions",
    "Simulateurs": "Simulators",
    "Parcours complet": "Full Track",
    "Vente + TVA 18 %": "Sale + 18% VAT",
    "Amortissement": "Depreciation",
    "Paie Bénin": "Benin Payroll",
    "Facture de vente TTC": "Sales Invoice (VAT incl.)",
    "Vente de marchandises (TVA 18 %)": "Merchandise Sale (18% VAT)",
    "Dotation aux amortissements (Inventaire)": "Depreciation Expense (Year-End)",
    "Comptabilisation Paie Bénin (CNSS & ITS)": "Benin Payroll Entry (CNSS & ITS)",
    "ÉQUILIBRÉ 100 %": "100% BALANCED",
    "Débit (Emplois)": "Debit (Uses)",
    "Crédit (Ressources)": "Credit (Sources)",
    "Total Débit = Total Crédit": "Total Debit = Total Credit",
    "Cliquez sur un onglet ci-dessus pour voir l'écriture SYSCOHADA en direct": "Click a tab above to view the live SYSCOHADA journal entry",

    // Parcours & Bento
    "Parcours universitaire & BTS": "University & BTS Curriculum",
    "Choisissez votre niveau SYSCOHADA": "Choose your SYSCOHADA level",
    "Sélectionnez votre année pour adapter instantanément les chapitres, exercices corrigés, annales et quiz.": "Select your academic year to instantly adapt chapters, solved exercises, past papers, and quizzes.",
    "Mon tableau de bord": "My Dashboard",
    "Prêt à démarrer ?": "Ready to start?",
    "Chapitres lus": "Chapters read",
    "Meilleur score": "Best score",
    "Quiz terminés": "Quizzes completed",
    "Examens": "Exams",
    "Fiches & Annales corrigées": "Study Sheets & Solved Past Papers",
    "Sujets types FASEG, ENEAM, UAC et BTS avec barèmes, écritures comptables et points clés d'examen.": "FASEG, ENEAM, UAC, and BTS exam papers with grading keys, journal entries, and key exam tips.",
    "Consulter les annales": "Browse past papers",
    "Atelier & Simulateurs": "Workshop & Simulators",
    "TVA 18 %, Amortissements, SIG / CAF, BFR, Plan comptable interactif et générateur d'épreuves.": "18% VAT, Depreciation, Profit Ratios, Working Capital, Interactive Chart of Accounts, and Exam Generator.",
    "Ouvrir l'atelier": "Open workshop",

    // Scrollytelling 4 actes
    "Parcours visuel · Scrollytelling SYSCOHADA": "Visual Walkthrough · SYSCOHADA Scrollytelling",
    "Du justificatif au Bilan en 4 actes": "From Invoice to Balance Sheet in 4 Acts",
    "Faites défiler (ou cliquez sur une étape) pour voir une vente de 1 000 000 F CFA traverser toute la chaîne comptable OHADA.": "Scroll (or click any step) to watch a 1,000,000 XOF sale flow through the entire OHADA accounting cycle.",
    "Tester le simulateur": "Try the simulator",
    "01 Facture": "01 Invoice",
    "02 Journal": "02 Journal",
    "03 Grand-Livre": "03 Ledger",
    "04 Bilan": "04 Balance Sheet",
    "Acte 01 · Pièce justificative": "Act 01 · Source Document",
    "La facture de vente (RRR + TVA 18 %)": "The Sales Invoice (Discount + 18% VAT)",
    "Acte 02 · Livre-Journal": "Act 02 · General Journal",
    "L'écriture en partie double équilibrée": "Balanced Double-Entry Recording",
    "Acte 03 · Grand-Livre": "Act 03 · General Ledger",
    "Le report dans les comptes en T": "Posting to T-Accounts",
    "Acte 04 · États financiers": "Act 04 · Financial Statements",
    "Impact direct sur le Bilan & le Résultat": "Direct Impact on Balance Sheet & Net Income",
    "ACTE 01 / 04 · PIÈCE JUSTIFICATIVE": "ACT 01 / 04 · SOURCE DOCUMENT",
    "ACTE 02 / 04 · LIVRE-JOURNAL": "ACT 02 / 04 · GENERAL JOURNAL",
    "ACTE 03 / 04 · GRAND-LIVRE": "ACT 03 / 04 · GENERAL LEDGER",
    "ACTE 04 / 04 · ÉTATS FINANCIERS": "ACT 04 / 04 · FINANCIAL STATEMENTS",
    "Facture de Doit n° F-2026-042": "Sales Invoice #F-2026-042",
    "Écriture en partie double SYSCOHADA": "SYSCOHADA Double-Entry Posting",
    "Ventilation en comptes en T": "Posting to T-Accounts",
    "Équilibre Bilan & Résultat net": "Balance Sheet & Net Income Equilibrium",
    "Écart D / C": "D / C Variance",
    "Base HT": "Net Excl. VAT",
    "Net TTC": "Total Incl. VAT",
    "Paramètres de simulation · Montant brut HT": "Simulation Parameters · Gross Amount Excl. VAT",
    "Montant Brut HT": "Gross Amount Excl. VAT",
    "Remise commerciale (5 %)": "Trade Discount (5%)",
    "Net commercial (Base HT)": "Net Commercial Value (Excl. VAT)",
    "NET À PAYER TTC": "NET PAYABLE (INCL. VAT)",
    "Compte": "Account",
    "Intitulé SYSCOHADA": "SYSCOHADA Account Title",
    "Débit": "Debit",
    "Crédit": "Credit",
    "Clients": "Accounts Receivable",
    "Ventes de marchandises": "Merchandise Sales",
    "TVA facturée sur ventes": "Output VAT on Sales",
    "Contrôle partie double": "Double-Entry Check",
    "ACTIF (Emplois)": "ASSETS (Uses)",
    "PASSIF (Ressources)": "LIABILITIES & EQUITY (Sources)",
    "Créances clients (411)": "Trade Receivables (411)",
    "Résultat net (131)": "Net Income (131)",
    "État, TVA facturée (4431)": "Output VAT Payable (4431)",
    "Total Actif": "Total Assets",
    "Total Passif": "Total Liabilities & Equity",
    "CONFORME SYSCOHADA RÉVISÉ": "REVISED SYSCOHADA COMPLIANT",
    "Copier l'écriture": "Copy entry",
    "Ouvrir le simulateur": "Open simulator",

    // 16 Outils
    "Calculateur de facture": "Invoice Calculator",
    "Compte en T": "T-Account Simulator",
    "Balance à 6 colonnes": "6-Column Trial Balance",
    "Amortissement & Cession": "Depreciation & Disposal",
    "Fiche de stock (CMUP/PEPS)": "Inventory Card (WAC/FIFO)",
    "SIG & CAFG": "Profit Margins & Cash Flow",
    "Rapprochement bancaire": "Bank Reconciliation",
    "Affectation du résultat": "Profit Allocation",
    "Capital & DPS / DA": "Share Capital & Rights Issue",
    "Plan comptable SYSCOHADA": "SYSCOHADA Chart of Accounts",
    "Guide du compte": "Account Finder Guide",
    "Trouver l'anomalie": "Spot the Error",
    "Fiches du plan comptable": "Chart of Accounts Flashcards",
    "Classer au bilan": "Balance Sheet Classifier",
    "Déclaration de TVA": "VAT Return Simulator",
    "Générateur infini": "Infinite Exercise Generator",

    // Chapitres, Atelier, Défi & CTA final
    "Ouvrir le manuel": "Open textbook",
    "Essentiel": "Core",
    "Lu": "Read",
    "Réduire la liste": "Show fewer chapters",
    "Apprendre en manipulant": "Learn by doing",
    "Entraînement rapide": "Quick Practice",
    "Testez vos réflexes en 10 secondes": "Test your reflexes in 10 seconds",
    "Une question tirée des examens SYSCOHADA avec correction immédiate.": "A real SYSCOHADA exam question with instant explanation.",
    "Lancer un quiz complet": "Start a full quiz",
    "Autre question": "Next question",
    "Défi express · 10 secondes": "Express Challenge · 10 seconds",
    "Réussite aux examens · L1, L2, L3 & BTS": "Exam Success · Year 1, 2, 3 & BTS",
    "Préparez vos partiels SYSCOHADA avec une longueur d'avance": "Ace your SYSCOHADA exams with a head start",
    "Accédez gratuitement aux cours, exercices et simulateurs, ou débloquez le générateur d'épreuves et corrigés PDF en illimité avec le Pass Examen.": "Access courses, exercises, and simulators for free, or unlock unlimited exam & answer-key PDF generation with the Exam Pass.",
    "Conforme SYSCOHADA révisé": "Revised SYSCOHADA compliant",
    "Installable hors connexion (PWA)": "Works offline (PWA)",
    "Activation Mobile Money immédiate": "Instant Mobile Money activation",
    "Commencer gratuitement": "Start for free",
    "Poursuivre ma révision": "Continue revising",
    "Découvrir les Pass Examen": "Explore Exam Passes",

    // Dashboard / Pass / PDF & Auth
    "Pass Révision Examen & Tarifs PDF": "Exam Revision Pass & PDF Pricing",
    "Pass Révision Examen (30 jours)": "Exam Revision Pass (30 days)",
    "Pass Semestre Complet (4 mois)": "Full Semester Pass (4 months)",
    "Générer un sujet PDF": "Generate Exam PDF",
    "Générer le corrigé PDF": "Generate Answer Key PDF",
    "Sujet + Corrigé PDF": "Exam + Answer Key PDF",
    "Compte Gratuit": "Free Account",
    "Connexion requise": "Sign-in required",
    "Connexion": "Sign In",
    "Inscription": "Sign Up",
    "Adresse e-mail": "Email address",
    "Mot de passe": "Password",
    "Se connecter": "Sign in",
    "Mot de passe oublié ?": "Forgot password?",
    "Nom & Prénom(s)": "Full Name",
    "Créer mon compte": "Create my account",
    "Envoyer le lien": "Send reset link",
    "Retour à la connexion": "Back to sign in",

    // Footer
    "Navigation & Guides SYSCOHADA": "Navigation & SYSCOHADA Guides",
    "Programme L1": "Year 1 Syllabus",
    "Programme L2": "Year 2 Syllabus",
    "Programme L3": "Year 3 Syllabus",
    "16 Simulateurs": "16 Simulators",
    "Mentions Légales & Code du Numérique (Bénin)": "Legal Notice & Digital Code (Benin)"
  };

  const REGEX_EN = [
    [/^Chapitre (\d+)$/, "Chapter $1"],
    [/^(\d+) min de lecture$/, "$1 min read"],
    [/^(\d+)\/(\d+) chapitres$/, "$1/$2 chapters"],
    [/^(\d+) \/ (\d+) chapitres validés$/, "$1 / $2 chapters completed"],
    [/^Les (\d+) chapitres du cours$/, "All $1 Course Chapters"],
    [/^Afficher les (\d+) chapitres$/, "Show all $1 chapters"],
    [/^Voir les (\d+) outils$/, "Explore all $1 tools"],
    [/^(\d+) outils$/, "$1 tools"],
    [/^Atelier Pratique · (\d+) simulateurs$/, "Practice Workshop · $1 Simulators"],
    [/^Index du programme · (.+)$/, "Syllabus Index · $1"],
    [/^Votre progression · (.+)$/, "Your Progress · $1"],
    [/^Pass actif jusqu'au (.+)$/, "Pass active until $1"],
    [/^TVA collectée \((.+)\)$/, "Output VAT ($1)"],
    [/^TVA \((.+)\)$/, "VAT ($1)"],
    [/^TVA 18 % UEMOA$/, "18% VAT WAEMU"],
    [/^19,25 % CEMAC$/, "19.25% CEMAC"],
    [/^0 % Export$/, "0% Export"]
  ];

  // Cache persistant des traductions complètes FR -> EN
  let memCache = {};
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) memCache = JSON.parse(raw) || {};
  } catch (_) { memCache = {}; }

  const saveCache = () => {
    try {
      const keys = Object.keys(memCache);
      if (keys.length > MAX_CACHE) {
        keys.slice(0, keys.length - MAX_CACHE).forEach((k) => delete memCache[k]);
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(memCache));
    } catch (_) {}
  };

  let currentLang = "fr";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "fr") currentLang = saved;
  } catch (_) {}

  const shouldRemoteTranslate = (trimmed) => {
    if (trimmed.length < 3) return false;
    // Ignore chiffres purs, montants F CFA, codes comptes, URLs, symboles
    if (/^[\d\s.,+%€$:=−–—/()|·•-]+(\s*(F\s*CFA|XOF|%|K|M|ans|j|min))?$/i.test(trimmed)) return false;
    if (/^(https?:\/\/|#|\/|\d{2,4}\s*\/\s*\d{2,4})/i.test(trimmed)) return false;
    if (/^(SD|SC)\s*:/i.test(trimmed)) return false;
    if (/^(EN|FR|OHADA|SYSCOHADA|L1|L2|L3|L1–L3|BTS|UAC|ENEAM|FASEG|Ctrl K)$/i.test(trimmed)) return false;
    return /[a-zA-ZÀ-ÿ]{2,}/.test(trimmed);
  };

  const translateLocal = (str) => {
    const trimmed = str.trim();
    if (!trimmed) return null;
    if (EXACT[trimmed]) return str.replace(trimmed, EXACT[trimmed]);
    for (let i = 0; i < REGEX_EN.length; i++) {
      const [re, rep] = REGEX_EN[i];
      if (re.test(trimmed)) return str.replace(trimmed, trimmed.replace(re, rep));
    }
    if (memCache[trimmed]) return str.replace(trimmed, memCache[trimmed]);
    return null;
  };

  const fetchBatchEn = async (texts) => {
    const SEP = "\n§§§\n";
    const joined = texts.join(SEP);
    const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=fr&tl=en&dt=t&q=" + encodeURIComponent(joined);
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const full = data[0].map((part) => (Array.isArray(part) ? part[0] : "")).join("");
    const parts = full.split(/\s*§§§\s*/);
    if (parts.length !== texts.length) {
      // Fallback unitaire si le séparateur a été altéré
      const out = [];
      for (let i = 0; i < texts.length; i++) {
        const u2 = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=fr&tl=en&dt=t&q=" + encodeURIComponent(texts[i]);
        const r2 = await fetch(u2);
        if (!r2.ok) { out.push(texts[i]); continue; }
        const d2 = await r2.json();
        out.push(Array.isArray(d2) && Array.isArray(d2[0]) ? d2[0].map((p) => p[0] || "").join("") : texts[i]);
      }
      return out;
    }
    return parts;
  };

  let inflight = 0;
  const setToggleLabel = () => {
    const btn = document.getElementById("langToggle");
    if (!btn) return;
    if (inflight > 0 && currentLang === "en") {
      btn.textContent = "…";
    } else {
      btn.textContent = currentLang === "en" ? "FR" : "EN";
    }
    btn.title = currentLang === "en" ? "Passer en français" : "Switch to English";
  };

  let applying = false;
  const apply = (root = document.body) => {
    if (applying || !root) return;
    applying = true;
    const pendingNodes = [];
    try {
      document.documentElement.lang = currentLang;
      setToggleLabel();

      const searchIn = document.getElementById("searchInput");
      if (searchIn) {
        if (!searchIn.dataset.phFr) searchIn.dataset.phFr = searchIn.placeholder;
        searchIn.placeholder = currentLang === "en"
          ? "Search an account (4441), concept (discount)..."
          : searchIn.dataset.phFr;
      }

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || parent.tagName === "SCRIPT" || parent.tagName === "STYLE" || parent.tagName === "CODE" || parent.tagName === "KBD") continue;
        if (parent.closest && parent.closest("#langToggle")) continue;

        if (currentLang === "en") {
          const orig = node._cgFr !== undefined ? node._cgFr : node.nodeValue;
          const tr = translateLocal(orig);
          if (tr !== null) {
            if (node._cgFr === undefined) node._cgFr = orig;
            if (node.nodeValue !== tr) node.nodeValue = tr;
          } else {
            const trimmed = orig.trim();
            if (shouldRemoteTranslate(trimmed)) {
              if (node._cgFr === undefined) node._cgFr = orig;
              pendingNodes.push({ node, orig, trimmed });
            }
          }
        } else if (node._cgFr !== undefined && node.nodeValue !== node._cgFr) {
          node.nodeValue = node._cgFr;
        }
      }
    } finally {
      applying = false;
    }

    if (currentLang === "en" && pendingNodes.length) {
      translatePending(pendingNodes);
    }
  };

  const translatePending = async (items) => {
    // Regroupe par textes uniques puis découpe en lots <= 1200 caractères
    const uniqueMap = new Map();
    items.forEach((it) => {
      if (!uniqueMap.has(it.trimmed)) uniqueMap.set(it.trimmed, []);
      uniqueMap.get(it.trimmed).push(it);
    });
    const keys = Array.from(uniqueMap.keys());
    const chunks = [];
    let cur = [], curLen = 0;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (cur.length && (curLen + k.length > 1200 || cur.length >= 18)) {
        chunks.push(cur);
        cur = [];
        curLen = 0;
      }
      cur.push(k);
      curLen += k.length + 6;
    }
    if (cur.length) chunks.push(cur);

    inflight++;
    setToggleLabel();
    try {
      for (let c = 0; c < chunks.length; c++) {
        if (currentLang !== "en") break;
        const batch = chunks[c];
        try {
          const translated = await fetchBatchEn(batch);
          if (!translated || currentLang !== "en") continue;
          let dirty = false;
          batch.forEach((origKey, idx) => {
            const enVal = (translated[idx] || "").trim();
            if (!enVal) return;
            memCache[origKey] = enVal;
            dirty = true;
            const targets = uniqueMap.get(origKey) || [];
            targets.forEach(({ node, orig }) => {
              if (currentLang === "en" && node.isConnected) {
                node.nodeValue = orig.replace(origKey, enVal);
              }
            });
          });
          if (dirty) saveCache();
        } catch (_) {
          // Hors-ligne ou quota temporaire : le dictionnaire local reste actif
        }
      }
    } finally {
      inflight = Math.max(0, inflight - 1);
      setToggleLabel();
    }
  };

  let timer = 0;
  const scheduleApply = () => {
    if (currentLang !== "en") return;
    clearTimeout(timer);
    timer = setTimeout(() => apply(document.body), 45);
  };

  const setLang = (lang) => {
    currentLang = lang === "en" ? "en" : "fr";
    try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (_) {}
    apply(document.body);
  };

  window.CG_I18N = {
    get: () => currentLang,
    set: setLang,
    toggle: () => setLang(currentLang === "en" ? "fr" : "en"),
    apply
  };

  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("langToggle");
    if (btn) btn.addEventListener("click", () => window.CG_I18N.toggle());
    apply(document.body);
    const appEl = document.getElementById("app");
    if (appEl && "MutationObserver" in window) {
      new MutationObserver(scheduleApply).observe(appEl, { childList: true, subtree: true });
    }
  });
})();
