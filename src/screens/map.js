// 숲 지도
import {M, MS, S, pad} from '../data.js';
import {curIndex, missionOpen} from '../progress.js';
import {arrow, backBtn, bunny, call, closeOverlay, dots, go, onTap, pori, show, topbar, use} from '../ui.js';

// ---------- 숲 지도 ----------
// 숲 지도: 포리가 선 곳(MAP_START)에서 출발해 숲을 S자로 지나는 길. 아래 → 오른쪽으로 올라 → 가운데 → 왼쪽으로 올라 → 위
export const MAP_START = [165, 445];
export const SPOTS = {1:[255,440], 2:[430,455], 3:[605,437], 4:[780,453], 5:[985,365], 6:[800,280], 7:[625,265], 8:[450,280], 9:[255,195], 10:[480,115], 11:[790,105]};
// 세로 화면: 500×870 안에서 아래 → 위로 S자
const TALL_START = [80, 710];
const TALL = {1:[245,705], 2:[410,695], 3:[410,530], 4:[250,540], 5:[90,530], 6:[90,365], 7:[250,375], 8:[410,365], 9:[410,200], 10:[250,210], 11:[90,200]};
// 점들을 부드럽게 잇는 길 (캣멀-롬 곡선)
export function smoothPath(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
export const LOGO = `<div class="paper round logo" style="height:72px"><div class="bg"></div><div class="in row" style="padding:0 28px">
  <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true"><g filter="url(#crayon)"><path d="M32 54 V28" stroke="#1D4D27" stroke-width="4" stroke-linecap="round"/><path d="M32 36 C18 36 12 24 16 12 C28 12 36 22 32 36 Z" fill="#4FB35A" stroke="#1D4D27" stroke-width="2.5"/><path d="M32 30 C44 30 52 20 50 8 C38 8 30 18 32 30 Z" fill="#7BD068" stroke="#1D4D27" stroke-width="2.5"/></g></svg>
  <span class="jua" style="font-size:44px;line-height:1;color:#1F3E8C">포리</span><span style="display:flex;flex-direction:column;line-height:1.15"><span class="jua" style="font-size:16px;letter-spacing:3px;color:#2A7D3A">FORY</span><span style="font-size:18px;font-weight:700;color:#34507A">포리와 함께 걷는 코딩 숲길</span></span></div></div>`;
go.map = () => {
  closeOverlay();
  const cur = S[curIndex()].mission;
  const road = (cls, w, h, start, at) => {
    const d = smoothPath([start, ...MS.map(m => at[m])]);
    return `<svg class="${cls}" width="${w}" height="${h}" style="position:absolute;left:0;top:0" aria-hidden="true"><g filter="url(#crayon)"><path d="${d}" fill="none" stroke="#B59456" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F8EBC0" stroke-width="24" stroke-linecap="round"/></g></svg>`;
  };
  const spots = MS.map(m => {
    const [cx, cy] = SPOTS[m], [tx, ty] = TALL[m], at = `--x:${cx}px;--y:${cy}px;--tx:${tx}px;--ty:${ty}px`, on = missionOpen(m), isCur = m === cur, size = isCur ? 112 : 96;
    return `<button class="spot ${on ? '' : 'locked'}" ${on ? `${onTap('go.stages', m)}` : 'disabled'} aria-label="미션 ${pad(m)} ${M[m].title}${on ? '' : ' (잠겨 있어요)'}" style="${at};margin:${-size / 2}px;width:${size}px;height:${size}px${on ? '' : ';opacity:1'}">
      ${isCur ? `<div style="position:absolute;left:-10px;top:-10px;width:${size + 20}px;height:${size + 20}px;box-sizing:border-box;border:5px dashed #F2C230;border-radius:50%;filter:url(#crayon)"></div>` : ''}
      <img src="assets/${M[m].img}" alt="" style="object-position:${M[m].pos}"><div class="ring" ${on ? '' : 'style="border-color:#9AAFD2;border-style:dashed"'}></div>
      <div class="n" ${isCur ? 'style="background:#F7D44C"' : ''}>${on ? m : use('lock', 26)}</div></button>
      <div class="tag" style="${at};margin-top:60px;transform:translateX(-50%);${isCur ? 'background:#F7D44C' : ''}">${M[m].name}${dots(m)}</div>`;
  }).join('');
  show(`<div class="scr">${topbar(`<div class="row">${backBtn('마을', 'go.village')}${LOGO}</div>`)}
    <div class="paper" style="flex:1;min-height:0"><div class="bg" style="background:repeating-linear-gradient(35deg,rgba(255,255,255,.22) 0 3px,transparent 3px 11px),#A5D97C"></div>
    <div class="in" style="overflow:hidden;border-radius:30px;display:flex"><div class="mapbox">
      ${road('wide', 1200, 646, MAP_START, SPOTS)}${road('tall', 500, 870, TALL_START, TALL)}
      <div style="position:absolute;left:30px;top:18px"><h1 class="jua" style="margin:0;font-size:38px;color:#1F3E8C">숲 지도</h1><div style="font-size:20px;font-weight:700;color:#1E3A24">${call()}, 포리랑 갈 곳을 골라 봐!</div></div>
      <div class="mpori">${pori(84, 118)}</div>
      <div class="mbunny">${bunny(58, 58)}</div>
      ${spots}
      <button class="btn mgo" style="width:210px;height:56px;font-size:26px" ${onTap('go.stages', cur)}><div class="bg"></div><div class="in">모험 시작!${arrow('#FFFFFF')}</div></button>
    </div></div></div></div>`);
};
