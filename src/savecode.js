// 이어하기 코드: 진행 상황을 6글자(예: K7Q-M2X)에 담아 다른 기기로 옮긴다. 서버 없이.
// 아이 이름은 코드 앞에 글자 그대로 붙인다(예: 지민 K7Q-M2X). 이름은 오타 검사 안 함
// 담는 것(24비트): 형식 번호 2비트 | 앞에서부터 깬 단계 수 6비트 | 산 장식 8비트 | 입은 장식 8비트
// 뒤에 오타 검사 6비트(나머지 61)를 붙여 30비트 = 32진법 6글자
// shortcut: 단계는 "앞에서부터 몇 개 깼는지"만 담음(단계는 순서대로만 열리므로 보통 같음). 장식 8개, 단계 63개까지. 넘으면 형식 번호를 올려 새 형식 추가

const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // 헷갈리는 I L O U 는 안 씀
const VERSION = 1;

export function makeCode(stages, done, items, own, wear) {
  let n = 0;
  while (n < stages.length && done.has(stages[n].id)) n++;
  const bits = ids => items.reduce((b, t, k) => ids.includes(t.id) ? b | (1 << k) : b, 0);
  const x = ((VERSION * 64 + n) * 256 + bits(own)) * 256 + bits(wear);
  let v = x * 64 + x % 61, s = '';
  for (let k = 0; k < 6; k++) { s = ABC[v % 32] + s; v = Math.floor(v / 32); }
  return s.slice(0, 3) + '-' + s.slice(3);
}

// '지민 K7Q-M2X' → {name: '지민', code: 'K7Q-M2X'}. 코드는 맨 뒤 영문·숫자 6글자, 그 앞은 이름
export function splitName(text) {
  const m = String(text).trim().match(/^(.*?)[\s·-]*([0-9A-Za-z]{3}[\s-]*[0-9A-Za-z]{3})$/);
  if (!m) return {name: '', code: String(text)};
  return {name: m[1].replace(/\s+/g, ' ').trim().slice(0, 8), code: m[2]};
}

// 틀렸으면 null. 맞으면 {done, own, wear} (모두 id 목록)
export function readCode(code, stages, items) {
  const s = String(code).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (s.length !== 6) return null;
  let v = 0;
  for (const ch of s) { const d = ABC.indexOf(ch); if (d < 0) return null; v = v * 32 + d; }
  const x = Math.floor(v / 64);
  if (x % 61 !== v % 64) return null;
  const wear = x % 256, own = Math.floor(x / 256) % 256, n = Math.floor(x / 65536) % 64, ver = Math.floor(x / 4194304);
  if (ver !== VERSION || n > stages.length || own >= 1 << items.length || (wear & ~own)) return null;
  const ids = b => items.filter((t, k) => b & (1 << k)).map(t => t.id);
  return {done: stages.slice(0, n).map(s => s.id), own: ids(own), wear: ids(wear)};
}
