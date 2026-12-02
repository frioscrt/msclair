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

  window.KHO = { BASE, list, load, toMC, deck, imgURL, esc, optHTML, sortSets, groupSets, setOptions, program, subjRank, PROG_ORDER, SUBJ_ORDER };
})();
