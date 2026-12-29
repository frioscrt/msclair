const names = {
  so: 'Cộng Cộng',
  bang: 'Cửu Chương',
  an: 'Bí Hiểm',
  hinh: 'Góc Cạnh',
  gap: 'Gấp Gáp',
  nc: 'Dư Dư',
  do: 'Thước Dây',
  bt: 'Ngoặc Ngoéo',
  lv: 'Lắm Lời',
  boss: 'Rồng Điểm Mười',
  mix: 'Quái Hỗn Hợp',
  sai: 'Quái Hay Quên',
};

export const nameOf = (id) => names[id];
export function quai(id, mood = 'ok', gold = false) {
  const crown = gold ? '<img class="crown" src="img/vuong-mien.webp" alt="">' : '';
  return `<span class="quai" aria-hidden="true"><img src="img/${id}-${mood}.webp" alt="">${crown}</span>`;
}
