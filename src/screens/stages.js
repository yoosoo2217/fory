// 단계 고르기, 다음 단계 소개, 모험 완료
import {M, N, S, pad} from '../data.js';
import {done, idx, open, petals} from '../progress.js';
import {arrow, backBtn, br, bunny, call, closeOverlay, go, onTap, petalFlower, pori, show, topbar, use} from '../ui.js';

// ---------- 단계 고르기 ----------
go.stages = m => {
  closeOverlay();
  const c = M[m], k = petals(m), list = S.filter(s => s.mission === m);
  const cards = list.map(s => {
    const i = idx(s.id), d = done.has(s.id), o = open(i);
    const state = d ? '' : o ? 'cur' : 'lock';
    const no = d ? 'background:#E3F3DF;border:4px solid #2A7D3A;color:#1D4D27' : o ? 'background:#F7D44C;border:4px solid #1F3E8C' : 'background:#EDEADD;border:4px dashed #9AAFD2;color:#6C80A8';
    const right = d ? `${use('tick', 30, 30, '꽃잎을 얻었어요')}<button class="ghost" ${onTap('go.play', i)}>다시 하기</button>`
      : o ? `<button class="btn" style="width:192px;height:60px;font-size:24px" ${onTap('go.play', i)}><div class="bg"></div><div class="in">지금 도전!${arrow('#FFFFFF', 24)}</div></button>`
      : `${use('lock', 30, 30, '아직 잠겨 있어요')}<div class="ghost" style="border-style:dashed;border-color:#9AAFD2;color:#4A5C7A;cursor:default;background:none">${S[i - 1].id} 다음에 열려</div>`;
    return `<div class="stage ${state}"><div class="bg"></div><div class="in"><div class="no" style="${no}">${s.id}</div>
      <div style="display:flex;flex-direction:column;gap:2px;min-width:0"><div class="jua" style="font-size:26px;color:${o ? '#1F3E8C' : '#6C80A8'}">${s.name}</div>
      <div style="font-size:19px;font-weight:500;word-break:keep-all;${o ? '' : 'color:#4A5C7A'}">${s.intro}${s.blockLimit ? ` · 블록 ${s.blockLimit}개까지` : ''}</div></div>
      <div class="row" style="margin-left:auto;gap:12px;flex-shrink:0">${right}</div></div></div>`;
  }).join('');
  show(`<div class="scr">${topbar(backBtn('숲 지도', 'go.map'))}
    <div class="cols" style="display:flex;gap:28px;flex:1;min-height:0">
      <div class="paper mission" style="width:380px;flex-shrink:0"><div class="bg"></div><div class="in" style="display:flex;flex-direction:column;gap:14px;padding:18px">
        <div class="mimg" style="flex:1;min-height:180px;display:flex"><img src="assets/${c.img}" alt="${c.name} 꽃밭" style="width:100%;height:100%;object-fit:cover;object-position:${c.pos};border-radius:20px"></div>
        <div><div style="font-size:18px;font-weight:700;color:#34507A">미션 ${pad(m)} · ${c.season}</div><div class="jua" style="font-size:30px;line-height:1.1;color:${c.color}">${c.title}</div></div>
        <div class="row" style="gap:16px;background:#EAF2FF;border-radius:22px;padding:12px 16px">${petalFlower(m, k, 76)}
          <div><div style="font-size:18px;font-weight:700;color:#34507A">꽃잎 ${k} / 4</div><div style="font-size:20px;font-weight:700;line-height:1.35;word-break:keep-all">${k === 4 ? `${c.name} 꽃이 활짝 폈어!` : k === 0 ? `네 단계를 모두 끝내면<br>${c.name} 꽃이 활짝 펴!` : `${4 - k}단계만 더 하면<br>${c.name} 꽃이 활짝 펴!`}</div></div></div>
        <div class="row" style="gap:12px;background:#FBE9A6;border-radius:22px;padding:12px 14px">${bunny(56, 56)}<div style="font-size:19px;font-weight:700;line-height:1.35;word-break:keep-all">${br(c.say)}</div></div>
      </div></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:14px;min-width:0">
        <div class="row" style="align-items:baseline;gap:12px"><div class="jua" style="font-size:34px;color:#1F3E8C;flex-shrink:0">단계 고르기</div><div style="font-size:19px;font-weight:700;color:#34507A">단계를 처음 끝낼 때마다 꽃잎 한 장과 씨앗 하나를 받아!</div></div>
        ${cards}
      </div></div></div>`);
};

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
        <button class="pill" style="width:240px" ${onTap('go.stages', t.mission)}><div class="bg"></div><div class="in">단계 고르기</div></button>
        <button class="btn" style="flex:1;font-size:32px" ${onTap('go.play', i)}><div class="bg"></div><div class="in">시작!${arrow('#FFFFFF')}</div></button>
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
        <button class="pill" style="width:240px" ${onTap('go.collection')}><div class="bg"></div><div class="in">포리의 꽃 도감</div></button>
        <button class="btn" style="flex:1;font-size:30px" ${m < N ? onTap('go.stages', m + 1) : onTap('go.map')}><div class="bg"></div><div class="in">${m < N ? `다음 모험: ${M[m + 1].name}` : '숲 지도로'}${arrow('#FFFFFF')}</div></button>
      </div></div></div></div>`);
};
