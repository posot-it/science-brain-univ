import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 4B. 순환전압전류법 (CV) — 확산 + Butler-Volmer 경계를 직접 계산하는 디지털 시뮬레이션
// R → O + e⁻ (처음엔 R만), 전위를 E° − 0.30 V → E° + 0.30 V → 되돌아오기
const F = 96485, RT = 8.314 * 298.15, f = F / RT;
const D = 1e-5, AREA = 0.0707, ALPHA = 0.5, SPAN = 0.3;
const KIN = {
  rev: { label: '가역 (k° = 1 cm/s)', k0: 1 },
  quasi: { label: '준가역 (k° = 0.003)', k0: 0.003 },
  irr: { label: '비가역 (k° = 2×10⁻⁵)', k0: 2e-5 },
};
const NX = 150;
const CACHE = {};

function simulate(v, kin, C) {
  const key = `${v}-${kin}-${C}`;
  if (CACHE[key]) return CACHE[key];
  const k0 = KIN[kin].k0;
  const T = (4 * SPAN) / v; // 한 바퀴 시간
  const L = 6 * Math.sqrt(D * T);
  const dx = L / NX;
  const dt = (0.45 * dx * dx) / D;
  const steps = Math.ceil(T / dt);
  const lam = (D * dt) / (dx * dx);
  let R = new Float64Array(NX + 1).fill(1), O = new Float64Array(NX + 1).fill(0);
  const out = [], prof = [];
  const h = dx / D;
  const every = Math.max(1, Math.floor(steps / 60));
  for (let s = 0; s <= steps; s++) {
    const tt = s * dt;
    const eta = tt < T / 2 ? -SPAN + v * tt : SPAN - v * (tt - T / 2); // E − E°
    const kf = k0 * Math.exp((1 - ALPHA) * f * eta), kb = k0 * Math.exp(-ALPHA * f * eta);
    const J = (kf * R[1] - kb * O[1]) / (1 + h * (kf + kb)); // 산화 플럭스 (C* = 1 단위)
    R[0] = R[1] - J * h;
    O[0] = O[1] + J * h;
    const i = F * AREA * J * C * 1e-6 * 1e6; // μA (C mM → mol/cm³ = C·1e-6)
    if (s % 2 === 0) out.push([eta, i, tt / T]);
    if (s % every === 0) prof.push({ p: tt / T, R: Array.from(R), O: Array.from(O) });
    const nR = new Float64Array(NX + 1), nO = new Float64Array(NX + 1);
    nR[NX] = 1; nO[NX] = 0;
    for (let j = 1; j < NX; j++) {
      nR[j] = R[j] + lam * (R[j + 1] - 2 * R[j] + R[j - 1]);
      nO[j] = O[j] + lam * (O[j + 1] - 2 * O[j] + O[j - 1]);
    }
    nR[0] = R[0]; nO[0] = O[0];
    R = nR; O = nO;
  }
  let ipa = -Infinity, ipc = Infinity, Epa = 0, Epc = 0;
  out.forEach(([e, i, ph]) => { if (ph < 0.5 && i > ipa) { ipa = i; Epa = e; } if (ph >= 0.5 && i < ipc) { ipc = i; Epc = e; } });
  const res = { out, prof, ipa, ipc, Epa, Epc, L };
  CACHE[key] = res;
  return res;
}

