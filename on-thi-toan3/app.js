import { TOPICS, SKILLS, EXAMS, round, exam, options, shuffle, fmt } from './de.js';
import { quai, nameOf } from './quai.js';

const KEY = 'sanquai3-v1', N = 10, MINS = 40;
const AVS = ['🐱', '🐶', '🐰', '🐼', '🦊', '🐯', '🐸', '🐵', '🦁', '🐨', '🐧', '🦄', '🐢', '🐬', '🦋', '🐙', '🦖', '🐻'];
const $app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 1/5 → phân số xếp dọc; không để số rời khỏi dấu và đơn vị khi xuống dòng
const txt = (s) => esc(s).replace(/\b1\/(\d)\b/g, '<span class="fr" role="img" aria-label="một phần $1"><i>1</i><i>$1</i></span>').replace(/(\d) (?=[+−×:=] )/g, '$1\u00a0').replace(/([+−×:=]) (?=[\d(?])/g, '$1\u00a0').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');
const score = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
const topicOf = (id) => TOPICS.find((t) => t.id === id);

// ---------- Dữ liệu trên máy ----------
let db = { kids: [], mute: false };
let saveOk = true;
try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* máy mới */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); saveOk = true; } catch (e) { saveOk = false; } };
try { navigator.storage?.persist?.(); } catch (e) { /* không sao */ }
const newKid = (name, av) => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, av, topics: {}, skills: {}, wrong: [], exams: [], cur: null });
const starsOf = (k) => Object.values(k.topics).reduce((s, t) => s + t.stars, 0);
const oldKids = () => { try { return (JSON.parse(localStorage.getItem('toan3-state')).profiles || []).filter((p) => p.name && !db.kids.some((k) => k.name === p.name)); } catch (e) { return []; } };

// ---------- Âm thanh ----------
let ac;
function beep(notes, type = 'triangle') {
  if (db.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    notes.forEach(([f, at, len]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len); });
  } catch (e) { /* không có tiếng */ }
}
const SND = { ok: () => beep([[660, 0, .12], [880, .09, .22]]), no: () => beep([[220, 0, .25]]), win: () => beep([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .4]]) };

// ---------- Trạng thái màn hình ----------
let ui = { at: 'home' }, kid = null, g = null, tick = 0;
const go = (at, more = {}) => { ui = { at, ...more }; draw(); window.scrollTo(0, 0); };

// ---------- Ghi kết quả ----------
function record(q, ok) {
  const s = kid.skills[q.s] = kid.skills[q.s] || [0, 0]; s[0]++; if (ok) s[1]++;
  const i = kid.wrong.findIndex((w) => w.q === q.q && w.vis === q.vis);
  if (ok && i >= 0) kid.wrong.splice(i, 1);
  if (!ok && i < 0) { const { opts, ...keep } = q; kid.wrong.unshift(keep); kid.wrong.length = Math.min(kid.wrong.length, 40); }
}
// Dạng nào hay sai thì ra nhiều hơn (tối đa gấp 3)
const weak = (id) => { const s = kid.skills[id]; return !s || s[0] < 2 ? 1.5 : 1 + 2 * (1 - s[1] / s[0]); };

