// 코딩 놀이터: 판, 블록 쌓기·고치기, 튜토리얼, 토끼 힌트, 걷기, 성공·실패
import {DIR, cleanProg, count as countOf, expand as expandOf, step as stepOf, simulate, solve as solveOf} from '../engine.js';
import {B, M, S, pad} from '../data.js';
import {done, draftOf, kid, open, petals, save, saveDraft, setLast} from '../progress.js';
import {$, arrow, backBtn, br, bunny, call, closeOverlay, go, icon, nmi, onTap, overlay, petalFlower, pori, replay, show, topbar, use, wait} from '../ui.js';

// ---------- 코딩 놀이터 (단계 수행) ----------
export let st, si, prog, running = false, pos;
export const count = () => countOf(prog);
export const openRep = () => { const l = prog[prog.length - 1]; return l && l.c === 'REP' && l.open ? l : null; };

go.play = i => {
  closeOverlay();
  si = i; st = S[i]; prog = cleanProg(st, draftOf(st.id)); running = false; hintLv = 0; sel = null;
  tut = TUT[st.id] && !done.has(st.id) && !tutOff ? {steps: TUT[st.id], k: 0} : null;
  const c = M[st.mission];
  show(`<div class="scr play">${topbar(`<div class="row">${backBtn('단계 고르기', 'go.stages', st.mission)}
      <div class="paper round" style="height:72px"><div class="bg"></div><div class="in row ptitle" style="gap:12px;padding:0 28px"><span style="font-size:20px;font-weight:700;color:#34507A">미션 ${pad(st.mission)} · ${st.id}</span><span class="jua" style="font-size:32px;color:#1F3E8C">${st.name}</span></div></div></div>`)}
    <div class="cols" style="display:flex;gap:28px;flex:1;min-height:0">
      <div class="paper boardbox" style="width:516px;flex-shrink:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
        <div class="row" style="width:458px;gap:10px;align-items:stretch">
          <div class="paper" style="flex:1;min-height:52px"><div class="bg" id="bannerbg" style="border-radius:22px;background:${st.newBlock ? '#EFE9FA' : '#FBE9A6'};border-width:3px;box-shadow:none"></div><div class="in row" id="banner" style="padding:6px 16px;font-size:19px;font-weight:700;line-height:1.35;word-break:keep-all">${st.newBlock ? `${st.newBlock} 블록이 새로 나왔어!` : c.goal}</div></div>
          <button class="pill" id="hintbtn" style="width:112px;flex-shrink:0" ${onTap('hint')}><div class="bg" style="border-radius:22px"></div><div class="in" style="font-size:19px">${use('rabbit', 30, 30)}힌트</div></button>
        </div>
        ${board()}
      </div></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:16px;min-width:0" id="side"></div>
    </div></div>`);
  resetGirl();
  side();
  setLast(st.id);
};

