/* ============================================================
   SITE SETTINGS — fill these in
   formEndpoint: URL of a form service (e.g. Formspree) that receives
   contact-form and newsletter submissions. Leave empty until you have one.
   ============================================================ */
const SITE = {
  formEndpoint: "",
};

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;
  document.documentElement.classList.add("js");

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  const header = $(".site-header");
  const progress = $(".read-progress");
  const toTop = $(".to-top");
  let lastY = scrollY;
  let ticking = false;

  function onScroll() {
    const y = scrollY;
    header.classList.toggle("is-solid", y > 24);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (goingDown && y > 320 && !header.classList.contains("menu-open")) document.body.classList.add("header-hidden");
    if (goingUp || y < 320) document.body.classList.remove("header-hidden");
    lastY = y;
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    }
    if (toTop) toTop.classList.toggle("show", y > 900);
    updateTimelines();
    ticking = false;
  }
  addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  toTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Mega menu & dropdowns ---------- */
  const menuItems = $$(".nav-item.has-menu");
  let closeTimer;
  function setOpen(item, open) {
    item.classList.toggle("open", open);
    $(".nav-link", item).setAttribute("aria-expanded", String(open));
    header.classList.toggle("menu-open", menuItems.some((i) => i.classList.contains("open")));
  }
  const closeAll = (except) => menuItems.forEach((i) => i !== except && setOpen(i, false));
  menuItems.forEach((item) => {
    const trigger = $(".nav-link", item);
    trigger.addEventListener("click", () => {
      const open = !item.classList.contains("open");
      closeAll(item);
      setOpen(item, open);
    });
    item.addEventListener("mouseenter", () => {
      if (!canHover) return;
      clearTimeout(closeTimer);
      closeAll(item);
      setOpen(item, true);
    });
    item.addEventListener("mouseleave", () => {
      if (!canHover) return;
      closeTimer = setTimeout(() => setOpen(item, false), 160);
    });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-item")) closeAll(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = menuItems.find((i) => i.classList.contains("open"));
    if (open) { setOpen(open, false); $(".nav-link", open).focus(); }
    if (document.body.classList.contains("drawer-open")) toggleDrawer(false);
  });

  /* ---------- Mobile drawer ---------- */
  const drawer = $(".drawer");
  const toggle = $(".menu-toggle");
  function toggleDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.inert = !open;
    drawer.setAttribute("aria-hidden", String(!open));
  }
  if (drawer && toggle) {
    drawer.inert = true;
    toggle.addEventListener("click", () => toggleDrawer(!document.body.classList.contains("drawer-open")));
    $$("a", drawer).forEach((a) => a.addEventListener("click", () => toggleDrawer(false)));
    addEventListener("resize", () => { if (innerWidth > 1140) toggleDrawer(false); });
  }

  /* ---------- Reveal on scroll (with stagger groups) ---------- */
  $$("[data-stagger]").forEach((group) => {
    [...group.children].forEach((child, i) => {
      child.setAttribute("data-reveal", "");
      child.style.setProperty("--d", `${Math.min(i, 8) * 90}ms`);
    });
  });
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("in");
        io.unobserve(el);
        setTimeout(() => {
          el.classList.remove("pre", "in");
          el.removeAttribute("data-reveal");
          el.style.removeProperty("--d");
        }, 1800);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => {
      // Content already on screen at load stays visible; only content below the fold animates in.
      if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
      el.classList.add("pre");
      io.observe(el);
    });
  }

  /* ---------- Number counters: <strong data-count="250" data-suffix="+"> ---------- */
  const counters = $$("[data-count]").filter((el) => !isNaN(parseFloat(el.dataset.count)));
  function runCounter(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split(".")[1] || "").length;
    const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = pre + target.toFixed(decimals) + suf; return; }
    const start = performance.now(), dur = 1600;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = pre + (target * (1 - Math.pow(1 - p, 4))).toFixed(decimals) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
    }), { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Rotating hero word ---------- */
  $$("[data-rotate]").forEach((el) => {
    const words = el.dataset.rotate.split("|");
    if (reduceMotion || words.length < 2) return;
    let i = 0;
    setInterval(() => {
      el.classList.add("out");
      setTimeout(() => {
        i = (i + 1) % words.length;
        el.textContent = words[i];
        el.classList.remove("out");
        el.classList.add("enter");
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("enter")));
      }, 350);
    }, 3000);
  });

  /* ---------- Hero canvas: flowing data lines ---------- */
  const canvas = $(".hero-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, raf = 0, visible = true;
    const lines = Array.from({ length: 16 }, (_, i) => ({
      amp: 16 + i * 4.5,
      freq: 0.0018 + i * 0.00011,
      speed: 0.00022 + i * 0.000018,
      phase: i * 0.55,
      base: 0.42 + i * 0.028,
    }));
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function yAt(l, x, t) {
      return h * l.base + Math.sin(x * l.freq + t * l.speed + l.phase) * l.amp + Math.sin(x * l.freq * 2.4 - t * l.speed * 1.3) * l.amp * 0.3;
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      lines.forEach((l, i) => {
        ctx.beginPath();
        for (let x = 0; x <= w + 10; x += 10) {
          const y = yAt(l, x, t);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        const strong = i === 11;
        ctx.strokeStyle = strong ? "rgba(20,193,143,.75)" : `rgba(${i % 3 === 0 ? "120,130,230" : "20,193,143"},${0.05 + (i / lines.length) * 0.16})`;
        ctx.lineWidth = strong ? 2 : 1;
        ctx.stroke();
      });
      // travelling data points on the highlighted line
      const l = lines[11];
      for (let k = 0; k < 3; k++) {
        const x = ((t * 0.05 + k * w / 3) % (w + 40)) - 20;
        const y = yAt(l, x, t);
        ctx.beginPath();
        ctx.fillStyle = "rgba(20,193,143,.25)";
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = "#14c18f";
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion && visible) raf = requestAnimationFrame(draw);
    }
    size();
    addEventListener("resize", () => { size(); if (reduceMotion) draw(0); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) raf = requestAnimationFrame(draw);
      }).observe(canvas);
    }
    raf = requestAnimationFrame(draw);
  }

  /* ---------- Process timeline fill ---------- */
  const timelines = $$(".steps");
  function updateTimelines() {
    timelines.forEach((tl) => {
      const r = tl.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.width > 0 ? innerHeight * 0.45 : 1)));
      tl.style.setProperty("--p", p.toFixed(3));
      const items = $$("li", tl);
      items.forEach((li, i) => li.classList.toggle("on", p >= i / items.length + 0.02 || (reduceMotion && r.top < innerHeight)));
    });
  }

  /* ---------- Cursor glow on service cards ---------- */
  if (canHover && !reduceMotion) {
    $$(".svc-card").forEach((card) => card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
  }

  /* ---------- "I want to…" selector ---------- */
  const intent = $("#intent");
  const intentGo = $("#intent-go");
  if (intent && intentGo) {
    const sync = () => (intentGo.href = intent.value);
    intent.addEventListener("change", sync);
    sync();
  }

  /* ---------- Tabs (industries) ---------- */
  $$("[role=tablist]").forEach((list) => {
    const tabs = $$("[role=tab]", list);
    function select(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
      history.replaceState(null, "", `#${tab.dataset.slug}`);
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (dir) { e.preventDefault(); select(tabs[(i + dir + tabs.length) % tabs.length], true); }
      });
    });
    const fromHash = tabs.find((t) => `#${t.dataset.slug}` === location.hash);
    if (fromHash) select(fromHash);
  });

  /* ---------- Filters (insights) ---------- */
  $$("[data-filter-group]").forEach((bar) => {
    const target = document.getElementById(bar.dataset.filterGroup);
    const chips = $$(".chip", bar);
    chips.forEach((chip) => chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      const f = chip.dataset.filter;
      [...target.children].forEach((item) => {
        const show = f === "all" || item.dataset.cat === f;
        item.classList.toggle("is-filtered-out", !show);
        item.classList.remove("pop");
        if (show) { void item.offsetWidth; item.classList.add("pop"); }
      });
    }));
  });

  /* ---------- Service sub-navigation highlight ---------- */
  const subLinks = $$(".subnav a");
  if (subLinks.length && "IntersectionObserver" in window) {
    const map = new Map(subLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const sio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      subLinks.forEach((a) => a.classList.remove("active"));
      map.get(e.target.id)?.classList.add("active");
    }), { rootMargin: "-40% 0px -55% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) sio.observe(s); });
  }

  /* ---------- Forms ---------- */
  async function send(data) {
    if (!SITE.formEndpoint) return "not-connected";
    try {
      const res = await fetch(SITE.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: data });
      return res.ok ? "ok" : "error";
    } catch { return "error"; }
  }

  const contact = $("#contact-form");
  if (contact) {
    const svc = new URLSearchParams(location.search).get("service");
    const select = $("#f-service");
    if (svc && select && [...select.options].some((o) => o.value === svc)) select.value = svc;
    const status = $(".form-status", contact);
    $$("input, select, textarea", contact).forEach((f) => f.addEventListener("input", () => f.closest(".field")?.classList.remove("invalid")));

    contact.addEventListener("submit", async (e) => {
      e.preventDefault();
      let firstBad = null;
      $$("[required]", contact).forEach((f) => {
        const ok = f.type === "checkbox" ? f.checked : f.value.trim() !== "" && f.checkValidity();
        f.closest(".field")?.classList.toggle("invalid", !ok);
        if (!ok && !firstBad) firstBad = f;
      });
      if (firstBad) {
        status.className = "form-status bad";
        status.textContent = "Please check the highlighted fields.";
        firstBad.focus();
        return;
      }
      const btn = $("button[type=submit]", contact);
      btn.disabled = true;
      const result = await send(new FormData(contact));
      btn.disabled = false;
      if (result === "ok") {
        status.className = "form-status ok";
        status.textContent = "Thank you. Your message has been sent and we'll be in touch within one business day.";
        contact.reset();
      } else if (result === "not-connected") {
        status.className = "form-status bad";
        status.textContent = "This form isn't connected yet. Please contact us using the details on this page.";
      } else {
        status.className = "form-status bad";
        status.textContent = "Your message couldn't be sent. Please try again or contact us directly.";
      }
    });
  }

  $$(".newsletter").forEach((form) => form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("input", form), out = $(".nl-status", form);
    if (!input.value.trim() || !input.checkValidity()) { out.textContent = "Please enter a valid email address."; input.focus(); return; }
    const r = await send(new FormData(form));
    out.textContent = r === "ok" ? "Thanks for subscribing." : r === "not-connected" ? "Newsletter sign-up isn't connected yet." : "Something went wrong. Please try again.";
    if (r === "ok") form.reset();
  }));


  /* ---------- Promo video ---------- */
  const promo = $("#promo");
  if (promo) {
    const frame = promo.closest(".video-frame");
    const playBtn = $(".video-play", frame);
    let withSound = false;
    // A muted preview plays while the video is on screen (skipped for reduced motion).
    if ("IntersectionObserver" in window && !reduceMotion) {
      new IntersectionObserver(([e]) => {
        if (withSound) { if (!e.isIntersecting) promo.pause(); return; }
        if (e.isIntersecting) promo.play().catch(() => {}); else promo.pause();
      }, { threshold: 0.4 }).observe(promo);
    }
    function playWithSound(at = 0) {
      withSound = true;
      promo.muted = false;
      promo.loop = false;
      promo.controls = true;
      promo.currentTime = at;
      promo.play().catch(() => {});
      frame.classList.add("is-playing");
    }
    playBtn.addEventListener("click", () => playWithSound(0));
    $$("[data-seek]").forEach((b) => b.addEventListener("click", () => {
      playWithSound(parseFloat(b.dataset.seek));
      frame.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }));
    promo.addEventListener("ended", () => {
      promo.controls = false;
      frame.classList.remove("is-playing");
      withSound = false;
      promo.muted = true;
      promo.loop = true;
    });
  }


  /* ---------- Animated illustrations: play only while on screen ---------- */
  const illoHosts = $$(".thumb, .hero-visual");
  if (illoHosts.length && "IntersectionObserver" in window && !reduceMotion) {
    const iio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("play", e.isIntersecting)), { threshold: 0.15 });
    illoHosts.forEach((el) => iio.observe(el));
  }


  /* ---------- Interactive pickers (software, month-end days, roadmap) ---------- */
  $$("[data-picker]").forEach((box) => {
    const btns = $$("[data-pick]", box), panels = $$("[data-panel]", box), line = $(".road-line", box);
    let timer = null, idx = 0;
    function show(i, user) {
      idx = i;
      btns.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
      panels.forEach((p) => (p.hidden = p.dataset.panel !== btns[i].dataset.pick));
      if (line) line.style.setProperty("--rp", btns.length > 1 ? i / (btns.length - 1) : 0);
      if (user && timer) { clearInterval(timer); timer = null; }
    }
    btns.forEach((b, k) => b.addEventListener("click", () => show(k, true)));
    if (box.dataset.autoplay && !reduceMotion && "IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !timer && !box.dataset.stopped) timer = setInterval(() => { if (!box.matches(":hover")) show((idx + 1) % btns.length); }, +box.dataset.autoplay);
        if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
      }, { threshold: 0.3 }).observe(box);
      box.addEventListener("click", () => (box.dataset.stopped = "1"));
    }
    show(0);
  });

  /* ---------- ERP fit check ---------- */
  const fit = $("#erp-check");
  if (fit) {
    const boxes = $$("input", fit), bar = $(".fit-bar i", fit), msg = $(".fit-msg", fit), n = $(".fit-n", fit);
    const update = () => {
      const c = boxes.filter((b) => b.checked).length;
      bar.style.transform = `scaleX(${c / boxes.length})`;
      n.textContent = `${c} of ${boxes.length}`;
      msg.textContent = c === 0 ? "Tick any that apply to see your result."
        : c <= 2 ? "Your current tools may still work. We can help you get more from them."
        : c <= 4 ? "You're feeling growing pains. An ERP review could save your team a lot of time."
        : "It's very likely time for an ERP. Let's find the right fit for your business.";
    };
    boxes.forEach((b) => b.addEventListener("change", update));
    update();
  }

  onScroll();
})();

