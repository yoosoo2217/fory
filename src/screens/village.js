// 포리의 마을, 포리의 집, 토끼 한마디
import {makeCode, readCode, splitName} from '../savecode.js';
import {ITEMS, M, MS, N, S} from '../data.js';
import {addKid, applyCode, bloomed, curIndex, done, kid, markTip, petals, seenTip, shop} from '../progress.js';
import {$, arrow, backBtn, br, bunny, call, closeOverlay, esc, go, hasBatchim, nmi, onTap, overlay, pori, show, topbar, use} from '../ui.js';

// ---------- 포리의 마을 ----------
// 그림(1672×941)을 1280×800 에 꽉 채울 때의 자리(그릴 때 그림 크기의 %로 바꿈). [left, top, width, height, 이름, 할 일]
export const PLACES = [
  [184, 94, 255, 225, '포리의 집', ['go.house']],
  [711, 196, 157, 127, '꽃 도감 게시판', ['go.collection']],
  [984, 225, 229, 200, '꽃 가게', ['go.shop']],
  [580, 344, 153, 102, '반짝 분수', ['go.say', '분수 물이 반짝반짝! 오늘도 포리랑 힘내자!']],
  [984, 468, 246, 136, '숲으로 가는 다리', ['go.map']]
];
go.village = () => {
  closeOverlay();
  const spots = PLACES.map(([l, tp, w, h, name, act], k) => `<button class="place" ${onTap(...act)} aria-label="${name}" style="left:${(l + 70.7) / 14.214}%;top:${tp / 8}%;width:${w / 14.214}%;height:${h / 8}%">
      <span class="plabel ${k === 4 ? 'go' : ''}">${name}${k === 4 ? arrow('#FFFFFF', 22) : ''}</span></button>`).join('');
  show(`<div class="village" style="position:relative;height:100%;overflow:hidden"><div class="cover">
    <img src="assets/village.jpg" alt="포리의 마을: 집, 분수, 게시판, 꽃 가게, 숲으로 가는 다리" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
    ${spots}</div>
    <div class="vtop" style="position:absolute;left:40px;right:40px;top:24px">${topbar(backBtn('처음 화면', 'go.home'))}</div>
    <div class="paper vsay" style="position:absolute;left:40px;bottom:60px;width:420px"><div class="bg" style="border-radius:24px"></div><div class="in row" style="gap:12px;padding:12px 16px">${bunny(56, 56)}
      <div style="font-size:20px;font-weight:700;line-height:1.35">${br(`${call()}, 여기는 포리의 마을이야. 다리를 건너면 꽃이 피는 숲이야!`)}</div></div></div>
  </div>`);
};
go.say = text => overlay(`<div class="paper card" style="width:560px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${br(text)}</div></div>
    <button class="btn" style="width:100%;height:72px;font-size:28px" ${onTap('closeOverlay')}><div class="bg"></div><div class="in">알았어!</div></button></div></div>`);
