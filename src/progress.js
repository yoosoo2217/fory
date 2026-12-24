// 진행 상황: 깬 단계, 아이 이름, 꽃 가게 (이 기기 브라우저에만 저장)
import {isOpen} from './engine.js';
import {ITEMS, MS, S} from './data.js';

// ---------- 진행 상태 (브라우저에 저장) ----------
export let done;
// 2026-12 꽃 11개로 단계 번호가 바뀌어서 예전 기록(pori-done)은 안 읽음
try { done = new Set(JSON.parse(localStorage.getItem('pori-done-v2') || '[]')); } catch (e) { done = new Set(); }
export const save = () => { try { localStorage.setItem('pori-done-v2', JSON.stringify([...done])); } catch (e) {} };
// ---------- 아이 이름: 포리와 토끼가 아이를 불러 줌 (이 기기에만 저장) ----------
// null = 아직 안 물어봄, '' = 건너뜀
export let kid = null;
try { kid = localStorage.getItem('pori-name'); } catch (e) {}
export let shop = {own: [], wear: []};
try { shop = {...shop, ...JSON.parse(localStorage.getItem('pori-shop-v1') || '{}')}; } catch (e) {}
export const saveShop = () => { try { localStorage.setItem('pori-shop-v1', JSON.stringify(shop)); } catch (e) {} };
// 씨앗: 처음 깬 단계마다 1개, 산 물건 값만큼 줄어듦
export const seeds = () => Math.max(0, done.size - ITEMS.filter(t => shop.own.includes(t.id)).reduce((n, t) => n + t.price, 0));
export const idx = id => S.findIndex(s => s.id === id);
export const open = i => isOpen(S, done, i);
export const petals = m => S.filter(s => s.mission === m && done.has(s.id)).length;
export const bloomed = () => MS.filter(m => petals(m) === 4).length;
export const curIndex = () => { const i = S.findIndex(s => !done.has(s.id)); return i < 0 ? S.length - 1 : i; };
export const missionOpen = m => open(S.findIndex(s => s.mission === m));
// ---------- 중간 저장: 단계마다 쌓던 블록(pori-draft-v1), 코딩 놀이터에서 창을 닫았으면 그 단계(pori-last) ----------
let drafts = {};
try { const d = JSON.parse(localStorage.getItem('pori-draft-v1')); if (d && typeof d === 'object' && !Array.isArray(d)) drafts = d; } catch (e) {}
export const draftOf = id => drafts[id];
export function saveDraft(id, prog) {
  if (prog.length) drafts[id] = prog; else delete drafts[id];
  try { localStorage.setItem('pori-draft-v1', JSON.stringify(drafts)); } catch (e) {}
}
export function setLast(id) { try { if (id) localStorage.setItem('pori-last', id); else localStorage.removeItem('pori-last'); } catch (e) {} }
export const lastStage = () => { try { return idx(localStorage.getItem('pori-last')); } catch (e) { return -1; } };
// 이어하기 코드로 받은 진행을 더함 (이 기기 기록은 지우지 않음, 입은 장식만 코드 쪽으로)
// 이어하기 코드로 이 기기의 기록을 통째로 바꾼다 (한 기기를 여러 아이가 쓰면 기록이 섞이지 않게)
export function applyCode(r) {
  done.clear(); r.done.forEach(id => done.add(id)); save();
  shop = {own: [...r.own], wear: [...r.wear]}; saveShop();
  drafts = {}; try { ['pori-draft-v1', 'pori-last'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
  setKid(r.name || '');
}
export function setKid(v) {
  kid = v;
  try { localStorage.setItem('pori-name', kid); } catch (e) {}
}
export function resetProgress() {
  done.clear(); save(); shop = {own: [], wear: []}; saveShop(); kid = null; drafts = {}; try { ['pori-name', 'pori-draft-v1', 'pori-last'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
}
