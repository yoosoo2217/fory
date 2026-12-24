// 포리 게임 시작점: 화면 모듈을 불러 go 에 등록하고, 버튼 클릭을 한곳에서 받는다
import './style.css';
import {$, closeOverlay, go} from './ui.js';
import {ITEMS, M} from './data.js';
import {lastStage, open} from './progress.js';
import {askName, nameOk, setName, start} from './screens/home.js';
import {shopTap} from './screens/shop.js';
import {add, clearProg, closeRep, del, hint, move, pick, rep, retry, run, skipTut, tutTick, undo} from './screens/play.js';
import {resetAll} from './screens/collection.js';
import './screens/map.js';
import './screens/stages.js';
import {confirmCode, loadCode} from './screens/village.js';

// ---------- 창 크기에 맞추기 ----------
function fit() { $('frame').style.transform = `scale(${Math.min(innerWidth / 1280, innerHeight / 800)})`; }
// 크기를 바꾸는 동안에는 크레용 효과(무거운 SVG 필터)를 잠깐 끄고, 멈추면 다시 켠다
let resizeFrame = 0, resizeEnd = 0;
addEventListener('resize', () => {
  $('frame').classList.add('resizing');
  cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => { fit(); tutTick(); });
  clearTimeout(resizeEnd); resizeEnd = setTimeout(() => $('frame').classList.remove('resizing'), 250);
});
fit();
// 코딩 놀이터에서 창을 닫았으면 그 단계로 바로 돌아가고, 아니면 첫 화면
const last = lastStage();
if (last >= 0 && open(last)) go.play(last); else go.home();

// 버튼 할 일 목록: data-on='["이름", 값...]' 의 이름으로 찾아 실행
const ACT = {go, add, askName, clearProg, closeOverlay, closeRep, confirmCode, del, hint, loadCode, move, nameOk, pick, rep, resetAll, retry, run, setName, shopTap, skipTut, start, undo};
$('frame').addEventListener('click', e => {
  const el = e.target.closest('[data-on]');
  if (!el || el.disabled) return;
  const [fn, ...a] = JSON.parse(el.dataset.on);
  fn.split('.').reduce((o, k) => o[k], ACT)(...a);
});
// 개발 서버에서만: 화면 비교 스크립트가 장면을 바로 열 수 있게
if (import.meta.env.DEV) window.fory = ACT;

// 첫 화면이 뜬 뒤 다른 화면 그림을 미리 받아 둔다 (마을·지도·꽃 가게에 들어갈 때 그림이 늦게 뜨지 않게)
addEventListener('load', () => setTimeout(() => {
  ['village.jpg', 'shop.jpg', ...Object.values(M).map(m => m.img), ...ITEMS.map(t => `shop/${t.id}.png`)].forEach(f => { new Image().src = `assets/${f}`; });
}, 300));
