// 포리 게임. 단계·꽃 데이터는 data/stages.json 한 곳에서만 관리한다
import data from '../data/stages.json';

const S = data.stages, M = data.missions;
const N = Object.keys(M).length, MS = Object.keys(M).map(Number);
const pad = m => String(m).padStart(2, '0');
const B = {
  F:   {label:'앞으로', bg:'#2A7D3A', bd:'#1D4D27', fg:'#FFFFFF', d:'M17 28 V8 M8 16 L17 7 L26 16'},
  L:   {label:'왼쪽으로 돌기', bg:'#2F62B8', bd:'#1B3A78', fg:'#FFFFFF', d:'M26 27 V16 H9 M15 9 L8 16 L15 23'},
  R:   {label:'오른쪽으로 돌기', bg:'#F2C230', bd:'#8A6A00', fg:'#1E2B3C', d:'M8 27 V16 H25 M19 9 L26 16 L19 23'},
  REP: {label:'반복', bg:'#7B5EA7', bd:'#4A3270', fg:'#FFFFFF', d:'M27 17 a10 10 0 1 1 -3 -7.1 M27 5 V11 H21'}
};
const DIR = [[0,-1],[1,0],[0,1],[-1,0]]; // N, E, S, W
const $ = id => document.getElementById(id);
// 문장마다 한 덩어리로 나누고, 덩어리 안에서 줄 길이를 고르게 (한 글자만 다음 줄로 떨어지는 것 방지)
const br = t => t.split(/(?<=[.?!]) (?=\S)/).map(x => `<span class="ln">${x}</span>`).join('');
const icon = (c, color, s=30) => `<svg width="${s}" height="${s}" viewBox="0 0 34 34" aria-hidden="true"><path d="${B[c].d}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arrow = (color='#1F3E8C', s=28) => `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><path d="M6 14 H21 M14 7 L21 14 L14 21" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const back = `<svg width="30" height="30" viewBox="0 0 26 26" aria-hidden="true"><path d="M17 5 L8 13 L17 21" fill="none" stroke="#1F3E8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const use = (id, w, h=w, label) => `<svg width="${w}" height="${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#${id}" width="${w}" height="${h}"/></svg>`;

// ---------- 진행 상태 (브라우저에 저장) ----------
let done;
// 2026-12 꽃 11개로 단계 번호가 바뀌어서 예전 기록(pori-done)은 안 읽음
try { done = new Set(JSON.parse(localStorage.getItem('pori-done-v2') || '[]')); } catch (e) { done = new Set(); }
const save = () => { try { localStorage.setItem('pori-done-v2', JSON.stringify([...done])); } catch (e) {} };
const eul = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를';

// ---------- 아이 이름: 포리와 토끼가 아이를 불러 줌 (이 기기에만 저장) ----------
// null = 아직 안 물어봄, '' = 건너뜀
let kid = null;
try { kid = localStorage.getItem('pori-name'); } catch (e) {}
const esc = t => t.replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
const hasBatchim = w => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return k >= 0 && k < 11172 && k % 28 > 0; };
const nm = () => kid ? esc(kid) : '';                                  // 민지
const nmi = () => kid ? esc(kid) + (hasBatchim(kid) ? '이' : '') : '';  // 지민이 / 하나 (말할 때 부르는 꼴)
const call = () => kid ? esc(kid) + (hasBatchim(kid) ? '아' : '야') : '친구야';   // 민지야 / 지민아 / 친구야
let nameNext = null;
function askName(next) {
  nameNext = next;
  overlay(`<div class="paper card" style="width:600px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${br('안녕! 나는 포리의 토끼 친구야. 네 이름은 뭐야?')}</div></div>
    <label for="kidname" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">내 이름</label>
    <input id="kidname" maxlength="8" autocomplete="off" placeholder="이름을 써 줘" value="${kid ? esc(kid) : ''}"
      onkeydown="if (event.key === 'Enter' && !event.isComposing) setName(this.value)"
      style="width:100%;box-sizing:border-box;height:60px;border:3px solid #1F3E8C;border-radius:18px;background:#FFFFFF;font:inherit;font-size:22px;font-weight:700;text-align:center;color:#1E2B3C">
    <div style="display:flex;gap:14px;width:100%;height:76px">
      <button class="pill" style="width:200px" onclick="setName('')"><div class="bg"></div><div class="in">건너뛰기</div></button>
      <button class="btn" style="flex:1;font-size:30px" onclick="setName($('kidname').value)"><div class="bg"></div><div class="in">좋아!${arrow('#FFFFFF')}</div></button>
    </div></div></div>`);
  setTimeout(() => $('kidname') && $('kidname').focus(), 50);
}
function setName(v) {
  kid = v.replace(/\s+/g, ' ').trim().slice(0, 8);
  try { localStorage.setItem('pori-name', kid); } catch (e) {}
  closeOverlay(); (nameNext || go.village)();
}
const start = () => kid === null ? askName(go.village) : go.village();

// ---------- 꽃 가게 물건: 포리(g)·토끼(r) 장식 ----------
// at = 캐릭터 그림(viewBox) 안에서 [가운데 x, 가운데 y, 너비]. svg가 있으면 오린 그림 대신 몸에 맞게 그린 모양을 씀. 같은 slot은 하나만 입음
const ITEMS = [
  {id: 'g-ribbon', who: 'g', slot: 'head', name: '노란 리본', price: 3, v: '달아', at: [55, 26, 28]},
  {id: 'g-hat', who: 'g', slot: 'head', name: '밀짚모자', price: 5, v: '씌워', at: [40, 21, 62]},
  {id: 'g-scarf', who: 'g', slot: 'neck', name: '분홍 목도리', price: 4, v: '둘러', at: [40, 76, 32]},
  {id: 'g-bag', who: 'g', slot: 'hand', name: '꽃 가방', price: 6, v: '들려', at: [66, 86, 22]},
  {id: 'r-ribbon', who: 'r', slot: 'head', name: '분홍 리본', price: 3, v: '달아', at: [20, 21, 18]},
  {id: 'r-crown', who: 'r', slot: 'head', name: '꽃 화관', price: 5, v: '씌워', at: [19, 22, 24]},
  {id: 'r-scarf', who: 'r', slot: 'neck', name: '하늘 목도리', price: 4, v: '둘러', svg: '<g filter="url(#crayon)"><path d="M33 31.5 Q29.5 40 21.5 45.8" fill="none" stroke="#6F9FD0" stroke-width="8.4" stroke-linecap="round"/><path d="M33 31.5 Q29.5 40 21.5 45.8" fill="none" stroke="#B9DAF2" stroke-width="5.6" stroke-linecap="round"/><path d="M30.6 34.4 l1.8 1.2 M28.4 38.6 l1.9 1 M25.6 42 l1.6 1.4" stroke="#8DB8E2" stroke-width="1.1" stroke-linecap="round"/><path d="M23.6 44.2 L20.2 55 L26.2 55.4 L27.4 45.4 Z" fill="#B9DAF2" stroke="#6F9FD0" stroke-width="1.6" stroke-linejoin="round"/><path d="M20.9 55.2 v2.2 M22.7 55.3 v2.2 M24.5 55.4 v2.2 M26.1 55.4 v2" stroke="#6F9FD0" stroke-width="1.1" stroke-linecap="round"/><g fill="#FFFFFF" stroke="#6F9FD0" stroke-width=".5"><circle cx="23.6" cy="49.4" r="1.1"/><circle cx="25.2" cy="50.6" r="1.1"/><circle cx="24.6" cy="52.4" r="1.1"/><circle cx="22.6" cy="52.4" r="1.1"/><circle cx="22" cy="50.6" r="1.1"/></g><circle cx="23.6" cy="51" r=".85" fill="#F2C230"/></g>'},
  {id: 'r-vest', who: 'r', slot: 'body', name: '노란 조끼', price: 6, v: '입혀', svg: '<defs><mask id="rvm"><ellipse cx="33" cy="43" rx="16.4" ry="11.4" fill="#fff"/><circle cx="19" cy="32" r="12.8" fill="#000"/></mask></defs><g filter="url(#crayon)"><g mask="url(#rvm)"><path d="M10 28 H39 Q44.5 43 40.5 58 H10 Z" fill="#F7D97A"/><path d="M39 28 Q44.5 43 40.5 58" fill="none" stroke="#C9961A" stroke-width="2.2"/><path d="M29.5 31 Q27.5 44 30 57" fill="none" stroke="#C9961A" stroke-width="1.5"/><path d="M10 51.5 Q25 55 41 51" fill="none" stroke="#E8BE52" stroke-width="2.4"/></g><circle cx="31.6" cy="38.5" r="1.5" fill="#A8741A"/><circle cx="32" cy="45" r="1.5" fill="#A8741A"/><g fill="#FFFFFF" stroke="#C9961A" stroke-width=".6"><circle cx="36.6" cy="46" r="1.3"/><circle cx="38.6" cy="47.4" r="1.3"/><circle cx="37.8" cy="49.6" r="1.3"/><circle cx="35.4" cy="49.6" r="1.3"/><circle cx="34.6" cy="47.4" r="1.3"/></g><circle cx="36.6" cy="48" r="1" fill="#F2C230"/></g>'}
];
const Z = {body: 0, neck: 1, hand: 2, head: 3};
let shop = {own: [], wear: []};
try { shop = {...shop, ...JSON.parse(localStorage.getItem('pori-shop-v1') || '{}')}; } catch (e) {}
const saveShop = () => { try { localStorage.setItem('pori-shop-v1', JSON.stringify(shop)); } catch (e) {} };
// 씨앗: 처음 깬 단계마다 1개, 산 물건 값만큼 줄어듦
const seeds = () => Math.max(0, done.size - ITEMS.filter(t => shop.own.includes(t.id)).reduce((n, t) => n + t.price, 0));
const seedIcon = (s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 C18 8 19 15 12 21 C5 15 6 8 12 3 Z" fill="#C98A4B" stroke="#7A4A22" stroke-width="2"/><path d="M12 7 Q14.5 12 12 17" stroke="#F3D3A6" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
function dressed(sym, who, w, h, label) {
  const vb = who === 'g' ? [80, 112] : [60, 60];
  const on = ITEMS.filter(t => t.who === who && shop.wear.includes(t.id)).sort((a, b) => Z[a.slot] - Z[b.slot]);
  if (!on.length) return use(sym, w, h, label);
  return `<span role="img" aria-label="${label} (${on.map(t => t.name).join(', ')})" style="position:relative;display:inline-block;flex-shrink:0;width:${w}px;height:${h}px;line-height:0">${use(sym, w, h)}${on.map(t => t.svg ? `<svg viewBox="0 0 ${vb[0]} ${vb[1]}" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible">${t.svg}</svg>` :
    `<img src="assets/shop/${t.id}.png" alt="" style="position:absolute;left:${(t.at[0] - t.at[2] / 2) / vb[0] * 100}%;top:${t.at[1] / vb[1] * 100}%;width:${t.at[2] / vb[0] * 100}%;transform:translateY(-50%)">`).join('')}</span>`;
}
const pori = (w, h) => dressed('girl', 'g', w, h, '포리');
const bunny = (w, h) => dressed('rabbit', 'r', w, h, '토끼 친구');
const idx = id => S.findIndex(s => s.id === id);
const open = i => i === 0 || done.has(S[i - 1].id);
const petals = m => S.filter(s => s.mission === m && done.has(s.id)).length;
const bloomed = () => MS.filter(m => petals(m) === 4).length;
const curIndex = () => { const i = S.findIndex(s => !done.has(s.id)); return i < 0 ? S.length - 1 : i; };
const missionOpen = m => open(S.findIndex(s => s.mission === m));

function petalFlower(m, k, size) {
  const P = [[48,22],[74,48],[48,74],[22,48]], c = M[m];
  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" role="img" aria-label="꽃잎 4장 중 ${k}장"><g filter="url(#crayon)">` +
    P.map(([x,y], i) => i < k ? `<circle cx="${x}" cy="${y}" r="21" fill="${c.petal}" stroke="${c.line}" stroke-width="3"/>`
                              : `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#9AAFD2" stroke-width="3" stroke-dasharray="6 6"/>`).join('') +
    `<circle cx="48" cy="48" r="14" fill="#FFFFFF" stroke="#1F3E8C" stroke-width="3"/><circle cx="48" cy="48" r="8" fill="#F2C230"/></g></svg>`;
}
const dots = m => `<span class="dots" role="img" aria-label="꽃잎 4장 중 ${petals(m)}장">${[0,1,2,3].map(i => `<i style="background:${M[m].petal}" class="${i < petals(m) ? '' : 'off'}"></i>`).join('')}</span>`;

