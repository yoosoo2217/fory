// 포리의 꽃 도감
import {M, MS, N} from '../data.js';
import {bloomed, missionOpen, petals, resetProgress} from '../progress.js';
import {$, backBtn, closeOverlay, go, onTap, petalFlower, show, topbar, use} from '../ui.js';

// ---------- 포리의 꽃 도감 ----------
export let resetAsk = false;
go.collection = () => {
  closeOverlay(); resetAsk = false;
  const cards = MS.map(m => {
    const c = M[m], k = petals(m), b = k === 4, on = missionOpen(m);
    return `<div class="paper"><div class="bg" style="${b ? '' : 'background:#F2EFE2;border-style:dashed;box-shadow:none'}"></div><div class="in" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;text-align:center">
      <div style="position:relative;width:104px;height:104px"><img src="assets/${c.img}" alt="" style="width:104px;height:104px;border-radius:50%;object-fit:cover;object-position:${c.pos};border:4px solid ${b ? '#1F3E8C' : '#9AAFD2'};box-sizing:border-box;${b ? '' : 'filter:grayscale(1);opacity:.5'}">
        <div style="position:absolute;right:-10px;bottom:-6px">${b ? use(c.flower, 48, 48, c.name) : petalFlower(m, k, 48)}</div></div>
      <div class="jua" style="font-size:24px;color:${b ? c.color : '#6C80A8'}">${b ? c.name : '아직 비밀'}</div>
      <div style="font-size:15px;font-weight:700;color:#34507A">${c.season} · 꽃잎 ${k} / 4</div>
      ${on ? `<button class="ghost" style="margin-top:auto;height:40px;padding:0 14px;font-size:16px" ${onTap('go.stages', m)}>${b ? '다시 보러 가기' : '모으러 가기'}</button>` : `<div style="margin-top:auto">${use('lock', 34, 34, '아직 잠겨 있어요')}</div>`}
    </div></div>`;
  }).join('');
  show(`<div class="scr">${topbar(`<div class="row">${backBtn('마을', 'go.village')}${backBtn('숲 지도', 'go.map')}</div>`)}
    <div class="row" style="align-items:baseline;gap:12px;flex-wrap:wrap"><div class="jua" style="font-size:38px;color:#1F3E8C">포리의 꽃 도감</div><div style="font-size:20px;font-weight:700;color:#34507A">피운 꽃 ${bloomed()} / ${N}</div>
      <button class="ghost" id="reset" style="margin-left:auto;height:46px;font-size:17px" ${onTap('resetAll')}>처음부터 다시 하기</button></div>
    <div class="book-grid" style="display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:1fr;gap:14px;flex:1;min-height:0;padding-bottom:8px">${cards}</div></div>`);
};
export function resetAll() {
  if (!resetAsk) { resetAsk = true; $('reset').textContent = '정말 처음부터 할까? 한 번 더 누르면 다 지워져'; return; }
  resetProgress(); go.map();
}
