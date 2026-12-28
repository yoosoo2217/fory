// 첫 화면, 아이 고르기, 아이 이름 묻기
import {addKid, kid, kids, lastStage, open, setKid, useKid} from '../progress.js';
import {$, arrow, br, bunny, closeOverlay, esc, go, onTap, overlay, show, use} from '../ui.js';

export let nameNext = null;
export function askName(next) {
  nameNext = next;
  overlay(`<div class="paper card" style="width:600px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${br('안녕! 나는 포리의 토끼 친구야. 네 이름은 뭐야?')}</div></div>
    <label for="kidname" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">내 이름</label>
    <input id="kidname" maxlength="8" autocomplete="off" placeholder="이름을 써 줘" value="${next === 'house' && kid ? esc(kid) : ''}"
      style="width:100%;box-sizing:border-box;height:60px;border:3px solid #1F3E8C;border-radius:18px;background:#FFFFFF;font:inherit;font-size:22px;font-weight:700;text-align:center;color:#1E2B3C">
    <div style="display:flex;gap:14px;width:100%;height:76px">
      <button class="pill" style="width:200px" ${next === 'house' ? onTap('go.house') : onTap('setName', '')}><div class="bg"></div><div class="in">${next === 'house' ? '그대로 둘래' : '건너뛰기'}</div></button>
      <button class="btn" style="flex:1;font-size:30px" ${onTap('nameOk')}><div class="bg"></div><div class="in">좋아!${arrow('#FFFFFF')}</div></button>
    </div>
    ${next === 'village' ? `<div class="row" style="gap:10px">${kids().length ? `<button class="ghost" style="height:46px;font-size:17px" ${onTap('go.kids')}>돌아가기</button>` : ''}<button class="ghost" style="height:46px;font-size:17px" ${onTap('go.code', '', 'name')}>다른 기기에서 하던 이어하기 코드가 있어</button></div>` : ''}
  </div></div>`);
  $('kidname').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) setName(e.target.value); });
  setTimeout(() => $('kidname') && $('kidname').focus(), 50);
}
export function setName(v) {
  const name = v.replace(/\s+/g, ' ').trim().slice(0, 8);
  if (nameNext === 'house') setKid(name); else addKid(name); // 집에서는 이름 바꾸기, 아니면 새 친구 카드
  closeOverlay(); go[nameNext || 'village']();
}
// 모험 시작: 이 기기에 아이 카드가 있으면 고르기, 없으면 첫 친구 이름 묻기
export const start = () => kids().length ? go.kids() : askName('village');
// ---------- 누가 모험할까? (아이 고르기) ----------
go.kids = () => {
  const card = 'position:relative;width:150px;height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:4px solid #1F3E8C;border-radius:26px;background:#FFFFFF;box-shadow:0 5px 0 rgba(31,62,140,.25);font:inherit;color:#1E2B3C;cursor:pointer';
  overlay(`<div class="paper card" style="width:860px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(72, 72)}<div class="jua" style="font-size:40px;color:#1F3E8C">누가 모험할까?</div></div>
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:18px;max-height:390px;overflow-y:auto;padding:6px">
      ${kids().map(k => `<button style="${card}" ${onTap('pickKid', k.id)}>${use('daisy', 52)}
        <span class="jua" style="font-size:30px;color:#1F3E8C">${k.name ? esc(k.name) : '친구'}</span>
        <span style="font-size:17px;font-weight:700;color:#34507A">꽃잎 ${k.petals}장</span></button>`).join('')}
      <button style="${card};border-style:dashed;background:#F4F8FF" ${onTap('askName', 'village')}>
        <span class="jua" style="font-size:56px;line-height:1;color:#2A7D3A">+</span>
        <span class="jua" style="font-size:26px;color:#2A7D3A">새 친구</span></button>
    </div>
    <button class="pill" style="width:220px;height:66px" ${onTap('go.home')}><div class="bg"></div><div class="in">처음 화면</div></button>
  </div></div>`);
};
// 내 카드를 누르면 내 기록으로. 코딩 놀이터에서 창을 닫았으면 그 단계로 바로
export function pickKid(id) {
  if (!useKid(id)) return go.kids();
  closeOverlay();
  const last = lastStage();
  if (last >= 0 && open(last)) go.play(last); else go.village();
}
export const nameOk = () => setName($('kidname').value);
// ---------- 첫 화면 ----------
go.home = () => {
  closeOverlay();
  // FORY 글씨는 그림(landing.jpg) 안에 그려져 있음
  show(`<div style="position:relative;height:100%;overflow:hidden"><div class="cover landing">
    <img src="assets/landing.jpg" alt="꽃이 가득한 숲길에 노란 원피스를 입은 포리와 토끼가 서 있어요" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
    <h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0">포리 FORY</h1>
    <div class="logoart"></div>
    <div class="sign" style="position:absolute;left:0;right:0;top:37.5%;display:flex;flex-direction:column;align-items:center;gap:10px">
      <!-- 크레용으로 그린 나무 팻말: 나뭇결 + 못 두 개 + 크레용 필터, 살짝 기울임 -->
      <div style="position:relative;padding:14px 50px 12px;transform:rotate(-1.5deg)">
        <div style="position:absolute;inset:0;border:4px solid #8A5A30;border-radius:22px 30px 24px 28px/26px 20px 30px 22px;background:repeating-linear-gradient(176deg,rgba(138,90,48,0) 0 9px,rgba(138,90,48,.18) 9px 11px,rgba(138,90,48,0) 11px 19px),linear-gradient(180deg,#F2D29C,#E2B676);box-shadow:0 4px 10px rgba(94,59,16,.25);filter:url(#crayon)"></div>
        <i style="position:absolute;left:18px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:#7A4A22;box-shadow:inset -2px -2px 0 rgba(0,0,0,.25)"></i>
        <i style="position:absolute;right:18px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:#7A4A22;box-shadow:inset -2px -2px 0 rgba(0,0,0,.25)"></i>
        <span class="jua" style="position:relative;font-size:34px;color:#5E3B10;text-shadow:0 1px 0 rgba(255,240,210,.7)">포리와 함께 걷는 코딩 숲길</span></div>
      <div class="jua" style="font-size:26px;color:#1E3A24;text-align:center;line-height:1.35;margin-top:4px;text-shadow:0 0 8px #FFFDF4,0 0 4px #FFFDF4">작은 명령이 모여,<br>커다란 꽃을 피워요!</div>
    </div>
    <button class="btn startbtn" style="position:absolute;left:50%;margin-left:-150px;top:62.5%;width:300px;height:86px;font-size:38px" ${onTap('start')}><div class="bg"></div><div class="in">${use('daisy', 44)}모험 시작!${arrow('#FFFFFF', 30)}</div></button>
  </div></div>`, true);
};
