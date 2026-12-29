// Ngân hàng câu hỏi ôn thi học kì 1 Toán 3 (Kết nối tri thức, tập 1, Bài 1–44).
// Dùng chung cho game Săn Quái Toán 3 và cho file xuat-kho.mjs (xuất bộ đề vào Game Library).
//
// Một câu: { t, s, q, a, w, fields?, vis?, hint, ex, tf? }
//   t: chủ đề · s: dạng bài · q: đề bài · a: đáp án (chữ) · w: đáp án nhiễu
//   fields: các ô bé tự gõ số [{ label, a, unit }] (không có thì là câu trắc nghiệm)
//   vis: hình SVG · hint: gợi ý khi sai lần đầu · ex: cách làm · tf: câu đúng/sai

// ---------- Ngẫu nhiên (gieo hạt được, để "Đề số 3" lần nào mở ra cũng giống nhau) ----------
let rnd = Math.random;
export function seed(n) {
  if (n == null) { rnd = Math.random; return; }
  let s = (n * 2654435761) >>> 0;
  rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
export const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const until = (make, ok) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('Không tìm được số phù hợp'); };

// ---------- Tiện ích ----------
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const NAMES = ['Nam', 'Mai', 'An', 'Lan', 'Minh', 'Hoa', 'Bình', 'Thảo', 'Khoa', 'Vy', 'Việt', 'Mi'];
const two = () => { const a = pick(NAMES); return [a, until(() => pick(NAMES), (x) => x !== a)]; };

// Ba đáp án nhiễu: ưu tiên lỗi hay gặp, thiếu thì thêm số gần đáp án
function near(a, cands = []) {
  const out = [];
  const add = (x) => { if (Number.isInteger(x) && x >= 0 && x !== a && !out.includes(x) && out.length < 3) out.push(x); };
  cands.forEach(add);
  shuffle(a > 30 ? [a + 10, a - 10, a + 1, a - 1, a + 2] : [a + 1, a - 1, a + 2, a - 2, a + 3]).forEach(add);
  for (let k = 3; out.length < 3; k++) add(a + k);
  return out;
}
// Câu tự gõ một số
const num = (q, a, o = {}) => {
  const u = o.unit ? ' ' + o.unit : '';
  return { q, a: fmt(a) + u, w: near(a, o.w).map((x) => fmt(x) + u), fields: [{ label: o.label || '', a: String(a), unit: o.unit || '' }], vis: o.vis, hint: o.hint, ex: o.ex };
};
const mc = (q, a, w, o = {}) => ({ q, a: String(a), w: w.map(String), vis: o.vis, hint: o.hint, ex: o.ex });
const tf = (q, ok, o = {}) => ({ q, a: ok ? 'Đúng' : 'Sai', w: [ok ? 'Sai' : 'Đúng'], tf: true, vis: o.vis, hint: o.hint, ex: o.ex });
const sign = (x, y) => (x > y ? '>' : x < y ? '<' : '=');
const cmp = (l, r, x, y, o = {}) => {
  const s = sign(x, y);
  return { q: `Điền dấu >, <, = vào chỗ chấm: ${l} … ${r}`, a: s, w: ['>', '<', '='].filter((c) => c !== s), keep: true, hint: o.hint || 'Tính từng bên ra số rồi mới so sánh.', ex: o.ex || `${l} = ${fmt(x)}; ${r} = ${fmt(y)}. Vì ${fmt(x)} ${s} ${fmt(y)} nên điền dấu ${s}.` };
};

const CS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
export function doc(n) {
  if (n === 1000) return 'một nghìn';
  const t = Math.floor(n / 100), c = Math.floor(n / 10) % 10, d = n % 10;
  let s = CS[t] + ' trăm';
  if (!c && !d) return s;
  if (!c) return s + ' linh ' + CS[d];
  s += c === 1 ? ' mười' : ' ' + CS[c] + ' mươi';
  if (d) s += ' ' + (d === 5 ? 'lăm' : d === 1 && c > 1 ? 'mốt' : d === 4 && c > 1 ? 'tư' : CS[d]);
  return s;
}

