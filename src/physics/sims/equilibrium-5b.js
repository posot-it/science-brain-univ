import { slider, toggle, note, stageSvg, axes, polyline, text, sci } from '../../lab-kit/ui.js';

// 5B. 반응 진행도와 깁스 에너지 최소: N₂O₄(g) ⇌ 2NO₂(g)
const R = 8.314;
const DH = 57200; // J/mol
const DS = 175.8; // J/(mol·K)

const dG0 = (T) => DH - T * DS;
const Kp = (T) => Math.exp(-dG0(T) / (R * T));
// N₂O₄ 1 mol에서 시작, 진행도 ξ: N₂O₄ 1−ξ, NO₂ 2ξ, 전체 1+ξ  →  K = 4ξ²P / (1−ξ²)
const xiEq = (K, P) => Math.sqrt(K / (K + 4 * P));
// 계의 깁스 에너지 (μ°(N₂O₄) = 0 기준, kJ)
function G(xi, T, P) {
  const nA = 1 - xi, nB = 2 * xi, n = 1 + xi;
  const term = (ni) => (ni > 1e-12 ? ni * Math.log((ni / n) * P) : 0);
  return (xi * dG0(T) + R * T * (term(nA) + term(nB))) / 1000;
}

export default {
  id: '5B',
  code: '5B',
  title: '반응 진행도와 깁스 에너지 최소 (화학 평형)',
  defaults: { T: 298, P: 1, vh: true },
  meta: {
    subtitle: 'N₂O₄ ⇌ 2NO₂에서 G(ξ) 곡선의 바닥이 평형임을 보고, 온도·압력이 평형 위치를 옮기는 방식 확인',
    tags: ['반응 진행도 ξ', 'ΔrG = ΔrG° + RT ln Q', '평형 상수', '반트호프 식'],
    presets: [
      { label: '25 °C, 1 bar', values: { T: 298, P: 1 } },
      { label: '얼음물 (0 °C)', values: { T: 273, P: 1 } },
      { label: '뜨거운 물 (80 °C)', values: { T: 353, P: 1 } },
      { label: '압축 (10 bar)', values: { T: 298, P: 10 } },
      { label: 'ΔrG° = 0 온도', values: { T: 325, P: 1 } },
    ],
    summary: [
      '일정 T, P에서 계의 깁스 에너지 G는 반응 진행도 ξ의 함수이고, 기울기 (∂G/∂ξ) = ΔrG = ΔrG° + RT ln Q 입니다. G가 가장 낮은 지점(ΔrG = 0, Q = K)이 평형입니다.',
      '순수한 반응물·생성물보다 혼합물의 G가 낮은 이유는 혼합 엔트로피(RT Σ n ln x) 때문입니다. 그래서 ΔrG° > 0이어도 반응이 조금은 진행합니다.',
      '반트호프 식 d ln K / d(1/T) = −ΔrH°/R: 흡열 반응(ΔH > 0)은 온도를 올리면 K가 커집니다. 압력은 K를 바꾸지 않지만 몰수가 늘어나는 반응의 평형 진행도 ξ를 줄입니다(르샤틀리에).',
    ],
    quizzes: [
      {
        q: 'G(ξ) 곡선의 한 점에서 기울기가 음수라면?',
        options: ['ΔrG < 0, 정반응이 자발적으로 진행한다', '이미 평형이다', '역반응이 자발적이다'],
        answer: 0,
        exp: '기울기 = ΔrG 입니다. 음수이면 ξ가 커지는(정반응) 쪽으로 G가 낮아집니다.',
      },
      {
        q: '일정 온도에서 전체 압력을 높이면 N₂O₄ ⇌ 2NO₂ 의 K와 ξeq는?',
        options: ['K 증가, ξeq 증가', 'K 그대로, ξeq 감소', 'K 감소, ξeq 그대로'],
        answer: 1,
        exp: 'Kp는 온도만의 함수입니다. 다만 K = 4ξ²P/(1−ξ²)에서 P가 커지면 같은 K를 맞추려고 ξ가 줄어듭니다.',
      },
      {
        q: '반트호프 그래프(ln K vs 1/T)의 기울기가 −6900 K라면 ΔrH°는?',
        options: ['약 −57 kJ/mol', '약 +57 kJ/mol', '약 +6.9 kJ/mol'],
        answer: 1,
        exp: '기울기 = −ΔrH°/R → ΔrH° = 6900 × 8.314 ≈ 57.4 kJ/mol(흡열)입니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('T', '온도 T', { min: 250, max: 420, step: 1, value: p.T, fmt: (v) => `${v} K (${(v - 273.15).toFixed(0)} °C)` })}
      ${slider('P', '전체 압력 P', { min: 0.1, max: 10, step: 0.1, value: p.P, unit: 'bar', fmt: (v) => v.toFixed(1) })}
      ${toggle('vh', '반트호프 그래프 보기', p.vh)}
      ${note('ΔrH° = +57.2 kJ/mol (흡열), ΔrS° = +175.8 J/(mol·K). 플라스크 색이 진할수록 갈색 NO₂가 많습니다.', 'teal')}
    `;
  },

  render(p) {
    const { T, P } = p;
    const K = Kp(T);
    const xe = xiEq(K, P);
    const X0 = 60, Y0 = 26, W = 330, H = 250;
    const pts = [];
    let gmin = Infinity, gmax = -Infinity;
    for (let i = 0; i <= 200; i++) {
      const xi = i / 200;
      const g = G(xi, T, P);
      pts.push([xi, g]);
      gmin = Math.min(gmin, g); gmax = Math.max(gmax, g);
    }
    const pad = (gmax - gmin) * 0.12 + 0.2;
    const xs = (xi) => X0 + xi * W;
    const ys = (g) => Y0 + H - ((g - (gmin - pad)) / (gmax - gmin + 2 * pad)) * H;
    const ge = G(xe, T, P);
    // 순수 성분을 이은 직선 (혼합 없음)
    const g0 = G(0, T, P), g1 = G(1, T, P);
    const xNO2 = (2 * xe) / (1 + xe);
    const brown = `rgba(146, 64, 14, ${(0.08 + 0.8 * xNO2).toFixed(2)})`;

    // 반트호프 삽입 그래프
    let vh = '';
    if (p.vh) {
      const B0 = 470, BW = 140, BY = 42, BH = 110;
      const inv = (t) => 1 / t;
      const imin = inv(420), imax = inv(250);
      const lmin = Math.log(Kp(250)), lmax = Math.log(Kp(420));
      const bx = (i) => B0 + ((i - imin) / (imax - imin)) * BW;
      const by = (l) => BY + BH - ((l - lmin) / (lmax - lmin)) * BH;
      const zero = by(0);
      vh = `
        <rect x="${B0 - 26}" y="${BY - 28}" width="${BW + 40}" height="${BH + 62}" rx="10" fill="#fff" stroke="#CBD5E1"/>
        ${text(B0 - 16, BY - 12, '반트호프: ln K – 1/T', { size: 10, weight: 700 })}
        <line x1="${B0}" y1="${BY + BH}" x2="${B0 + BW}" y2="${BY + BH}" stroke="currentColor" stroke-opacity="0.5"/>
        <line x1="${B0}" y1="${BY}" x2="${B0}" y2="${BY + BH}" stroke="currentColor" stroke-opacity="0.5"/>
        ${zero > BY && zero < BY + BH ? `<line x1="${B0}" y1="${zero}" x2="${B0 + BW}" y2="${zero}" stroke="#94A3B8" stroke-dasharray="3 3"/>${text(B0 + BW, zero - 3, 'K = 1', { size: 8.5, anchor: 'end', opacity: 0.7 })}` : ''}
        <line x1="${bx(imin)}" y1="${by(lmax)}" x2="${bx(imax)}" y2="${by(lmin)}" stroke="#B45309" stroke-width="2.2"/>
        <circle cx="${bx(inv(T))}" cy="${by(Math.log(K))}" r="4.5" fill="#0F766E" stroke="#fff" stroke-width="1.5"/>
        ${text(B0 + BW, BY + BH + 13, '1/T →', { size: 9, anchor: 'end', opacity: 0.7 })}
        ${text(B0 - 16, BY + BH + 28, `기울기 −ΔH°/R = ${(-DH / R).toFixed(0)} K`, { size: 9.5, weight: 700, color: '#B45309' })}`;
    }

    // 플라스크
    const fx = 540, fy = p.vh ? 272 : 150;
    const flask = `
      <path d="M${fx - 12} ${fy - 62} v28 l-34 50 a10 10 0 0 0 9 15 h74 a10 10 0 0 0 9 -15 l-34 -50 v-28 z" fill="${brown}" stroke="#475569" stroke-width="2"/>
      <rect x="${fx - 16}" y="${fy - 68}" width="32" height="7" rx="2" fill="#94A3B8"/>
      ${text(fx, fy + 48, `NO₂ 몰분율 ${xNO2.toFixed(2)}`, { size: 10.5, weight: 700, anchor: 'middle' })}`;

    const svg = stageSvg(`
      ${axes(X0, Y0, W, H, '반응 진행도 ξ (mol)', 'G (kJ, N₂O₄ 1 mol 기준)')}
      ${text(X0, Y0 + H + 16, '0 (순수 N₂O₄)', { size: 9.5, anchor: 'start', opacity: 0.7 })}
      ${text(X0 + W, Y0 + H + 16, '1 (순수 NO₂ 2 mol)', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      <line x1="${xs(0)}" y1="${ys(g0)}" x2="${xs(1)}" y2="${ys(g1)}" stroke="#94A3B8" stroke-dasharray="5 4"/>
      ${text(xs(0.5) + 4, (ys(g0) + ys(g1)) / 2 - 6, '혼합이 없다면', { size: 9.5, opacity: 0.6 })}
      ${polyline(pts.map(([a, b]) => [xs(a), ys(b)]), '#0F766E', 2.6)}
      <line x1="${xs(xe)}" y1="${Y0}" x2="${xs(xe)}" y2="${Y0 + H}" stroke="#F59E0B" stroke-dasharray="4 3"/>
      <circle cx="${xs(xe)}" cy="${ys(ge)}" r="6" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${text(xs(xe) + (xe > 0.7 ? -8 : 8), ys(ge) + 22, `평형 ξ = ${xe.toFixed(3)}`, { size: 11, weight: 800, color: '#B45309', anchor: xe > 0.7 ? 'end' : 'start' })}
      ${text(xs(Math.max(0.04, xe / 2)), Y0 + 14, 'ΔrG < 0 →', { size: 10, weight: 700, color: '#0F766E', anchor: 'middle' })}
      ${xe < 0.9 ? text(xs((1 + xe) / 2), Y0 + 14, '← ΔrG > 0', { size: 10, weight: 700, color: '#BE185D', anchor: 'middle' }) : ''}
      ${vh}${flask}
    `);

    return {
      cond: `N₂O₄ ⇌ 2NO₂ · T = ${T} K · P = ${P.toFixed(1)} bar`,
      svg,
      metrics: [
        { label: 'ΔrG° (이 온도)', value: `${(dG0(T) / 1000).toFixed(2)} kJ/mol`, color: dG0(T) > 0 ? 'rose' : 'teal' },
        { label: '평형 상수 Kp', value: sci(K, 3), color: 'amber' },
        { label: '평형 진행도 ξeq', value: xe.toFixed(3), color: 'teal' },
        { label: 'N₂O₄ 해리 백분율', value: `${(xe * 100).toFixed(1)} %`, color: 'indigo' },
      ],
    };
  },
};