export default {
  id: '4B',
  code: '4B',
  title: '순환전압전류법 (Cyclic Voltammetry)',
  defaults: { v: 100, kin: 'rev', E0: 0.25, C: 1 },
  animated: true,
  meta: {
    subtitle: '전위를 왕복으로 훑으며 흐르는 전류를 그린 CV를, 전극 앞 확산층의 농도 분포와 함께 봅니다. 주사 속도와 전자 이동 속도(k°)를 바꾸면 봉우리 높이와 간격이 달라집니다.',
    tags: ['오리 모양 CV', 'ΔEp ≈ 59 mV', 'i_p ∝ √v', '확산층'],
    presets: [
      { label: '가역 · 100 mV/s', values: { kin: 'rev', v: 100 } },
      { label: '가역 · 1000 mV/s', values: { kin: 'rev', v: 1000 } },
      { label: '준가역 (간격 벌어짐)', values: { kin: 'quasi', v: 100 } },
      { label: '비가역 (돌아오는 봉우리 없음)', values: { kin: 'irr', v: 100 } },
    ],
    summary: [
      '전위를 E°′보다 높게 올리면 전극 표면의 환원형(R)이 산화형(O)으로 바뀌며 산화 전류가 흐릅니다. 표면 R이 바닥나면 멀리서 확산해 오는 R에만 기대야 해서 전류가 봉우리를 지나 줄어듭니다.',
      '되돌아 내려오면 표면에 쌓인 O가 다시 환원되어 반대 방향 봉우리가 생깁니다. 빠른(가역) 전자 이동이면 두 봉우리 간격 ΔEp ≈ 59/n mV이고, 중간점 (E_pa + E_pc)/2가 형식 전위 E°′입니다.',
      '봉우리 전류는 Randles–Ševčík 식에 따라 주사 속도의 제곱근에 비례합니다. 전자 이동이 느리면(준가역·비가역) 더 큰 과전압이 필요해 봉우리 간격이 벌어지고, 비가역이면 돌아오는 봉우리가 사라집니다.',
    ],
    quizzes: [
      {
        q: '가역계에서 주사 속도를 4배로 하면 봉우리 전류는?',
        options: ['2배', '4배', '그대로'],
        answer: 0,
        exp: 'i_p ∝ v^(1/2)이므로 √4 = 2배입니다. 빠르게 훑으면 확산층이 얇아 농도 기울기가 가파르기 때문이에요.',
      },
      {
        q: '25 °C 가역 1전자 반응의 ΔEp는?',
        options: ['약 59 mV이고 주사 속도와 무관', '주사 속도에 비례해 커짐', '0 mV'],
        answer: 0,
        exp: 'Nernst 평형이 계속 유지되므로 봉우리 위치가 주사 속도와 상관없이 E°′ ± 약 29 mV에 옵니다 (실측은 57~59 mV).',
      },
      {
        q: '주사 속도를 높일수록 ΔEp가 계속 벌어진다면?',
        options: ['전자 이동이 느린 준가역계', '가역계', '농도가 너무 묽음'],
        answer: 0,
        exp: '빠르게 훑을수록 전자 이동이 따라가지 못해 더 큰 과전압이 필요합니다. 이 벌어짐으로 k°를 구할 수 있어요 (Nicholson 방법).',
      },
    ],
    guide: {
      axes: ['왼쪽 · 가로축 전위 E (V vs. Ag/AgCl), 세로축 전류 i (μA, 위가 산화)', '오른쪽 위 · 전극에서 떨어진 거리에 따른 R(파랑)·O(빨강) 농도'],
      points: [
        { n: 1, title: '산화 봉우리 (E_pa, i_pa)', see: '앞으로 훑을 때 위쪽 꼭대기.', means: '표면 R이 거의 다 산화되어 공급이 확산에 막히기 시작한 순간입니다. 오른쪽 농도 그림에서 파랑 곡선이 전극 쪽에서 0으로 떨어져 있어요.' },
        { n: 2, title: '환원 봉우리 (E_pc, i_pc)', see: '되돌아올 때 아래쪽 꼭대기.', means: '앞에서 만든 O가 다시 R로 바뀌는 전류입니다. i_pc/i_pa ≈ 1이면 생성물이 안정하고, 작으면 O가 다른 반응으로 사라진 것입니다.' },
        { n: 3, title: '두 봉우리 가운데 = E°′, 간격 = ΔEp', see: '두 봉우리 전위 사이의 거리와 중간점.', means: '간격이 59 mV 근처면 빠른(가역) 전자 이동, 더 벌어지면 느린 전자 이동입니다. 중간점으로 물질의 형식 전위를 읽어요.' },
      ],
      eqs: [
        { f: 'i_p = 2.69×10⁵ · n^(3/2) · A · D^(1/2) · C · v^(1/2)', terms: [['n', '전자 수'], ['A', '전극 넓이 (cm²)'], ['D', '확산 계수 (cm²/s)'], ['C', '농도 (mol/cm³)'], ['v', '주사 속도 (V/s)']], read: 'i_p를 √v에 대해 그려 직선이면 확산 지배입니다. 기울기에서 D나 C를 구할 수 있어요.' },
        { f: 'E°′ = (E_pa + E_pc)/2,   ΔEp = E_pa − E_pc ≈ 59/n mV', terms: [['ΔEp', '봉우리 간격']], read: '가역계에서만 성립합니다. 실험 ΔEp가 70~200 mV면 준가역, 돌아오는 봉우리가 없으면 비가역으로 판단해요.' },
      ],
      theory: '전극 앞에서는 전자 이동으로 표면 농도가 바뀌고, 그 차이를 메우려 분자가 확산해 옵니다. 확산층 두께는 대략 √(D·t)로 자라서, 천천히 훑을수록 두꺼워지고 농도 기울기(= 전류)가 완만해집니다. 이것이 i_p ∝ √v의 뿌리입니다.',
    },
  },

  controls(p) {
    return `
      ${slider('v', '주사 속도 v', { min: 10, max: 1000, step: 10, value: p.v, unit: 'mV/s' })}
      ${choice('kin', '전자 이동 속도', Object.entries(KIN).map(([k, x]) => ({ value: k, label: x.label })), p.kin, 1)}
      ${slider('E0', '형식 전위 E°′', { min: -0.2, max: 0.6, step: 0.01, value: p.E0, unit: 'V', fmt: (v) => v.toFixed(2) })}
      ${slider('C', '농도', { min: 0.2, max: 5, step: 0.1, value: p.C, unit: 'mM', fmt: (v) => v.toFixed(1) })}
      ${note('빨간 점이 전위를 따라 한 바퀴 돌아요. 오른쪽 위 그림은 그 순간 전극 앞 농도 분포입니다.', 'teal')}
    `;
  },

  render(p, t) {
    const S = simulate(p.v / 1000, p.kin, p.C);
    const phase = (t * 0.18) % 1;
    const curIdx = Math.min(S.out.length - 1, Math.floor(phase * S.out.length));
    const [etaNow, iNow] = S.out[curIdx];
    const pr = S.prof.reduce((b, q) => (Math.abs(q.p - phase) < Math.abs(b.p - phase) ? q : b), S.prof[0]);

    const X0 = 56, Y0 = 34, W = 300, H = 250;
    const iAbs = Math.max(Math.abs(S.ipa), Math.abs(S.ipc), 1) * 1.15;
    const gx = (eta) => X0 + ((eta + SPAN) / (2 * SPAN)) * W;
    const gy = (i) => Y0 + H / 2 - (i / iAbs) * (H / 2);
    const pts = S.out.map(([e, i]) => [gx(e), gy(i)]);
    let ticks = '';
    for (let e = -0.3; e <= 0.3001; e += 0.15) ticks += text(gx(e), Y0 + H + 14, (p.E0 + e).toFixed(2), { size: 9.5, anchor: 'middle', opacity: 0.7 });
    const iStep = iAbs > 40 ? 20 : iAbs > 15 ? 10 : 5;
    for (let i = -Math.floor(iAbs / iStep) * iStep; i <= iAbs; i += iStep) ticks += text(X0 - 6, gy(i) + 3, i, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const hasPc = S.ipc < -0.05 * S.ipa;
    const mid = (S.Epa + S.Epc) / 2;

    // 확산층 농도 (오른쪽 위)
    const X1 = 420, Y1 = 34, W1 = 200, H1 = 110;
    const cx = (j) => X1 + (j / NX) * W1;
    const cy = (c) => Y1 + H1 - c * H1;
    const Rl = pr.R.map((c, j) => [cx(j), cy(c)]);
    const Ol = pr.O.map((c, j) => [cx(j), cy(Math.min(1, c))]);
    // 전위 파형 (오른쪽 아래)
    const Y2 = 190, H2 = 86;
    const wx = (ph) => X1 + ph * W1;
    const wy = (e) => Y2 + H2 / 2 - (e / SPAN) * (H2 / 2) * 0.9;

    const svg = stageSvg(`
      ${text(X0, 16, `순환전압전류곡선 · ${KIN[p.kin].label}`, { size: 11.5, weight: 800 })}
      <line x1="${X0}" y1="${gy(0)}" x2="${X0 + W}" y2="${gy(0)}" stroke="currentColor" stroke-opacity="0.25"/>
      <line x1="${gx(0)}" y1="${Y0}" x2="${gx(0)}" y2="${Y0 + H}" stroke="#0F766E" stroke-opacity="0.35" stroke-dasharray="3 3"/>
      ${text(gx(0) + 3, Y0 + 10, 'E°′', { size: 9, color: '#0F766E', weight: 700 })}
      ${polyline(pts, '#4F46E5', 2.2)}
      <circle cx="${gx(etaNow)}" cy="${gy(iNow)}" r="6" fill="#DC2626" stroke="#fff" stroke-width="2"/>
      ${axes(X0, Y0, W, H, 'E (V)', 'i (μA)')}${ticks}
      ${text(X0 + W - 4, Y0 + 12, '산화 ↑', { size: 9, anchor: 'end', opacity: 0.6 })}
      ${text(X0 + W - 4, Y0 + H - 6, '환원 ↓', { size: 9, anchor: 'end', opacity: 0.6 })}
      ${pin(gx(S.Epa), gy(S.ipa), 1, { dx: 18, dy: -6 })}
      ${hasPc ? pin(gx(S.Epc), gy(S.ipc), 2, { dx: -18, dy: 6 }) : ''}
      ${hasPc ? `<line x1="${gx(S.Epa)}" y1="${gy(0) - 14}" x2="${gx(S.Epc)}" y2="${gy(0) - 14}" stroke="#DB2777" stroke-width="1.6"/>${pin(gx(mid), gy(0) - 14, 3, { dx: 0, dy: -18 })}` : ''}

      ${text(X1, 16, '전극 앞 농도 (지금 순간)', { size: 11.5, weight: 800 })}
      <rect x="${X1 - 10}" y="${Y1}" width="8" height="${H1}" fill="#334155"/>
      ${text(X1 - 6, Y1 + H1 + 12, '전극', { size: 8.5, anchor: 'middle' })}
      ${polyline(Rl, '#2563EB', 2)}
      ${polyline(Ol, '#DC2626', 2)}
      ${text(X1 + W1 - 4, cy(1) + 12, 'R (환원형)', { size: 9, anchor: 'end', color: '#2563EB', weight: 700 })}
      ${text(X1 + W1 - 4, cy(0) - 6, 'O (산화형)', { size: 9, anchor: 'end', color: '#DC2626', weight: 700 })}
      <line x1="${X1}" y1="${Y1 + H1}" x2="${X1 + W1}" y2="${Y1 + H1}" stroke="currentColor" stroke-opacity="0.5"/>
      ${text(X1 + W1, Y1 + H1 + 12, `거리 → (${(S.L * 10).toFixed(2)} mm)`, { size: 8.5, anchor: 'end', opacity: 0.7 })}

      ${text(X1, Y2 - 10, '걸어 준 전위 (시간에 따라)', { size: 11, weight: 800 })}
      ${polyline([[wx(0), wy(-SPAN)], [wx(0.5), wy(SPAN)], [wx(1), wy(-SPAN)]], '#0F172A', 1.8)}
      <circle cx="${wx(phase)}" cy="${wy(etaNow)}" r="4.5" fill="#DC2626"/>
      <line x1="${X1}" y1="${Y2 + H2}" x2="${X1 + W1}" y2="${Y2 + H2}" stroke="currentColor" stroke-opacity="0.5"/>
      ${text(X1 + W1, Y2 + H2 + 12, `시간 (한 바퀴 ${((4 * SPAN) / (p.v / 1000)).toFixed(1)} s)`, { size: 8.5, anchor: 'end', opacity: 0.7 })}
    `, 300);

    const dEp = (S.Epa - S.Epc) * 1000;
    return {
      cond: `v = ${p.v} mV/s · E°′ = ${p.E0.toFixed(2)} V · C = ${p.C.toFixed(1)} mM · 전극 넓이 0.0707 cm² · D = 1×10⁻⁵ cm²/s`,
      svg,
      metrics: [
        { label: '산화 봉우리 i_pa', value: `${S.ipa.toFixed(1)} μA`, color: 'indigo' },
        { label: '봉우리 간격 ΔEp', value: hasPc ? `${dEp.toFixed(0)} mV` : '돌아오는 봉우리 없음', color: hasPc && dEp < 70 ? 'teal' : 'rose', small: !hasPc },
        { label: '중간점 (E_pa+E_pc)/2', value: hasPc ? `${(p.E0 + mid).toFixed(3)} V` : '—', color: 'dark' },
        { label: '|i_pc/i_pa| (바탕선 보정 전)', value: hasPc ? Math.abs(S.ipc / S.ipa).toFixed(2) : '0', color: 'amber' },
      ],
    };
  },
};
