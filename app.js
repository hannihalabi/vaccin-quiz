/* VaccinQuiz – Quizlet-liknande flervalsövning (Lär dig / Prov / Repetera felsvar) */
(() => {
  const $app = document.getElementById("app");
  const KEY = "vaccinquiz.v1";
  const MASTER_STREAK = 2; // antal rätt i rad för att räknas som "klarad"

  // ---------- Lagring ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let store = load(); // { stats: {id:{r,w,s}}, sel:[topics] }
  store.stats ||= {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const st = (id) => (store.stats[id] ||= { r: 0, w: 0, s: 0 });
  const mastered = (q) => (store.stats[q.id]?.s || 0) >= MASTER_STREAK;
  const missed = (q) => (store.stats[q.id]?.w || 0) > 0 && !mastered(q);

  // ---------- Hjälpare ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const topicKeys = Object.keys(TOPICS);
  const byTopic = (k) => QUESTIONS.filter((q) => q.topic === k);
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const selected = () => (store.sel && store.sel.length ? store.sel.filter((k) => TOPICS[k]) : topicKeys.slice());
  const poolFor = (keys) => QUESTIONS.filter((q) => keys.includes(q.topic));

  // Egen bekräftelsedialog (confirm() fungerar inte i alla inbäddade miljöer)
  function ask(msg, ok = "OK") {
    return new Promise((res) => {
      const o = document.createElement("div");
      o.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px;z-index:50";
      o.innerHTML = `<div class="card" role="dialog" aria-modal="true" style="max-width:380px;width:100%"><p style="margin:0 0 14px">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button data-v="0">Avbryt</button><button class="primary" data-v="1">${esc(ok)}</button></div></div>`;
      const done = (v) => { document.removeEventListener("keydown", onKey, true); o.remove(); res(v); };
      const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); done(false); } };
      o.querySelectorAll("button").forEach((b) => (b.onclick = () => done(b.dataset.v === "1")));
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(o);
      o.querySelector(".primary").focus();
    });
  }

  let session = null;
  let keyHandler = null;
  const setKeys = (fn) => { if (keyHandler) document.removeEventListener("keydown", keyHandler); keyHandler = fn; if (fn) document.addEventListener("keydown", fn); };

  // ---------- Hem ----------
  function home() {
    setKeys(null); session = null;
    const sel = new Set(selected());
    const total = QUESTIONS.length;
    const m = QUESTIONS.filter(mastered).length;
    const miss = QUESTIONS.filter(missed).length;
    const seen = QUESTIONS.filter((q) => store.stats[q.id]).length;

    $app.innerHTML = `
      <h1>Plugga lathunden</h1>
      <p class="muted">${total} flervalsfrågor från hela lathunden. Svara rätt ${MASTER_STREAK} gånger i rad för att klara en fråga. Din framgång sparas i webbläsaren.</p>
      <div class="stats">
        <div class="card stat"><b>${total}</b><span>frågor</span></div>
        <div class="card stat"><b>${seen}</b><span>påbörjade</span></div>
        <div class="card stat"><b style="color:var(--ok)">${m}</b><span>klarade (${pct(m, total)} %)</span></div>
        <div class="card stat"><b style="color:var(--bad)">${miss}</b><span>att repetera</span></div>
      </div>
      <div class="bar" aria-label="Total framgång"><i style="width:${pct(m, total)}%"></i></div>

      <h2>Välj ämnen</h2>
      <div class="row" style="margin-bottom:8px">
        <button class="link" id="all">Markera alla</button>
        <button class="link" id="none">Avmarkera alla</button>
      </div>
      <div class="topics" id="topics">
        ${topicKeys.map((k) => {
          const qs = byTopic(k), mm = qs.filter(mastered).length;
          return `<label class="topic">
            <input type="checkbox" value="${k}" ${sel.has(k) ? "checked" : ""}>
            <div><div class="t">${esc(TOPICS[k])}</div><div class="n">${qs.length} frågor · ${mm} klarade</div><div class="bar"><i style="width:${pct(mm, qs.length)}%"></i></div></div>
            <span class="n go">${pct(mm, qs.length)} %</span></label>`;
        }).join("")}
      </div>

      <div class="actions"><div class="row">
        <span class="muted" id="selinfo"></span><span class="spacer"></span>
        <select id="tn" aria-label="Antal frågor i prov">
          <option value="10">Prov: 10 frågor</option><option value="20" selected>Prov: 20 frågor</option>
          <option value="40">Prov: 40 frågor</option><option value="0">Prov: alla</option>
        </select>
        <button id="test">📝 Starta prov</button>
        <button id="rev" ${miss ? "" : "disabled"}>🔁 Repetera felsvar (${miss})</button>
        <button id="learn" class="primary">🎓 Lär dig</button>
      </div></div>
      <p class="muted" style="margin-top:14px"><button class="link" id="reset">Nollställ all framgång</button></p>`;

    const boxes = () => [...$app.querySelectorAll("#topics input")];
    const keys = () => boxes().filter((b) => b.checked).map((b) => b.value);
    const upd = () => {
      const k = keys(); store.sel = k; save();
      const n = poolFor(k).length;
      $app.querySelector("#selinfo").textContent = `${k.length} ämnen · ${n} frågor`;
      ["learn", "test"].forEach((id) => ($app.querySelector("#" + id).disabled = !n));
    };
    boxes().forEach((b) => b.addEventListener("change", upd));
    $app.querySelector("#all").onclick = () => { boxes().forEach((b) => (b.checked = true)); upd(); };
    $app.querySelector("#none").onclick = () => { boxes().forEach((b) => (b.checked = false)); upd(); };
    $app.querySelector("#learn").onclick = () => startLearn(poolFor(keys()));
    $app.querySelector("#test").onclick = () => {
      const n = +$app.querySelector("#tn").value, pool = shuffle(poolFor(keys()));
      startTest(n ? pool.slice(0, n) : pool);
    };
    $app.querySelector("#rev").onclick = () => startLearn(QUESTIONS.filter(missed), "Repetera felsvar");
    $app.querySelector("#reset").onclick = async () => { if (await ask("Nollställa all sparad framgång?", "Nollställ")) { store.stats = {}; save(); home(); } };
    upd();
  }

  // ---------- Alternativ-rendering ----------
  function makeOptions(q) {
    return shuffle([{ t: q.correct, ok: true }, ...q.wrong.map((t) => ({ t, ok: false }))]);
  }
  function optsHtml(opts) {
    return opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(o.t)}</span></button>`).join("");
  }

  // ---------- Lär dig ----------
  function startLearn(pool, title = "Lär dig") {
    if (!pool.length) return home();
    session = {
      mode: "learn", title, total: pool.length,
      queue: shuffle(pool).map((q) => ({ q, need: mastered(q) ? 1 : MASTER_STREAK, got: 0 })),
      done: 0, correct: 0, wrong: 0, missedIds: new Set(),
    };
    learnNext();
  }

  function learnNext() {
    const s = session;
    if (!s.queue.length) return learnDone();
    const item = s.queue[0];
    const q = item.q, opts = makeOptions(q);
    const prog = pct(s.done, s.total);
    $app.innerHTML = `
      <div class="qhead"><button class="link" id="quit">✕ Avsluta</button><div class="bar"><i style="width:${prog}%"></i></div><span class="cnt">${s.done}/${s.total} klara</span></div>
      <div class="card">
        <span class="qtag">${esc(TOPICS[q.topic])}</span>
        <p class="qtext">${esc(q.q)}</p>
        <div class="opts" id="opts">${optsHtml(opts)}</div>
        <div id="fb"></div>
        <p class="hint">Tryck 1–4 för att svara · Enter/mellanslag för nästa</p>
      </div>`;
    $app.querySelector("#quit").onclick = home;
    let answered = false;
    const answer = (i) => {
      if (answered) return; answered = true;
      const o = opts[i], r = st(q.id), btns = [...$app.querySelectorAll(".opt")];
      btns.forEach((b, j) => { b.disabled = true; if (opts[j].ok) b.classList.add("ok"); else if (j === i) b.classList.add("bad"); else b.classList.add("dim"); });
      s.queue.shift();
      if (o.ok) {
        r.r++; r.s++; s.correct++; item.got++;
        if (item.got < item.need) s.queue.splice(Math.min(s.queue.length, 4), 0, item); // visa igen senare
        else s.done++;
      } else {
        r.w++; r.s = 0; s.wrong++; s.missedIds.add(q.id);
        item.need = MASTER_STREAK; item.got = 0;
        s.queue.splice(Math.min(s.queue.length, 3), 0, item);
      }
      save();
      const stillThere = s.queue.includes(item);
      $app.querySelector("#fb").innerHTML = `<div class="fb ${o.ok ? "ok" : "bad"}">
        <b class="h">${o.ok ? "✓ Rätt!" + (stillThere ? " Du får den en gång till." : " Klarad!") : "✗ Fel"}</b>
        ${o.ok ? "" : `<div>Rätt svar: <b>${esc(q.correct)}</b></div>`}
        ${q.expl ? `<div style="margin-top:4px">${esc(q.expl)}</div>` : ""}
        <div class="pg">Lathunden s. ${q.page}</div>
        <div style="margin-top:12px"><button class="primary" id="next">Nästa →</button></div></div>`;
      const nx = $app.querySelector("#next"); nx.focus(); nx.onclick = learnNext;
    };
    $app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => answer(+b.dataset.i)));
    setKeys((e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!answered && /^[1-4]$/.test(e.key)) answer(+e.key - 1);
      else if (answered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); learnNext(); }
    });
  }

  function learnDone() {
    setKeys(null);
    const s = session, acc = pct(s.correct, s.correct + s.wrong);
    const miss = QUESTIONS.filter((q) => s.missedIds.has(q.id));
    $app.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:2.4rem">🎉</div>
        <h1>${esc(s.title)} – klart!</h1>
        <div class="big">${acc} %</div>
        <p class="muted">${s.correct} rätt · ${s.wrong} fel · ${s.total} frågor klarade</p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <button id="home">Till start</button>
          ${miss.length ? `<button class="primary" id="again">Repetera ${miss.length} felsvar</button>` : ""}
        </div></div>
      ${miss.length ? `<h2>Det här gick fel</h2><div class="rev">${miss.map(reviewItem).join("")}</div>` : ""}`;
    $app.querySelector("#home").onclick = home;
    const a = $app.querySelector("#again"); if (a) a.onclick = () => startLearn(miss, "Repetera felsvar");
  }

  function reviewItem(q, given) {
    const ok = given === undefined ? null : given === q.correct;
    return `<div class="item ${ok === null ? "bad" : ok ? "ok" : "bad"}">
      <div><b>${ok === null ? "" : ok ? '<span class="tick">✓</span> ' : '<span class="cross">✗</span> '}${esc(q.q)}</div>
      ${given !== undefined && !ok ? `<div class="a">Ditt svar: <span class="cross">${esc(given || "(obesvarad)")}</span></div>` : ""}
      <div class="a">Rätt svar: <b>${esc(q.correct)}</b></div>
      ${q.expl ? `<div class="a muted">${esc(q.expl)}</div>` : ""}
      <div class="pg">Lathunden s. ${q.page} · ${esc(TOPICS[q.topic])}</div></div>`;
  }

  // ---------- Prov ----------
  function startTest(pool) {
    if (!pool.length) return home();
    session = { mode: "test", items: pool.map((q) => ({ q, opts: makeOptions(q), pick: null })), i: 0 };
    testShow();
  }

  function testShow() {
    const s = session, it = s.items[s.i], q = it.q, n = s.items.length;
    $app.innerHTML = `
      <div class="qhead"><button class="link" id="quit">✕ Avsluta</button><div class="bar"><i style="width:${pct(s.i, n)}%"></i></div><span class="cnt">Fråga ${s.i + 1} av ${n}</span></div>
      <div class="card">
        <span class="qtag">${esc(TOPICS[q.topic])}</span>
        <p class="qtext">${esc(q.q)}</p>
        <div class="opts">${optsHtml(it.opts)}</div>
        <div class="row" style="margin-top:16px">
          <button id="prev" ${s.i ? "" : "disabled"}>← Föregående</button><span class="spacer"></span>
          ${s.i < n - 1 ? `<button class="primary" id="next">Nästa →</button>` : `<button class="primary" id="fin">Lämna in provet</button>`}
        </div>
        <p class="hint">Tryck 1–4 för att välja · ←/→ för att bläddra</p>
      </div>`;
    const paint = () => $app.querySelectorAll(".opt").forEach((b) => b.classList.toggle("sel", +b.dataset.i === it.pick));
    const pick = (i) => { it.pick = i; paint(); };
    paint();
    $app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    $app.querySelector("#quit").onclick = async () => { if (await ask("Avsluta provet utan att lämna in?", "Avsluta")) home(); };
    $app.querySelector("#prev").onclick = () => { s.i--; testShow(); };
    const nx = $app.querySelector("#next"); if (nx) nx.onclick = () => { s.i++; testShow(); };
    const fin = $app.querySelector("#fin");
    if (fin) fin.onclick = async () => {
      const un = s.items.filter((x) => x.pick === null).length;
      if (!un || (await ask(`${un} frågor är obesvarade. Lämna in ändå?`, "Lämna in"))) testDone();
    };
    setKeys((e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-4]$/.test(e.key)) pick(+e.key - 1);
      else if (e.key === "ArrowRight" && s.i < n - 1) { s.i++; testShow(); }
      else if (e.key === "ArrowLeft" && s.i > 0) { s.i--; testShow(); }
    });
  }

  function testDone() {
    setKeys(null);
    const s = session; let right = 0; const wrongQs = [];
    s.items.forEach((it) => {
      const given = it.pick === null ? "" : it.opts[it.pick].t, ok = given === it.q.correct, r = st(it.q.id);
      if (ok) { right++; r.r++; r.s++; } else { r.w++; r.s = 0; wrongQs.push({ q: it.q, given }); }
    });
    save();
    const n = s.items.length, p = pct(right, n);
    $app.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:2.4rem">${p >= 80 ? "🏆" : p >= 50 ? "👍" : "📚"}</div>
        <h1>Provresultat</h1>
        <div class="big">${p} %</div>
        <p class="muted">${right} av ${n} rätt</p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <button id="home">Till start</button>
          ${wrongQs.length ? `<button class="primary" id="again">Repetera ${wrongQs.length} felsvar</button>` : ""}
        </div></div>
      <h2>Genomgång</h2>
      <div class="rev">${s.items.map((it) => reviewItem(it.q, it.pick === null ? "" : it.opts[it.pick].t)).join("")}</div>`;
    $app.querySelector("#home").onclick = home;
    const a = $app.querySelector("#again"); if (a) a.onclick = () => startLearn(wrongQs.map((x) => x.q), "Repetera felsvar");
    window.scrollTo(0, 0);
  }

  document.getElementById("brand").addEventListener("click", (e) => { e.preventDefault(); home(); });
  home();
})();
