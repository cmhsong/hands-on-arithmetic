'use strict';
/* 만지며 배우는 사칙연산 — 구체물 조작 · 문제 자동 생성 · A4 학습지 */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));

const UNITS = [10000, 1000, 100, 10, 1];
const PLACE = { 1: '일', 10: '십', 100: '백', 1000: '천', 10000: '만' };
const OPS = {
  add: { sym: '+', name: '덧셈', say: '더하기' },
  sub: { sym: '−', name: '뺄셈', say: '빼기' },
  mul: { sym: '×', name: '곱셈', say: '곱하기' },
  div: { sym: '÷', name: '나눗셈', say: '나누기' },
  bond: { sym: '∧', name: '가르기·모으기', say: '' },
};
const OPT = {
  add: ['받아올림', [['no', '없음'], ['yes', '있음'], ['mix', '섞어서']]],
  sub: ['받아내림', [['no', '없음'], ['yes', '있음'], ['mix', '섞어서']]],
  mul: ['올림', [['no', '없음'], ['yes', '있음'], ['mix', '섞어서']]],
  div: ['나머지', [['no', '없음'], ['yes', '있음'], ['mix', '섞어서']]],
  bond: ['종류', [['no', '가르기'], ['yes', '모으기'], ['mix', '섞어서']]],
};
const LEVELS = [[1, '한 자리<small>7</small>'], [2, '두 자리<small>35</small>'], [3, '세 자리<small>248</small>'], [4, '네 자리<small>1326</small>']];
const KINDS = [['obj', '물건'], ['block', '수모형'], ['money', '돈']];
const THING_GROUPS = [
  ['과일·채소', [['1f34e', '사과'], ['1f353', '딸기'], ['1f34a', '귤'], ['1f34c', '바나나'], ['1f347', '포도'], ['1f349', '수박'], ['1f351', '복숭아'], ['1f352', '체리'], ['1f955', '당근']]],
  ['간식', [['1f36a', '과자'], ['1f36c', '사탕'], ['1f369', '도넛'], ['1f9c1', '컵케이크'], ['1f35e', '빵'], ['1f95a', '달걀']]],
  ['물건', [['1f4d5', '책'], ['270f', '연필'], ['26bd', '축구공'], ['1f3c0', '농구공'], ['1f388', '풍선'], ['1f9f8', '곰 인형'], ['1f697', '자동차'], ['1f511', '열쇠']]],
  ['동물·자연', [['1f425', '병아리'], ['1f41f', '물고기'], ['1f436', '강아지'], ['1f431', '고양이'], ['1f33c', '꽃'], ['1f340', '클로버']]],
  ['도형', [['1f535', '동그라미'], ['1f53a', '세모'], ['1f7e9', '네모'], ['1f536', '마름모'], ['2764', '하트'], ['2b50', '별'], ['1f7e3', '보라 동그라미']]],
];
const THINGS = THING_GROUPS.flatMap(g => g[1]);
const thingName = c => (THINGS.find(t => t[0] === c) || ['', '물건'])[1];
/* 수를 일, 이, 삼 … 방식(한자어 수)으로 읽기 */
function sino(n) {
  if (n === 0) return '영';
  const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], U = [[10000, '만'], [1000, '천'], [100, '백'], [10, '십']];
  let s = '';
  for (const [u, name] of U) { const d = Math.floor(n / u); n %= u; if (d) s += (d > 1 ? sino(d) : '') + name; }
  return s + D[n];
}

const IC = {
  vol: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  mute: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
  edit: '<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  fresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  back: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  set: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  del: '<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ───────── 설정 ───────── */
const KEY = 'sachik-v1';
const FS = [0.9, 1, 1.2, 1.45], ZM = [14, 16, 18.5, 21.5], RATES = [[0.7, '느리게'], [0.9, '보통'], [1.1, '빠르게']];
const S = Object.assign({
  op: 'add', level: 1, opt: { add: 'no', sub: 'no', mul: 'mix', div: 'no', bond: 'mix' },
  kind: 'obj', thing: 'mix', fs: 1, zm: 1, voice: true, rate: 0.9,
}, load());
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 저장 못 해도 계속 */ } }
function applyView() {
  document.documentElement.style.fontSize = ZM[S.zm] + 'px';
  document.documentElement.style.setProperty('--fs', FS[S.fs]);
}

/* ───────── 목소리 ───────── */
const Voice = {
  v: null,
  init() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang));
      this.v = vs.find(v => /Natural|Google|Online/i.test(v.name)) || vs[0] || null;
    };
    pick(); speechSynthesis.addEventListener('voiceschanged', pick);
  },
  say(t) {
    if (!S.voice || !t || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ko-KR'; if (this.v) u.voice = this.v; u.rate = S.rate;
    speechSynthesis.speak(u);
  },
};
const say = t => Voice.say(t);

