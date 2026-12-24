// 첫 화면, 아이 이름 묻기
import {kid, setKid} from '../progress.js';
import {$, arrow, br, bunny, closeOverlay, esc, go, onTap, overlay, show, use} from '../ui.js';

export let nameNext = null;
export function askName(next) {
  nameNext = next;
  overlay(`<div class="paper card" style="width:600px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${br('안녕! 나는 포리의 토끼 친구야. 네 이름은 뭐야?')}</div></div>
    <label for="kidname" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">내 이름</label>
    <input id="kidname" maxlength="8" autocomplete="off" placeholder="이름을 써 줘" value="${kid ? esc(kid) : ''}"
      style="width:100%;box-sizing:border-box;height:60px;border:3px solid #1F3E8C;border-radius:18px;background:#FFFFFF;font:inherit;font-size:22px;font-weight:700;text-align:center;color:#1E2B3C">
    <div style="display:flex;gap:14px;width:100%;height:76px">
      <button class="pill" style="width:200px" ${onTap('setName', '')}><div class="bg"></div><div class="in">건너뛰기</div></button>
      <button class="btn" style="flex:1;font-size:30px" ${onTap('nameOk')}><div class="bg"></div><div class="in">좋아!${arrow('#FFFFFF')}</div></button>
    </div>
    ${next === 'village' ? `<button class="ghost" style="height:46px;font-size:17px" ${onTap('go.code', '', 'name')}>다른 기기에서 하던 이어하기 코드가 있어</button>` : ''}
  </div></div>`);
  $('kidname').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) setName(e.target.value); });
  setTimeout(() => $('kidname') && $('kidname').focus(), 50);
}
export function setName(v) {
  setKid(v.replace(/\s+/g, ' ').trim().slice(0, 8));
  closeOverlay(); go[nameNext || 'village']();
}
export const start = () => kid === null ? askName('village') : go.village();
export const nameOk = () => setName($('kidname').value);
// ---------- 첫 화면 ----------
go.home = () => {
  closeOverlay();
  // FORY 글씨는 그림(landing.jpg) 안에 그려져 있음
  show(`<div style="position:relative;height:100%;overflow:hidden">
    <img src="assets/landing.jpg" alt="꽃이 가득한 숲길에 노란 원피스를 입은 포리와 토끼가 서 있어요" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
    <h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0">포리 FORY</h1>
    <div style="position:absolute;left:0;right:0;top:300px;display:flex;flex-direction:column;align-items:center;gap:10px">
      <div style="position:relative;padding:12px 40px;background:#E8C48A;border:4px solid #8A5A30;border-radius:20px;box-shadow:0 6px 0 rgba(94,59,16,.3)">
        <span class="jua" style="font-size:34px;color:#5E3B10">포리와 함께 걷는 코딩 숲길</span></div>
      <div class="jua" style="font-size:26px;color:#1E3A24;text-align:center;line-height:1.35;margin-top:4px;text-shadow:0 0 8px #FFFDF4,0 0 4px #FFFDF4">작은 명령이 모여,<br>커다란 꽃을 피워요!</div>
    </div>
    <button class="btn" style="position:absolute;left:490px;top:500px;width:300px;height:86px;font-size:38px" ${onTap('start')}><div class="bg"></div><div class="in">${use('daisy', 44)}모험 시작!${arrow('#FFFFFF', 30)}</div></button>
  </div>`);
};
