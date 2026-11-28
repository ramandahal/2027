/* My Teacher · MT-1-MATH-001 · The Magic of Making Ten — page behaviour.
   Local only: no network, no accounts, no names, no free-text learner data. */
(function () {
  "use strict";
  const MT = window.MakingTen;
  const $ = (id) => document.getElementById(id);
  const GEM = { teal: "teal round gem", gold: "gold diamond gem" };
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

  /* ---------- small DOM helpers (text only, never HTML from data) ---------- */
  function h(tag, props, ...kids) {
    const node = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v === true ? "" : String(v));
    }
    for (const kid of kids) if (kid !== null && kid !== undefined) node.append(kid);
    return node;
  }
  const SVG_NS = "http://www.w3.org/2000/svg";
  function gemSvg(kind) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#gem-" + kind);
    svg.append(use);
    return svg;
  }
  function tell(node, text, tone) {
    node.textContent = text;
    node.className = "feedback" + (tone ? " " + tone : "");
  }

  /* ---------- ten-frame renderer ---------- */
  // cells: 10 × {kind: "teal"|"gold"|null, moved?, count?}
  function renderFrame(host, cells, opts) {
    const active = document.activeElement;
    const focusIndex = host.contains(active) && active.dataset ? active.dataset.index : null;
    const counts = { teal: 0, gold: 0, empty: 0 };
    cells.forEach((c) => counts[c.kind || "empty"]++);
    const grid = h("div", { class: "frame", role: "group", "aria-label": opts.label + ": " + plural(counts.teal, "teal gem", "teal gems") + ", " + plural(counts.gold, "gold gem", "gold gems") + ", " + plural(counts.empty, "empty space", "empty spaces") + "." });
    if (opts.drop) grid.dataset.drop = opts.drop;
    cells.forEach((c, i) => {
      const interactive = typeof opts.onCell === "function";
      const cell = h(interactive ? "button" : "div", { class: "cell" + (c.kind ? "" : " empty") + (c.moved ? " moved" : "") + (c.count ? " counted" : "") + (opts.pop === i ? " gem-pop" : "") });
      cell.dataset.index = String(i);
      if (opts.drop) cell.dataset.drop = opts.drop;
      if (c.count) cell.dataset.count = String(c.count);
      if (c.kind) cell.append(gemSvg(c.kind));
      if (interactive) {
        cell.type = "button";
        const what = c.kind ? GEM[c.kind] + (c.moved ? ", moved here" : "") : "empty";
        const hint = opts.hint ? opts.hint(i, c) : "";
        cell.setAttribute("aria-label", "Space " + (i + 1) + " of 10: " + what + (c.count ? ", counted " + c.count : "") + "." + (hint ? " " + hint : ""));
        cell.addEventListener("click", () => opts.onCell(i, c));
        if (opts.drag && opts.drag(i, c)) cell.dataset.drag = opts.drag(i, c);
      } else {
        cell.setAttribute("aria-hidden", "true");
      }
      grid.append(cell);
    });
    host.replaceChildren(grid);
    if (focusIndex !== null) {
      const again = grid.querySelector('[data-index="' + focusIndex + '"]');
      if (again) again.focus({ preventScroll: true });
    }
  }
  function miniFrame(parts, label) {
    // parts: array of [kind, count]; fills cells in order
    const box = h("span", { class: "mini", role: "img", "aria-label": label });
    const kinds = [];
    for (const [kind, n] of parts) for (let i = 0; i < n; i++) kinds.push(kind);
    for (let i = 0; i < 10; i++) {
      const c = h("i");
      if (kinds[i]) c.append(gemSvg(kinds[i]));
      box.append(c);
    }
    return box;
  }

  /* ---------- pointer drag (mouse, pen and touch); every drag has tap and keyboard equivalents ---------- */
  const ghost = $("drag-ghost");
  const dropHandlers = {};
  const drag = { start: null, active: false, hover: null, suppressUntil: 0, src: null };
  function dropTargetAt(x, y) {
    const t = document.elementFromPoint(x, y);
    return t ? t.closest("[data-drop]") : null;
  }
  function setHover(t) {
    if (drag.hover && drag.hover !== t) drag.hover.classList.remove("drop-hover");
    drag.hover = t;
    if (t && t.classList.contains("cell")) t.classList.add("drop-hover");
  }
  document.addEventListener("pointerdown", (e) => {
    const src = e.target.closest && e.target.closest("[data-drag]");
    if (!src || e.button > 0) return;
    drag.start = { x: e.clientX, y: e.clientY, id: e.pointerId, name: src.dataset.drag, src };
    drag.active = false;
  });
  document.addEventListener("pointermove", (e) => {
    const s = drag.start;
    if (!s || e.pointerId !== s.id) return;
    if (!drag.active && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) { drag.active = true; ghost.hidden = false; }
    if (!drag.active) return;
    e.preventDefault();
    ghost.style.left = e.clientX + "px";
    ghost.style.top = e.clientY + "px";
    setHover(dropTargetAt(e.clientX, e.clientY));
  }, { passive: false });
  function endDrag(e, cancelled) {
    const s = drag.start;
    if (!s || e.pointerId !== s.id) return;
    drag.start = null;
    if (!drag.active) return;
    drag.active = false;
    ghost.hidden = true;
    setHover(null);
    drag.suppressUntil = performance.now() + 500;
    drag.src = s.src;
    if (cancelled) return;
    const target = dropTargetAt(e.clientX, e.clientY);
    const fn = dropHandlers[s.name];
    if (fn) fn(target ? target.dataset.drop : null);
  }
  document.addEventListener("pointerup", (e) => endDrag(e, false));
  document.addEventListener("pointercancel", (e) => endDrag(e, true));
  document.addEventListener("click", (e) => {
    // A finished drag must not also count as a tap on the gem that was dragged.
    if (performance.now() < drag.suppressUntil && drag.src && (drag.src === e.target || drag.src.contains(e.target))) {
      e.stopPropagation(); e.preventDefault(); drag.suppressUntil = 0;
    }
  }, true);

  /* ---------- arrow-key focus movement for TV remotes and keyboards ---------- */
  document.addEventListener("keydown", (e) => {
    const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const d = dirs[e.key];
    if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const cur = document.activeElement;
    if (!cur || !(cur.tagName === "BUTTON" || cur.tagName === "A")) return; // radios and file inputs keep native keys
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestScore = Infinity;
    for (const c of document.querySelectorAll("button:not([disabled]), a[href], input[type=radio]:not([disabled]), .file-button input")) {
      if (c === cur || !c.getClientRects().length) continue;
      const cr = (c.closest(".choice, .file-button") || c).getBoundingClientRect();
      const dx = cr.left + cr.width / 2 - cx, dy = cr.top + cr.height / 2 - cy;
      const along = dx * d[0] + dy * d[1], across = Math.abs(dx * d[1] - dy * d[0]);
      if (along <= 4) continue;
      const score = along + across * 2.5;
      if (score < bestScore) { bestScore = score; best = c; }
    }
    if (best) { e.preventDefault(); best.focus(); (best.closest(".choice, .file-button") || best).scrollIntoView({ block: "nearest", inline: "nearest" }); }
  });

  /* ---------- calm motion ---------- */
  const calmBtn = $("calm");
  function setCalm(on) {
    document.documentElement.classList.toggle("calm", on);
    calmBtn.setAttribute("aria-pressed", String(on));
    calmBtn.textContent = "Calm motion: " + (on ? "on" : "off");
  }
  const prefersCalm = () => document.documentElement.classList.contains("calm") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  setCalm(!!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches));
  calmBtn.addEventListener("click", () => setCalm(calmBtn.getAttribute("aria-pressed") !== "true"));

  /* ---------- narration: on-device voices only, always with a caption ---------- */
  const caption = $("caption"), stopVoice = $("stop-voice");
  let captionTimer = 0;
  function hideCaption() { caption.hidden = true; stopVoice.hidden = true; }
  function localVoice() {
    if (!("speechSynthesis" in window)) return null;
    const vs = speechSynthesis.getVoices().filter((v) => v.localService && /^en([-_]|$)/i.test(v.lang));
    return vs.find((v) => /en[-_]US/i.test(v.lang)) || vs[0] || null;
  }
  if ("speechSynthesis" in window) speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => {});
  function read(text) {
    clearTimeout(captionTimer);
    caption.textContent = text;
    caption.hidden = false;
    stopVoice.hidden = false;
    const voice = localVoice();
    if (!voice) {
      caption.textContent = text + " (Reading aloud is not available on this device, so the words are shown here.)";
      captionTimer = setTimeout(hideCaption, 9000);
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
    u.onend = u.onerror = () => { captionTimer = setTimeout(hideCaption, 1200); };
    speechSynthesis.speak(u);
  }
  stopVoice.addEventListener("click", () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); hideCaption(); });
  document.querySelectorAll(".listen").forEach((b) => b.addEventListener("click", () => read($(b.dataset.read).textContent)));

  /* ---------- passport (lesson-local storage, same shape as the export file) ---------- */
  function loadRecord() {
    try { const raw = localStorage.getItem(MT.STORAGE_KEY); if (raw) return MT.parsePassport(raw); } catch (e) { /* unreadable or blocked storage: start fresh */ }
    return MT.emptyRecord();
  }
  let record = loadRecord();
  let storageOk = true;
  function persist() {
    record = MT.validateRecord(record);
    try { localStorage.setItem(MT.STORAGE_KEY, MT.serializePassport(record)); storageOk = true; }
    catch (e) { storageOk = false; }
    renderMuseum();
    renderCompetencies();
    return storageOk;
  }
  function saveRecord(update) { update(record); return persist(); }

  /* ======================= 1 · Treasure box ======================= */
  const T = { guess: null, gold: 0 };
  const treasureFrame = $("treasure-frame");
  function treasureCells() {
    return Array.from({ length: 10 }, (_, i) => i < 7 ? { kind: "teal" } : i < 7 + T.gold ? { kind: "gold", count: i - 6 } : { kind: null });
  }
  function renderTreasure(pop) {
    const canFill = T.guess !== null && T.gold < 3;
    renderFrame(treasureFrame, treasureCells(), {
      label: "Treasure box", pop,
      onCell: (i, c) => {
        if (T.guess === null) return tell($("treasure-feedback"), "Make a guess first, then fill the box.", "try");
        if (!c.kind) treasureAdd(); else tell($("treasure-feedback"), "That space already has a gem. Fill an empty space.");
      },
      hint: (i, c) => !c.kind && T.guess !== null ? "Press to add a gold gem." : ""
    });
    $("treasure-fill").disabled = !canFill;
  }
  function treasureAdd() {
    if (T.guess === null || T.gold >= 3) return;
    T.gold++;
    renderTreasure(6 + T.gold);
    const fb = $("treasure-feedback");
    if (T.gold < 3) return tell(fb, "7 and " + T.gold + " make " + (7 + T.gold) + ". " + plural(3 - T.gold, "space is", "spaces are") + " still empty.");
    let msg = "7 and 3 make 10! The box is full. ";
    if (T.guess === 3) msg += "You guessed 3, and that matches.";
    else if (T.guess === "unsure") msg += "Now we know how many fill it.";
    else msg += "You guessed " + T.guess + ". We found 3. Guessing helps us think, and now we know.";
    tell(fb, msg, "ok");
  }
  function buildTreasureGuess() {
    const fs = $("treasure-guess");
    fs.querySelectorAll(".choice").forEach((n) => n.remove());
    for (const v of [2, 3, 4, "unsure"]) {
      const input = h("input", { type: "radio", name: "treasure-guess", value: String(v) });
      input.addEventListener("change", () => {
        T.guess = v;
        tell($("treasure-feedback"), v === "unsure" ? "That is okay. Let's find out together. Add gold gems to fill the box." : "You guessed " + v + ". Now fill the box to check.");
        renderTreasure();
      });
      fs.append(h("label", { class: "choice" }, input, h("span", { text: v === "unsure" ? "Not sure" : String(v) })));
    }
  }
  $("treasure-fill").addEventListener("click", treasureAdd);
  $("treasure-reset").addEventListener("click", () => {
    T.guess = null; T.gold = 0; buildTreasureGuess(); renderTreasure();
    tell($("treasure-feedback"), "Fresh start. Make a guess.");
  });

  /* ======================= 2 · Discover ten ======================= */
  let ds = MT.discoverNew(7);
  const D = { guess: null, guessFor: null };
  const found = new Set(record.pairs.map((p) => p[0]));
  const discoverFrame = $("discover-frame");
  function discoverCells() {
    return Array.from({ length: 10 }, (_, i) => ({ kind: i < ds.a ? "teal" : i < ds.a + ds.b ? "gold" : null }));
  }
  function discoverAct(action) {
    const before = ds;
    ds = MT.discoverApply(ds, action);
    if (ds === before) {
      const fb = $("discover-feedback");
      if (action === "addSecond" || action === "addFirst") tell(fb, "The ten-frame is full. Take one away to change it.");
      else if (action === "removeSecond") tell(fb, "There are no gold gems to take away.");
      else tell(fb, "There are no teal gems to take away.");
      return;
    }
    if (action === "addFirst" || action === "removeFirst") { if (ds.b === 0) { D.guess = null; D.guessFor = null; } }
    afterDiscover(action === "addSecond" ? ds.a + ds.b - 1 : action === "addFirst" ? ds.a - 1 : undefined);
  }
  function afterDiscover(pop) {
    renderDiscover(pop);
    const fb = $("discover-feedback");
    if (MT.discoverFull(ds)) {
      const a = ds.a, b = ds.b;
      let msg = a + " and " + b + " make 10! ";
      if (D.guessFor === a && D.guess !== null) msg += D.guess === b ? "Your guess, " + D.guess + ", matches. " : "You guessed " + D.guess + " and found " + b + ". Great checking. ";
      if (found.has(a)) msg += "You already found this way. Try a different number of teal gems.";
      else {
        found.add(a);
        saveRecord((r) => { r.pairs = [...found].sort((x, y) => x - y).map((x) => [x, 10 - x]); });
        msg += "Added to your collection.";
        renderCollection();
        renderBansho();
      }
      tell(fb, msg, "ok");
    } else {
      tell(fb, MT.discoverEmpty(ds) + " more " + (MT.discoverEmpty(ds) === 1 ? "space" : "spaces") + " to fill.");
    }
  }
  function renderDiscover(pop) {
    renderFrame(discoverFrame, discoverCells(), {
      label: "Discover ten-frame", drop: "discover", pop,
      onCell: (i, c) => {
        if (!c.kind) discoverAct("addSecond");
        else if (c.kind === "gold") discoverAct("removeSecond");
        else tell($("discover-feedback"), "To change the teal gems, use the teal + and − buttons.");
      },
      hint: (i, c) => !c.kind ? "Press to add a gold gem." : c.kind === "gold" ? "Press to take away a gold gem." : "",
      drag: (i, c) => c.kind === "gold" ? "discover-gold" : null
    });
    const empty = MT.discoverEmpty(ds);
    $("teal-count").textContent = String(ds.a);
    $("discover-equation").textContent = ds.a + " + " + ds.b + " = " + (ds.a + ds.b) + "  ·  " + plural(empty, "empty space", "empty spaces");
    $("gold-add").disabled = empty === 0;
    $("gold-source").disabled = empty === 0;
    $("gold-remove").disabled = ds.b === 0;
    $("teal-more").disabled = empty === 0;
    $("teal-less").disabled = ds.a === 0;
    $("discover-undo").disabled = ds.history.length === 0;
    $("discover-predict").hidden = !(ds.b === 0 && empty > 0);
    if (!$("discover-predict").hidden && D.guessFor !== ds.a) buildDiscoverGuess();
  }
  function buildDiscoverGuess() {
    const fs = $("discover-guess");
    fs.querySelectorAll(".choice").forEach((n) => n.remove());
    for (let v = 0; v <= 10; v++) {
      const input = h("input", { type: "radio", name: "discover-guess", value: String(v) });
      input.addEventListener("change", () => { D.guess = v; D.guessFor = ds.a; tell($("discover-feedback"), "You guessed " + v + ". Now add gold gems to check."); });
      fs.append(h("label", { class: "choice" }, input, h("span", { text: String(v) })));
    }
    D.guessFor = null; D.guess = null;
  }
  function renderCollection() {
    const ul = $("pair-collection");
    ul.replaceChildren();
    for (let a = 0; a <= 10; a++) {
      const has = found.has(a);
      ul.append(h("li", { class: has ? "found" : "" },
        has ? miniFrame([["teal", a], ["gold", 10 - a]], a + " teal and " + (10 - a) + " gold") : null,
        h("span", { text: " " + a + " + " + (10 - a) }),
        h("span", { class: "state", text: has ? "✓ Found" : "Not yet" })));
    }
    const n = found.size;
    $("pair-summary").textContent = n === 11
      ? "You found all 11 ways! Some are turnarounds, like 3 + 7 and 7 + 3. Counting each turnaround pair once, there are 6 different pairs of numbers."
      : plural(n, "way", "ways") + " found out of 11.";
  }
  $("teal-more").addEventListener("click", () => discoverAct("addFirst"));
  $("teal-less").addEventListener("click", () => discoverAct("removeFirst"));
  $("gold-add").addEventListener("click", () => discoverAct("addSecond"));
  $("gold-source").addEventListener("click", () => discoverAct("addSecond"));
  $("gold-remove").addEventListener("click", () => discoverAct("removeSecond"));
  $("discover-undo").addEventListener("click", () => { ds = MT.discoverUndo(ds); renderDiscover(); tell($("discover-feedback"), "Undone. " + ds.a + " + " + ds.b + "."); });
  $("discover-reset").addEventListener("click", () => { ds = MT.discoverNew(ds.a); D.guessFor = null; renderDiscover(); tell($("discover-feedback"), "Gold gems cleared. " + ds.a + " teal gems are waiting."); });
  $("gold-source").dataset.drag = "discover-new";
  dropHandlers["discover-new"] = (target) => { if (target === "discover") discoverAct("addSecond"); else tell($("discover-feedback"), "Drop the gold gem on the ten-frame."); };
  dropHandlers["discover-gold"] = (target) => { if (target === "tray") discoverAct("removeSecond"); };
  function loadDiscover(a) { ds = MT.discoverNew(a); D.guessFor = null; renderDiscover(); $("discover").scrollIntoView({ block: "start" }); tell($("discover-feedback"), "Practice: " + a + " teal gems. How many gold gems fill the frame?"); }

  /* ======================= 3 · Bridge to twenty ======================= */
  let bs = MT.bridgeNew(8, 6);
  let countOn = null; // array of counts shown on second-frame gems
  const bridges = new Map(); // "a+b" → view
  if (record.bridge) bridges.set(record.bridge.a + "+" + record.bridge.b, record.bridge);
  function bridgeCells() {
    const v = MT.bridgeView(bs);
    const one = Array.from({ length: 10 }, (_, i) => i < bs.a ? { kind: "teal" } : i < v.first ? { kind: "gold", moved: true } : { kind: null });
    const two = Array.from({ length: 10 }, (_, i) => i < v.second ? { kind: "gold", count: countOn ? countOn[i] : 0 } : { kind: null });
    return { one, two, v };
  }
  function story(a, b) {
    if (a === 7 && b === 5) return "Story: 7 passengers ride a train with 10 seats. 5 more passengers are waiting. Fill the train first, then count who is left.";
    if (a === 8 && b === 6) return "Story: 8 gems are in one box and 6 are in another. Fill one box to make ten.";
    return "Story: " + a + " gems are in the first box and " + b + " gems are in the second box.";
  }
  function renderBridge(pop) {
    const { one, two, v } = bridgeCells();
    renderFrame($("bridge-frame-1"), one, {
      label: "First ten-frame", drop: "bridge-1", pop,
      onCell: (i, c) => { if (!c.kind) bridgeAct("move"); else if (c.moved) bridgeAct("back"); else tell($("bridge-feedback"), "Teal gems stay. Move gold gems in from the second frame."); },
      hint: (i, c) => !c.kind ? "Press to move a gold gem here from the second frame." : c.moved ? "Press to move this gem back." : "",
      drag: (i, c) => c.moved ? "bridge-back" : null
    });
    renderFrame($("bridge-frame-2"), two, {
      label: "Second ten-frame", drop: "bridge-2",
      onCell: (i, c) => { if (c.kind) bridgeAct("move"); else tell($("bridge-feedback"), "This space is empty."); },
      hint: (i, c) => c.kind ? "Press to move a gold gem to the first frame." : "",
      drag: (i, c) => c.kind ? "bridge-out" : null
    });
    $("bridge-a-out").textContent = String(bs.a);
    $("bridge-b-out").textContent = String(bs.b);
    $("bridge-a-less").disabled = !MT.bridgeEligible(bs.a - 1, bs.b);
    $("bridge-a-more").disabled = !MT.bridgeEligible(bs.a + 1, bs.b);
    $("bridge-b-less").disabled = !MT.bridgeEligible(bs.a, bs.b - 1);
    $("bridge-b-more").disabled = !MT.bridgeEligible(bs.a, bs.b + 1);
    $("bridge-move").disabled = v.full;
    $("bridge-back").disabled = bs.m === 0;
    $("bridge-undo").disabled = bs.history.length === 0;
    $("bridge-story").textContent = story(bs.a, bs.b);
    $("bridge-status").textContent = "First frame: " + v.first + "  ·  Second frame: " + v.second + "  ·  All gems: " + v.total + (v.full ? "" : "  ·  " + plural(10 - v.first, "space", "spaces") + " to fill");
    $("bridge-equation").textContent = v.full ? v.chain : "";
  }
  function bridgeAct(kind) {
    countOn = null;
    const before = bs;
    bs = kind === "move" ? MT.bridgeMove(bs) : kind === "back" ? MT.bridgeMoveBack(bs) : MT.bridgeUndo(bs);
    const fb = $("bridge-feedback");
    if (bs === before) {
      renderBridge();
      return tell(fb, kind === "move" ? "The first frame is already full." : kind === "back" ? "No moved gems to move back." : "Nothing to undo.");
    }
    const v = MT.bridgeView(bs);
    renderBridge(kind === "move" ? v.first - 1 : undefined);
    if (v.full) {
      tell(fb, "The first frame is full: that is a ten. " + plural(v.second, "gem is", "gems are") + " left over. 10 + " + v.second + " = " + v.total + ".", "ok");
      const key = bs.a + "+" + bs.b;
      if (!bridges.has(key)) { bridges.set(key, { a: bs.a, b: bs.b, moved: bs.m, remainder: v.second, total: v.total }); renderBansho(); }
      if (!record.bridge) saveRecord((r) => { r.bridge = { a: bs.a, b: bs.b, moved: bs.m, remainder: v.second, total: v.total }; });
    } else {
      tell(fb, "Moved " + plural(bs.m, "gem", "gems") + ". The first frame has " + v.first + ". All gems: still " + v.total + ".");
    }
  }
  function newBridge(a, b, note) {
    if (!MT.bridgeEligible(a, b)) return;
    bs = MT.bridgeNew(a, b); countOn = null; renderBridge();
    tell($("bridge-feedback"), note || a + " + " + b + ". The first frame needs " + plural(10 - a, "more gem", "more gems") + " to make ten.");
  }
  $("bridge-move").addEventListener("click", () => bridgeAct("move"));
  $("bridge-back").addEventListener("click", () => bridgeAct("back"));
  $("bridge-undo").addEventListener("click", () => bridgeAct("undo"));
  $("bridge-reset").addEventListener("click", () => newBridge(bs.a, bs.b, "Back to the start: " + bs.a + " + " + bs.b + "."));
  $("bridge-swap").addEventListener("click", () => newBridge(bs.b, bs.a, "Same gems, new order: " + bs.b + " + " + bs.a + ". The total is still " + (bs.a + bs.b) + "."));
  $("bridge-a-less").addEventListener("click", () => newBridge(bs.a - 1, bs.b));
  $("bridge-a-more").addEventListener("click", () => newBridge(bs.a + 1, bs.b));
  $("bridge-b-less").addEventListener("click", () => newBridge(bs.a, bs.b - 1));
  $("bridge-b-more").addEventListener("click", () => newBridge(bs.a, bs.b + 1));
  document.querySelectorAll(".preset").forEach((b) => b.addEventListener("click", () => newBridge(Number(b.dataset.a), Number(b.dataset.b))));
  dropHandlers["bridge-out"] = (target) => { if (target === "bridge-1") bridgeAct("move"); else tell($("bridge-feedback"), "Drop the gem in the first ten-frame."); };
  dropHandlers["bridge-back"] = (target) => { if (target === "bridge-2") bridgeAct("back"); };
  let countTimer = 0;
  $("bridge-counton").addEventListener("click", () => {
    clearTimeout(countTimer);
    const a = bs.a, b = bs.b;
    bs = MT.bridgeNew(a, b);
    const seq = Array.from({ length: b }, (_, i) => a + 1 + i);
    const done = () => { countOn = seq.slice(); renderBridge(); tell($("bridge-feedback"), "Counting on from " + a + ": " + seq.join(", ") + ". The total is " + (a + b) + ", the same as making ten. Both ways work.", "ok"); };
    if (prefersCalm()) return done();
    countOn = [];
    let k = 0;
    const step = () => {
      k++; countOn = seq.slice(0, k); renderBridge();
      tell($("bridge-feedback"), "Counting on from " + a + ": " + seq.slice(0, k).join(", "));
      if (k < b) countTimer = setTimeout(step, 550); else done();
    };
    renderBridge(); countTimer = setTimeout(step, 400);
  });
  function loadBridge(a, b) { newBridge(a, b, "Practice: " + a + " + " + b + ". Move just enough gems to fill the first frame."); $("bridge").scrollIntoView({ block: "start" }); }

  /* ======================= 4 · Compare (bansho) ======================= */
  function renderBansho() {
    const pl = $("bansho-pairs");
    pl.replaceChildren();
    for (const [a, b] of [[7, 3], [6, 4], [5, 5]]) {
      pl.append(h("li", null, miniFrame([["teal", a], ["gold", b]], a + " and " + b), h("span", { text: a + " + " + b + " = 10" + (a !== b ? "   and   " + b + " + " + a + " = 10" : "") })));
    }
    const extra = [...found].filter((a) => ![7, 6, 5, 3, 4].includes(a)).sort((x, y) => x - y);
    for (const a of extra) pl.append(h("li", null, miniFrame([["teal", a], ["gold", 10 - a]], a + " and " + (10 - a)), h("span", { text: a + " + " + (10 - a) + " = 10 (you found this)" })));
    pl.append(h("li", null, h("span", { text: "Zero counts too: 0 + 10 = 10 and 10 + 0 = 10." })));
    const bl = $("bansho-bridges");
    bl.replaceChildren();
    if (!bridges.size) bl.append(h("li", null, h("span", { text: "Fill a first frame in Bridge to twenty to add a bridge here." })));
    for (const br of bridges.values()) {
      bl.append(h("li", null,
        miniFrame([["teal", br.a], ["gold", br.moved]], "A full ten: " + br.a + " teal and " + br.moved + " gold"),
        miniFrame([["gold", br.remainder]], br.remainder + " left over"),
        h("span", { text: br.a + " + " + br.b + " = 10 + " + br.remainder + " = " + br.total })));
    }
  }
  (function buildReflectPractice() {
    const fs = $("reflect-practice");
    const opts = [
      ["fill", "Fill ten first", "Filling ten first is a great way: 8 + 2 makes 10, then 4 more makes 14."],
      ["count", "Count on", "Counting on works too: 9, 10, 11, 12, 13, 14. Try making ten next time and compare."],
      ["more", "I need more practice", "That is okay. Learning takes practice. Try 8 + 6 again in Bridge to twenty."]
    ];
    for (const [id, label, reply] of opts) {
      const input = h("input", { type: "radio", name: "reflect-practice", value: id });
      input.addEventListener("change", () => {
        tell($("reflect-feedback"), reply);
        if (id === "more") $("reflect-feedback").append(" ", h("button", { type: "button", text: "Practice 8 + 6", onclick: () => loadBridge(8, 6) }));
      });
      fs.append(h("label", { class: "choice" }, input, h("span", { text: label })));
    }
  })();

  /* ======================= 5 · Mastery ======================= */
  const COMP = {
    knowledge: { title: "Number detective", what: "Find the missing partner of ten." },
    application: { title: "Build a ten", what: "Fill ten-frames with the right number of gems." },
    problemSolving: { title: "Bridge stories", what: "Move gems to fill ten, then find what is left and the total." },
    reflection: { title: "Explain the idea", what: "Choose the best explanation and the matching picture." }
  };
  const attempts = { knowledge: 0, application: 0, problemSolving: 0, reflection: 0 };
  const lastKeys = { knowledge: [], application: [], problemSolving: [], reflection: [] };
  let active = null;

  function renderCompetencies() {
    const ul = $("competency-list");
    ul.replaceChildren();
    for (const kind of MT.COMPETENCIES) {
      const done = record.competencies[kind];
      ul.append(h("li", { class: done ? "done" : "" },
        h("strong", { text: COMP[kind].title }),
        h("span", { class: "badge", text: done ? "✓ Mastered" : "Not yet" }),
        h("span", { text: COMP[kind].what }), h("br"),
        h("button", { type: "button", class: done ? "" : "primary", text: done ? "Play again" : attempts[kind] ? "Try with new questions" : "Start", onclick: () => startForm(kind) })));
    }
    $("certificate").disabled = !MT.isMastered(record);
  }

  function radioGroup(name, legend, values, render, onPick) {
    const fs = h("fieldset", { class: "choices" }, h("legend", { text: legend }));
    for (const v of values) {
      const input = h("input", { type: "radio", name, value: String(v.id !== undefined ? v.id : v) });
      input.addEventListener("change", () => onPick(v.id !== undefined ? v.id : v));
      fs.append(h("label", { class: "choice" + (v.id !== undefined && v.tens !== undefined ? " diagram" : "") }, input, render(v)));
    }
    return fs;
  }

  function startForm(kind) {
    const form = MT.buildForm(kind, attempts[kind], lastKeys[kind]);
    active = { kind, form, responses: form.items.map(() => null), states: [], submitted: false };
    const area = $("form-area");
    area.hidden = false;
    area.replaceChildren(h("h3", { text: COMP[kind].title }), h("p", { class: "note", text: "No hints during the challenge. Answer every question, then press I am finished." }));
    form.items.forEach((item, i) => area.append(renderItem(kind, item, i)));
    area.append(h("div", { class: "tools" }, h("button", { type: "button", class: "primary", id: "form-submit", text: "I am finished", onclick: submitForm })));
    tell($("mastery-feedback"), "");
    area.querySelector("h3").setAttribute("tabindex", "-1");
    area.querySelector("h3").focus();
  }

  function renderItem(kind, item, i) {
    const box = h("div", { class: "item", "data-item": i });
    const n = i + 1;
    if (kind === "knowledge") {
      box.append(h("p", { text: n + ". There are " + item.a + " teal gems. How many more gems make 10?" }),
        miniFrame([["teal", item.a]], item.a + " teal gems and " + (10 - item.a) + " empty spaces"),
        radioGroup("k" + i, "Missing partner", Array.from({ length: 11 }, (_, v) => v), (v) => h("span", { text: String(v) }), (v) => { active.responses[i] = v; }));
    } else if (kind === "application") {
      let st = MT.discoverNew(item.a);
      active.responses[i] = 0;
      const frame = h("div", { class: "frame-wrap" });
      const draw = () => renderFrame(frame, Array.from({ length: 10 }, (_, k) => ({ kind: k < st.a ? "teal" : k < st.a + st.b ? "gold" : null })), {
        label: "Challenge ten-frame " + n,
        onCell: (k, c) => { if (active.submitted) return; if (!c.kind) act("addSecond"); else if (c.kind === "gold") act("removeSecond"); },
        hint: (k, c) => !c.kind ? "Press to add a gold gem." : c.kind === "gold" ? "Press to take away a gold gem." : ""
      });
      const act = (a) => { if (active.submitted) return; st = MT.discoverApply(st, a); active.responses[i] = st.b; draw(); };
      draw();
      box.append(h("p", { text: n + ". This ten-frame has " + item.a + " teal gems. Add gold gems to make exactly 10." }), frame,
        h("div", { class: "tools" },
          h("button", { type: "button", class: "lock", text: "Add a gold gem", onclick: () => act("addSecond") }),
          h("button", { type: "button", class: "lock", text: "Take away a gold gem", onclick: () => act("removeSecond") })));
    } else if (kind === "problemSolving") {
      let st = MT.bridgeNew(item.a, item.b);
      const resp = { moved: 0, leftover: null, total: null };
      active.responses[i] = null;
      const sync = () => { active.responses[i] = resp.leftover === null || resp.total === null ? null : { moved: st.m, leftover: resp.leftover, total: resp.total }; };
      const f1 = h("div", { class: "frame-wrap" }), f2 = h("div", { class: "frame-wrap" });
      const draw = () => {
        const v = MT.bridgeView(st);
        renderFrame(f1, Array.from({ length: 10 }, (_, k) => k < st.a ? { kind: "teal" } : k < v.first ? { kind: "gold", moved: true } : { kind: null }), {
          label: "Story " + n + " first ten-frame",
          onCell: (k, c) => { if (!c.kind) act("move"); else if (c.moved) act("back"); },
          hint: (k, c) => !c.kind ? "Press to move a gem here." : c.moved ? "Press to move this gem back." : ""
        });
        renderFrame(f2, Array.from({ length: 10 }, (_, k) => ({ kind: k < v.second ? "gold" : null })), {
          label: "Story " + n + " second ten-frame",
          onCell: (k, c) => { if (c.kind) act("move"); },
          hint: (k, c) => c.kind ? "Press to move this gem to the first frame." : ""
        });
      };
      const act = (a) => { if (active.submitted) return; st = a === "move" ? MT.bridgeMove(st) : MT.bridgeMoveBack(st); draw(); sync(); };
      draw();
      const s = item.story;
      box.append(h("p", { text: n + ". " + item.a + " " + s.first + ". " + item.b + " " + s.second + ". Move " + s.unit + " to fill the first ten." }),
        h("div", { class: "board two" }, h("div", null, h("p", { class: "frame-title", text: "First ten-frame" }), f1), h("div", null, h("p", { class: "frame-title", text: "Second ten-frame" }), f2)),
        h("div", { class: "tools" },
          h("button", { type: "button", class: "lock", text: "Move one gem", onclick: () => act("move") }),
          h("button", { type: "button", class: "lock", text: "Move one back", onclick: () => act("back") })),
        radioGroup("pl" + i, "How many are left over in the second frame?", item.leftoverChoices, (v) => h("span", { text: String(v) }), (v) => { resp.leftover = v; sync(); }),
        radioGroup("pt" + i, "How many " + s.unit + " in all?", item.totalChoices, (v) => h("span", { text: String(v) }), (v) => { resp.total = v; sync(); }));
    } else {
      const resp = { explanation: null, diagram: null };
      const sync = () => { active.responses[i] = resp.explanation && resp.diagram ? { explanation: resp.explanation, diagram: resp.diagram } : null; };
      box.append(h("p", { text: n + ". Think about " + item.a + " + " + item.b + "." }),
        radioGroup("re" + i, "Which is the best way to use making ten?", item.explanations, (v) => h("span", { text: v.text }), (v) => { resp.explanation = v; sync(); }),
        radioGroup("rd" + i, "Which picture matches " + item.a + " + " + item.b + "?", item.diagrams, (d) => {
          const parts = [];
          for (let t = 0; t < d.tens; t++) parts.push(miniFrame([["teal", item.a], ["gold", 10 - item.a]], "a full ten"));
          parts.push(miniFrame([["gold", d.ones]], d.ones + " more"));
          const eq = (d.tens === 2 ? "10 + 10 + " : "10 + ") + d.ones + " = " + d.total;
          return h("span", null, h("span", null, ...parts), h("span", { text: eq }));
        }, (v) => { resp.diagram = v; sync(); }));
    }
    return box;
  }

  function answerText(kind, item) {
    if (kind === "knowledge") return item.a + " and " + item.answer + " make 10.";
    if (kind === "application") return item.a + " teal and " + item.answer + " gold fill the frame.";
    if (kind === "problemSolving") return "Move " + item.move + " to make ten, " + item.leftover + " left over, " + item.total + " in all.";
    return "Move just enough to fill ten, then count the leftovers: 10 + " + item.leftover + " = " + item.total + ".";
  }

  function submitForm() {
    if (!active || active.submitted) return;
    const { kind, form } = active;
    const score = MT.scoreForm(form, active.responses);
    if (!score) return tell($("mastery-feedback"), "Please answer every question first. Then press I am finished.", "try");
    active.submitted = true;
    const area = $("form-area");
    area.querySelectorAll("input").forEach((x) => { x.disabled = true; });
    area.querySelectorAll("button.lock, .cell").forEach((x) => { x.disabled = true; });
    $("form-submit").remove();
    form.items.forEach((item, i) => {
      const ok = score.results[i];
      area.querySelector('[data-item="' + i + '"]').append(h("p", { class: "item-result " + (ok ? "ok" : "try"), text: ok ? "✓ Correct. " + answerText(kind, item) : "Not yet. " + answerText(kind, item) }));
    });
    attempts[kind]++;
    lastKeys[kind] = form.items.map((it) => MT.itemKey(kind, it));
    const tools = h("div", { class: "tools" });
    if (score.passed) {
      const wasMastered = MT.isMastered(record);
      const saved = saveRecord((r) => { r.competencies[kind] = true; });
      let msg = "You mastered " + COMP[kind].title + "! ";
      if (!wasMastered && MT.isMastered(record)) msg = "You mastered all four challenges. You are a Junior Number Detective! Your certificate is ready in My museum. ";
      if (!saved) msg += "This device could not save it, so export your passport to keep it.";
      tell($("mastery-feedback"), msg, "ok");
    } else {
      const missed = form.items.filter((_, i) => !score.results[i]);
      tell($("mastery-feedback"), "Not yet, and that is how we learn. Practice a little, then try again with new questions.", "try");
      const m = missed[0];
      if (kind === "knowledge" || kind === "application") tools.append(h("button", { type: "button", text: "Practice " + m.a + " + ? = 10", onclick: () => loadDiscover(m.a) }));
      else tools.append(h("button", { type: "button", text: "Practice " + m.a + " + " + m.b, onclick: () => loadBridge(m.a, m.b) }));
    }
    tools.append(h("button", { type: "button", class: score.passed ? "" : "primary", text: "Try with new questions", onclick: () => startForm(kind) }));
    area.append(tools);
    renderCompetencies();
  }

  /* ======================= 6 · Museum, certificate, passport ======================= */
  function renderMuseum() {
    const g = $("gallery");
    g.replaceChildren();
    if (!record.pairs.length && !record.bridge) g.append(h("p", { class: "note", text: "Your gallery is empty. Fill a ten-frame in Discover ten to add your first treasure." }));
    for (const [a, b] of record.pairs) g.append(h("figure", null, miniFrame([["teal", a], ["gold", b]], a + " teal and " + b + " gold"), h("figcaption", { text: a + " + " + b + " = 10" })));
    if (record.bridge) {
      const br = record.bridge;
      g.append(h("figure", null, miniFrame([["teal", br.a], ["gold", br.moved]], "a full ten"), " ", miniFrame([["gold", br.remainder]], br.remainder + " left over"),
        h("figcaption", { text: "My bridge: " + br.a + " + " + br.b + " = 10 + " + br.remainder + " = " + br.total })));
    }
    const done = MT.COMPETENCIES.filter((c) => record.competencies[c]).map((c) => COMP[c].title);
    $("passport-status").textContent = (MT.isMastered(record) ? "Mastered: The Magic of Making Ten. " : "Challenges mastered: " + (done.length ? done.join(", ") : "none yet") + ". ") +
      plural(record.pairs.length, "treasure", "treasures") + " in the gallery." + (storageOk ? "" : " This device is not saving right now; use Export passport to keep your progress.");
  }

  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = h("a", { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function svgFrame(x, y, parts, w) {
    const kinds = [];
    for (const [k, n] of parts) for (let i = 0; i < n; i++) kinds.push(k);
    const c = w / 5;
    let s = '<rect x="' + x + '" y="' + y + '" width="' + (w + 8) + '" height="' + (2 * c + 8) + '" rx="8" fill="#8a5a2e"/>';
    for (let i = 0; i < 10; i++) {
      const cx = x + 4 + (i % 5) * c, cy = y + 4 + Math.floor(i / 5) * c;
      s += '<rect x="' + (cx + 2) + '" y="' + (cy + 2) + '" width="' + (c - 4) + '" height="' + (c - 4) + '" rx="4" fill="#f6faf9"/>';
      if (kinds[i] === "teal") s += '<circle cx="' + (cx + c / 2) + '" cy="' + (cy + c / 2) + '" r="' + (c * 0.36) + '" fill="#1f9e94" stroke="#063b38" stroke-width="2"/>';
      if (kinds[i] === "gold") { const m = c / 2, r = c * 0.4; s += '<polygon points="' + [[cx + m, cy + m - r], [cx + m + r, cy + m], [cx + m, cy + m + r], [cx + m - r, cy + m]].map((p) => p.join(",")).join(" ") + '" fill="#e0a21b" stroke="#5c3b02" stroke-width="2"/>'; }
    }
    return s;
  }
  $("gallery-download").addEventListener("click", () => {
    const items = record.pairs.length + (record.bridge ? 1 : 0);
    const rows = Math.max(1, Math.ceil(items / 3));
    const H = 140 + rows * 170;
    let s = '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="' + H + '" viewBox="0 0 1000 ' + H + '"><rect width="1000" height="' + H + '" fill="#f7f3e7"/><g font-family="sans-serif" fill="#15394e"><text x="500" y="60" font-size="34" text-anchor="middle">Ten-Frame Treasure Gallery</text><text x="500" y="100" font-size="18" text-anchor="middle">My Teacher · The Magic of Making Ten · anonymous local record</text>';
    let k = 0;
    const place = () => { const col = k % 3, row = Math.floor(k / 3); k++; return [40 + col * 320, 130 + row * 170]; };
    for (const [a, b] of record.pairs) { const [x, y] = place(); s += svgFrame(x, y, [["teal", a], ["gold", b]], 240) + '<text x="' + (x + 124) + '" y="' + (y + 135) + '" font-size="22" text-anchor="middle">' + a + " + " + b + " = 10</text>"; }
    if (record.bridge) { const br = record.bridge, [x, y] = place(); s += svgFrame(x, y, [["teal", br.a], ["gold", br.moved]], 120) + svgFrame(x + 140, y, [["gold", br.remainder]], 120) + '<text x="' + (x + 130) + '" y="' + (y + 135) + '" font-size="20" text-anchor="middle">' + br.a + " + " + br.b + " = 10 + " + br.remainder + " = " + br.total + "</text>"; }
    if (!items) s += '<text x="500" y="200" font-size="22" text-anchor="middle">No treasures yet.</text>';
    download("ten-frame-treasure-gallery.svg", s + "</g></svg>", "image/svg+xml");
  });
  $("certificate").addEventListener("click", () => {
    if (!MT.isMastered(record)) return;
    download("my-teacher-junior-number-detective.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700"><rect width="1000" height="700" fill="#f7f3e7"/><rect x="30" y="30" width="940" height="640" rx="20" fill="none" stroke="#176b70" stroke-width="5"/><g text-anchor="middle" fill="#15394e" font-family="sans-serif"><text x="500" y="130" font-size="28">BillionPrompts.ai · My Teacher</text><text x="500" y="230" font-size="54">Junior Number Detective</text><text x="500" y="310" font-size="32">The Magic of Making Ten</text><text x="500" y="370" font-size="22">Partners of ten and making ten to add within 20</text></g>' + svgFrame(260, 400, [["teal", 7], ["gold", 3]], 220) + svgFrame(510, 400, [["gold", 4]], 220) + '<g text-anchor="middle" fill="#15394e" font-family="sans-serif"><text x="500" y="590" font-size="22">Learn · Build · Discover · Enjoy · Master</text><text x="500" y="630" font-size="18">Anonymous learning achievement · Local record</text></g></svg>', "image/svg+xml");
  });
  $("passport-export").addEventListener("click", () => download("my-teacher-making-ten-passport.json", MT.serializePassport(record), "application/json"));
  $("passport-import").addEventListener("change", async () => {
    const input = $("passport-import"), file = input.files && input.files[0];
    const status = $("passport-status");
    try {
      if (!file || file.size > MT.MAX_IMPORT_BYTES) throw new Error("size");
      const incoming = MT.parsePassport(await file.text());
      record = MT.mergeRecords(record, incoming);
      for (const [a] of record.pairs) found.add(a);
      if (record.bridge && !bridges.size) bridges.set(record.bridge.a + "+" + record.bridge.b, record.bridge);
      const saved = persist();
      renderCollection(); renderBansho();
      status.textContent = (saved ? "Passport imported. " : "Imported for this visit only; this device is not saving. ") + status.textContent;
    } catch (e) {
      status.textContent = "This file could not be imported. Please choose a My Teacher Making Ten passport file.";
    }
    input.value = "";
  });
  $("passport-reset").addEventListener("click", () => { $("reset-confirm").hidden = false; $("reset-no").focus(); });
  $("reset-no").addEventListener("click", () => { $("reset-confirm").hidden = true; $("passport-reset").focus(); });
  $("reset-yes").addEventListener("click", () => {
    record = MT.emptyRecord(); found.clear(); bridges.clear();
    try { localStorage.removeItem(MT.STORAGE_KEY); } catch (e) { /* ignore */ }
    for (const k of MT.COMPETENCIES) { attempts[k] = 0; lastKeys[k] = []; }
    active = null; $("form-area").hidden = true; $("form-area").replaceChildren();
    $("reset-confirm").hidden = true;
    renderMuseum(); renderCompetencies(); renderCollection(); renderBansho();
    $("passport-status").textContent = "This lesson's record was erased from this device. " + $("passport-status").textContent;
    $("passport-reset").focus();
  });

  /* ---------- first paint ---------- */
  buildTreasureGuess();
  renderTreasure();
  renderDiscover();
  renderCollection();
  renderBridge();
  renderBansho();
  renderCompetencies();
  renderMuseum();
})();
