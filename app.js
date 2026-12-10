/* VaccinQuiz – en modul i taget. Lär dig (Quizlet-likt), prov per modul, spårning i localStorage. */
(() => {
  const $app = document.getElementById("app");
  const KEY = "vaccinquiz.v1"; // samma nyckel som tidigare version → gammal framgång finns kvar
  const MASTER = 2; // rätt i rad för att en fråga ska "sitta"
  const AUTO_MS = 650; // fördröjning innan nästa fråga efter rätt svar

  // ---------- Lagring ----------
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  store.stats ||= {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const st = (id) => (store.stats[id] ||= { r: 0, w: 0, s: 0 });

  // ---------- Hjälpare ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const hash = (s) => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h.toString(36); };

  // ---------- Frågor och moduler ----------
  const topicMod = {};
  MODULES.forEach((m) => m.topics.forEach((t) => (topicMod[t] = m.key)));
  const HIST = { key: "hist", nr: "", namn: "Historik & statistik", steg: "Övrigt" };
  const ALLMODS = [...MODULES, HIST];
  const MOD = Object.fromEntries(ALLMODS.map((m) => [m.key, m]));

  const ITEMS = [
    ...QUESTIONS.map((q) => ({ id: q.id, type: "mcq", mod: isHist(q.q) ? "hist" : topicMod[q.topic], q: q.q, answer: q.correct, wrong: q.wrong, expl: q.expl, page: q.page })),
    ...namnFragor().map((n) => ({ ...n, type: "mcq", mod: "namn" })),
    ...FALL.map(([mod, q, a]) => ({ id: "f" + hash(q), type: "card", mod, q: q.replace(/^FALL:\s*/, ""), answer: a })),
  ];
  const itemsOf = (key) => {
    const list = MOD[key]?.allaFall ? ITEMS.filter((i) => i.type === "card") : ITEMS.filter((i) => i.mod === key);
    return [...list.filter((i) => i.type === "mcq"), ...list.filter((i) => i.type === "card")];
  };
  const state = (i) => { const s = store.stats[i.id]; return !s ? "new" : s.s >= MASTER ? "done" : "learn"; };
  const count = (list) => { const c = { new: 0, learn: 0, done: 0 }; list.forEach((i) => c[state(i)]++); return c; };
  const missed = (i) => (store.stats[i.id]?.w || 0) > 0 && state(i) !== "done";
  const modDone = (key) => { const l = itemsOf(key); return l.length > 0 && l.every((i) => state(i) === "done"); };
  const modLabel = (m) => (m.nr ? `${m.nr}. ` : "") + m.namn;
  const segBar = (c, n) => `<div class="seg" role="img" aria-label="${c.done} sitter, ${c.learn} pågår, ${c.new} nya"><i class="d" style="width:${(c.done / n) * 100}%"></i><i class="l" style="width:${(c.learn / n) * 100}%"></i></div>`;
  const figBlock = (key, open = false) => (FIGURES[key] ? `<details class="figwrap"${open ? " open" : ""}><summary>Visa översiktsbild</summary>${renderFigure(key)}</details>` : "");

  // Egen bekräftelsedialog (confirm() fungerar inte i alla inbäddade miljöer)
  function ask(msg, ok = "OK") {
    return new Promise((res) => {
      const o = document.createElement("div");
      o.className = "dlg";
      o.innerHTML = `<div class="card" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="row end"><button class="ghost" data-v="0">Avbryt</button><button class="primary" data-v="1">${esc(ok)}</button></div></div>`;
      const done = (v) => { document.removeEventListener("keydown", onKey, true); o.remove(); res(v); };
      const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); done(false); } };
      o.querySelectorAll("button").forEach((b) => (b.onclick = () => done(b.dataset.v === "1")));
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(o);
      o.querySelector(".primary").focus();
    });
  }

  let session = null, keyHandler = null, timer = null;
  const setKeys = (fn) => { if (keyHandler) document.removeEventListener("keydown", keyHandler); keyHandler = fn; if (fn) document.addEventListener("keydown", fn); };
  const clearTimer = () => { clearTimeout(timer); timer = null; };
  const top = () => window.scrollTo(0, 0);

  // ---------- Startsida ----------
  function home(scrollTo) {
    setKeys(null); clearTimer(); session = null;
    const mods = MODULES;
    const doneMods = mods.filter((m) => modDone(m.key)).length;
    const allItems = ITEMS.filter((i) => i.mod !== "hist");
    const tot = count(allItems);
    const last = store.last && MOD[store.last] && !modDone(store.last) ? MOD[store.last] : null;
    const miss = ITEMS.filter(missed);

    const row = (m) => {
      const list = itemsOf(m.key), c = count(list), n = list.length, done = c.done === n;
      const mcq = list.filter((i) => i.type === "mcq").length, card = n - mcq;
      const parts = [mcq ? `${mcq} fakta` : "", card ? `${card} fall` : ""].filter(Boolean).join(" + ");
      const btn = done ? "Repetera" : c.new === n ? "Starta" : "Fortsätt";
      return `<div class="mod${done ? " done" : ""}" id="m-${m.key}">
        <span class="box" aria-hidden="true">${done ? "✓" : ""}</span>
        <div class="mi"><div class="t">${esc(modLabel(m))}</div>
          <div class="s">${parts} · <b class="ok">${c.done} sitter</b>${c.learn ? ` · <b class="lr">${c.learn} pågår</b>` : ""}${c.new ? ` · ${c.new} nya` : ""}</div>
          ${segBar(c, n)}
          <div class="links">${FIGURES[m.key] ? `<button class="link" data-fig="${m.key}" aria-expanded="false">Översiktsbild</button>` : ""}${mcq ? `<button class="link" data-test="${m.key}">Prov</button>` : ""}</div>
        </div>
        <button class="primary go" data-go="${m.key}">${btn}</button>
        <div class="figslot" id="f-${m.key}" hidden></div>
      </div>`;
    };
    let list = "", lastSteg = "";
    for (const m of mods) { if (m.steg !== lastSteg) { list += `<h2>${esc(m.steg)}</h2>`; lastSteg = m.steg; } list += row(m); }

    $app.innerHTML = `
      <section class="hero"><div class="wrap">
        <h1>Vaccinologi, en modul i taget</h1>
        <p>Lär dig grunderna först, sedan ett vaccin i taget, därefter de särskilda patientgrupperna och sist de blandade fallen. Varje modul har först faktafrågor och sedan fallfrågor om samma ämne.</p>
        <p>Tryck <b>Starta</b> på en modul. En fråga sitter när du svarat rätt två gånger i rad, och modulen bockas av när alla dess frågor sitter.</p>
        <div class="meter"><div class="bar"><i style="width:${pct(doneMods, mods.length)}%"></i></div><b>${doneMods} av ${mods.length} moduler klara</b></div>
        <p class="small">${tot.done} av ${allItems.length} frågor sitter · ${tot.learn} pågår</p>
        ${last ? `<button class="primary hero-go" data-go="${last.key}">Fortsätt: ${esc(modLabel(last))}</button>` : ""}
      </div></section>
      <div class="wrap list">${list}
        <h2>Övrigt</h2>
        ${row(HIST)}
        <div class="extra">
          <button class="ghost" id="rev" ${miss.length ? "" : "disabled"}>Repetera alla felsvar (${miss.length})</button>
          <button class="ghost" id="mix">Slumpat prov: 20 frågor</button>
          <button class="link" id="reset">Nollställ all framgång</button>
        </div>
      </div>`;

    $app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => startLearn(b.dataset.go)));
    $app.querySelectorAll("[data-test]").forEach((b) => (b.onclick = () => startTest(shuffle(itemsOf(b.dataset.test).filter((i) => i.type === "mcq")), MOD[b.dataset.test].namn)));
    $app.querySelectorAll("[data-fig]").forEach((b) => (b.onclick = () => {
      const slot = document.getElementById("f-" + b.dataset.fig), open = slot.hidden;
      if (open && !slot.innerHTML) slot.innerHTML = renderFigure(b.dataset.fig);
      slot.hidden = !open; b.setAttribute("aria-expanded", open); b.textContent = open ? "Dölj översiktsbild" : "Översiktsbild";
    }));
    $app.querySelector("#rev").onclick = () => startLearn(null, miss, "Repetera felsvar");
    $app.querySelector("#mix").onclick = () => startTest(shuffle(ITEMS.filter((i) => i.type === "mcq" && i.mod !== "hist")).slice(0, 20), "Slumpat prov");
    $app.querySelector("#reset").onclick = async () => { if (await ask("Nollställa all sparad framgång?", "Nollställ")) { store.stats = {}; delete store.last; save(); home(); } };
    if (scrollTo) document.getElementById("m-" + scrollTo)?.scrollIntoView({ block: "center" }); else top();
  }

  // ---------- Lär dig ----------
  function startLearn(key, pool, title) {
    let review = false;
    if (key) {
      const all = itemsOf(key);
      pool = all.filter((i) => state(i) !== "done");
      if (!pool.length) { pool = all; review = true; }
      title = modLabel(MOD[key]);
      store.last = key; save();
    }
    if (!pool.length) return home();
    const need = (i) => (review ? 1 : Math.max(1, MASTER - (store.stats[i.id]?.s || 0)));
    const ordered = [...shuffle(pool.filter((i) => i.type === "mcq")), ...shuffle(pool.filter((i) => i.type === "card"))];
    session = { key, title, review, total: pool.length, queue: ordered.map((i) => ({ i, need: need(i), got: 0 })), done: 0, right: 0, wrong: 0, missed: new Set() };
    learnNext();
  }

  function head(s) {
    return `<div class="qhead"><button class="link" id="quit">✕ Avsluta</button><div class="bar"><i style="width:${pct(s.done, s.total)}%"></i></div><span class="cnt">${s.done}/${s.total}</span></div>`;
  }

  function record(item, ok) {
    const s = session, r = st(item.i.id);
    s.queue.shift();
    if (ok) {
      r.r++; r.s++; s.right++; item.got++;
      if (item.got < item.need) s.queue.splice(Math.min(s.queue.length, 4), 0, item); else s.done++;
    } else {
      r.w++; r.s = 0; s.wrong++; s.missed.add(item.i.id);
      item.need = s.review ? 1 : MASTER; item.got = 0;
      s.queue.splice(Math.min(s.queue.length, 3), 0, item);
    }
    save();
  }

  function learnNext() {
    clearTimer();
    const s = session;
    if (!s.queue.length) return learnDone();
    const item = s.queue[0], q = item.i;
    const tag = `<span class="qtag">${esc(MOD[q.mod]?.namn || "")}${q.type === "card" ? " · fall" : ""}</span>`;
    if (q.type === "card") return showCard(item, tag);

    const opts = shuffle([{ t: q.answer, ok: true }, ...q.wrong.map((t) => ({ t, ok: false }))]);
    $app.innerHTML = `<div class="wrap quiz">${head(s)}
      <div class="card">${tag}<p class="qtext">${esc(q.q)}</p>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
        <div id="fb"></div>
        <p class="hint">Tryck 1–4 för att svara. Rätt svar går direkt vidare.</p>
      </div></div>`;
    $app.querySelector("#quit").onclick = () => home(s.key);
    let answered = false;
    const answer = (i) => {
      if (answered) return; answered = true;
      const o = opts[i];
      $app.querySelectorAll(".opt").forEach((b, j) => { b.disabled = true; b.classList.add(opts[j].ok ? "ok" : j === i ? "bad" : "dim"); });
      record(item, o.ok);
      if (o.ok) {
        $app.querySelector("#fb").innerHTML = `<div class="flash ok">✓ Rätt!</div>`;
        timer = setTimeout(learnNext, AUTO_MS);
        setKeys(null);
        return;
      }
      $app.querySelector("#fb").innerHTML = `<div class="fb bad">
        <b class="h">✗ Inte riktigt</b>
        <div>Rätt svar: <b>${esc(q.answer)}</b></div>
        ${q.expl ? `<div class="ex">${esc(q.expl)}</div>` : ""}
        ${q.page ? `<div class="pg">Lathunden s. ${q.page}</div>` : ""}
        ${figBlock(q.mod)}
        <button class="primary cont" id="cont">Fortsätt</button>
        <p class="hint">Tryck var som helst eller Enter för att fortsätta</p></div>`;
      continueOnTap();
    };
    $app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => answer(+b.dataset.i)));
    setKeys((e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey && /^[1-4]$/.test(e.key)) answer(+e.key - 1); });
    top();
  }

  // Efter fel svar: tryck var som helst (utom på översiktsbilden) för nästa fråga
  function continueOnTap() {
    const go = (e) => {
      const t = e && e.target.closest ? e.target : null;
      if (t && t.closest("#quit")) { document.removeEventListener("click", go, true); setKeys(null); return; }
      if (t && t.closest(".figwrap, a")) return;
      document.removeEventListener("click", go, true); setKeys(null); learnNext();
    };
    setTimeout(() => document.addEventListener("click", go, true), 0);
    setKeys((e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); go(); } });
  }

  function showCard(item, tag) {
    const s = session, q = item.i;
    $app.innerHTML = `<div class="wrap quiz">${head(s)}
      <div class="card">${tag}<p class="qtext">${esc(q.q)}</p>
        <div id="ans"><button class="primary wide" id="show">Visa svar</button><p class="hint">Tänk ut ditt svar först · mellanslag visar svaret</p></div>
      </div></div>`;
    $app.querySelector("#quit").onclick = () => home(s.key);
    let shown = false;
    const grade = (ok) => { if (!shown) return; record(item, ok); learnNext(); };
    const show = () => {
      if (shown) return; shown = true;
      $app.querySelector("#ans").innerHTML = `<div class="answer">${esc(q.answer)}</div>
        ${figBlock(q.mod === "fam" ? "fam" : q.mod)}
        <p class="hint">Hade du rätt? Var ärlig – det styr hur ofta kortet kommer tillbaka.</p>
        <div class="grade"><button class="gbad" id="g0"><span class="k">1</span>Kunde inte</button><button class="gok" id="g1"><span class="k">2</span>Kunde det</button></div>`;
      $app.querySelector("#g0").onclick = () => grade(false);
      $app.querySelector("#g1").onclick = () => grade(true);
    };
    $app.querySelector("#show").onclick = show;
    setKeys((e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); show(); }
      else if (shown && e.key === "1") grade(false);
      else if (shown && e.key === "2") grade(true);
    });
    top();
  }

  function learnDone() {
    setKeys(null); clearTimer();
    const s = session, acc = pct(s.right, s.right + s.wrong);
    const miss = ITEMS.filter((i) => s.missed.has(i.id));
    const next = s.key ? MODULES.find((m) => m.nr > (MOD[s.key].nr || "99") && !modDone(m.key)) || MODULES.find((m) => !modDone(m.key) && m.key !== s.key) : null;
    const c = s.key ? count(itemsOf(s.key)) : null, n = s.key ? itemsOf(s.key).length : 0;
    $app.innerHTML = `<div class="wrap quiz">
      <div class="card center">
        <h1>${s.key && modDone(s.key) ? "Modulen sitter!" : "Bra jobbat!"}</h1>
        <p class="muted">${esc(s.title)}</p>
        <div class="big">${acc} %</div>
        <p class="muted">${s.right} rätt · ${s.wrong} fel</p>
        ${c ? `${segBar(c, n)}<p class="small">${c.done} av ${n} frågor sitter i modulen</p>` : ""}
        <div class="row center">
          <button class="ghost" id="home">Till översikten</button>
          ${miss.length ? `<button class="ghost" id="again">Repetera ${miss.length} felsvar</button>` : ""}
          ${next ? `<button class="primary" id="next">Nästa: ${esc(modLabel(next))} →</button>` : ""}
        </div></div>
      ${s.key && FIGURES[s.key] ? `<h2>Översiktsbild</h2>${renderFigure(s.key)}` : ""}
      ${miss.length ? `<h2>Det här gick fel</h2><div class="rev">${miss.map((i) => reviewItem(i)).join("")}</div>` : ""}</div>`;
    $app.querySelector("#home").onclick = () => home(s.key);
    const a = $app.querySelector("#again"); if (a) a.onclick = () => startLearn(null, miss, "Repetera felsvar");
    const nx = $app.querySelector("#next"); if (nx) nx.onclick = () => startLearn(next.key);
    top();
  }

  function reviewItem(i, given) {
    const ok = given === undefined ? null : given === i.answer;
    return `<div class="item ${ok ? "ok" : "bad"}">
      <div><b>${ok === null ? "" : ok ? '<span class="tick">✓</span> ' : '<span class="cross">✗</span> '}${esc(i.q)}</div>
      ${given !== undefined && !ok ? `<div class="a">Ditt svar: <span class="cross">${esc(given || "(obesvarad)")}</span></div>` : ""}
      <div class="a">Rätt svar: <b>${esc(i.answer)}</b></div>
      ${i.expl ? `<div class="a muted">${esc(i.expl)}</div>` : ""}
      <div class="pg">${i.page ? `Lathunden s. ${i.page} · ` : ""}${esc(MOD[i.mod]?.namn || "")}</div></div>`;
  }

  // ---------- Prov (bara flervalsfrågor) ----------
  function startTest(pool, title) {
    if (!pool.length) return home();
    session = { mode: "test", title, items: pool.map((i) => ({ i, opts: shuffle([{ t: i.answer, ok: true }, ...i.wrong.map((t) => ({ t, ok: false }))]), pick: null })), n: 0 };
    testShow();
  }

  function testShow() {
    clearTimer();
    const s = session, it = s.items[s.n], q = it.i, n = s.items.length, lastQ = s.n === n - 1;
    $app.innerHTML = `<div class="wrap quiz">
      <div class="qhead"><button class="link" id="quit">✕ Avsluta</button><div class="bar"><i style="width:${pct(s.n, n)}%"></i></div><span class="cnt">${s.n + 1} av ${n}</span></div>
      <div class="card"><span class="qtag">Prov · ${esc(s.title)}</span><p class="qtext">${esc(q.q)}</p>
        <div class="opts">${it.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
        <div class="row" style="margin-top:16px"><button class="ghost" id="prev" ${s.n ? "" : "disabled"}>← Föregående</button><span class="spacer"></span>
          ${lastQ ? `<button class="primary" id="fin">Lämna in provet</button>` : `<button class="ghost" id="skip">Hoppa över →</button>`}</div>
        <p class="hint">Välj ett svar så kommer nästa fråga direkt · rättas i slutet</p></div></div>`;
    const paint = () => $app.querySelectorAll(".opt").forEach((b) => b.classList.toggle("sel", +b.dataset.i === it.pick));
    const pick = (i) => { it.pick = i; paint(); if (!lastQ) { clearTimer(); timer = setTimeout(() => { s.n++; testShow(); }, 250); } };
    paint();
    $app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    $app.querySelector("#quit").onclick = async () => { if (await ask("Avsluta provet utan att lämna in?", "Avsluta")) home(); };
    $app.querySelector("#prev").onclick = () => { s.n--; testShow(); };
    const sk = $app.querySelector("#skip"); if (sk) sk.onclick = () => { s.n++; testShow(); };
    const fin = $app.querySelector("#fin");
    if (fin) fin.onclick = async () => {
      const un = s.items.filter((x) => x.pick === null).length;
      if (!un || (await ask(`${un} frågor är obesvarade. Lämna in ändå?`, "Lämna in"))) testDone();
    };
    setKeys((e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-4]$/.test(e.key)) pick(+e.key - 1);
      else if (e.key === "ArrowRight" && !lastQ) { s.n++; testShow(); }
      else if (e.key === "ArrowLeft" && s.n > 0) { s.n--; testShow(); }
    });
    top();
  }

  function testDone() {
    setKeys(null); clearTimer();
    const s = session; let right = 0; const wrongQs = [];
    s.items.forEach((it) => {
      const given = it.pick === null ? "" : it.opts[it.pick].t, ok = given === it.i.answer, r = st(it.i.id);
      if (ok) { right++; r.r++; r.s++; } else { r.w++; r.s = 0; wrongQs.push(it.i); }
    });
    save();
    const n = s.items.length, p = pct(right, n);
    $app.innerHTML = `<div class="wrap quiz">
      <div class="card center"><h1>Provresultat</h1><p class="muted">${esc(s.title)}</p><div class="big">${p} %</div><p class="muted">${right} av ${n} rätt</p>
        <div class="row center"><button class="ghost" id="home">Till översikten</button>
          ${wrongQs.length ? `<button class="primary" id="again">Öva på ${wrongQs.length} felsvar</button>` : ""}</div></div>
      <h2>Genomgång</h2><div class="rev">${s.items.map((it) => reviewItem(it.i, it.pick === null ? "" : it.opts[it.pick].t)).join("")}</div></div>`;
    $app.querySelector("#home").onclick = () => home();
    const a = $app.querySelector("#again"); if (a) a.onclick = () => startLearn(null, wrongQs, "Repetera felsvar");
    top();
  }

  document.getElementById("brand").addEventListener("click", (e) => { e.preventDefault(); home(); });
  home();
})();
