// 실행: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/stages.json' with { type: 'json' };
import { count, expand, step, simulate, solve, isOpen, cleanProg } from '../src/engine.js';

const S = data.stages;
const startOf = st => ({x: st.start[0], y: st.start[1], dir: st.dir, turn: st.dir});
const end = trace => trace.at(-1).next.r;
// 3×3 판: 포리는 왼쪽 아래(0,2)에서 위를 봄, 꽃은 (0,0), 나무는 (1,2)
const tiny = {grid: 3, start: [0, 2], dir: 0, goal: [0, 0], trees: [[1, 2]], blocks: ['F', 'L', 'R', 'REP']};
const F = {c: 'F'}, L = {c: 'L'}, R = {c: 'R'};

test(`${S.length}단계 모두 꽃까지 가는 길이 있다`, () => {
  for (const st of S) {
    const path = solve(st);
    assert.ok(path.length, `${st.id} 풀 수 없음`);
    assert.equal(end(simulate(st, startOf(st), path.map(c => ({c})))), 'goal', st.id);
  }
});

test('힌트 길은 그 단계에서 쓸 수 있는 블록만 쓴다', () => {
  for (const st of S) for (const c of solve(st)) assert.ok(st.blocks.includes(c), `${st.id} 에 없는 블록 ${c}`);
});

test('블록 제한이 있는 단계는 제한 안에서 풀 수 있다', () => {
  for (const st of S.filter(s => s.blockLimit)) assert.ok(st.solutionBlocks <= st.blockLimit, st.id);
});

test('숲 밖으로 나가면 out 으로 멈춘다', () => {
  const t = simulate(tiny, startOf(tiny), [L, F, F]);
  assert.equal(t.length, 2);
  assert.equal(end(t), 'out');
});

test('나무 칸으로 가면 tree 로 멈추고 제자리에 있다', () => {
  const t = simulate(tiny, startOf(tiny), [R, F, F]);
  assert.equal(end(t), 'tree');
  assert.deepEqual([t.at(-1).next.x, t.at(-1).next.y], [0, 2]);
});

test('꽃에 닿으면 남은 명령은 실행하지 않는다', () => {
  const t = simulate(tiny, startOf(tiny), [F, F, F, R, F]);
  assert.equal(t.length, 2);
  assert.equal(end(t), 'goal');
});

test('블록이 모자라면 마지막 결과가 ok 다 (꽃에 못 감)', () => {
  assert.equal(end(simulate(tiny, startOf(tiny), [F])), 'ok');
});

test('반복은 정한 횟수만큼 안의 블록을 차례로 되풀이한다', () => {
  const list = expand([F, {c: 'REP', n: 3, body: [F, R]}]);
  assert.deepEqual(list.map(x => x.c).join(''), 'FFRFRFR');
  assert.deepEqual(list.slice(1).map(x => x.it), [1, 1, 2, 2, 3, 3]);
  assert.equal(list[2].ref, 'b1-1');
});

test('블록 개수는 반복 블록 1개 + 안의 블록을 센다 (반복 횟수와 상관없음)', () => {
  assert.equal(count([F, {c: 'REP', n: 9, body: [F, R]}, L]), 5);
  assert.equal(count([]), 0);
});

test('돌기는 방향만 바꾸고 자리는 그대로다', () => {
  const p = step(tiny, startOf(tiny), 'R');
  assert.deepEqual([p.x, p.y, p.dir, p.r], [0, 2, 1, 'ok']);
  assert.equal(step(tiny, p, 'L').dir, 0);
});

test('잠긴 단계: 첫 단계만 열려 있고, 앞 단계를 깨면 다음이 열린다', () => {
  const done = new Set();
  assert.equal(isOpen(S, done, 0), true);
  assert.equal(isOpen(S, done, 1), false);
  done.add(S[0].id);
  assert.equal(isOpen(S, done, 1), true);
  assert.equal(isOpen(S, done, 2), false);
});

test('중간 저장한 블록: 맞는 것만 되살리고, 이상하면 빈 줄로 시작한다', () => {
  const rep = {c: 'REP', n: 3, body: [F, R], open: true};
  assert.deepEqual(cleanProg(tiny, [F, rep, L]), [F, rep, L]);
  assert.deepEqual(cleanProg(tiny, [{c: 'F', junk: 1}]), [F]);                     // 쓸데없는 값은 버림
  assert.deepEqual(cleanProg({...tiny, blocks: ['F', 'R']}, [F, L]), []);           // 이 단계에 없는 블록
  assert.deepEqual(cleanProg({...tiny, blockLimit: 2}, [F, F, F]), []);             // 블록 제한 넘음
  assert.deepEqual(cleanProg(tiny, [{c: 'REP', n: 1, body: [F]}]), []);            // 반복 횟수는 2~9
  assert.deepEqual(cleanProg(tiny, [{c: 'REP', n: 2, body: [rep]}]), []);          // 반복 안에 반복 없음
  for (const bad of [undefined, null, 'F', {}, [null], [{c: 'X'}]]) assert.deepEqual(cleanProg(tiny, bad), []);
});
