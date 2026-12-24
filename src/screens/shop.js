// 꽃 가게
import {ITEMS} from '../data.js';
import {saveShop, seeds, shop} from '../progress.js';
import {backBtn, bunny, call, closeOverlay, eul, go, onTap, pori, seedIcon, show} from '../ui.js';

// ---------- 꽃 가게 ----------
go.shop = say => {
  closeOverlay();
  const n = seeds();
  const card = t => {
    const own = shop.own.includes(t.id), wear = shop.wear.includes(t.id), can = n >= t.price;
    const b = own ? `<button class="${wear ? 'pill' : 'btn'}" ${onTap('shopTap', t.id)}><div class="bg"></div><div class="in">${wear ? '벗기' : '입히기'}</div></button>`
      : `<button class="pill" ${can ? '' : 'disabled'} ${onTap('shopTap', t.id)} aria-label="${t.name}, 씨앗 ${t.price}개로 사기"><div class="bg"></div><div class="in">${seedIcon(20)}${t.price}개로 사기</div></button>`;
    return `<div class="item ${wear ? 'on' : ''}"><div class="pic"><img src="assets/shop/${t.id}.png" alt=""></div><div class="nm">${t.name}</div>${b}</div>`;
  };
  const group = (who, title) => `<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0"><div><span class="shopchip">${title}</span></div>
    <div style="display:flex;gap:4px">${ITEMS.filter(t => t.who === who).map(card).join('')}</div></div>`;
  const text = say || (n ? `${call()}, 마음에 드는 걸 골라 봐!` + ' 씨앗은 단계를 처음 깰 때마다 하나씩 생겨.' : '씨앗은 단계를 처음 깰 때마다 하나씩 생겨. 숲에 가서 모아 오자!');
  show(`<div class="scr">
    <div class="top">${backBtn('마을', 'go.village')}
      <div class="paper round" style="height:72px"><div class="bg"></div><div class="in row" style="gap:10px;padding:0 24px" role="status">${seedIcon(30)}<span style="font-size:21px;font-weight:700">남은 씨앗</span>
        <span style="background:#F7D44C;border:2.5px solid #1F3E8C;border-radius:999px;padding:1px 14px;font-size:20px;font-weight:700">${n}개</span></div></div></div>
    <div class="paper" style="height:300px;flex-shrink:0"><div class="bg"></div><div class="in" style="overflow:hidden;border-radius:30px">
      <img src="assets/shop.jpg" alt="숲속 꽃 가게: 파란 줄무늬 지붕 아래 나무 진열대" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%">
      <h1 class="jua" style="position:absolute;left:28px;top:14px;margin:0;font-size:38px;color:#1F3E8C;text-shadow:0 0 6px #FFFDF4,0 0 3px #FFFDF4">꽃 가게</h1>
      <div style="position:absolute;left:270px;bottom:8px">${pori(118, 165)}</div>
      <div style="position:absolute;left:392px;bottom:10px">${bunny(86, 86)}</div>
      <div class="paper" style="position:absolute;right:24px;bottom:18px;width:380px"><div class="bg" style="border-radius:22px"></div><div class="in" style="padding:12px 18px;font-size:19px;font-weight:700;line-height:1.4;word-break:keep-all" aria-live="polite">${text}</div></div>
    </div></div>
    <div class="paper" style="flex:1;min-height:0"><div class="bg"></div><div class="in" style="display:flex;gap:18px;padding:16px 20px">
      ${group('g', '포리 꾸미기')}<div style="width:0;border-left:3px dashed #B8C6DE;margin:8px 0"></div>${group('r', '토끼 꾸미기')}
    </div></div></div>`);
};
export function shopTap(id) {
  const t = ITEMS.find(x => x.id === id), who = t.who === 'g' ? '포리' : '토끼';
  if (!shop.own.includes(id)) {
    if (seeds() < t.price) return;
    shop.own.push(id);
  } else if (shop.wear.includes(id)) {
    shop.wear = shop.wear.filter(x => x !== id); saveShop();
    return go.shop(`${t.name}${eul(t.name)} 벗었어.`);
  }
  // 같은 자리(머리 등)에 있던 것은 벗고 새것을 입힘
  shop.wear = shop.wear.filter(x => { const o = ITEMS.find(i => i.id === x); return !(o.who === t.who && o.slot === t.slot); }).concat(id);
  saveShop();
  go.shop(`${who}에게 ${t.name}${eul(t.name)} ${t.v} 줬어! 정말 잘 어울려.`);
}