function topbar(left) {
  return `<div class="top">${left}
  <button class="paper round" style="height:72px" onclick="go.collection()"><div class="bg"></div><div class="in row" style="gap:10px;padding:0 24px">
    ${use('forget', 34)}<span style="font-size:21px;font-weight:700">포리의 꽃 도감</span>
    <span style="background:#F7D44C;border:2.5px solid #1F3E8C;border-radius:999px;padding:1px 12px;font-size:18px;font-weight:700">${bloomed()} / ${N}</span></div></button></div>`;
}
const backBtn = (onclick, label) => `<button class="paper round" style="height:72px" onclick="${onclick}" aria-label="${label}"><div class="bg"></div><div class="in row" style="gap:8px;padding:0 26px 0 18px;font-size:21px;font-weight:700">${back}${label}</div></button>`;
const show = html => { const t = $('tut'); if (t) t.remove(); $('screen').innerHTML = html; };
const overlay = html => { closeOverlay(); $('frame').insertAdjacentHTML('beforeend', `<div class="dim" id="dim">${html}</div>`); };
const closeOverlay = () => { const d = $('dim'); if (d) d.remove(); };

const go = {};

// ---------- 숲 지도 ----------
// 숲 지도: 포리가 선 곳(MAP_START)에서 출발해 숲을 S자로 지나는 길. 아래 → 오른쪽으로 올라 → 가운데 → 왼쪽으로 올라 → 위
const MAP_START = [165, 445];
const SPOTS = {1:[255,440], 2:[430,455], 3:[605,437], 4:[780,453], 5:[985,365], 6:[800,280], 7:[625,265], 8:[450,280], 9:[255,195], 10:[480,115], 11:[790,105]};
// 점들을 부드럽게 잇는 길 (캣멀-롬 곡선)
function smoothPath(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const LOGO = `<div class="paper round" style="height:72px"><div class="bg"></div><div class="in row" style="padding:0 28px">
  <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true"><g filter="url(#crayon)"><path d="M32 54 V28" stroke="#1D4D27" stroke-width="4" stroke-linecap="round"/><path d="M32 36 C18 36 12 24 16 12 C28 12 36 22 32 36 Z" fill="#4FB35A" stroke="#1D4D27" stroke-width="2.5"/><path d="M32 30 C44 30 52 20 50 8 C38 8 30 18 32 30 Z" fill="#7BD068" stroke="#1D4D27" stroke-width="2.5"/></g></svg>
  <span class="jua" style="font-size:44px;line-height:1;color:#1F3E8C">포리</span><span style="display:flex;flex-direction:column;line-height:1.15"><span class="jua" style="font-size:16px;letter-spacing:3px;color:#2A7D3A">FORY</span><span style="font-size:18px;font-weight:700;color:#34507A">포리와 함께 걷는 코딩 숲길</span></span></div></div>`;
go.map = () => {
  closeOverlay();
  const cur = S[curIndex()].mission;
  const d = smoothPath([MAP_START, ...MS.map(m => SPOTS[m])]);
  const spots = MS.map(m => {
    const [cx, cy] = SPOTS[m], on = missionOpen(m), isCur = m === cur, size = isCur ? 112 : 96;
    return `<button class="spot ${on ? '' : 'locked'}" ${on ? `onclick="go.stages(${m})"` : 'disabled'} aria-label="미션 ${pad(m)} ${M[m].title}${on ? '' : ' (잠겨 있어요)'}" style="left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px${on ? '' : ';opacity:1'}">
      ${isCur ? `<div style="position:absolute;left:-10px;top:-10px;width:${size + 20}px;height:${size + 20}px;box-sizing:border-box;border:5px dashed #F2C230;border-radius:50%;filter:url(#crayon)"></div>` : ''}
      <img src="assets/${M[m].img}" alt="" style="object-position:${M[m].pos}"><div class="ring" ${on ? '' : 'style="border-color:#9AAFD2;border-style:dashed"'}></div>
      <div class="n" ${isCur ? 'style="background:#F7D44C"' : ''}>${on ? m : use('lock', 26)}</div></button>
      <div class="tag" style="left:${cx}px;top:${cy + 60}px;transform:translateX(-50%);${isCur ? 'background:#F7D44C' : ''}">${M[m].name}${dots(m)}</div>`;
  }).join('');
  show(`<div class="scr">${topbar(`<div class="row">${backBtn('go.village()', '마을')}${LOGO}</div>`)}
    <div class="paper" style="flex:1;min-height:0"><div class="bg" style="background:repeating-linear-gradient(35deg,rgba(255,255,255,.22) 0 3px,transparent 3px 11px),#A5D97C"></div>
    <div class="in" style="overflow:hidden;border-radius:30px">
      <svg width="1200" height="646" style="position:absolute;left:0;top:0" aria-hidden="true"><g filter="url(#crayon)"><path d="${d}" fill="none" stroke="#B59456" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F8EBC0" stroke-width="24" stroke-linecap="round"/></g></svg>
      <div style="position:absolute;left:30px;top:18px"><h1 class="jua" style="margin:0;font-size:38px;color:#1F3E8C">숲 지도</h1><div style="font-size:20px;font-weight:700;color:#1E3A24">${call()}, 포리랑 갈 곳을 골라 봐!</div></div>
      <div style="position:absolute;left:92px;top:358px">${pori(84, 118)}</div>
      <div style="position:absolute;left:32px;top:420px;transform:scaleX(-1)">${bunny(58, 58)}</div>
      ${spots}
      <button class="btn" style="position:absolute;left:960px;top:556px;width:210px;height:56px;font-size:26px" onclick="go.stages(${cur})"><div class="bg"></div><div class="in">모험 시작!${arrow('#FFFFFF')}</div></button>
    </div></div></div>`);
};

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
    <button class="btn" style="position:absolute;left:490px;top:500px;width:300px;height:86px;font-size:38px" onclick="start()"><div class="bg"></div><div class="in">${use('daisy', 44)}모험 시작!${arrow('#FFFFFF', 30)}</div></button>
  </div>`);
};

// ---------- 포리의 마을 ----------
// 그림(1672×941)을 1280×800 에 꽉 채울 때의 자리. [left, top, width, height, 이름, 할 일]
const PLACES = [
  [184, 94, 255, 225, '포리의 집', 'go.house()'],
  [711, 196, 157, 127, '꽃 도감 게시판', 'go.collection()'],
  [984, 225, 229, 200, '꽃 가게', 'go.shop()'],
  [580, 344, 153, 102, '반짝 분수', `go.say('분수 물이 반짝반짝! 오늘도 포리랑 힘내자!')`],
  [984, 468, 246, 136, '숲으로 가는 다리', 'go.map()']
];
go.village = () => {
  closeOverlay();
  const spots = PLACES.map(([l, tp, w, h, name, act], k) => `<button class="place" onclick="${act}" aria-label="${name}" style="left:${l}px;top:${tp}px;width:${w}px;height:${h}px">
      <span class="plabel ${k === 4 ? 'go' : ''}">${name}${k === 4 ? arrow('#FFFFFF', 22) : ''}</span></button>`).join('');
  show(`<div style="position:relative;height:100%;overflow:hidden">
    <img src="assets/village.jpg" alt="포리의 마을: 집, 분수, 게시판, 꽃 가게, 숲으로 가는 다리" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
    <div style="position:absolute;left:40px;right:40px;top:24px">${topbar(backBtn('go.home()', '처음 화면'))}</div>
    ${spots}
    <div class="paper" style="position:absolute;left:40px;top:640px;width:420px"><div class="bg" style="border-radius:24px"></div><div class="in row" style="gap:12px;padding:12px 16px">${bunny(56, 56)}
      <div style="font-size:20px;font-weight:700;line-height:1.35">${br(`${call()}, 여기는 포리의 마을이야. 다리를 건너면 꽃이 피는 숲이야!`)}</div></div></div>
  </div>`);
};
// ---------- 꽃 가게 ----------
go.shop = say => {
  closeOverlay();
  const n = seeds();
  const card = t => {
    const own = shop.own.includes(t.id), wear = shop.wear.includes(t.id), can = n >= t.price;
    const b = own ? `<button class="${wear ? 'pill' : 'btn'}" onclick="shopTap('${t.id}')"><div class="bg"></div><div class="in">${wear ? '벗기' : '입히기'}</div></button>`
      : `<button class="pill" ${can ? '' : 'disabled'} onclick="shopTap('${t.id}')" aria-label="${t.name}, 씨앗 ${t.price}개로 사기"><div class="bg"></div><div class="in">${seedIcon(20)}${t.price}개로 사기</div></button>`;
    return `<div class="item ${wear ? 'on' : ''}"><div class="pic"><img src="assets/shop/${t.id}.png" alt=""></div><div class="nm">${t.name}</div>${b}</div>`;
  };
  const group = (who, title) => `<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0"><div><span class="shopchip">${title}</span></div>
    <div style="display:flex;gap:4px">${ITEMS.filter(t => t.who === who).map(card).join('')}</div></div>`;
  const text = say || (n ? `${call()}, 마음에 드는 걸 골라 봐!` + ' 씨앗은 단계를 처음 깰 때마다 하나씩 생겨.' : '씨앗은 단계를 처음 깰 때마다 하나씩 생겨. 숲에 가서 모아 오자!');
  show(`<div class="scr">
    <div class="top">${backBtn('go.village()', '마을')}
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
function shopTap(id) {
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
go.say = text => overlay(`<div class="paper card" style="width:560px"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${br(text)}</div></div>
    <button class="btn" style="width:100%;height:72px;font-size:28px" onclick="closeOverlay()"><div class="bg"></div><div class="in">알았어!</div></button></div></div>`);
go.house = () => {
  const b = bloomed(), cur = S[curIndex()].mission;
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:40px;color:#1F3E8C">포리의 집</div>
    <div class="row" style="gap:20px">${pori(90, 126)}<div class="say" style="text-align:left">${kid ? `<span class="ln">${call()}, 어서 와!</span>` : ''}${b ? `꽃을 ${b}송이 피웠어!<br>` : ''}${br(b === N ? '숲의 꽃을 모두 피웠어. 정말 대단해!' : `다음은 ${M[cur].name} 꽃밭이야.`)}</div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">${MS.map(m => petals(m) === 4 ? use(M[m].flower, 44, 44, M[m].name) : `<span style="width:44px;height:44px;box-sizing:border-box;border:3px dashed #9AAFD2;border-radius:50%"></span>`).join('')}</div>
    <button class="ghost" style="height:46px;padding:0 20px;font-size:17px" onclick="askName(go.house)">${kid ? `내 이름 바꾸기 (지금: ${nm()})` : '내 이름 알려 주기'}</button>
    <div style="display:flex;gap:14px;width:100%;height:76px">
      <button class="pill" style="width:200px" onclick="closeOverlay()"><div class="bg"></div><div class="in">닫기</div></button>
      <button class="btn" style="flex:1;font-size:28px" onclick="go.stages(${cur})"><div class="bg"></div><div class="in">이어서 모험하기${arrow('#FFFFFF')}</div></button>
    </div></div></div>`);
};

// ---------- 단계 고르기 ----------
go.stages = m => {
  closeOverlay();
  const c = M[m], k = petals(m), list = S.filter(s => s.mission === m);
  const cards = list.map(s => {
    const i = idx(s.id), d = done.has(s.id), o = open(i);
    const state = d ? '' : o ? 'cur' : 'lock';
    const no = d ? 'background:#E3F3DF;border:4px solid #2A7D3A;color:#1D4D27' : o ? 'background:#F7D44C;border:4px solid #1F3E8C' : 'background:#EDEADD;border:4px dashed #9AAFD2;color:#6C80A8';
    const right = d ? `${use('tick', 30, 30, '꽃잎을 얻었어요')}<button class="ghost" onclick="go.play(${i})">다시 하기</button>`
      : o ? `<button class="btn" style="width:192px;height:60px;font-size:24px" onclick="go.play(${i})"><div class="bg"></div><div class="in">지금 도전!${arrow('#FFFFFF', 24)}</div></button>`
      : `${use('lock', 30, 30, '아직 잠겨 있어요')}<div class="ghost" style="border-style:dashed;border-color:#9AAFD2;color:#4A5C7A;cursor:default;background:none">${S[i - 1].id} 다음에 열려</div>`;
    return `<div class="stage ${state}"><div class="bg"></div><div class="in"><div class="no" style="${no}">${s.id}</div>
      <div style="display:flex;flex-direction:column;gap:2px;min-width:0"><div class="jua" style="font-size:26px;color:${o ? '#1F3E8C' : '#6C80A8'}">${s.name}</div>
      <div style="font-size:19px;font-weight:500;word-break:keep-all;${o ? '' : 'color:#4A5C7A'}">${s.intro}${s.blockLimit ? ` · 블록 ${s.blockLimit}개까지` : ''}</div></div>
      <div class="row" style="margin-left:auto;gap:12px;flex-shrink:0">${right}</div></div></div>`;
  }).join('');
  show(`<div class="scr">${topbar(backBtn('go.map()', '숲 지도'))}
    <div style="display:flex;gap:28px;flex:1;min-height:0">
      <div class="paper" style="width:380px;flex-shrink:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;gap:14px;padding:18px">
        <div style="flex:1;min-height:180px;display:flex"><img src="assets/${c.img}" alt="${c.name} 꽃밭" style="width:100%;height:100%;object-fit:cover;object-position:${c.pos};border-radius:20px"></div>
        <div><div style="font-size:18px;font-weight:700;color:#34507A">미션 ${pad(m)} · ${c.season}</div><div class="jua" style="font-size:30px;line-height:1.1;color:${c.color}">${c.title}</div></div>
        <div class="row" style="gap:16px;background:#EAF2FF;border-radius:22px;padding:12px 16px">${petalFlower(m, k, 76)}
          <div><div style="font-size:18px;font-weight:700;color:#34507A">꽃잎 ${k} / 4</div><div style="font-size:20px;font-weight:700;line-height:1.35;word-break:keep-all">${k === 4 ? `${c.name} 꽃이 활짝 폈어!` : k === 0 ? `네 단계를 모두 끝내면<br>${c.name} 꽃이 활짝 펴!` : `${4 - k}단계만 더 하면<br>${c.name} 꽃이 활짝 펴!`}</div></div></div>
        <div class="row" style="gap:12px;background:#FBE9A6;border-radius:22px;padding:12px 14px">${bunny(56, 56)}<div style="font-size:19px;font-weight:700;line-height:1.35;word-break:keep-all">${br(c.say)}</div></div>
      </div></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:14px;min-width:0">
        <div class="row" style="align-items:baseline;gap:12px"><div class="jua" style="font-size:34px;color:#1F3E8C">단계 고르기</div><div style="font-size:19px;font-weight:700;color:#34507A">단계를 처음 끝낼 때마다 꽃잎 한 장과 씨앗 하나를 받아!</div></div>
        ${cards}
      </div></div></div>`);
};

// ---------- 코딩 놀이터 (단계 수행) ----------
let st, si, prog, running = false, pos;
const count = () => prog.reduce((n, b) => n + 1 + (b.body ? b.body.length : 0), 0);
const openRep = () => { const l = prog[prog.length - 1]; return l && l.c === 'REP' && l.open ? l : null; };

go.play = i => {
  closeOverlay();
  si = i; st = S[i]; prog = []; running = false; hintLv = 0; sel = null;
  tut = TUT[st.id] && !done.has(st.id) && !tutOff ? {steps: TUT[st.id], k: 0} : null;
  const c = M[st.mission];
  show(`<div class="scr">${topbar(`<div class="row">${backBtn(`go.stages(${st.mission})`, '단계 고르기')}
      <div class="paper round" style="height:72px"><div class="bg"></div><div class="in row" style="gap:12px;padding:0 28px"><span style="font-size:20px;font-weight:700;color:#34507A">미션 ${pad(st.mission)} · ${st.id}</span><span class="jua" style="font-size:32px;color:#1F3E8C">${st.name}</span></div></div></div>`)}
    <div style="display:flex;gap:28px;flex:1;min-height:0">
      <div class="paper" style="width:516px;flex-shrink:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
        <div class="row" style="width:458px;gap:10px;align-items:stretch">
          <div class="paper" style="flex:1;min-height:52px"><div class="bg" id="bannerbg" style="border-radius:22px;background:${st.newBlock ? '#EFE9FA' : '#FBE9A6'};border-width:3px;box-shadow:none"></div><div class="in row" id="banner" style="padding:6px 16px;font-size:19px;font-weight:700;line-height:1.35;word-break:keep-all">${st.newBlock ? `${st.newBlock} 블록이 새로 나왔어!` : c.goal}</div></div>
          <button class="pill" id="hintbtn" style="width:112px;flex-shrink:0" onclick="hint()"><div class="bg" style="border-radius:22px"></div><div class="in" style="font-size:19px">${use('rabbit', 30, 30)}힌트</div></button>
        </div>
        ${board()}
      </div></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:16px;min-width:0" id="side"></div>
    </div></div>`);
  resetGirl();
  side();
};

function board() {
  const N = st.grid, cs = 450 / N, c = M[st.mission];
  const cell = (x, y, inner, extra = '') => `<div style="position:absolute;left:${x * cs}px;top:${y * cs}px;width:${cs}px;height:${cs}px;${extra}">${inner}</div>`;
  let h = '';
  // 잔디 바탕과 체크무늬 칸을 크레용으로 칠한 것처럼(틈새로 종이가 비침)
  h += `<div style="position:absolute;inset:0;background:${c.board[0]};filter:url(#crayon)"></div><div style="position:absolute;inset:0;filter:url(#crayon)">`;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) h += cell(x, y, '', `background:${c.board[1]}`);
  h += '</div>';
  h += st.trees.map(([x, y]) => cell(x, y, use('tree', cs * .8, cs * .8, '나무'), 'display:flex;align-items:center;justify-content:center')).join('');
  const [gx, gy] = st.goal;
  h += cell(gx, gy, `<div style="position:absolute;inset:4px;border:5px solid #F2C230;border-radius:18px;filter:url(#crayon)"></div>
    <div id="goalf" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${use(c.flower, cs * .72, cs * .72, `${c.name} (도착할 곳)`)}</div>
    <div style="position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);background:#F2C230;border:3px solid #1F3E8C;border-radius:999px;padding:0 9px;font-size:14px;font-weight:700;white-space:nowrap">도착</div>`);
  h += `<div id="me" style="width:${cs}px;height:${cs}px">${pori(cs * .7, cs * .98)}<div class="dir" id="dir">${arrow('#1F3E8C', 18).replace('M6 14 H21 M14 7 L21 14 L14 21', 'M14 22 V6 M7 13 L14 6 L21 13')}</div></div>`;
  return `<div class="board" style="background:#FFFDF4">${h}<div class="boardline"></div></div>`;
}
function placeGirl() {
  const cs = 450 / st.grid, g = $('me');
  g.style.left = pos.x * cs + 'px'; g.style.top = pos.y * cs + 'px';
  Object.assign(g.firstElementChild.style, {position: 'absolute', left: cs * .15 + 'px', top: cs * .01 + 'px'});
  $('dir').style.transform = `rotate(${pos.turn * 90}deg)`;
}
function resetGirl() { pos = {x: st.start[0], y: st.start[1], dir: st.dir, turn: st.dir}; placeGirl(); }

// ---------- 튜토리얼: 처음 하는 단계에서 다음에 누를 곳을 반짝이며 알려 줌 ----------
const TUT = {
  '1-1': [
    {at: '.blk[data-c="F"]', say: '포리를 걷게 하려면 초록색 앞으로 블록을 눌러 봐!', done: () => count() >= 1},
    {at: '.blk[data-c="F"]', say: '꽃까지 세 칸이야. 두 번 더 눌러 봐!', done: () => count() >= 3},
    {at: '#runbtn', say: '이제 걷기 시작!을 눌러 봐!', done: () => running}
  ],
  '5-2': [
    {at: '.blk[data-c="REP"]', say: '새로 나온 반복 블록을 눌러 봐!', done: () => prog.some(b => b.c === 'REP')},
    {at: '.blk[data-c="F"]', say: '앞으로를 눌러서 반복 안에 넣어 봐!', done: () => prog.some(b => b.c === 'REP' && b.body.length)},
    {at: '.step[aria-label="반복 횟수 늘리기"]', say: '+ 버튼을 눌러서 4번으로 만들어 봐!', done: () => prog.some(b => b.c === 'REP' && b.n >= 4)},
    {at: '#runbtn', say: '이제 걷기 시작!을 눌러 봐!', done: () => running}
  ]
};
let tut = null, tutOff = false;
function skipTut() { tutOff = true; tut = null; tutTick(); }
function tutTick() {
  const old = $('tut'); if (old) old.remove();
  if (!tut) return;
  while (tut.k < tut.steps.length && tut.steps[tut.k].done()) tut.k++;
  if (tut.k >= tut.steps.length) { tut = null; return; }
  if (running) return;
  const t = tut.steps[tut.k], el = document.querySelector(t.at);
  if (!el) return;
  const f = $('frame').getBoundingClientRect(), k = f.width / 1280, r = el.getBoundingClientRect();
  const x = (r.left - f.left) / k, y = (r.top - f.top) / k, w = r.width / k, h = r.height / k;
  const above = y > 200, cx = x + w / 2;
  $('frame').insertAdjacentHTML('beforeend', `<div id="tut">
    <div class="ring" style="left:${x - 10}px;top:${y - 10}px;width:${w + 20}px;height:${h + 20}px"></div>
    <div class="tri" style="left:${cx - 16}px;top:${above ? y - 34 : y + h + 16}px;${above ? 'border-top:20px solid #6B4C9A' : 'border-bottom:20px solid #6B4C9A'}"></div>
    <div class="tip" id="tiptext" style="top:${above ? y - 104 : y + h + 38}px;left:0">${use('rabbit', 44, 44)}${t.say}<button onclick="skipTut()">건너뛰기</button></div>
  </div>`);
  const tip = $('tiptext'), tw = tip.offsetWidth;
  tip.style.left = Math.max(16, Math.min(1264 - tw, cx - tw / 2)) + 'px';
}

// ---------- 토끼 힌트 ----------
let hintLv = 0;
// 꽃까지 가는 가장 짧은 명령 줄 (이 단계에서 쓸 수 있는 돌기만 씀)
function solve() {
  const k = (x, y, d) => x + ',' + y + ',' + d, q = [[st.start[0], st.start[1], st.dir, []]], seen = new Set([k(st.start[0], st.start[1], st.dir)]);
  while (q.length) {
    const [x, y, d, p] = q.shift();
    for (const c of ['F', 'L', 'R'].filter(c => st.blocks.includes(c))) {
      const n = step({x, y, dir: d, turn: 0}, c);
      if (n.r === 'out' || n.r === 'tree') continue;
      if (n.r === 'goal') return [...p, c];
      if (!seen.has(k(n.x, n.y, n.dir))) { seen.add(k(n.x, n.y, n.dir)); q.push([n.x, n.y, n.dir, [...p, c]]); }
    }
  }
  return [];
}
function hint() {
  if (running) return;
  hintLv = Math.min(3, hintLv + 1);
  const path = solve();
  let text;
  if (hintLv === 1) text = st.hint;
  else if (hintLv === 2) {
    let n = 0; while (path[n] === 'F') n++;
    text = n ? `처음에는 포리를 앞으로 ${n}칸 보내 봐!` : `처음에는 ${B[path[0]].label}부터 넣어 봐!`;
    if (st.blocks.includes('REP')) text += ' 같은 게 또 나오면 반복으로 묶어 봐!';
  } else { text = '포리가 갈 발자국을 그려 놨어. 이대로 블록을 쌓아 봐!'; showTrail(path); }
  $('banner').innerHTML = `<div><span style="color:#6B4C9A">토끼 힌트 ${hintLv}</span><br>${br(text)}</div>`;
  $('bannerbg').style.background = '#EFE9FA';
  $('banner').animate([{transform: 'scale(.94)'}, {transform: 'scale(1.03)'}, {transform: 'none'}], {duration: 400});
  if (hintLv === 3) $('hintbtn').disabled = true;
}
function showTrail(path) {
  hideTrail();
  const cs = 450 / st.grid; let p = {x: st.start[0], y: st.start[1], dir: st.dir, turn: 0}, h = '', n = 0;
  for (const c of path) {
    p = step(p, c);
    if (c === 'F') h += `<div style="position:absolute;left:${p.x * cs + cs * .3}px;top:${p.y * cs + cs * .3}px;width:${cs * .4}px;height:${cs * .4}px;border-radius:50%;background:rgba(255,253,244,.85);border:3px dashed #6B4C9A;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:${Math.round(cs * .18)}px;font-weight:700;color:#4A3270;animation:pop .4s ${n++ * .12}s both">${n}</div>`;
  }
  $('me').insertAdjacentHTML('beforebegin', `<div id="trail" style="position:absolute;inset:0;pointer-events:none">${h}</div>`);
}
function hideTrail() { const t = $('trail'); if (t) t.remove(); }

function chip(c, n, id, i, j) {
  const on = sel && sel.i === i && sel.j === j;
  return `<button class="chip ${on ? 'sel' : ''}" id="${id}" onclick="pick(${i}${j === undefined ? '' : ',' + j})" ${running ? 'disabled style="opacity:1;cursor:default"' : ''} aria-pressed="${on}"><div class="bg"></div><div class="in"><span class="num">${n}</span>${icon(c, '#1F3E8C', 24)}${B[c].label}</div></button>`;
}
function progHTML() {
  if (!prog.length) return `<div style="grid-column:1/-1;display:flex;align-items:center;justify-content:center;height:100px;border:3px dashed #7C93C4;border-radius:16px;font-size:20px;font-weight:700;color:#34507A">위에 있는 블록을 눌러서 여기에 쌓아 봐!</div>`;
  let n = 0;
  return prog.map((b, i) => {
    n++;
    if (b.c !== 'REP') return chip(b.c, n, 'b' + i, i);
    const num = n;
    const inner = b.body.map((x, j) => { n++; return chip(x.c, n, `b${i}-${j}`, i, j); }).join('');
    const on = sel && sel.i === i && sel.j === undefined;
    return `<div class="loop ${on ? 'sel' : ''}" id="b${i}"><div class="bg"></div><div class="in">
      <div class="row" style="gap:10px"><button class="rephead" onclick="pick(${i})" ${running ? 'disabled style="opacity:1;cursor:default"' : ''} aria-pressed="${on}"><span class="num" style="border-color:#6B4C9A">${num}</span>${icon('REP', '#4A3270', 24)}<span style="font-size:21px;font-weight:700;color:#4A3270">반복</span></button>
        <span class="rdots" id="b${i}-dots" role="img" aria-label="${b.n}번 되풀이">${'<i></i>'.repeat(b.n)}</span><span class="rit" id="b${i}-it" aria-live="polite"></span>
        <div class="row" style="margin-left:auto;gap:8px"><button class="step" onclick="rep(${i},-1)" aria-label="반복 횟수 줄이기" ${running ? 'disabled' : ''}>−</button>
        <span class="jua" style="font-size:28px;color:#4A3270;min-width:54px;text-align:center">${b.n}번</span>
        <button class="step" onclick="rep(${i},1)" aria-label="반복 횟수 늘리기" ${running ? 'disabled' : ''}>+</button></div></div>
      <div style="display:flex;gap:10px;padding-left:6px"><div style="width:8px;border-radius:999px;background:#7B5EA7;flex-shrink:0"></div>
        <div style="flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${inner || `<div style="grid-column:1/-1;height:44px;display:flex;align-items:center;justify-content:center;border:3px dashed #7B5EA7;border-radius:14px;font-size:18px;font-weight:700;color:#4A3270">반복할 블록을 눌러서 넣어 봐</div>`}</div></div>
      ${b.open && !running ? `<button class="pill" style="height:46px;align-self:flex-end;padding:0 18px" onclick="closeRep()"><div class="bg" style="border-color:#6B4C9A"></div><div class="in" style="font-size:19px;color:#4A3270">다 넣었어!</div></button>` : ''}
    </div></div>`;
  }).join('');
}
function side() {
  const lim = st.blockLimit, full = lim && count() >= lim, r = openRep();
  const blocks = st.blocks.map(c => {
    const dis = running || full || (c === 'REP' && (r || (sel && (sel.j !== undefined || prog[sel.i].c === 'REP'))));
    return `<button class="blk" data-c="${c}" style="color:${B[c].fg}" onclick="add('${c}')" ${dis ? 'disabled' : ''}><div class="bg" style="background:${B[c].bg};border-color:${B[c].bd}"></div><div class="in">${icon(c, B[c].fg, 34)}${B[c].label}</div>
      ${c === 'REP' && st.newBlock === '반복' ? `<div style="position:absolute;right:-4px;top:-8px;background:#F7D44C;border:3px solid #1F3E8C;border-radius:999px;padding:1px 10px;font-size:15px;color:#1E2B3C">새 블록</div>` : ''}</button>`;
  }).join('');
  const msg = running ? '포리가 걸어가는 중!' : sel ? (sel.j === undefined && prog[sel.i].c === 'REP' ? '새 블록을 누르면 이 반복 안에 들어가' : '새 블록을 누르면 고른 블록 바로 뒤에 들어가') : r ? '이제 누르는 블록은 반복 안에 쏙!' : lim ? `블록 ${count()} / ${lim}개${full ? ' · 꽉 찼어!' : ''}` : prog.length > 1 ? '쌓은 블록을 누르면 고칠 수 있어' : '포리는 위에서부터 차례차례 걸어가';
  $('side').innerHTML = `
    <div class="paper" style="height:178px;flex-shrink:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;gap:8px;padding:14px 20px">
      <div class="row" style="align-items:baseline;gap:12px"><div class="jua" style="font-size:26px;color:#1F3E8C">명령 블록</div>${lim ? `<div style="font-size:18px;font-weight:700;color:#8E2F1C">블록은 ${lim}개까지만 쓸 수 있어!</div>` : ''}</div>
      <div style="display:flex;gap:10px">${blocks}</div></div></div>
    <div class="paper" style="flex:1;min-height:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;gap:8px;padding:14px 20px;min-height:0">
      <div class="row" style="align-items:baseline;justify-content:space-between"><div class="jua" style="font-size:26px;color:#1F3E8C">포리에게 줄 명령</div><div style="font-size:18px;font-weight:700;color:${full ? '#8E2F1C' : '#34507A'}">${msg}</div></div>
      ${sel && !running ? editBar() : ''}
      <div id="prog" style="flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;align-content:start;padding:2px 2px 6px">${progHTML()}</div>
    </div></div>
    <div style="display:flex;gap:12px;height:80px;flex-shrink:0">
      <button class="pill" style="width:152px" onclick="undo()" ${running || !prog.length ? 'disabled' : ''}><div class="bg"></div><div class="in"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M9 4 L4 9 L9 14 M5 9 H16 a6 6 0 0 1 0 12 H12" fill="none" stroke="#1F3E8C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>되돌리기</div></button>
      <button class="pill" style="width:152px" onclick="clearProg()" ${running || !prog.length ? 'disabled' : ''}><div class="bg"></div><div class="in"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M21 13 a8 8 0 1 1 -3 -6.2 M21 4 V9 H16" fill="none" stroke="#1F3E8C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>다시 하기</div></button>
      <button class="btn" id="runbtn" style="flex:1;font-size:32px" onclick="run()" ${running || !prog.length ? 'disabled' : ''}><div class="bg"></div><div class="in"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M9 5 L24 15 L9 25 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/></svg>걷기 시작!</div></button>
    </div>`;
  const p = $('prog');
  if (sel) { const e = $(selId()); if (e) e.scrollIntoView({block: 'nearest'}); } else p.scrollTop = p.scrollHeight;
  tutTick();
}

// ---------- 쌓은 블록 고치기: 눌러서 고르고, 먼저/나중에 옮기거나 빼기 ----------
let sel = null; // {i} 맨 바깥 블록, {i, j} 반복 안 블록
const selList = () => sel.j === undefined ? prog : prog[sel.i].body;
const selIdx = () => sel.j === undefined ? sel.i : sel.j;
const selId = () => sel.j === undefined ? 'b' + sel.i : `b${sel.i}-${sel.j}`;
const setIdx = k => { if (sel.j === undefined) sel.i = k; else sel.j = k; };
const closeAll = () => prog.forEach(b => { b.open = false; });
function pick(i, j) {
  if (running) return;
  sel = sel && sel.i === i && sel.j === j ? null : {i, j};
  side();
}
function editBar() {
  const k = selIdx(), n = selList().length;
  const arrowL = '<svg width="20" height="20" viewBox="0 0 26 26" aria-hidden="true"><path d="M16 5 L8 13 L16 21" fill="none" stroke="#1F3E8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrowR = '<svg width="20" height="20" viewBox="0 0 26 26" aria-hidden="true"><path d="M10 5 L18 13 L10 21" fill="none" stroke="#1F3E8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return `<div class="edit">
    <button class="pill" onclick="move(-1)" ${k === 0 ? 'disabled' : ''}><div class="bg"></div><div class="in">${arrowL}먼저 하기</div></button>
    <button class="pill" onclick="move(1)" ${k === n - 1 ? 'disabled' : ''}><div class="bg"></div><div class="in">나중에 하기${arrowR}</div></button>
    <button class="pill" onclick="del()"><div class="bg" style="background:#FAD9CF;border-color:#A8321E"></div><div class="in" style="color:#8E2F1C">빼기</div></button>
    <button class="pill" style="margin-left:auto" onclick="pick(${sel.i}, ${sel.j})"><div class="bg"></div><div class="in">다 고쳤어</div></button>
  </div>`;
}
function move(d) {
  const L = selList(), k = selIdx(), t = k + d;
  if (t < 0 || t >= L.length) return;
  [L[k], L[t]] = [L[t], L[k]];
  setIdx(t); closeAll(); side();
  $(selId()).classList.add('new');
}
function del() {
  const L = selList(), k = selIdx();
  L.splice(k, 1);
  sel = null; closeAll(); side();
}
function add(c) {
  if (running || (st.blockLimit && count() >= st.blockLimit)) return;
  const r = openRep();
  let id;
  if (sel) {
    const target = sel.j === undefined ? prog[sel.i] : null;
    if (target && target.c === 'REP') { if (c === 'REP') return; target.body.push({c}); id = `b${sel.i}-${target.body.length - 1}`; }
    else {
      if (c === 'REP' && sel.j !== undefined) return; // 반복 안에 반복은 안 넣음
      const L = selList(), k = selIdx() + 1;
      L.splice(k, 0, c === 'REP' ? {c, n: 2, body: [], open: false} : {c});
      setIdx(k); id = selId();
    }
  }
  else if (r) { if (c === 'REP') return; r.body.push({c}); id = `b${prog.length - 1}-${r.body.length - 1}`; }
  else { prog.push(c === 'REP' ? {c, n: 2, body: [], open: true} : {c}); id = 'b' + (prog.length - 1); }
  const before = plannedDir(id);
  side();
  $(id).classList.add('new');
  const btn = document.querySelector(`.blk[data-c="${c}"]`); if (btn) { btn.classList.remove('press'); void btn.offsetWidth; btn.classList.add('press'); }
  preview(c, before);
}
// 지금까지 쌓은 명령대로라면 마지막에 보고 있을 방향
// (ref 를 주면 그 블록 바로 전까지)
function plannedDir(ref) {
  let d = st.dir;
  for (const x of expand()) { if (x.ref === ref) break; d = x.c === 'L' ? (d + 3) % 4 : x.c === 'R' ? (d + 1) % 4 : d; }
  return d;
}
function preview(c, d) {
  const me = $('me'), cs = 450 / st.grid;
  if (c === 'F') {
    const [dx, dy] = DIR[d];
    me.animate([{translate: '0 0'}, {translate: `${dx * cs * .28}px ${dy * cs * .28}px`, offset: .45}, {translate: '0 0'}], {duration: 520, easing: 'ease-out'});
    replay(me, 'hop');
  } else if (c === 'L' || c === 'R') {
    const turn = pos.turn + ((d + (c === 'L' ? 3 : 1) - pos.dir + 4) % 4 === 3 ? -1 : (d + (c === 'L' ? 3 : 1) - pos.dir + 4) % 4);
    const badge = $('dir');
    badge.style.transform = `rotate(${turn * 90}deg) scale(1.3)`;
    replay(me, 'turn');
    clearTimeout(preview.t); preview.t = setTimeout(() => { badge.style.transform = `rotate(${pos.turn * 90}deg)`; }, 800);
  }
}
const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
function rep(i, d) { const b = prog[i]; b.n = Math.min(9, Math.max(2, b.n + d)); side(); }
function closeRep() { const r = openRep(); if (r) r.open = false; side(); }
function undo() {
  const l = prog[prog.length - 1];
  if (!l) return;
  if (l.c === 'REP' && l.body.length) { l.body.pop(); l.open = true; } else prog.pop();
  sel = null; side();
}
function clearProg() { prog = []; sel = null; side(); }

// 반복은 펼쳐서 한 줄로 만든 뒤 차례대로 실행
function expand() {
  const out = [];
  prog.forEach((b, i) => {
    if (b.c !== 'REP') return out.push({c: b.c, ref: 'b' + i});
    for (let k = 0; k < b.n; k++) b.body.forEach((x, j) => out.push({c: x.c, ref: `b${i}-${j}`, loop: 'b' + i, it: k + 1}));
  });
  return out;
}
// 한 걸음 계산. 결과: 'ok' | 'out' | 'tree' | 'goal'
function step(p, c) {
  if (c === 'L') return {...p, dir: (p.dir + 3) % 4, turn: p.turn - 1, r: 'ok'};
  if (c === 'R') return {...p, dir: (p.dir + 1) % 4, turn: p.turn + 1, r: 'ok'};
  const x = p.x + DIR[p.dir][0], y = p.y + DIR[p.dir][1];
  if (x < 0 || y < 0 || x >= st.grid || y >= st.grid) return {...p, r: 'out'};
  if (st.trees.some(([a, b]) => a === x && b === y)) return {...p, r: 'tree'};
  return {...p, x, y, r: x === st.goal[0] && y === st.goal[1] ? 'goal' : 'ok'};
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function run() {
  if (running || !prog.length) return;
  const r = openRep(); if (r) r.open = false;
  running = true; sel = null; resetGirl(); side();
  await wait(400);
  const list = expand();
  let n = 0, lastLoop = null;
  for (const cmd of list) {
    n++;
    if (lastLoop && lastLoop !== cmd.loop) markLoop(lastLoop, Infinity);
    if (cmd.loop) markLoop(cmd.loop, cmd.it);
    lastLoop = cmd.loop;
    document.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
    $(cmd.ref).classList.add('now'); if (cmd.loop) $(cmd.loop).classList.add('now');
    $(cmd.ref).scrollIntoView({block: 'nearest'});
    const next = step(pos, cmd.c);
    if (next.r === 'out' || next.r === 'tree') {
      const [dx, dy] = DIR[pos.dir], cs = 450 / st.grid;
      $('me').animate([{translate: '0 0'}, {translate: `${dx * cs * .35}px ${dy * cs * .35}px`, offset: .35}, {translate: `${-dx * 6}px ${-dy * 6}px`, offset: .6}, {translate: '0 0'}], {duration: 620, easing: 'ease-out'});
      await wait(800); return fail(next.r, cmd.ref);
    }
    pos = next; placeGirl(); replay($('me'), cmd.c === 'F' ? 'hop' : 'turn');
    await wait(650);
    if (next.r === 'goal') { celebrate(); await wait(1350); return win(); }
  }
  if (lastLoop) markLoop(lastLoop, Infinity);
  fail('short');
}
// 반복 블록의 동그라미: 지난 번은 연하게, 지금 번은 진하게. it = Infinity 면 다 끝남
function markLoop(id, it) {
  const dots = $(id + '-dots'), label = $(id + '-it');
  if (!dots) return;
  [...dots.children].forEach((d, k) => d.className = k < it - 1 ? 'on' : k === it - 1 ? 'cur' : '');
  label.textContent = it === Infinity ? '다 했어!' : `${it}번째`;
}
function fail(reason, ref) {
  running = false;
  const num = ref ? $(ref).querySelector('.num').textContent : '';
  const T = {
    out:   ['어이쿠, 여기서부터는 숲 끝이야!', `${num}번 블록에서 길이 없었어.`, '지금 포리는 어느 쪽을 보고 있을까? 돌기 블록이 필요할지도 몰라.'],
    tree:  ['쿵! 포리가 나무에 막혔어.', `${num}번 블록에서 멈췄어.`, '나무가 없는 쪽으로 빙 돌아가 볼까?'],
    short: ['포리가 아직 꽃까지 못 갔어!', '블록이 다 끝나 버렸어.', '꽃까지 몇 칸 남았는지 세어 볼까?']
  }[reason];
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:38px;color:#6B4C9A">다시 생각해 보자!</div>
    <div class="row" style="gap:16px">${bunny(84, 84)}<div class="say" style="text-align:left">${T[0]}<br>${T[1]}<br><span style="font-size:21px;color:#2A7D3A">괜찮아, 틀려도 다시 하면 돼!</span></div></div>
    <div class="hint" style="text-align:center;line-height:1.45"><div>${br(T[2])}</div></div>
    <div style="display:flex;gap:14px;width:100%;height:76px">
      ${hintLv < 3 ? `<button class="pill" style="width:230px" onclick="closeOverlay();resetGirl();side();hint()"><div class="bg"></div><div class="in">${use('rabbit', 30, 30)}힌트 볼래</div></button>` : ''}
      <button class="btn" style="flex:1;font-size:30px" onclick="closeOverlay();resetGirl();side()"><div class="bg"></div><div class="in">다시 해 볼래!</div></button>
    </div>
  </div></div>`);
}
function celebrate() {
  const f = $('goalf'), c = M[st.mission];
  f.classList.add('bloom');
  f.parentElement.insertAdjacentHTML('beforeend', `<div class="burst" aria-hidden="true">${[...Array(10)].map((_, k) => `<i style="--a:${k * 36}deg;animation-delay:${(k % 2) * .08}s;background:${k % 2 ? '#F2C230' : c.petal}"></i>`).join('')}</div>`);
  replay($('me'), 'cheer');
}
function win() {
  running = false;
  const first = !done.has(st.id), m = st.mission;
  done.add(st.id); save();
  const k = petals(m);
  if (first && k === 4) return setTimeout(() => go.complete(m), 400);
  const nextI = si + 1 < S.length && S[si + 1].mission === m ? si + 1 : -1;
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:44px;color:${M[m].color}">포리가 해냈어!</div>
    ${petalFlower(m, k, 150)}
    <div class="say">${first ? `${kid ? nmi() + ' 덕분에 ' : ''}꽃잎 한 장이랑 씨앗 하나를 받았어!` : `${kid ? call() + ', ' : ''}이번에도 해냈어!`} <span style="color:#34507A">꽃잎 ${k} / 4</span></div>
    <div style="display:flex;gap:14px;width:100%;height:80px">
      <button class="pill" style="width:220px" onclick="go.stages(${m})"><div class="bg"></div><div class="in">단계 고르기</div></button>
      ${nextI >= 0 && open(nextI) ? `<button class="btn" style="flex:1;font-size:30px" onclick="go.next(${nextI})"><div class="bg"></div><div class="in">다음 단계로${arrow('#FFFFFF')}</div></button>`
        : `<button class="btn" style="flex:1;font-size:30px" onclick="go.map()"><div class="bg"></div><div class="in">숲 지도로${arrow('#FFFFFF')}</div></button>`}
    </div></div></div>`);
}

// ---------- 같은 꽃밭 안에서 다음 단계로 넘어가는 화면 ----------
go.next = i => {
  closeOverlay();
  const t = S[i], c = M[t.mission], list = S.filter(x => x.mission === t.mission);
  const steps = list.map((x, k) => {
    const isNext = x.id === t.id, d = done.has(x.id);
    return `${k ? `<div style="width:46px;height:8px;border-radius:4px;background:${d || isNext ? '#B59456' : '#D9CFB4'};filter:url(#crayon)"></div>` : ''}
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:6px">
        ${isNext ? `<div style="position:absolute;bottom:100%;margin-bottom:2px">${pori(46, 64)}</div>` : ''}
        <div style="width:${isNext ? 74 : 60}px;height:${isNext ? 74 : 60}px;border-radius:50%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:4px ${d || isNext ? 'solid #1F3E8C' : 'dashed #9AAFD2'};background:${d ? `color-mix(in srgb, ${c.petal} 40%, #FFFFFF)` : isNext ? '#F7D44C' : '#FFFFFF'};font-family:'Jua',sans-serif;font-size:${isNext ? 26 : 21}px;color:#1F3E8C">${x.id}</div>
      </div>`;
  }).join('');
  show(`<div class="scr" style="align-items:center;justify-content:center">
    <div class="paper" style="width:760px"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;align-items:center;gap:20px;padding:30px 40px;text-align:center">
      <div class="row" style="gap:14px"><img src="assets/${c.img}" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:${c.pos};border:4px solid #1F3E8C"><div style="font-size:21px;font-weight:700;color:#34507A">미션 ${pad(t.mission)} · ${c.name} 꽃밭</div></div>
      <div class="row" role="img" aria-label="${c.name} 꽃밭 네 단계 중 ${list.indexOf(t) + 1}번째" style="gap:0;align-items:center;padding-top:64px">${steps}</div>
      <div><div style="font-size:22px;font-weight:700;color:#34507A">다음 단계</div><div class="jua" style="font-size:50px;color:${c.color};line-height:1.1">${t.id} ${t.name}</div></div>
      <div class="row" style="gap:12px;background:#FBE9A6;border-radius:22px;padding:12px 18px">${bunny(56, 56)}<div class="say" style="font-size:22px;text-align:left">${br(t.intro + (t.blockLimit ? ` 블록은 ${t.blockLimit}개까지야.` : ''))}</div></div>
      <div style="display:flex;gap:14px;width:100%;height:80px">
        <button class="pill" style="width:240px" onclick="go.stages(${t.mission})"><div class="bg"></div><div class="in">단계 고르기</div></button>
        <button class="btn" style="flex:1;font-size:32px" onclick="go.play(${i})"><div class="bg"></div><div class="in">시작!${arrow('#FFFFFF')}</div></button>
      </div></div></div></div>`);
};

// ---------- 모험 완료 ----------
go.complete = m => {
  closeOverlay();
  const c = M[m];
  show(`<div class="scr" style="align-items:center;justify-content:center;gap:22px">
    <div class="paper" style="width:760px"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;align-items:center;gap:18px;padding:34px 40px;text-align:center">
      <div style="font-size:20px;font-weight:700;color:#34507A">미션 ${pad(m)} · ${c.season} 모험 완료</div>
      <div class="row" style="gap:24px"><img src="assets/${c.img}" alt="${c.name} 꽃밭" style="width:200px;height:200px;border-radius:50%;object-fit:cover;object-position:${c.pos};border:6px solid #1F3E8C">${use(c.flower, 150, 150, c.name)}</div>
      <div class="jua" style="font-size:48px;color:${c.color}">${c.name} 꽃이 피었어!</div>
      <div class="row" style="gap:12px;background:#FBE9A6;border-radius:22px;padding:12px 18px">${bunny(56, 56)}<div class="say" style="font-size:22px;text-align:left">${br(`${call()}, 네 단계를 다 해냈구나! 포리가 꽃 도감에 예쁘게 붙여 둘 거야.`)}</div></div>
      <div style="display:flex;gap:14px;width:100%;height:80px">
        <button class="pill" style="width:240px" onclick="go.collection()"><div class="bg"></div><div class="in">포리의 꽃 도감</div></button>
        <button class="btn" style="flex:1;font-size:30px" onclick="${m < N ? `go.stages(${m + 1})` : 'go.map()'}"><div class="bg"></div><div class="in">${m < N ? `다음 모험: ${M[m + 1].name}` : '숲 지도로'}${arrow('#FFFFFF')}</div></button>
      </div></div></div></div>`);
};

// ---------- 포리의 꽃 도감 ----------
let resetAsk = false;
go.collection = () => {
  closeOverlay(); resetAsk = false;
  const cards = MS.map(m => {
    const c = M[m], k = petals(m), b = k === 4, on = missionOpen(m);
    return `<div class="paper"><div class="bg" style="${b ? '' : 'background:#F2EFE2;border-style:dashed;box-shadow:none'}"></div><div class="in" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;text-align:center">
      <div style="position:relative;width:104px;height:104px"><img src="assets/${c.img}" alt="" style="width:104px;height:104px;border-radius:50%;object-fit:cover;object-position:${c.pos};border:4px solid ${b ? '#1F3E8C' : '#9AAFD2'};box-sizing:border-box;${b ? '' : 'filter:grayscale(1);opacity:.5'}">
        <div style="position:absolute;right:-10px;bottom:-6px">${b ? use(c.flower, 48, 48, c.name) : petalFlower(m, k, 48)}</div></div>
      <div class="jua" style="font-size:24px;color:${b ? c.color : '#6C80A8'}">${b ? c.name : '아직 비밀'}</div>
      <div style="font-size:15px;font-weight:700;color:#34507A">${c.season} · 꽃잎 ${k} / 4</div>
      ${on ? `<button class="ghost" style="margin-top:auto;height:40px;padding:0 14px;font-size:16px" onclick="go.stages(${m})">${b ? '다시 보러 가기' : '모으러 가기'}</button>` : `<div style="margin-top:auto">${use('lock', 34, 34, '아직 잠겨 있어요')}</div>`}
    </div></div>`;
  }).join('');
  show(`<div class="scr">${topbar(`<div class="row">${backBtn('go.village()', '마을')}${backBtn('go.map()', '숲 지도')}</div>`)}
    <div class="row" style="align-items:baseline;gap:12px"><div class="jua" style="font-size:38px;color:#1F3E8C">포리의 꽃 도감</div><div style="font-size:20px;font-weight:700;color:#34507A">피운 꽃 ${bloomed()} / ${N}</div>
      <button class="ghost" id="reset" style="margin-left:auto;height:46px;font-size:17px" onclick="resetAll()">처음부터 다시 하기</button></div>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:1fr;gap:14px;flex:1;min-height:0;padding-bottom:8px">${cards}</div></div>`);
};
function resetAll() {
  if (!resetAsk) { resetAsk = true; $('reset').textContent = '정말 처음부터 할까? 한 번 더 누르면 다 지워져'; return; }
  done.clear(); save(); shop = {own: [], wear: []}; saveShop(); kid = null; try { localStorage.removeItem('pori-name'); } catch (e) {} go.map();
}

// ---------- 창 크기에 맞추기 ----------
function fit() { $('frame').style.transform = `scale(${Math.min(innerWidth / 1280, innerHeight / 800)})`; }
addEventListener('resize', () => { fit(); tutTick(); }); fit();
go.home();

// shortcut: 화면 HTML 안의 onclick="..." 가 부르는 함수들을 전역에 둠. onclick 을 이벤트 연결로 바꾸면 지움
Object.assign(window, {$, go, add, askName, clearProg, closeOverlay, closeRep, del, hint, move, pick, rep, resetAll,
  resetGirl, run, setName, shopTap, side, skipTut, start, undo});
