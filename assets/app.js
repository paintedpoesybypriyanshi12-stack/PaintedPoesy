(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const SITE = window.SITE, WORKS = window.WORKS;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tag = (t = "To confirm") => SITE.draft ? ` <span class="draft-tag">${t}</span>` : "";
  const titleOf = w => w.title || w.gem;

  document.documentElement.classList.toggle("draft", !!SITE.draft);
  $("#year").textContent = new Date().getFullYear();
  if (SITE.instagram) { const ig = $("#foot-ig"); ig.href = SITE.instagram; ig.hidden = false; }
  if (SITE.contactEmail) {
    const m = $("#foot-email"); m.textContent = SITE.contactEmail; m.href = "mailto:" + SITE.contactEmail; m.hidden = false;
  }

  /* ---------- Series page: index + entries ---------- */
  $("#gem-index").innerHTML = WORKS.map((w, i) =>
    `<a href="#/navarathna" data-jump="${w.id}"><span class="n">${i + 1}</span>${esc(w.gem)}</a>`).join("");

  function facts(w) {
    return [["Medium", w.medium], ["Dimensions", w.dimensions], ["Year", w.year]]
      .filter(r => r[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  }
  $("#entries").innerHTML = WORKS.map(w => `
    <article class="entry" id="work-${w.id}">
      <button type="button" class="entry-img" data-work="${w.id}" aria-label="View ${esc(titleOf(w))} larger">
        <img src="${w.image}" alt="${esc(w.alt)}" loading="lazy">
      </button>
      <div class="entry-text">
        <p class="eyebrow">Traditional association: ${esc(w.association)}${w.gemConfirmed ? "" : tag()}</p>
        <h3>${esc(titleOf(w))}</h3>
        <p class="tagline">${esc(w.tagline)}</p>
        <dl class="facts">${facts(w)}</dl>
        <div class="desc">${w.statement.map(p => `<p>${esc(p)}</p>`).join("")}</div>
        <div class="actions">
          <button type="button" class="btn ghost" data-work="${w.id}">View Full Painting</button>
        </div>
      </div>
    </article>`).join("");

  /* ---------- Other Works page ---------- */
  const OTHER = window.OTHER_WORKS || [];
  const owSrc = (name, small) => `images/other-works/${name}${small ? "-small" : ""}.jpg`;
  // Page images use the small file and switch to the full one on large, dense screens.
  function owImg(o, alt, sizes, eager) {
    const sw = Math.round(o.w / 2);
    return `<img src="${owSrc(o.image, true)}" srcset="${owSrc(o.image, true)} ${sw}w, ${owSrc(o.image)} ${o.w}w" sizes="${sizes}"`
      + ` width="${o.w}" height="${o.h}" alt="${esc(alt)}"${eager ? ` fetchpriority="high"` : ` loading="lazy"`} decoding="async">`;
  }
  // Views shown in the pop-up: the whole work (or each image of a set that has
  // a photo), then any sketches that have a photo.
  const owViews = w => (w.images
    ? w.images.filter(k => k.image).map(k => ({ src: owSrc(k.image), label: k.label, alt: k.alt, caption: "" }))
    : [{ src: owSrc(w.image), label: "View Full Work", alt: w.alt, caption: "" }])
    .concat((w.sketches || []).filter(k => k.image).map(k =>
      ({ src: owSrc(k.image), label: k.label, alt: k.alt, caption: `${k.label}: ${k.caption}`, key: k.label })));
  $("#ow-intro").textContent = window.OTHER_WORKS_INTRO || "";
  $("#ow-entries").innerHTML = OTHER.map((w, i) => {
    const sizes = w.wide ? "(max-width: 76rem) calc(100vw - 32px), 74rem" : "(max-width: 860px) calc(100vw - 32px), 40rem";
    const views = owViews(w);
    const sketches = (w.sketches || []).map(k => {
      const v = views.findIndex(x => x.key === k.label);
      return `<li><figure class="sketch">${k.image
        ? `<button type="button" class="sketch-img" data-ow="${w.id}" data-view="${v}">${owImg(k, k.alt, "(max-width: 640px) calc(100vw - 32px), (max-width: 1100px) 45vw, 24rem", false)}<span class="sr">Open larger view</span></button>`
        : `<div class="sketch-missing draft-only" style="aspect-ratio:${k.w} / ${k.h}"><span class="draft-tag">Photograph to come</span></div>`}
        <figcaption><span class="sketch-label">${esc(k.label)}</span> ${esc(k.caption)}</figcaption></figure></li>`;
    }).join("");
    // A set shows its title and reflection first, then its images together.
    const set = w.images ? w.images.filter(k => k.image).map((k, n) =>
      `<li><button type="button" class="set-img" data-ow="${w.id}" data-view="${n}">${owImg(k, k.alt, "(max-width: 640px) calc(100vw - 32px), (max-width: 1100px) 45vw, 24rem", false)}<span class="sr">Open larger view</span></button></li>`).join("") : "";
    return `
    <article class="entry ow-entry${w.wide ? " wide" : ""}${w.images ? " set" : ""}" id="ow-${w.id}" aria-labelledby="ow-${w.id}-t">
      ${w.images ? "" : `<button type="button" class="entry-img" data-ow="${w.id}" data-view="0">${owImg(w, w.alt, sizes, i === 0)}<span class="sr">Open larger view</span></button>`}
      <div class="entry-text">
        <div class="entry-title">
          <h2 id="ow-${w.id}-t">${esc(w.title)}</h2>
          <p class="tagline">${esc(w.tagline)}</p>
        </div>
        <div class="desc">${w.reflection.map(p => `<p>${esc(p)}</p>`).join("")}</div>
      </div>
      ${sketches ? `<ol class="sketches" aria-label="${esc(w.title)}: the five sketches">${sketches}</ol>` : ""}
      ${set ? `<ul class="set-images" aria-label="${esc(w.title)}: images">${set}</ul>` : ""}
    </article>`;
  }).join("");

  /* ---------- Dialogs ---------- */
  const artDlg = $("#artwork"), contactDlg = $("#contact");
  let opener = null;   // element focused when the artwork pop-up was opened
  const openDialog = d => { if (!d.open) { d.showModal(); document.body.style.overflow = "hidden"; } };
  const closeDialog = d => { if (d.open) d.close(); };
  [artDlg, contactDlg].forEach(d => {
    d.addEventListener("close", () => {
      if (!artDlg.open && !contactDlg.open) document.body.style.overflow = "";
      if (d === artDlg) {
        const m = location.hash.match(/^#\/(navarathna|other-works)\/.+/);
        if (m) history.replaceState(null, "", "#/" + m[1]);
        // Return focus to the image (or button) that opened the pop-up.
        const back = opener && document.contains(opener) && !opener.closest("[hidden]") ? opener : null;
        opener = null;
        if (back) back.focus();
      }
    });
    d.addEventListener("click", e => { if (e.target === d) closeDialog(d); });
  });

  document.addEventListener("click", e => {
    const t = e.target;
    const c = t.closest("[data-close]"); if (c) closeDialog(c.closest("dialog"));
    if (t.closest("[data-contact]")) openContact();
    const w = t.closest("[data-work]"); if (w) { opener = w; location.hash = "#/navarathna/" + w.dataset.work; }
    const o = t.closest("[data-ow]");
    if (o) { opener = o; const v = +o.dataset.view || 0; location.hash = "#/other-works/" + o.dataset.ow + (v ? "/" + v : ""); }
    const j = t.closest("[data-jump]");
    if (j) {
      e.preventDefault();
      const el = $("#work-" + j.dataset.jump);
      if (el) el.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }
  });

  const DEFAULT_TITLE = $("#contact-title").textContent, DEFAULT_INTRO = $("#contact-intro").textContent;
  function openContact() {
    closeDialog(artDlg);
    const st = $("#c-status"); st.textContent = ""; st.className = "form-status";
    $("#contact-title").textContent = DEFAULT_TITLE;
    $("#contact-intro").textContent = DEFAULT_INTRO;
    openDialog(contactDlg);
    setTimeout(() => $("#c-name").focus(), 30);
  }

  const CLOSER_TEXT = $("#art-closer").textContent;
  // Fills the pop-up's main image and thumbnails. With captions on, the line
  // under the image shows the current view's caption (hidden when it has none).
  function setViews(views, start, captions) {
    const img = $("#art-img"), closer = $("#art-closer");
    const show = k => {
      img.src = views[k].src; img.alt = views[k].alt;
      $$("#art-thumbs button").forEach((b, n) => b.setAttribute("aria-pressed", String(n === k)));
      if (captions) { closer.textContent = views[k].caption; closer.hidden = !views[k].caption; }
    };
    $("#art-thumbs").innerHTML = views.length > 1
      ? views.map(v => `<button type="button" title="${esc(v.label)}" aria-label="${esc(v.label)}"><img src="${v.src}" alt=""></button>`).join("")
      : "";
    $$("#art-thumbs button").forEach((b, k) => b.addEventListener("click", () => show(k)));
    if (!captions) { closer.textContent = CLOSER_TEXT; closer.hidden = views.length < 2; }
    show(Math.min(Math.max(start, 0), views.length - 1));
  }

  function openArtwork(id) {
    const i = WORKS.findIndex(x => x.id === id); if (i < 0) return;
    const w = WORKS[i];
    const views = [{ src: w.image, label: "View Full Painting", alt: w.alt }]
      .concat(w.views.map(v => ({ src: v.src, label: v.label, alt: `${titleOf(w)}. ${v.label}.` })));
    artDlg.classList.remove("ow");
    setViews(views, 0, false);
    $("#art-meta").hidden = false;
    $("#art-back").textContent = "Back to Navarathna";

    $("#art-eyebrow").innerHTML = `Navarathna · ${esc(w.association)}${w.gemConfirmed ? "" : tag()}`;
    $("#art-title").textContent = titleOf(w);
    $("#art-tagline").textContent = w.tagline;
    $("#art-meta").innerHTML =
      `<dt>Series</dt><dd>Navarathna</dd>` + facts(w) +
      (SITE.draft && !w.year ? `<dt>Year</dt><dd class="todo">[Year completed]</dd>` : "");
    $("#art-desc").innerHTML = w.statement.map(p => `<p>${esc(p)}</p>`).join("");
    const prev = WORKS[(i - 1 + WORKS.length) % WORKS.length], next = WORKS[(i + 1) % WORKS.length];
    $("#art-prev").onclick = () => { opener = $(`#work-${prev.id} .entry-img`); location.hash = "#/navarathna/" + prev.id; };
    $("#art-next").onclick = () => { opener = $(`#work-${next.id} .entry-img`); location.hash = "#/navarathna/" + next.id; };
    $("#art-prev").title = titleOf(prev); $("#art-next").title = titleOf(next);
    $(".art-info").scrollTop = 0;
    openDialog(artDlg);
  }

  function openOther(id, view) {
    const i = OTHER.findIndex(x => x.id === id); if (i < 0) return;
    const w = OTHER[i];
    artDlg.classList.add("ow");
    setViews(owViews(w), parseInt(view, 10) || 0, true);
    $("#art-eyebrow").textContent = "Other Works";
    $("#art-title").textContent = w.title;
    $("#art-tagline").textContent = w.tagline;
    $("#art-meta").innerHTML = ""; $("#art-meta").hidden = true;   // no series facts for these works
    $("#art-desc").innerHTML = w.reflection.map(p => `<p>${esc(p)}</p>`).join("");
    const prev = OTHER[(i - 1 + OTHER.length) % OTHER.length], next = OTHER[(i + 1) % OTHER.length];
    const go = x => { opener = $(`#ow-${x.id} [data-ow]`); location.hash = "#/other-works/" + x.id; };
    $("#art-prev").onclick = () => go(prev);
    $("#art-next").onclick = () => go(next);
    $("#art-prev").title = prev.title; $("#art-next").title = next.title;
    $("#art-back").textContent = "Back to Other Works";
    $(".art-info").scrollTop = 0;
    openDialog(artDlg);
  }

  /* ---------- Contact form (Web3Forms) ---------- */
  // Submits in the background to Web3Forms, which emails the inquiry to the
  // inbox the access key was verified for. The visitor's address goes in the
  // `email` field, which Web3Forms uses as the Reply-To; the sender name is
  // the site's own (`from_name`), never the visitor's.
  const FORM = SITE.web3forms || {};
  const MSG_SUCCESS = "Thank you for reaching out to Painted Poesy by Priyanshi. Your inquiry has been received, and I’ll be in touch soon.";
  const MSG_FAILURE = "Your message couldn’t be sent. Please try again or email paintedpoesybypriyanshi12@gmail.com.";
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const LIMITS = { name: 100, email: 254, message: 3000 };
  const form = $("#contact-form"), status = $("#c-status"), sendBtn = $("#c-send");
  const msgBox = $("#c-msg"), msgCount = $("#c-msg-count");
  let sending = false;


  function setFieldError(input, errEl, text) {
    errEl.textContent = text || ""; errEl.hidden = !text;
    if (input) input.setAttribute("aria-invalid", text ? "true" : "false");
  }
  function clearErrors() {
    setFieldError($("#c-name"), $("#c-name-err"));
    setFieldError($("#c-email"), $("#c-email-err"));
    setFieldError(msgBox, $("#c-msg-err"));
  }
  function setStatus(kind, text) { status.className = "form-status" + (kind ? " " + kind : ""); status.textContent = text || ""; }
  function updateCount() { msgCount.textContent = `${msgBox.value.length} / ${LIMITS.message}`; }
  msgBox.addEventListener("input", updateCount); updateCount();
  // Clear a field's error as soon as the visitor edits it.
  [["#c-name", "#c-name-err"], ["#c-email", "#c-email-err"], ["#c-msg", "#c-msg-err"]].forEach(([i, e]) =>
    $(i).addEventListener("input", () => { if ($(i).getAttribute("aria-invalid") === "true") setFieldError($(i), $(e)); }));

  function validate() {
    const name = $("#c-name").value.trim(), email = $("#c-email").value.trim(), msg = msgBox.value.trim();
    const errs = [];
    if (!name) errs.push(["#c-name", "#c-name-err", "Please enter your name."]);
    else if (name.length > LIMITS.name) errs.push(["#c-name", "#c-name-err", `Please keep your name under ${LIMITS.name} characters.`]);
    if (!email) errs.push(["#c-email", "#c-email-err", "Please enter your email address."]);
    else if (email.length > LIMITS.email || !EMAIL.test(email)) errs.push(["#c-email", "#c-email-err", "Please enter a valid email address, like name@example.com."]);
    if (!msg) errs.push(["#c-msg", "#c-msg-err", "Please add a message before sending."]);
    else if (msg.length > LIMITS.message) errs.push(["#c-msg", "#c-msg-err", `Please keep your message under ${LIMITS.message} characters.`]);
    errs.forEach(([i, e, t]) => setFieldError($(i), $(e), t));
    return { ok: !errs.length, first: errs[0] && errs[0][0], name, email, msg };
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (sending) return;                                   // duplicate-submit guard
    clearErrors(); setStatus("", "");
    const v = validate();
    if (!v.ok) { setStatus("warn", "Please check the highlighted fields."); $(v.first).focus(); return; }
    if (!FORM.accessKey) {
      setStatus("warn", "The contact form isn’t connected yet, so nothing was sent. Please email paintedpoesybypriyanshi12@gmail.com.");
      return;
    }

    const payload = {
      access_key: FORM.accessKey,
      subject: FORM.subject,
      from_name: FORM.fromName,
      name: v.name,
      email: v.email,                                      // Web3Forms uses this as Reply-To
      message: v.msg,
    };

    sending = true;
    sendBtn.disabled = true; sendBtn.textContent = "Sending your message…";
    form.setAttribute("aria-busy", "true");
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 20000);
    let ok = false;
    try {
      const res = await fetch(FORM.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      let data = null;
      try { data = await res.json(); } catch (_) { /* non-JSON error page */ }
      // Success only when the HTTP status is OK *and* Web3Forms says success.
      ok = res.ok && !!data && data.success === true;
      if (!ok) console.warn("Web3Forms did not accept the submission:", res.status, data && (data.message || (data.body && data.body.message)));
    } catch (err) {
      console.warn("Contact form request failed:", err);
    } finally {
      clearTimeout(timer);
      sending = false;
      sendBtn.disabled = false; sendBtn.textContent = "Send Inquiry";
      form.removeAttribute("aria-busy");
    }
    if (ok) {
      form.reset(); updateCount();
      setStatus("ok", MSG_SUCCESS);
    } else {
      setStatus("warn", MSG_FAILURE);                      // the visitor's input is kept as typed
    }
  });

  /* ---------- Flow background ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const flow = window.FlowSapphire($("#flow"));
  const mbtn = $("#motion-btn");
  // ?t=12 opens the background paused at that second of the loop (for reviewing frames)
  const seekTo = new URLSearchParams(location.search).get("t");
  let userPaused = reduce.matches || seekTo !== null;
  let currentRoute = null;
  function syncMotion() {
    if (flow.ready && currentRoute === "home" && !userPaused && !document.hidden) flow.play(); else flow.pause();
    mbtn.setAttribute("aria-pressed", String(userPaused));
    mbtn.querySelector("span").textContent = userPaused ? "Play motion" : "Pause motion";
    mbtn.querySelector("svg").innerHTML = userPaused
      ? '<path d="M2 1l7 4-7 4z"/>'
      : '<rect x="1" y="1" width="3" height="8"/><rect x="6" y="1" width="3" height="8"/>';
  }
  flow.onready = () => {
    if (seekTo !== null) flow.seek(parseFloat(seekTo) || 0);
    $("#flow").classList.add("on"); mbtn.hidden = false; syncMotion();
  };
  mbtn.addEventListener("click", () => { userPaused = !userPaused; syncMotion(); });
  document.addEventListener("visibilitychange", syncMotion);

  // keep sticky elements tucked under the header, whatever height it wraps to
  const head = $("#site-head");
  const setHeadH = () => {
    if (!head.hidden) document.documentElement.style.setProperty("--head-h", head.offsetHeight + "px");
  };
  window.addEventListener("resize", setHeadH);

  /* ---------- Router ---------- */
  const TITLES = {
    home: "Painted Poesy by Priyanshi | Contemporary Mixed-Media Art",
    about: "About Priyanshi Pandey | Painted Poesy",
    navarathna: "Navarathna Series | Nine Gems in Contemporary Abstraction",
    "other-works": "Other Works | Painted Poesy by Priyanshi",
    notfound: "Page not found | Painted Poesy by Priyanshi",
  };
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    let r = parts[0] || "home";
    if (!TITLES[r] || r === "notfound") r = "notfound";
    const home = r === "home";
    if (r !== currentRoute) {
      document.body.classList.toggle("is-home", home);
      $("#home").hidden = !home;
      $("#site-head").hidden = home; $("#interior").hidden = home; $("#site-foot").hidden = home;
      $$("#interior [data-route]").forEach(s => { s.hidden = s.dataset.route !== r; });
      $$("[data-nav]").forEach(a => {
        if (a.dataset.nav === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      });
      document.title = TITLES[r];
      if (currentRoute !== null) window.scrollTo(0, 0);
      currentRoute = r;
      closeDialog(contactDlg);
      syncMotion();
      setHeadH();
    }
    if (r === "navarathna" && parts[1]) openArtwork(parts[1]);
    else if (r === "other-works" && parts[1]) openOther(parts[1], parts[2]);
    else closeDialog(artDlg);
  }
  window.addEventListener("hashchange", route);
  route();
})();
