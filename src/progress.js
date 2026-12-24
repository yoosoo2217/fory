// 진행 상황: 아이별로 깬 단계, 이름, 꽃 가게, 중간 저장 (이 기기 브라우저에만 저장)
import {isOpen} from './engine.js';
import {ITEMS, MS, S} from './data.js';

const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const json = (k, d) => { try { return JSON.parse(get(k)) ?? d; } catch (e) { return d; } };

// ---------- 아이 고르기: 이 기기를 쓰는 아이 목록 [{id, name}] (pori-kids-v1), 마지막에 고른 아이 (pori-kid-cur) ----------
// 아이마다 기록 키 뒤에 아이 id 를 붙여 따로 저장: pori-done-v2:k1, pori-shop-v1:k1, pori-draft-v1:k1, pori-last:k1
const PER_KID = ['pori-done-v2', 'pori-shop-v1', 'pori-draft-v1', 'pori-last'];
let list = json('pori-kids-v1', []);
if (!Array.isArray(list)) list = [];
// 아이 고르기 전에 쓰던 기록(키에 아이 id 없음)은 첫 번째 아이로 옮김
if (!list.length && (get('pori-name') !== null || PER_KID.some(k => get(k) !== null))) {
  list = [{id: 'k1', name: get('pori-name') || ''}];
  PER_KID.forEach(k => { const v = get(k); if (v !== null) put(`${k}:k1`, v); put(k, null); });
  put('pori-name', null); put('pori-kids-v1', JSON.stringify(list)); put('pori-kid-cur', 'k1');
}
let cur = null;
const key = k => `${k}:${cur}`;
const putMine = (k, v) => { if (cur) put(key(k), v); };
export const kids = () => list.map(k => ({...k, petals: (json(`pori-done-v2:${k.id}`, []) || []).length}));

// ---------- 지금 고른 아이의 기록 ----------
export const done = new Set();
// 2026-12 꽃 11개로 단계 번호가 바뀌어서 예전 기록(pori-done)은 안 읽음
export const save = () => putMine('pori-done-v2', JSON.stringify([...done]));
// 아이 이름: 포리와 토끼가 아이를 불러 줌. null = 아직 아이를 안 고름, '' = 이름 없이 시작
export let kid = null;
export let shop = {own: [], wear: []};
export const saveShop = () => putMine('pori-shop-v1', JSON.stringify(shop));
let drafts = {};

export function useKid(id) {
  const k = list.find(k => k.id === id);
  if (!k) return false;
  cur = id; put('pori-kid-cur', id); kid = k.name;
  done.clear(); const d = json(key('pori-done-v2'), []); if (Array.isArray(d)) d.forEach(x => done.add(x));
  shop = {own: [], wear: [], ...json(key('pori-shop-v1'), {})};
  const dr = json(key('pori-draft-v1'), {}); drafts = dr && typeof dr === 'object' && !Array.isArray(dr) ? dr : {};
  return true;
}
// shortcut: 아이 수 제한·지우기 없음. 교실에서 카드가 너무 많아지면 지우기 추가
export function addKid(name) {
  const id = 'k' + Date.now().toString(36);
  list.push({id, name}); put('pori-kids-v1', JSON.stringify(list));
  useKid(id);
}
useKid(get('pori-kid-cur'));

// 씨앗: 처음 깬 단계마다 1개, 산 물건 값만큼 줄어듦
export const seeds = () => Math.max(0, done.size - ITEMS.filter(t => shop.own.includes(t.id)).reduce((n, t) => n + t.price, 0));
export const idx = id => S.findIndex(s => s.id === id);
export const open = i => isOpen(S, done, i);
export const petals = m => S.filter(s => s.mission === m && done.has(s.id)).length;
export const bloomed = () => MS.filter(m => petals(m) === 4).length;
export const curIndex = () => { const i = S.findIndex(s => !done.has(s.id)); return i < 0 ? S.length - 1 : i; };
export const missionOpen = m => open(S.findIndex(s => s.mission === m));
// ---------- 중간 저장: 단계마다 쌓던 블록(pori-draft-v1), 코딩 놀이터에서 창을 닫았으면 그 단계(pori-last) ----------
export const draftOf = id => drafts[id];
export function saveDraft(id, prog) {
  if (prog.length) drafts[id] = prog; else delete drafts[id];
  putMine('pori-draft-v1', JSON.stringify(drafts));
}
export const setLast = id => putMine('pori-last', id || null);
export const lastStage = () => cur ? idx(get(key('pori-last'))) : -1;
// 이어하기 코드로 이 기기의 기록을 통째로 바꾼다 (한 기기를 여러 아이가 쓰면 기록이 섞이지 않게)
export function applyCode(r) {
  done.clear(); r.done.forEach(id => done.add(id)); save();
  shop = {own: [...r.own], wear: [...r.wear]}; saveShop();
  drafts = {}; putMine('pori-draft-v1', null); putMine('pori-last', null);
  setKid(r.name || '');
}
// 한 번만 보여 주는 안내(예: 포리의 집에서 이어하기 코드 소개)를 아이마다 기억
export const seenTip = t => get(key(`pori-tip-${t}`)) === '1';
export const markTip = t => putMine(`pori-tip-${t}`, '1');
// 지금 아이의 이름 바꾸기
export function setKid(v) {
  kid = v;
  const k = list.find(k => k.id === cur);
  if (k) { k.name = v; put('pori-kids-v1', JSON.stringify(list)); }
}
// 처음부터 다시 하기: 지금 아이의 기록만 지움 (아이 카드와 이름은 남김)
export function resetProgress() {
  done.clear(); save(); shop = {own: [], wear: []}; saveShop(); drafts = {}; putMine('pori-draft-v1', null); putMine('pori-last', null);
}