/* ---------- FI Consultancy chat assistant (rule-based, no data leaves the page) ---------- */
(() => {
  if (document.getElementById("fi-chat")) return;
  const base = /\/(services|insights)\//.test(location.pathname) ? "../" : "";
  const L = (href, text) => `<a href="${base}${href}">${text}</a>`;
  const CONTACT = L("contact.html", "Book a free consultation →");
  const S = {
    audit: { n: "Audit & Assurance", u: "services/audit-assurance.html",
      a: "We carry out <b>statutory audits under ISA</b> and issue an independent <b>audit opinion</b> on your financial statements. We also help with IFRS, US GAAP or local GAAP reporting, internal controls and audit readiness." },
    tax: { n: "Tax Planning & Advisory", u: "services/tax.html",
      a: "We help you <b>stay compliant and legally reduce your tax</b>: corporate tax, sales tax and VAT, withholding tax, cross-border tax and support with tax notices." },
    cfo: { n: "FP&A & Fractional CFO", u: "services/cfo-advisory.html",
      a: "Get senior finance leadership without a full-time hire: <b>budgets, cash flow forecasts, KPI dashboards and board reporting</b>." },
    deals: { n: "Business Advisory", u: "services/deals-advisory.html",
      a: "We support growth decisions with <b>business valuations, business plans, financial models, due diligence and transaction advisory</b>." },
    books: { n: "Bookkeeping & Accounting", u: "services/bookkeeping.html",
      a: "Accurate, up-to-date books every month: <b>bookkeeping, bank reconciliations, payroll and a smooth month-end close</b>, on QuickBooks Online, Xero, Zoho Books and more." },
    erp: { n: "ERP & Accounting Systems", u: "services/erp-implementation.html",
      a: "We help you <b>choose, set up and move to the right system</b>: SAP / Oracle, Oracle NetSuite, Microsoft Dynamics 365, or cloud accounting such as Zoho Books, Xero and QuickBooks Online." }
  };
  const svcReply = k => `${S[k].a}<br>${L(S[k].u, "Learn more about " + S[k].n.replace("&", "&amp;") + " →")}`;
  const MAIN = ["Our services", "Pricing", "Startups", "Book a consultation"];
  const SVC_CHIPS = ["Audit", "Tax", "Bookkeeping", "CFO support", "Business advisory", "ERP systems"];
  const INTENTS = [
    { k: /price|pricing|cost|fee|charge|how much|rate|quote|budget.?friendly|afford/, r: () => [`Our fees are <b>flexible and client-friendly</b>, set to fit your budget. They depend on the size of your business and the services you need. Book a free consultation and we'll send a clear proposal.<br>${CONTACT}`, ["Our services", "Startups"]] },
    { k: /\b(hi|hello|hey|salam|assalam|good (morning|afternoon|evening))\b/, r: () => ["Hello! 👋 How can I help you today?", MAIN] },
    { k: /\b(thank|thanks|great|perfect|ok(ay)?)\b/, r: () => ["You're welcome! Anything else I can help with?", MAIN] },
    { k: /(all|our|your|which|what).*(service|offer|do you do)|^services?$|our services/, r: () => ["We offer six services. Which one would you like to know about?", SVC_CHIPS] },
    { k: /audit|assurance|isa\b|opinion|statutory|ifrs|gaap|financial statement/, r: () => [svcReply("audit"), ["Pricing", "Book a consultation", "Our services"]] },
    { k: /tax|vat|withholding|fbr|notice|return/, r: () => [svcReply("tax"), ["Pricing", "Book a consultation", "Our services"]] },
    { k: /bookkeep|book keeping|accounting|reconcil|payroll|month.?end|catch.?up|behind/, r: () => [svcReply("books"), ["Which software?", "Pricing", "Book a consultation"]] },
    { k: /cfo|fp&?a|forecast|budget|cash ?flow|kpi|dashboard|board report|runway/, r: () => [svcReply("cfo"), ["Pricing", "Book a consultation", "Our services"]] },
    { k: /valuat|business plan|due diligence|transaction|m&a|merger|acqui|fundrais|investor|business advisory|feasib/, r: () => [svcReply("deals"), ["Startups", "Book a consultation", "Our services"]] },
    { k: /erp|sap|oracle|netsuite|dynamics|system|implement|spreadsheet|migrat/, r: () => [svcReply("erp"), ["Which software?", "Book a consultation", "Our services"]] },
    { k: /software|quickbooks|xero|zoho|which software/, r: () => ["We work with most leading software, including <b>QuickBooks Online, Xero, Zoho Books, Microsoft Dynamics 365, SAP, Oracle and Oracle NetSuite</b>. Not sure what fits? We'll recommend the right one for your size and budget.", ["Bookkeeping", "ERP systems", "Book a consultation"]] },
    { k: /startup|start.?up|new business|founder|small business|sme|growing/, r: () => [`We help startups and growing businesses at every stage: company setup, bookkeeping and tax from day one, cash runway, and investor-ready numbers for fundraising.<br>${L("startups.html", "See how we help startups →")}`, ["Pricing", "Book a consultation"]] },
    { k: /industr|sector|manufactur|retail|e-?commerce|import|export|real estate|construction|health|pharma|ngo|non.?profit|hospitality|restaurant|hotel|tech|saas|professional/, r: () => [`We work across nine industries, including startups, manufacturing, technology & SaaS, retail & e-commerce, real estate, healthcare, non-profits, hospitality and professional services.<br>${L("industries.html", "Explore industries →")}`, ["Our services", "Book a consultation"]] },
    { k: /where|location|country|countries|international|abroad|global|worldwide|remote|online|overseas/, r: () => ["We serve clients <b>across the globe</b>, in person or remotely through secure video meetings and document sharing.", ["Our services", "Book a consultation"]] },
    { k: /contact|consult|book|call|meet|appointment|talk|speak|email|phone|reach|get started|start/, r: () => [`Happy to help! Share a few details on our contact page and an adviser will get back to you as soon as possible.<br>${CONTACT}`, ["Our services", "Pricing"]] },
    { k: /job|career|vacanc|hiring|intern|cv|resume|work (for|with) you/, r: () => [`We don't have open positions right now, but you're welcome to send us your CV for future opportunities.<br>${L("careers.html", "Visit our careers page →")}`, MAIN] },
    { k: /linkedin|social/, r: () => ['Follow us on <a href="https://www.linkedin.com/company/110663475/" target="_blank" rel="noopener">LinkedIn →</a>', MAIN] },
  ];
  const CHIP_MAP = { "Audit": "audit", "Tax": "tax", "Bookkeeping": "bookkeeping", "CFO support": "cfo", "Business advisory": "business advisory", "ERP systems": "erp" };
  function answer(q) {
    const t = (CHIP_MAP[q] || q).toLowerCase().trim();
    for (const i of INTENTS) if (i.k.test(t)) return i.r();
    return [`Good question! An adviser can answer that for you personally.<br>${CONTACT}`, ["Our services", "Pricing", "Startups"]];
  }

  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const wrap = document.createElement("div");
  wrap.id = "fi-chat";
  wrap.innerHTML = `
    <div class="fc-teaser" hidden><button class="fc-teaser-x" type="button" aria-label="Dismiss">×</button><p>Hi 👋 Need help with audit, tax, bookkeeping or CFO support?</p></div>
    <button class="fc-launch" type="button" aria-expanded="false" aria-controls="fc-panel" aria-label="Chat with FI Consultancy">
      <span class="fc-i-open">${ic('<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9.5h8M8 12.5h5"/>')}</span><span class="fc-i-close">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</span>
    </button>
    <section class="fc-panel" id="fc-panel" role="dialog" aria-label="FI Consultancy assistant" hidden>
      <header class="fc-head"><span class="fc-av">FI</span><div><strong>FI Consultancy</strong><small><i></i>Typically replies instantly</small></div>
        <button class="fc-x" type="button" aria-label="Close chat">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header>
      <div class="fc-log" aria-live="polite"></div>
      <div class="fc-chips"></div>
      <form class="fc-form"><input type="text" placeholder="Type your question…" aria-label="Your question" maxlength="300" autocomplete="off"><button type="submit" aria-label="Send">${ic('<path d="M4 12l16-8-6 16-2-6z"/>')}</button></form>
      <p class="fc-note">Automated assistant · for advice, ${L("contact.html", "contact an adviser")}</p>
    </section>`;
  document.body.appendChild(wrap);
  const $c = s => wrap.querySelector(s);
  const panel = $c(".fc-panel"), log = $c(".fc-log"), chips = $c(".fc-chips"), input = $c(".fc-form input"), launch = $c(".fc-launch"), teaser = $c(".fc-teaser");
  let started = false;
  const add = (html, who) => {
    const m = document.createElement("div"); m.className = "fc-msg " + who;
    if (who === "me") m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  };
  const setChips = list => { chips.innerHTML = ""; list.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", () => ask(t)); chips.appendChild(b); }); };
  function bot([html, next]) {
    const typing = add('<span class="fc-dots"><i></i><i></i><i></i></span>', "bot typing");
    chips.innerHTML = "";
    setTimeout(() => { typing.remove(); add(html, "bot"); setChips(next || MAIN); }, 550);
  }
  function ask(q) { q = String(q).trim(); if (!q) return; add(q, "me"); bot(answer(q)); }
  function open(state) {
    const on = state ?? panel.hidden;
    panel.hidden = !on; wrap.classList.toggle("open", on); launch.setAttribute("aria-expanded", String(on)); teaser.hidden = true;
    if (on && !started) { started = true; bot(["Hello! 👋 I'm the FI Consultancy assistant. I can tell you about our services, pricing and how to get started. What would you like to know?", MAIN]); }
    if (on) setTimeout(() => input.focus(), 50);
  }
  launch.addEventListener("click", () => open());
  $c(".fc-x").addEventListener("click", () => { open(false); launch.focus(); });
  teaser.querySelector("p").addEventListener("click", () => open(true));
  $c(".fc-teaser-x").addEventListener("click", () => { teaser.hidden = true; try { sessionStorage.setItem("fc-teased", "1"); } catch (e) {} });
  $c(".fc-form").addEventListener("submit", e => { e.preventDefault(); ask(input.value); input.value = ""; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { open(false); launch.focus(); } });
  let teased = false; try { teased = sessionStorage.getItem("fc-teased") === "1"; } catch (e) {}
  if (!teased) setTimeout(() => { if (panel.hidden) { teaser.hidden = false; try { sessionStorage.setItem("fc-teased", "1"); } catch (e) {} } }, 7000);
})();
