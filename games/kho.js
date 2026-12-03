/* Kho game · phần dùng chung cho mọi game.
   Đọc bộ câu hỏi trong thư mục games/bo/ và đổi sang dạng game cần.
   Định dạng bộ câu hỏi: xem games/DINH-DANG.md. */
(function () {
  "use strict";
  const BASE = new URL("bo/", (document.currentScript && document.currentScript.src) || location.href).href;
  const CACHE_KEY = "kho-bo-v1:";

  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const keep = (k, v) => { try { localStorage.setItem(CACHE_KEY + k, JSON.stringify(v)); } catch (e) {} };
  const kept = (k) => { try { return JSON.parse(localStorage.getItem(CACHE_KEY + k)); } catch (e) { return null; } };

  // Lấy file mới nhất; mất mạng thì dùng bản đã cất trên máy này
  async function getJSON(name) {
    try {
      const res = await fetch(BASE + name + "?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      keep(name, data);
      return data;
    } catch (e) {
      const old = kept(name);
      if (old) return old;
      throw e;
    }
  }

  // Danh sách bộ. Mặc định chỉ bộ đã duyệt; { all: true } lấy cả bộ chờ duyệt.
  async function list(opts) {
    const idx = await getJSON("index.json");
    const sets = (idx && idx.sets) || [];
    return opts && opts.all ? sets : sets.filter((s) => s.status === "approved");
  }
  const load = (id) => getJSON(id + ".json");

  const imgURL = (src) => /^(https?:|data:)/.test(src) ? src : BASE + src;
  const words = (lang) => lang === "vi"
    ? { t: "Đúng", f: "Sai", match: (x) => `“${x}” ghép với…` }
    : { t: "True", f: "False", match: (x) => `Which one goes with “${x}”?` };

  /* Đổi cả bộ thành câu trắc nghiệm (dạng mọi game đều chơi được).
     Trả về [{ text, options, answer, explain, figure, optPics, kind }]. kind = dạng gốc của câu (mc, tf, fill, match). Câu nào không đổi được thì bỏ.
     optPics: { "chữ đáp án": "link ảnh" } khi câu trắc nghiệm có đáp án kèm hình (trường "pics"). */
  function toMC(set) {
    const W = words(set.lang), out = [];
    const qs = (set.questions || []).filter((q) => q && q.type);
    const fillAnswers = [...new Set(qs.filter((q) => q.type === "fill").map((q) => String(q.a)))];
    const fig = (q) => q.img ? `<img src="${esc(imgURL(q.img))}" alt="">` : "";
    const add = (q, text, right, wrongs, why) => {
      const wr = [...new Set(wrongs.map(String))].filter((w) => w && w !== String(right)).slice(0, 4);
      if (!text || right === undefined || right === "" || !wr.length) return;
      const options = shuffle([String(right), ...wr]);
      const item = { text, options, answer: options.indexOf(String(right)), explain: why ? `${right}. ${why}` : String(right), figure: fig(q), kind: q.type };
      if (q.pics && typeof q.pics === "object") {
        const optPics = {};
        for (const o of options) if (q.pics[o]) optPics[o] = imgURL(q.pics[o]);
        if (Object.keys(optPics).length) item.optPics = optPics;
      }
      out.push(item);
    };
    for (const q of qs) {
      if (q.type === "mc") add(q, q.q, q.a, q.w || [], q.explain);
      else if (q.type === "tf") {
        const options = [W.t, W.f], answer = q.a ? 0 : 1;
        if (q.q) out.push({ text: q.q, options, answer, explain: options[answer] + (q.explain ? ". " + q.explain : ""), figure: fig(q), fixed: true, kind: "tf" });
      } else if (q.type === "fill") {
        const pool = q.w && q.w.length ? q.w : shuffle(fillAnswers.filter((a) => a !== String(q.a))).slice(0, 3);
        add(q, q.q, q.a, pool, q.explain);
      } else if (q.type === "match") {
        const pairs = (q.pairs || []).filter((p) => p && p.length >= 2);
        if (pairs.length < 3) continue;
        for (const [left, right] of pairs) {
          const others = shuffle(pairs.filter((p) => p[1] !== right).map((p) => p[1])).slice(0, 3);
          add(q, W.match(left), right, others, q.explain);
        }
      }
    }
    return out;
  }

  // Bộ bài để rút lần lượt: hết thì xào lại
  function deck(set) {
    const all = toMC(set);
    let pile = [];
    return {
      size: all.length,
      next() {
        if (!all.length) return null;
        if (!pile.length) pile = shuffle(all);
        const q = pile.pop();
        if (q.fixed) return Object.assign({}, q);
        const right = q.options[q.answer], options = shuffle(q.options);
        return Object.assign({}, q, { options, answer: options.indexOf(right) });
      },
    };
  }

  /* Sắp xếp và chia nhóm bộ câu hỏi: Chương trình → Môn → Lớp → Chapter → Unit (Review xếp sau các Unit).
     Chương trình lấy từ trường "book": "E-project Math" → E-project. Mọi trang có danh sách bộ đều dùng chung. */
  const PROG_ORDER = ["E-project", "Global Success", "Communication"];
  const SUBJ_ORDER = ["English", "Math", "Science", "Vietnamese"];
  const program = (s) => PROG_ORDER.find((p) => new RegExp("^" + p.replace("-", "-?"), "i").test(String(s.book || "").trim())) || String(s.book || "").trim() || "Other";
  const rank = (arr, x) => { const i = arr.indexOf(x); return i < 0 ? 99 : i; };
  const subjRank = (x) => rank(SUBJ_ORDER, x);
  const numAfter = (t, w) => { const m = String(t || "").match(new RegExp(w + "\\s*(\\d+)", "i")); return m ? +m[1] : 999; };
  const sortKey = (s) => [rank(PROG_ORDER, program(s)), program(s), rank(SUBJ_ORDER, s.subject), s.subject || "", parseInt(s.grade, 10) || 99,
    numAfter(s.title, "chapter"), /^review/i.test(s.title || "") ? 998 : numAfter(s.title, "unit"), s.title || ""];
  function sortSets(list) {
    const cmp = (a, b) => typeof a === "number" ? a - b : a.localeCompare(b, "vi", { numeric: true });
    return list.slice().sort((x, y) => { const a = sortKey(x), b = sortKey(y); for (let i = 0; i < a.length; i++) { const c = cmp(a[i], b[i]); if (c) return c; } return 0; });
  }
  // [{ key, prog, label, sets }]: mỗi nhóm là một Môn + Lớp trong một Chương trình. label ví dụ "Math · Grade 1".
  function groupSets(list) {
    const out = [], by = {};
    for (const s of sortSets(list)) {
      const prog = program(s), key = prog + "|" + (s.subject || "") + "|" + (s.grade || "");
      if (!by[key]) { by[key] = { key, prog, label: [s.subject, s.grade ? "Grade " + s.grade : ""].filter(Boolean).join(" · ") || "Other", sets: [] }; out.push(by[key]); }
      by[key].sets.push(s);
    }
    return out;
  }
  // Các <optgroup> cho ô chọn bộ trong game, nhãn "E-project · Math · Grade 1". item(s) trả về nội dung một <option>.
  function setOptions(list, item) {
    return groupSets(list).map((g) => `<optgroup label="${esc(g.prog + " · " + g.label)}">${g.sets.map(item).join("")}</optgroup>`).join("");
  }

  /* Nội dung một nút đáp án: chữ, kèm hình bên phải nếu đáp án có hình. Game nào cũng gọi hàm này. */
  function optHTML(q, o) {
    const pic = q && q.optPics && q.optPics[o];
    if (!pic) return esc(o);
    return `<span class="kho-opt"><span class="kho-opt-t">${esc(o)}</span><img class="kho-opt-pic" src="${esc(pic)}" alt=""></span>`;
  }
  // Kiểu dáng cho đáp án có hình, gắn một lần cho mọi game
  try {
    const st = document.createElement("style");
    // Hình nằm trên, chữ nằm dưới chiếm trọn bề ngang ô: chữ chỉ xuống dòng giữa hai từ, không cắt giữa từ
    st.textContent = ".kho-opt{display:flex;flex-direction:column-reverse;align-items:center;justify-content:center;gap:.3em;width:100%;text-align:center}"
      + ".kho-opt-t{min-width:0;max-width:100%;overflow-wrap:break-word;word-break:normal;hyphens:manual}"
      + ".kho-opt-pic{flex-shrink:0;height:clamp(56px,12vh,130px);width:auto;max-width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:10px;padding:3px}"
      + ".opt .ot:has(.kho-opt){flex:1}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}


  /* =====================================================================
     QUAY SỐ CHỌN BÉ (KHO.picker) · dùng chung cho mọi game.
     Mỗi lần sang lượt đội mới, màn quay số bật lên: cô bấm Spin, số chạy rồi dừng.
     Không lặp: bé đã lên thì chưa ra lại cho tới khi cả đội đã lên.
     Danh sách đã lên dùng chung cho mọi game (đổi game trong cùng tiết không gọi lại),
     tự xoá khi bỏ máy quá 2 tiếng. Đội được nhớ theo thứ tự (đội 1, đội 2…), cả lớp 1 đội = "class".
     Game gọi: KHO.picker.init({ sound, calm, current, topbar, before })
               KHO.picker.turn()            khi sang lượt đội mới (và khi bắt đầu ván)
               KHO.picker.field(el, teams)  ô cài đặt ở màn Settings
               KHO.picker.teacherRow(el)    hàng trong bảng Teacher
     ===================================================================== */
  const PK_KEY = "kho-picker-v1", PK_IDLE = 2 * 60 * 60 * 1000, PK_DEF = 12, PK_MAX = 45;
  const pkLoad = () => {
    let d = null; try { d = JSON.parse(localStorage.getItem(PK_KEY)); } catch (e) {}
    d = Object.assign({ on: true, n: {}, used: {}, at: 0 }, d || {});
    if (d.at && Date.now() - d.at > PK_IDLE) d.used = {};
    return d;
  };
  const pkSave = (d) => { try { localStorage.setItem(PK_KEY, JSON.stringify(d)); } catch (e) {} };
  const pkKey = (teams, i) => (teams.length === 1 ? "class" : String(i));
  const pkCount = (d, k) => Math.max(1, Math.min(PK_MAX, parseInt(d.n[k], 10) || (k === "class" ? 30 : PK_DEF)));
  let pkCfg = { sound: () => true, calm: () => false, current: () => null };
  let pkAC = null;
  function pkTick(hi) {
    if (!pkCfg.sound()) return;
    try {
      pkAC = pkAC || new (window.AudioContext || window.webkitAudioContext)();
      if (pkAC.state === "suspended") pkAC.resume();
      const o = pkAC.createOscillator(), g = pkAC.createGain(), t = pkAC.currentTime;
      o.type = hi ? "triangle" : "square"; o.frequency.value = hi ? 880 : 1300;
      g.gain.setValueAtTime(hi ? .12 : .035, t); g.gain.exponentialRampToValueAtTime(.0001, t + (hi ? .35 : .04));
      o.connect(g); g.connect(pkAC.destination); o.start(t); o.stop(t + (hi ? .36 : .05));
    } catch (e) {}
  }
  try {
    const st = document.createElement("style");
    st.textContent = ".kho-pk-tool{padding-left:7px!important;padding-right:7px!important;line-height:1}"
      /* chật chỗ thì tên bộ câu hỏi trên thanh nút được cắt bằng "…", không đẩy nút xuống dòng */
      + "@media (min-width:900px){.topbar:has(.kho-pk-tool){flex-wrap:nowrap}.topbar:has(.kho-pk-tool)>*{flex-shrink:0}.topbar:has(.kho-pk-tool) h2{min-width:0;flex:0 1 auto;flex-wrap:nowrap;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.topbar:has(.kho-pk-tool) h2>span{flex-shrink:0}.topbar:has(.kho-pk-tool) h2>span.setname{flex-shrink:1;min-width:2.5em;overflow:hidden;text-overflow:ellipsis}}"
      + ".kho-pk{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,15,35,.6)}"
      + ".kho-pk[hidden]{display:none!important}"
      + ".kho-pk-box{width:min(560px,100%);max-height:100%;overflow-y:auto;background:#fff;color:var(--ink,#2b2340);border:4px solid var(--ink,#2b2340);border-radius:26px;box-shadow:10px 10px 0 var(--ink,#2b2340);padding:clamp(16px,3vw,30px);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;font-family:var(--body,system-ui,sans-serif);font-weight:800}"
      + ".kho-pk-team{font-family:var(--display,system-ui,sans-serif);font-weight:600;font-size:clamp(1.4rem,3vw,2.2rem);color:#fff;background:var(--pc,#2b2340);padding:4px 18px;border-radius:14px;max-width:100%;overflow-wrap:anywhere}"
      + ".kho-pk-num{width:clamp(150px,30vh,240px);aspect-ratio:1;border-radius:50%;border:6px solid var(--pc,#2b2340);background:#fff;display:flex;align-items:center;justify-content:center;font-family:var(--display,system-ui,sans-serif);font-weight:600;font-size:clamp(4.5rem,15vh,8rem);line-height:1;color:var(--pc,#2b2340);font-variant-numeric:tabular-nums;box-shadow:inset 0 -8px 0 rgba(0,0,0,.08)}"
      + ".kho-pk-num.run{color:var(--ink,#2b2340)}.kho-pk-num.hit{animation:khoPkPop .45s cubic-bezier(.2,1.6,.5,1)}"
      + "@keyframes khoPkPop{from{transform:scale(.8)}to{transform:none}}"
      + ".kho-pk-say{font-size:clamp(1.4rem,3.2vw,2.3rem);font-weight:900;min-height:1.3em;margin:0}"
      + ".kho-pk-note{font-size:1rem;color:var(--ink-soft,#5f6b55);margin:0;min-height:1.2em}"
      + ".kho-pk-done{font-size:.95rem;color:var(--ink-soft,#5f6b55);margin:0;line-height:1.5;overflow-wrap:anywhere}"
      + ".kho-pk-done b{display:inline-block;min-width:1.9em;margin:1px;padding:0 4px;border-radius:7px;background:var(--pl,#eee);color:var(--ink,#2b2340)}"
      + ".kho-pk-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center}"
      + ".kho-pk-btn{font-family:var(--display,system-ui,sans-serif);font-weight:600;font-size:clamp(1.3rem,2.6vw,1.8rem);padding:10px 26px;border-radius:16px;border:3px solid var(--ink,#2b2340);background:var(--accent,#f0661e);color:#fff;box-shadow:4px 4px 0 var(--ink,#2b2340);cursor:pointer}"
      + ".kho-pk-btn.alt{background:#fff;color:var(--ink,#2b2340)}.kho-pk-btn:disabled{opacity:.45;cursor:default}"
      + ".kho-pk-btn:active:not(:disabled){transform:translate(3px,3px);box-shadow:1px 1px 0 var(--ink,#2b2340)}"
      + ".kho-pk-link{background:none;border:none;color:var(--ink-soft,#5f6b55);font:inherit;font-weight:800;text-decoration:underline;cursor:pointer;padding:4px}"
      + ".kho-pk-field{display:flex;flex-direction:column;gap:6px}"
      + ".kho-pk-sw{display:flex;flex-wrap:wrap;gap:8px}"
      + ".kho-pk-sw button{border:2.5px solid var(--ink,#2b2340);background:#fff;color:var(--ink,#2b2340);border-radius:12px;padding:6px 14px;font:inherit;font-weight:800;cursor:pointer}"
      + ".kho-pk-sw button[aria-pressed=true]{background:var(--ink,#2b2340);color:#fff}"
      + ".kho-pk-ns{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}"
      + ".kho-pk-ns label{display:flex;align-items:center;gap:6px;font-weight:800}"
      + ".kho-pk-ns .d{width:12px;height:12px;border-radius:50%;background:var(--pc,#2b2340);flex-shrink:0}"
      + ".kho-pk-ns input{width:4.2em;font:inherit;font-weight:800;padding:4px 6px;border-radius:9px;border:2.5px solid var(--pc,#2b2340);background:#fff;color:var(--ink,#2b2340);text-align:center}"
      + ".kho-pk-hint{font-size:.82rem;color:var(--ink-soft,#5f6b55);font-weight:700}"
      + ".kho-pk-trow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 12px;border-radius:16px;border:3px solid var(--line,#ddd);background:#fff}"
      + ".kho-pk-trow .lb{font-weight:900}.kho-pk-trow small{flex-basis:100%;color:var(--ink-soft,#5f6b55);font-weight:800;font-size:.9rem}"
      /* Hàng đổi cài đặt giữa ván trong bảng Teacher (KHO.liveRow) */
      + ".kho-lv{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 12px;border-radius:16px;border:3px solid var(--line,#ddd);background:#fff;color:var(--ink,#2b2340)}"
      + ".kho-lv .lb{font-weight:900}"
      + ".kho-lv .sg{display:flex;flex-wrap:wrap;gap:8px}"
      + ".kho-lv .sg button{border:3px solid var(--ink,#2b2340);background:#fff;color:var(--ink,#2b2340);border-radius:12px;padding:8px 14px;min-width:70px;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer}"
      + ".kho-lv .sg button small{display:block;font-size:.72rem;font-weight:700;opacity:.8}"
      + ".kho-lv .sg button[aria-pressed=true]{background:var(--ink,#2b2340);color:#fff}"
      + ".kho-lv>small{flex-basis:100%;color:var(--ink-soft,#5f6b55);font-weight:800;font-size:.9rem}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  let pkEl = null, pkState = null;
  function pkBuild() {
    if (pkEl) return pkEl;
    pkEl = document.createElement("div");
    pkEl.className = "kho-pk"; pkEl.hidden = true;
    pkEl.innerHTML = `<div class="kho-pk-box" role="dialog" aria-modal="true" aria-label="Pick a student">
      <span class="kho-pk-team" data-r="team"></span>
      <div class="kho-pk-num" data-r="num">?</div>
      <p class="kho-pk-say" data-r="say" aria-live="polite"></p>
      <p class="kho-pk-note" data-r="note"></p>
      <div class="kho-pk-row">
        <button class="kho-pk-btn" data-r="spin">Spin</button>
        <button class="kho-pk-btn" data-r="go" hidden>Go</button>
      </div>
      <div class="kho-pk-row">
        <button class="kho-pk-link" data-r="absent" hidden>Absent, spin again</button>
        <button class="kho-pk-link" data-r="skip">Not now</button>
      </div>
      <p class="kho-pk-done" data-r="done"></p>
    </div>`;
    document.body.appendChild(pkEl);
    const r = (n) => pkEl.querySelector(`[data-r="${n}"]`);
    r("spin").onclick = () => pkSpin(false);
    r("absent").onclick = () => pkSpin(true);
    r("go").onclick = pkClose;
    r("skip").onclick = pkClose;
    return pkEl;
  }
  const pkR = (n) => pkEl.querySelector(`[data-r="${n}"]`);
  function pkClose() {
    if (!pkEl) return;
    if (pkState && pkState.tm) clearTimeout(pkState.tm);
    pkEl.hidden = true; pkState = null;
  }
  function pkDone(d, k) {
    const u = (d.used[k] || []).slice().sort((a, b) => a - b);
    return u.length ? `Already up (${u.length} of ${pkCount(d, k)}): ${u.map((x) => `<b>${x}</b>`).join(" ")}` : "";
  }
  function pkLighten(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return "#eee";
    const v = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    return "#" + v.map((x) => Math.round(x + (255 - x) * .8).toString(16).padStart(2, "0")).join("");
  }
  // Mở màn quay số cho đội đang tới lượt. manual = bấm nút 🎲 (mở cả khi Pick a student đang tắt).
  function pkOpen(manual) {
    const cur = pkCfg.current && pkCfg.current();
    if (!cur || !cur.teams || !cur.teams.length) return;
    const d = pkLoad();
    if (!manual && !d.on) return;
    const i = Math.max(0, Math.min(cur.teams.length - 1, cur.i | 0)), t = cur.teams[i], k = pkKey(cur.teams, i);
    pkBuild();
    if (pkState && pkState.tm) clearTimeout(pkState.tm);
    pkState = { k, num: 0, busy: false, tm: 0 };
    pkEl.style.setProperty("--pc", t.color || "#2b2340");
    pkEl.style.setProperty("--pl", pkLighten(t.color));
    pkR("team").textContent = cur.teams.length === 1 ? "Whole class" : t.name;
    const n = pkR("num"); n.textContent = "?"; n.className = "kho-pk-num";
    pkR("say").textContent = "Who's next?";
    pkR("note").textContent = "";
    pkR("spin").hidden = false; pkR("spin").disabled = false;
    pkR("go").hidden = true; pkR("absent").hidden = true; pkR("skip").hidden = false;
    pkR("done").innerHTML = pkDone(d, k);
    pkEl.hidden = false;
    pkR("spin").focus();
  }
  function pkSpin(absent) {
    if (!pkState || pkState.busy) return;
    const d = pkLoad(), k = pkState.k, max = pkCount(d, k);
    let used = (d.used[k] || []).filter((x) => x >= 1 && x <= max);
    const back = absent ? pkState.num : 0;
    if (back) used = used.filter((x) => x !== back);   // bé vắng: trả số về để lần sau gọi lại
    let pool = [];
    for (let x = 1; x <= max; x++) if (!used.includes(x) && x !== back) pool.push(x);
    let note = "";
    if (!pool.length && back && !used.length) pool = [back];     // cả đội chỉ còn mỗi bé vắng
    if (!pool.length) {                                            // cả đội đã lên: sang vòng mới
      used = [];
      for (let x = 1; x <= max; x++) if (x !== back) pool.push(x);
      if (!pool.length) pool = [back || 1];
      note = "Everyone has had a turn! New round.";
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    used.push(pick);
    d.used[k] = used; d.at = Date.now(); pkSave(d);
    pkState.num = pick; pkState.busy = true;
    pkR("spin").hidden = true; pkR("absent").hidden = true; pkR("go").hidden = true; pkR("skip").hidden = true;
    pkR("say").textContent = ""; pkR("note").textContent = note;
    const n = pkR("num");
    const land = () => {
      if (!pkState) return;
      pkState.busy = false;
      n.textContent = pick; n.className = "kho-pk-num"; void n.offsetWidth; n.classList.add("hit");
      pkTick(true);
      pkR("say").textContent = `Number ${pick}, come up!`;
      pkR("go").hidden = false; pkR("absent").hidden = false;
      pkR("done").innerHTML = pkDone(pkLoad(), k);
      pkR("go").focus();
    };
    if (pkCfg.calm() || max === 1) { land(); return; }
    // Số chạy nhanh rồi chậm dần, dừng sau khoảng 1,5 giây
    n.className = "kho-pk-num run";
    const steps = [];
    let t = 0, gap = 45;
    while (t < 1500) { steps.push(t); t += gap; gap = Math.round(gap * 1.12); }
    let s = 0, last = 0;
    const run = () => {
      if (!pkState) return;
      if (s >= steps.length) { land(); return; }
      let x; do { x = 1 + Math.floor(Math.random() * max); } while (max > 1 && x === last);
      last = x; n.textContent = x; pkTick(false);
      const wait = s + 1 < steps.length ? steps[s + 1] - steps[s] : 200;
      s++; pkState.tm = setTimeout(run, wait);
    };
    run();
  }
  const picker = {
    init(cfg) {
      pkCfg = Object.assign(pkCfg, cfg || {});
      if (cfg && cfg.topbar && !cfg.topbar.querySelector(".kho-pk-tool")) {
        const b = document.createElement("button");
        b.className = (cfg.toolClass || "tool") + " kho-pk-tool";
        b.type = "button"; b.textContent = "🎲"; b.title = "Pick a student"; b.setAttribute("aria-label", "Pick a student");
        b.onclick = () => pkOpen(true);
        const before = cfg.before && cfg.topbar.contains(cfg.before) ? cfg.before : null;
        cfg.topbar.insertBefore(b, before);
      }
    },
    // Gọi khi sang lượt đội mới. Chờ một chút cho bàn chơi vẽ xong rồi mới bật.
    turn(delay) {
      if (!pkLoad().on) return;
      setTimeout(() => pkOpen(false), delay === undefined ? 450 : delay);
    },
    open: () => pkOpen(true),
    close: pkClose,
    isOn: () => pkLoad().on,
    // Ô cài đặt ở màn Settings: On/Off + số bé mỗi đội. teams() trả về [{ name, color }].
    field(host, teams) {
      if (!host) return;
      const d = pkLoad(), list = (teams && teams()) || [];
      const solo = list.length === 1;
      host.classList.add("kho-pk-field");
      host.innerHTML = `<div class="kho-pk-sw"><button type="button" data-on="1" aria-pressed="${d.on}">On</button><button type="button" data-on="0" aria-pressed="${!d.on}">Off</button></div>`
        + (d.on ? `<div class="kho-pk-ns">${list.map((t, i) => { const k = pkKey(list, i); return `<label style="--pc:${esc(t.color || "#2b2340")}"><span class="d"></span>${esc(solo ? "Whole class" : t.name)}<input type="number" inputmode="numeric" min="1" max="${PK_MAX}" data-k="${k}" value="${pkCount(d, k)}" aria-label="Students in ${esc(solo ? "the class" : t.name)}"></label>`; }).join("")}</div>`
          + `<span class="kho-pk-hint">${solo ? "Number of students in the class" : "Students in each team"}. On each new turn, spin to pick who comes up (no repeats).</span>` : "");
      host.querySelectorAll("[data-on]").forEach((b) => b.onclick = () => { const x = pkLoad(); x.on = b.dataset.on === "1"; pkSave(x); picker.field(host, teams); });
      host.querySelectorAll("input[data-k]").forEach((inp) => inp.onchange = inp.oninput = () => {
        const v = parseInt(inp.value, 10); if (!(v >= 1)) return;
        const x = pkLoad(); x.n[inp.dataset.k] = Math.min(PK_MAX, v); pkSave(x);
      });
    },
    // Hàng trong bảng Teacher: bật/tắt quay số, xoá danh sách đã lên (sang lớp khác)
    teacherRow(host) {
      if (!host) return;
      const d = pkLoad();
      host.className = "kho-pk-trow";
      host.innerHTML = `<span class="lb">Pick a student</span><div class="kho-pk-sw"><button type="button" data-on="1" aria-pressed="${d.on}">On</button><button type="button" data-on="0" aria-pressed="${!d.on}">Off</button></div>`
        + `<button type="button" class="kho-pk-link" data-r="reset">New class · start over</button><small data-r="msg">${d.on ? "A spin screen opens on each new turn. 🎲 spins any time." : "Off: no spin screen. 🎲 still spins any time."}</small>`;
      host.querySelectorAll("[data-on]").forEach((b) => b.onclick = () => { const x = pkLoad(); x.on = b.dataset.on === "1"; pkSave(x); picker.teacherRow(host); });
      host.querySelector('[data-r="reset"]').onclick = () => {
        const x = pkLoad(); x.used = {}; x.at = 0; pkSave(x);
        picker.teacherRow(host); host.querySelector('[data-r="msg"]').textContent = "Done. Every student can be picked again.";
      };
    },
  };

  /* Hàng đổi cài đặt giữa ván trong bảng Teacher, giống hàng Level của Đập chuột.
     KHO.liveRow(host, { label, items: [[value, label, note]], cur, note, onPick(value) → dòng báo }) */
  function liveRow(host, o) {
    if (!host) return;
    host.className = "kho-lv";
    host.innerHTML = `<span class="lb">${esc(o.label)}</span><div class="sg">${o.items.map(([v, l, n]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${String(v) === String(o.cur)}">${esc(l)}${n ? `<small>${esc(n)}</small>` : ""}</button>`).join("")}</div><small>${esc(o.note || "")}</small>`;
    host.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => {
      const it = o.items.find(([v]) => String(v) === b.dataset.v);
      const msg = o.onPick(it ? it[0] : b.dataset.v);
      liveRow(host, Object.assign({}, o, { cur: it ? it[0] : b.dataset.v, note: msg || o.note }));
    });
  }

  window.KHO = { BASE, list, load, toMC, deck, imgURL, esc, optHTML, sortSets, groupSets, setOptions, program, subjRank, PROG_ORDER, SUBJ_ORDER, picker, liveRow };
})();
