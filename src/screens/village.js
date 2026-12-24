// 포리의 마을, 포리의 집, 토끼 한마디
import {M, MS, N, S} from '../data.js';
import {bloomed, curIndex, kid, petals} from '../progress.js';
import {arrow, backBtn, br, bunny, call, closeOverlay, go, nm, onTap, overlay, pori, show, topbar, use} from '../ui.js';

// ---------- 포리의 마을 ----------
// 그림(1672×941)을 1280×800 에 꽉 채울 때의 자리. [left, top, width, height, 이름, 할 일]
export const PLACES = [
  [184, 94, 255, 225, '포리의 집', ['go.house']],
  [711, 196, 157, 127, '꽃 도감 게시판', ['go.collection']],
  [984, 225, 229, 200, '꽃 가게', ['go.shop']],
  [580, 344, 153, 102, '반짝 분수', ['go.say', '분수 물이 반짝반짝! 오늘도 포리랑 힘내자!']],
  [984, 468, 246, 136, '숲으로 가는 다리', ['go.map']]
];
go.village = () => {
  closeOverlay();
  const spots = PLACES.map(([l, tp, w, h, name, act], k) => `<button class="place" ${onTap(...act)} aria-label="${name}" style="left:${l}px;top:${tp}px;width:${w}px;height:${h}px">
      <span class="plabel ${k === 4 ? 'go' : ''}">${name}${k === 4 ? arrow('#FFFFFF', 22) : ''}</span></button>`).join('');
  show(`<div style="position:relative;height:100%;overflow:hidden">
    <img src="assets/village.jpg" alt="포리의 마을: 집, 분수, 게시판, 꽃 가게, 숲으로 가는 다리" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
    <div style="position:absolute;left:40px;right:40px;top:24px">${topbar(backBtn('처음 화면', 'go.home'))}</div>
    ${spots}
    <div class="paper" style="position:absolute;left:40px;top:640px;width:420px"><div class="bg" style="border-radius:24px"></div><div class="in row" style="gap:12px;padding:12px 16px">${bunny(56, 56)}
      <div style="font-size:20px;font-weight:700;line-height:1.35">${br(`${call()}, 여기는 포리의 마을이야. 다리를 건너면 꽃이 피는 숲이야!`)}</div></div></div>
  </div>`);
};
go.say = text => overlay(`<div class="paper card" style="width:560px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${br(text)}</div></div>
    <button class="btn" style="width:100%;height:72px;font-size:28px" ${onTap('closeOverlay')}><div class="bg"></div><div class="in">알았어!</div></button></div></div>`);
go.house = () => {
  const b = bloomed(), cur = S[curIndex()].mission;
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:40px;color:#1F3E8C">포리의 집</div>
    <div class="row" style="gap:20px">${pori(90, 126)}<div class="say" style="text-align:left">${kid ? `<span class="ln">${call()}, 어서 와!</span>` : ''}${b ? `꽃을 ${b}송이 피웠어!<br>` : ''}${br(b === N ? '숲의 꽃을 모두 피웠어. 정말 대단해!' : `다음은 ${M[cur].name} 꽃밭이야.`)}</div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">${MS.map(m => petals(m) === 4 ? use(M[m].flower, 44, 44, M[m].name) : `<span style="width:44px;height:44px;box-sizing:border-box;border:3px dashed #9AAFD2;border-radius:50%"></span>`).join('')}</div>
    <button class="ghost" style="height:46px;padding:0 20px;font-size:17px" ${onTap('askName', 'house')}>${kid ? `내 이름 바꾸기 (지금: ${nm()})` : '내 이름 알려 주기'}</button>
    <div style="display:flex;gap:14px;width:100%;height:76px">
      <button class="pill" style="width:200px" ${onTap('closeOverlay')}><div class="bg"></div><div class="in">닫기</div></button>
      <button class="btn" style="flex:1;font-size:28px" ${onTap('go.stages', cur)}><div class="bg"></div><div class="in">이어서 모험하기${arrow('#FFFFFF')}</div></button>
    </div></div></div>`);
};
