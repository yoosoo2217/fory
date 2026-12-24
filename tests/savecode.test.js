// 실행: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/stages.json' with { type: 'json' };
import { makeCode, readCode, splitName } from '../src/savecode.js';

const S = data.stages;
const ITEMS = ['g-ribbon', 'g-hat', 'g-scarf', 'g-bag', 'r-ribbon', 'r-crown', 'r-scarf', 'r-vest'].map(id => ({id}));
const first = n => new Set(S.slice(0, n).map(s => s.id));

test('코드는 6글자(가운데 -)이고, 다시 읽으면 그대로 돌아온다', () => {
  for (const [n, own, wear] of [[0, [], []], [7, ['g-hat'], ['g-hat']], [S.length, ITEMS.map(t => t.id), ['g-ribbon', 'r-vest']]]) {
    const code = makeCode(S, first(n), ITEMS, own, wear);
    assert.match(code, /^[0-9A-Z]{3}-[0-9A-Z]{3}$/);
    assert.deepEqual(readCode(code, S, ITEMS), {done: S.slice(0, n).map(s => s.id), own, wear});
  }
});

test('소문자, 빈칸, O/I/L 을 섞어 써도 읽힌다', () => {
  const code = makeCode(S, first(12), ITEMS, ['g-bag'], []);
  const messy = ' ' + code.toLowerCase().replace('-', ' ').replace(/0/g, 'o').replace(/1/g, 'l') + ' ';
  assert.deepEqual(readCode(messy, S, ITEMS), readCode(code, S, ITEMS));
});

test('한 글자만 틀려도 대부분 알아챈다', () => {
  const code = makeCode(S, first(20), ITEMS, ['g-hat', 'r-crown'], ['r-crown']).replace('-', '');
  const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  let caught = 0, total = 0;
  for (let k = 0; k < 6; k++) for (const ch of ABC) {
    if (ch === code[k]) continue;
    total++;
    if (readCode(code.slice(0, k) + ch + code.slice(k + 1), S, ITEMS) === null) caught++;
  }
  assert.ok(caught / total > 0.95, `${caught}/${total}`);
});

test('이상한 코드는 null', () => {
  for (const bad of ['', 'ABC', 'ABC-DEFG', 'UUU-UUU', '###-###', null, undefined]) assert.equal(readCode(bad, S, ITEMS), null);
});

test('앞에서부터 깬 단계만 담는다 (중간이 빠지면 거기까지)', () => {
  const done = first(5); done.add(S[9].id);
  assert.deepEqual(readCode(makeCode(S, done, ITEMS, [], []), S, ITEMS).done, S.slice(0, 5).map(s => s.id));
});

test('이름이 앞에 붙어도 코드와 이름을 나눠 읽는다', () => {
  assert.deepEqual(splitName('지민 8RH-05V'), {name: '지민', code: '8RH-05V'});
  assert.deepEqual(splitName('  하 나  8rh 05v '), {name: '하 나', code: '8rh 05v'});
  assert.deepEqual(splitName('Amy8RH05V'), {name: 'Amy', code: '8RH05V'});
  assert.deepEqual(splitName('8RH-05V'), {name: '', code: '8RH-05V'});
  assert.equal(splitName('아주아주긴이름입니다요 8RH-05V').name.length, 8);
  assert.equal(splitName('지민').name, '');
});