go.house = () => {
  const b = bloomed(), cur = S[curIndex()].mission, tip = !seenTip('code');
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:40px;color:#1F3E8C">포리의 집</div>
    <div class="row" style="gap:20px">${pori(90, 126)}<div class="say" style="text-align:left">${kid ? `<span class="ln">${call()}, 어서 와!</span>` : ''}${b ? `꽃을 ${b}송이 피웠어!<br>` : ''}${br(b === N ? '숲의 꽃을 모두 피웠어. 정말 대단해!' : `다음은 ${M[cur].name} 꽃밭이야.`)}</div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">${MS.map(m => petals(m) === 4 ? use(M[m].flower, 44, 44, M[m].name) : `<span style="width:44px;height:44px;box-sizing:border-box;border:3px dashed #9AAFD2;border-radius:50%"></span>`).join('')}</div>
    <div class="row" style="gap:10px;flex-wrap:wrap;justify-content:center"><button class="ghost" style="height:46px;padding:0 20px;font-size:17px;white-space:nowrap" ${onTap('askName', 'house')}>${kid ? '이름 바꾸기' : '이름 알려 주기'}</button>
      <button class="ghost${tip ? ' nudge' : ''}" style="height:46px;padding:0 20px;font-size:17px;white-space:nowrap" ${onTap('go.code')}>이어하기 코드</button>
      <button class="ghost" style="height:46px;padding:0 20px;font-size:17px;white-space:nowrap" ${onTap('go.kids')}>다른 친구로</button></div>
    ${tip ? `<div class="row" style="gap:12px;background:#FFF6D6;border:3px solid #F2C230;border-radius:20px;padding:8px 18px">${bunny(52, 52)}<div style="font-size:18px;font-weight:700;color:#5E3B10;text-align:left">${br('이어하기 코드는 비밀 열쇠야! 다른 기기에서도 지금처럼 이어서 할 수 있어. 반짝이는 버튼을 눌러 봐!')}</div></div>` : ''}
    <div style="display:flex;gap:14px;width:100%;height:76px">
      <button class="pill" style="width:200px" ${onTap('closeOverlay')}><div class="bg"></div><div class="in">닫기</div></button>
      <button class="btn" style="flex:1;font-size:28px" ${onTap('go.stages', cur)}><div class="bg"></div><div class="in">이어서 모험하기${arrow('#FFFFFF')}</div></button>
    </div></div></div>`);
};

// ---------- 이어하기 코드: 다른 기기로 진행 옮기기 (서버 없이 코드 6글자) ----------
// from: 'house'(포리의 집, 내 코드 보기 + 불러오기) 또는 'name'(처음 이름 묻는 곳, 불러오기만)
let codeFrom = 'house';
go.code = (msg, from = 'house') => {
  codeFrom = from;
  if (from === 'house') markTip('code');
  const code = makeCode(S, done, ITEMS, shop.own, shop.wear), fresh = from === 'name';
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:40px;color:#1F3E8C">이어하기 코드</div>
    ${fresh ? `<div class="say">${br('다른 기기에서 받은 이름이랑 코드를 넣어 줘. 하던 모험을 그대로 이어서 할 수 있어.')}</div>` : `
    <div style="display:flex;flex-direction:column;gap:6px;background:#F4F8FF;border-radius:18px;padding:10px 20px">${[
      ['1', kid ? '이름이랑 코드를 사진 찍거나 적어 둬' : '코드를 사진 찍거나 적어 둬'],
      ['2', '다른 기기에서 모험 시작 → 새 친구 → 이어하기 코드'],
      ['3', kid ? '이름, 꽃잎, 장식이 그대로!' : '꽃잎이랑 장식이 그대로!'],
    ].map(([n, t]) => `<div style="display:flex;gap:10px;align-items:center;font-size:18px;font-weight:700;color:#34507A;text-align:left"><span class="jua" style="flex:none;width:28px;height:28px;border-radius:50%;background:#1F3E8C;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:18px">${n}</span>${t}</div>`).join('')}</div>
    <div class="jua" role="img" aria-label="이어하기 코드 ${kid ? esc(kid) + ', ' : ''}${code.split('').join(' ')}" style="display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:24px;font-size:56px;color:#2A7D3A;background:#EAF2FF;border-radius:22px;padding:4px 30px">${kid ? `<span style="color:#1F3E8C">${esc(kid)}</span>` : ''}<span style="letter-spacing:8px">${code}</span></div>
    <div style="width:100%;border-top:3px dashed #B8C6DE"></div>`}
    <label for="codein" style="font-size:19px;font-weight:700;color:#34507A">${fresh ? '이름이랑 코드' : '다른 기기에서 받은 코드가 있으면 여기에 넣어 줘'}</label>
    <div style="display:flex;gap:12px;width:100%;height:64px">
      <input id="codein" maxlength="20" autocomplete="off" spellcheck="false" placeholder="예: ${fresh ? '지민 8RH-05V' : (kid ? esc(kid) + ' ' : '') + code}"
        style="flex:1;min-width:0;box-sizing:border-box;border:3px solid #1F3E8C;border-radius:18px;background:#FFFFFF;font:inherit;font-size:26px;font-weight:700;letter-spacing:4px;text-align:center;color:#1E2B3C">
      <button class="pill" style="width:150px" ${onTap('loadCode')}><div class="bg"></div><div class="in">불러오기</div></button>
    </div>
    <div role="status" aria-live="polite" style="min-height:28px;font-size:19px;font-weight:700;color:#A8321E">${msg || ''}</div>
    <button class="pill" style="width:220px;height:66px" ${fresh ? onTap('askName', 'village') : onTap('go.house')}><div class="bg"></div><div class="in">돌아가기</div></button>
  </div></div>`);
  $('codein').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) loadCode(); });
};
export function loadCode() {
  const {name, code} = splitName($('codein').value);
  const r = readCode(code, S, ITEMS);
  if (!r) return go.code('코드를 다시 확인해 줘. 코드는 글자 6개야!', codeFrom);
  pending = {...r, name};
  if (codeFrom === 'name') { addKid(name); return confirmCode(); } // 처음 화면에서 넣으면 새 친구 카드로
  const mine = makeCode(S, done, ITEMS, shop.own, shop.wear);
  if (!done.size && !shop.own.length) return confirmCode(); // 이 기기에 기록이 없으면 바로
  if (mine === makeCode(S, new Set(r.done), ITEMS, r.own, r.wear) && (kid || '') === name) return confirmCode(); // 같은 기록
  // 지금 기록이 사라지니 한 번 묻고, 지금 기록의 코드를 보여 줘서 나중에 되돌릴 수 있게 한다
  overlay(`<div class="paper card" style="width:640px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:36px;color:#1F3E8C">기록을 바꿀까?</div>
    <div class="say">${br(`지금 이 기기에 있는 ${kid ? nmi() + '의 ' : ''}기록(꽃잎 ${done.size}장)은 사라지고, ${name ? esc(name) + (hasBatchim(name) ? '이' : '') + '의 ' : '코드의 '}기록(꽃잎 ${r.done.length}장)으로 바뀌어.`)}</div>
    <div style="font-size:19px;font-weight:700;color:#34507A">지금 기록을 나중에 다시 쓰려면 이 코드를 적어 둬</div>
    <div class="jua" style="font-size:40px;color:#2A7D3A;background:#EAF2FF;border-radius:18px;padding:2px 24px">${kid ? `<span style="color:#1F3E8C">${esc(kid)}</span> ` : ''}<span style="letter-spacing:6px">${mine}</span></div>
    <div style="display:flex;gap:14px;width:100%;height:72px">
      <button class="pill" style="flex:1" ${onTap('go.code', '', codeFrom)}><div class="bg"></div><div class="in">아니, 그대로 둘래</div></button>
      <button class="btn" style="flex:1;font-size:26px" ${onTap('confirmCode')}><div class="bg"></div><div class="in">응, 바꿀래</div></button>
    </div>
  </div></div>`);
}
let pending = null;
export function confirmCode() {
  const r = pending; pending = null;
  if (!r) return;
  applyCode(r);
  go.village(); // 위쪽 꽃 수·이름을 새로 그림
  go.say(`${r.name ? call() + ', ' : ''}이어하기 코드를 불러왔어! 꽃잎 ${r.done.length}장이 그대로야. 이어서 모험하자!`);
}