/* ───────── 수·말 도우미 ───────── */
const dig = (n, u) => Math.floor(n / u) % 10;
const dsum = n => String(n).split('').reduce((s, d) => s + +d, 0);
const bat = n => [1, 1, 0, 1, 0, 0, 1, 1, 1, 0][n % 10] === 1;       // 받침이 있는가
const josa = (n, a, b) => bat(n) ? a : b;
const ro = n => [0, 3, 6].includes(n % 10) ? '으로' : '로';
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function carryAdd(a, b) { let c = 0; while (a || b) { if (a % 10 + b % 10 + c > 9) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; }
function borrow(a, b) { while (a || b) { if (a % 10 < b % 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; }
function carryMul(a, b) { while (a) { if (a % 10 * b > 9) return true; a = Math.floor(a / 10); } return false; }

/* ───────── 문제 자동 생성 ───────── */
function gen(op, L, opt, r = Math.random, cap = 9) {
  const R = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const lo = L === 1 ? 1 : 10 ** (L - 1), hi = 10 ** L - 1;
  const fit = (flag) => opt === 'mix' || (opt === 'yes') === flag;
  let last = null;
  for (let i = 0; i < 4000; i++) {
    let p = null;
    if (op === 'add') {
      const a = R(lo, hi), b = R(lo, hi);
      if (fit(carryAdd(a, b))) p = { op, a, b };
    } else if (op === 'sub') {
      if (L === 1) {
        const teen = opt === 'yes' || (opt === 'mix' && r() < 0.4);
        if (teen) { const a = R(11, 18); p = { op, a, b: R(a % 10 + 1, 9) }; }
        else { const a = R(2, 9); p = { op, a, b: R(1, a - 1) }; }
      } else {
        let a = R(lo, hi), b = R(lo, hi);
        if (a === b) continue;
        if (a < b) [a, b] = [b, a];
        if (fit(borrow(a, b))) p = { op, a, b };
      }
    } else if (op === 'mul') {
      const a = L === 1 ? R(2, 9) : R(lo, hi), b = R(2, Math.max(2, cap));
      if (L === 1 || fit(carryMul(a, b))) p = { op, a, b };
    } else if (op === 'div') {
      const b = L === 1 ? R(2, 4) : R(2, 9);
      const rem = opt === 'yes' || (opt === 'mix' && r() < 0.5);
      const qlo = Math.max(Math.ceil(lo / b), L === 1 && !rem ? 2 : 1), qhi = Math.floor(hi / b);
      if (qhi < qlo) continue;
      const a = R(qlo, qhi) * b + (rem ? R(1, b - 1) : 0);
      if (a >= lo && a <= hi) p = { op, a, b };
    } else {
      const a = L === 1 ? R(2, 10) : R(11, 20), b = R(1, a - 1);
      const t = opt === 'no' ? 'split' : opt === 'yes' ? 'merge' : (r() < 0.5 ? 'split' : 'merge');
      p = { op, a, b, t };
    }
    if (p) return p;
    last = p;
  }
  return last || { op, a: lo + 1, b: 1, t: 'split' };
}
function answers(p) {
  switch (p.op) {
    case 'add': return [p.a + p.b];
    case 'sub': return [p.a - p.b];
    case 'mul': return [p.a * p.b];
    case 'div': { const q = Math.floor(p.a / p.b), r = p.a % p.b; return r ? [q, r] : [q]; }
    default: return [p.t === 'split' ? p.a - p.b : p.a];
  }
}
function eqSay(p) {
  const { a, b } = p;
  if (p.op === 'bond') return p.t === 'split'
    ? `${a}${josa(a, '은', '는')} ${b}${josa(b, '과', '와')} 몇으로 가를 수 있을까요?`
    : `${b}${josa(b, '과', '와')} ${a - b}${josa(a - b, '을', '를')} 모으면 몇일까요?`;
  return `${a} ${OPS[p.op].say} ${b}${josa(b, '은', '는')} 얼마일까요?`;
}
function sentence(p) {
  const { a, b } = p, [x, r] = answers(p);
  switch (p.op) {
    case 'add': return `${a} 더하기 ${b}${josa(b, '은', '는')} ${x}`;
    case 'sub': return `${a} 빼기 ${b}${josa(b, '은', '는')} ${x}`;
    case 'mul': return `${a} 곱하기 ${b}${josa(b, '은', '는')} ${x}`;
    case 'div': return `${a} 나누기 ${b}${josa(b, '은', '는')} ${x}` + (r ? `, 나머지 ${r}` : '');
    default: return p.t === 'split'
      ? `${a}${josa(a, '은', '는')} ${b}${josa(b, '과', '와')} ${x}${ro(x)} 가를 수 있어요`
      : `${b}${josa(b, '과', '와')} ${a - b}${josa(a - b, '을', '를')} 모으면 ${x}`;
  }
}
function validate(op, a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return '숫자를 넣어 주세요.';
  if (op === 'bond') {
    if (a < 2 || a > 20) return '전체 수는 2부터 20까지 넣어 주세요.';
    if (b < 1 || b >= a) return '한쪽 수는 전체 수보다 작아야 해요.';
    return '';
  }
  if (a < 1 || a > 9999) return '앞의 수는 1부터 9999까지 넣어 주세요.';
  if (op === 'add' || op === 'sub') {
    if (b < 1 || b > 9999) return '뒤의 수는 1부터 9999까지 넣어 주세요.';
    if (op === 'sub' && b > a) return '빼는 수가 더 크면 안 돼요.';
  } else if (b < 1 || b > 9) return (op === 'mul' ? '곱하는 수' : '나누는 수') + '는 1부터 9까지 넣어 주세요.';
  return '';
}

/* ───────── 조각 ───────── */
let kindNow = 'obj', thingNow = '1f34e';
const pickThing = () => S.thing === 'mix' || !THINGS.some(t => t[0] === S.thing) ? THINGS[Math.floor(Math.random() * THINGS.length)][0] : S.thing;
function effKind(p) {
  if (p.op === 'bond') return 'obj';
  const mx = Math.max(p.a, p.op === 'add' ? p.a + p.b : p.op === 'mul' ? p.a * p.b : p.a);
  return S.kind === 'obj' && mx >= 100 ? 'block' : S.kind;
}
function pieceHTML(u, kind, thing = thingNow) {
  if (kind === 'obj') {
    const img = `<img src="vendor/twemoji/${thing}.svg" alt="" draggable="false">`;
    return `<i class="pc k-obj u${u}">${u === 1 ? img : img.repeat(10)}</i>`;
  }
  if (kind === 'money') return `<i class="pc k-money u${u}"><b>${u}</b></i>`;
  return `<i class="pc k-block u${u}">${u >= 1000 ? `<b>${u}</b>` : ''}</i>`;
}
function mkPiece(u) { const t = document.createElement('template'); t.innerHTML = pieceHTML(u, kindNow); return t.content.firstChild; }
const unitsFor = n => UNITS.filter(u => u <= n || u === 1);
function bundleSay(u) {
  if (kindNow === 'obj') return '열 개를 한 묶음으로 묶어요.';
  if (kindNow === 'money') return `${u}원 열 개를 ${u * 10}원 한 개로 바꿔요.`;
  return `${PLACE[u]} 모형 열 개를 ${PLACE[u * 10]} 모형 한 개로 바꿔요.`;
}
function splitSay(u) {
  if (kindNow === 'obj') return '한 묶음을 낱개 열 개로 풀어요.';
  if (kindNow === 'money') return `${u}원 한 개를 ${u / 10}원 열 개로 바꿔요.`;
  return `${PLACE[u]} 모형 한 개를 ${PLACE[u / 10]} 모형 열 개로 갈라요.`;
}
const bundleLabel = () => kindNow === 'money' ? '큰돈으로 바꾸기' : '10개 묶기';
const splitLabel = () => kindNow === 'money' ? '작은 돈으로 바꾸기' : kindNow === 'obj' ? '묶음 풀기' : '10개로 가르기';

/* ───────── 무대(구체물 판) ───────── */
const stage = $('#stage'), fx = $('#fx');
let Z = {}, ctrl = null, P = null, busy = false, solved = false, tries = 0, fields = [], active = 0, score = 0;
const DUR = 430, EASE = 'cubic-bezier(.2,.8,.2,1)';

function mat(id, units, { tag = '', cls = '', sign = '' } = {}) {
  const el = document.createElement('div');
  el.className = 'mat ' + cls; el.dataset.mat = id;
  el.innerHTML = `<div class="tag">${sign ? `<span class="sign">${sign}</span>` : ''}<span class="tagv">${tag}</span></div>` +
    `<div class="cells" style="--n:${units.length}">` + units.map(u =>
      `<div class="cell" data-z="${id}" data-u="${u}"><div class="chrow">${units.length > 1 ? `<span class="ch c${u}">${PLACE[u]}</span>` : ''}<span class="cnt">0</span></div><div class="pcs"></div></div>`).join('') + '</div>';
  const z = { id, el, units, n: {}, pcs: {}, cnt: {} };
  units.forEach(u => {
    const c = el.querySelector(`[data-u="${u}"]`);
    z.n[u] = 0; z.pcs[u] = c.querySelector('.pcs'); z.cnt[u] = c.querySelector('.cnt');
  });
  Z[id] = z; return el;
}
const elx = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const total = z => z.units.reduce((s, u) => s + u * z.n[u], 0);
const setTag = (z, t) => { z.el.querySelector('.tagv').textContent = t; };
function sync(z, u) { z.cnt[u].textContent = z.n[u]; z.pcs[u].classList.toggle('dense', z.n[u] > 20); }
function put(z, u, k = 1) {
  const els = [];
  for (let i = 0; i < k; i++) { const e = mkPiece(u); z.pcs[u].appendChild(e); els.push(e); }
  z.n[u] += k; sync(z, u); return els;
}
function fill(z, num) { const els = []; z.units.forEach(u => els.push(...put(z, u, u === z.units[0] ? Math.floor(num / u) : dig(num, u)))); return els; }

function flyFrom(el, r0, delay = 0, s0 = 1) {
  const r1 = el.getBoundingClientRect();
  const dx = r0.left + r0.width / 2 - (r1.left + r1.width / 2), dy = r0.top + r0.height / 2 - (r1.top + r1.height / 2);
  el.classList.add('fly');
  const a = el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s0})`, opacity: s0 < 1 ? 0.5 : 1 }, { transform: 'none', opacity: 1 }],
    { duration: DUR, easing: EASE, delay, fill: 'backwards' });
  return a.finished.catch(() => { }).then(() => el.classList.remove('fly'));
}
function popIn(els) {
  els.forEach((e, i) => e.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: 0.7 }, { transform: 'none' }],
    { duration: 320, delay: i * 22, fill: 'backwards', easing: 'ease-out' }));
}
/* 여러 조각을 한꺼번에 옮기기: 먼저 자리를 재고 → 옮기고 → 날아가는 모습 보여주기 */
function batch(moves, o = {}) {
  const pool = new Map(), picks = [];
  for (const m of moves) {
    const key = m.from + '|' + m.u;
    if (!pool.has(key)) pool.set(key, [...Z[m.from].pcs[m.u].children]);
    const arr = pool.get(key);
    let k = Math.min(m.k || 1, arr.length);
    while (k-- > 0) {
      let e;
      if (m.el && arr.includes(m.el)) { e = m.el; arr.splice(arr.indexOf(e), 1); } else e = arr.pop();
      picks.push({ e, m, r: e.getBoundingClientRect() });
    }
  }
  if (!picks.length) return Promise.resolve();
  if (o.origin) picks[0].r = o.origin;
  for (const { e, m } of picks) { Z[m.to].pcs[m.u].appendChild(e); Z[m.from].n[m.u]--; Z[m.to].n[m.u]++; }
  for (const m of moves) { sync(Z[m.from], m.u); sync(Z[m.to], m.u); }
  const st = o.stagger ?? Math.min(40, 700 / picks.length);
  return Promise.all(picks.map((p, i) => flyFrom(p.e, p.r, i * st)));
}
const move = (from, to, u, k = 1, o = {}) => batch([{ from, to, u, k, el: o.el }], o);

function ghost(el, fs, r0, r1, delay) {
  const g = el.cloneNode(true);
  g.style.cssText = `position:fixed;left:${r0.left}px;top:${r0.top}px;width:${r0.width}px;height:${r0.height}px;margin:0;font-size:${fs}`;
  fx.appendChild(g);
  const dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2), dy = r1.top + r1.height / 2 - (r0.top + r0.height / 2);
  g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: 0.2 }],
    { duration: DUR, easing: 'ease-in', delay, fill: 'both' }).finished.catch(() => { }).then(() => g.remove());
}
/* 10개 → 큰 것 1개 (모으기·묶기) */
function bundle(zid, u) {
  const z = Z[zid], U = u * 10;
  const olds = [...z.pcs[u].children].slice(-10);
  const fs = getComputedStyle(z.pcs[u]).fontSize, rs = olds.map(e => e.getBoundingClientRect());
  olds.forEach(e => e.remove()); z.n[u] -= 10; sync(z, u);
  const [ne] = put(z, U, 1), r1 = ne.getBoundingClientRect();
  olds.forEach((e, i) => ghost(e, fs, rs[i], r1, i * 28));
  ne.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.2)', opacity: 0, offset: 0.55 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.85 }, { transform: 'none', opacity: 1 }],
    { duration: DUR + 420, easing: 'ease-out' });
  return sleep(DUR + 440);
}
/* 큰 것 1개 → 10개 (가르기·풀기) */
function split(zid, u, o = {}) {
  const z = Z[zid], d = u / 10, els = [...z.pcs[u].children];
  const old = o.el && els.includes(o.el) ? o.el : els[els.length - 1];
  const r0 = old.getBoundingClientRect();
  old.remove(); z.n[u]--; sync(z, u);
  put(z, d, 10).forEach((e, i) => flyFrom(e, r0, i * 32, 0.35));
  return sleep(DUR + 330);
}

let sayTimer = 0;
function countSay(n, u = 1) {
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => say(sino(n)), 60);
}
async function act(fn, text) {
  if (busy) return; busy = true;
  if (text) say(text);
  try { await fn(); } finally { busy = false; }
  refresh();
}
const lowBundle = z => [...z.units].reverse().find(u => z.n[u] >= 10 && z.units.includes(u * 10));
const bundleStep = z => { const u = lowBundle(z); return u ? { kind: 'bundle', u, hint: [[z.id, u]], label: bundleLabel(), say: bundleSay(u), run: () => bundle(z.id, u) } : null; };
function tapSum(u) {
  const z = Z.S;
  if (z.n[u] >= 10 && z.units.includes(u * 10)) act(() => bundle('S', u), bundleSay(u));
}
const allMoves = (ids, to) => ids.flatMap(id => Z[id].units.filter(u => Z[id].n[u] > 0).map(u => ({ from: id, to, u, k: Z[id].n[u] })));
const bundleMsg = st => kindNow === 'money' ? `${st.u}원이 10개가 넘었어요. 눌러서 ${st.u * 10}원으로 바꿔 보세요.` : '10개가 넘었어요. 눌러서 10개를 한 묶음으로 묶어 보세요.';

/* ── 덧셈: 두 수를 모으기 ── */
const Add = {
  build(p) {
    const us = unitsFor(p.a + p.b);
    stage.append(mat('A', us, { tag: p.a }), mat('B', us, { tag: p.b, sign: '+' }), elx('bar', '모으기'), mat('S', us, { tag: '?', cls: 'sum' }));
    fill(Z.A, p.a); fill(Z.B, p.b);
  },
  ans: () => ['S'],
  tap(z, u, o) {
    if (z === 'S') return tapSum(u);
    if (Z[z].n[u] > 0) { move(z, 'S', u, 1, o); countSay(total(Z.S), u); }
  },
  step() {
    if (total(Z.A) + total(Z.B) > 0) return { kind: 'gather', hint: [['A'], ['B']], label: '모두 모으기', say: `${P.a}${josa(P.a, '과', '와')} ${P.b}${josa(P.b, '을', '를')} 모아요.`, run: () => batch(allMoves(['A', 'B'], 'S')) };
    return bundleStep(Z.S);
  },
  msg(st) {
    if (!st) return '모두 몇인지 세어 보고, 답을 눌러 보세요.';
    return st.kind === 'gather' ? '그림을 눌러서 아래 칸으로 모아 보세요.' : bundleMsg(st);
  },
};

/* ── 뺄셈: 덜어 내기, 모자라면 가르기 ── */
const Sub = {
  build(p) {
    const us = unitsFor(p.a);
    stage.append(mat('A', us, { tag: p.a }), elx('bar', `${p.b}만큼 빼기 · 지금 뺀 수 <b id="taken">0</b>`), mat('T', us, { tag: p.b, sign: '−', cls: 'take' }));
    fill(Z.A, p.a);
  },
  ans: () => ['A'],
  upd() { $('#taken').textContent = total(Z.T); },
  tap(z, u, o) {
    if (z === 'T') { if (Z.T.n[u] > 0) { move('T', 'A', u, 1, o); this.upd(); } return; }
    if (Z.A.n[u] <= 0) return;
    const need = P.b - total(Z.T);
    if (need <= 0) return say('다 뺐어요. 남은 것을 세어 보세요.');
    if (u <= need) { move('A', 'T', u, 1, o); this.upd(); countSay(total(Z.T), u); }
    else act(() => split('A', u, o), splitSay(u));
  },
  step() {
    const A = Z.A, T = Z.T, need = P.b - total(T);
    if (need <= 0) return null;
    const up = [...A.units].reverse();
    const mv = (u, k) => ({ kind: 'take', hint: [['A', u]], label: '빼기', say: `${u * k}${josa(u * k, '을', '를')} 빼요.`, run: () => { const pr = move('A', 'T', u, k); this.upd(); return pr; } });
    const sp = v => ({ kind: 'split', u: v, hint: [['A', v]], label: splitLabel(), say: splitSay(v), run: () => split('A', v) });
    if (A.units.every(u => T.n[u] <= dig(P.b, u))) {       // 일의 자리부터 차례로
      for (const u of up) {
        const nd = dig(P.b, u) - T.n[u];
        if (nd <= 0) continue;
        if (A.n[u] >= nd) return mv(u, nd);
        return sp(up.find(v => v > u && A.n[v] > 0));
      }
    }
    const u = A.units.find(x => x <= need);
    if (A.n[u] > 0) return mv(u, Math.min(A.n[u], Math.floor(need / u)));
    const v = up.find(x => x > u && A.n[x] > 0);
    return v ? sp(v) : mv(up.find(x => A.n[x] > 0), 1);
  },
  msg(st) {
    if (!st) return '남은 것은 모두 몇인지 세어 보고, 답을 눌러 보세요.';
    return st.kind === 'take' ? `그림을 눌러서 ${P.b}만큼 빼 보세요.` : '작은 것이 모자라요. 큰 것을 눌러 10개로 바꿔 보세요.';
  },
};

/* ── 곱셈: 같은 묶음을 여러 번 놓고 모으기 ── */
const Mul = {
  build(p) {
    const gus = unitsFor(p.a), sus = unitsFor(p.a * p.b);
    this.k = 0;
    const g = elx('plates'); g.style.setProperty('--pw', gus.length === 1 ? '7rem' : gus.length * 5.5 + 2 + 'rem');
    for (let i = 1; i <= p.b; i++) g.append(mat('G' + i, gus, { cls: 'plate empty' }));
    stage.append(g, elx('bar', '모으기'), mat('S', sus, { tag: '?', cls: 'sum' }));
  },
  ans: () => ['S'],
  ids() { return Array.from({ length: P.b }, (_, i) => 'G' + (i + 1)); },
  fillNext() {
    const k = ++this.k, z = Z['G' + k];
    z.el.classList.remove('empty');
    popIn(fill(z, P.a)); setTag(z, P.a * k); say(sino(P.a * k));
    return sleep(380);
  },
  tap(z, u) {
    if (z === 'S') return tapSum(u);
    if (this.k < P.b) return act(() => this.fillNext());
    if (total(Z[z]) > 0) batch(allMoves([z], 'S'));
  },
  step() {
    if (this.k < P.b) return { kind: 'fill', hint: [['G' + (this.k + 1)]], label: '한 묶음 놓기', run: () => this.fillNext() };
    if (this.ids().some(id => total(Z[id]) > 0)) return { kind: 'gather', hint: this.ids().map(id => [id]), label: '모두 모으기', say: `${P.a}씩 ${P.b}묶음을 모두 모아요.`, run: () => batch(allMoves(this.ids(), 'S')) };
    return bundleStep(Z.S);
  },
  msg(st) {
    if (!st) return '모두 몇인지 세어 보고, 답을 눌러 보세요.';
    if (st.kind === 'fill') return `${P.a}씩 ${P.b}묶음을 놓아요. 빈 칸을 눌러 보세요. (${this.k} / ${P.b})`;
    return st.kind === 'gather' ? '묶음을 눌러서 아래 칸으로 모두 모아 보세요.' : bundleMsg(st);
  },
};

/* ── 나눗셈: 똑같이 나누어 주기 ── */
const Div = {
  build(p) {
    const us = unitsFor(p.a), pus = unitsFor(Math.floor(p.a / p.b));
    stage.append(mat('A', us, { tag: p.a }), elx('bar', `${p.b}곳에 똑같이 나누기`));
    const g = elx('plates'); g.style.setProperty('--pw', pus.length === 1 ? '7rem' : pus.length * 5.5 + 2 + 'rem');
    for (let i = 1; i <= p.b; i++) g.append(mat('P' + i, pus, { cls: 'plate' }));
    stage.append(g); fill(Z.A, p.a);
  },
  ans: () => ['P1'],
  ids() { return Array.from({ length: P.b }, (_, i) => 'P' + (i + 1)); },
  deal(u, rounds, o) {
    const mv = [];
    for (let r = 0; r < rounds; r++) this.ids().forEach(id => mv.push({ from: 'A', to: id, u, k: 1 }));
    return batch(mv, o);
  },
  tap(z, u, o) {
    if (z === 'A') {
      const n = Z.A.n[u];
      if (n >= P.b) this.deal(u, 1, o);
      else if (n > 0 && u > 1) act(() => split('A', u, o), splitSay(u));
      else if (n > 0) say('더 나눌 수 없어요. 남은 것은 나머지예요.');
    } else if (Z[z].n[u] > 0) batch(this.ids().map(id => ({ from: id, to: 'A', u, k: 1 })));
  },
  step() {
    const A = Z.A, u = A.units.find(x => A.n[x] > 0);
    if (!u) return null;
    const n = A.n[u];
    if (n >= P.b) return { kind: 'deal', hint: [['A', u]], label: '똑같이 나누어 주기', say: `${P.b}곳에 똑같이 나누어 줘요.`, run: () => this.deal(u, Math.floor(n / P.b)) };
    if (u > 1) return { kind: 'split', hint: [['A', u]], label: splitLabel(), say: splitSay(u), run: () => Promise.all(Array.from({ length: n }, () => split('A', u))) };
    return null;
  },
  msg(st) {
    if (!st) return '한 곳에 몇씩 있는지 세어 보세요.' + (P.a % P.b ? ' 위에 남은 것은 나머지예요.' : '');
    return st.kind === 'deal' ? `그림을 눌러서 ${P.b}곳에 하나씩 똑같이 나누어 주세요.` : '똑같이 나눌 수 없어요. 큰 것을 눌러 10개로 바꿔 보세요.';
  },
};

/* ── 가르기·모으기 ── */
const Bond = {
  build(p) {
    const sp = p.t === 'split', q = p.a - p.b;
    const w = mat('W', [1], { tag: sp ? p.a : '?', cls: 'whole' }), l = mat('L', [1], { tag: p.b }), r = mat('R', [1], { tag: sp ? '?' : q });
    const parts = elx('parts'); parts.append(l, r);
    const lines = elx('', `<svg class="lines" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="${sp ? 'M50 0L25 30M50 0L75 30' : 'M25 0L50 30M75 0L50 30'}"/></svg>`);
    const box = elx('bond');
    if (sp) box.append(w, lines, parts); else box.append(parts, lines, w);
    stage.append(box);
    if (sp) put(Z.W, 1, p.a); else { put(Z.L, 1, p.b); put(Z.R, 1, q); }
  },
  ans: () => [P.t === 'split' ? 'R' : 'W'],
  tap(z, u, o) {
    if (P.t === 'split') {
      if (z === 'W') { if (Z.W.n[1] > 0) { const to = Z.L.n[1] < P.b ? 'L' : 'R'; move('W', to, 1, 1, o); countSay(Z[to].n[1]); } }
      else if (Z[z].n[1] > 0) move(z, 'W', 1, 1, o);
    } else if (z !== 'W' && Z[z].n[1] > 0) { move(z, 'W', 1, 1, o); countSay(Z.W.n[1]); }
  },
  step() {
    if (P.t === 'split') {
      const need = P.b - Z.L.n[1];
      if (need > 0 && Z.W.n[1] >= need) return { kind: 'split', hint: [['W']], label: '가르기', say: `${P.b}${josa(P.b, '을', '를')} 왼쪽으로 옮겨요.`, run: () => move('W', 'L', 1, need) };
      if (Z.W.n[1] > 0) return { kind: 'split', hint: [['W']], label: '가르기', say: '남은 것을 오른쪽으로 옮겨요.', run: () => move('W', 'R', 1, Z.W.n[1]) };
      return null;
    }
    if (Z.L.n[1] + Z.R.n[1] > 0) return { kind: 'gather', hint: [['L'], ['R']], label: '모으기', say: `${P.b}${josa(P.b, '과', '와')} ${P.a - P.b}${josa(P.a - P.b, '을', '를')} 모아요.`, run: () => batch(allMoves(['L', 'R'], 'W')) };
    return null;
  },
  msg(st) {
    if (P.t === 'split') return st ? `그림을 눌러서 왼쪽에 ${P.b}, 나머지는 오른쪽으로 갈라 보세요.` : '오른쪽은 몇인지 세어 보고, 답을 눌러 보세요.';
    return st ? '그림을 눌러서 아래 한 곳으로 모아 보세요.' : '모두 몇인지 세어 보고, 답을 눌러 보세요.';
  },
};
const CTRL = { add: Add, sub: Sub, mul: Mul, div: Div, bond: Bond };

function stageSize(p, kind) {
  const n = { add: dsum(p.a) + dsum(p.b), sub: dsum(p.a) + 10, mul: dsum(p.a) * p.b, div: dsum(p.a) + 10, bond: p.a }[p.op];
  let f;
  if (kind === 'obj') f = n <= 12 ? 2.7 : n <= 24 ? 2.25 : n <= 45 ? 1.8 : 1.45;
  else {
    const L = String(Math.max(p.a, answers(p)[0])).length;
    f = L <= 2 ? 1.45 : L === 3 ? 1.15 : 1;
    if (kind === 'money') f *= 0.95;
    if (n > 70) f *= 0.85;
    if (n > 140) f *= 0.8;
  }
  if (innerWidth < 720) f *= 0.72;
  return f;
}

function loadProblem(p, speak = true) {
  P = p; solved = false; tries = 0; busy = false; Z = {};
  stage.innerHTML = ''; fx.innerHTML = ''; $('#done').hidden = true;
  kindNow = effKind(p);
  if (!p.thing) p.thing = pickThing();
  thingNow = p.thing;
  stage.className = 'stage s-' + kindNow;
  stage.style.fontSize = stageSize(p, kindNow) + 'rem';
  const big = Math.max(p.a, answers(p)[0]) >= 10 && p.op !== 'bond';
  stage.style.setProperty('--minh', kindNow === 'block' ? (big ? '3.5em' : '1.1em') : kindNow === 'money' ? '2.2em' : '1.1em');
  ctrl = CTRL[p.op]; ctrl.build(p);
  renderEq(); refresh();
  if (speak) say(eqSay(p));
}
function newProblem(speak = true) {
  const cap = S.op === 'mul' ? { 1: 9, 2: 9, 3: 5, 4: 4 }[S.level] : 9;
  let p;
  for (let i = 0; i < 8; i++) {
    p = gen(S.op, S.op === 'bond' ? Math.min(S.level, 2) : S.level, S.opt[S.op], Math.random, cap);
    if (!P || p.a !== P.a || p.b !== P.b || p.op !== P.op) break;
  }
  loadProblem(p, speak);
}
function refresh() {
  if (!ctrl) return;
  const st = ctrl.step(), counts = stage.classList.contains('show-counts');
  const nb = $('#nextBtn');
  nb.textContent = st ? st.label : counts ? '다 했어요' : '개수 세어 보기';
  nb.disabled = !st && counts;
  $('#msg').textContent = solved ? '잘했어요! 다음 문제를 풀어 보세요.' : ctrl.msg(st);
  $$('.cell.hint', stage).forEach(c => c.classList.remove('hint', 'hand'));
  if (st && st.hint && !solved) {
    const cs = st.hint.flatMap(([z, u]) => !Z[z] ? [] : Z[z].units.filter(x => (!u || x === u) && (Z[z].n[x] > 0 || Z[z].el.classList.contains('empty'))).map(x => Z[z].pcs[x].parentNode));
    cs.forEach(c => c.classList.add('hint'));
    if (cs[0]) cs[0].classList.add('hand');
  }
  const ans = st ? [] : ctrl.ans();
  Object.values(Z).forEach(z => z.el.classList.toggle('ans', ans.includes(z.id)));
}
async function doNext() {
  if (busy) return;
  const st = ctrl.step();
  if (!st) { stage.classList.add('show-counts'); say(ctrl.msg(null)); refresh(); return; }
  busy = true;
  if (st.say) say(st.say);
  try { await st.run(); } finally { busy = false; }
  refresh();
  if (!ctrl.step()) say(ctrl.msg(null));
}

/* 누르기 · 끌기 */
let drag = null, suppress = false;
stage.addEventListener('pointerdown', e => {
  const cell = e.target.closest('[data-z]'); if (!cell || busy) return;
  drag = { cell, pc: e.target.closest('.pc'), x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || !drag.pc) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10) return;
    drag.on = true;
    const r = drag.pc.getBoundingClientRect(), g = drag.pc.cloneNode(true);
    g.classList.add('dragghost');
    g.style.cssText = `width:${r.width}px;height:${r.height}px;margin:0;font-size:${getComputedStyle(drag.pc.parentNode).fontSize}`;
    drag.g = g; drag.w = r.width; drag.h = r.height; fx.appendChild(g); drag.pc.style.opacity = 0.25;
  }
  drag.g.style.left = e.clientX - drag.w / 2 + 'px'; drag.g.style.top = e.clientY - drag.h / 2 + 'px';
});
function endDrag(e, cancel) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (!d.on) return;
  const origin = d.g.getBoundingClientRect();
  d.g.remove(); d.pc.style.opacity = '';
  suppress = true; setTimeout(() => { suppress = false; }, 80);
  if (cancel || busy) return;
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-mat]');
  if (over && over.dataset.mat !== d.cell.dataset.z) { ctrl.tap(d.cell.dataset.z, +d.cell.dataset.u, { el: d.pc, origin }); refresh(); }
}
addEventListener('pointerup', e => endDrag(e, false));
addEventListener('pointercancel', e => endDrag(e, true));
stage.addEventListener('click', e => {
  if (suppress || busy) return;
  const cell = e.target.closest('[data-z]'); if (!cell) return;
  ctrl.tap(cell.dataset.z, +cell.dataset.u, { el: e.target.closest('.pc') });
  refresh();
});

/* ───────── 식 · 답 입력 ───────── */
function renderEq() {
  const p = P, A = answers(p), eq = $('#eq');
  fields = A.map(a => ({ ans: a, val: '' })); active = 0;
  const box = (i, cap) => `<button type="button" class="box" data-f="${i}"${cap ? ` data-cap="${cap}"` : ''} aria-label="답 칸"></button>`;
  if (p.op === 'bond') {
    const q = p.a - p.b;
    eq.innerHTML = p.t === 'split'
      ? `<span>${p.a}</span><small>${josa(p.a, '은', '는')}</small><span>${p.b}</span><small>${josa(p.b, '과', '와')}</small>${box(0)}`
      : `<span>${p.b}</span><small>${josa(p.b, '과', '와')}</small><span>${q}</span><small>${josa(q, '을', '를')} 모으면</small>${box(0)}`;
  } else {
    eq.innerHTML = `<span>${p.a}</span><em>${OPS[p.op].sym}</em><span>${p.b}</span><em>=</em>` +
      (A.length > 1 ? `${box(0, '몫')}<em>…</em>${box(1, '나머지')}` : box(0));
  }
  paintFields();
}
function paintFields() {
  $$('.box', $('#eq')).forEach((b, i) => {
    b.textContent = fields[i].val;
    b.classList.toggle('act', i === active && !solved);
    b.classList.toggle('ok', solved);
  });
}
function press(k) {
  if (solved || !fields.length) return;
  const f = fields[active];
  if (k === 'del') f.val = f.val.slice(0, -1);
  else if (k === 'ok') return check();
  else if (f.val.length < 5) f.val = f.val === '0' ? k : f.val + k;
  paintFields();
}
function check() {
  const empty = fields.findIndex(f => f.val === '');
  if (empty >= 0) { active = empty; paintFields(); return say('답을 눌러 주세요.'); }
  if (fields.every(f => +f.val === f.ans)) return win();
  tries++;
  $$('.box', $('#eq')).forEach(b => { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); });
  say(tries >= 2 ? '개수를 보고 다시 세어 볼까요?' : '다시 세어 볼까요?');
  setTimeout(() => { fields.forEach(f => { f.val = ''; }); active = 0; paintFields(); }, 450);
  if (tries >= 2) { stage.classList.add('show-counts'); refresh(); }
}
function bondFig(type, w, l, r, hl = '') {
  const bn = (v, k) => {
    const o = v !== null && typeof v === 'object' ? v : { h: v };
    return `<span class="bn${hl === k ? ' hl' : ''}${o.sq ? ' sq' : ''}${o.q !== undefined ? ' ans' : ''}"${o.q !== undefined ? ` data-q="${o.q}" data-f="0"` : ''}>${o.h ?? ''}</span>`;
  };
  const parts = `<div class="bfp">${bn(l, 'l')}${bn(r, 'r')}</div>`;
  const sv = `<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="${type === 'split' ? 'M50 0L24 30M50 0L76 30' : 'M24 0L50 30M76 0L50 30'}"/></svg>`;
  return `<div class="bf">${type === 'split' ? bn(w, 'w') + sv + parts : parts + sv + bn(w, 'w')}</div>`;
}
function win() {
  solved = true; score++; $('#score').textContent = score;
  paintFields();
  const p = P, [x] = answers(p);
  $('#doneEq').textContent = sentence(p);
  $('#doneFig').innerHTML = p.op === 'add' ? bondFig('merge', x, p.a, p.b, 'w')
    : p.op === 'sub' ? bondFig('split', p.a, p.b, x, 'r')
      : p.op === 'bond' ? (p.t === 'split' ? bondFig('split', p.a, p.b, x, 'r') : bondFig('merge', x, p.b, p.a - p.b, 'w')) : '';
  $('#done').hidden = false;
  say('정답이에요! ' + sentence(p));
  if (window.confetti) confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 }, disableForReducedMotion: true });
  refresh();
  $('#done').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* ───────── 문제 바꾸기 ───────── */
const ed = { op: 'add', t: 'split', cb: null };
function paintEdit() {
  seg($('#edOp'), Object.entries(OPS).map(([k, v]) => [k, v.name]), ed.op, v => { ed.op = v; paintEdit(); });
  const b = ed.op === 'bond';
  $('#edType').hidden = !b;
  if (b) seg($('#edType'), [['split', '가르기'], ['merge', '모으기']], ed.t, v => { ed.t = v; paintEdit(); });
  $('#edSym').textContent = b ? '→' : OPS[ed.op].sym;
  $('#edLa').textContent = b ? '전체 수' : '앞의 수';
  $('#edLb').textContent = b ? '한쪽 수' : ed.op === 'mul' ? '곱하는 수 (1~9)' : ed.op === 'div' ? '나누는 수 (1~9)' : '뒤의 수';
  $('#edErr').textContent = '';
}
function openEdit(p, cb, { onDel, onRand } = {}) {
  ed.op = p.op; ed.t = p.t || 'split'; ed.cb = cb; ed.onDel = onDel; ed.onRand = onRand;
  $('#edA').value = p.a; $('#edB').value = p.b;
  $('#edDel').hidden = !onDel;
  paintEdit(); $('#editDlg').showModal();
}
$('#editForm').addEventListener('submit', e => {
  const a = Number($('#edA').value.trim()), b = Number($('#edB').value.trim());
  const err = $('#edA').value.trim() === '' || $('#edB').value.trim() === '' ? '숫자를 넣어 주세요.' : validate(ed.op, a, b);
  if (err) { e.preventDefault(); $('#edErr').textContent = err; say(err); return; }
  const p = { op: ed.op, a, b }; if (ed.op === 'bond') p.t = ed.t;
  ed.cb(p);
});
$('#edCancel').onclick = () => $('#editDlg').close();
$('#edDel').onclick = () => { $('#editDlg').close(); ed.onDel && ed.onDel(); };
$('#edRand').onclick = () => { $('#editDlg').close(); ed.onRand && ed.onRand(ed.op); };

/* ───────── 고르기 단추 ───────── */
function seg(el, items, cur, on) {
  const isOn = v => Array.isArray(cur) ? cur.includes(v) : String(cur) === String(v);
  el.innerHTML = items.map(([v, l]) => `<button type="button" data-v="${v}" class="${isOn(String(v)) || isOn(v) ? 'on' : ''}" aria-pressed="${isOn(String(v)) || isOn(v)}">${l}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b) on(b.dataset.v); };
}
const opItems = () => Object.entries(OPS).map(([k, v]) => [k, `<span class="sym">${v.sym}</span>${v.name}`]);
function renderPicker() {
  seg($('#opSeg'), opItems(), S.op, v => { S.op = v; if (v === 'bond' && S.level > 2) S.level = 1; pick(); });
  seg($('#lvSeg'), S.op === 'bond' ? [[1, '10까지<small>7</small>'], [2, '20까지<small>15</small>']] : LEVELS, S.level, v => { S.level = +v; pick(); });
  $('#optCap').textContent = OPT[S.op][0];
  seg($('#optSeg'), OPT[S.op][1], S.opt[S.op], v => { S.opt[S.op] = v; pick(); });
  $('#kindPick').hidden = S.op === 'bond';
  $('#thingPick').hidden = !(S.op === 'bond' || S.kind === 'obj');
  $('#thingBtn').innerHTML = S.thing === 'mix' || !THINGS.some(t => t[0] === S.thing)
    ? `<span class="mixdots"><img src="vendor/twemoji/1f34e.svg" alt=""><img src="vendor/twemoji/1f535.svg" alt=""><img src="vendor/twemoji/1f425.svg" alt=""></span>문제마다 바꾸기`
    : `<img src="vendor/twemoji/${S.thing}.svg" alt="">${thingName(S.thing)}`;
  if (!$('#play').hidden) document.body.dataset.op = S.op;
  seg($('#kindSeg'), KINDS, S.kind, v => { S.kind = v; save(); renderPicker(); renderSheet(); if (P) loadProblem(P, false); });
}
function pick() { save(); renderPicker(); newProblem(); }

