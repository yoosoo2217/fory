// 게임 데이터: 꽃·단계는 data/stages.json 에서, 블록 모양과 꽃 가게 물건은 여기서
import data from '../data/stages.json';

export const S = data.stages, M = data.missions;
export const N = Object.keys(M).length, MS = Object.keys(M).map(Number);
export const pad = m => String(m).padStart(2, '0');
export const B = {
  F:   {label:'앞으로', bg:'#2A7D3A', bd:'#1D4D27', fg:'#FFFFFF', d:'M17 28 V8 M8 16 L17 7 L26 16'},
  L:   {label:'왼쪽으로 돌기', bg:'#2F62B8', bd:'#1B3A78', fg:'#FFFFFF', d:'M26 27 V16 H9 M15 9 L8 16 L15 23'},
  R:   {label:'오른쪽으로 돌기', bg:'#F2C230', bd:'#8A6A00', fg:'#1E2B3C', d:'M8 27 V16 H25 M19 9 L26 16 L19 23'},
  REP: {label:'반복', bg:'#7B5EA7', bd:'#4A3270', fg:'#FFFFFF', d:'M27 17 a10 10 0 1 1 -3 -7.1 M27 5 V11 H21'}
};
// ---------- 꽃 가게 물건: 포리(g)·토끼(r) 장식 ----------
// at = 캐릭터 그림(viewBox) 안에서 [가운데 x, 가운데 y, 너비]. svg가 있으면 오린 그림 대신 몸에 맞게 그린 모양을 씀. 같은 slot은 하나만 입음
export const ITEMS = [
  {id: 'g-ribbon', who: 'g', slot: 'head', name: '노란 리본', price: 3, v: '달아', at: [55, 26, 28]},
  {id: 'g-hat', who: 'g', slot: 'head', name: '밀짚모자', price: 5, v: '씌워', at: [40, 21, 62]},
  {id: 'g-scarf', who: 'g', slot: 'neck', name: '분홍 목도리', price: 4, v: '둘러', at: [40, 76, 32]},
  {id: 'g-bag', who: 'g', slot: 'hand', name: '꽃 가방', price: 6, v: '들려', at: [66, 86, 22]},
  {id: 'r-ribbon', who: 'r', slot: 'head', name: '분홍 리본', price: 3, v: '달아', at: [20, 21, 18]},
  {id: 'r-crown', who: 'r', slot: 'head', name: '꽃 화관', price: 5, v: '씌워', at: [19, 22, 24]},
  {id: 'r-scarf', who: 'r', slot: 'neck', name: '하늘 목도리', price: 4, v: '둘러', svg: '<g filter="url(#crayon)"><path d="M33 31.5 Q29.5 40 21.5 45.8" fill="none" stroke="#6F9FD0" stroke-width="8.4" stroke-linecap="round"/><path d="M33 31.5 Q29.5 40 21.5 45.8" fill="none" stroke="#B9DAF2" stroke-width="5.6" stroke-linecap="round"/><path d="M30.6 34.4 l1.8 1.2 M28.4 38.6 l1.9 1 M25.6 42 l1.6 1.4" stroke="#8DB8E2" stroke-width="1.1" stroke-linecap="round"/><path d="M23.6 44.2 L20.2 55 L26.2 55.4 L27.4 45.4 Z" fill="#B9DAF2" stroke="#6F9FD0" stroke-width="1.6" stroke-linejoin="round"/><path d="M20.9 55.2 v2.2 M22.7 55.3 v2.2 M24.5 55.4 v2.2 M26.1 55.4 v2" stroke="#6F9FD0" stroke-width="1.1" stroke-linecap="round"/><g fill="#FFFFFF" stroke="#6F9FD0" stroke-width=".5"><circle cx="23.6" cy="49.4" r="1.1"/><circle cx="25.2" cy="50.6" r="1.1"/><circle cx="24.6" cy="52.4" r="1.1"/><circle cx="22.6" cy="52.4" r="1.1"/><circle cx="22" cy="50.6" r="1.1"/></g><circle cx="23.6" cy="51" r=".85" fill="#F2C230"/></g>'},
  {id: 'r-vest', who: 'r', slot: 'body', name: '노란 조끼', price: 6, v: '입혀', svg: '<defs><mask id="rvm"><ellipse cx="33" cy="43" rx="16.4" ry="11.4" fill="#fff"/><circle cx="19" cy="32" r="12.8" fill="#000"/></mask></defs><g filter="url(#crayon)"><g mask="url(#rvm)"><path d="M10 28 H39 Q44.5 43 40.5 58 H10 Z" fill="#F7D97A"/><path d="M39 28 Q44.5 43 40.5 58" fill="none" stroke="#C9961A" stroke-width="2.2"/><path d="M29.5 31 Q27.5 44 30 57" fill="none" stroke="#C9961A" stroke-width="1.5"/><path d="M10 51.5 Q25 55 41 51" fill="none" stroke="#E8BE52" stroke-width="2.4"/></g><circle cx="31.6" cy="38.5" r="1.5" fill="#A8741A"/><circle cx="32" cy="45" r="1.5" fill="#A8741A"/><g fill="#FFFFFF" stroke="#C9961A" stroke-width=".6"><circle cx="36.6" cy="46" r="1.3"/><circle cx="38.6" cy="47.4" r="1.3"/><circle cx="37.8" cy="49.6" r="1.3"/><circle cx="35.4" cy="49.6" r="1.3"/><circle cx="34.6" cy="47.4" r="1.3"/></g><circle cx="36.6" cy="48" r="1" fill="#F2C230"/></g>'}
];
export const Z = {body: 0, neck: 1, hand: 2, head: 3};