// ---------- Hình vẽ ----------
const INK = '#2b2f4a', BLUE = '#2b7fd4', RED = '#d9415d', FILL = '#cfe8ff', SUN = '#ffc94d';
const svg = (body, w = 320, h = 190) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><rect width="${w}" height="${h}" rx="12" fill="#fff"/>${body}</svg>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.at || 'middle'}" font-family="system-ui,-apple-system,Arial,sans-serif" font-size="${o.fs || 18}" font-weight="700" fill="${o.c || INK}">${s}</text>`;
const L = (x1, y1, x2, y2, c = INK, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const P = (pts, f = FILL) => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${f}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
const dot = (x, y, c = RED) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${c}"/>`;

const V = {
  // Đoạn thẳng AB có M nằm giữa; la, lb là nhãn độ dài hai phần
  seg(n, p, la, lb, whole) {
    const x0 = 30, x1 = 290, m = x0 + (x1 - x0) * p;
    return svg(L(x0, 90, x1, 90) + dot(x0, 90) + dot(x1, 90) + dot(m, 90) + T(x0, 70, n[0]) + T(m, 70, n[1]) + T(x1, 70, n[2])
      + (la ? T((x0 + m) / 2, 116, la, { fs: 16, c: BLUE }) : '') + (lb ? T((m + x1) / 2, 116, lb, { fs: 16, c: BLUE }) : '')
      + (whole ? L(x0, 140, x1, 140, BLUE, 2) + L(x0, 133, x0, 147, BLUE, 2) + L(x1, 133, x1, 147, BLUE, 2) + T(160, 165, whole, { fs: 16, c: BLUE }) : ''), 320, 180);
  },
  circle(o, n, chord) {
    const cx = 160, cy = 98, r = 74, at = (d) => [cx + r * Math.cos(d * Math.PI / 180), cy - r * Math.sin(d * Math.PI / 180)];
    const lab = (d, s) => T(cx + (r + 15) * Math.cos(d * Math.PI / 180), cy - (r + 15) * Math.sin(d * Math.PI / 180) + 6, s);
    const A = at(160), B = at(-20), C = at(75), D = at(-60), E = at(-130);
    return svg(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` + L(...A, ...B, BLUE) + L(cx, cy, ...C, RED)
      + (chord ? L(...D, ...E, '#5a9a3c') + lab(-60, n[3]) + lab(-130, n[4]) : '') + dot(cx, cy, INK) + T(cx + 4, cy + 24, o) + lab(160, n[0]) + lab(-20, n[1]) + lab(75, n[2]), 320, 200);
  },
  angle(deg, turn, n) {
    const cx = 160, cy = 110, r = 90, p = (d) => [cx + r * Math.cos(d * Math.PI / 180), cy - r * Math.sin(d * Math.PI / 180)];
    // đặt đỉnh sao cho góc nằm giữa khung
    const mid = (turn + deg / 2) * Math.PI / 180, dx = -45 * Math.cos(mid), dy = 45 * Math.sin(mid);
    const A = p(turn), B = p(turn + deg), mv = ([x, y]) => [x + dx, y + dy];
    const a = mv(A), b = mv(B), o = mv([cx, cy]);
    const out = (q) => [q[0] + (q[0] - o[0]) * 0.16, q[1] + (q[1] - o[1]) * 0.16 + 6];
    return svg(L(...o, ...a) + L(...o, ...b) + dot(...o) + T(...out(a), n[0]) + T(...out(b), n[2]) + T(o[0] - 16 * Math.cos(mid), o[1] + 16 * Math.sin(mid) + 6, n[1]), 320, 220);
  },
  poly(pts, names) {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return svg(P(pts) + (names ? pts.map((p, i) => { const d = Math.hypot(p[0] - cx, p[1] - cy); return T(p[0] + (p[0] - cx) / d * 15, p[1] + (p[1] - cy) / d * 15 + 6, names[i]); }).join('') : ''), 320, 200);
  },
  rect(names, top, side, w = 190, h = 100) {
    const x = (320 - w) / 2, y = (190 - h) / 2;
    return svg(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` + T(x - 12, y - 4, names[0]) + T(x + w + 12, y - 4, names[1]) + T(x + w + 12, y + h + 16, names[2]) + T(x - 12, y + h + 16, names[3])
      + (top ? T(160, y - 9, top, { fs: 16, c: BLUE }) : '') + (side ? T(x - 8, 101, side, { fs: 16, c: BLUE, at: 'end' }) : ''));
  },
  fan(k) { // tam giác có k đoạn kẻ từ đỉnh xuống đáy
    let s = P([[160, 20], [40, 170], [280, 170]]);
    for (let i = 1; i <= k; i++) s += L(160, 20, 40 + 240 * i / (k + 1), 170);
    return svg(s);
  },
  bent(n, l) {
    const p = [[30, 140], [110, 50], [200, 140], [290, 60]];
    let s = '';
    for (let i = 0; i < 3; i++) { s += L(...p[i], ...p[i + 1]); }
    const lp = [[42, 88], [180, 86], [272, 116]];
    return svg(s + p.map((q, i) => dot(...q) + T(q[0], q[1] + (i % 2 ? -13 : 25), n[i])).join('') + l.map((x, i) => T(...lp[i], x, { fs: 16, c: BLUE })).join(''));
  },
  box(kind) {
    const c = { cube: [100, 100, 40], cuboid: [170, 70, 40] }[kind];
    if (c) {
      const [w, h, d] = c, x = (320 - w - d) / 2, y = (190 - h - d) / 2 + d;
      return svg(P([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], '#e6f3ff') + P([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], '#a9d3f7') + P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]));
    }
    if (kind === 'ball') return svg(`<circle cx="160" cy="95" r="68" fill="${FILL}" stroke="${INK}" stroke-width="3"/><ellipse cx="160" cy="95" rx="68" ry="20" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 6"/>`);
    return svg(`<path d="M110 50 V140 A50 16 0 0 0 210 140 V50" fill="${FILL}" stroke="${INK}" stroke-width="3"/><ellipse cx="160" cy="50" rx="50" ry="16" fill="#e6f3ff" stroke="${INK}" stroke-width="3"/>`);
  },
  part(n, on, round) { // hình chia n phần bằng nhau, tô on phần
    let s = '';
    if (round) for (let i = 0; i < n; i++) {
      const a = (d) => [160 + 75 * Math.sin(d), 95 - 75 * Math.cos(d)], p = a(2 * Math.PI * i / n), q = a(2 * Math.PI * (i + 1) / n);
      s += `<path d="M160 95 L${p.map((x) => x.toFixed(1)).join(' ')} A75 75 0 ${n < 2 ? 1 : 0} 1 ${q.map((x) => x.toFixed(1)).join(' ')} Z" fill="${i < on ? SUN : '#fff'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    } else { const w = 270 / n; for (let i = 0; i < n; i++) s += `<rect x="${25 + w * i}" y="60" width="${w}" height="70" fill="${i < on ? SUN : '#fff'}" stroke="${INK}" stroke-width="3"/>`; }
    return svg(s);
  },
  therm(v) {
    const y = (t) => 170 - t * 3; let s = `<rect x="148" y="14" width="24" height="170" rx="12" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="155" y="${y(v)}" width="10" height="${190 - y(v)}" fill="${RED}"/><circle cx="160" cy="194" r="19" fill="${RED}" stroke="${INK}" stroke-width="3"/>`;
    for (let t = 0; t <= 50; t += 2) s += L(176, y(t), t % 10 ? 184 : 194, y(t), INK, t % 10 ? 1.5 : 2.5) + (t % 10 ? '' : T(200, y(t) + 6, t, { fs: 16, at: 'start' }));
    return svg(s + T(120, 30, '°C', { fs: 18 }), 320, 222);
  },
  jug(v) {
    const y = (t) => 170 - t * 0.14; let s = `<path d="M90 ${y(v)} H210 V170 H90 Z" fill="#8fd0f5"/><path d="M90 20 V170 H210 V20" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + L(90, y(v), 210, y(v), BLUE, 3);
    for (let t = 100; t <= 1000; t += 100) s += L(210, y(t), t % 200 ? 198 : 188, y(t), INK, 2) + (t % 200 ? '' : T(218, y(t) + 5, fmt(t) + ' ml', { fs: 14, at: 'start' }));
    return svg(s);
  },
  scale(gs) {
    let s = L(60, 120, 260, 120, INK, 5) + P([[160, 122], [130, 172], [190, 172]], SUN) + `<path d="M62 112 Q54 66 80 58 L74 46 H110 L104 58 Q130 66 122 112 Z" fill="#e9c49a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + T(92, 94, '?', { fs: 24 });
    const w = gs.length > 2 ? 37 : 46, x0 = 252 - gs.length * (w + 3);
    gs.forEach((g, i) => { s += `<rect x="${x0 + i * (w + 3)}" y="76" width="${w}" height="38" rx="6" fill="#d5dae6" stroke="${INK}" stroke-width="2.5"/>` + T(x0 + i * (w + 3) + w / 2, 100, g + ' g', { fs: gs.length > 2 ? 11.5 : 13 }); });
    return svg(s);
  },
  ruler(mm) {
    const u = 3.4, x = 24; let s = `<rect x="${x - 10}" y="92" width="${80 * u + 20}" height="62" rx="6" fill="#ffe9ae" stroke="${INK}" stroke-width="2.5"/>`;
    for (let i = 0; i <= 80; i++) s += L(x + i * u, 92, x + i * u, 92 + (i % 10 ? (i % 5 ? 9 : 15) : 23), INK, i % 10 ? 1 : 2) + (i % 10 ? '' : T(x + i * u, 134, i / 10, { fs: 15 }));
    return svg(s + T(294, 149, 'cm', { fs: 12, at: 'end' }) + `<polygon points="${x},70 ${x},86 ${x + mm * u - 16},86 ${x + mm * u},78 ${x + mm * u - 16},70" fill="#7cc36a" stroke="${INK}" stroke-width="2"/>` + `<line x1="${x + mm * u}" y1="78" x2="${x + mm * u}" y2="92" stroke="${RED}" stroke-width="1.5" stroke-dasharray="3 2"/>`);
  },
};

// ---------- Chủ đề ----------
export const TOPICS = [
  { id: 'so', name: 'Số đến 1000', sub: 'Đọc, viết, so sánh, cộng trừ', bai: 'Bài 1–2' },
  { id: 'bang', name: 'Bảng nhân chia', sub: 'Bảng 2 đến bảng 9', bai: 'Bài 4–6, 9–12' },
  { id: 'an', name: 'Số bí ẩn', sub: 'Tìm thành phần, một phần mấy', bai: 'Bài 3, 13, 14' },
  { id: 'hinh', name: 'Hình học', sub: 'Trung điểm, hình tròn, góc, khối', bai: 'Bài 7, 16–22' },
  { id: 'gap', name: 'Gấp và giảm', sub: 'Gấp lên, giảm đi, gấp mấy lần', bai: 'Bài 24, 27, 39' },
  { id: 'nc', name: 'Nhân chia số lớn', sub: 'Số có 2, 3 chữ số, chia có dư', bai: 'Bài 23, 25, 26, 36, 37' },
  { id: 'do', name: 'Đo lường', sub: 'mm, g, ml, nhiệt độ', bai: 'Bài 30–35' },
  { id: 'bt', name: 'Biểu thức', sub: 'Thứ tự tính, dấu ngoặc', bai: 'Bài 38, 42' },
  { id: 'lv', name: 'Toán hai bước', sub: 'Giải toán có lời văn', bai: 'Bài 28' },
];

export const SKILLS = [];
const add = (t, id, name, make) => SKILLS.push({ t, id, name, make });

// ===== 1. Số đến 1000 =====
add('so', 'viet', 'Đọc, viết số', () => {
  const n = R(101, 999), t = Math.floor(n / 100), c = Math.floor(n / 10) % 10, d = n % 10;
  return num(`Số “${doc(n)}” viết là:`, n, { w: [t * 100 + d * 10 + c, c * 100 + t * 10 + d, d * 100 + c * 10 + t].filter((x) => x > 99), hint: 'Viết lần lượt chữ số hàng trăm, hàng chục, hàng đơn vị. “Linh” nghĩa là hàng chục bằng 0.', ex: `${t} trăm, ${c} chục, ${d} đơn vị viết là ${n}.` });
});
add('so', 'cautao', 'Cấu tạo số', () => {
  const [t, c, d] = until(() => [R(1, 9), R(0, 9), R(0, 9)], ([a, b, e]) => b !== e && a !== b);
  const n = t * 100 + c * 10 + d;
  return num(`Số gồm ${t} trăm, ${c} chục và ${d} đơn vị là:`, n, { w: [t * 100 + d * 10 + c, c * 100 + t * 10 + d, d * 100 + c * 10 + t].filter((x) => x > 99), hint: 'Mỗi hàng viết một chữ số. Hàng nào không có thì viết 0.', ex: `${t} trăm ${c} chục ${d} đơn vị: ${t * 100} + ${c * 10} + ${d} = ${n}.` });
});
add('so', 'giatri', 'Giá trị của chữ số', () => {
  const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), i = R(0, 2), m = [100, 10, 1][i], n = ds[0] * 100 + ds[1] * 10 + ds[2];
  return num(`Chữ số ${ds[i]} trong số ${n} có giá trị là:`, ds[i] * m, { w: [ds[i], ds[i] * 10, ds[i] * 100, n % 100], hint: `Xem chữ số ${ds[i]} đứng ở hàng nào: trăm, chục hay đơn vị?`, ex: `Chữ số ${ds[i]} ở hàng ${['trăm', 'chục', 'đơn vị'][i]} nên có giá trị ${ds[i] * m}.` });
});
add('so', 'lien', 'Số liền trước, liền sau', () => {
  const s = rnd() < 0.5, n = pick([R(101, 998), R(11, 98) * 10, R(2, 9) * 100, R(11, 98) * 10 + 9]), a = s ? n + 1 : n - 1;
  return num(`Số liền ${s ? 'sau' : 'trước'} của số ${n} là:`, a, { w: [s ? n - 1 : n + 1, s ? n + 10 : n - 10, s ? n + 2 : n - 2], hint: s ? 'Liền sau là thêm 1 đơn vị.' : 'Liền trước là bớt 1 đơn vị.', ex: `${n} ${s ? '+' : '−'} 1 = ${a}.` });
});
add('so', 'lonbe', 'Số lớn nhất, bé nhất', () => {
  const [a, b, c] = until(() => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), () => true);
  const all = shuffle([a * 100 + b * 10 + c, a * 100 + c * 10 + b, b * 100 + a * 10 + c, c * 100 + b * 10 + a]), big = rnd() < 0.5, r = big ? Math.max(...all) : Math.min(...all);
  return mc(`Số ${big ? 'lớn' : 'bé'} nhất trong các số ${all.join(', ')} là:`, r, all.filter((x) => x !== r), { hint: 'So hàng trăm trước, bằng nhau thì so tới hàng chục.', ex: `So hàng trăm trước, rồi tới hàng chục và hàng đơn vị: số ${big ? 'lớn' : 'bé'} nhất là ${r}.` });
});
add('so', 'cong', 'Cộng trong phạm vi 1000', () => {
  const [a, b] = until(() => [R(105, 780), R(27, 690)], ([x, y]) => x + y < 1000 && (x % 10 + y % 10 >= 10 || Math.floor(x / 10) % 10 + Math.floor(y / 10) % 10 >= 10));
  const s = a + b;
  return num(`Đặt tính rồi tính: ${a} + ${b} = ?`, s, { w: [s - 10, s - 100, s + 10], hint: 'Cộng từ phải sang trái, nhớ 1 sang hàng bên cạnh khi được từ 10 trở lên.', ex: `${a} + ${b} = ${s}. Thử lại: ${s} − ${b} = ${a}.` });
});
add('so', 'tru', 'Trừ trong phạm vi 1000', () => {
  const [a, b] = until(() => [R(205, 990), R(28, 880)], ([x, y]) => x - y > 20 && (x % 10 < y % 10 || Math.floor(x / 10) % 10 < Math.floor(y / 10) % 10));
  const s = a - b;
  return num(`Đặt tính rồi tính: ${a} − ${b} = ?`, s, { w: [s + 10, s + 100, s - 10], hint: 'Trừ từ phải sang trái. Không trừ được thì mượn 1 ở hàng bên trái, nhớ trả lại.', ex: `${a} − ${b} = ${s}. Thử lại: ${s} + ${b} = ${a}.` });
});
add('so', 'sosanh', 'So sánh số và phép tính', () => {
  const a = R(12, 60) * 10, b = R(3, 35) * 10, d = pick([0, 0, 10, -10, 1, -1]);
  return rnd() < 0.5 ? cmp(`${a} + ${b}`, `${a + b + d}`, a + b, a + b + d, { ex: `${a} + ${b} = ${a + b}. Vì ${a + b} ${sign(a + b, a + b + d)} ${a + b + d} nên điền dấu ${sign(a + b, a + b + d)}.` })
    : cmp(`${a + b} − ${b}`, `${a + d}`, a, a + d, { ex: `${a + b} − ${b} = ${a}. Vì ${a} ${sign(a, a + d)} ${a + d} nên điền dấu ${sign(a, a + d)}.` });
});
add('so', 'hon', 'Bài toán nhiều hơn, ít hơn', () => {
  const a = R(120, 480), b = R(25, 95), more = rnd() < 0.5, s = more ? a + b : a - b;
  const [x, y, u] = pick([['Khối 3 quyên góp được', 'Khối 4 quyên góp được', 'quyển sách'], ['Đội Một trồng được', 'Đội Hai trồng được', 'cây'], ['Buổi sáng cửa hàng bán được', 'Buổi chiều bán được', 'kg gạo'], ['Thùng thứ nhất có', 'Thùng thứ hai có', 'gói kẹo']]);
  return num(`${x} ${a} ${u}. ${y} ${more ? 'nhiều hơn' : 'ít hơn'} ${b} ${u}. Hỏi ${y[0].toLowerCase() + y.slice(1)} bao nhiêu ${u}?`, s, { unit: u, w: [more ? a - b : a + b, s + 10, s - 10], hint: more ? '“Nhiều hơn” thì làm phép cộng.' : '“Ít hơn” thì làm phép trừ.', ex: `${a} ${more ? '+' : '−'} ${b} = ${s} (${u}).` });
});

// ===== 2. Bảng nhân chia =====
add('bang', 'nhan', 'Bảng nhân', () => { const a = pick([3, 4, 6, 7, 8, 9, 6, 7, 8, 9, 2, 5]), b = R(2, 9); return num(`${a} × ${b} = ?`, a * b, { w: [a * (b + 1), a * (b - 1), (a + 1) * b], hint: `Nhớ lại: ${a} × ${b - 1} = ${a * (b - 1)}, thêm ${a} nữa.`, ex: `${a} × ${b} = ${a * b}.` }); });
add('bang', 'chia', 'Bảng chia', () => { const a = pick([3, 4, 6, 7, 8, 9, 6, 7, 8, 9, 2, 5]), b = R(2, 9); return num(`${a * b} : ${a} = ?`, b, { w: [b + 1, b - 1, a === b ? b + 2 : a], hint: `${a} nhân mấy bằng ${a * b}?`, ex: `Vì ${a} × ${b} = ${a * b} nên ${a * b} : ${a} = ${b}.` }); });
add('bang', 'khong1', 'Nhân, chia với 0 và 1', () => {
  const n = R(2, 9);
  return pick([
    () => num(`${n} × 0 = ?`, 0, { w: [n, 1, 10], hint: 'Số nào nhân với 0 cũng bằng 0.', ex: `Số nào nhân với 0 cũng bằng 0.` }),
    () => num(`0 : ${n} = ?`, 0, { w: [n, 1, 10], hint: 'Số 0 chia cho số nào khác 0 cũng bằng 0.', ex: `Số 0 chia cho số nào khác 0 cũng bằng 0.` }),
    () => num(`${n} : 1 = ?`, n, { w: [1, 0, n + 1], hint: 'Số nào chia cho 1 cũng bằng chính số đó.', ex: `Số nào chia cho 1 cũng bằng chính số đó.` }),
    () => num(`${n} : ${n} = ?`, 1, { w: [0, n, n * n], hint: `${n} nhân mấy bằng ${n}?`, ex: `Vì ${n} × 1 = ${n} nên ${n} : ${n} = 1.` }),
  ])();
});
add('bang', 'day', 'Dãy số đếm thêm', () => { const n = pick([3, 4, 6, 7, 8, 9]), k = R(1, 5), up = rnd() < 0.6, s = [0, 1, 2, 3].map((i) => n * (up ? k + i : k + 4 - i)), a = up ? n * (k + 4) : n * k; return num(`Số tiếp theo của dãy số ${s.join('; ')}; … là:`, a, { w: [up ? a + n : a + 1, a + 1, a - 1, a + 2], hint: `Hai số cạnh nhau hơn kém nhau ${n} đơn vị.`, ex: `Mỗi số ${up ? 'thêm' : 'bớt'} ${n}: ${s[3]} ${up ? '+' : '−'} ${n} = ${a}.` }); });
add('bang', 'ssbang', 'So sánh hai phép tính', () => { const a = R(3, 9), b = R(3, 9), [c, d] = until(() => [R(3, 9), R(3, 9)], ([x, y]) => !(x === a && y === b) && Math.abs(x * y - a * b) <= 10); return cmp(`${a} × ${b}`, `${c} × ${d}`, a * b, c * d); });
add('bang', 'dungsai', 'Phép tính đúng hay sai', () => { const a = R(3, 9), b = R(3, 9), ok = rnd() < 0.5, d = ok ? 0 : pick([a, -a, 1, -1, 2]); return rnd() < 0.5 ? tf(`${a} × ${b} = ${a * b + d}`, ok, { hint: `Đọc lại bảng nhân ${a}.`, ex: `${a} × ${b} = ${a * b}.` }) : (() => { const e = ok ? 0 : pick([1, -1]); return tf(`${a * b} : ${a} = ${b + e}`, ok, { hint: `Đọc lại bảng chia ${a}.`, ex: `${a * b} : ${a} = ${b}.` }); })(); });
add('bang', 'lv1', 'Bài toán một phép nhân, chia', () => {
  const b = R(3, 9), n = R(3, 9);
  if (rnd() < 0.5) {
    const [q, u] = pick([[`Mỗi hộp có ${b} cái bánh. Hỏi ${n} hộp như thế có bao nhiêu cái bánh?`, 'cái bánh'], [`Mỗi bàn có ${b} bạn ngồi. Hỏi ${n} bàn như thế có bao nhiêu bạn?`, 'bạn'], [`Mỗi lọ cắm ${b} bông hoa. Hỏi ${n} lọ như thế cắm bao nhiêu bông hoa?`, 'bông hoa'], [`Mỗi ngày An đọc ${b} trang sách. Hỏi ${n} ngày An đọc bao nhiêu trang sách?`, 'trang sách']]);
    return num(q, b * n, { unit: u, w: [b + n, b * (n - 1), b * (n + 1)], hint: `${b} được lấy ${n} lần thì làm phép nhân.`, ex: `${b} × ${n} = ${b * n} (${u}).` });
  }
  const [q, u] = pick([[`Có ${b * n} quả cam chia đều vào ${b} đĩa. Hỏi mỗi đĩa có mấy quả cam?`, 'quả cam'], [`Có ${b * n} học sinh xếp đều thành ${b} hàng. Hỏi mỗi hàng có mấy học sinh?`, 'học sinh'], [`Chia đều ${b * n} l nước mắm vào ${b} can. Hỏi mỗi can có mấy lít nước mắm?`, 'l'], [`Có ${b * n} quyển vở, mỗi bạn được ${b} quyển. Hỏi có mấy bạn được nhận vở?`, 'bạn']]);
  return num(q, n, { unit: u, w: [n + 1, n - 1, b * n - b], hint: 'Chia đều thì làm phép chia.', ex: `${b * n} : ${b} = ${n} (${u}).` });
});

// ===== 3. Số bí ẩn =====
const UNK = {
  sohang: () => { const a = R(110, 600), b = R(35, 390); return rnd() < 0.5 ? [`? + ${b} = ${a + b}`, a, `${a + b} − ${b} = ${a}`, 'Muốn tìm số hạng, lấy tổng trừ số hạng kia.', a + 2 * b] : [`${b} + ? = ${a + b}`, a, `${a + b} − ${b} = ${a}`, 'Muốn tìm số hạng, lấy tổng trừ số hạng kia.', a + 2 * b]; },
  sobitru: () => { const a = R(110, 600), b = R(35, 390); return [`? − ${b} = ${a}`, a + b, `${a} + ${b} = ${a + b}`, 'Muốn tìm số bị trừ, lấy hiệu cộng số trừ.', Math.abs(a - b)]; },
  sotru: () => { const a = R(110, 600), b = R(35, 390); return [`${a + b} − ? = ${a}`, b, `${a + b} − ${a} = ${b}`, 'Muốn tìm số trừ, lấy số bị trừ trừ đi hiệu.', 2 * a + b]; },
  thuaso: () => { const a = R(3, 9), b = R(3, 9); return [rnd() < 0.5 ? `? × ${a} = ${a * b}` : `${a} × ? = ${a * b}`, b, `${a * b} : ${a} = ${b}`, 'Muốn tìm thừa số, lấy tích chia cho thừa số kia.', a * b - a]; },
  sobichia: () => { const a = R(3, 9), b = pick([R(3, 9), R(11, 40)]); return [`? : ${a} = ${b}`, a * b, `${b} × ${a} = ${a * b}`, 'Muốn tìm số bị chia, lấy thương nhân với số chia.', a + b]; },
  sochia: () => { const a = R(3, 9), b = R(3, 9); return [`${a * b} : ? = ${b}`, a, `${a * b} : ${b} = ${a}`, 'Muốn tìm số chia, lấy số bị chia chia cho thương.', a * b - b]; },
};
const UNKN = { sohang: 'Tìm số hạng', sobitru: 'Tìm số bị trừ', sotru: 'Tìm số trừ', thuaso: 'Tìm thừa số', sobichia: 'Tìm số bị chia', sochia: 'Tìm số chia' };
for (const k of Object.keys(UNK)) add('an', k, UNKN[k], () => { const [q, a, ex, hint, w] = UNK[k](); return num(`Số? ${q}`, a, { w: [w], hint, ex: `${hint} ${ex}.` }); });
add('an', 'tomau', 'Đã tô màu một phần mấy', () => {
  const n = R(2, 9), o = until(() => shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), (x) => !x.includes(n));
  return mc('Đã tô màu một phần mấy của hình?', `1/${n}`, o.map((x) => `1/${x}`), { vis: V.part(n, 1, rnd() < 0.5 && n > 2), hint: 'Đếm xem hình được chia thành mấy phần bằng nhau.', ex: `Hình chia thành ${n} phần bằng nhau, tô màu 1 phần, nên đã tô 1/${n} hình.` });
});
add('an', 'motphan', 'Tìm một phần mấy của một số', () => {
  const n = R(2, 9), k = R(3, 9), a = n * k, [q, u] = pick([[`1/${n} của ${a} kg là bao nhiêu ki-lô-gam?`, 'kg'], [`1/${n} của ${a} m là bao nhiêu mét?`, 'm'], [`Có ${a} bông hoa, 1/${n} số hoa đó là hoa hồng. Hỏi có mấy bông hoa hồng?`, 'bông'], [`Lan có ${a} viên kẹo, Lan cho em 1/${n} số kẹo đó. Hỏi Lan cho em mấy viên kẹo?`, 'viên']]);
  return num(q, k, { unit: u, w: [a - n, k + 1, a * n > 99 ? n + k : a * n], hint: `Tìm 1/${n} của một số thì lấy số đó chia cho ${n}.`, ex: `${a} : ${n} = ${k} (${u}).` });
});
add('an', 'quytac', 'Nhớ quy tắc', () => {
  const [x, a, w] = pick([['số bị chia', 'Lấy thương nhân với số chia', ['Lấy thương chia cho số chia', 'Lấy số chia chia cho thương', 'Lấy thương cộng với số chia']], ['số chia', 'Lấy số bị chia chia cho thương', ['Lấy số bị chia nhân với thương', 'Lấy thương nhân với số bị chia', 'Lấy số bị chia trừ đi thương']], ['thừa số chưa biết', 'Lấy tích chia cho thừa số kia', ['Lấy tích nhân với thừa số kia', 'Lấy tích trừ đi thừa số kia', 'Lấy thừa số kia chia cho tích']], ['số bị trừ', 'Lấy hiệu cộng với số trừ', ['Lấy hiệu trừ đi số trừ', 'Lấy số trừ trừ đi hiệu', 'Lấy hiệu nhân với số trừ']], ['số trừ', 'Lấy số bị trừ trừ đi hiệu', ['Lấy số bị trừ cộng với hiệu', 'Lấy hiệu trừ đi số bị trừ', 'Lấy hiệu cộng với số bị trừ']], ['số hạng chưa biết', 'Lấy tổng trừ đi số hạng kia', ['Lấy tổng cộng với số hạng kia', 'Lấy số hạng kia trừ đi tổng', 'Lấy tổng chia cho số hạng kia']]]);
  return mc(`Muốn tìm ${x}, ta làm thế nào?`, a, w, { hint: 'Thử với một phép tính nhỏ, ví dụ 5 − 2 = 3 hoặc 6 : 2 = 3.', ex: `Muốn tìm ${x}: ${a[0].toLowerCase() + a.slice(1)}.` });
});

// ===== 4. Hình học =====
const LET = () => pick([['A', 'M', 'B'], ['C', 'I', 'D'], ['E', 'K', 'G'], ['P', 'O', 'Q'], ['M', 'H', 'N']]);
add('hinh', 'trungdiem', 'Trung điểm của đoạn thẳng', () => {
  const [A, M, B] = LET(), h = R(3, 25), whole = rnd() < 0.65;
  return whole ? num(`${M} là trung điểm của đoạn thẳng ${A}${B}. Biết ${A}${B} = ${2 * h} cm. Độ dài đoạn thẳng ${A}${M} là:`, h, { unit: 'cm', w: [2 * h, 4 * h, h + 2], vis: V.seg([A, M, B], 0.5, '? cm', '', `${2 * h} cm`), hint: 'Trung điểm chia đoạn thẳng thành hai phần bằng nhau.', ex: `${A}${M} = ${M}${B} = ${2 * h} : 2 = ${h} (cm).` })
    : num(`${M} là trung điểm của đoạn thẳng ${A}${B}. Biết ${A}${M} = ${h} cm. Độ dài đoạn thẳng ${A}${B} là:`, 2 * h, { unit: 'cm', w: [h, h + 2, 3 * h], vis: V.seg([A, M, B], 0.5, `${h} cm`, '', '? cm'), hint: `${A}${B} gồm hai phần bằng nhau ${A}${M} và ${M}${B}.`, ex: `${A}${B} = ${h} × 2 = ${2 * h} (cm).` });
});
add('hinh', 'ogiua', 'Điểm ở giữa', () => {
  const [A, M, B] = LET(), x = R(3, 8), y = until(() => R(3, 9), (v) => v !== x), eq = rnd() < 0.4, yy = eq ? x : y;
  return tf(`${M} là trung điểm của đoạn thẳng ${A}${B}.`, eq, { vis: V.seg([A, M, B], x / (x + yy), `${x} cm`, `${yy} cm`), hint: 'Trung điểm phải nằm giữa và cách đều hai đầu.', ex: eq ? `${M} ở giữa hai điểm ${A}, ${B} và ${A}${M} = ${M}${B} = ${x} cm.` : `${M} ở giữa ${A} và ${B} nhưng ${A}${M} = ${x} cm, ${M}${B} = ${yy} cm, không bằng nhau.` });
});
add('hinh', 'bankinh', 'Bán kính, đường kính', () => {
  const r = R(3, 25), s = pick([['hình tròn', ''], ['miệng bát hình tròn', ''], ['mặt đồng hồ hình tròn', ''], ['bánh xe hình tròn', '']])[0], S = s[0].toUpperCase() + s.slice(1);
  return rnd() < 0.5 ? num(`${S} có bán kính ${r} cm. Đường kính của ${s} đó là:`, 2 * r, { unit: 'cm', w: [r, r + 2, 3 * r], hint: 'Đường kính dài gấp 2 lần bán kính.', ex: `${r} × 2 = ${2 * r} (cm).` })
    : num(`${S} có đường kính ${2 * r} cm. Bán kính của ${s} đó là:`, r, { unit: 'cm', w: [2 * r, 4 * r, 2 * r - 2], hint: 'Bán kính bằng một nửa đường kính.', ex: `${2 * r} : 2 = ${r} (cm).` });
});
add('hinh', 'tron', 'Nhận biết tâm, bán kính, đường kính', () => {
  const [O, n] = pick([['O', ['A', 'B', 'C', 'D', 'E']], ['I', ['M', 'N', 'P', 'Q', 'K']], ['O', ['G', 'H', 'K', 'M', 'N']]]);
  const vis = V.circle(O, n, true), d = n[0] + n[1], b = O + n[2], c = n[4] + n[3];
  return pick([
    () => mc(`Đoạn thẳng nào là đường kính của hình tròn tâm ${O}?`, d, [b, c, O + n[0]], { vis, hint: `Đường kính đi qua tâm ${O} và có hai đầu nằm trên hình tròn.`, ex: `${d} đi qua tâm ${O}, hai đầu nằm trên hình tròn nên là đường kính.` }),
    () => mc(`Đoạn thẳng nào là bán kính của hình tròn tâm ${O}?`, b, [d, c, n[2] + n[0]], { vis, hint: `Bán kính nối tâm ${O} với một điểm trên hình tròn.`, ex: `${b} nối tâm ${O} với điểm ${n[2]} trên hình tròn nên là bán kính.` }),
    () => tf(`${c} là đường kính của hình tròn tâm ${O}.`, false, { vis, hint: `Đường kính phải đi qua tâm ${O}.`, ex: `${c} không đi qua tâm ${O} nên không phải đường kính.` }),
    () => tf(`${O} là trung điểm của đoạn thẳng ${d}.`, true, { vis, hint: `So sánh ${O + n[0]} và ${O + n[1]}: cả hai đều là bán kính.`, ex: `${O + n[0]} và ${O + n[1]} đều là bán kính nên bằng nhau, vậy ${O} là trung điểm của ${d}.` }),
  ])();
});
add('hinh', 'goc', 'Góc vuông, góc không vuông', () => {
  const right = rnd() < 0.45, d = right ? 90 : pick([35, 45, 55, 120, 135, 150]), n = pick([['A', 'O', 'B'], ['M', 'I', 'N'], ['C', 'D', 'E'], ['P', 'Q', 'R']]);
  return mc(`Góc đỉnh ${n[1]}, cạnh ${n[1]}${n[0]}, ${n[1]}${n[2]} là góc gì?`, right ? 'Góc vuông' : 'Góc không vuông', [right ? 'Góc không vuông' : 'Góc vuông'], { vis: V.angle(d, pick([0, 15, 30, 180, 200]), n), hint: 'So với góc của ê-ke hoặc góc của quyển vở.', ex: right ? 'Đặt ê-ke vào thấy vừa khít nên là góc vuông.' : `Góc này ${d < 90 ? 'bé' : 'lớn'} hơn góc vuông của ê-ke nên là góc không vuông.` });
});
add('hinh', 'demvuong', 'Đếm góc vuông', () => {
  const [pts, n, nm] = pick([[[[70, 45], [250, 45], [250, 150], [70, 150]], 4, 'ABCD'], [[[70, 150], [70, 40], [250, 150]], 1, 'ABC'], [[[70, 45], [180, 45], [250, 150], [70, 150]], 2, 'ABCD'], [[[70, 40], [250, 40], [250, 95], [170, 160], [70, 160]], 3, 'ABCDE'], [[[160, 25], [250, 95], [160, 165], [40, 95]], 0, 'MNPQ'], [[[250, 40], [250, 155], [110, 155]], 1, 'MNP']]);
  return num(`Hình ${nm} có mấy góc vuông?`, n, { unit: 'góc vuông', w: [n + 1, n + 2, n > 0 ? n - 1 : 3], vis: V.poly(pts, nm.split('')), hint: 'Dùng ê-ke kiểm tra từng góc một.', ex: n ? `Kiểm tra bằng ê-ke, hình có ${n} góc vuông.` : 'Kiểm tra bằng ê-ke, không góc nào vuông.' });
});
add('hinh', 'demtamgiac', 'Đếm hình tam giác', () => { const k = R(1, 3), a = (k + 1) * (k + 2) / 2; return num('Hình bên có tất cả bao nhiêu hình tam giác?', a, { unit: 'hình', w: [k + 1, a - 1, a + 1], vis: V.fan(k), hint: 'Đếm hình nhỏ trước, rồi đếm các hình ghép từ 2 hình nhỏ trở lên.', ex: `Có ${k + 1} hình nhỏ, thêm ${a - k - 1} hình ghép lại, tất cả ${a} hình.` }); });
add('hinh', 'canh', 'Hình chữ nhật, hình vuông', () => {
  const l = R(6, 15), w = R(3, l - 2), n = pick(['ABCD', 'MNPQ', 'EGHK']);
  return pick([
    () => num(`Hình chữ nhật ${n} có ${n[0]}${n[1]} = ${l} cm, ${n[0]}${n[3]} = ${w} cm. Độ dài cạnh ${n[3]}${n[2]} là:`, l, { unit: 'cm', w: [w, l + w, l - w], vis: V.rect(n, `${l} cm`, `${w} cm`), hint: 'Hình chữ nhật có hai chiều dài bằng nhau, hai chiều rộng bằng nhau.', ex: `${n[3]}${n[2]} và ${n[0]}${n[1]} là hai chiều dài nên cùng bằng ${l} cm.` }),
    () => num(`Hình vuông ${n} có cạnh ${n[0]}${n[1]} = ${w} cm. Độ dài cạnh ${n[1]}${n[2]} là:`, w, { unit: 'cm', w: [2 * w, 4 * w, w + 4], vis: V.rect(n, `${w} cm`, '', 110, 110), hint: 'Hình vuông có 4 cạnh bằng nhau.', ex: `Hình vuông có 4 cạnh bằng nhau nên ${n[1]}${n[2]} = ${w} cm.` }),
    () => mc('Hình nào có 4 góc vuông và 4 cạnh bằng nhau?', 'Hình vuông', ['Hình tam giác', 'Hình tròn', 'Hình chữ nhật có chiều dài khác chiều rộng'], { hint: 'Để ý điều kiện “4 cạnh bằng nhau”.', ex: 'Hình vuông có 4 góc vuông và 4 cạnh bằng nhau.' }),
    () => mc('Dụng cụ nào dùng để kiểm tra góc vuông?', 'Ê-ke', ['Com-pa', 'Nhiệt kế', 'Cân đồng hồ'], { hint: 'Dụng cụ này có hình tam giác.', ex: 'Ê-ke có một góc vuông, dùng để kiểm tra góc vuông.' }),
    () => mc('Dụng cụ nào dùng để vẽ hình tròn?', 'Com-pa', ['Ê-ke', 'Nhiệt kế', 'Cân đồng hồ'], { hint: 'Dụng cụ này có hai chân.', ex: 'Com-pa dùng để vẽ hình tròn.' }),
  ])();
});
add('hinh', 'khoi', 'Khối lập phương, khối hộp chữ nhật', () => {
  const lap = rnd() < 0.5, nm = lap ? 'Khối lập phương' : 'Khối hộp chữ nhật', k = lap ? 'cube' : 'cuboid';
  return pick([
    () => mc('Hình bên là khối gì?', nm, [lap ? 'Khối hộp chữ nhật' : 'Khối lập phương', 'Khối cầu', 'Khối trụ'], { vis: V.box(k), hint: 'Nhìn xem các mặt là hình vuông hay hình chữ nhật.', ex: lap ? 'Các mặt đều là hình vuông nên đây là khối lập phương.' : 'Có mặt là hình chữ nhật nên đây là khối hộp chữ nhật.' }),
    () => { const [x, a] = pick([['đỉnh', 8], ['cạnh', 12], ['mặt', 6]]); return num(`${nm} có bao nhiêu ${x}?`, a, { unit: x, w: [6, 8, 12, 4], vis: V.box(k), hint: 'Đếm cả phần bị che phía sau.', ex: `${nm} có 8 đỉnh, 12 cạnh và 6 mặt.` }); },
    () => { const [x, w] = pick([['Con xúc xắc', ['Quả bóng đá', 'Lon nước ngọt', 'Tờ giấy']], ['Khối ru-bích', ['Viên bi', 'Ống nước', 'Chiếc nón lá']]]); return mc('Đồ vật nào có dạng khối lập phương?', x, w, { hint: 'Khối lập phương có 6 mặt đều là hình vuông.', ex: `${x} có 6 mặt là hình vuông bằng nhau.` }); },
    () => { const [x, w] = pick([['Viên gạch', ['Quả bóng đá', 'Lon nước ngọt', 'Cái nón lá']], ['Hộp sữa giấy', ['Viên bi', 'Ống nước', 'Quả cam']]]); return mc('Đồ vật nào có dạng khối hộp chữ nhật?', x, w, { hint: 'Khối hộp chữ nhật có 6 mặt phẳng.', ex: `${x} có dạng khối hộp chữ nhật.` }); },
    () => tf('Tất cả các mặt của khối lập phương đều là hình vuông.', true, { vis: V.box('cube'), hint: 'Nghĩ tới con xúc xắc.', ex: 'Khối lập phương có 6 mặt đều là hình vuông.' }),
  ])();
});
add('hinh', 'gapkhuc', 'Đường gấp khúc', () => { const a = R(12, 40), b = R(12, 40), c = R(12, 40), s = a + b + c; return num('Độ dài đường gấp khúc ABCD là:', s, { unit: 'cm', w: [a + b, s - 10, s + 10], vis: V.bent('ABCD'.split(''), [a, b, c].map((x) => x + ' cm')), hint: 'Cộng độ dài cả ba đoạn thẳng.', ex: `${a} + ${b} + ${c} = ${s} (cm).` }); });

// ===== 5. Gấp và giảm =====
add('gap', 'gaplen', 'Gấp một số lên một số lần', () => { const n = R(3, 9), a = pick([R(4, 9), R(11, 32)]), u = pick(['', 'kg', 'm', 'l']); return num(`Gấp ${a}${u && ' ' + u} lên ${n} lần được:`, a * n, { unit: u, w: [a + n, a * (n - 1), a * n + 10], hint: `Gấp lên ${n} lần thì nhân với ${n}, không phải cộng ${n}.`, ex: `${a} × ${n} = ${a * n}${u && ' (' + u + ')'}.` }); });
add('gap', 'giamdi', 'Giảm một số đi một số lần', () => { const n = R(2, 9), k = pick([R(3, 9), R(11, 15)]), a = n * k, u = pick(['', 'kg', 'm', 'l']); return num(`Giảm ${a}${u && ' ' + u} đi ${n} lần được:`, k, { unit: u, w: [a - n, k + 1, k + n], hint: `Giảm đi ${n} lần thì chia cho ${n}, không phải trừ ${n}.`, ex: `${a} : ${n} = ${k}${u && ' (' + u + ')'}.` }); });
add('gap', 'maylan', 'Số lớn gấp mấy lần số bé', () => { const b = R(3, 9), n = R(2, 9), a = b * n; return num(rnd() < 0.5 ? `Số ${a} gấp mấy lần số ${b}?` : `Sợi dây đỏ dài ${a} m, sợi dây xanh dài ${b} m. Sợi dây đỏ dài gấp mấy lần sợi dây xanh?`, n, { unit: 'lần', w: [a - b, n + 1, a + b], hint: 'Muốn biết số lớn gấp mấy lần số bé, lấy số lớn chia cho số bé.', ex: `${a} : ${b} = ${n} (lần).` }); });
add('gap', 'phanbiet', 'Phân biệt “lần” và “đơn vị”', () => {
  const n = R(2, 6), a = n * R(3, 9);
  return pick([[`Số lớn hơn ${a} là ${n} đơn vị là số nào?`, a + n, a * n, `Hơn ${n} đơn vị thì cộng: ${a} + ${n} = ${a + n}.`], [`Số gấp ${n} lần số ${a} là số nào?`, a * n, a + n, `Gấp ${n} lần thì nhân: ${a} × ${n} = ${a * n}.`], [`Số bé hơn ${a} là ${n} đơn vị là số nào?`, a - n, a / n, `Bé hơn ${n} đơn vị thì trừ: ${a} − ${n} = ${a - n}.`], [`${a} giảm đi ${n} lần thì được số nào?`, a / n, a - n, `Giảm ${n} lần thì chia: ${a} : ${n} = ${a / n}.`]].map(([q, r, w, ex]) => () => num(q, r, { w: [w], hint: 'Có chữ “lần” thì nhân hoặc chia. Có chữ “đơn vị” thì cộng hoặc trừ.', ex })))();
});
add('gap', 'lvgap', 'Bài toán gấp lên', () => { const [x, y] = two(), a = R(6, 25), n = R(3, 6), [m, u] = pick([['gấp được', 'ngôi sao giấy'], ['có', 'nhãn vở'], ['hái được', 'quả bưởi'], ['sưu tầm được', 'con tem']]); return num(`${x} ${m} ${a} ${u}. Số ${u} của ${y} gấp ${n} lần của ${x}. Hỏi ${y} ${m} bao nhiêu ${u}?`, a * n, { unit: u, w: [a + n, a * n + a, a * n - 10], hint: `Gấp ${n} lần thì nhân với ${n}.`, ex: `${a} × ${n} = ${a * n} (${u}).` }); });
add('gap', 'lvgiam', 'Bài toán giảm đi', () => { const n = R(3, 6), k = R(6, 18), a = n * k, [q, u] = pick([[`Buổi sáng bà bán được ${a} quả trứng. Số trứng bán buổi chiều giảm đi ${n} lần so với buổi sáng. Hỏi buổi chiều bà bán được bao nhiêu quả trứng?`, 'quả trứng'], [`Một cửa hàng có ${a} quả dưa hấu. Sau khi bán, số dưa hấu giảm đi ${n} lần. Hỏi cửa hàng còn lại bao nhiêu quả dưa hấu?`, 'quả'], [`Làm bằng tay hết ${a} phút, làm bằng máy thì thời gian giảm đi ${n} lần. Hỏi làm bằng máy hết bao nhiêu phút?`, 'phút']]); return num(q, k, { unit: u, w: [a - n, a - k, k + 2], hint: `Giảm đi ${n} lần thì chia cho ${n}.`, ex: `${a} : ${n} = ${k} (${u}).` }); });

// ===== 6. Nhân chia số lớn =====
const mulEx = (a, b) => { const p = [Math.floor(a / 100) * 100, Math.floor(a / 10) % 10 * 10, a % 10].filter(Boolean); return `${p.map((x) => `${x} × ${b} = ${x * b}`).join('; ')}. Vậy ${a} × ${b} = ${a * b}.`; };
const mulQ = (a, b) => num(`Đặt tính rồi tính: ${a} × ${b} = ?`, a * b, { w: [a * b - 10, a * b + 10, a * b - 100 > 0 ? a * b - 100 : a * b - b], hint: 'Nhân từ phải sang trái, nhớ cộng thêm phần nhớ.', ex: mulEx(a, b) });
const divQ = (a, b) => {
  const q = Math.floor(a / b), r = a % b, chk = `Thử lại: ${q} × ${b}${r ? ' + ' + r : ''} = ${a}.`;
  if (!r) return num(`Đặt tính rồi tính: ${a} : ${b} = ?`, q, { w: [q + 1, q + 10, q - 1, q - 10], hint: 'Chia từ trái sang phải, mỗi lượt: chia, nhân, trừ, rồi hạ.', ex: `${a} : ${b} = ${q}. ${chk}` });
  const w = shuffle([[q - 1, r + b], [q, r + 1 < b ? r + 1 : r - 1], [q + 1, r], [q, r + b]]).filter(([, y]) => y > 0).slice(0, 3);
  return { q: `Đặt tính rồi tính: ${a} : ${b} = ? (có dư)`, a: `${q} (dư ${r})`, w: w.map(([x, y]) => `${x} (dư ${y})`), fields: [{ label: 'Thương', a: String(q), unit: '' }, { label: 'Số dư', a: String(r), unit: '' }], hint: `Số dư phải bé hơn số chia ${b}.`, ex: `${a} : ${b} = ${q} (dư ${r}). ${chk}` };
};
add('nc', 'nhan2', 'Nhân số có hai chữ số', () => mulQ(...until(() => [R(12, 98), R(2, 9)], ([a, b]) => a % 10 && a % 10 * b >= 10)));
add('nc', 'nhan3', 'Nhân số có ba chữ số', () => mulQ(...until(() => [R(102, 480), R(2, 8)], ([a, b]) => a * b < 1000 && a % 10)));
add('nc', 'chia2', 'Chia số có hai chữ số', () => divQ(...until(() => [R(24, 99), R(2, 8)], ([a, b]) => a % b === 0 && a / b >= 11)));
add('nc', 'chia3', 'Chia số có ba chữ số', () => divQ(...until(() => [R(112, 990), R(2, 9)], ([a, b]) => a % b === 0)));
add('nc', 'chiadu', 'Phép chia có dư', () => divQ(...until(() => rnd() < 0.6 ? [R(20, 99), R(2, 9)] : [R(110, 900), R(2, 9)], ([a, b]) => a % b)));
add('nc', 'sodu', 'Hiểu về số dư', () => {
  const b = R(4, 9);
  return pick([
    () => num(`Trong phép chia có dư với số chia là ${b}, số dư lớn nhất có thể là:`, b - 1, { w: [b, b + 1, 1], hint: 'Số dư luôn bé hơn số chia.', ex: `Số dư phải bé hơn ${b} nên lớn nhất là ${b - 1}.` }),
    () => { const q = R(5, 12), ds = shuffle([1, 2, 3]), a = b * q, w = ds.map((d) => b * (q + d) + pick([1, 2])); return mc(`Phép chia nào là phép chia hết?`, `${a} : ${b}`, w.map((x) => `${x} : ${b}`), { hint: `Tìm số có trong kết quả nhân với ${b}.`, ex: `${a} : ${b} = ${q}, không dư. Các phép chia kia đều có dư.` }); },
    () => { const q = R(6, 12), r = R(1, b - 1); return num(`Một số chia cho ${b} được thương là ${q} và số dư là ${r}. Số đó là:`, b * q + r, { w: [b * q, b * q - r, b + q + r], hint: 'Lấy thương nhân số chia rồi cộng số dư.', ex: `${q} × ${b} + ${r} = ${b * q + r}.` }); },
  ])();
});
add('nc', 'lvdu', 'Bài toán chia có dư', () => {
  const b = pick([4, 5, 6, 7, 8]), q = R(5, 12), r = R(1, b - 1), a = b * q + r;
  const [s, u, up] = pick([[`Có ${a} học sinh ngồi thuyền, mỗi thuyền chở nhiều nhất ${b} học sinh. Hỏi cần ít nhất mấy thuyền để chở hết?`, 'thuyền', 1], [`Có ${a} người cần ngồi ghế, mỗi ghế dài ngồi được nhiều nhất ${b} người. Hỏi cần ít nhất mấy ghế dài?`, 'ghế', 1], [`Có ${a} m vải, may mỗi rèm cửa hết ${b} m. Hỏi may được nhiều nhất mấy rèm cửa?`, 'rèm', 0], [`Có ${a} quả trứng, xếp đầy mỗi hộp ${b} quả. Hỏi xếp được nhiều nhất mấy hộp đầy?`, 'hộp', 0]]);
  return num(s, q + up, { unit: u, w: [q + 1 - up, q + 2, q - 1], hint: up ? 'Phần còn dư vẫn cần thêm một chiếc nữa.' : 'Phần còn dư không đủ để làm thêm.', ex: `${a} : ${b} = ${q} (dư ${r}). ${up ? `Còn dư ${r} người nên cần thêm 1: ${q} + 1 = ${q + 1} (${u}).` : `Phần dư không đủ nên nhiều nhất ${q} ${u}.`}` });
});

// ===== 7. Đo lường =====
add('do', 'doimm', 'Đổi mm, cm, dm, m', () => {
  const n = R(2, 9), k = R(1, 9);
  const [q, a, u, ex, w] = pick([[`${n} cm = ? mm`, n * 10, 'mm', '1 cm = 10 mm', [n, n * 100, n + 10]], [`${n * 10} mm = ? cm`, n, 'cm', '10 mm = 1 cm', [n * 10, n * 100, n + 1]], [`${n} cm ${k} mm = ? mm`, n * 10 + k, 'mm', `${n} cm = ${n * 10} mm`, [n + k, n * 100 + k, k * 10 + n]], [`${n} dm = ? mm`, n * 100, 'mm', '1 dm = 100 mm', [n * 10, n, n * 100 + 10]], [`${n} dm ${k} cm = ? cm`, n * 10 + k, 'cm', `${n} dm = ${n * 10} cm`, [n + k, n * 100 + k, k * 10 + n]], ['1 m = ? mm', 1000, 'mm', '1 m = 1 000 mm', [10, 100, 10000]]]);
  return num(`Số? ${q}`, a, { unit: u, w, hint: 'Nhớ: 1 cm = 10 mm, 1 dm = 10 cm, 1 m = 1 000 mm.', ex: `${ex}, nên ${q.replace('?', fmt(a))}.` });
});
add('do', 'doikg', 'Đổi kg và g, l và ml', () => {
  const k = R(1, 9) * 100, kg = rnd() < 0.5, [L1, S1, dc] = kg ? ['kg', 'g', 'cân'] : ['l', 'ml', 'đong'];
  const [q, a] = pick([[`1 ${L1} = ? ${S1}`, 1000], [`${k} ${S1} + ? ${S1} = 1 ${L1}`, 1000 - k], [`1 ${L1} − ${k} ${S1} = ? ${S1}`, 1000 - k]]);
  return num(`Số? ${q}`, a, { unit: S1, w: a === 1000 ? [100, 10, 1] : [k, 100 - k / 10, 1000 + k], hint: `Nhớ: 1 ${L1} = 1 000 ${S1}.`, ex: a === 1000 ? `1 ${L1} = 1 000 ${S1}.` : `1 ${L1} = 1 000 ${S1}; 1 000 − ${k} = ${a} (${S1}).` });
});
add('do', 'tinhdv', 'Tính với đơn vị đo', () => {
  const u = pick(['g', 'ml', 'mm']), n = R(2, 6), a = R(12, 90) * 5, b = R(4, 40) * 5;
  return pick([() => num(`${a} ${u} + ${b} ${u} = ?`, a + b, { unit: u, w: [a + b + 10, a + b - 10, Math.abs(a - b)], hint: 'Tính như số bình thường, nhớ viết đơn vị.', ex: `${a} + ${b} = ${a + b} (${u}).` }), () => num(`${b * 2} ${u} × ${n > 4 ? 2 : n} = ?`, b * 2 * (n > 4 ? 2 : n), { unit: u, w: [b * 2 + n, b * 4 + 10], hint: 'Tính như số bình thường, nhớ viết đơn vị.', ex: `${b * 2} × ${n > 4 ? 2 : n} = ${b * 2 * (n > 4 ? 2 : n)} (${u}).` }), () => num(`${n * b} ${u} : ${n} = ?`, b, { unit: u, w: [b + 10, b * n - n, b + 5], hint: 'Tính như số bình thường, nhớ viết đơn vị.', ex: `${n * b} : ${n} = ${b} (${u}).` })])();
});
add('do', 'nhietke', 'Đọc nhiệt kế', () => { const v = R(5, 21) * 2; return num('Nhiệt kế chỉ bao nhiêu độ C?', v, { unit: '°C', w: [v + 2, v - 2, v + 10], vis: V.therm(v), hint: 'Mỗi vạch nhỏ là 2 °C. Tìm số gần nhất rồi đếm vạch.', ex: `Mực đỏ dừng ở vạch ${v} °C.` }); });
add('do', 'nhietdo', 'Nhiệt độ quen thuộc', () => mc(...pick([['Nhiệt độ cơ thể người bình thường khoảng:', '37 °C', ['20 °C', '45 °C', '100 °C'], { hint: 'Trên 38 °C là đã sốt rồi.', ex: 'Cơ thể người bình thường khoảng 37 °C.' }], ['Nước sôi ở khoảng:', '100 °C', ['0 °C', '37 °C', '50 °C'], { hint: 'Nước sôi rất nóng.', ex: 'Nước sôi ở 100 °C.' }], ['Nước đóng băng ở:', '0 °C', ['100 °C', '37 °C', '20 °C'], { hint: 'Nghĩ tới viên nước đá.', ex: 'Nước đóng băng ở 0 °C.' }], ['Nhiệt độ nào phù hợp với ngày nắng nóng?', '37 °C', ['2 °C', '10 °C', '100 °C'], { hint: '100 °C là nước sôi, 2 °C là rất lạnh.', ex: 'Ngày nắng nóng khoảng 35 đến 39 °C.' }], ['Dụng cụ nào dùng để đo nhiệt độ?', 'Nhiệt kế', ['Ê-ke', 'Com-pa', 'Cân đồng hồ'], { hint: '“Nhiệt” là nóng lạnh.', ex: 'Nhiệt kế dùng để đo nhiệt độ.' }]])));
add('do', 'uocluong', 'Chọn đơn vị phù hợp', () => { const [q, a, w] = pick([['Một quả trứng gà nặng khoảng 50 …', 'g', ['kg', 'ml', 'cm']], ['Một bạn lớp 3 nặng khoảng 28 …', 'kg', ['g', 'l', 'mm']], ['Một hộp sữa nhỏ có khoảng 180 …', 'ml', ['l', 'kg', 'cm']], ['Một thìa cà phê chứa khoảng 5 …', 'ml', ['l', 'kg', 'm']], ['Quyển sách Toán dày khoảng 6 …', 'mm', ['m', 'dm', 'kg']], ['Một con kiến dài khoảng 4 …', 'mm', ['m', 'dm', 'g']], ['Một quả chuối nặng khoảng 120 …', 'g', ['kg', 'l', 'mm']], ['Một xô nước chứa khoảng 10 …', 'l', ['ml', 'g', 'mm']], ['Cây bút chì dài khoảng 18 …', 'cm', ['mm', 'm', 'g']]]); return mc(`Chọn đơn vị phù hợp: ${q}`, a, w, { hint: 'Xem câu hỏi về độ nặng, độ dài hay lượng nước, rồi chọn cỡ hợp lí.', ex: `${q.replace('…', a)}.` }); });
add('do', 'thuoc', 'Đo bằng thước mi-li-mét', () => { const m = until(() => R(23, 76), (x) => x % 10); return num('Cây bút màu xanh dài bao nhiêu mi-li-mét?', m, { unit: 'mm', w: [Math.floor(m / 10) * 10, m + 10, m + 1], vis: V.ruler(m), hint: 'Mỗi vạch nhỏ là 1 mm. Đọc số cm trước rồi đếm thêm vạch nhỏ.', ex: `${Math.floor(m / 10)} cm ${m % 10} mm = ${m} mm.` }); });
add('do', 'canong', 'Đọc bình nước', () => { const v = R(2, 9) * 100; return num('Trong bình có bao nhiêu mi-li-lít nước?', v, { unit: 'ml', w: [v + 100, v - 100, v + 50], vis: V.jug(v), hint: 'Mỗi vạch là 100 ml.', ex: `Mực nước ở vạch ${v} ml.` }); });
add('do', 'canthang', 'Cân nặng tính bằng gam', () => { const gs = until(() => [500, 200, 200, 100, 100, 50, 20].filter(() => rnd() < 0.45), (x) => x.length >= 2 && x.length <= 3), s = gs.reduce((x, y) => x + y, 0); return num('Cân đang thăng bằng. Túi đồ nặng bao nhiêu gam?', s, { unit: 'g', w: [s + 100, s - gs[gs.length - 1], s + 50], vis: V.scale(gs), hint: 'Cân thăng bằng thì hai bên nặng bằng nhau. Cộng các quả cân lại.', ex: `${gs.join(' + ')} = ${s} (g).` }); });
add('do', 'ssdv', 'So sánh số đo', () => { const n = R(2, 9), d = pick([0, 1, -1]), k = pick([0, 100, -100, -10]); return pick([() => cmp(`${n} cm`, `${n * 10 + d} mm`, n * 10, n * 10 + d, { hint: 'Đổi về cùng đơn vị rồi so sánh.', ex: `${n} cm = ${n * 10} mm. ${n * 10} ${sign(n * 10, n * 10 + d)} ${n * 10 + d}.` }), () => cmp('1 kg', `${fmt(1000 + k)} g`, 1000, 1000 + k, { hint: 'Đổi về cùng đơn vị rồi so sánh.', ex: `1 kg = 1 000 g. 1 000 ${sign(1000, 1000 + k)} ${fmt(1000 + k)}.` }), () => cmp('1 l', `${fmt(1000 + k)} ml`, 1000, 1000 + k, { hint: 'Đổi về cùng đơn vị rồi so sánh.', ex: `1 l = 1 000 ml. 1 000 ${sign(1000, 1000 + k)} ${fmt(1000 + k)}.` })])(); });

// ===== 8. Biểu thức =====
const bt = (q, a, st, w, hint) => num(`Tính giá trị của biểu thức: ${q}`, a, { w, hint, ex: `${q} = ${st} = ${a}.` });
add('bt', 'congtru', 'Chỉ có cộng, trừ', () => { const a = R(80, 400), b = R(15, 75), c = R(15, 75); return rnd() < 0.5 ? bt(`${a} − ${b} + ${c}`, a - b + c, `${a - b} + ${c}`, [a - b - c, a + b - c], 'Chỉ có cộng, trừ: tính từ trái sang phải.') : bt(`${a} + ${b} − ${c}`, a + b - c, `${a + b} − ${c}`, [a - b + c, a + b + c], 'Chỉ có cộng, trừ: tính từ trái sang phải.'); });
add('bt', 'nhanchia', 'Chỉ có nhân, chia', () => { const b = R(2, 9), k = R(2, 9), c = until(() => R(2, 6), (x) => x !== b); return rnd() < 0.5 ? bt(`${b * k} : ${b} × ${c}`, k * c, `${k} × ${c}`, [k + c, k * c + c, k * c - k], 'Chỉ có nhân, chia: tính từ trái sang phải.') : bt(`${k * 2} × ${c * 2} : 4`, k * c, `${k * c * 4} : 4`, [k * c * 2, k * c + 2], 'Chỉ có nhân, chia: tính từ trái sang phải.'); });
add('bt', 'honhop', 'Nhân chia trước, cộng trừ sau', () => {
  const b = R(3, 9), c = R(2, 9), a = R(11, 60), H = 'Nhân, chia làm trước; cộng, trừ làm sau.';
  return pick([() => bt(`${a} + ${b} × ${c}`, a + b * c, `${a} + ${b * c}`, [(a + b) * c, a + b + c], H), () => bt(`${a + b * c} − ${b} × ${c}`, a, `${a + b * c} − ${b * c}`, [(a + b * c - b) * c, a + 10], H), () => bt(`${a} + ${b * c} : ${c}`, a + b, `${a} + ${b}`, [a + b * c - c, a + c], H), () => bt(`${b} × ${c} + ${a}`, a + b * c, `${b * c} + ${a}`, [b * (c + a), a + b + c], H), () => bt(`${a} − ${b * c} : ${c}`, a - b, `${a} − ${b}`, [a + b, a - c], H)])();
});
add('bt', 'ngoac', 'Biểu thức có dấu ngoặc', () => {
  const b = R(2, 8), k = R(3, 9), x = R(4, 25), H = 'Có dấu ngoặc thì tính trong ngoặc trước.';
  return pick([() => bt(`${b} × (${x + k} − ${x})`, b * k, `${b} × ${k}`, [b * (x + k) - x, b * k + b], H), () => bt(`(${x} + ${b * k + b * 9 - x}) : ${b}`, k + 9, `${b * (k + 9)} : ${b}`, [k + 10, k + 8], H), () => { const s = until(() => R(2, 9), (v) => v !== b); return bt(`${b * k} : (${b + s} − ${s})`, k, `${b * k} : ${b}`, [k + 1, k + 2], H); }, () => { const c = R(12, 70), d = R(11, 60), e = R(5, d - 5); return bt(`${c + d} − (${d - e} + ${e})`, c, `${c + d} − ${d}`, [c + 2 * e, c + 10], H); }])();
});
add('bt', 'thutu', 'Phép tính làm trước', () => { const a = R(20, 60), b = R(3, 8), c = R(2, 6); const [e, r, w] = pick([[`${a} + ${b} × ${c}`, 'Phép nhân', ['Phép cộng', 'Làm phép nào trước cũng được']], [`${a} − ${b * c} : ${c}`, 'Phép chia', ['Phép trừ', 'Làm phép nào trước cũng được']], [`(${a} − ${b}) × ${c}`, 'Phép trừ', ['Phép nhân', 'Làm phép nào trước cũng được']], [`${a} − ${b} + ${c}`, 'Phép trừ', ['Phép cộng', 'Cộng, trừ cùng một lúc']], [`${b * c * 2} : ${b} × ${c}`, 'Phép chia', ['Phép nhân', 'Nhân, chia cùng một lúc']]]); return mc(`Trong biểu thức ${e}, ta làm phép tính nào trước?`, r, w, { hint: 'Ngoặc trước, rồi nhân chia, rồi cộng trừ. Cùng loại thì từ trái sang phải.', ex: `Ngoặc trước, rồi nhân chia, rồi cộng trừ; cùng loại thì từ trái sang phải. Vậy làm ${r.toLowerCase()} trước.` }); });
add('bt', 'btdungsai', 'Bạn tính đúng hay sai', () => { const a = R(5, 30), b = R(2, 9), c = R(2, 9), ok = rnd() < 0.45, n = pick(NAMES), v = ok ? a + b * c : (a + b) * c; return tf(`${n} tính: ${a} + ${b} × ${c} = ${v}.`, ok, { hint: 'Kiểm tra xem bạn có làm phép nhân trước không.', ex: `${a} + ${b} × ${c} = ${a} + ${b * c} = ${a + b * c}.` }); });
add('bt', 'ssbt', 'So sánh biểu thức với một số', () => { const a = R(2, 8), b = R(2, 9), c = R(3, 9), v = a * (b + c), d = pick([0, a, -a, 5, -5]); return cmp(`${a} × (${b} + ${c})`, `${v + d}`, v, v + d, { ex: `${a} × (${b} + ${c}) = ${a} × ${b + c} = ${v}. Vì ${v} ${sign(v, v + d)} ${v + d} nên điền dấu ${sign(v, v + d)}.` }); });

// ===== 9. Toán hai bước =====
// [đề, bước 1: câu lời giải, phép tính, kết quả, bước 2: câu lời giải, phép tính, kết quả, đơn vị 1, đơn vị 2, nhiễu]
const lv = (q, l1, p1, r1, l2, p2, r2, u1, u2, w = []) => ({ q, a: `${fmt(r2)} ${u2}`, w: near(r2, u1 === u2 ? [r1, ...w] : w).map((x) => `${fmt(x)} ${u2}`), fields: [{ label: `${l1}:`, a: String(r1), unit: u1 }, { label: `${l2}:`, a: String(r2), unit: u2 }], hint: `Bước 1: tìm “${l1[0].toLowerCase() + l1.slice(1)}” trước nhé.`, ex: `${l1}: ${p1} = ${fmt(r1)} (${u1}). ${l2}: ${p2} = ${fmt(r2)} (${u2}).` });
add('lv', 'gaptong', 'Gấp lên rồi tính tổng', () => { const a = R(12, 65), n = R(3, 5), [x, y] = two(); const [q, l1, l2, u] = pick([[`${x} hái được ${a} quả bưởi. ${y} hái được số bưởi gấp ${n} lần ${x}. Hỏi cả hai bạn hái được bao nhiêu quả bưởi?`, `${y} hái được`, 'Cả hai bạn hái được', 'quả bưởi'], [`Mẹ mua ${a} quả trứng vịt và số trứng gà gấp ${n} lần số trứng vịt. Hỏi mẹ mua tất cả bao nhiêu quả trứng?`, 'Số trứng gà', 'Số trứng mẹ mua', 'quả trứng'], [`Ngày đầu cửa hàng bán ${a} kg gạo, ngày thứ hai bán gấp ${n} lần ngày đầu. Hỏi cả hai ngày bán được bao nhiêu ki-lô-gam gạo?`, 'Ngày thứ hai bán được', 'Cả hai ngày bán được', 'kg']]); return lv(q, l1, `${a} × ${n}`, a * n, l2, `${a} + ${a * n}`, a * n + a, u, u, [a + n]); });
add('lv', 'giamtong', 'Giảm đi rồi tính tổng', () => { const n = R(2, 6), k = R(12, 45), a = n * k, [q, l1, l2, u] = pick([[`Buổi sáng cửa hàng bán ${a} kg đường. Số đường bán buổi chiều giảm đi ${n} lần so với buổi sáng. Hỏi cả ngày bán được bao nhiêu ki-lô-gam đường?`, 'Buổi chiều bán được', 'Cả ngày bán được', 'kg'], [`Xe thứ nhất chở ${a} bao xi măng. Số bao xe thứ hai chở bằng số bao xe thứ nhất giảm đi ${n} lần. Hỏi cả hai xe chở bao nhiêu bao xi măng?`, 'Xe thứ hai chở được', 'Cả hai xe chở được', 'bao'], [`Khối 3 trồng ${a} cây. Số cây khối 4 trồng bằng số cây khối 3 giảm đi ${n} lần. Hỏi cả hai khối trồng được bao nhiêu cây?`, 'Khối 4 trồng được', 'Cả hai khối trồng được', 'cây']]); return lv(q, l1, `${a} : ${n}`, k, l2, `${a} + ${k}`, a + k, u, u, [2 * a - n, a - k]); });
add('lv', 'hontong', 'Nhiều hơn, ít hơn rồi tính tổng', () => { const a = R(110, 330), b = R(25, 90), m = rnd() < 0.5, r = m ? a + b : a - b, [q, l1, l2, u] = pick([[`Xe thứ nhất chở ${a} bao gạo, xe thứ hai chở ${m ? 'nhiều hơn' : 'ít hơn'} xe thứ nhất ${b} bao gạo. Hỏi cả hai xe chở được bao nhiêu bao gạo?`, 'Xe thứ hai chở được', 'Cả hai xe chở được', 'bao gạo'], [`Một trường có ${a} học sinh nữ. Số học sinh nam ${m ? 'nhiều hơn' : 'ít hơn'} số học sinh nữ ${b} bạn. Hỏi trường đó có bao nhiêu học sinh?`, 'Số học sinh nam', 'Số học sinh của trường', 'học sinh'], [`Thùng thứ nhất có ${a} l dầu, thùng thứ hai có ${m ? 'nhiều hơn' : 'ít hơn'} thùng thứ nhất ${b} l dầu. Hỏi cả hai thùng có bao nhiêu lít dầu?`, 'Thùng thứ hai có', 'Cả hai thùng có', 'l']]); return lv(q, l1, `${a} ${m ? '+' : '−'} ${b}`, r, l2, `${a} + ${r}`, a + r, u, u, [a + b]); });
add('lv', 'nhantru', 'Nhân rồi trừ', () => { const b = R(6, 12), n = R(4, 8), t = b * n, c = R(7, t - 9), x = pick(NAMES), [q, l1, l2, u] = pick([[`Mỗi hộp có ${b} cái bánh. ${x} mua ${n} hộp rồi chia cho các bạn ${c} cái. Hỏi ${x} còn lại bao nhiêu cái bánh?`, `Số bánh ${x} mua`, `${x} còn lại`, 'cái bánh'], [`Mỗi ngày ${x} đọc ${b} trang sách, ${x} đã đọc ${n} ngày. Quyển sách dày ${t + c} trang. Hỏi còn bao nhiêu trang ${x} chưa đọc?`, `${x} đã đọc`, 'Số trang chưa đọc', 'trang'], [`Có ${n} thùng, mỗi thùng có ${b} chai nước. Đã bán ${c} chai. Hỏi còn lại bao nhiêu chai nước?`, 'Số chai nước lúc đầu', 'Số chai còn lại', 'chai']]); const pg = q.includes('trang'); return lv(q, l1, `${b} × ${n}`, t, l2, pg ? `${t + c} − ${t}` : `${t} − ${c}`, pg ? c : t - c, u, u, [t + c]); });
add('lv', 'nhancong', 'Nhân rồi cộng', () => { const b = R(15, 60), n = R(2, 5), c = R(12, 60), [q, l1, l2, u] = pick([[`Mỗi bao gạo nặng ${b} kg, một bao ngô nặng ${c} kg. Hỏi ${n} bao gạo và 1 bao ngô nặng bao nhiêu ki-lô-gam?`, `${n} bao gạo nặng`, 'Tất cả nặng', 'kg'], [`Có ${n} xe lớn, mỗi xe chở ${b} khách, và 1 xe nhỏ chở ${c} khách. Hỏi các xe chở tất cả bao nhiêu khách?`, `${n} xe lớn chở được`, 'Tất cả chở được', 'khách'], [`Mẹ mua ${n} gói hạt, mỗi gói ${b * 2} g, và 1 hộp sữa ${c} g. Hỏi tất cả nặng bao nhiêu gam?`, `${n} gói hạt nặng`, 'Tất cả nặng', 'g']]); const B = q.includes('gói hạt') ? b * 2 : b; return lv(q, l1, `${B} × ${n}`, B * n, l2, `${B * n} + ${c}`, B * n + c, u, u, [B + c, (B + c) * n]); });
add('lv', 'rutdonvi', 'Tìm một phần rồi tính nhiều phần', () => { const n = R(4, 9), k = R(4, 9), m = R(2, n - 1), a = n * k, [q, l1, l2, u] = pick([[`Có ${a} kg gạo chia đều vào ${n} túi. Hỏi ${m} túi như thế đựng bao nhiêu ki-lô-gam gạo?`, 'Mỗi túi đựng', `${m} túi đựng`, 'kg'], [`Xếp đều ${a} quả dâu tây vào ${n} hộp. Hỏi ${m} hộp như thế có bao nhiêu quả dâu tây?`, 'Mỗi hộp có', `${m} hộp có`, 'quả'], [`Một sợi dây dài ${a} cm được cắt thành ${n} đoạn bằng nhau. Hỏi ${m} đoạn như thế dài bao nhiêu xăng-ti-mét?`, 'Mỗi đoạn dài', `${m} đoạn dài`, 'cm']]); return lv(q, l1, `${a} : ${n}`, k, l2, `${k} × ${m}`, k * m, u, u, [a - m]); });
add('lv', 'tuoi', 'Bài toán về tuổi', () => { const [n, c] = until(() => [R(4, 6), R(6, 9)], ([p, z]) => p * z - z >= 23 && p * z <= 48), me = n * c, y = pick(NAMES); return rnd() < 0.5 ? lv(`Năm nay mẹ ${me} tuổi, tuổi của ${y} bằng tuổi mẹ giảm đi ${n} lần. Hỏi mẹ hơn ${y} bao nhiêu tuổi?`, `Tuổi của ${y}`, `${me} : ${n}`, c, `Mẹ hơn ${y}`, `${me} − ${c}`, me - c, 'tuổi', 'tuổi', [me + c]) : lv(`Năm nay mẹ ${me} tuổi, mẹ hơn ${y} ${me - c} tuổi. Hỏi tổng số tuổi của hai mẹ con là bao nhiêu?`, `Tuổi của ${y}`, `${me} − ${me - c}`, c, 'Tổng số tuổi', `${me} + ${c}`, me + c, 'tuổi', 'tuổi', [me + me - c]); });
add('lv', 'conchia', 'Trừ rồi chia đều', () => { const n = R(3, 8), k = R(6, 14), c = R(8, 40), a = n * k + c, x = pick(NAMES), [q, l1, l2, u, u2] = pick([[`${x} có ${a} viên bi, cho em ${c} viên. Số bi còn lại ${x} xếp đều vào ${n} hộp. Hỏi mỗi hộp có bao nhiêu viên bi?`, 'Số bi còn lại', 'Mỗi hộp có', 'viên bi', 'viên bi'], [`Cửa hàng có ${a} l nước mắm, đã bán ${c} l. Số còn lại rót đều vào ${n} can. Hỏi mỗi can có bao nhiêu lít nước mắm?`, 'Số nước mắm còn lại', 'Mỗi can có', 'l', 'l'], [`Có ${a} quyển vở, cô giữ lại ${c} quyển, còn lại chia đều cho ${n} tổ. Hỏi mỗi tổ được bao nhiêu quyển vở?`, 'Số vở đem chia', 'Mỗi tổ được', 'quyển', 'quyển']]); return lv(q, l1, `${a} − ${c}`, n * k, l2, `${n * k} : ${n}`, k, u, u2, [n * k - n, k + n]); });

// ---------- Lấy câu hỏi ----------
// Chữ l (lít) dễ nhìn nhầm thành số 1 nên đổi sang ℓ như trong sách
const lit = (x) => (typeof x === 'string' ? x.replace(/([\d?…(] ?)l(?![\p{L}])/gu, '$1ℓ').replace(/^l$/, 'ℓ') : x);
export function make(id) {
  const s = SKILLS.find((x) => x.id === id), q = s.make();
  q.s = id; q.t = s.t; q.q = lit(q.q); q.a = lit(q.a); q.w = q.w.map(lit); q.hint = lit(q.hint); q.ex = lit(q.ex);
  if (q.fields) q.fields.forEach((f) => { f.unit = lit(f.unit); });
  return q;
}
export const options = (q) => (q.keep ? ['>', '<', '='] : q.tf ? ['Đúng', 'Sai'] : shuffle([q.a, ...q.w]));

// n câu của một chủ đề; weak(id) → số càng lớn thì dạng đó càng ra nhiều
export function round(topic, n, weak = () => 1) {
  const sk = SKILLS.filter((s) => topic === 'mix' || s.t === topic), out = [], seen = new Set(), used = {};
  for (let i = 0; out.length < n && i < n * 60; i++) {
    const min = Math.min(...sk.map((s) => (used[s.id] || 0) / weak(s.id)));
    const s = pick(sk.filter((x) => (used[x.id] || 0) / weak(x.id) <= min + 1e-9)), q = make(s.id);
    const key = q.q + (q.vis || ''); if (seen.has(key)) { used[s.id] = (used[s.id] || 0) + 0.2; continue; }
    seen.add(key); used[s.id] = (used[s.id] || 0) + 1; out.push(q);
  }
  return shuffle(out);
}

// Đề thi thử: 40 phút, 10 điểm. Phần 1: 7 câu trắc nghiệm (3,5đ). Phần 2: tự làm rồi gõ kết quả (6,5đ).
export const EXAMS = 12;
export function exam(no) {
  seed(1000 + no);
  const p1 = [['cautao', 'giatri', 'lonbe', 'viet'], ['nhan', 'chia', 'day'], ['tomau', 'motphan'], ['gaplen', 'giamdi', 'maylan'], ['trungdiem', 'bankinh'], ['khoi', 'goc', 'demvuong', 'tron'], ['nhietke', 'nhietdo', 'doikg', 'canthang', 'thuoc']];
  const p2 = [[['cong'], .5], [['tru'], .5], [['nhan2', 'nhan3'], .5], [['chia3', 'chiadu'], .5], [['honhop'], .5], [['ngoac'], .5], [['sohang', 'sobitru', 'sotru'], .5], [['thuaso', 'sobichia', 'sochia'], .5], [['ssbang', 'ssbt'], .5], [['ssdv'], .5], [['gaptong', 'giamtong', 'hontong', 'nhantru', 'nhancong', 'rutdonvi', 'conchia'], 1.5]];
  const out = p1.map((ids) => { const q = make(pick(ids)); q.opts = options(q); delete q.fields; q.pt = .5; q.part = 1; return q; });
  for (const [ids, pt] of p2) { const q = make(pick(ids)); if (!q.fields) q.opts = options(q); q.pt = pt; q.part = 2; out.push(q); }
  seed(null);
  return out;
}