export function board() {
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
export function placeGirl() {
  const cs = 450 / st.grid, g = $('me');
  g.style.left = pos.x * cs + 'px'; g.style.top = pos.y * cs + 'px';
  Object.assign(g.firstElementChild.style, {position: 'absolute', left: cs * .15 + 'px', top: cs * .01 + 'px'});
  $('dir').style.transform = `rotate(${pos.turn * 90}deg)`;
}
export function resetGirl() { pos = {x: st.start[0], y: st.start[1], dir: st.dir, turn: st.dir}; placeGirl(); }

// ---------- 튜토리얼: 처음 하는 단계에서 다음에 누를 곳을 반짝이며 알려 줌 ----------
export const TUT = {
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
export let tut = null, tutOff = false;
export function skipTut() { tutOff = true; tut = null; tutTick(); }
export function tutTick() {
  const old = $('tut'); if (old) old.remove();
  if (!tut) return;
  while (tut.k < tut.steps.length && tut.steps[tut.k].done()) tut.k++;
  if (tut.k >= tut.steps.length) { tut = null; return; }
  if (running) return;
  const t = tut.steps[tut.k], el = document.querySelector(t.at);
  if (!el) return;
  el.scrollIntoView({block: 'nearest'}); // 좁은 화면에서는 블록 칸 안에서 밀려나 있을 수 있음
  const f = $('frame').getBoundingClientRect(), k = f.width / $('frame').offsetWidth, r = el.getBoundingClientRect();
  const x = (r.left - f.left) / k, y = (r.top - f.top) / k, w = r.width / k, h = r.height / k;
  // 말풍선은 누를 곳 위에. 세로 화면에서는 위에 있는 판(포리)을 가리지 않게, 맨 아래쪽만 빼고 아래에
  const above = y > ($('frame').offsetHeight > $('frame').offsetWidth ? $('frame').offsetHeight * .7 : 200), cx = x + w / 2;
  $('frame').insertAdjacentHTML('beforeend', `<div id="tut">
    <div class="ring" style="left:${x - 10}px;top:${y - 10}px;width:${w + 20}px;height:${h + 20}px"></div>
    <div class="tri" style="left:${cx - 16}px;top:${above ? y - 34 : y + h + 16}px;${above ? 'border-top:20px solid #6B4C9A' : 'border-bottom:20px solid #6B4C9A'}"></div>
    <div class="tip" id="tiptext" style="top:${above ? y - 36 : y + h + 38}px;left:0${above ? ';transform:translateY(-100%)' : ''}">${use('rabbit', 44, 44)}${t.say}<button ${onTap('skipTut')}>건너뛰기</button></div>
  </div>`);
  const tip = $('tiptext'), tw = tip.offsetWidth;
  tip.style.left = Math.max(16, Math.min($('frame').offsetWidth - 16 - tw, cx - tw / 2)) + 'px';
}

// ---------- 토끼 힌트 ----------
export let hintLv = 0;
export const solve = () => solveOf(st);
export function hint() {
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
export function showTrail(path) {
  hideTrail();
  const cs = 450 / st.grid; let p = {x: st.start[0], y: st.start[1], dir: st.dir, turn: 0}, h = '', n = 0;
  for (const c of path) {
    p = step(p, c);
    if (c === 'F') h += `<div style="position:absolute;left:${p.x * cs + cs * .3}px;top:${p.y * cs + cs * .3}px;width:${cs * .4}px;height:${cs * .4}px;border-radius:50%;background:rgba(255,253,244,.85);border:3px dashed #6B4C9A;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:${Math.round(cs * .18)}px;font-weight:700;color:#4A3270;animation:pop .4s ${n++ * .12}s both">${n}</div>`;
  }
  $('me').insertAdjacentHTML('beforebegin', `<div id="trail" style="position:absolute;inset:0;pointer-events:none">${h}</div>`);
}
export function hideTrail() { const t = $('trail'); if (t) t.remove(); }

export function chip(c, n, id, i, j) {
  const on = sel && sel.i === i && sel.j === j;
  return `<button class="chip ${on ? 'sel' : ''}" id="${id}" ${onTap('pick', i, j)} ${running ? 'disabled style="opacity:1;cursor:default"' : ''} aria-pressed="${on}"><div class="bg"></div><div class="in"><span class="num">${n}</span>${icon(c, '#1F3E8C', 24)}${B[c].label}</div></button>`;
}
export function progHTML() {
  if (!prog.length) return `<div style="grid-column:1/-1;display:flex;align-items:center;justify-content:center;height:100px;border:3px dashed #7C93C4;border-radius:16px;font-size:20px;font-weight:700;color:#34507A">위에 있는 블록을 눌러서 여기에 쌓아 봐!</div>`;
  let n = 0;
  return prog.map((b, i) => {
    n++;
    if (b.c !== 'REP') return chip(b.c, n, 'b' + i, i);
    const num = n;
    const inner = b.body.map((x, j) => { n++; return chip(x.c, n, `b${i}-${j}`, i, j); }).join('');
    const on = sel && sel.i === i && sel.j === undefined;
    return `<div class="loop ${on ? 'sel' : ''}" id="b${i}"><div class="bg"></div><div class="in">
      <div class="row" style="gap:10px"><button class="rephead" ${onTap('pick', i)} ${running ? 'disabled style="opacity:1;cursor:default"' : ''} aria-pressed="${on}"><span class="num" style="border-color:#6B4C9A">${num}</span>${icon('REP', '#4A3270', 24)}<span style="font-size:21px;font-weight:700;color:#4A3270">반복</span></button>
        <span class="rdots" id="b${i}-dots" role="img" aria-label="${b.n}번 되풀이">${'<i></i>'.repeat(b.n)}</span><span class="rit" id="b${i}-it" aria-live="polite"></span>
        <div class="row" style="margin-left:auto;gap:8px"><button class="step" ${onTap('rep', i, -1)} aria-label="반복 횟수 줄이기" ${running ? 'disabled' : ''}>−</button>
        <span class="jua" style="font-size:28px;color:#4A3270;min-width:54px;text-align:center">${b.n}번</span>
        <button class="step" ${onTap('rep', i, 1)} aria-label="반복 횟수 늘리기" ${running ? 'disabled' : ''}>+</button></div></div>
      <div style="display:flex;gap:10px;padding-left:6px"><div style="width:8px;border-radius:999px;background:#7B5EA7;flex-shrink:0"></div>
        <div style="flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${inner || `<div style="grid-column:1/-1;height:44px;display:flex;align-items:center;justify-content:center;border:3px dashed #7B5EA7;border-radius:14px;font-size:18px;font-weight:700;color:#4A3270">반복할 블록을 눌러서 넣어 봐</div>`}</div></div>
      ${b.open && !running ? `<button class="pill" style="height:46px;align-self:flex-end;padding:0 18px" ${onTap('closeRep')}><div class="bg" style="border-color:#6B4C9A"></div><div class="in" style="font-size:19px;color:#4A3270">다 넣었어!</div></button>` : ''}
    </div></div>`;
  }).join('');
}
export function side() {
  saveDraft(st.id, prog); // 블록이 바뀌면 늘 side() 를 거치므로 여기서 중간 저장
  const lim = st.blockLimit, full = lim && count() >= lim, r = openRep();
  const blocks = st.blocks.map(c => {
    const dis = running || full || (c === 'REP' && (r || (sel && (sel.j !== undefined || prog[sel.i].c === 'REP'))));
    return `<button class="blk" data-c="${c}" style="color:${B[c].fg}" ${onTap('add', c)} ${dis ? 'disabled' : ''}><div class="bg" style="background:${B[c].bg};border-color:${B[c].bd}"></div><div class="in">${icon(c, B[c].fg, 34)}${B[c].label}</div>
      ${c === 'REP' && st.newBlock === '반복' ? `<div style="position:absolute;right:-4px;top:-8px;background:#F7D44C;border:3px solid #1F3E8C;border-radius:999px;padding:1px 10px;font-size:15px;color:#1E2B3C">새 블록</div>` : ''}</button>`;
  }).join('');
  const msg = running ? '포리가 걸어가는 중!' : sel ? (sel.j === undefined && prog[sel.i].c === 'REP' ? '새 블록을 누르면 이 반복 안에 들어가' : '새 블록을 누르면 고른 블록 바로 뒤에 들어가') : r ? '이제 누르는 블록은 반복 안에 쏙!' : lim ? `블록 ${count()} / ${lim}개${full ? ' · 꽉 찼어!' : ''}` : prog.length > 1 ? '쌓은 블록을 누르면 고칠 수 있어' : '포리는 위에서부터 차례차례 걸어가';
  $('side').innerHTML = `
    <div class="paper cmds" style="height:178px;flex-shrink:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;gap:8px;padding:14px 20px">
      <div class="row" style="align-items:baseline;gap:12px"><div class="jua cmdname" style="font-size:26px;color:#1F3E8C">명령 블록</div>${lim ? `<div style="font-size:18px;font-weight:700;color:#8E2F1C">블록은 ${lim}개까지만 쓸 수 있어!</div>` : ''}</div>
      <div style="display:flex;gap:10px">${blocks}</div></div></div>
    <div class="paper" style="flex:1;min-height:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;gap:8px;padding:14px 20px;min-height:0">
      <div class="row proghead" style="align-items:baseline;justify-content:space-between"><div class="jua" style="font-size:26px;color:#1F3E8C">포리에게 줄 명령</div><div style="font-size:18px;font-weight:700;color:${full ? '#8E2F1C' : '#34507A'}">${msg}</div></div>
      ${sel && !running ? editBar() : ''}
      <div id="prog" style="flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;align-content:start;padding:2px 2px 6px">${progHTML()}</div>
    </div></div>
    <div class="runrow" style="display:flex;gap:12px;height:80px;flex-shrink:0">
      <button class="pill" style="width:152px" ${onTap('undo')} ${running || !prog.length ? 'disabled' : ''}><div class="bg"></div><div class="in"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M9 4 L4 9 L9 14 M5 9 H16 a6 6 0 0 1 0 12 H12" fill="none" stroke="#1F3E8C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>되돌리기</div></button>
      <button class="pill" style="width:152px" ${onTap('clearProg')} ${running || !prog.length ? 'disabled' : ''}><div class="bg"></div><div class="in"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M21 13 a8 8 0 1 1 -3 -6.2 M21 4 V9 H16" fill="none" stroke="#1F3E8C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>다시 하기</div></button>
      <button class="btn" id="runbtn" style="flex:1;font-size:32px" ${onTap('run')} ${running || !prog.length ? 'disabled' : ''}><div class="bg"></div><div class="in"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M9 5 L24 15 L9 25 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/></svg>걷기 시작!</div></button>
    </div>`;
  const p = $('prog');
  if (sel) { const e = $(selId()); if (e) e.scrollIntoView({block: 'nearest'}); } else p.scrollTop = p.scrollHeight;
  tutTick();
}

// ---------- 쌓은 블록 고치기: 눌러서 고르고, 먼저/나중에 옮기거나 빼기 ----------
export let sel = null; // {i} 맨 바깥 블록, {i, j} 반복 안 블록
export const selList = () => sel.j === undefined ? prog : prog[sel.i].body;
export const selIdx = () => sel.j === undefined ? sel.i : sel.j;
export const selId = () => sel.j === undefined ? 'b' + sel.i : `b${sel.i}-${sel.j}`;
export const setIdx = k => { if (sel.j === undefined) sel.i = k; else sel.j = k; };
export const closeAll = () => prog.forEach(b => { b.open = false; });
export function pick(i, j) {
  j = j ?? undefined; // data-on 의 JSON 에서는 undefined 가 null 로 옴
  if (running) return;
  sel = sel && sel.i === i && sel.j === j ? null : {i, j};
  side();
}
export function editBar() {
  const k = selIdx(), n = selList().length;
  const arrowL = '<svg width="20" height="20" viewBox="0 0 26 26" aria-hidden="true"><path d="M16 5 L8 13 L16 21" fill="none" stroke="#1F3E8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrowR = '<svg width="20" height="20" viewBox="0 0 26 26" aria-hidden="true"><path d="M10 5 L18 13 L10 21" fill="none" stroke="#1F3E8C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return `<div class="edit">
    <button class="pill" ${onTap('move', -1)} ${k === 0 ? 'disabled' : ''}><div class="bg"></div><div class="in">${arrowL}먼저 하기</div></button>
    <button class="pill" ${onTap('move', 1)} ${k === n - 1 ? 'disabled' : ''}><div class="bg"></div><div class="in">나중에 하기${arrowR}</div></button>
    <button class="pill" ${onTap('del')}><div class="bg" style="background:#FAD9CF;border-color:#A8321E"></div><div class="in" style="color:#8E2F1C">빼기</div></button>
    <button class="pill" style="margin-left:auto" ${onTap('pick', sel.i, sel.j)}><div class="bg"></div><div class="in">다 고쳤어</div></button>
  </div>`;
}
export function move(d) {
  const L = selList(), k = selIdx(), t = k + d;
  if (t < 0 || t >= L.length) return;
  [L[k], L[t]] = [L[t], L[k]];
  setIdx(t); closeAll(); side();
  $(selId()).classList.add('new');
}
export function del() {
  const L = selList(), k = selIdx();
  L.splice(k, 1);
  sel = null; closeAll(); side();
}
export function add(c) {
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
export function plannedDir(ref) {
  let d = st.dir;
  for (const x of expand()) { if (x.ref === ref) break; d = x.c === 'L' ? (d + 3) % 4 : x.c === 'R' ? (d + 1) % 4 : d; }
  return d;
}
export function preview(c, d) {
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
export function rep(i, d) { const b = prog[i]; b.n = Math.min(9, Math.max(2, b.n + d)); side(); }
export function closeRep() { const r = openRep(); if (r) r.open = false; side(); }
export function undo() {
  const l = prog[prog.length - 1];
  if (!l) return;
  if (l.c === 'REP' && l.body.length) { l.body.pop(); l.open = true; } else prog.pop();
  sel = null; side();
}
export function clearProg() { prog = []; sel = null; side(); }

export const expand = () => expandOf(prog);
export const step = (p, c) => stepOf(st, p, c);
export async function run() {
  if (running || !prog.length) return;
  const r = openRep(); if (r) r.open = false;
  running = true; sel = null; resetGirl(); side();
  await wait(400);
  let lastLoop = null;
  for (const {cmd, next} of simulate(st, pos, prog)) {
    if (lastLoop && lastLoop !== cmd.loop) markLoop(lastLoop, Infinity);
    if (cmd.loop) markLoop(cmd.loop, cmd.it);
    lastLoop = cmd.loop;
    document.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
    $(cmd.ref).classList.add('now'); if (cmd.loop) $(cmd.loop).classList.add('now');
    $(cmd.ref).scrollIntoView({block: 'nearest'});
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
export function markLoop(id, it) {
  const dots = $(id + '-dots'), label = $(id + '-it');
  if (!dots) return;
  [...dots.children].forEach((d, k) => d.className = k < it - 1 ? 'on' : k === it - 1 ? 'cur' : '');
  label.textContent = it === Infinity ? '다 했어!' : `${it}번째`;
}
export function fail(reason, ref) {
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
      ${hintLv < 3 ? `<button class="pill" style="width:230px" ${onTap('retry', true)}><div class="bg"></div><div class="in">${use('rabbit', 30, 30)}힌트 볼래</div></button>` : ''}
      <button class="btn" style="flex:1;font-size:30px" ${onTap('retry')}><div class="bg"></div><div class="in">다시 해 볼래!</div></button>
    </div>
  </div></div>`);
}
export function retry(withHint) { closeOverlay(); resetGirl(); side(); if (withHint) hint(); }
export function celebrate() {
  const f = $('goalf'), c = M[st.mission];
  f.classList.add('bloom');
  f.parentElement.insertAdjacentHTML('beforeend', `<div class="burst" aria-hidden="true">${[...Array(10)].map((_, k) => `<i style="--a:${k * 36}deg;animation-delay:${(k % 2) * .08}s;background:${k % 2 ? '#F2C230' : c.petal}"></i>`).join('')}</div>`);
  replay($('me'), 'cheer');
}
export function win() {
  running = false;
  const first = !done.has(st.id), m = st.mission;
  done.add(st.id); save(); saveDraft(st.id, []); // 깬 단계는 다음에 빈 줄로 시작
  const k = petals(m);
  if (first && k === 4) return setTimeout(() => go.complete(m), 400);
  const nextI = si + 1 < S.length && S[si + 1].mission === m ? si + 1 : -1;
  overlay(`<div class="paper card"><div class="bg" style="background:#FFFDF4"></div><div class="in">
    <div class="jua" style="font-size:44px;color:${M[m].color}">포리가 해냈어!</div>
    ${petalFlower(m, k, 150)}
    <div class="say">${first ? `${kid ? nmi() + ' 덕분에 ' : ''}꽃잎 한 장이랑 씨앗 하나를 받았어!` : `${kid ? call() + ', ' : ''}이번에도 해냈어!`} <span style="color:#34507A">꽃잎 ${k} / 4</span></div>
    <div style="display:flex;gap:14px;width:100%;height:80px">
      <button class="pill" style="width:220px" ${onTap('go.stages', m)}><div class="bg"></div><div class="in">단계 고르기</div></button>
      ${nextI >= 0 && open(nextI) ? `<button class="btn" style="flex:1;font-size:30px" ${onTap('go.next', nextI)}><div class="bg"></div><div class="in">다음 단계로${arrow('#FFFFFF')}</div></button>`
        : `<button class="btn" style="flex:1;font-size:30px" ${onTap('go.map')}><div class="bg"></div><div class="in">숲 지도로${arrow('#FFFFFF')}</div></button>`}
    </div></div></div>`);
}