/* ───────── 학습지 ───────── */
const W = { mode: 'solve', act: null, graded: false, ops: ['add'], level: 1, opt: 'no', fmt: 'h', pages: 1, big: false, key: true, seed: 1000 + Math.floor(Math.random() * 9000), list: [], title: '' };
const perPage = () => W.fmt === 'h' ? (W.big ? 14 : 20) : W.fmt === 'v' ? (W.big ? 9 : 16) : (W.level >= 3 ? 4 : 6);
const sheetGen = (op, r) => gen(op, op === 'bond' ? Math.min(W.level, 2) : W.level, op === 'bond' ? 'mix' : W.opt, r,
  W.fmt === 'pic' ? { 1: 9, 2: 4, 3: 3, 4: 3 }[W.level] : 9);
function makeList() {
  const r = mulberry32(W.seed), n = perPage() * W.pages, seen = new Set();
  W.list = [];
  for (let i = 0; i < n; i++) {
    const op = W.ops[i % W.ops.length];
    let p;
    for (let t = 0; t < 25; t++) { p = sheetGen(op, r); const k = [p.op, p.a, p.b, p.t].join(); if (!seen.has(k)) { seen.add(k); break; } }
    W.list.push(p);
  }
}
const autoTitle = () => (W.ops.join() === 'add,sub,mul,div' ? '사칙연산' : W.ops.length > 2 ? '여러 가지 셈' : W.ops.map(o => OPS[o].name).join('·')) + ' 연습';
/* 답 칸: 화면에서 눌러 숫자를 넣을 수 있다 (p.in 에 저장) */
const inVal = (p, k) => (p.in && p.in[k]) || '';
const slot = (p, qi, k, cls, style = '') => `<i class="${cls} ans" data-q="${qi}" data-f="${k}"${style ? ` style="${style}"` : ''}>${inVal(p, k)}</i>`;
const blank = (p, qi, k, v) => slot(p, qi, k, 'blank', `--bw:${(String(v).length * 0.62 + 1.1).toFixed(2)}em`);
function mark(p) {
  if (!W.graded) return '';
  const A = answers(p);
  if (A.every((_, k) => inVal(p, k) === '')) return '';
  return A.every((a, k) => inVal(p, k) !== '' && +inVal(p, k) === a) ? ' right' : ' wrong';
}
function eqHTML(p, fillAns, qi) {
  const A = answers(p), f = (i) => fillAns ? `<b>${A[i]}</b>` : blank(p, qi, i, A[i]);
  if (p.op === 'bond') {
    const q = p.a - p.b;
    return p.t === 'split' ? `${p.a}${josa(p.a, '은', '는')} ${p.b}${josa(p.b, '과', '와')} ${f(0)}` : `${p.b}${josa(p.b, '과', '와')} ${q}${josa(q, '을', '를')} 모으면 ${f(0)}`;
  }
  return `${p.a} ${OPS[p.op].sym} ${p.b} = ${f(0)}` + (A.length > 1 ? ` … ${f(1)}` : '');
}
function vHTML(p, qi) {
  const s0 = { q: qi, h: inVal(p, 0) };
  if (p.op === 'bond') return p.t === 'split' ? bondFig('split', p.a, p.b, s0) : bondFig('merge', s0, p.b, p.a - p.b);
  if (p.op === 'div') return `<div class="vdivw"><div class="vdiv"><span class="vd">${p.b}</span><span class="vdd">${slot(p, qi, 0, 'vq')}${p.a}</span></div>` +
    (p.a % p.b ? `<div class="vrem">나머지 ${blank(p, qi, 1, p.a % p.b)}</div>` : '') + '</div>';
  return `<div class="veq"><div class="vr">${p.a}</div><div class="vr"><span class="vop">${OPS[p.op].sym}</span>${p.b}</div>${slot(p, qi, 0, 'vans')}</div>`;
}
function picHTML(p, qi) {
  const kind = effKind(p);
  const th = S.thing === 'mix' || !THINGS.some(t => t[0] === S.thing) ? THINGS[(W.seed + qi * 7) % THINGS.length][0] : S.thing;
  const grp = n => UNITS.filter(u => dig(n, u) > 0).map(u => `<span class="pg">${pieceHTML(u, kind, th).repeat(dig(n, u))}</span>`).join('');
  const num = n => `<span class="pn">${grp(n)}</span>`;
  const wt = x => kind === 'obj' ? dig(x, 10) * 2.6 + dig(x, 1) : dsum(x);
  const n = { add: wt(p.a) + wt(p.b), sub: wt(p.a), mul: wt(p.a) * p.b, div: wt(p.a), bond: p.a }[p.op];
  let fs;
  if (kind === 'obj') fs = n <= 10 ? 27 : n <= 20 ? 20 : n <= 36 ? 15 : n <= 60 ? 12 : 9.5;
  else if (W.level <= 2) fs = n <= 12 ? 15 : n <= 28 ? 12 : 9.5;
  else fs = n <= 30 ? 11.5 : n <= 60 ? 9.5 : 8;
  if (kind === 'money') fs *= 0.85;
  if (p.op === 'div') fs *= 0.85;
  if (p.op === 'mul' && W.level >= 2) fs *= 0.9;
  let h;
  if (p.op === 'add') h = `<div class="pic ${W.level >= 3 || n > 20 ? 'col' : 'row'}">${num(p.a)}<b class="ps">+</b>${num(p.b)}</div>`;
  else if (p.op === 'sub') h = `<div class="pic">${num(p.a)}</div>`;
  else if (p.op === 'mul' && W.level === 1) {
    const cols = p.b <= 3 ? p.b : p.b === 4 ? 2 : 3, rows = Math.ceil(p.b / cols), boxW = (79 - (cols - 1) * 3) / cols - 4;
    for (fs = 22; fs > 6; fs -= 0.5) {
      const em = fs * 0.353, per = Math.max(1, Math.floor((boxW + 0.2 * em) / (1.2 * em)));
      if (rows * (Math.ceil(p.a / per) * 1.2 * em + 3.5) + (rows - 1) * 2 <= (W.big ? 36 : 41)) break;
    }
    h = `<div class="pic mulg" style="--c:${cols}">${`<span class="pbox">${num(p.a)}</span>`.repeat(p.b)}</div>`;
  }
  else if (p.op === 'mul') h = `<div class="pic">${`<span class="pbox">${num(p.a)}</span>`.repeat(p.b)}</div>`;
  else if (p.op === 'div') h = `<div class="pic">${num(p.a)}</div><div class="pic">${'<span class="pbox empty"></span>'.repeat(p.b)}</div>`;
  else {
    const o = k => ({ sq: true, h: `<span class="pg">${pieceHTML(1, 'obj', th).repeat(k)}</span><small>${k}</small>` });
    fs = p.a <= 10 ? 13 : 10;
    const s0 = { q: qi, h: inVal(p, 0) };
    h = p.t === 'split' ? bondFig('split', o(p.a), p.b, s0) : bondFig('merge', s0, o(p.b), o(p.a - p.b));
  }
  return `<div class="picwrap" style="font-size:${fs.toFixed(1)}pt">${h}</div>`;
}
function qHTML(p, i) {
  const n = `<span class="qn">${i + 1}</span>`, m = mark(p);
  if (W.fmt === 'h') return `<div class="q${m}" data-i="${i}">${n}<span class="heq">${eqHTML(p, false, i)}</span></div>`;
  if (W.fmt === 'v') return `<div class="q${p.op === 'bond' ? ' bondq' : ''}${m}" data-i="${i}">${n}${vHTML(p, i)}</div>`;
  return `<div class="q${m}" data-i="${i}">${n}${picHTML(p, i)}${p.op === 'bond' ? '' : `<span class="heq">${eqHTML(p, false, i)}</span>`}</div>`;
}
function renderSheet() {
  const per = perPage(), title = (W.title.trim() || autoTitle()).replace(/[<>&]/g, '');
  const grid = W.fmt === 'h' ? [2, per / 2] : W.fmt === 'v' ? (W.big ? [3, 3] : [4, 4]) : (W.level >= 3 ? [1, 4] : [2, 3]);
  const head = `<header class="sh-head"><div class="sh-title">${title}</div><div class="sh-meta">이름<i></i>날짜<i class="s"></i>월<i class="s"></i>일</div></header>`;
  const note = W.fmt !== 'pic' ? '' : `<p class="sh-note">그림을 보고 계산해 보세요.${W.ops.includes('sub') ? ' 뺄셈은 빼는 수만큼 ／ 표를 하세요.' : ''}${W.ops.includes('div') ? ' 나눗셈은 빈 칸에 똑같이 나누어 그려 보세요.' : ''}</p>`;
  const pages = [];
  const nPages = Math.ceil(W.list.length / per) || 1;
  for (let pg = 0; pg < nPages; pg++) {
    const items = W.list.slice(pg * per, pg * per + per);
    pages.push(`<section class="sheet${W.big ? ' big' : ''}">${head}${note}<div class="sh-grid fmt-${W.fmt}" style="--cols:${grid[0]};--rows:${grid[1]}">` +
      items.map((p, i) => qHTML(p, pg * per + i)).join('') +
      `</div><footer class="sh-foot"><span>학습지 번호 ${W.seed}</span><span>${pg + 1} / ${nPages}</span></footer></section>`);
  }
  if (W.key) {
    const perKey = 60;
    for (let k = 0; k < W.list.length; k += perKey) {
      pages.push(`<section class="sheet key"><header class="sh-head"><div class="sh-title">${title} — 정답</div><div class="sh-meta">학습지 번호 ${W.seed}</div></header><div class="sh-grid" style="--cols:${W.level >= 3 ? 2 : 3}">` +
        W.list.slice(k, k + perKey).map((p, i) => `<div class="q"><span class="qn">${k + i + 1}</span><span class="heq">${eqHTML(p, true)}</span></div>`).join('') + '</div></section>');
    }
  }
  $('#pages').innerHTML = pages.join('');
  fitPages(); paintAct();
}
function fitPages() {
  const w = $('#pagesWrap').clientWidth; if (!w) return;
  $('#pages').style.setProperty('--pz', Math.min(1, w / 800).toFixed(3));
}
function renderSheetCtl() {
  seg($('#wOps'), opItems(), W.ops, v => {
    W.ops = W.ops.includes(v) ? W.ops.filter(o => o !== v) : Object.keys(OPS).filter(o => o === v || W.ops.includes(o));
    if (!W.ops.length) W.ops = [v];
    remake();
  });
  seg($('#wLv'), LEVELS, W.level, v => { W.level = +v; remake(); });
  seg($('#wOpt'), [['no', '없음'], ['yes', '있음'], ['mix', '섞어서']], W.opt, v => { W.opt = v; remake(); });
  seg($('#wFmt'), [['h', '가로셈'], ['v', '세로셈'], ['pic', '그림 셈']], W.fmt, v => { W.fmt = v; remake(); });
  $('#wKindPick').hidden = W.fmt !== 'pic';
  seg($('#wKind'), KINDS, S.kind, v => { S.kind = v; save(); renderPicker(); renderSheetCtl(); renderSheet(); if (P) loadProblem(P, false); });
  seg($('#wFlags'), [['big', '큰 글씨'], ['key', '정답지']], ['big', 'key'].filter(k => W[k]), v => { W[v] = !W[v]; v === 'big' ? remake() : (renderSheetCtl(), renderSheet()); });
  $('#pgNum').textContent = W.pages;
  seg($('#wMode'), [['solve', '답 쓰기'], ['edit', '문제 고치기']], W.mode, v => { W.mode = v; setAct(null); renderSheetCtl(); });
  $('#wTip').textContent = W.mode === 'solve'
    ? '답 칸을 누르고 아래 숫자판이나 키보드 숫자로 답을 넣어 보세요. 다 풀면 ‘채점하기’를 눌러요.'
    : '문제를 누르면 숫자를 고치거나 지울 수 있어요. 인쇄할 때 용지는 A4, 여백은 ‘없음’ 또는 ‘기본’으로 두세요.';
  $('#wGrade').textContent = W.graded ? '채점 지우기' : '채점하기';
}
/* 학습지 답 쓰기: 눌러서 고르고 숫자판·키보드로 입력 */
const slotEl = a => a && $(`#pages .sheet:not(.key) .ans[data-q="${a.q}"][data-f="${a.f}"]`);
function paintAct() {
  $$('#pages .ans.act').forEach(e => e.classList.remove('act'));
  const el = W.mode === 'solve' ? slotEl(W.act) : null;
  if (el) el.classList.add('act');
  $('#wPad').hidden = !el;
  document.body.classList.toggle('padopen', !!el);
  return el;
}
function setAct(a) { W.act = a; const el = paintAct(); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
function pressW(k) {
  if (!W.act) return;
  if (k === 'close') return setAct(null);
  if (k === 'next' || k === 'prev') {
    const all = $$('#pages .sheet:not(.key) .ans'), i = all.indexOf(slotEl(W.act)) + (k === 'next' ? 1 : -1);
    return setAct(all[i] ? { q: +all[i].dataset.q, f: +all[i].dataset.f } : (k === 'next' ? null : W.act));
  }
  const p = W.list[W.act.q]; if (!p) return;
  p.in = p.in || [];
  const v = p.in[W.act.f] || '';
  p.in[W.act.f] = k === 'del' ? v.slice(0, -1) : v.length >= 5 ? v : v === '0' ? k : v + k;
  const el = slotEl(W.act), q = el.closest('.q');
  el.textContent = p.in[W.act.f];
  q.classList.remove('right', 'wrong');
  const m = mark(p).trim(); if (m) q.classList.add(m);
  if (W.graded) paintScore();
}
function paintScore(speak) {
  const done = W.list.filter(p => answers(p).some((_, k) => inVal(p, k) !== '')).length;
  const good = W.list.filter(p => answers(p).every((a, k) => inVal(p, k) !== '' && +inVal(p, k) === a)).length;
  const t = W.graded ? `${W.list.length}문제 가운데 ${good}문제를 맞혔어요.` + (done < W.list.length ? ` 아직 안 푼 문제가 ${W.list.length - done}개 있어요.` : '') : '';
  $('#wScore').textContent = t; $('#wScore').hidden = !t;
  if (speak && t) say(t);
}
function remake(newSeed) {
  if (newSeed) W.seed = 1000 + Math.floor(Math.random() * 9000);
  W.act = null; W.graded = false;
  makeList(); renderSheetCtl(); renderSheet(); paintScore();
}
$('#pgDown').onclick = () => { W.pages = Math.max(1, W.pages - 1); remake(); };
$('#pgUp').onclick = () => { W.pages = Math.min(5, W.pages + 1); remake(); };
$('#wTitle').oninput = e => { W.title = e.target.value; renderSheet(); };
$('#wNew').onclick = () => remake(true);
$('#wPrint').onclick = () => window.print();
$('#pages').addEventListener('click', e => {
  const q = e.target.closest('.sheet:not(.key) .q'); if (!q) return setAct(null);
  const i = +q.dataset.i;
  if (W.mode === 'solve') {
    const s = e.target.closest('.ans') || q.querySelector('.ans');
    return setAct(s ? { q: +s.dataset.q, f: +s.dataset.f } : null);
  }
  openEdit(W.list[i], p => { W.list[i] = p; renderSheet(); }, {
    onDel: () => { W.list.splice(i, 1); W.act = null; renderSheet(); },
    onRand: op => { W.list[i] = sheetGen(op, Math.random); renderSheet(); },
  });
});
addEventListener('resize', fitPages);
$('#wPad').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('') +
  `<button type="button" class="del" data-k="del" aria-label="지우기">${ic('del')}</button>` +
  [6, 7, 8, 9, 0].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('') +
  '<button type="button" class="ok" data-k="next">다음</button><button type="button" class="x" data-k="close" aria-label="숫자판 닫기">닫기</button>';
$('#wPad').onclick = e => { const b = e.target.closest('button'); if (b) pressW(b.dataset.k); };
$('#wGrade').onclick = () => { W.graded = !W.graded; renderSheetCtl(); renderSheet(); paintScore(true); };
$('#wClear').onclick = () => { W.list.forEach(p => { delete p.in; }); W.graded = false; W.act = null; renderSheetCtl(); renderSheet(); paintScore(); };

/* ───────── 머리 단추 · 화면 ───────── */
function showTab(t) {
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('#play').hidden = t !== 'play'; $('#sheet').hidden = t !== 'sheet';
  if (t === 'sheet') fitPages(); else setAct(null);
  document.body.dataset.op = t === 'play' ? S.op : '';
  history.replaceState(null, '', t === 'sheet' ? '#sheet' : location.pathname + location.search);
}
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); };
function paintVoice() {
  const b = $('#voiceBtn');
  b.innerHTML = ic(S.voice ? 'vol' : 'mute') + (S.voice ? '목소리 켬' : '목소리 끔');
  b.setAttribute('aria-pressed', S.voice);
}
$('#voiceBtn').onclick = () => { S.voice = !S.voice; if (!S.voice && 'speechSynthesis' in window) speechSynthesis.cancel(); save(); paintVoice(); if (S.voice) say('목소리를 켰어요.'); };
const stepView = (k, d, max) => () => { S[k] = Math.max(0, Math.min(max, S[k] + d)); applyView(); save(); if (P) { stage.style.fontSize = stageSize(P, kindNow) + 'rem'; } fitPages(); };
$('#fsDown').onclick = stepView('fs', -1, FS.length - 1); $('#fsUp').onclick = stepView('fs', 1, FS.length - 1);
$('#zmDown').onclick = stepView('zm', -1, ZM.length - 1); $('#zmUp').onclick = stepView('zm', 1, ZM.length - 1);

