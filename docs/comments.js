/* Comments on the pages, for reviewers. No login: each comment carries the initials that the visitor types.
   docs/_layouts/default.html adds this file while `comments: true` is set in _config.yml. Comments are stored in a Google Sheet,
   see Code.gs in the private repository. Everything from the Sheet was typed by visitors, so it is only ever shown as text.
   Nothing is sent to Google until a visitor shows or writes a comment. */
(() => {
  const tag = document.currentScript, ROOT = new URL(tag.dataset.root, location.href), VERSION = tag.dataset.version || "";
  const API = new URL(tag.dataset.url, ROOT).href, PAGE = tag.dataset.page.replace(/^\//, "").replace(/(^|\/)$/, "$1index.html"), APP = PAGE.startsWith("own-data/");
  const KEEP = "hca-comments-unsent", INITIALS = "hca-comments-initials", SHOW = "hca-comments-show", BROWSER = "hca-comments-browser";
  const PAGE_ID = /^[\w-]+(\/[\w-]+)?\.html(#\/[\w-]*)?$/;
  // A random key, made with the first comment. It lets this browser change its own comments. It is not linked to a person.
  const browserKey = () => { let k = localStorage.getItem(BROWSER); if (!k) { k = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem(BROWSER, k); } return k; };
  const host = document.createElement("div");
  host.id = "comments-host";
  const ui = host.attachShadow({ mode: "open" });
  ui.innerHTML = `<style>
    :host { all: initial; }
    * { box-sizing: border-box; font: 14px/1.45 ImperialText, Inter, "Helvetica Neue", Arial, sans-serif; }
    button { cursor: pointer; border: 1px solid #002147; border-radius: 4px; background: white; color: #002147; padding: 5px 10px; }
    button:hover { background: #EAF0FB; } button.main, button.on { background: #002147; color: white; }
    button.link { border: 0; padding: 0; background: none; color: #0000CD; text-decoration: underline; }
    :focus-visible { outline: 2px solid #007468; outline-offset: 2px; }
    .bar { position: fixed; right: 16px; bottom: 44px; z-index: 5; display: flex; gap: 8px; background: white; padding: 8px; border-radius: 6px; box-shadow: 0 1px 8px #0004; }
    .tip { position: fixed; left: 50%; top: 62px; transform: translateX(-50%); z-index: 5; background: #002147; color: white; padding: 6px 14px; border-radius: 4px; }
    .ask, .box { position: fixed; z-index: 6; box-shadow: 0 2px 12px #0005; }
    .box { width: 340px; background: white; border-radius: 6px; padding: 12px; }
    .quote { border-left: 3px solid #007468; background: #EDF9F6; padding: 3px 8px; margin: 0 0 8px; max-height: 66px; overflow: auto; overflow-wrap: anywhere; }
    textarea { width: 100%; height: 92px; resize: vertical; border: 1px solid #8593a6; border-radius: 4px; padding: 6px; color: #161A1D; background: white; }
    .row { display: flex; gap: 8px; align-items: center; margin-top: 8px; flex-wrap: wrap; }
    .panel { position: fixed; z-index: 4; right: 0; top: 0; bottom: 0; width: 330px; max-width: 92vw; background: white; box-shadow: 0 0 14px #0004; padding: 66px 16px 110px; overflow: auto; }
    .panel h2 { font-weight: 700; font-size: 17px; color: #002147; margin: 0 0 10px; } .panel h3 { font-weight: 700; color: #002147; margin: 16px 0 6px; }
    .item { border-top: 1px solid #D8E3F4; padding: 10px 0; } .item.done { opacity: .65; }
    .text { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0 0 4px; } .small { font-size: 12px; color: #4a5766; }
    .reply { background: #EAF0FB; border-radius: 4px; padding: 6px 8px; margin: 6px 0; white-space: pre-wrap; }
    .error { background: #FDF1EE; border-left: 3px solid #C7361B; padding: 6px 10px; margin: 8px 0; }
    .marks { position: fixed; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; }
    .hl { position: absolute; background: #ffd54a66; } .frame { position: absolute; border: 2px solid #007468; border-radius: 3px; }
    .pin { position: absolute; pointer-events: auto; min-width: 24px; height: 24px; padding: 0 5px; border-radius: 12px; background: #C7361B; border-color: white; color: white; font-size: 12px; font-weight: 700; text-align: center; }
    .pin.done { background: #007468; }
    .panel { padding-top: 16px; }
    .initials { display: flex; gap: 8px; align-items: center; margin-top: 8px; color: #161A1D; } .initials input { width: 74px; border: 1px solid #8593a6; border-radius: 4px; padding: 4px 6px; color: #161A1D; background: white; }
    .trap { position: absolute; left: -9999px; } .note { font-size: 12px; color: #4a5766; margin: 8px 0 0; } .wrong { border-color: #C7361B !important; outline: 2px solid #C7361B66; } .top { display: flex; gap: 14px; flex-wrap: wrap; margin: 0 0 10px; }
    [hidden] { display: none !important; }
  </style>
  <div class="marks"></div><div class="tip" role="status" hidden></div>
  <button class="ask main" hidden>Comment</button>
  <div class="box" role="dialog" aria-label="Comment" hidden></div>
  <div class="panel" hidden></div>
  <div class="bar"><button class="pick">Add comment</button><button class="open">Show comments</button></div>`;
  const $ = (s) => ui.querySelector(s);
  const [marks, tip, ask, box, panel, pick, open] = [".marks", ".tip", ".ask", ".box", ".panel", ".pick", ".open"].map($);
  const el = (tag, cls, text, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (on) e.addEventListener("click", on); return e; };

  let comments = [], unsaved = JSON.parse(localStorage.getItem(KEEP) || "[]"), offline = false, picking = false, hover = null, current = null, places = new Map();

  // ---- The page: marimo keeps its content in nested shadow roots ----
  const roots = () => { const out = [document]; const walk = (r) => { for (const e of r.querySelectorAll("*")) if (e.shadowRoot && e !== host) { out.push(e.shadowRoot); walk(e.shadowRoot); } }; walk(document); return out; };
  const shown = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  // "sand/C3-hca-calibration.html" on the tutorials, "own-data/sand.html#/C3" on the own-data pages.
  const pageId = () => PAGE + (APP ? "#/" + location.hash.replace(/^#\/?/, "") : "");
  const pageName = (id) => { const [file, sub] = id.split("#/"), [dir, f] = file.includes("/") ? file.split("/") : ["", file];
    const soil = (t) => t[0].toUpperCase() + t.slice(1);
    if (dir === "own-data") return soil(f.replace(".html", "")) + ", own data · " + (sub || "Overview");
    const n = f.replace(".html", "").replace(/-/g, " "); return dir ? soil(dir) + " tutorial · " + (n === "index" ? "Overview" : soil(n)) : n === "index" ? "Home" : soil(n); };
  const CONTROL = "marimo-slider, marimo-number, marimo-radio, marimo-checkbox, marimo-file, marimo-download, marimo-accordion, marimo-button";
  const BLOCK = "h1, h2, h3, h4, p, li, td, th, .paragraph";
  const kindOf = (e) => !e.matches ? null : e.matches("img") && e.naturalWidth > 300 ? "figure" : e.matches("marimo-data-editor") ? "data table"
    : e.matches(CONTROL) ? "control" : e.matches(BLOCK) && !e.closest(".topbar, .pagelist, nav, aside, footer, .walkthrough-footer") ? "text" : null;
  // The formulas are written in TeX. This makes them readable in the comment list.
  const GREEK = { alpha: "α", gamma: "γ", Delta: "Δ", epsilon: "ε", varepsilon: "ε", eta: "η", theta: "θ", lambda: "λ", nu: "ν", xi: "ξ", rho: "ρ", sigma: "σ", phi: "φ", psi: "ψ", omega: "ω", rightarrow: "→" };
  const tex = (t) => t.replace(/\\([A-Za-z]+)/g, (m, w) => GREEK[w] ?? "").replace(/[{}\\]/g, "");
  const tidy = (t) => t.replace(/\|\|[([](.*?)\|\|[)\]]/gs, (m, x) => tex(x)).replace(/\$([^$]*)\$/g, (m, x) => tex(x)).replace(/\s+/g, " ").trim();
  const raw = (e) => e.textContent;
  const frameOf = (e) => { if (shown(e)) return e.getBoundingClientRect(); const c = e.shadowRoot && [...e.shadowRoot.querySelectorAll("*")].find(shown); return c ? c.getBoundingClientRect() : null; };
  // Every element that can carry a comment on the open page, in reading order, with the heading above it.
  function targets() {
    const out = [], count = {}; let heading = "";
    const add = (e, kind) => { const key = heading + "|" + kind; count[key] = (count[key] || 0) + 1; out.push({ e, kind, heading, nth: count[key] }); };
    const walk = (r) => { for (const e of r.children || []) {
      if (e === host || /^(STYLE|SCRIPT|MARIMO-CODE)$/.test(e.tagName)) continue;
      const kind = kindOf(e);
      if (kind && frameOf(e)) { if (/^H[1-4]$/.test(e.tagName)) heading = tidy(raw(e)); add(e, kind); if (kind !== "text") continue; }
      if (e.shadowRoot) walk(e.shadowRoot);
      walk(e);
    } };
    walk(document.body); return out;
  }
  const near = (list, e) => list.find((t) => t.e === e);
  const name = (e) => { let v = e.getAttribute("data-label") || ""; try { v = JSON.parse(v) || ""; } catch { /* plain text */ } return tidy(String(v).replace(/<[^>]*>/g, "")); };
  function label(t) {
    const row = t.e.closest("tr");
    if (t.kind === "text") return (tidy(raw(t.e)) || "empty cell").slice(0, 300) + (row && row.cells[0] !== t.e.closest("td, th") ? " (row “" + tidy(raw(row.cells[0])) + "”)" : "");
    const own = name(t.e);
    return t.kind + " " + t.nth + (t.heading ? " under “" + t.heading + "”" : "") + (row ? ", row “" + tidy(raw(row.cells[0])) + "”" : own ? ", “" + own + "”" : "");
  }
  // Text position as an offset in the block's text, so that it can be found again after a reload.
  const nodes = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), out = []; let n, at = 0; while ((n = w.nextNode())) { out.push([n, at]); at += n.length; } return out; };
  function rangeOf(e, start, end) {
    const list = nodes(e); if (!list.length) return null;
    const spot = (o) => { let hit = list[0]; for (const p of list) if (p[1] <= o) hit = p; return [hit[0], Math.min(o - hit[1], hit[0].length)]; };
    const r = document.createRange(); r.setStart(...spot(start)); r.setEnd(...spot(end)); return r;
  }
  function selected() {
    const s = document.getSelection(), rs = roots(), shadow = rs.slice(1);
    let r = null;
    try { r = s.getComposedRanges ? s.getComposedRanges({ shadowRoots: shadow })[0] : null; } catch { try { r = s.getComposedRanges(...shadow)[0]; } catch { r = null; } }
    if (!r || r.collapsed) for (const k of rs) { const q = k.getSelection && k.getSelection(); if (q && q.rangeCount && !q.getRangeAt(0).collapsed) r = q.getRangeAt(0); }
    if (!r || r.collapsed || r.startContainer === undefined) return null;
    const up = (n) => { for (n = n.nodeType === 1 ? n : n.parentNode; n; n = n.parentNode || n.host) if (n.nodeType === 1 && kindOf(n) === "text") return n; return null; };
    const a = up(r.startContainer), b = up(r.endContainer);
    if (!a || !a.contains(r.startContainer)) return null;
    const offset = (e, n, o) => { const q = document.createRange(); q.selectNodeContents(e); q.setEnd(n, o); return q.toString().length; };
    const start = offset(a, r.startContainer, r.startOffset), end = b === a && a.contains(r.endContainer) ? offset(a, r.endContainer, r.endOffset) : raw(a).length;
    if (end <= start || !raw(a).slice(start, end).trim()) return null;
    return { e: a, start, end };
  }
  function anchor(t, extra) { return { page: pageId(), kind: t.kind, heading: t.heading, nth: t.nth, label: label(t), block: t.kind === "text" ? raw(t.e) : "", ...extra }; }
  function locate(a, list) {
    if (a.kind !== "text") return list.find((t) => t.kind === a.kind && t.heading === a.heading && t.nth === a.nth);
    const same = list.filter((t) => t.kind === "text" && raw(t.e) === a.block);
    return same.find((t) => t.heading === a.heading && t.nth === a.nth) || same.find((t) => t.heading === a.heading) || same[0]
      || list.find((t) => t.kind === "text" && a.raw && a.raw.length > 12 && raw(t.e).includes(a.raw));
  }

  // ---- Highlights and numbered pins, drawn over the page ----
  const all = () => [...comments.filter((c) => !unsaved.some((u) => u.comment.id === c.id)), ...unsaved.filter((u) => u.op === "put").map((u) => u.comment)].sort((x, y) => (x.number || 1e9) - (y.number || 1e9));
  const mine = (c) => c.mine || unsaved.some((u) => u.comment.id === c.id), tagOf = (c) => c.by + (c.number || "");
  function find() {
    places = new Map(); const mine = showing ? all().filter((c) => c.anchor.page === pageId()) : []; if (!mine.length && !picking) return draw();
    const list = targets(); for (const c of mine) { const t = locate(c.anchor, list); if (t) places.set(c.id, t.e); }
    draw();
  }
  function draw() {
    marks.replaceChildren(); const used = [];
    const put = (cls, b, tag = "div") => { const d = el(tag, cls); Object.assign(d.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" }); marks.append(d); return d; };
    if (hover && hover.e.isConnected) { const b = frameOf(hover.e); if (b) put("frame", b); }
    if (showing) for (const c of all()) {
      const e = places.get(c.id); if (!e || !e.isConnected || c.anchor.page !== pageId()) continue;
      const b = frameOf(e), a = c.anchor; if (!b) continue; let x = b.left - 42, y = b.top;
      if (a.kind === "text") {
        let from = a.start, to = a.end;
        if (from != null && raw(e).slice(from, to) !== a.raw) { from = raw(e).indexOf(a.raw); to = from + a.raw.length; }
        const r = from != null && from >= 0 ? rangeOf(e, from, to) : null;
        const boxes = r ? [...r.getClientRects()].filter((q) => q.width > 1) : [b];
        if (!c.resolved) for (const q of boxes) put("hl", q);
        if (boxes[0]) y = boxes[0].top;
      } else { x = b.left + b.width * a.x - 12; y = b.top + b.height * a.y - 12; }
      while (used.some((u) => Math.abs(u[0] - x) < 36 && Math.abs(u[1] - y) < 20)) x += 38;
      used.push([x, y]); if (y < 50 || y > innerHeight) continue;
      const pin = el("button", "pin" + (c.resolved ? " done" : ""), tagOf(c), (ev) => { ev.stopPropagation(); edit(c, x + 30, y); });
      pin.title = c.text; pin.setAttribute("aria-label", "Comment " + tagOf(c) + ": " + c.text); pin.style.left = Math.max(2, x) + "px"; pin.style.top = y + "px"; marks.append(pin);
    }
  }

  // ---- Writing a comment ----
  function place(e, x, y) { e.style.left = Math.max(8, Math.min(x, innerWidth - e.offsetWidth - 8)) + "px"; e.style.top = Math.max(60, Math.min(y, innerHeight - e.offsetHeight - 8)) + "px"; }
  function close() { box.hidden = true; current = null; }
  function edit(c, x, y) {
    ask.hidden = true; current = c; box.replaceChildren();
    const isNew = !c.id, own = isNew || mine(c), area = el("textarea"), row = el("div", "row");
    box.append(el("div", "quote", c.anchor.quote || c.anchor.label));
    if (!isNew) box.append(el("p", "text", (own ? "Your comment " : "") + tagOf(c) + (c.resolved ? " (resolved)" : "") + (own ? "" : ": " + c.text)));
    if (own) {
      area.value = c.text || ""; area.maxLength = 2000; area.placeholder = "Type your comment"; area.setAttribute("aria-label", "Your comment"); box.append(area);
      const line = el("label", "initials", "Your initials"), who = el("input"); who.maxLength = 5; who.value = c.by || localStorage.getItem(INITIALS) || ""; who.disabled = !isNew; who.autocomplete = "off";
      const trap = el("input", "trap"); trap.tabIndex = -1; trap.autocomplete = "off"; trap.setAttribute("aria-hidden", "true"); trap.name = "website";      // people do not see this box, simple bots fill it in
      line.append(who); box.append(line, trap);
      const save = el("button", "main", isNew ? "Send" : "Save", () => {
        const text = area.value.trim(), by = who.value.trim().toUpperCase(), good = /^\p{L}{1,5}$/u.test(by);
        area.classList.toggle("wrong", !text); who.classList.toggle("wrong", !good);
        if (!text) return area.focus(); if (!good) { who.focus(); return tell("Please type your initials, 1 to 5 letters."); }
        if (isNew) localStorage.setItem(INITIALS, by);
        close(); store("put", { ...c, text, by, website: trap.value });
      });
      row.append(save);
      for (const e of [area, who]) e.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && (e === who || ev.ctrlKey || ev.metaKey)) save.click(); });
    }
    if (c.reply) box.append(el("div", "reply", "Reply from the authors: " + c.reply));
    row.append(el("button", "", own ? "Cancel" : "Close", close));
    if (own && !isNew) { const del = el("button", "", "Delete", () => { if (del.textContent === "Delete") del.textContent = "Delete for good?"; else { close(); store("delete", c); } }); row.append(del); }
    box.append(row);
    if (isNew) box.append(el("p", "note", "Your comment and initials are shown to everyone on this site and stored in a Google Sheet by the IC-MAGE team. Please leave out personal or confidential information."));
    box.hidden = false; place(box, x, y); if (own) area.focus();
  }
  function begin(t, extra, x, y) { edit({ anchor: anchor(t, extra), text: "", by: "", resolved: false, reply: "" }, x, y); }

  // ---- Saving. Every comment is first kept in this browser, then sent. One that could not be sent is tried again later. ----
  // The request is plain text, because a Google script cannot answer the check that browsers make before sending JSON.
  async function call(job) {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...job, browser: job.op === "list" ? localStorage.getItem(BROWSER) || "" : browserKey() }) });
    if (!r.ok) throw new Error(r.status); return r.json();
  }
  let busy = Promise.resolve();
  function store(op, c) {
    if (!c.id) c = { ...c, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), version: VERSION, number: 0, created: new Date().toISOString() };
    unsaved = unsaved.filter((u) => u.comment.id !== c.id).concat({ op, comment: { ...c, changed: new Date().toISOString() } });
    localStorage.setItem(KEEP, JSON.stringify(unsaved)); if (!showing) show(true); else { refresh(); sync(); }
  }
  // "problem" holds the Sheet's reason for refusing a comment, such as a limit. "offline" means that it could not be reached.
  let problem = "", asked = 0;
  const valid = (c) => c && PAGE_ID.test(c.anchor?.page) && typeof c.text === "string" && typeof c.by === "string";
  const sync = () => (busy = busy.then(async () => {
    try {
      let refused = "", answer = null;
      for (const u of [...unsaved]) {
        const a = await call(u); if (!a.ok) { refused = String(a.error); continue; }
        answer = a; unsaved = unsaved.filter((q) => q !== u); localStorage.setItem(KEEP, JSON.stringify(unsaved));
      }
      answer = answer || (await call({ op: "list" })); if (!answer.ok) throw new Error(answer.error); asked = Date.now();
      const now = answer.comments.filter(valid), same = !offline && refused === problem && JSON.stringify(now) === JSON.stringify(comments);
      if (refused && refused !== problem) tell(refused);
      comments = now; offline = false; problem = refused; if (!same) refresh();
    } catch { if (!offline) { offline = true; refresh(); } }
  }));
  // Comments are fetched only after the visitor asks for them. The browser remembers the choice.
  let showing = false;
  function show(on) { showing = on; localStorage.setItem(SHOW, on ? "1" : ""); if (!on) { panel.hidden = true; close(); } refresh(); return on ? sync() : null; }
  function refresh() {
    open.classList.toggle("on", !panel.hidden);
    open.textContent = showing ? "Comments (" + all().filter((c) => !c.resolved).length + ")" + (unsaved.length && (offline || problem) ? " · not sent" : "") : "Show comments";
    if (!panel.hidden) list(); find();
  }

  // ---- The list of all comments ----
  function list() {
    const top = el("div", "top"); top.append(el("button", "link", "Hide comments", () => show(false)), el("button", "link", "Close list", () => { panel.hidden = true; refresh(); }));
    panel.replaceChildren(el("h2", "", "Comments"), top);
    if (problem) panel.append(el("div", "error", problem + " Your comment is kept in this browser."));
    else if (offline) panel.append(el("div", "error", "The comments cannot be reached at the moment. New comments are kept in this browser and sent later."));
    const items = all(); if (!items.length) panel.append(el("p", "", "No comments yet. Select text and press Comment, or use Add comment and click a figure, table or control."));
    let page = null; const here = pageId();
    for (const c of items.sort((a, b) => (b.anchor.page === here) - (a.anchor.page === here) || a.anchor.page.localeCompare(b.anchor.page) || (a.number || 1e9) - (b.number || 1e9))) {
      if (c.anchor.page !== page) panel.append(el("h3", "", pageName((page = c.anchor.page))));
      const d = el("div", "item" + (c.resolved ? " done" : ""));
      d.append(el("div", "quote", c.anchor.quote || c.anchor.label), el("p", "text", tagOf(c) + ": " + c.text)); if (c.reply) d.append(el("div", "reply", "Reply from the authors: " + c.reply));
      const row = el("div", "row"); row.append(el("button", "link", "Go to", () => go(c))); if (c.resolved) row.append(el("span", "small", "Resolved")); if (mine(c)) row.append(el("span", "small", "Yours"));
      if (c.anchor.page === pageId() && places.size && !places.has(c.id)) row.append(el("span", "small", APP ? "Not on the page now. Load your data, or the page has changed." : "Not found. The page has changed."));
      d.append(row); panel.append(d);
    }
  }
  async function go(c) {
    const [file, sub] = c.anchor.page.split("#/");
    if (file !== PAGE) { location.href = new URL(file + "?comment=" + encodeURIComponent(c.id) + (sub != null ? "#/" + sub : ""), ROOT).href; return; }
    if (c.anchor.page !== pageId()) location.hash = "#/" + sub;
    for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 250)); find(); const e = places.get(c.id); if (e) { const to = () => { if (e.isConnected) (shown(e) ? e : [...e.shadowRoot.querySelectorAll("*")].find(shown) || e).scrollIntoView({ block: "center" }); draw(); }; to(); return setTimeout(to, 900); } if (i % 4 === 3) wake(); }
  }
  // Figures load when they come into view.
  const wake = () => { for (const r of roots()) for (const s of r.querySelectorAll(".animate-spin")) if (shown(s)) return s.scrollIntoView({ block: "center" }); };

  // ---- Events ----
  const inside = (ev) => ev.composedPath().includes(host);
  const hit = (ev) => { const path = ev.composedPath(), list = targets(); for (const e of path) if (e.nodeType === 1 && kindOf(e)) return near(list, e); return null; };
  let quiet = 0;
  const tell = (text) => { tip.textContent = text; tip.hidden = false; clearTimeout(quiet); quiet = setTimeout(() => { tip.hidden = !picking; }, 6000); };
  const setPick = (on) => { picking = on; hover = null; pick.classList.toggle("on", on); pick.textContent = on ? "Stop adding" : "Add comment"; pick.setAttribute("aria-pressed", on); clearTimeout(quiet); tip.textContent = "Click a figure, table, control or paragraph. Press Esc to stop."; tip.hidden = !on; ask.hidden = true; draw(); };
  pick.addEventListener("click", () => { close(); setPick(!picking); });
  open.addEventListener("click", () => { if (!showing) { panel.hidden = false; return show(true); } panel.hidden = !panel.hidden; refresh(); });
  let last = 0;
  addEventListener("mousemove", (ev) => { if (!picking || inside(ev) || ev.timeStamp - last < 60) return; last = ev.timeStamp; hover = hit(ev); draw(); }, true);
  for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "dblclick"]) addEventListener(type, (ev) => {
    if (inside(ev)) return;
    if (picking) {
      ev.preventDefault(); ev.stopImmediatePropagation(); if (type !== "click") return;
      const t = hit(ev); if (!t) return; const b = frameOf(t.e), extra = t.kind === "text" ? {} : { x: (ev.clientX - b.left) / b.width, y: (ev.clientY - b.top) / b.height };
      setPick(false); begin(t, extra, ev.clientX + 16, ev.clientY + 8);
    } else if (type === "mousedown") ask.hidden = true;
    else if (type === "mouseup") setTimeout(() => { const s = selected(); if (!s || !box.hidden) return; ask.hidden = false; place(ask, ev.clientX + 6, ev.clientY + 12); });
  }, true);
  ask.addEventListener("mousedown", (ev) => ev.preventDefault());
  ask.addEventListener("click", () => {
    const s = selected(); ask.hidden = true; if (!s) return; const t = near(targets(), s.e); if (!t) return;
    const part = raw(s.e).slice(s.start, s.end), r = rangeOf(s.e, s.start, s.end).getBoundingClientRect();
    begin(t, { start: s.start, end: s.end, raw: part, quote: tidy(part) }, r.left, r.bottom + 10);
  });
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") { if (picking) setPick(false); else if (!box.hidden) close(); } }, true);
  for (const type of ["keydown", "keyup", "keypress", "paste", "copy", "cut"]) host.addEventListener(type, (ev) => ev.stopPropagation());
  let frame = 0; const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
  addEventListener("scroll", soon, true); addEventListener("resize", soon);
  addEventListener("hashchange", () => { close(); ask.hidden = true; setTimeout(find, 300); if (!panel.hidden) setTimeout(list, 350); });
  addEventListener("focus", () => { if (Date.now() - asked > 15000) if (showing) sync(); }); addEventListener("beforeunload", (ev) => { if (current && box.querySelector("textarea")?.value.trim() !== (current.text || "")) ev.preventDefault(); });
  document.body.append(host); refresh();
  // A link from the Sheet, or "Go to" from another page, names the comment to open.
  const wanted = new URLSearchParams(location.search).get("comment");
  if (wanted) { const u = new URL(location.href); u.searchParams.delete("comment"); history.replaceState(null, "", u); }
  if (wanted || localStorage.getItem(SHOW) || unsaved.length) show(true).then(() => { if (!wanted) return; const c = all().find((q) => q.id === wanted); if (c) go(c); else tell("This comment is no longer shown."); });
  setInterval(() => { if (showing) find(); }, 1500); setInterval(() => { if (showing && !document.hidden) sync(); }, 120000);
})();