// ---------- Trận đấu ----------
function startRound(topic) {
  const qs = topic === 'sai' ? shuffle(kid.wrong).slice(0, N).map((q) => ({ ...q })) : round(topic, N, weak);
  g = { topic, qs, i: 0, ok: 0, streak: 0, best: 0 };
  openQ(); go('fight');
}
function openQ() { const q = g.qs[g.i]; Object.assign(g, { opts: q.fields ? null : options(q), vals: q.fields ? q.fields.map(() => '') : [], on: 0, tries: 0, bad: [], done: null, hit: false, warn: '' }); }
function answer(right, pickd) {
  const q = g.qs[g.i]; g.warn = '';
  if (right) { g.done = 'good'; g.hit = true; if (!g.tries) { g.ok++; g.streak++; g.best = Math.max(g.best, g.streak); } record(q, !g.tries); SND.ok(); }
  else {
    g.tries++; g.streak = 0; SND.no();
    if (pickd != null) g.bad.push(pickd);
    if (g.tries > 1 || (g.opts && g.opts.length === 2)) { g.done = 'bad'; record(q, false); }
  }
  save(); draw();
  if (g.done) document.querySelector('.next')?.focus({ preventScroll: true });
}
const clean = (v) => v.replace(/^0+(?=\d)/, '');
function check() {
  const q = g.qs[g.i], miss = g.vals.findIndex((v) => v === '');
  if (miss >= 0) { g.on = miss; g.warn = 'Còn ô trống, điền nốt đã nhé.'; return draw(); }
  answer(q.fields.every((f, i) => clean(g.vals[i]) === f.a));
}
function next() {
  if (g.i + 1 < g.qs.length) { g.i++; openQ(); draw(); return window.scrollTo(0, 0); }
  const r = g.ok / g.qs.length; g.stars = r >= .9 ? 3 : r >= .7 ? 2 : r >= .5 ? 1 : 0;
  if (topicOf(g.topic)) { const t = kid.topics[g.topic] = kid.topics[g.topic] || { stars: 0, best: 0, n: 0 }; t.n++; t.stars = Math.max(t.stars, g.stars); t.best = Math.max(t.best, g.ok); }
  save(); if (g.stars) SND.win(); go('end');
}

// ---------- Thi thử ----------
function startExam(no) { kid.cur = { no, i: 0, left: MINS * 60, ans: exam(no).map((q) => (q.fields ? q.fields.map(() => '') : null)) }; save(); openExam(); }
function openExam() { g = { exam: true, qs: exam(kid.cur.no), on: 0 }; go('exam'); clearInterval(tick); tick = setInterval(() => {
  if (ui.at !== 'exam' || !kid?.cur) return clearInterval(tick);
  if (document.hidden) return;
  const c = kid.cur; c.left--; if (c.left % 5 === 0) save();
  const el = document.getElementById('clock'); if (el) { el.textContent = mmss(c.left); el.classList.toggle('low', c.left < 300); }
  if (c.left <= 0) finishExam();
}, 1000); }
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;
const answered = (a) => (Array.isArray(a) ? a.every((x) => x !== '') : a != null);
function mark(q, a) { // điểm của một câu; bài hai bước được tính điểm từng bước
  if (!q.fields) return a === q.a ? q.pt : 0;
  const ok = q.fields.map((f, i) => clean(a[i]) === f.a);
  if (q.t === 'lv') return (ok[0] ? .5 : 0) + (ok[1] ? 1 : 0);
  return ok.every(Boolean) ? q.pt : 0;
}
function finishExam() {
  clearInterval(tick);
  const c = kid.cur, pts = g.qs.map((q, i) => mark(q, c.ans[i])), sum = pts.reduce((x, y) => x + y, 0);
  g.qs.forEach((q, i) => record(q, pts[i] === q.pt));
  kid.exams.push({ no: c.no, sc: sum, used: MINS * 60 - Math.max(0, c.left), at: Date.now() });
  g.res = { no: c.no, sum, pts, ans: c.ans, used: MINS * 60 - Math.max(0, c.left) };
  kid.cur = null; save(); if (sum >= 5) SND.win(); go('examEnd');
}

