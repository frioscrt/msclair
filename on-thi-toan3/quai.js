// Vẽ quái thú bằng SVG. mood: 'ok' (đang đứng) | 'ouch' (bị trúng đòn) | 'love' (đã kết bạn)
const K = '#2b2f4a';
const BODY = {
  blob: 'M100 34 C150 34 172 74 170 120 C168 164 142 178 100 178 C58 178 32 164 30 120 C28 74 50 34 100 34 Z',
  box: 'M52 44 Q100 34 148 44 Q166 48 166 66 L170 156 Q170 176 150 177 L50 177 Q30 176 30 156 L34 66 Q34 48 52 44 Z',
  pear: 'M100 30 C132 30 138 62 144 88 C152 112 176 124 172 150 C168 176 136 178 100 178 C64 178 32 176 28 150 C24 124 48 112 56 88 C62 62 68 30 100 30 Z',
  star: 'M100 26 L122 62 L166 60 L150 100 L174 138 L130 144 L100 180 L70 144 L26 138 L50 100 L34 60 L78 62 Z',
  egg: 'M100 26 C140 26 164 82 164 122 C164 160 138 178 100 178 C62 178 36 160 36 122 C36 82 60 26 100 26 Z',
};
const spec = {
  so: { name: 'Cộng Cộng', c: '#ff8f6b', b: 'blob', eyes: 1, top: 'plus' },
  bang: { name: 'Cửu Chương', c: '#ffc94d', b: 'box', eyes: 2, top: 'horns' },
  an: { name: 'Bí Hiểm', c: '#a98be8', b: 'egg', eyes: 3, top: 'ask' },
  hinh: { name: 'Góc Cạnh', c: '#5fb6f2', b: 'star', eyes: 2, top: '' },
  gap: { name: 'Gấp Gáp', c: '#7fd069', b: 'pear', eyes: 2, top: 'spring' },
  nc: { name: 'Dư Dư', c: '#f58fb5', b: 'blob', eyes: 2, top: 'ears' },
  do: { name: 'Thước Dây', c: '#3fc1a9', b: 'box', eyes: 1, top: 'spikes' },
  bt: { name: 'Ngoặc Ngoéo', c: '#f4a03c', b: 'egg', eyes: 2, top: 'paren' },
  lv: { name: 'Lắm Lời', c: '#6f8df0', b: 'pear', eyes: 2, top: 'talk' },
  boss: { name: 'Rồng Điểm Mười', c: '#e8546b', b: 'blob', eyes: 2, top: 'dragon' },
  mix: { name: 'Quái Hỗn Hợp', c: '#8fce5a', b: 'star', eyes: 3, top: '' },
  sai: { name: 'Quái Hay Quên', c: '#b7a99a', b: 'pear', eyes: 1, top: 'ask' },
};
const st = `stroke="${K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const txt = (x, y, s, c, fs = 44) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="${fs}" font-weight="900" fill="${c}" stroke="${K}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${s}</text>`;
const TOP = {
  plus: () => `<path d="M100 40 V22" ${st}/>` + txt(100, 26, '+', '#fff'),
  horns: () => `<path d="M58 48 Q38 34 42 10 Q62 18 78 42 Z M142 48 Q162 34 158 10 Q138 18 122 42 Z" fill="#fff" ${st}/>`,
  ask: () => txt(100, 32, '?', '#fff', 46),
  spring: () => `<path d="M100 34 l-12 -7 l24 -6 l-24 -6 l18 -5" fill="none" ${st}/><circle cx="106" cy="8" r="7" fill="#ffc94d" ${st}/>`,
  ears: (c) => `<ellipse cx="62" cy="38" rx="15" ry="30" transform="rotate(-18 62 38)" fill="${c}" ${st}/><ellipse cx="138" cy="38" rx="15" ry="30" transform="rotate(18 138 38)" fill="${c}" ${st}/>`,
  spikes: () => `<path d="M46 48 L58 18 L78 42 L100 10 L122 42 L142 18 L154 48 Z" fill="#fff3c4" ${st}/>`,
  paren: () => txt(22, 118, '(', '#fff', 64) + txt(178, 118, ')', '#fff', 64),
  talk: () => `<path d="M132 8 h44 q10 0 10 10 v16 q0 10 -10 10 h-24 l-14 12 l2 -12 h-8 q-10 0 -10 -10 v-16 q0 -10 10 -10 Z" fill="#fff" ${st}/><g fill="${K}"><circle cx="140" cy="26" r="4"/><circle cx="154" cy="26" r="4"/><circle cx="168" cy="26" r="4"/></g>`,
  dragon: () => `<path d="M34 104 Q2 84 6 46 Q24 62 40 58 Q44 78 52 92 Z M166 104 Q198 84 194 46 Q176 62 160 58 Q156 78 148 92 Z" fill="#ffc94d" ${st}/><path d="M66 46 L58 8 L88 34 L100 6 L112 34 L142 8 L134 46 Z" fill="#fff3c4" ${st}/>`,
};
export const nameOf = (id) => spec[id].name;
export function quai(id, mood = 'ok', gold = false) {
  const s = spec[id], ex = s.eyes === 1 ? [100] : s.eyes === 2 ? [74, 126] : [62, 100, 138], r = s.eyes === 1 ? 25 : s.eyes === 2 ? 18 : 14;
  const eyes = ex.map((x) => mood === 'ouch'
    ? `<path d="M${x - 11} 82 L${x + 9} 92 L${x - 11} 102" fill="none" ${st} ${x > 100 ? `transform="matrix(-1 0 0 1 ${2 * x} 0)"` : ''}/>`
    : mood === 'love' ? `<path d="M${x - 13} 97 Q${x} 78 ${x + 13} 97" fill="none" ${st}/>`
      : `<circle cx="${x}" cy="92" r="${r}" fill="#fff" ${st}/><circle cx="${x + 2}" cy="95" r="${r * 0.45}" fill="${K}"/>`).join('');
  const mouth = mood === 'ouch' ? `<ellipse cx="100" cy="140" rx="13" ry="15" fill="#7a2338" ${st}/>`
    : mood === 'love' ? `<path d="M72 126 Q100 164 128 126 Z" fill="#7a2338" ${st}/><path d="M86 142 Q100 154 114 142" fill="#ff9db0"/>`
      : `<path d="M70 130 Q100 152 130 130" fill="none" ${st}/><path d="M80 136 l5 12 l8 -8 Z M107 140 l8 8 l5 -12 Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const back = s.top === 'ears' || s.top === 'dragon' || s.top === 'horns' || s.top === 'spikes';
  const crown = gold ? `<path d="M66 40 L60 4 L82 20 L100 -2 L118 20 L140 4 L134 40 Z" fill="#ffd54a" ${st}/>` : '';
  const top = s.top ? TOP[s.top](s.c) : '';
  return `<svg viewBox="-4 -14 208 212" class="quai" aria-hidden="true"><ellipse cx="100" cy="186" rx="62" ry="9" fill="${K}" opacity=".18"/>${back ? top : ''}<path d="${s.b === 'star' ? 'M76 140 v46 M124 140 v46' : 'M66 172 v14 M134 172 v14'}" ${st}/><path d="${BODY[s.b]}" fill="${s.c}" ${st}/><path d="M58 158 Q100 176 142 158" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>${back ? '' : top}${eyes}${mouth}<circle cx="50" cy="122" r="8" fill="#ff6f7d" opacity=".5"/><circle cx="150" cy="122" r="8" fill="#ff6f7d" opacity=".5"/>${crown}</svg>`;
}
