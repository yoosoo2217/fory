// 게임 규칙: 화면 코드 없이 계산만 한다 (tests/engine.test.js 에서 그대로 검사)
// 단계(st): {grid, start:[x,y], dir, goal:[x,y], trees:[[x,y]...], blocks:['F','L','R','REP']}
// 명령(prog): [{c:'F'|'L'|'R'} | {c:'REP', n, body:[{c}...]}]

export const DIR = [[0,-1],[1,0],[0,1],[-1,0]]; // N, E, S, W

// 블록 개수: 반복 블록 1개 + 그 안의 블록 하나하나
export const count = prog => prog.reduce((n, b) => n + 1 + (b.body ? b.body.length : 0), 0);

// 반복은 펼쳐서 한 줄로. ref 는 화면에서 그 블록의 id
export function expand(prog) {
  const out = [];
  prog.forEach((b, i) => {
    if (b.c !== 'REP') return out.push({c: b.c, ref: 'b' + i});
    for (let k = 0; k < b.n; k++) b.body.forEach((x, j) => out.push({c: x.c, ref: `b${i}-${j}`, loop: 'b' + i, it: k + 1}));
  });
  return out;
}

// 한 걸음 계산. r: 'ok' | 'out' | 'tree' | 'goal'
export function step(st, p, c) {
  if (c === 'L') return {...p, dir: (p.dir + 3) % 4, turn: p.turn - 1, r: 'ok'};
  if (c === 'R') return {...p, dir: (p.dir + 1) % 4, turn: p.turn + 1, r: 'ok'};
  const x = p.x + DIR[p.dir][0], y = p.y + DIR[p.dir][1];
  if (x < 0 || y < 0 || x >= st.grid || y >= st.grid) return {...p, r: 'out'};
  if (st.trees.some(([a, b]) => a === x && b === y)) return {...p, r: 'tree'};
  return {...p, x, y, r: x === st.goal[0] && y === st.goal[1] ? 'goal' : 'ok'};
}

// 명령을 처음부터 실행한 기록. 꽃에 닿거나 막히면 거기서 멈춤 (마지막 next.r 이 'ok' 면 블록이 모자란 것)
export function simulate(st, start, prog) {
  const trace = [];
  let p = start;
  for (const cmd of expand(prog)) {
    const next = step(st, p, cmd.c);
    trace.push({cmd, next});
    if (next.r !== 'ok') break;
    p = next;
  }
  return trace;
}

// 꽃까지 가는 가장 짧은 명령 줄 (이 단계에서 쓸 수 있는 돌기만 씀). 못 가면 []
export function solve(st) {
  const k = (x, y, d) => x + ',' + y + ',' + d, q = [[st.start[0], st.start[1], st.dir, []]], seen = new Set([k(st.start[0], st.start[1], st.dir)]);
  while (q.length) {
    const [x, y, d, p] = q.shift();
    for (const c of ['F', 'L', 'R'].filter(c => st.blocks.includes(c))) {
      const n = step(st, {x, y, dir: d, turn: 0}, c);
      if (n.r === 'out' || n.r === 'tree') continue;
      if (n.r === 'goal') return [...p, c];
      if (!seen.has(k(n.x, n.y, n.dir))) { seen.add(k(n.x, n.y, n.dir)); q.push([n.x, n.y, n.dir, [...p, c]]); }
    }
  }
  return [];
}

// 저장해 둔 블록을 다시 쓸 수 있는지 검사: 모양이 맞고, 이 단계에서 쓸 수 있는 블록이고, 블록 제한 안이어야 함.
// 하나라도 어긋나면(단계를 고쳤거나 저장이 깨짐) 빈 줄로 시작
export function cleanProg(st, saved) {
  const allowed = b => b && typeof b === 'object' && st.blocks.includes(b.c);
  const ok = b => allowed(b) && (b.c !== 'REP' || (Number.isInteger(b.n) && b.n >= 2 && b.n <= 9 && Array.isArray(b.body) && b.body.every(x => allowed(x) && x.c !== 'REP')));
  if (!Array.isArray(saved) || !saved.every(ok) || (st.blockLimit && count(saved) > st.blockLimit)) return [];
  return saved.map(b => b.c === 'REP' ? {c: 'REP', n: b.n, body: b.body.map(x => ({c: x.c})), open: b.open === true} : {c: b.c});
}

// 단계 잠금: 첫 단계는 늘 열림, 나머지는 바로 앞 단계를 깨야 열림
export const isOpen = (stages, done, i) => i === 0 || done.has(stages[i - 1].id);
