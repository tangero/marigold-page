/**
 * AI Expozice českého trhu práce — Shared MPA Core (common.js)
 * Provides navigation, theme toggle, data loaders, diacritics-free search,
 * formatting helpers, sparkline SVG, and native <dialog> AI prompt modal.
 */

window.Aiprace = (function () {
  "use strict";

  const DEFAULT_WEIGHTS = { tok: 0.4, tes: 0.35, tol: 0.25 };

  const ISCO_MAJOR_NAMES = {
    "0": "Ozbrojené síly",
    "1": "Zákonodárci a řídící pracovníci",
    "2": "Specialisté",
    "3": "Techničtí a odborní pracovníci",
    "4": "Úředníci",
    "5": "Služby a prodej",
    "6": "Zemědělství a lesnictví",
    "7": "Řemeslníci a opraváři",
    "8": "Obsluha strojů a montéři",
    "9": "Pomocní pracovníci",
  };

  const MAJOR_COLORS = {
    "0": "#78909c", "1": "#ab47bc", "2": "#42a5f5", "3": "#26c6da",
    "4": "#ef5350", "5": "#ffa726", "6": "#66bb6a", "7": "#8d6e63",
    "8": "#ffca28", "9": "#ec407a",
  };

  const NAV_ITEMS = [
    { id: "home", href: "index.html", label: "Úvod" },
    { id: "pruvodce", href: "pruvodce.html", label: "Průvodce pozicí" },
    { id: "duchody", href: "duchody.html", label: "Tichá automatizace" },
    { id: "trendy", href: "trendy.html", label: "Růsty a poklesy" },
    { id: "mapa", href: "mapa.html", label: "Mapa trhu" },
    { id: "obory", href: "obory.html", label: "Obory & metodika" },
  ];

  // ── Cached promises ────────────────────────────────────────────────
  let _corePromise = null;
  let _nspPromise = null;
  let _upskillPromise = null;
  let _synPromise = null;

  function loadCoreData() {
    if (!_corePromise) {
      _corePromise = fetch("data.json").then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }).then(d => {
        if (d.metadata && d.metadata.attrition_thresholds) {
          Object.assign(ATTRITION, d.metadata.attrition_thresholds);
        }
        d._byCode = {};
        for (const o of d.occupations) d._byCode[o.code] = o;
        return d;
      });
    }
    return _corePromise;
  }

  function loadNsp() {
    if (!_nspPromise) {
      _nspPromise = fetch("nsp.json")
        .then(r => (r.ok ? r.json() : []))
        .catch(() => []);
    }
    return _nspPromise;
  }

  function loadUpskilling() {
    if (!_upskillPromise) {
      _upskillPromise = fetch("upskilling.json")
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}));
    }
    return _upskillPromise;
  }

  function loadSynonyms() {
    if (!_synPromise) {
      _synPromise = fetch("synonyms.json")
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}));
    }
    return _synPromise;
  }

  // ── Formatting & Color Helpers ─────────────────────────────────────
  const stripDiacritics = (s) =>
    String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const fmtNum = (n) => {
    if (n == null || Number.isNaN(n)) return "—";
    if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2).replace(".", ",") + " mil.";
    if (Math.abs(n) >= 1_000) return Math.round(n).toLocaleString("cs-CZ");
    return String(Math.round(n));
  };

  const fmtCZK = (n) => (n == null ? "—" : Math.round(n).toLocaleString("cs-CZ") + " Kč");

  const fmtPct = (n, showSign = false) => {
    if (n == null || Number.isNaN(n)) return "—";
    const sign = showSign && n > 0 ? "+" : "";
    return `${sign}${Number(n).toFixed(1).replace(".", ",")} %`;
  };

  function lerpRgb(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * k);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * k);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function exposureColor(score) {
    if (score == null) return "#3a3a5e";
    const t = Math.max(0, Math.min(1, score / 10));
    if (t < 0.25) return lerpRgb([46, 125, 50], [104, 159, 56], t / 0.25);
    if (t < 0.5) return lerpRgb([104, 159, 56], [249, 168, 37], (t - 0.25) / 0.25);
    if (t < 0.75) return lerpRgb([249, 168, 37], [239, 108, 0], (t - 0.5) / 0.25);
    return lerpRgb([239, 108, 0], [198, 40, 40], (t - 0.75) / 0.25);
  }

  function barColor(score) {
    if (score <= 3) return "#4caf50";
    if (score <= 6) return "#ffc107";
    return "#f44336";
  }

  function computeExposure(occ, w = DEFAULT_WEIGHTS) {
    if (!occ || occ.tokenizovatelnost == null) return null;
    return +(
      w.tok * occ.tokenizovatelnost +
      w.tes * occ.testovatelnost +
      w.tol * occ.tolerance_k_chybe
    ).toFixed(1);
  }

  // Defaults are overwritten from data.json metadata.attrition_thresholds (economy-wide 55+ share)
  const ATTRITION = { exposure_high: 6.0, exposure_low: 5.5, age55_high: 20.0, age55_very_high: 23.0 };

  function getDynamicAttritionZone(occ, w = DEFAULT_WEIGHTS) {
    const exp = computeExposure(occ, w);
    const a55 = occ.age55_pct;
    if (exp == null || a55 == null) return "stabilni";
    if (exp >= ATTRITION.exposure_high && a55 >= ATTRITION.age55_high) return "ticha_automatizace";
    if (exp >= ATTRITION.exposure_high) return "mlady_ai_obor";
    if (exp < ATTRITION.exposure_low && a55 >= ATTRITION.age55_very_high) return "demograficky_nedostatek";
    return "stabilni";
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    ta.remove();
  }

  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // ── Shared Top Navigation + Theme Toggle ───────────────────────────
  function applyTheme(theme) {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
  }

  function initTheme() {
    const STORAGE_KEY = "aiprace-theme";
    const sys = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      applyTheme(stored);
    } else {
      document.documentElement.setAttribute("data-theme", sys());
      document.documentElement.style.colorScheme = "light dark";
    }

    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        document.documentElement.setAttribute("data-theme", sys());
      }
    });
  }

  function renderNav(activeId) {
    initTheme();
    const mount = document.getElementById("site-nav");
    if (!mount) return;

    mount.innerHTML = `
      <nav class="site-nav-inner" aria-label="Hlavní navigace">
        <div class="site-brand-group">
          <a href="https://www.marigold.cz/" class="marigold-brand" title="Marigold.cz — Technologie a Svět">
            <img src="marigold-logo.png" alt="Marigold.cz" width="22" height="22" class="marigold-logo-img">
            <span>Marigold.cz</span>
          </a>
          <span class="brand-sep" aria-hidden="true">/</span>
          <a href="index.html" class="site-brand">AI &amp; práce v ČR</a>
        </div>
        <div class="site-nav-links">
          ${NAV_ITEMS.map(item => `
            <a href="${item.href}" class="site-nav-link ${item.id === activeId ? "active" : ""}"
               ${item.id === activeId ? 'aria-current="page"' : ""}>${esc(item.label)}</a>
          `).join("")}
        </div>
        <button id="theme-toggle" class="theme-toggle" aria-label="Přepnout světlý/tmavý režim" title="Přepnout světlý/tmavý režim">
          <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </button>
      </nav>
    `;

    mount.querySelector("#theme-toggle").addEventListener("click", () => {
      const root = document.documentElement;
      const next = (root.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("aiprace-theme", next);
    });
  }

  // ── Shared Vibecoding Promo Slot (site=aiprace, surface=aiprace) ───
  const PROMO_ORIGIN = "https://www.vibecoding.cz";
  let _promoPromise = null;

  function fetchActivePromo() {
    if (!_promoPromise) {
      _promoPromise = fetch(`${PROMO_ORIGIN}/api/active-promotion`, { credentials: "omit" })
        .then(r => (r.ok ? r.json() : null))
        .catch(() => null);
    }
    return _promoPromise;
  }

  function safePromoImageUrl(u) {
    const s = String(u || "");
    if (!s || s.includes("..") || s.includes("//") || s.includes("\\")) return "";
    if (/^\/promo-media\/[A-Za-z0-9][A-Za-z0-9_-]{2,80}(\?v=\d+)?$/.test(s)) return PROMO_ORIGIN + s;
    if (/^\/images\/[A-Za-z0-9._/-]+\.(jpe?g|png|webp|gif)(\?v=\d+)?$/i.test(s)) return PROMO_ORIGIN + s;
    return "";
  }

  function formatPromoDate(iso) {
    if (!iso || typeof iso !== "string") return "";
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return "";
    return `${parseInt(m[3], 10)}. ${parseInt(m[2], 10)}. ${m[1]}`;
  }

  function buildTrackedUrl(rawUrl, fallbackSlug) {
    try {
      const base = rawUrl || (fallbackSlug ? `${PROMO_ORIGIN}/akce/${encodeURIComponent(fallbackSlug)}/` : PROMO_ORIGIN);
      const u = new URL(base, PROMO_ORIGIN);
      u.searchParams.set("site", "aiprace");
      u.searchParams.set("surface", "aiprace");
      return u.toString();
    } catch {
      return PROMO_ORIGIN;
    }
  }

  function observePromoImpression(container, impressionUrl) {
    if (!impressionUrl || container.dataset.promoTracked === "1") return;
    container.dataset.promoTracked = "1";
    let sent = false;
    const send = () => {
      if (sent) return;
      sent = true;
      try {
        const iu = new URL(impressionUrl, PROMO_ORIGIN);
        iu.searchParams.set("site", "aiprace");
        iu.searchParams.set("surface", "aiprace");
        const vid = (typeof crypto !== "undefined" && crypto.randomUUID)
          ? crypto.randomUUID()
          : (Date.now() + "-" + Math.random().toString(36).slice(2));
        iu.searchParams.set("view_id", vid);
        if (navigator.sendBeacon) {
          navigator.sendBeacon(iu.toString());
        } else {
          fetch(iu.toString(), { method: "POST", keepalive: true }).catch(() => {});
        }
      } catch (_) { /* ignore */ }
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.5)) {
          io.disconnect();
          send();
        }
      }, { threshold: [0.5] });
      io.observe(container);
    } else {
      send();
    }
  }

  function renderPromo(targetEl) {
    let mount = targetEl || document.getElementById("promo-slot");
    if (!mount) {
      const header = document.querySelector("header");
      if (header && header.parentNode) {
        mount = document.createElement("section");
        mount.id = "promo-slot";
        mount.className = "promo-slot-section promo-slot-top";
        mount.setAttribute("aria-label", "Doporučený workshop nebo akce");
        mount.hidden = true;
        header.parentNode.insertBefore(mount, header.nextSibling);
      } else {
        const footer = document.getElementById("site-footer");
        if (!footer || !footer.parentNode) return;
        mount = document.createElement("section");
        mount.id = "promo-slot";
        mount.className = "promo-slot-section";
        mount.setAttribute("aria-label", "Doporučený workshop nebo akce");
        mount.hidden = true;
        footer.parentNode.insertBefore(mount, footer);
      }
    }

    fetchActivePromo().then(item => {
      if (!item || !item.title) {
        mount.hidden = true;
        return;
      }

      const href = buildTrackedUrl(item.clickUrl || item.externalUrl, item.slug);
      const imgSrc = safePromoImageUrl(item.imageUrl);
      const eyebrow = item.stripText
        || [
          item.kindLabel || (item.isAd ? "Doporučujeme" : (item.isPaid ? "Workshop" : "Akce")),
          !item.isAd ? formatPromoDate(item.date) : "",
          !item.isAd ? (item.cityShort || item.city || "") : "",
        ].filter(Boolean).join(" · ");
      const desc = item.bannerDescription || item.description || "";
      const cta = item.ctaLabel || (item.isPaid ? "Přihlásit se →" : "Více →");
      const todayIso = new Date().toISOString().slice(0, 10);
      const highlight = item.highlight || (
        !item.isAd && item.earlyBirdPrice && item.earlyBirdDeadline && item.earlyBirdDeadline >= todayIso
          ? `Early bird do ${formatPromoDate(item.earlyBirdDeadline)}`
          : ""
      );
      const rel = item.isAd && !item.isInternal ? "sponsored noopener noreferrer" : "noopener";
      const seriesCls = item.isAd ? "" : " promo-is-series";

      mount.innerHTML = imgSrc
        ? `
          <a href="${esc(href)}" target="_blank" rel="${rel}" class="promo-card promo-card-media${seriesCls}">
            <div class="promo-card-img-wrap">
              <img src="${esc(imgSrc)}" alt="${esc(item.imageAlt || item.title)}" class="promo-card-img" loading="lazy" decoding="async">
            </div>
            <div class="promo-card-body">
              ${eyebrow ? `<div class="promo-card-eyebrow">${esc(eyebrow)}</div>` : ""}
              <div class="promo-card-title">${esc(item.title)}</div>
              ${desc ? `<p class="promo-card-desc">${esc(desc)}</p>` : ""}
              <div class="promo-card-footer">
                ${highlight ? `<span class="promo-card-highlight">${esc(highlight)}</span>` : "<span></span>"}
                <span class="promo-card-cta">${esc(cta)}</span>
              </div>
            </div>
          </a>
        `
        : `
          <a href="${esc(href)}" target="_blank" rel="${rel}" class="promo-card promo-card-text">
            <div class="promo-card-main">
              ${eyebrow ? `<div class="promo-card-eyebrow">${esc(eyebrow)}</div>` : ""}
              <div class="promo-card-title">${esc(item.title)}</div>
              ${desc ? `<p class="promo-card-desc">${esc(desc)}</p>` : ""}
              ${highlight ? `<div class="promo-card-highlight">${esc(highlight)}</div>` : ""}
            </div>
            <span class="promo-card-cta">${esc(cta)}</span>
          </a>
        `;

      mount.hidden = false;
      observePromoImpression(mount, item.impressionUrl);
    });
  }

  const NEWSLETTER_URL = "https://zandl.substack.com/subscribe?utm_source=aiprace&utm_medium=author-box";

  // "O autorovi + newsletter" box above the footer: the one thing (besides ads) the site
  // asks of its readers. One source for all pages.
  function renderAuthorBox() {
    const footer = document.getElementById("site-footer");
    if (!footer || !footer.parentNode || document.getElementById("author-box")) return;
    const box = document.createElement("aside");
    box.id = "author-box";
    box.className = "author-box";
    box.setAttribute("aria-labelledby", "author-box-name");
    box.innerHTML = `
      <div class="author-box-about">
        <div class="author-box-eyebrow">O autorovi</div>
        <div class="author-box-head">
          <img src="patrick-zandl.jpg" alt="" width="72" height="72" loading="lazy" class="author-box-photo">
          <div>
            <h2 id="author-box-name" class="author-box-name">Patrick Zandl</h2>
            <p class="author-box-role"><a href="https://www.zandl.cz/" target="_blank" rel="noopener">Zandl AI Therapy Company</a></p>
          </div>
        </div>
        <p class="author-box-bio">Na českém internetu jsem od devadesátých let jako zakladatel a spoluautor řady služeb, webů, článků i knih. Dnes mám firmu, kterou jsem v žertu nazval Zandl AI Therapy Company: pomáhám firmám s obavami z AI a s jejím zaváděním do podnikání. A jak se AI dotkne jednotlivců? O tom je tento web.</p>
        <div class="author-box-links">
          <a href="https://cs.wikipedia.org/wiki/Patrick_Zandl" target="_blank" rel="noopener">Wikipedie</a>
          <a href="https://www.linkedin.com/in/PatrickZandl/" target="_blank" rel="noopener">LinkedIn</a>
        </div>
      </div>
      <div class="author-box-cta">
        <div class="author-box-eyebrow">Newsletter</div>
        <h3 class="author-box-cta-title">Chcete být v obraze?</h3>
        <p>V newsletteru píšu o tom podstatném ze světa technologií a o tom, jak se dotýkají lidí, společnosti a byznysu.</p>
        <a class="btn-accent author-box-button" href="${NEWSLETTER_URL}" target="_blank" rel="noopener">Odebírat newsletter</a>
        <span class="author-box-note">zandl.substack.com</span>
      </div>`;
    footer.parentNode.insertBefore(box, footer);
  }

  function renderFooter(opts) {
    const mount = document.getElementById("site-footer");
    if (!mount) return;
    renderAuthorBox();
    mount.innerHTML = `
      <div class="footer-marigold-links">
        <div class="footer-col">
          <span class="footer-col-title">Projekty Marigold.cz</span>
          <a href="https://www.marigold.cz/">Marigold.cz</a>
          <a href="https://www.vibecoding.cz/">VibeCoding.cz</a>
          <a href="https://www.aivefirmach.cz/">AI ve firmách</a>
          <a href="https://www.topflix.cz/">TopFlix.cz</a>
          <a href="https://www.3gpp-explorer.com/">3GPP Explorer</a>
          <a href="https://www.zitraslavni.cz/">Zítraslavní.cz</a>
        </div>
        <div class="footer-col">
          <span class="footer-col-title">Kurzy, workshopy &amp; další</span>
          <a href="https://skola.prolnuto.cz/">Kurz AI zdarma</a>
          <a href="https://www.vibecoding.cz/workshopy/">Workshopy Claude Code</a>
          <a href="https://zandl.substack.com/">Patrickův newsletter</a>
          <a href="https://www.mailpromo.cz/">Reklama v newsletteru</a>
          <a href="https://www.kronium.eu/">Kronium.eu</a>
          <a href="https://www.vybavenidoprirody.com/">Vybavení do přírody</a>
        </div>
      </div>
      <div class="footer-meta">
        <p>
          Zdroje dat:
          <a href="https://data.mpsv.cz/web/data/ispv-zamestnani" target="_blank" rel="noopener">ISPV/MPSV</a> ·
          <a href="https://data.csu.gov.cz" target="_blank" rel="noopener">ČSÚ (Sčítání 2021)</a> ·
          <a href="https://ec.europa.eu/eurostat" target="_blank" rel="noopener">Eurostat LFS</a> ·
          <a href="https://data.mpsv.cz/portal" target="_blank" rel="noopener">Úřad práce ČR</a> ·
          <a href="https://nsp.cz" target="_blank" rel="noopener">NSP.cz</a> ·
          <a href="https://github.com/pgmyrek/2025_GenAI_scores_ISCO08" target="_blank" rel="noopener">ILO 2025</a> ·
          <a href="https://github.com/microsoft/working-with-ai" target="_blank" rel="noopener">Microsoft</a> ·
          <a href="https://huggingface.co/datasets/Anthropic/EconomicIndex" target="_blank" rel="noopener">Anthropic</a>
        </p>
        <p>
          &copy; ${new Date().getFullYear()} <strong>Patrick Zandl</strong> ·
          <a href="https://www.marigold.cz/">Marigold.cz</a> · Zandl AI Therapy Company ·
          Otevřený kód a data: <a href="https://github.com/tangero/Aiprace" target="_blank" rel="noopener">github.com/tangero/Aiprace</a>
        </p>
      </div>
    `;
    if (!opts || opts.autoPromo !== false) {
      renderPromo();
    }
  }

  // ── Shared Profession Search Component ─────────────────────────────
  function mountSearch(inputEl, resultsEl, data, onSelect) {
    let synonyms = {};
    loadSynonyms().then(s => { synonyms = s; });

    inputEl.addEventListener("focus", () => { loadNsp(); });

    inputEl.addEventListener("input", async () => {
      const normQuery = stripDiacritics(inputEl.value.trim());
      if (normQuery.length < 2) {
        resultsEl.style.display = "none";
        return;
      }

      const nspList = await loadNsp();
      const synCodes = new Set();
      for (const [key, codes] of Object.entries(synonyms)) {
        if (key.includes(normQuery) || normQuery.includes(key)) {
          for (const c of codes) synCodes.add(c);
        }
      }

      const ispvMatches = data.occupations
        .map(occ => {
          const idx = stripDiacritics(occ.name).indexOf(normQuery);
          const codeMatch = (occ.code || "").startsWith(normQuery);
          const synMatch = synCodes.has(occ.code);
          if (idx === -1 && !codeMatch && !synMatch) return null;
          const rank = codeMatch ? 0 : (synMatch ? 1 : (idx === 0 ? 2 : 10 + idx));
          return { type: "ispv", occ, rank };
        })
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank || (b.occ.employees || 0) - (a.occ.employees || 0))
        .slice(0, 7);

      const nspMatches = nspList
        .map(nsp => {
          let idx = stripDiacritics(nsp.t).indexOf(normQuery);
          if (idx === -1) {
            for (const alt of nsp.a || []) {
              idx = stripDiacritics(alt).indexOf(normQuery);
              if (idx >= 0) break;
            }
          }
          if (idx === -1) return null;
          return { type: "nsp", nsp, parentOcc: data._byCode[nsp.i] || null, rank: idx };
        })
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 10);

      const all = [...ispvMatches, ...nspMatches].slice(0, 15);
      if (!all.length) {
        resultsEl.innerHTML = '<div class="search-result-item"><span class="search-result-name">Nic nenalezeno — zkuste obecnější název profese</span></div>';
        resultsEl.style.display = "block";
        return;
      }

      resultsEl.innerHTML = all.map(m => {
        if (m.type === "ispv") {
          const o = m.occ;
          const exp = computeExposure(o);
          return `<div class="search-result-item" data-code="${esc(o.code)}">
            <span class="search-result-name">${esc(o.name)} <small style="color:var(--text-muted)">(CZ-ISCO ${esc(o.code)})</small></span>
            <span class="search-result-meta">
              <span>${fmtNum(o.employees)} zam.</span>
              <span class="search-result-exposure" style="background:${exposureColor(exp)};color:#fff">${exp != null ? exp.toFixed(1) : "?"}</span>
            </span>
          </div>`;
        }
        const n = m.nsp;
        const p = m.parentOcc;
        const exp = p ? computeExposure(p) : null;
        return `<div class="search-result-item search-result-nsp" data-code="${esc(n.i)}" data-nsp-slug="${esc(n.s)}">
          <span class="search-result-name">${esc(n.t)} <small style="color:var(--text-muted)">→ ${esc(p ? p.name : "skupina CZ-ISCO " + n.i)}</small></span>
          <span class="search-result-meta">
            <span style="font-size:0.65rem;color:var(--text-muted)">NSP</span>
            <span class="search-result-exposure" style="background:${exp != null ? exposureColor(exp) : "#607d8b"};color:#fff">${exp != null ? exp.toFixed(1) : "~"}</span>
          </span>
        </div>`;
      }).join("");
      resultsEl.style.display = "block";
    });

    resultsEl.addEventListener("click", (e) => {
      const item = e.target.closest(".search-result-item");
      if (!item) return;
      const code = item.dataset.code;
      const slug = item.dataset.nspSlug;
      resultsEl.style.display = "none";
      inputEl.value = "";
      onSelect({ code, slug });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#search-container")) resultsEl.style.display = "none";
    });
  }

  // ── Sparkline SVG Helper ───────────────────────────────────────────
  function renderSparklineHtml(history) {
    if (!history || history.length < 2) {
      return '<span class="detail-stat-sub">Časová řada nedostupná</span>';
    }
    const w = 180, h = 44, pad = 6;
    const vals = history.map(d => d.f).filter(v => v != null);
    const minV = Math.min(...vals) * 0.94;
    const maxV = Math.max(...vals) * 1.06 || 1;
    const xStep = (w - 2 * pad) / (history.length - 1);
    const pts = history.map((d, i) => {
      const x = pad + i * xStep;
      const y = h - pad - ((d.f - minV) / (maxV - minV || 1)) * (h - 2 * pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const growing = history[history.length - 1].f >= history[0].f;
    const stroke = growing ? "#4caf50" : "#ef5350";
    const first = history[0], last = history[history.length - 1];
    const yrLine = history.map(d => `${d.y}: ${d.f.toFixed(1)}k`).join(" · ");
    return `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-label="Vývoj počtu míst">
        <polyline fill="none" stroke="${stroke}" stroke-width="2.2" points="${pts.join(" ")}"/>
        ${pts.map(p => {
          const [cx, cy] = p.split(",");
          return `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${stroke}"/>`;
        }).join("")}
      </svg>
      <span class="detail-stat-sub" title="${esc(yrLine)}">${first.y}: ${first.f.toFixed(1)} tis. → ${last.y}: ${last.f.toFixed(1)} tis.</span>
    `;
  }

  // ── Native <dialog> AI Prompt Modal (modern-web-guidance compliant) ─
  function ensurePromptDialog() {
    let dlg = document.getElementById("llm-prompt-dialog");
    if (dlg) return dlg;

    dlg = document.createElement("dialog");
    dlg.id = "llm-prompt-dialog";
    dlg.className = "prompt-dialog";
    dlg.setAttribute("closedby", "any");
    dlg.setAttribute("aria-labelledby", "llm-prompt-title");
    dlg.innerHTML = `
      <div class="prompt-dialog-header">
        <h1 id="llm-prompt-title" class="prompt-dialog-title"></h1>
        <form method="dialog">
          <button type="submit" class="detail-close" aria-label="Zavřít">&times;</button>
        </form>
      </div>
      <p class="prompt-dialog-hint">
        Zkopírujte tento prompt a vložte ho do ChatGPT, Claude nebo Gemini pro osobní analýzu vaší konkrétní pozice.
      </p>
      <textarea id="llm-prompt-text" readonly class="prompt-dialog-textarea"></textarea>
      <div class="prompt-dialog-actions">
        <button type="button" id="llm-prompt-copy" class="btn-accent" autofocus>Kopírovat prompt</button>
        <form method="dialog">
          <button type="submit" class="btn-subtle">Zavřít</button>
        </form>
      </div>
    `;
    document.body.appendChild(dlg);

    dlg.querySelector("#llm-prompt-copy").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      copyTextSafe(dlg.querySelector("#llm-prompt-text").value).then(() => {
        btn.textContent = "Zkopírováno!";
        setTimeout(() => (btn.textContent = "Kopírovat prompt"), 2000);
      });
    });

    // Safari fallback for closedby="any" (pointerdown + pointerup outside rect)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dlg.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
      dlg.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e)) dlg.close(); });
    }

    return dlg;
  }

  function openPromptDialog(occupationName, nspItem, parentOcc) {
    const dlg = ensurePromptDialog();
    const exp = parentOcc ? computeExposure(parentOcc) : null;
    const prompt = `Analyzuj mou konkrétní profesi „${occupationName}“ v českém prostředí pomocí frameworku Triáda AI adaptace.

${nspItem && nspItem.c ? `Popis dle NSP.cz: ${nspItem.c}\nOdkaz: https://nsp.cz/jednotka-prace/${nspItem.s}\n` : ""}${parentOcc ? `Kontext kategorie CZ-ISCO ${parentOcc.code} („${parentOcc.name}“):
- Tokenizovatelnost: ${parentOcc.tokenizovatelnost ?? "?"}/10
- Testovatelnost: ${parentOcc.testovatelnost ?? "?"}/10
- Tolerance k chybě: ${parentOcc.tolerance_k_chybe ?? "?"}/10
- Celková AI expozice: ${exp ?? "?"}/10\n` : ""}
Vyhodnoť prosím:
1. Skóre 0–10 pro Tokenizovatelnost, Testovatelnost a Toleranci k chybě + krátké zdůvodnění.
2. Které konkrétní rutinní činnosti AI pravděpodobně převezme.
3. Kde mi AI pomůže ušetřit čas (augmentace) a jaké konkrétní nástroje si mám vyzkoušet.
4. Jaké dovednosti rozvíjet a jaký udělat první krok během příštích 30 dnů.`;

    dlg.querySelector("#llm-prompt-title").textContent = `Prompt pro AI vyhodnocení: ${occupationName}`;
    dlg.querySelector("#llm-prompt-text").value = prompt;
    dlg.showModal();
  }

  function buildCareerCoachPrompt(occupationName, nspItem, occ, upskill) {
    const exp = occ ? computeExposure(occ) : null;
    const zone = occ ? getDynamicAttritionZone(occ) : "";
    const zoneText = {
      ticha_automatizace: "Tichá automatizace (vysoký podíl lidí 55+ — firmy spíš nebudou nahrazovat odchody do důchodu než hromadně propouštět)",
      mlady_ai_obor: "Mladý AI obor (nízký podíl 55+ — odchody do důchodu změnu nevyrovnají, klíčové je posunout kvalifikaci)",
      demograficky_nedostatek: "Vlna důchodů bez náhrady AI (vysoký podíl 55+, ale nízká expozice AI — dlouhodobý nedostatek lidí)",
      stabilni: "Vyvážená demografie a nižší až střední tlak AI",
    }[zone] || "—";

    const lines = [
      `Jsi zkušený kariérní poradce a praktický AI kouč pro český trh práce. Pomoz mi osobně naplánovat, jak se ve své profesi „${occupationName}“ naučit pracovat s AI, zvýšit si kvalifikaci (a mzdu), nebo se případně rozumně rekvalifikovat.`,
      "",
      "### DATA O MÉ PROFESI V ČESKÉ REPUBLICE (zdroj: ISPV/MPSV, ČSÚ, Eurostat, ÚP ČR, ILO 2025, Microsoft, Anthropic)",
      `- Pozice: ${occupationName}${occ ? ` (kategorie CZ-ISCO ${occ.code}: ${occ.name})` : ""}`,
    ];

    if (nspItem && nspItem.c) {
      lines.push(`- Popis dle Národní soustavy povolání (NSP.cz): ${nspItem.c}`);
    }

    if (occ) {
      if (occ.employees) {
        let trend = "";
        if (occ.fte_diff_22_25 != null && occ.fte_pct_22_25 != null) {
          const sign = occ.fte_diff_22_25 > 0 ? "+" : "";
          trend = `; změna 2022–2025: ${sign}${fmtNum(occ.fte_diff_22_25)} míst (${sign}${occ.fte_pct_22_25.toFixed(1).replace(".", ",")} %)`;
        }
        lines.push(`- Počet zaměstnanců v ČR (ISPV): ${fmtNum(occ.employees)}${trend}`);
      }
      if (occ.median_salary) {
        const qRange = (occ.salary_q1 && occ.salary_q3)
          ? `, střední polovina bere ${fmtCZK(occ.salary_q1)} – ${fmtCZK(occ.salary_q3)}`
          : "";
        const meanStr = occ.mean_salary ? `, průměr ${fmtCZK(occ.mean_salary)}` : "";
        const payTrend = occ.pay_cagr != null ? `, tempo růstu mezd ${occ.pay_cagr.toFixed(1).replace(".", ",")} % ročně` : "";
        lines.push(`- Mzda v ČR (hrubá měsíční): medián ${fmtCZK(occ.median_salary)}${meanStr}${qRange}${payTrend}`);
      }
      if (occ.age55_pct != null) {
        lines.push(`- Demografie: ${fmtPct(occ.age55_pct)} pracovníků je ve věku 55+ let → ${zoneText}`);
      }
      if (occ.osvc_pct != null) {
        lines.push(`- Podíl OSVČ / podnikatelů v oboru (Eurostat): ${fmtPct(occ.osvc_pct)}`);
      }
      if (occ.up_vpm_dom != null || occ.up_uoz != null) {
        const zkPart = occ.up_vpm_zk > 0 ? `, dalších ${fmtNum(occ.up_vpm_zk)} míst se zaměstnaneckou kartou pro cizince` : "";
        lines.push(`- Trh práce ÚP ČR: ${fmtNum(occ.up_vpm_dom)} domácích volných míst${zkPart} vs. ${fmtNum(occ.up_uoz)} uchazečů`);
      }

      const scores = [];
      if (exp != null) scores.push(`Triáda AI adaptace ČR: ${exp.toFixed(1).replace(".", ",")}/10`);
      if (occ.ilo_2025 != null) scores.push(`ILO 2025 GenAI: ${occ.ilo_2025.toFixed(1).replace(".", ",")}/10`);
      if (occ.ms_app != null) scores.push(`Microsoft Copilot v praxi: ${occ.ms_app.toFixed(1).replace(".", ",")} % činností`);
      if (occ.anth_aug != null && occ.anth_auto != null) {
        scores.push(`Anthropic praxe: ${Math.round(occ.anth_aug)} % pomoc / ${Math.round(occ.anth_auto)} % náhrada`);
      }
      if (scores.length) lines.push(`- Dopad AI: ${scores.join(" | ")}`);
      if (occ.verdikt) lines.push(`- Souhrnný verdikt: ${occ.verdikt}`);

      const autoTasks = occ.tasks_auto || [];
      const augTasks = occ.tasks_aug || [];
      const humanTasks = occ.tasks_human || [];
      if (autoTasks.length) lines.push(`- Úkoly, které AI postupně přebírá: ${autoTasks.join("; ")}`);
      if (augTasks.length) lines.push(`- Úkoly, kde AI pomáhá a zrychluje práci: ${augTasks.join("; ")}`);
      if (humanTasks.length) lines.push(`- Kompetence, které zůstávají lidem: ${humanTasks.join("; ")}`);
    }

    if (upskill) {
      const toolNames = (upskill.tools || []).flatMap(t => t.priklady_nastroju || []).slice(0, 8);
      if (toolNames.length) lines.push(`- Doporučené AI nástroje pro obor: ${toolNames.join(", ")}`);
      if (upskill.skills && upskill.skills.length) {
        lines.push(`- Klíčové lidské dovednosti k rozvoji: ${upskill.skills.join("; ")}`);
      }
      if (upskill.course_topic) {
        lines.push(`- Doporučené téma kurzu (lze využít dotaci ÚP ČR „MPSV Jsem v kurzu“): ${upskill.course_topic}`);
      }
      if (upskill.adjacent && upskill.adjacent.length) {
        const adj = upskill.adjacent.slice(0, 4).map(a =>
          `${a.name} (expozice ${Number(a.exposure).toFixed(1).replace(".", ",")}/10, medián ${fmtCZK(a.median_salary)})`
        );
        lines.push(`- Příbuzné odolnější profese v ČR: ${adj.join("; ")}`);
      }
    }

    lines.push(
      "",
      "### JAK CHCI, ABYCHOM POSTUPOVALI",
      "1. Nejdřív mi polož 4 stručné a konkrétní otázky (klidně v jednom bloku), abys pochopil mou reálnou situaci: kolik let mám praxe, co přesně dělám většinu pracovního týdne, v jaké části mzdového rozpětí se pohybuji (a jaký je můj cíl) a kolik hodin týdně mohu věnovat učení.",
      "2. Po mých odpovědích mi sestav praktický, realistický plán na míru pro české prostředí rozdělený do tří částí:",
      "   a) **Jak se dostat mezi horních 25 % v mé současné profesi pomocí AI** — konkrétní pracovní postupy, které mám začít používat s AI hned tento týden, aby mi vzrostla hodnota na trhu práce.",
      "   b) **4týdenní praktický trénink s AI** — každý týden 1 konkrétní cvičení na mých reálných úkolech (žádná obecná teorie).",
      "   c) **Rekvalifikace nebo posun vedle** — upřímně zhodnoť, zda mi stačí rozšířit dovednosti v mém oboru, nebo má smysl přejít do některé z příbuzných odolnějších profesí a jaký konkrétní kurz (včetně dotovaných kurzů MPSV „Jsem v kurzu“) hledat.",
      "Piš česky, věcně, bez frází a korporátního balastu."
    );

    return lines.join("\n");
  }

  function openCareerCoachDialog(occupationName, nspItem, occ, upskill) {
    const dlg = ensurePromptDialog();
    dlg.querySelector("#llm-prompt-title").textContent = `AI kariérní kouč: ${occupationName}`;
    dlg.querySelector("#llm-prompt-text").value = buildCareerCoachPrompt(occupationName, nspItem, occ, upskill);
    dlg.showModal();
  }

  return {
    DEFAULT_WEIGHTS,
    ISCO_MAJOR_NAMES,
    MAJOR_COLORS,
    loadCoreData,
    loadNsp,
    loadUpskilling,
    loadSynonyms,
    stripDiacritics,
    esc,
    fmtNum,
    fmtCZK,
    fmtPct,
    exposureColor,
    barColor,
    computeExposure,
    getDynamicAttritionZone,
    ATTRITION,
    copyTextSafe,
    debounce,
    renderNav,
    renderFooter,
    renderPromo,
    mountSearch,
    renderSparklineHtml,
    openPromptDialog,
    buildCareerCoachPrompt,
    openCareerCoachDialog,
  };
})();