function paintSettings() {
  seg($('#rateSeg'), RATES, S.rate, v => { S.rate = +v; save(); paintSettings(); say('이 빠르기로 말해요.'); });
  $('#things').innerHTML = `<button type="button" data-c="mix" class="mixbtn${S.thing === 'mix' ? ' on' : ''}">문제마다 다른 물건으로 바꾸기</button>` +
    THING_GROUPS.map(([g, list]) => `<span class="grp">${g}</span>` + list.map(([c, n]) =>
      `<button type="button" data-c="${c}" class="${c === S.thing ? 'on' : ''}" aria-label="${n}" title="${n}"><img src="vendor/twemoji/${c}.svg" alt=""></button>`).join('')).join('');
}
$('#things').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  S.thing = b.dataset.c; save(); paintSettings(); renderPicker(); renderSheet(); if (P) { delete P.thing; loadProblem(P, false); }
};
$('#setBtn').innerHTML = ic('set') + '설정';
$('#setBtn').onclick = () => { paintSettings(); $('#setDlg').showModal(); };
$('#thingBtn').onclick = () => { paintSettings(); $('#setDlg').showModal(); };
$('#fullBtn').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); };

$('#sayBtn').innerHTML = ic('vol');
$('#sayBtn').onclick = () => { if (!S.voice) { S.voice = true; save(); paintVoice(); } say(eqSay(P)); };
$('#editBtn').innerHTML = ic('edit') + '문제 바꾸기';
$('#editBtn').onclick = () => openEdit(P, p => { S.op = p.op; save(); renderPicker(); loadProblem(p); }, { onRand: op => { S.op = op; if (op === 'bond' && S.level > 2) S.level = 1; pick(); } });
$('#resetBtn').innerHTML = ic('back') + '처음부터';
$('#resetBtn').onclick = () => loadProblem(P, false);
$('#newBtn').innerHTML = ic('fresh') + '새 문제';
$('#newBtn').onclick = () => newProblem();
$('#nextBtn').onclick = doNext;
$('#nextProb').onclick = () => newProblem();
$('#wNew').innerHTML = ic('fresh') + '새 문제 만들기';
$('#wPrint').innerHTML = ic('print') + 'A4로 인쇄하기';

