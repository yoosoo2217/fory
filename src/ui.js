// 화면 공통: 그림 조각, 글자 다듬기, 버튼, 덮개 창, 화면 전환(go)
import {B, ITEMS, M, N, S, Z} from './data.js';
import {bloomed, kid, petals, setLast, shop} from './progress.js';

export const $ = id => document.getElementById(id);
// 문장마다 한 덩어리로 나누고, 덩어리 안에서 줄 길이를 고르게 (한 글자만 다음 줄로 떨어지는 것 방지)
export const br = t => t.split(/(?<=[.?!]) (?=\S)/).map(x => `<span class="ln">${x}</span>`).join('');
export const icon = (c, color, s=30) => `<svg width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true"><path d="${B[c].d}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const arrow = (color='#1F3E8C', s=28) => `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><path d="M6 14 H21 M14 7 L21 14 L14 21" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const back = `<svg width="30" height="30" viewBox="0 0 26 26" aria-hidden="true"><path d="M17 5 L8 13 L17 21" fill="none" stroke="#1F3E8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// 버튼 할 일: onTap('go.play', 3) → data-on 속성. 맨 아래 click 하나가 받아서 실행
export const onTap = (fn, ...a) => `data-on="${esc(JSON.stringify([fn, ...a]))}"`;
export const use = (id, w, h=w, label) => `<svg width="${w}" height="${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#${id}" width="${w}" height="${h}"/></svg>`;
export const eul = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를';
export const esc = t => t.replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
export const hasBatchim = w => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return k >= 0 && k < 11172 && k % 28 > 0; };
export const nm = () => kid ? esc(kid) : '';                                  // 민지
export const nmi = () => kid ? esc(kid) + (hasBatchim(kid) ? '이' : '') : '';  // 지민이 / 하나 (말할 때 부르는 꼴)
export const call = () => kid ? esc(kid) + (hasBatchim(kid) ? '아' : '야') : '친구야';   // 민지야 / 지민아 / 친구야
export const seedIcon = (s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 C18 8 19 15 12 21 C5 15 6 8 12 3 Z" fill="#C98A4B" stroke="#7A4A22" stroke-width="2"/><path d="M12 7 Q14.5 12 12 17" stroke="#F3D3A6" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
export function dressed(sym, who, w, h, label) {
  const vb = who === 'g' ? [80, 112] : [60, 60];
  const on = ITEMS.filter(t => t.who === who && shop.wear.includes(t.id)).sort((a, b) => Z[a.slot] - Z[b.slot]);
  if (!on.length) return use(sym, w, h, label);
  return `<span role="img" aria-label="${label} (${on.map(t => t.name).join(', ')})" style="position:relative;display:inline-block;flex-shrink:0;width:${w}px;height:${h}px;line-height:0">${use(sym, w, h)}${on.map(t => t.svg ? `<svg viewBox="0 0 ${vb[0]} ${vb[1]}" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible">${t.svg}</svg>` :
    `<img src="assets/shop/${t.id}.png" alt="" style="position:absolute;left:${(t.at[0] - t.at[2] / 2) / vb[0] * 100}%;top:${t.at[1] / vb[1] * 100}%;width:${t.at[2] / vb[0] * 100}%;transform:translateY(-50%)">`).join('')}</span>`;
}
export const pori = (w, h) => dressed('girl', 'g', w, h, '포리');
export const bunny = (w, h) => dressed('rabbit', 'r', w, h, '토끼 친구');
export function petalFlower(m, k, size) {
  const P = [[48,22],[74,48],[48,74],[22,48]], c = M[m];
  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" role="img" aria-label="꽃잎 4장 중 ${k}장"><g filter="url(#crayon)">` +
    P.map(([x,y], i) => i < k ? `<circle cx="${x}" cy="${y}" r="21" fill="${c.petal}" stroke="${c.line}" stroke-width="3"/>`
                              : `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#9AAFD2" stroke-width="3" stroke-dasharray="6 6"/>`).join('') +
    `<circle cx="48" cy="48" r="14" fill="#FFFFFF" stroke="#1F3E8C" stroke-width="3"/><circle cx="48" cy="48" r="8" fill="#F2C230"/></g></svg>`;
}
export const dots = m => `<span class="dots" role="img" aria-label="꽃잎 4장 중 ${petals(m)}장">${[0,1,2,3].map(i => `<i style="background:${M[m].petal}" class="${i < petals(m) ? '' : 'off'}"></i>`).join('')}</span>`;

export function topbar(left) {
  return `<div class="top">${left}
  <button class="paper round" style="height:72px" ${onTap('go.collection')} aria-label="포리의 꽃 도감 ${bloomed()} / ${N}"><div class="bg"></div><div class="in row" style="gap:10px;padding:0 24px">
    ${use('forget', 34)}<span class="book" style="font-size:21px;font-weight:700">포리의 꽃 도감</span>
    <span style="background:#F7D44C;border:2.5px solid #1F3E8C;border-radius:999px;padding:1px 12px;font-size:18px;font-weight:700">${bloomed()} / ${N}</span></div></button></div>`;
}
export const backBtn = (label, ...act) => `<button class="paper round" style="height:72px" ${onTap(...act)} aria-label="${label}"><div class="bg"></div><div class="in row" style="gap:8px;padding:0 26px 0 18px;font-size:21px;font-weight:700">${back}<span class="lbl">${label}</span></div></button>`;
// 화면이 바뀌면 '코딩 놀이터에서 닫음' 표시를 지움 (go.play 는 화면을 그린 뒤 다시 남김)
// keepLast: 처음 화면은 아이를 고르기 전이라, 하던 단계 기록(pori-last)을 지우지 않음
export const show = (html, keepLast) => { const t = $('tut'); if (t) t.remove(); if (!keepLast) setLast(null); $('screen').innerHTML = html; };
export const overlay = html => { closeOverlay(); $('frame').insertAdjacentHTML('beforeend', `<div class="dim" id="dim">${html}</div>`); };
export const closeOverlay = () => { const d = $('dim'); if (d) d.remove(); };

export const go = {};
export const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
export const wait = ms => new Promise(r => setTimeout(r, ms));
