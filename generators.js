// 숫자 바꾸기형 문제 생성기 (초1~6). 정답은 코드가 계산합니다.
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (arr) => arr[R(0, arr.length - 1)];
const NAMES = ['지우', '서아', '하루', '도아', '유나', '시우', '하리', '이수'];
// 숫자 뒤 조사 (1과, 2와, 3과 ...)
export function josa(n, [a, b] = ['과', '와']) {
  const d = n % 10;
  if (d === 0) return a; // 십·백·천·영 → 받침 있음
  return [2, 4, 5, 9].includes(d) ? b : a;
}
// ---------- 분수·소수 ----------
export function red(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
export function fmtFrac(n, d) { // 기약 여부는 호출하는 쪽에서. 가분수는 대분수로.
  if (d === 1) return String(n);
  if (n > d) { const w = Math.floor(n / d), r = n % d; return r === 0 ? String(w) : `${w}${josa(w)} ${r}/${d}`; }
  if (n === d) return '1';
  return `${n}/${d}`;
}
const pf = (lo, hi) => { let n, d; do { d = R(lo, hi); n = R(1, d - 1); } while (gcd(n, d) !== 1); return [n, d]; };
const mixed = (w, n, d) => (w ? `${w}${josa(w)} ${n}/${d}` : `${n}/${d}`);
export function fmtDec(intVal, scale) { // intVal / 10^scale
  const neg = intVal < 0; let s = String(Math.abs(intVal)).padStart(scale + 1, '0');
  if (scale) s = (s.slice(0, -scale) + '.' + s.slice(-scale)).replace(/0+$/, '').replace(/\.$/, '');
  return (neg ? '-' : '') + s;
}
const decCheck = (intVal, scale) => ({ type: 'num', ...red(intVal, 10 ** scale), reduced: false });
const intCheck = (v) => ({ type: 'num', n: v, d: 1, reduced: false });

// ---------- 답 해석·채점 ----------
const UNIT_RE = /(cm2|m2|km2|cm|mm|km|kg|ml|㎠|㎡|㎝|m|g|l|L|²|개|명|%|퍼센트|원|권|장|자루|살|마리|번|쪽|점|배|일|시간|분|초|도|°)$/;
export function parseNum(s) {
  let t = String(s ?? '').normalize('NFKC').trim();
  for (let i = 0; i < 3; i++) t = t.replace(UNIT_RE, '').trim();
  t = t.replace(/\s*\/\s*/g, '/').replace(/,/g, '').replace(/\s*(과|와)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  let m;
  if ((m = t.match(/^(\d+) (\d+)\/(\d+)$/))) { const w = +m[1], n = +m[2], d = +m[3]; if (!d) return null;
    return { n: w * d + n, d, frac: true, reduced: n < d && gcd(n, d) === 1 }; }
  if ((m = t.match(/^(-?\d+)\/(\d+)$/))) { const n = +m[1], d = +m[2]; if (!d) return null;
    return { n, d, frac: true, reduced: gcd(n, d) === 1 }; }
  if ((m = t.match(/^(-?)(\d*)\.?(\d*)$/)) && (m[2] || m[3])) { const sc = m[3].length;
    return { n: +(m[1] + (m[2] || '0') + m[3]), d: 10 ** sc, frac: false, reduced: true }; }
  return null;
}
export function normText(s) {
  return String(s ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(UNIT_RE, '');
}
// check: {type:'num',n,d,reduced} | {type:'qr',q,r} | {type:'choice',index} | {type:'text',answers:[]}
export function grade(check, given) {
  if (check.type === 'choice') return { ok: +given === check.index };
  if (check.type === 'qr') return { ok: +given.q === check.q && +given.r === check.r && String(given.q).trim() !== '' && String(given.r).trim() !== '' };
  if (check.type === 'text') {
    if (check.answers.some(a => normText(a) === normText(given))) return { ok: true };
    const p = parseNum(given); if (!p) return { ok: false };
    for (const a of check.answers) { const q = parseNum(a); if (q && q.n * p.d === p.n * q.d) {
      if (q.frac && q.reduced && p.frac && !p.reduced && check.reduced) return { ok: false, hint: '기약분수로 나타내 보세요.' };
      return { ok: true }; } }
    return { ok: false };
  }
  const p = parseNum(given); if (!p) return { ok: false, hint: String(given).trim() ? '숫자나 분수로 써 주세요. 예: 3/4, 2와 1/3, 0.5' : '' };
  if (p.n * check.d !== check.n * p.d) return { ok: false };
  if (check.reduced && p.frac && !p.reduced) return { ok: false, hint: '값은 맞아요! 기약분수로 나타내 보세요.' };
  return { ok: true };
}

// ---------- 생성기 ----------
const G = [];
const add = (grade, unit, id, label, fn) => G.push({ grade, unit, id, label, fn });

// 초1
add(1, '1-2 덧셈과 뺄셈', 'g1_add', '한 자리 수 덧셈 (받아올림)', () => {
  let a, b; do { a = R(2, 9); b = R(2, 9); } while (a + b < 10);
  return { question: `${a} + ${b} = ?`, check: intCheck(a + b), answer: String(a + b), solution: `${a}에 ${10 - a}를 더하면 10, 남은 ${b - (10 - a)}를 더해 ${a + b}` };
});
add(1, '1-2 덧셈과 뺄셈', 'g1_sub', '십몇 빼기 몇 (받아내림)', () => {
  let a, b; do { a = R(11, 18); b = R(2, 9); } while (a - 10 >= b);
  return { question: `${a} - ${b} = ?`, check: intCheck(a - b), answer: String(a - b), solution: `10에서 ${b}를 빼면 ${10 - b}, 거기에 ${a - 10}을 더해 ${a - b}` };
});
// 초2
add(2, '2-1 덧셈과 뺄셈', 'g2_add', '두 자리 수 덧셈 (받아올림)', () => {
  let a, b; do { a = R(15, 79); b = R(11, 79); } while ((a % 10) + (b % 10) < 10 || a + b >= 100);
  return { question: `${a} + ${b} = ?`, check: intCheck(a + b), answer: String(a + b), solution: `일의 자리 ${a % 10}+${b % 10}=${(a % 10) + (b % 10)} → 받아올림. 답 ${a + b}` };
});
add(2, '2-1 덧셈과 뺄셈', 'g2_sub', '두 자리 수 뺄셈 (받아내림)', () => {
  let a, b; do { a = R(31, 98); b = R(12, 89); } while (b >= a || (a % 10) >= (b % 10));
  return { question: `${a} - ${b} = ?`, check: intCheck(a - b), answer: String(a - b), solution: `일의 자리에서 받아내림: ${a} - ${b} = ${a - b}` };
});
add(2, '2-1 덧셈과 뺄셈', 'g2_word', '덧셈·뺄셈 문장제', () => {
  const nm = pick(NAMES); const a = R(25, 70), b = R(12, 29);
  if (R(0, 1)) return { question: `${nm}는 구슬을 ${a}개 가지고 있었는데 친구에게 ${b}개를 더 받았습니다. 구슬은 모두 몇 개인가요?`, check: intCheck(a + b), answer: `${a + b}개`, solution: `${a} + ${b} = ${a + b}` };
  return { question: `${nm}는 색종이 ${a}장 중에서 ${b}장을 썼습니다. 남은 색종이는 몇 장인가요?`, check: intCheck(a - b), answer: `${a - b}장`, solution: `${a} - ${b} = ${a - b}` };
});
add(2, '2-2 곱셈구구', 'g2_mul', '곱셈구구', () => {
  const a = R(2, 9), b = R(2, 9);
  return { question: `${a} × ${b} = ?`, check: intCheck(a * b), answer: String(a * b), solution: `${a}단: ${a} × ${b} = ${a * b}` };
});
// 초3
add(3, '3-1 덧셈과 뺄셈', 'g3_add', '세 자리 수 덧셈', () => {
  const a = R(105, 899), b = R(105, 899);
  return { question: `${a} + ${b} = ?`, check: intCheck(a + b), answer: String(a + b), solution: `자리별로 더하고 받아올림: ${a + b}` };
});
add(3, '3-1 덧셈과 뺄셈', 'g3_sub', '세 자리 수 뺄셈', () => {
  const a = R(300, 999), b = R(101, a - 50);
  return { question: `${a} - ${b} = ?`, check: intCheck(a - b), answer: String(a - b), solution: `자리별로 빼고 받아내림: ${a - b}` };
});
add(3, '3-1 나눗셈', 'g3_div', '곱셈구구로 나눗셈', () => {
  const b = R(2, 9), q = R(2, 9);
  return { question: `${b * q} ÷ ${b} = ?`, check: intCheck(q), answer: String(q), solution: `${b} × ${q} = ${b * q} 이므로 ${q}` };
});
add(3, '3-1 곱셈', 'g3_mul21', '(두 자리 수) × (한 자리 수)', () => {
  const a = R(12, 98), b = R(2, 9);
  return { question: `${a} × ${b} = ?`, check: intCheck(a * b), answer: String(a * b), solution: `${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b}, ${a % 10} × ${b} = ${(a % 10) * b} → ${a * b}` };
});
add(3, '3-2 곱셈', 'g3_mul22', '(두 자리 수) × (두 자리 수)', () => {
  const a = R(12, 99), b = R(12, 99);
  return { question: `${a} × ${b} = ?`, check: intCheck(a * b), answer: String(a * b), solution: `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - (b % 10)} = ${a * (b - (b % 10))} → 합 ${a * b}` };
});
add(3, '3-2 나눗셈', 'g3_divrem', '나머지가 있는 나눗셈', () => {
  let b, q, r, a; do { b = R(3, 9); q = R(3, 30); r = R(1, b - 1); a = b * q + r; } while (a > 99);
  return { question: `${a} ÷ ${b} 의 몫과 나머지를 구하세요.`, check: { type: 'qr', q, r }, answer: `몫 ${q}, 나머지 ${r}`, solution: `${b} × ${q} = ${b * q}, ${a} - ${b * q} = ${r}` };
});
add(3, '3-2 나눗셈', 'g3_word', '나눗셈 문장제', () => {
  const b = R(3, 8), q = R(4, 12), nm = pick(NAMES);
  return { question: `${nm}가 사탕 ${b * q}개를 친구 ${b}명에게 똑같이 나누어 주려고 합니다. 한 명에게 몇 개씩 줄 수 있나요?`, check: intCheck(q), answer: `${q}개`, solution: `${b * q} ÷ ${b} = ${q}` };
});
// 초4
add(4, '4-1 곱셈과 나눗셈', 'g4_mul32', '(세 자리 수) × (두 자리 수)', () => {
  const a = R(101, 999), b = R(11, 99);
  return { question: `${a} × ${b} = ?`, check: intCheck(a * b), answer: String(a * b), solution: `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - (b % 10)} = ${a * (b - (b % 10))} → 합 ${a * b}` };
});
add(4, '4-1 곱셈과 나눗셈', 'g4_div32', '(세 자리 수) ÷ (두 자리 수)', () => {
  let b, q, r, a; do { b = R(12, 79); q = R(3, 40); r = R(0, b - 1); a = b * q + r; } while (a < 100 || a > 999);
  return { question: `${a} ÷ ${b} 의 몫과 나머지를 구하세요. (나누어떨어지면 나머지 0)`, check: { type: 'qr', q, r }, answer: `몫 ${q}, 나머지 ${r}`, solution: `${b} × ${q} = ${b * q}, ${a} - ${b * q} = ${r}` };
});
add(4, '4-2 분수의 덧셈과 뺄셈', 'g4_fadd', '분모가 같은 대분수의 덧셈', () => {
  const d = R(3, 12), w1 = R(1, 4), w2 = R(1, 3), n1 = R(1, d - 1), n2 = R(1, d - 1);
  const N = (w1 + w2) * d + n1 + n2;
  return { question: `${mixed(w1, n1, d)} + ${mixed(w2, n2, d)} = ?\n(대분수는 "3과 1/4"처럼 쓰세요)`, check: { type: 'num', n: N, d, reduced: false }, answer: fmtFrac(N, d),
    solution: `자연수끼리 ${w1}+${w2}=${w1 + w2}, 분수끼리 ${n1}/${d}+${n2}/${d}=${n1 + n2}/${d} → ${fmtFrac(N, d)}` };
});
add(4, '4-2 분수의 덧셈과 뺄셈', 'g4_fsub', '분모가 같은 대분수의 뺄셈 (받아내림)', () => {
  const d = R(3, 12);
  if (R(0, 2) === 0) { const w = R(2, 5), n = R(1, d - 1); const N = w * d - n;
    return { question: `${w} - ${n}/${d} = ?`, check: { type: 'num', n: N, d, reduced: false }, answer: fmtFrac(N, d), solution: `${w} = ${w - 1}과 ${d}/${d} 로 바꿔서 빼면 ${fmtFrac(N, d)}` }; }
  let w1, w2, n1, n2; do { w1 = R(2, 6); w2 = R(1, w1 - 1); n1 = R(1, d - 2); n2 = R(n1 + 1, d - 1); } while (n2 <= n1);
  const N = (w1 * d + n1) - (w2 * d + n2);
  return { question: `${mixed(w1, n1, d)} - ${mixed(w2, n2, d)} = ?`, check: { type: 'num', n: N, d, reduced: false }, answer: fmtFrac(N, d),
    solution: `가분수로: ${w1 * d + n1}/${d} - ${w2 * d + n2}/${d} = ${N}/${d} = ${fmtFrac(N, d)}` };
});
add(4, '4-2 소수의 덧셈과 뺄셈', 'g4_dec', '소수 두 자리 수의 덧셈·뺄셈', () => {
  let a = R(101, 999), b = R(101, 999); const plus = R(0, 1);
  if (!plus && b > a) [a, b] = [b, a];
  const v = plus ? a + b : a - b;
  return { question: `${fmtDec(a, 2)} ${plus ? '+' : '-'} ${fmtDec(b, 2)} = ?`, check: decCheck(v, 2), answer: fmtDec(v, 2), solution: `소수점 자리를 맞춰 계산: ${fmtDec(v, 2)}` };
});
// 초5
add(5, '5-1 자연수의 혼합 계산', 'g5_mixed', '괄호가 있는 혼합 계산', () => {
  let a, b, c, k; do { a = R(20, 80); b = R(2, 9); c = R(2, 9); k = R(2, 5); } while (a - (b + c) * k <= 0);
  return { question: `${a} - (${b} + ${c}) × ${k} = ?`, check: intCheck(a - (b + c) * k), answer: String(a - (b + c) * k), solution: `괄호 먼저 ${b + c}, 곱셈 ${(b + c) * k}, 뺄셈 ${a - (b + c) * k}` };
});
add(5, '5-1 약수와 배수', 'g5_gcd', '최대공약수', () => {
  let g, x, y; do { g = R(2, 12); x = R(2, 9); y = R(2, 9); } while (x === y || gcd(x, y) !== 1);
  const a = g * x, b = g * y;
  return { question: `${a}${josa(a)} ${b}의 최대공약수를 구하세요.`, check: intCheck(g), answer: String(g), solution: `${a} = ${g}×${x}, ${b} = ${g}×${y} → ${g}` };
});
add(5, '5-1 약수와 배수', 'g5_lcm', '최소공배수', () => {
  let a, b; do { a = R(4, 18); b = R(4, 18); } while (a === b || gcd(a, b) === 1 || lcm(a, b) > 150);
  return { question: `${a}${josa(a)} ${b}의 최소공배수를 구하세요.`, check: intCheck(lcm(a, b)), answer: String(lcm(a, b)), solution: `최대공약수 ${gcd(a, b)} → ${a}×${b}÷${gcd(a, b)} = ${lcm(a, b)}` };
});
add(5, '5-1 약분과 통분', 'g5_reduce', '기약분수로 나타내기', () => {
  let x, y; do { y = R(3, 12); x = R(1, y - 1); } while (gcd(x, y) !== 1);
  const k = R(2, 6);
  return { question: `${x * k}/${y * k}${josa(x * k, ['을', '를'])} 기약분수로 나타내세요.`, check: { type: 'num', n: x, d: y, reduced: true }, answer: `${x}/${y}`, solution: `분모와 분자를 ${k}로 나누면 ${x}/${y}` };
});
add(5, '5-1 분수의 덧셈과 뺄셈', 'g5_fadd', '분모가 다른 분수의 덧셈·뺄셈', () => {
  let d1, d2, n1, n2; do { [n1, d1] = pf(2, 9); [n2, d2] = pf(2, 9); } while (d1 === d2);
  let plus = R(0, 1); if (!plus && n1 * d2 <= n2 * d1) plus = 1;
  const r = red(plus ? n1 * d2 + n2 * d1 : n1 * d2 - n2 * d1, d1 * d2), L = lcm(d1, d2);
  return { question: `${n1}/${d1} ${plus ? '+' : '-'} ${n2}/${d2} = ?\n(기약분수로)`, check: { type: 'num', n: r.n, d: r.d, reduced: true }, answer: fmtFrac(r.n, r.d),
    solution: `분모를 ${L}로 통분: ${n1 * L / d1}/${L} ${plus ? '+' : '-'} ${n2 * L / d2}/${L} → ${fmtFrac(r.n, r.d)}` };
});
add(5, '5-2 분수의 곱셈', 'g5_fmul', '분수의 곱셈', () => {
  if (R(0, 1)) { const k = R(2, 9); let n, d; do { d = R(2, 12); n = R(1, d - 1); } while (gcd(n, d) !== 1); const r = red(n * k, d);
    return { question: `${n}/${d} × ${k} = ?\n(기약분수로)`, check: { type: 'num', n: r.n, d: r.d, reduced: true }, answer: fmtFrac(r.n, r.d), solution: `${n}×${k}/${d} = ${n * k}/${d} = ${fmtFrac(r.n, r.d)}` }; }
  const [n1, d1] = pf(2, 9), [n2, d2] = pf(2, 9); const r = red(n1 * n2, d1 * d2);
  return { question: `${n1}/${d1} × ${n2}/${d2} = ?\n(기약분수로)`, check: { type: 'num', n: r.n, d: r.d, reduced: true }, answer: fmtFrac(r.n, r.d), solution: `분자끼리, 분모끼리 곱해 ${n1 * n2}/${d1 * d2} = ${fmtFrac(r.n, r.d)}` };
});
add(5, '5-2 소수의 곱셈', 'g5_dmul', '소수의 곱셈', () => {
  const a = R(11, 99), b = R(11, 99);
  return { question: `${fmtDec(a, 1)} × ${fmtDec(b, 1)} = ?`, check: decCheck(a * b, 2), answer: fmtDec(a * b, 2), solution: `${a} × ${b} = ${a * b}, 소수점 아래 두 자리 → ${fmtDec(a * b, 2)}` };
});
// 초6
add(6, '6-1 분수의 나눗셈 / 6-2', 'g6_fdiv', '분수의 나눗셈', () => {
  const [n1, d1] = pf(2, 9), [n2, d2] = pf(2, 9); const r = red(n1 * d2, d1 * n2);
  return { question: `${n1}/${d1} ÷ ${n2}/${d2} = ?\n(기약분수로)`, check: { type: 'num', n: r.n, d: r.d, reduced: true }, answer: fmtFrac(r.n, r.d), solution: `${n1}/${d1} × ${d2}/${n2} = ${n1 * d2}/${d1 * n2} = ${fmtFrac(r.n, r.d)}` };
});
add(6, '6-2 소수의 나눗셈', 'g6_ddiv', '소수의 나눗셈', () => {
  const b = R(2, 49), q = R(12, 99); // b/10, q/10
  return { question: `${fmtDec(b * q, 2)} ÷ ${fmtDec(b, 1)} = ?`, check: decCheck(q, 1), answer: fmtDec(q, 1), solution: `둘 다 10배: ${fmtDec(b * q, 1)} ÷ ${b} = ${fmtDec(q, 1)}` };
});
add(6, '6-1 비와 비율', 'g6_pct', '비율을 백분율로', () => {
  const b = pick([2, 4, 5, 10, 20, 25, 50]), a = R(1, b - 1);
  return { question: `전체 ${b}명 중 ${a}명이 안경을 썼습니다. 안경을 쓴 학생은 전체의 몇 %인가요?`, check: intCheck(a * 100 / b), answer: `${a * 100 / b}%`, solution: `${a}/${b} × 100 = ${a * 100 / b}%` };
});
add(6, '6-2 비례식과 비례배분', 'g6_prop', '비례식에서 □ 구하기', () => {
  let a, b; do { a = R(2, 9); b = R(2, 9); } while (a === b); const k = R(2, 6);
  return { question: `${a} : ${b} = ${a * k} : □ 에서 □에 알맞은 수는?`, check: intCheck(b * k), answer: String(b * k), solution: `전항이 ${k}배 → 후항도 ${k}배: ${b * k}` };
});
add(6, '6-2 원의 넓이', 'g6_circle', '원의 넓이 (원주율 3.14)', () => {
  const r = R(2, 15);
  return { question: `반지름이 ${r} cm인 원의 넓이는 몇 cm²인가요? (원주율 3.14)`, check: decCheck(r * r * 314, 2), answer: `${fmtDec(r * r * 314, 2)} cm²`, solution: `${r} × ${r} × 3.14 = ${fmtDec(r * r * 314, 2)}` };
});

export const GENERATORS = G;
export function generate(id) { const g = G.find(x => x.id === id); const p = g.fn(); return { ...p, kind: 'gen', genId: id, unit: g.unit, label: g.label }; }