$('#pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('') +
  `<button type="button" class="del" data-k="del" aria-label="지우기">${ic('del')}</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">확인</button>`;
$('#pad').onclick = e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); };
$('#eq').onclick = e => { const b = e.target.closest('.box'); if (b) { active = +b.dataset.f; paintFields(); } };
addEventListener('keydown', e => {
  if (!$('#sheet').hidden && W.act && W.mode === 'solve' && !document.querySelector('dialog[open]') && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) {
    if (/^\d$/.test(e.key)) pressW(e.key);
    else if (e.key === 'Backspace') pressW('del');
    else if (e.key === 'Enter' || e.key === 'Tab' || e.key === 'ArrowRight' || e.key === 'ArrowDown') pressW(e.shiftKey ? 'prev' : 'next');
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') pressW('prev');
    else if (e.key === 'Escape') pressW('close');
    else return;
    e.preventDefault(); return;
  }
  if ($('#play').hidden || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (/^\d$/.test(e.key)) press(e.key);
  else if (e.key === 'Backspace') { press('del'); e.preventDefault(); }
  else if (e.key === 'Enter') { e.preventDefault(); solved ? newProblem() : press('ok'); }
  else if (e.key === 'Tab' && fields.length > 1) { e.preventDefault(); active = (active + 1) % fields.length; paintFields(); }
});

/* ───────── 시작 ───────── */
(async function init() {
  applyView(); Voice.init(); paintVoice(); renderPicker();
  const q = new URLSearchParams(location.search);
  if (q.get('op') && OPS[q.get('op')]) S.op = q.get('op');
  if (q.get('level')) S.level = Math.max(1, Math.min(4, +q.get('level')));
  if (q.get('opt')) S.opt[S.op] = q.get('opt');
  if (q.get('kind')) S.kind = q.get('kind');
  if (q.get('seed')) W.seed = +q.get('seed');
  if (q.get('ops')) W.ops = q.get('ops').split(',').filter(o => OPS[o]);
  if (q.get('fmt')) W.fmt = q.get('fmt');
  if (q.get('pages')) W.pages = Math.max(1, Math.min(5, +q.get('pages')));
  if (q.has('big')) W.big = true;
  if (q.get('wopt')) W.opt = q.get('wopt');
  if (q.get('level')) W.level = S.level;
  renderPicker();
  if (q.get('a') && q.get('b')) {
    const p = { op: S.op, a: +q.get('a'), b: +q.get('b') };
    if (S.op === 'bond') p.t = q.get('t') || 'split';
    loadProblem(validate(p.op, p.a, p.b) ? gen(S.op, 1, 'no') : p, false);
  } else newProblem(false);
  makeList(); renderSheetCtl(); renderSheet();
  if (location.hash === '#sheet') showTab('sheet');
  if (q.get('play')) {                      // 점검용: 단계를 끝까지 자동으로 진행
    for (let i = 0; i < 300 && ctrl.step(); i++) { await doNext(); await sleep(60); }
    if (+q.get('play') > 1) { await doNext(); answers(P).forEach((v, i) => { fields[i].val = String(v); }); paintFields(); check(); }
    document.body.dataset.played = '1';
  }
})();
