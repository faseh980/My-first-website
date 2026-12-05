/* ============================================================
   SITE SETTINGS — fill these in
   formEndpoint: form-to-email service (FormSubmit) that emails every
   contact-form and newsletter submission to the address below.
   ============================================================ */
const SITE = {
  formEndpoint: "https://formsubmit.co/ajax/info@ficonsultancys.com",
  // EmailJS sends both emails from info@ficonsultancys.com through GoDaddy's mail server.
  // When all four values are filled in, the contact form uses EmailJS instead of FormSubmit.
  emailjs: {
    publicKey: "CvuPd6tw5UhkSSNCU",
    serviceId: "service_nu4nzjp",
    ownerTemplate: "template_41e5azc",   // "New consultation request" (to info@ficonsultancys.com)
    clientTemplate: "template_umc2css",  // "Client confirmation" (to the client)
  },
};

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;
  document.documentElement.classList.add("js");

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Header: always visible, solid on scroll ---------- */
  const header = $(".site-header");
  const progress = $(".read-progress");
  const toTop = $(".to-top");
  let lastY = scrollY;
  let ticking = false;

  function onScroll() {
    const y = scrollY;
    header.classList.toggle("is-solid", y > 24);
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
  async function send(data, extra = {}) {
    if (!SITE.formEndpoint) return "not-connected";
    if (data.get("_honey")) return "ok"; // spam bot filled the hidden field
    data.set("_template", "table");
    data.set("_captcha", "false");
    Object.entries(extra).forEach(([k, v]) => data.set(k, v));
    try {
      const res = await fetch(SITE.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: data });
      if (!res.ok) return "error";
      const j = await res.json().catch(() => ({}));
      if (String(j.success) === "false") { console.warn("Form service:", j.message || j); return "error"; }
      return "ok";
    } catch (err) { console.warn("Form service unreachable:", err); return "error"; }
  }

  function thankYou(name, email) {
    let m = $("#form-thanks");
    if (!m) {
      m = document.createElement("div");
      m.id = "form-thanks";
      m.className = "thanks-modal";
      m.innerHTML = `<div class="thanks-box" role="dialog" aria-modal="true" aria-labelledby="thanks-h" tabindex="-1">
        <span class="thanks-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <h2 id="thanks-h"></h2><p class="thanks-p"></p>
        <div class="thanks-act"><button type="button" class="btn btn-ink thanks-close">Close</button><a class="btn btn-ghost" href="index.html">Back to home</a></div></div>`;
      document.body.appendChild(m);
      const close = () => { m.classList.remove("open"); document.body.style.overflow = ""; };
      m.addEventListener("click", (e) => { if (e.target === m) close(); });
      $(".thanks-close", m).addEventListener("click", close);
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("open")) close(); });
    }
    const first = (name || "").split(" ")[0];
    $("#thanks-h", m).textContent = first ? `Thank you, ${first}!` : "Thank you!";
    $(".thanks-p", m).textContent = "Your consultation request has been submitted successfully. We are reviewing your request and will get back to you in due course.";
    m.classList.add("open"); document.body.style.overflow = "hidden";
    setTimeout(() => $(".thanks-box", m).focus(), 50);
  }

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  async function sendEmailJS(fd, who) {
    const E = SITE.emailjs;
    const g = (k) => (fd.get(k) || "").toString().trim();
    const rows = [["Name", g("name")], ["Email", g("email")], ["Phone", g("phone")], ["Company", g("company")], ["Country", g("country")],
      ["Service", g("service")], ["Preferred date", g("Preferred date")], ["Preferred time", g("Preferred time")], ["Time zone", g("Time zone")],
      ["Message", g("message")], ["Consent to contact", g("consent")]];
    const first = (who || "").split(" ")[0] || "there";
    const params = {
      name: g("name"), email: g("email"), reply_to: g("email"), phone: g("phone"), company: g("company"), country: g("country"),
      service: g("service"), preferred_date: g("Preferred date"), preferred_time: g("Preferred time"), time_zone: g("Time zone"), message: g("message"),
      details: rows.map(([k, v]) => `${k}: ${v || "-"}`).join("\n"),
      details_html: `<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows.map(([k, v]) => `<tr><td style="border:1px solid #e1e6ed;background:#f3f6f9;font-weight:bold;white-space:nowrap">${esc(k)}</td><td style="border:1px solid #e1e6ed">${esc(v || "-").replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`,
      message_html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2b3d"><p>Dear ${esc(first)},</p><p>Thank you for contacting FI Consultancy. We have received your consultation request and our team is now reviewing it.</p><p>One of our advisers will get back to you as soon as possible to discuss your needs and share a plan for the next steps.</p><p>If you have any further details to add in the meantime, simply reply to this email.</p><p>Kind regards,<br><strong>The FI Consultancy Team</strong><br><a href="mailto:info@ficonsultancys.com">info@ficonsultancys.com</a> | <a href="https://www.ficonsultancys.com">www.ficonsultancys.com</a></p></div>`,
    };
    const post = (template_id) => fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service_id: E.serviceId, template_id, user_id: E.publicKey, template_params: params }),
    }).then(async (r) => { if (!r.ok) throw new Error(await r.text()); });
    try {
      await post(E.ownerTemplate);                       // you must receive the request
      await post(E.clientTemplate).catch((e) => console.warn("Confirmation email failed:", e.message));
      return "ok";
    } catch (err) { console.warn("EmailJS:", err.message || err); return "error"; }
  }
  const useEmailJS = () => { const E = SITE.emailjs || {}; return !!(E.publicKey && E.serviceId && E.ownerTemplate && E.clientTemplate); };

  // ---------- Contact form validation ----------
  // National number lengths (digits after the country code, without a leading 0)
  const PH_LEN = { PK:[10,10], IN:[10,10], US:[10,10], CA:[10,10], GB:[10,10], AE:[8,9], SA:[9,9], QA:[8,8], KW:[8,8], BH:[8,8], OM:[8,8],
    DE:[7,12], FR:[9,9], IT:[6,11], ES:[9,9], NL:[9,9], BE:[8,9], CH:[9,9], AT:[7,12], SE:[7,9], NO:[8,8], DK:[8,8], FI:[6,11], IE:[7,9],
    PT:[9,9], PL:[9,9], CZ:[9,9], GR:[10,10], TR:[10,10], RU:[10,10], KZ:[10,10], CN:[9,11], JP:[9,10], KR:[8,10], HK:[8,8], SG:[8,8],
    MY:[8,10], ID:[8,12], PH:[8,10], TH:[8,9], VN:[9,10], BD:[10,10], LK:[9,9], NP:[8,10], AF:[9,9], IR:[10,10], IQ:[10,10], JO:[8,9],
    LB:[7,8], EG:[9,10], MA:[9,9], DZ:[8,9], TN:[8,8], NG:[8,10], KE:[9,9], ZA:[9,9], GH:[9,9], ET:[9,9], TZ:[9,9], UG:[9,9], AU:[9,9],
    NZ:[8,10], BR:[10,11], MX:[10,10], AR:[10,10], CL:[9,9], CO:[10,10], PE:[8,9], VE:[10,10], IL:[8,9], CY:[8,8], MT:[8,8], LU:[6,11],
    IS:[7,7], EE:[7,8], LV:[8,8], LT:[8,8], UA:[9,9], RO:[9,9], BG:[8,9], HU:[8,9], HR:[8,9], RS:[8,9], SI:[8,8], SK:[9,9], MV:[7,7],
    MU:[7,8], AZ:[9,9], GE:[9,9], AM:[8,8], UZ:[9,9], YE:[9,9], SY:[9,9], LY:[9,9], SD:[9,9], CM:[9,9], SN:[9,9], CI:[10,10], ZW:[9,9],
    ZM:[9,9], RW:[9,9], TW:[8,9], MO:[8,8], KH:[8,9], MM:[7,10], BN:[7,7], PS:[9,9] };
  const checkEmail = (v) => {
    v = v.trim();
    if (!v) return "Please enter your email address.";
    if (!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/.test(v) || /\.\.|^\.|\.@|@-|-\./.test(v)) return "Please enter a valid email address, e.g. name@company.com.";
    return "";
  };
  const checkName = (v) => {
    v = v.trim();
    if (!/^[\p{L}][\p{L}\p{M} .'\-]{1,69}$/u.test(v) || (v.match(/\p{L}/gu) || []).length < 2) return "Please enter your full name (letters only).";
    return "";
  };
  const checkMessage = (v) => {
    v = v.trim();
    if (v.length < 10) return "Please tell us a little more about what you need (at least 10 characters).";
    if (/<[a-z\/][^>]*>/i.test(v) || (v.match(/https?:\/\/|www\./gi) || []).length > 1) return "Please remove links or code from your message.";
    if (/(.)\1{9,}/.test(v)) return "Please enter a real message.";
    return "";
  };
  const checkPhone = (num, dialOpt) => {
    num = (num || "").trim();
    if (!num) return "";
    if (/[^\d\s()\-.+]/.test(num)) return "Phone number can contain digits only.";
    if (!dialOpt || !dialOpt.value) return "Please select your country code.";
    let d = num.replace(/\D/g, "");
    const cc = dialOpt.value.replace(/\D/g, "");
    if (num.startsWith("+") || num.startsWith("00")) { d = d.replace(/^00/, ""); if (d.startsWith(cc)) d = d.slice(cc.length); }
    const iso = dialOpt.dataset.iso || "";
    if (iso !== "IT") d = d.replace(/^0+/, "");
    const [mn, mx] = PH_LEN[iso] || [6, 12];
    const country = dialOpt.dataset.country || "this country";
    const want = mn === mx ? `${mn} digits` : `${mn}–${mx} digits`;
    if (d.length < mn) return `This number is too short for ${country} (${want} after ${dialOpt.value}).`;
    if (d.length > mx) return `This number is too long for ${country} (${want} after ${dialOpt.value}).`;
    if (/^(\d)\1+$/.test(d)) return "Please enter a real phone number.";
    return "";
  };
  const setErr = (f, msg) => {
    const fld = f && f.closest(".field");
    if (!fld) return;
    const p = $(".err", fld);
    if (p) { if (!p.dataset.def) p.dataset.def = p.textContent; p.textContent = msg || p.dataset.def; }
    fld.classList.toggle("invalid", !!msg);
  };

  // Searchable dropdown built on top of a normal <select> (the select still holds the value).
  function searchable(sel, { placeholder, show, extra }) {
    const wrap = document.createElement("div");
    wrap.className = "ss";
    const inp = document.createElement("input");
    inp.type = "text"; inp.className = "ss-input"; inp.placeholder = placeholder; inp.autocomplete = "off";
    inp.setAttribute("role", "combobox"); inp.setAttribute("aria-expanded", "false");
    inp.setAttribute("aria-label", sel.getAttribute("aria-label") || placeholder);
    if (sel.id) { inp.id = sel.id + "-search"; const lab = document.querySelector(`label[for="${sel.id}"]`); if (lab) lab.htmlFor = inp.id; }
    const list = document.createElement("ul");
    list.className = "ss-list"; list.setAttribute("role", "listbox");
    sel.parentNode.insertBefore(wrap, sel);
    wrap.append(inp, list, sel);
    sel.classList.add("ss-native"); sel.tabIndex = -1;
    sel.addEventListener("focus", () => inp.focus());
    const opts = [...sel.options].filter((o) => o.value);
    let shown = [], idx = -1;
    const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const sync = () => { const o = sel.options[sel.selectedIndex]; inp.value = o && o.value ? show(o) : ""; };
    const render = (q) => {
      q = norm(q.trim());
      const qd = q.replace(/[^\d]/g, "");
      const score = (o) => {
        const name = norm(o.dataset.country || o.textContent);
        if (!q) return 1;
        if (name.startsWith(q)) return 3;
        if (name.split(/[\s(-]+/).some((w) => w.startsWith(q))) return 2;
        if (extra && qd && extra(o).replace(/\D/g, "").startsWith(qd)) return 2;
        return name.includes(q) ? 1 : 0;
      };
      shown = opts.map((o) => [o, score(o)]).filter(([, sc]) => sc).sort((a, b) => b[1] - a[1]).map(([o]) => o);
      list.innerHTML = shown.length ? shown.map((o, i) => `<li role="option" data-i="${i}"${o.selected ? ' aria-selected="true"' : ""}>${esc(o.textContent)}</li>`).join("") : '<li class="ss-none">No matches</li>';
      idx = shown.length ? 0 : -1; mark();
    };
    const mark = () => { [...list.children].forEach((li, i) => li.classList.toggle("on", i === idx)); const on = list.children[idx]; if (on) on.scrollIntoView({ block: "nearest" }); };
    const open = () => { wrap.classList.add("open"); inp.setAttribute("aria-expanded", "true"); render(""); inp.select(); };
    const close = () => { wrap.classList.remove("open"); inp.setAttribute("aria-expanded", "false"); sync(); };
    const pick = (o) => { if (!o) return; sel.value = o.value; [...sel.options].forEach((x) => (x.selected = x === o)); sel.dispatchEvent(new Event("change", { bubbles: true })); sel.closest(".field")?.classList.remove("invalid"); close(); };
    inp.addEventListener("focus", open);
    inp.addEventListener("click", () => { if (!wrap.classList.contains("open")) open(); });
    inp.addEventListener("input", () => { wrap.classList.add("open"); render(inp.value); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (!wrap.classList.contains("open")) open(); idx = Math.min(idx + 1, shown.length - 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); idx = Math.max(idx - 1, 0); mark(); }
      else if (e.key === "Enter") { if (wrap.classList.contains("open")) { e.preventDefault(); pick(shown[idx]); } }
      else if (e.key === "Escape") { close(); }
    });
    list.addEventListener("mousedown", (e) => { e.preventDefault(); const li = e.target.closest("li[data-i]"); if (li) pick(shown[+li.dataset.i]); });
    inp.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== inp) close(); }, 120));
    sel.form?.addEventListener("reset", () => setTimeout(sync, 0));
    sel._sync = sync;
    sync();
  }

  const contact = $("#contact-form");
  if (contact) {
    const svc = new URLSearchParams(location.search).get("service");
    const select = $("#f-service");
    if (svc && select && [...select.options].some((o) => o.value === svc)) select.value = svc;
    const status = $(".form-status", contact);
    const started = Date.now();
    const cSel = $("#f-country"), dSel = $("#f-dial");
    let dialAuto = true;
    if (dSel) dSel.addEventListener("change", () => (dialAuto = false));
    if (cSel && dSel) cSel.addEventListener("change", () => {
      const o = cSel.options[cSel.selectedIndex];
      if (!o || !o.dataset.dial || (!dialAuto && dSel.value)) return;
      const m = [...dSel.options].find((x) => x.dataset.country === o.value);
      if (m) { dSel.value = m.value; [...dSel.options].forEach((x) => (x.selected = x === m)); dSel._sync?.(); }
    });
    if (cSel) searchable(cSel, { placeholder: "Search your country", show: (o) => o.textContent });
    if (dSel) searchable(dSel, { placeholder: "Code", show: (o) => `${o.value} ${o.dataset.iso}`, extra: (o) => o.value });
    let ans = 0;
    const newQ = () => {
      const a = 2 + Math.floor(Math.random() * 8), b = 1 + Math.floor(Math.random() * 9);
      ans = a + b;
      const q = $("#f-check-q"); if (q) q.textContent = `What is ${a} + ${b}?`;
      const f = $("#f-check"); if (f) f.value = "";
    };
    newQ();
    const dt = $("#f-date"), tz = $("#f-tz");
    if (dt) { const d = new Date(); d.setDate(d.getDate() + 1); dt.min = d.toISOString().slice(0, 10); }
    if (tz) { try { tz.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {} }
    $$("input, select, textarea", contact).forEach((f) => f.addEventListener("input", () => f.closest(".field")?.classList.remove("invalid")));
    const fName = $("#f-name"), fEmail = $("#f-email"), fMsg = $("#f-message"), fPhone = $("#f-phone");
    const phoneErr = () => checkPhone(fPhone?.value, dSel ? dSel.options[dSel.selectedIndex] : null);
    fName?.addEventListener("blur", () => fName.value.trim() && setErr(fName, checkName(fName.value)));
    fEmail?.addEventListener("blur", () => fEmail.value.trim() && setErr(fEmail, checkEmail(fEmail.value)));
    fMsg?.addEventListener("blur", () => fMsg.value.trim() && setErr(fMsg, checkMessage(fMsg.value)));
    fPhone?.addEventListener("blur", () => setErr(fPhone, phoneErr()));
    dSel?.addEventListener("change", () => fPhone?.value.trim() && setErr(fPhone, phoneErr()));
    let human = 0, sending = false;
    ["keydown", "pointerdown", "touchstart"].forEach((ev) => contact.addEventListener(ev, () => human++, { passive: true }));

    contact.addEventListener("submit", async (e) => {
      e.preventDefault();
      let firstBad = null;
      $$("[required]", contact).forEach((f) => {
        const ok = f.type === "checkbox" ? f.checked : f.value.trim() !== "" && f.checkValidity();
        f.closest(".field")?.classList.toggle("invalid", !ok);
        if (!ok && !firstBad) firstBad = f;
      });
      const chk = $("#f-check");
      [[fName, checkName], [fEmail, checkEmail], [fMsg, checkMessage], [fPhone, () => phoneErr()]].forEach(([f, fn]) => {
        if (!f || (!f.value.trim() && f !== fPhone)) return;
        const m = fn(f.value);
        setErr(f, m);
        if (m && !firstBad) firstBad = f;
      });
      if (chk) {
        const okC = parseInt(chk.value, 10) === ans;
        chk.closest(".field")?.classList.toggle("invalid", !okC);
        if (!okC && !firstBad) firstBad = chk;
      }
      if (firstBad) {
        status.className = "form-status bad";
        status.textContent = "Please check the highlighted fields.";
        firstBad.focus();
        return;
      }
      const btn = $("button[type=submit]", contact);
      if (sending) return; // already sending: ignore extra clicks
      const fd = new FormData(contact);
      const sel = $("#f-service");
      if (sel && sel.selectedIndex > -1) fd.set("service", sel.options[sel.selectedIndex].text);
      fd.set("consent", fd.get("consent") ? "Yes" : "No");
      const num = (fd.get("phone_number") || "").toString().trim();
      fd.set("phone", num ? `${fd.get("dial") || ""} ${num}`.trim() : "");
      fd.delete("phone_number"); fd.delete("dial"); fd.delete("_check");
      if (Date.now() - started < 4000 || human < 3) { contact.reset(); newQ(); return; } // bots: too fast / no typing
      let last = 0; try { last = +sessionStorage.getItem("fc-sent") || 0; } catch (_) {}
      if (Date.now() - last < 60000) {
        status.className = "form-status bad";
        status.textContent = "You've just sent a request. Please wait a minute before sending another.";
        return;
      }
      const who = (fd.get("name") || "").toString().trim();
      const viaFormSubmit = () => send(fd, {
        _subject: `New consultation request${who ? " from " + who : ""} | FI Consultancy website`,
        _replyto: (fd.get("email") || "").toString(),
        _autoresponse: `Dear ${who || "Sir/Madam"},\n\nThank you for contacting FI Consultancy. We have received your consultation request and our team is now reviewing it.\n\nOne of our advisers will get back to you as soon as possible to discuss your needs and share a plan for the next steps.\n\nIf you have any further details to add in the meantime, simply reply to this email.\n\nKind regards,\nThe FI Consultancy Team\ninfo@ficonsultancys.com | www.ficonsultancys.com`,
      });
      // Show the confirmation straight away and lock the form, then send in the background.
      sending = true;
      btn.disabled = true;
      const btnText = btn.innerHTML;
      btn.textContent = "Submitted";
      try { sessionStorage.setItem("fc-sent", String(Date.now())); } catch (_) {}
      status.className = "form-status ok";
      status.textContent = "Thank you. Your consultation request has been submitted.";
      thankYou(who, (fd.get("email") || "").toString());
      contact.reset(); newQ(); dialAuto = true;
      let result = useEmailJS() ? await sendEmailJS(fd, who) : "error-skip";
      if (result !== "ok") result = await viaFormSubmit(); // backup route so no request is ever lost
      sending = false;
      btn.disabled = false;
      btn.innerHTML = btnText;
      if (result !== "ok") {
        try { sessionStorage.removeItem("fc-sent"); } catch (_) {}
        const body = [...fd.entries()].filter(([k]) => !k.startsWith("_")).map(([k, v]) => `${k}: ${v}`).join("\n");
        const mail = `mailto:info@ficonsultancys.com?subject=${encodeURIComponent("Consultation request" + (who ? " from " + who : ""))}&body=${encodeURIComponent(body)}`;
        const msg = `We couldn't confirm that your request reached us. Please email us at <a href="${mail}">info@ficonsultancys.com</a> (your details are filled in for you).`;
        status.className = "form-status bad";
        status.innerHTML = msg;
        const m = $("#form-thanks");
        if (m && m.classList.contains("open")) { $("#thanks-h", m).textContent = "Almost there"; $(".thanks-p", m).innerHTML = msg; }
      }
    });
  }

  $$(".newsletter").forEach((form) => form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("input", form), out = $(".nl-status", form);
    if (!input.value.trim() || !input.checkValidity()) { out.textContent = "Please enter a valid email address."; input.focus(); return; }
    const r = await send(new FormData(form), { _subject: "New newsletter subscriber | FI Consultancy website" });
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

/* ---------- FI Consultancy chat assistant (rule-based, runs in the browser only) ---------- */
(() => {
  if (document.getElementById("fi-chat")) return;
  const base = /\/(services|insights)\//.test(location.pathname) ? "../" : "";
  const L = (href, text) => `<a href="${base}${href}">${text}</a>`;
  const BOOK = L("contact.html", "Book a free consultation →");
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---- knowledge ---- */
  const SVC = {
    audit: { n: "Audit & Assurance", u: "services/audit-assurance.html", chip: "Audit",
      a: "We carry out <b>statutory audits under International Standards on Auditing (ISA)</b> and issue an independent <b>audit opinion</b> on your financial statements. We also support IFRS, US GAAP and local GAAP reporting, internal controls and audit readiness." },
    tax: { n: "Tax Planning & Advisory", u: "services/tax.html", chip: "Tax",
      a: "We help businesses <b>stay compliant and plan ahead to reduce tax legally</b>, covering corporate tax, sales tax and VAT, withholding tax, cross-border matters and responding to tax notices." },
    books: { n: "Bookkeeping & Accounting", u: "services/bookkeeping.html", chip: "Bookkeeping",
      a: "We keep your <b>books accurate and up to date every month</b>, covering bookkeeping, bank reconciliations, payroll and a smooth month-end close, on the accounting software you already use." },
    cfo: { n: "FP&A & Fractional CFO", u: "services/cfo-advisory.html", chip: "CFO support",
      a: "Our <b>fractional CFO and FP&amp;A</b> support gives you senior finance expertise without a full-time hire: budgets, cash flow forecasts, KPI dashboards and board reporting." },
    deals: { n: "Business Advisory", u: "services/deals-advisory.html", chip: "Business advisory",
      a: "We support key business decisions with <b>valuations, business plans, financial models, due diligence and transaction advisory</b>." },
    erp: { n: "ERP & Accounting Systems", u: "services/erp-implementation.html", chip: "ERP systems",
      a: "We help you <b>choose, set up and move to the right finance system</b>, from cloud accounting such as Zoho Books, Xero and QuickBooks Online to ERP platforms like SAP / Oracle, Oracle NetSuite and Microsoft Dynamics 365." }
  };
  const IND = [
    [/ (manufactur\w*|factory|factories|production) /, "manufacturing", "manufacturers and producers"], [/ (retail\w*|e commerce|ecommerce|online store|shop|shops|imports?|exports?|importers?|exporters?|trading) /, "retail", "retail, e-commerce and import-export businesses"],
    [/ (real estate|property|properties|construction|contractors?|developers?) /, "real-estate", "real estate and construction companies"], [/ (healthcare|health|clinics?|hospitals?|pharma\w*|medical) /, "healthcare", "healthcare and pharma businesses"],
    [/ (ngos?|non profits?|nonprofits?|charity|charities|foundations?) /, "non-profit", "non-profits and NGOs"], [/ (hospitality|restaurants?|hotels?|cafes?|food) /, "hospitality", "hotels, restaurants and food businesses"],
    [/ (saas|software company|tech company|technology|it company) /, "technology", "technology and SaaS companies"], [/ (law firm|consulting firm|agency|agencies|professional services) /, "professional-services", "professional services firms"]
  ];
  const CH = { "Our services": "our services", "Talk to an adviser": "talk to an adviser", "Book a consultation": "book a consultation", "Pricing": "pricing", "Startups": "startups", "Which software?": "which software", "Industries": "industries" };
  Object.values(SVC).forEach(s => { CH[s.chip] = s.chip.toLowerCase() === "tax" ? "tax planning" : s.chip.toLowerCase(); });

  /* keyword: "word" exact, "stem*" word prefix, "two words" phrase */
  const K = {
    audit: { audit: 2, "audit*": 2, assurance: 2, isa: 2, statutory: 2, ifrs: 2, gaap: 2, "financial statements": 2, "internal controls": 2, "internal control": 2, auditor: 2, auditors: 2 },
    tax: { tax: 2, taxes: 2, taxation: 2, vat: 2, gst: 2, withholding: 2, "sales tax": 2, fbr: 2, "tax return": 2, "tax planning": 2, "tax notice": 2, "tax*": 2, corporate: 1, filing: 1, filings: 1 },
    books: { "bookkeep*": 2, "book keeping": 2, "reconcil*": 2, payroll: 2, "month end": 2, "ledger*": 2, "accounts payable": 2, "accounts receivable": 2, accounting: 1, "accountant*": 1, "invoic*": 1, "receipt*": 1, behind: 1, "up to date": 1, books: 2 },
    cfo: { cfo: 2, "fp a": 2, fpa: 2, "forecast*": 2, "budget*": 2, "cash flow": 2, cashflow: 2, "kpi*": 2, "dashboard*": 2, "board pack": 2, "board reporting": 2, runway: 2, "financial planning": 2, "management accounts": 2, "finance manager": 1, "finance director": 2 },
    deals: { "valuat*": 2, "business plan": 2, "business plans": 2, "due diligence": 2, "transaction*": 2, "merger*": 2, "acqui*": 2, "m a": 2, "fundrais*": 2, "raise funds": 2, "raise money": 2, "investor*": 1, "financial model": 2, "financial models": 2, "feasibilit*": 2, "business advisory": 2, "sell my business": 2, "buy a business": 2, advisory: 1, funding: 1 },
    erp: { erp: 2, sap: 2, oracle: 2, netsuite: 2, dynamics: 2, "implement*": 1, "spreadsheet*": 2, excel: 1, "migrat*": 2, "system*": 1, "accounting software": 1 },
    software: { software: 2, quickbooks: 2, xero: 2, zoho: 2, "which software": 2, "tool*": 1, platform: 1, platforms: 1, app: 1 },
    pricing: { "pric*": 2, cost: 2, costs: 2, fee: 2, fees: 2, charge: 2, charges: 2, "how much": 2, "quot*": 2, rates: 2, "afford*": 2, expensive: 2, cheap: 2, "package*": 1, "payment*": 1 },
    startups: { "startup*": 2, "start up": 2, "founder*": 2, "new business": 2, "new company": 2, "register a company": 2, "company registration": 2, "incorporat*": 2, "small business": 1, sme: 1, smes: 1 },
    industries: { "industr*": 2, "sector*": 2, "niche": 1 },
    location: { "location*": 2, "based in": 2, located: 2, "do you work in": 2, "operate in": 2, "where are you": 2, "where is your": 2, "international*": 2, abroad: 2, overseas: 2, "global*": 2, worldwide: 2, "remote*": 2, countries: 2, country: 1, based: 1, office: 1, online: 1 },
    contact: { consult: 2, "consultation*": 2, book: 2, booking: 2, appointment: 2, "talk to": 2, speak: 2, "contact*": 2, "get started": 2, "advis*": 1, human: 2, "real person": 2, call: 1, "meet*": 1, email: 1, phone: 1, whatsapp: 1, "get in touch": 2 },
    careers: { "job*": 2, "career*": 2, "vacanc*": 2, hiring: 2, intern: 2, interns: 2, "internship*": 2, cv: 2, resume: 2, "work for you": 2, "join your team": 2, "position*": 1 },
    social: { linkedin: 2, instagram: 1, facebook: 1, social: 1 },
    about: { "fi consultancy": 2, "what does your company do": 2, "who are you": 2, "about you": 2, "about fi": 2, "what is fi": 2, "about your company": 2, "your firm": 1, experience: 1, "qualif*": 1, team: 1 },
    services: { "service*": 2, "what do you do": 2, "what do you offer": 2, "offer*": 1, "help with": 1 }
  };
  const PRIORITY = ["audit", "tax", "books", "cfo", "deals", "erp", "software", "startups", "careers", "pricing", "location", "industries", "social", "about", "contact", "services"];

  function norm(q) { return " " + q.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim() + " "; }
  function score(t, words, kw) {
    let s = 0;
    for (const [k, w] of Object.entries(kw)) {
      if (k.includes(" ")) { if (t.includes(" " + k + " ")) s += w; }
      else if (k.endsWith("*")) { const st = k.slice(0, -1); if (words.some(x => x.startsWith(st))) s += w; }
      else if (words.includes(k)) s += w;
    }
    return s;
  }

  /* ---- replies ---- */
  const OPEN = ["Great question!", "Happy to help.", "Sure!", "Of course."];
  const svcR = k => [`${pick(OPEN)} ${SVC[k].a}<br>${L(SVC[k].u, "More about " + SVC[k].n.replace("&", "&amp;") + " →")}<br><br>Would you like to discuss your needs with an adviser?`, ["Book a consultation", "Pricing", "Our services"]];
  const GENERIC = [
    `Thanks for your question. Every business is a little different, so the best way to get an accurate answer is a short conversation with one of our advisers. It's free and there's no pressure.<br>${BOOK}`,
    `That's a good question, and the right answer depends on your situation. One of our advisers can look at it with you personally and get back to you as soon as possible.<br>${BOOK}`,
    `I want to make sure you get the right answer on that, so I'd suggest a quick chat with one of our advisers. They'll be happy to help.<br>${BOOK}`
  ];
  const R = {
    greet: () => [pick(["Hello! 👋 How can I help you today?", "Hi there! 👋 What can I help you with today?"]), ["Our services", "Pricing", "Talk to an adviser"]],
    thanks: () => ["You're very welcome! Is there anything else I can help you with?", ["Our services", "Book a consultation"]],
    bye: () => [`Thanks for stopping by! Whenever you're ready, our advisers are here to help.<br>${BOOK}`, ["Our services"]],
    services: () => ["We offer six services to help businesses at every stage. Which one would you like to know more about?", Object.values(SVC).map(s => s.chip)],
    pricing: (svc) => [`${svc ? `Fees for <b>${SVC[svc].n.replace("&", "&amp;")}</b>` : "Our fees"} are <b>flexible and client-friendly</b>, and we tailor them to the size of your business and the support you need. After a free consultation, we'll share a clear proposal that fits your budget.<br>${BOOK}`, ["Our services", "Talk to an adviser"]],
    software: () => [`${pick(OPEN)} We work with most leading accounting and ERP software, including <b>QuickBooks Online, Xero, Zoho Books, Microsoft Dynamics 365, SAP, Oracle and Oracle NetSuite</b>. Not sure which suits you? We'll recommend the right fit for your size and budget.`, ["Bookkeeping", "ERP systems", "Book a consultation"]],
    startups: () => [`${pick(OPEN)} We support startups and growing businesses from day one: setting up the right structure, bookkeeping and tax compliance, cash runway planning and investor-ready numbers for fundraising.<br>${L("startups.html", "See how we help startups →")}`, ["Pricing", "Book a consultation"]],
    industries: () => [`We work with businesses across nine industries, including manufacturing, technology & SaaS, retail & e-commerce, real estate, healthcare, non-profits, hospitality, professional services and startups.<br>${L("industries.html", "Explore industries →")}<br><br>Which industry is your business in?`, ["Our services", "Book a consultation"]],
    industry: (slug, label) => [`Yes, we work with <b>${label}</b> and understand the challenges they face.<br>${L(slug === "startups" ? "startups.html" : "industries.html#" + slug, "See how we help →")}<br><br>Would you like to talk to an adviser about your business?`, ["Book a consultation", "Our services"]],
    location: () => ["We work with clients <b>across the globe</b>, in person or remotely through secure video meetings and document sharing, so wherever you're based, we can support you.", ["Our services", "Book a consultation"]],
    contact: () => [`Absolutely! Share a few details about your business on our contact page, or email us at <a href="mailto:info@ficonsultancys.com">info@ficonsultancys.com</a>, and one of our advisers will get back to you as soon as possible. The first consultation is free.<br>${BOOK}`, ["Our services", "Pricing"]],
    careers: () => [`Thanks for your interest in joining us! We don't have any open positions right now, but you're welcome to send us your CV for future opportunities.<br>${L("careers.html", "Visit our careers page →")}`, ["Our services"]],
    social: () => ['You can follow us on <a href="https://www.linkedin.com/company/110663475/" target="_blank" rel="noopener">LinkedIn →</a> for our latest updates and insights.', ["Our services", "Book a consultation"]],
    about: () => ["FI Consultancy is a professional <b>audit, tax and advisory</b> company. We help startups, SMEs and growing businesses worldwide with audits, tax, bookkeeping, CFO support, business advisory and finance systems, so they can make confident financial decisions.", ["Our services", "Book a consultation"]],
    generic: () => [pick(GENERIC), ["Our services", "Talk to an adviser"]]
  };

  function answer(raw) {
    const q = CH[raw] || raw;
    const t = norm(q), words = t.trim().split(" ").filter(Boolean);
    if (!words.length) return R.generic();
    const greet = /^ (hi|hello|hey|hiya|salam|assalam\w*|aoa|good (morning|afternoon|evening))( there)? /.test(t);
    if (greet && words.length <= 4) return R.greet();
    if (/\b(thank|thanks|thx|appreciate)/.test(t) && words.length <= 7) return R.thanks();
    if (/^ (bye|goodbye|see you)/.test(t)) return R.bye();
    const sc = {}; for (const k of PRIORITY) sc[k] = score(t, words, K[k]);
    const svcKeys = Object.keys(SVC).filter(k => sc[k] >= 2).sort((a, b) => sc[b] - sc[a]);
    if (sc.pricing >= 2) return R.pricing(svcKeys[0]);
    if (sc.careers >= 2) return R.careers();
    if (svcKeys.length >= 2) {
      const [a, b] = svcKeys;
      return [`${pick(OPEN)} It sounds like a couple of our services could help:<br><br>• <b>${SVC[a].n.replace("&", "&amp;")}</b>: ${L(SVC[a].u, "learn more")}<br>• <b>${SVC[b].n.replace("&", "&amp;")}</b>: ${L(SVC[b].u, "learn more")}<br><br>An adviser can recommend the right mix for your business.<br>${BOOK}`, [SVC[a].chip, SVC[b].chip, "Book a consultation"]];
    }
    if (svcKeys.length === 1 && sc[svcKeys[0]] >= sc.software && sc[svcKeys[0]] >= sc.startups) return svcR(svcKeys[0]);
    if (sc.startups < 2 && sc.location < 2) for (const [re, slug, label] of IND) if (re.test(t)) return R.industry(slug, label);
    let best = null, bs = 0;
    for (const k of PRIORITY) if (sc[k] > bs) { bs = sc[k]; best = k; }
    if (bs >= 2) return SVC[best] ? svcR(best) : R[best]();
    return R.generic();
  }

  /* ---- UI ---- */
  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const BUBBLE = '<path class="fill" d="M12 3C6.9 3 3 6.5 3 10.9c0 2.4 1.2 4.6 3.1 6.1L5.4 21l4.1-2.3c.8.2 1.7.3 2.5.3 5.1 0 9-3.5 9-7.9S17.1 3 12 3z"/><circle class="dot" cx="8.2" cy="11" r="1.25"/><circle class="dot" cx="12" cy="11" r="1.25"/><circle class="dot" cx="15.8" cy="11" r="1.25"/>';
  const wrap = document.createElement("div");
  wrap.id = "fi-chat";
  wrap.innerHTML = `
    <div class="fc-teaser" hidden><button class="fc-teaser-x" type="button" aria-label="Dismiss">×</button><p><b>Hi there 👋</b><br>Have a question about audit, tax or bookkeeping? I'm here to help.</p></div>
    <button class="fc-launch" type="button" aria-expanded="false" aria-controls="fc-panel" aria-label="Chat with FI Consultancy">
      <span class="fc-i-open">${ic(BUBBLE)}</span><span class="fc-i-close">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</span>
    </button>
    <section class="fc-panel" id="fc-panel" role="dialog" aria-label="FI Consultancy assistant" hidden>
      <header class="fc-head"><span class="fc-av"><svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="40" fill="#14c18f"/><g fill="#0b1b33" transform="matrix(.58 -.58 .58 .58 28.1 101.2)"><rect x="109" width="17" height="17"/><rect width="86" height="17"/><rect y="40" width="86" height="17"/><rect y="40" width="17" height="82"/><rect x="109" y="40" width="17" height="82"/></g></svg></span><div><strong>FI Consultancy</strong><small><i></i>Online · replies instantly</small></div>
        <button class="fc-x" type="button" aria-label="Close chat">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header>
      <div class="fc-log" aria-live="polite"></div>
      <div class="fc-chips"></div>
      <form class="fc-form"><input type="text" placeholder="Ask us anything…" aria-label="Your question" maxlength="300" autocomplete="off"><button type="submit" aria-label="Send">${ic('<path d="M4 12l16-8-6 16-2-6z"/>')}</button></form>
      <p class="fc-note">Automated assistant · for specific advice, ${L("contact.html", "talk to an adviser")}</p>
    </section>`;
  document.body.appendChild(wrap);
  const $c = s => wrap.querySelector(s);
  const panel = $c(".fc-panel"), log = $c(".fc-log"), chips = $c(".fc-chips"), input = $c(".fc-form input"), launch = $c(".fc-launch"), teaser = $c(".fc-teaser");
  let started = false, busy = false;
  const add = (html, who) => {
    const m = document.createElement("div"); m.className = "fc-msg " + who;
    if (who === "me") m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    if (who.startsWith("bot") && !who.includes("typing")) log.scrollTop = m.offsetTop - 12; else log.scrollTop = log.scrollHeight;
    return m;
  };
  const setChips = list => { chips.innerHTML = ""; list.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", () => ask(t)); chips.appendChild(b); }); };
  function bot([html, next]) {
    busy = true; chips.innerHTML = "";
    const typing = add('<span class="fc-dots"><i></i><i></i><i></i></span>', "bot typing");
    const delay = 500 + Math.min(html.replace(/<[^>]+>/g, "").length * 4, 900);
    setTimeout(() => { typing.remove(); add(html, "bot"); setChips(next || ["Our services", "Talk to an adviser"]); busy = false; }, delay);
  }
  function ask(q) { q = String(q).trim(); if (!q || busy) return; add(q, "me"); bot(answer(q)); }
  function open(state) {
    const on = state ?? panel.hidden;
    panel.hidden = !on; wrap.classList.toggle("open", on); launch.setAttribute("aria-expanded", String(on)); teaser.hidden = true;
    if (on && !started) { started = true; bot(["Hello! 👋 Welcome to <b>FI Consultancy</b>. I can tell you about our services, how we work and how to get started. What can I help you with today?", ["Our services", "Pricing", "Startups", "Talk to an adviser"]]); }
    if (on) setTimeout(() => input.focus(), 50);
  }
  launch.addEventListener("click", () => open());
  $c(".fc-x").addEventListener("click", () => { open(false); launch.focus(); });
  teaser.querySelector("p").addEventListener("click", () => open(true));
  $c(".fc-teaser-x").addEventListener("click", () => { teaser.hidden = true; });
  $c(".fc-form").addEventListener("submit", e => { e.preventDefault(); if (busy) return; ask(input.value); input.value = ""; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { open(false); launch.focus(); } });
  let teased = false; try { teased = sessionStorage.getItem("fc-teased") === "1"; } catch (e) {}
  if (!teased) setTimeout(() => { if (panel.hidden) { teaser.hidden = false; try { sessionStorage.setItem("fc-teased", "1"); } catch (e) {} } }, 7000);
})();