// ---------- Vẽ màn hình ----------
const stars = (n) => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
const pad = (ok) => `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="key" data-a="key" data-v="${n}">${n}</button>`).join('')}<button class="key del" data-a="key" data-v="del" aria-label="Xoá">⌫</button><button class="key" data-a="key" data-v="0">0</button><button class="key ok" data-a="${ok[0]}">${ok[1]}</button></div>`;
const isCalc = (q) => /^[\d(?]/.test(q.q) && q.q.length < 22;
const qBody = (q) => `<p class="qt ${isCalc(q) ? 'calc' : ''}">${txt(q.q)}</p>${q.vis ? `<div class="vis">${q.vis}</div>` : ''}`;
const fields = (q, vals, on, cls = () => '', lock = false) => `<div class="fs">${q.fields.map((f, i) => `<div class="f">${f.label ? `<span class="l">${txt(f.label)}</span>` : ''}<button class="box ${on === i && !lock ? 'on' : ''} ${cls(i)}" data-a="box" data-v="${i}" ${lock ? 'disabled' : ''} aria-label="${esc(f.label || 'Đáp án')}: ${vals[i] || 'trống'}">${vals[i] ? fmt(vals[i]) : '&nbsp;'}</button>${f.unit ? `<span>${esc(f.unit)}</span>` : ''}</div>`).join('')}</div>`;
const optGrid = (os, cls, lock) => `<div class="opts ${os.length === 3 && os.every((o) => o.length < 4) ? 'k3' : ''}">${os.map((o, i) => `<button class="opt ${cls(o)}" data-a="opt" data-v="${i}" ${lock(o) ? 'disabled' : ''}>${txt(o)}</button>`).join('')}</div>`;
const head = (back, title, extra = '') => `<div class="top"><button class="btn sm" data-a="${back}">← Quay lại</button><span class="t">${title}</span><span class="sp"></span>${extra}</div>`;
const muteBtn = () => `<button class="btn sm" data-a="mute" aria-label="${db.mute ? 'Bật tiếng' : 'Tắt tiếng'}">${db.mute ? '🔇' : '🔊'}</button>`;

const VIEW = {
  home: () => `<main class="home">
    <div class="gang">${['bang', 'boss', 'an', 'hinh'].map((x) => `<div>${quai(x)}</div>`).join('')}</div>
    <h1>Săn Quái Toán 3</h1>
    <p class="lead">${db.kids.length ? 'Hôm nay ai đi săn?' : 'Ôn thi học kì 1 cùng bầy quái. Thêm tên các bạn để bắt đầu nhé!'}</p>
    ${saveOk ? '' : '<p class="say bad">Máy không cho lưu dữ liệu, tắt chế độ duyệt riêng tư rồi mở lại nhé.</p>'}
    <div class="kids">${db.kids.map((k) => `<button class="kid" data-a="kid" data-v="${k.id}"><span class="av">${k.av}</span><b>${esc(k.name)}</b><span class="soft">⭐ ${starsOf(k)}/27</span><span class="soft">${k.exams.length ? `Thi cao nhất: ${score(Math.max(...k.exams.map((e) => e.sc)))}` : 'Chưa thi thử'}</span></button>`).join('')}
      <button class="kid add" data-a="add"><span class="av">＋</span><b>Thêm bạn</b></button></div>
    <div class="row mid">${oldKids().length ? `<button class="btn sm" data-a="import">Lấy tên từ app Toán lớp 3 (${oldKids().map((p) => esc(p.name)).join(', ')})</button>` : ''}${db.kids.length ? '<button class="btn sm" data-a="teacher">Dành cho cô</button>' : ''}${muteBtn()}</div>
  </main>`,

  map: () => `<main>${head('home', `${kid.av} ${esc(kid.name)}`, `<b>⭐ ${starsOf(kid)}/27</b>${muteBtn()}`)}
    <div class="map">${TOPICS.map((t) => { const p = kid.topics[t.id], s = p ? p.stars : 0; return `<button class="isle" data-a="play" data-v="${t.id}"><div>${quai(t.id, s >= 2 ? 'love' : 'ok', s === 3)}</div><div class="info"><b>${t.name}</b><small>${t.sub}</small><small class="bai">${t.bai}</small>${stars(s)}</div></button>`; }).join('')}</div>
    <div class="two">
      <button class="isle boss" data-a="exams"><div>${quai('boss')}</div><div class="info"><b>Thi thử</b><small>${kid.cur ? `Đang làm dở đề số ${kid.cur.no}, còn ${mmss(kid.cur.left)}` : `${EXAMS} đề, mỗi đề 40 phút, chấm thang 10`}</small></div></button>
      <button class="isle" data-a="play" data-v="mix"><div>${quai('mix')}</div><div class="info"><b>Trộn tất cả</b><small>10 câu đủ dạng</small></div></button>
      <button class="isle" data-a="play" data-v="sai" ${kid.wrong.length ? '' : 'disabled'}><div>${quai('sai', kid.wrong.length ? 'ok' : 'love')}</div><div class="info"><b>Ôn câu sai</b><small>${kid.wrong.length ? `Còn ${kid.wrong.length} câu cần làm lại` : 'Chưa có câu nào sai'}</small></div></button>
    </div></main>`,

  fight: () => {
    const q = g.qs[g.i], left = g.qs.length - g.i - (g.done === 'good' ? 1 : 0), lock = !!g.done, t = topicOf(g.topic);
    const mood = g.hit ? (left ? 'ouch' : 'love') : 'ok';
    const body = q.fields
      ? `<div class="work">${fields(q, g.vals, g.on, (i) => (lock ? (clean(g.vals[i]) === q.fields[i].a ? 'yes' : 'no') : ''), lock)}${lock ? '' : pad(['check', 'Đánh!'])}</div>`
      : optGrid(g.opts, (o) => (g.bad.includes(o) ? 'no' : lock && o === q.a ? 'yes' : ''), (o) => lock || g.bad.includes(o));
    return `<main>${head('quit', t ? t.name : nameOf(g.topic), muteBtn())}
    <div class="fight"><section class="panel foe"><div class="pic ${g.hit ? 'hit' : 'idle'}">${quai(g.topic, mood)}</div><b>${nameOf(g.topic)}</b>
      <div class="hp" role="img" aria-label="Quái còn ${left} máu"><i style="width:${left / g.qs.length * 100}%"></i></div>
      <div class="hero"><span class="av">${kid.av}</span><span>${g.streak > 1 ? `🔥 Đúng liền ${g.streak} câu` : `Đúng ngay ${g.ok} câu`}</span></div></section>
    <section class="panel q"><div class="meta"><span>Câu ${g.i + 1}/${g.qs.length}</span><span>${SKILLS.find((s) => s.id === q.s).name}</span></div>
      ${qBody(q)}
      ${body}
      ${g.warn ? `<div class="say hint" role="status">${g.warn}</div>` : ''}
      ${!lock && g.tries ? `<div class="say hint" role="status">Chưa đúng, thử lại lần nữa nhé. ${txt(q.hint)}</div>` : ''}
      ${g.done === 'good' ? `<div class="say good" role="status">${g.tries ? 'Đúng rồi! Lần sau làm được ngay từ đầu nhé.' : ['Trúng đòn!', 'Chính xác!', 'Quái choáng rồi!', 'Giỏi quá!'][g.i % 4]}<p class="ex">${txt(q.ex)}</p></div>` : ''}
      ${g.done === 'bad' ? `<div class="say bad" role="status">Đáp án đúng: ${txt(q.a)}<p class="ex">${txt(q.ex)}</p></div>` : ''}
      ${lock ? `<button class="btn go next" data-a="next">${g.i + 1 < g.qs.length ? 'Câu tiếp theo' : 'Xem kết quả'}</button>` : ''}
    </section></div></main>`;
  },

  end: () => {
    const wrong = g.qs.length - g.ok, msg = ['Quái chạy mất rồi, thử lại nhé!', 'Quái bắt đầu nể bạn rồi!', `${nameOf(g.topic)} đã làm bạn với ${esc(kid.name)}!`, `${nameOf(g.topic)} đội vương miện mừng ${esc(kid.name)}!`][g.stars];
    return `<main><div class="end panel"><div class="pic">${quai(g.topic, g.stars >= 2 ? 'love' : 'ok', g.stars === 3)}</div><h2>${msg}</h2>${stars(g.stars)}
      <p>Đúng ngay lần đầu <b>${g.ok}/${g.qs.length}</b> câu. Dài nhất đúng liền ${g.best} câu.</p>
      ${wrong ? `<p class="soft">${wrong} câu chưa đúng ngay được cất vào “Ôn câu sai”.</p>` : ''}
      <div class="row mid">${g.topic === 'sai' && !kid.wrong.length ? '' : '<button class="btn go" data-a="again">Chơi lại, câu mới</button>'}<button class="btn" data-a="map">Về bản đồ</button></div></div></main>`;
  },

  exams: () => `<main>${head('map', 'Thi thử học kì 1')}<div class="panel"><h2>Chọn đề</h2><p>Mỗi đề 18 câu, 40 phút, thang điểm 10. Phần 1 chọn đáp án, phần 2 làm ra nháp rồi gõ kết quả. Lúc thi không có gợi ý.</p>
    <p class="soft">Cùng số đề thì các bạn làm y như nhau, thi xong so điểm được.</p>
    ${kid.cur ? `<p style="margin-top:12px"><button class="btn go" data-a="resume">Làm tiếp đề số ${kid.cur.no} (còn ${mmss(kid.cur.left)})</button></p>` : ''}
    <div class="exams">${Array.from({ length: EXAMS }, (_, i) => { const m = kid.exams.filter((e) => e.no === i + 1); return `<button class="btn" data-a="exam" data-v="${i + 1}"><b>Đề số ${i + 1}</b><small class="soft">${m.length ? `Cao nhất: ${score(Math.max(...m.map((e) => e.sc)))} điểm` : 'Chưa làm'}</small></button>`; }).join('')}</div></div></main>`,

  exam: () => {
    const c = kid.cur, i = c.i, q = g.qs[i], a = c.ans[i], n = c.ans.filter(answered).length;
    return `<main><div class="top"><button class="btn sm" data-a="pause">Tạm dừng</button><span class="t">Đề số ${c.no}</span><span class="sp"></span><span class="clock ${c.left < 300 ? 'low' : ''}" id="clock" role="timer">${mmss(c.left)}</span><button class="btn sm go" data-a="submit">Nộp bài</button></div>
    <div class="nums">${g.qs.map((_, k) => `<button class="${answered(c.ans[k]) ? 'done' : ''} ${k === i ? 'cur' : ''}" data-a="goto" data-v="${k}" aria-label="Câu ${k + 1}${answered(c.ans[k]) ? ', đã làm' : ''}">${k + 1}</button>`).join('')}</div>
    <section class="panel q"><div class="meta"><span>Phần ${q.part}: ${q.part === 1 ? 'Trắc nghiệm' : 'Tự luận'}</span><span>Câu ${i + 1}</span><span>${score(q.pt)} điểm</span></div>${qBody(q)}
      ${q.fields ? `<div class="work">${fields(q, a, g.on)}${pad(['enext', 'Xong'])}</div>` : optGrid(q.opts, (o) => (o === a ? 'on' : ''), () => false)}
      <div class="row"><button class="btn sm" data-a="goto" data-v="${i - 1}" ${i ? '' : 'disabled'}>← Câu trước</button><span class="sp"></span><button class="btn sm" data-a="goto" data-v="${i + 1}" ${i + 1 < g.qs.length ? '' : 'disabled'}>Câu sau →</button></div></section>
    ${ui.ask ? `<div class="ov"><div class="panel" role="dialog" aria-modal="true"><h2>Nộp bài?</h2><p>${n < g.qs.length ? `Còn ${g.qs.length - n} câu chưa làm xong. Nộp rồi không sửa được nữa.` : 'Đã làm đủ 18 câu. Nộp rồi không sửa được nữa.'}</p><div class="row"><button class="btn go" data-a="finish">Nộp bài</button><button class="btn" data-a="noask">Làm tiếp</button></div></div></div>` : ''}</main>`;
  },

  examEnd: () => {
    const r = g.res, his = kid.exams.filter((e) => e.no === r.no), others = db.kids.filter((k) => k !== kid).map((k) => [k, k.exams.filter((e) => e.no === r.no)]).filter(([, e]) => e.length);
    const show = (q, a) => (!q.fields ? a || 'Bỏ trống' : q.fields.map((f, i) => `${f.label ? f.label.replace(/:$/, '') + ': ' : ''}${a[i] ? fmt(clean(a[i])) : 'bỏ trống'}`).join('; '));
    return `<main><div class="end panel"><div class="pic">${quai('boss', r.sum >= 7 ? 'love' : 'ok', r.sum >= 9)}</div><h2>Đề số ${r.no}: ${r.sum >= 9 ? 'Rồng Điểm Mười bái phục!' : r.sum >= 7 ? 'Rồng phải gật đầu khen!' : r.sum >= 5 ? 'Qua rồi, ôn thêm là lên điểm!' : 'Ôn lại các câu sai rồi thi lại nhé!'}</h2>
      <div class="score">${score(r.sum)}</div><p>Làm trong ${Math.max(1, Math.round(r.used / 60))} phút, đúng trọn vẹn ${r.pts.filter((p, i) => p === g.qs[i].pt).length}/${g.qs.length} câu.</p>
      ${his.length > 1 ? `<p class="soft">Các lần làm đề này: ${his.map((e) => score(e.sc)).join(' → ')}</p>` : ''}
      ${others.length ? `<p class="soft">${others.map(([k, e]) => `${k.av} ${esc(k.name)}: ${score(Math.max(...e.map((x) => x.sc)))}`).join(' · ')}</p>` : ''}
      <div class="row mid">${kid.wrong.length ? '<button class="btn go" data-a="play" data-v="sai">Ôn câu sai</button>' : ''}<button class="btn" data-a="map">Về bản đồ</button></div></div>
      <div class="list">${g.qs.map((q, i) => { const ok = r.pts[i] === q.pt; return `<div class="item ${ok ? 'ok' : 'no'}"><div class="meta"><span class="${ok ? 'good-t' : 'bad-t'}">${ok ? '✓' : '✗'} Câu ${i + 1}</span><span>${score(r.pts[i]).replace('.', ',')}/${score(q.pt)} điểm</span></div><div>${txt(q.q)}</div>${q.vis ? `<div class="vis">${q.vis}</div>` : ''}<div class="a ${ok ? 'good-t' : 'bad-t'}">Bài làm: ${txt(show(q, r.ans[i]))}</div>${ok ? '' : `<div class="a good-t">Đáp án: ${txt(q.a)}</div><div class="soft">${txt(q.ex)}</div>`}</div>`; }).join('')}</div></main>`;
  },

  teacher: () => `<main class="teacher">${head('home', 'Dành cho cô')}${db.kids.map((k) => {
    const per = TOPICS.map((t) => { const s = SKILLS.filter((x) => x.t === t.id && k.skills[x.id]).map((x) => k.skills[x.id]), n = s.reduce((a, x) => a + x[0], 0), ok = s.reduce((a, x) => a + x[1], 0); return [t, n, ok, k.topics[t.id]?.stars || 0]; });
    const bad = SKILLS.filter((s) => k.skills[s.id] && k.skills[s.id][0] >= 2 && k.skills[s.id][1] / k.skills[s.id][0] < .7).sort((a, b) => k.skills[a.id][1] / k.skills[a.id][0] - k.skills[b.id][1] / k.skills[b.id][0]).slice(0, 6);
    return `<section class="panel"><div class="row"><h2>${k.av} ${esc(k.name)}</h2><span class="sp"></span><button class="btn sm" data-a="edit" data-v="${k.id}">Sửa tên</button><button class="btn sm danger" data-a="del" data-v="${k.id}">${ui.del === k.id ? 'Bấm lần nữa để xoá hẳn' : 'Xoá'}</button></div>
    <p style="margin-top:8px"><b>Nên ôn thêm:</b> ${bad.length ? bad.map((s) => `${s.name} (đúng ${k.skills[s.id][1]}/${k.skills[s.id][0]})`).join(', ') : 'chưa thấy dạng nào yếu rõ.'}</p>
    <div class="scroll"><table class="tb"><tr><th>Chủ đề</th><th>Bài trong sách</th><th>Đúng ngay</th><th>Sao</th></tr>${per.map(([t, n, ok, s]) => `<tr><td>${t.name}</td><td>${t.bai}</td><td class="n">${n ? `${ok}/${n} (${Math.round(ok / n * 100)}%)` : 'Chưa làm'}</td><td>${stars(s)}</td></tr>`).join('')}</table></div>
    <p style="margin-top:10px"><b>Thi thử:</b> ${k.exams.length ? k.exams.slice(-8).map((e) => `đề ${e.no} được ${score(e.sc)} (${Math.max(1, Math.round(e.used / 60))} phút, ${new Date(e.at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })})`).join('; ') : 'chưa thi lần nào.'}</p></section>`;
  }).join('')}<p class="soft">Dữ liệu chỉ nằm trên máy này.</p></main>`,
};
const modal = () => (ui.form ? `<div class="ov"><form class="panel" data-form role="dialog" aria-modal="true"><h2>${ui.form.id ? 'Sửa tên' : 'Thêm bạn'}</h2><label>Tên<input id="nm" maxlength="16" autocomplete="off" value="${esc(ui.form.name)}"></label><div class="avs">${AVS.map((a) => `<button type="button" class="${a === ui.form.av ? 'on' : ''}" data-a="av" data-v="${a}">${a}</button>`).join('')}</div><div class="row"><button class="btn go" type="submit">Lưu</button><button class="btn" type="button" data-a="close">Thôi</button></div></form></div>` : '');
function draw() { $app.innerHTML = VIEW[ui.at]() + modal(); if (g) g.hit = false; if (ui.form?.fresh) { ui.form.fresh = false; document.getElementById('nm').focus(); } }

// ---------- Bấm nút ----------
function key(v) {
  const ex = ui.at === 'exam', vals = ex ? kid.cur.ans[kid.cur.i] : g?.vals;
  if (!(ex || ui.at === 'fight') || !Array.isArray(vals) || !vals.length || (!ex && g.done) || ui.ask) return;
  const x = vals[g.on]; vals[g.on] = v === 'del' ? x.slice(0, -1) : x.length < 5 ? x + v : x;
  g.warn = ''; if (ex) save(); draw();
}
const ACT = {
  home: () => { kid = null; go('home'); }, map: () => go('map'), quit: () => go('map'), teacher: () => go('teacher'), exams: () => go('exams'),
  kid: (v) => { kid = db.kids.find((k) => k.id === v); go('map'); },
  add: () => { ui.form = { name: '', av: AVS.find((a) => !db.kids.some((k) => k.av === a)) || AVS[0], fresh: true }; draw(); },
  edit: (v) => { const k = db.kids.find((x) => x.id === v); ui.form = { id: v, name: k.name, av: k.av, fresh: true }; draw(); },
  av: (v) => { ui.form.name = document.getElementById('nm').value; ui.form.av = v; draw(); }, close: () => { ui.form = null; draw(); },
  import: () => { oldKids().forEach((p) => db.kids.push(newKid(p.name, p.avatar || AVS[0]))); save(); draw(); },
  del: (v) => { if (ui.del === v) { db.kids = db.kids.filter((k) => k.id !== v); save(); go(db.kids.length ? 'teacher' : 'home'); } else { ui.del = v; draw(); } },
  mute: () => { db.mute = !db.mute; save(); draw(); },
  play: (v) => startRound(v), again: () => startRound(g.topic), next, check, key,
  box: (v) => { g.on = +v; draw(); },
  opt: (v) => { if (ui.at === 'exam') { const c = kid.cur; c.ans[c.i] = g.qs[c.i].opts[v]; save(); draw(); } else { const o = g.opts[v]; answer(o === g.qs[g.i].a, o); } },
  exam: (v) => startExam(+v), resume: openExam, pause: () => { clearInterval(tick); save(); go('map'); },
  goto: (v) => { kid.cur.i = Math.max(0, Math.min(g.qs.length - 1, +v)); g.on = 0; save(); draw(); },
  enext: () => { const c = kid.cur, m = c.ans[c.i].findIndex((x) => x === ''); if (m >= 0 && m !== g.on) { g.on = m; draw(); } else if (c.i + 1 < g.qs.length) ACT.goto(c.i + 1); else ACT.submit(); },
  submit: () => { ui.ask = true; draw(); }, noask: () => { ui.ask = false; draw(); }, finish: finishExam,
};
$app.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b.dataset.v); });
$app.addEventListener('submit', (e) => { e.preventDefault(); const f = ui.form, nm = document.getElementById('nm').value.trim(); if (!nm) return document.getElementById('nm').focus(); if (f.id) Object.assign(db.kids.find((k) => k.id === f.id), { name: nm, av: f.av }); else db.kids.push(newKid(nm, f.av)); ui.form = null; save(); draw(); });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || ui.form) return;
  if (/^\d$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (ui.at === 'fight') { if (g.done) next(); else if (g.qs[g.i].fields) check(); } else if (ui.at === 'exam' && !ui.ask && g.qs[kid.cur.i].fields) ACT.enext(); }
});
addEventListener('pagehide', save);
draw();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
