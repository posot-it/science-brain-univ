import { choice, slider, toggle, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 1A. 다양성자 산-염기 적정 & 분율 조성(α)
// 0.100 M 산 10.0 mL를 0.100 M NaOH로 적정 (당량점 = 10, 20, 30 mL)
const CA = 0.1, VA = 10, CB = 0.1, KW = 1e-14;
const ACIDS = {
  H3PO4: { label: '인산 H₃PO₄', pKa: [2.15, 7.2, 12.35], z0: 0, sp: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'] },
  H2CO3: { label: '탄산 H₂CO₃', pKa: [6.35, 10.33], z0: 0, sp: ['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'] },
  maleic: { label: '말레산 H₂M', pKa: [1.92, 6.27], z0: 0, sp: ['H₂M', 'HM⁻', 'M²⁻'] },
  glycine: { label: '글라이신 H₂Gly⁺', pKa: [2.35, 9.78], z0: 1, sp: ['H₂Gly⁺', 'HGly (쯔비터)', 'Gly⁻'] },
};
const SP_COL = ['#0F766E', '#4F46E5', '#DB2777', '#D97706'];

function alphas(a, pH) {
  const H = 10 ** -pH;
  const Ka = a.pKa.map((p) => 10 ** -p);
  const n = Ka.length;
  const t = [H ** n];
  let prod = 1;
  for (let k = 1; k <= n; k++) { prod *= Ka[k - 1]; t.push(prod * H ** (n - k)); }
  const s = t.reduce((x, y) => x + y, 0);
  return t.map((v) => v / s);
}

// 전하 균형으로 pH 풀기 (이분법)
function phAt(a, V) {
  const Vt = VA + V;
  const cT = (CA * VA) / Vt, na = (CB * V) / Vt;
  const f = (pH) => {
    const H = 10 ** -pH;
    const al = alphas(a, pH);
    let neg = 0;
    al.forEach((x, k) => { neg += (k - a.z0) * x; });
    return H + na - KW / H - cT * neg;
  };
  let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

const CURVE_CACHE = {};
function curve(key) {
  if (CURVE_CACHE[key]) return CURVE_CACHE[key];
  const a = ACIDS[key];
  const pts = [];
  for (let i = 0; i <= 280; i++) { const V = (35 * i) / 280; pts.push([V, phAt(a, V)]); }
  CURVE_CACHE[key] = pts;
  return pts;
}

export default {
  id: '1A',
  code: '1A',
  title: '다양성자 산-염기 적정 & 분율 조성(α)',
  defaults: { acid: 'H3PO4', V: 5, alphaLine: true },
  meta: {
    subtitle: '0.100 M 다양성자 산 10.0 mL에 0.100 M NaOH를 넣으며 적정 곡선(pH–V)과 화학종 분율도(α–pH)를 한 화면에서 연결해 봅니다.',
    tags: ['당량점', '반당량점 pH = pKa', '분율 α', '완충 구간'],
    presets: [
      { label: '제1 반당량점', values: { acid: 'H3PO4', V: 5 } },
      { label: '제1 당량점', values: { acid: 'H3PO4', V: 10 } },
      { label: '제2 반당량점', values: { acid: 'H3PO4', V: 15 } },
      { label: '탄산 (pKa 가까움)', values: { acid: 'H2CO3', V: 5 } },
    ],
    summary: [
      '다양성자 산은 Kₐ₁ > Kₐ₂ > Kₐ₃ 순서로 양성자를 하나씩 내놓기 때문에, pKa 차이가 크면(대략 4 이상) 적정 곡선에 당량점 도약이 여러 번 나타납니다.',
      '반당량점에서는 짝산과 짝염기 농도가 같아 pH = pKa가 되고, 두 화학종 분율이 α = 0.50에서 교차합니다. 이곳이 완충 용량이 가장 큰 평평한 구간입니다.',
      '제1 당량점에서는 양쪽성 중간종(H₂PO₄⁻)이 가장 많고 pH ≈ (pKₐ₁ + pKₐ₂)/2 입니다. 마지막 pKa가 너무 크면(인산 pKₐ₃ = 12.35) 물의 자체 이온화에 묻혀 도약이 보이지 않습니다.',
    ],
    quizzes: [
      {
        q: '인산 적정에서 pH = 7.20(= pKₐ₂)일 때 가장 많은 두 화학종과 분율은?',
        options: ['H₃PO₄와 H₂PO₄⁻가 0.50씩', 'H₂PO₄⁻와 HPO₄²⁻가 0.50씩', 'HPO₄²⁻만 1.00'],
        answer: 1,
        exp: 'pH = pKₐ₂는 제2 반당량점이라 짝산 H₂PO₄⁻와 짝염기 HPO₄²⁻가 같은 농도(α = 0.50)로 교차합니다.',
      },
      {
        q: '인산의 제3 당량점(30 mL) 도약이 거의 안 보이는 까닭은?',
        options: ['PO₄³⁻가 침전하기 때문', 'pKₐ₃(12.35)가 너무 커서 강염기 쪽 pH 완충과 물의 이온화에 묻히기 때문', 'NaOH가 다 떨어졌기 때문'],
        answer: 1,
        exp: 'pH 12 근처에서는 넣은 OH⁻ 대부분이 그대로 남아 pH를 정하므로 HPO₄²⁻ → PO₄³⁻ 반응의 끝이 날카롭게 드러나지 않습니다.',
      },
      {
        q: '탄산(pKa 6.35, 10.33) 대신 말레산(pKa 1.92, 6.27)을 적정하면 제1 당량점 도약은?',
        options: ['더 뚜렷하다', '더 흐릿하다', '같다'],
        answer: 1,
        exp: '말레산의 pKₐ₁ 1.92는 강산에 가까워 처음부터 pH가 낮고 완충 구간이 짧아, 제1 당량점 전후 pH 차이가 탄산보다 작게 보입니다. 도약 크기는 이웃한 두 pKa 차이와 pKₐ₁ 크기가 함께 정합니다.',
      },
    ],
    guide: {
      axes: ['왼쪽 그래프 · 가로축 NaOH 부피 V (mL), 세로축 pH', '오른쪽 그래프 · 가로축 pH, 세로축 화학종 분율 α (0~1)'],
      points: [
        { n: 1, title: '반당량점: pH = pKₐ₁', see: '적정 곡선이 가장 평평한 곳(5 mL). 오른쪽에서는 첫 두 분율선이 0.50에서 만납니다.', means: '[HA⁻] = [H₂A]라서 log 항이 0이 되고 pH가 곧 pKa입니다. 여기서 산을 더 넣거나 빼도 pH가 잘 안 변해요 (완충 용량 최대).' },
        { n: 2, title: '제1 당량점: 수직 도약', see: 'pH가 짧은 부피 안에서 크게 뛰는 곳(10 mL).', means: '첫 번째 양성자가 모두 중화된 순간입니다. 도약 한가운데가 종말점이고, 이 pH 근처에서 색이 바뀌는 지시약을 고릅니다.' },
        { n: 3, title: '중간종이 가장 많은 꼭대기', see: '오른쪽 분율도에서 가운데 화학종(H₂PO₄⁻ 등) 곡선이 1에 가까이 솟은 곳.', means: '양쪽성 화학종만 남은 상태라 pH ≈ (pKₐ₁ + pKₐ₂)/2. 적정 곡선의 제1 당량점과 같은 pH입니다.' },
      ],
      eqs: [
        { f: 'pH = pKₐₙ + log([Aⁿ⁻] / [HA⁽ⁿ⁻¹⁾⁻])', terms: [['pKₐₙ', 'n번째 해리 상수의 −log'], ['[Aⁿ⁻]/[HA]', '짝염기 : 짝산 비']], read: '비가 1이면 pH = pKa, 비가 10배 커질 때마다 pH가 1씩 오릅니다. 그래서 완충 구간은 pKa ± 1 정도입니다.' },
        { f: 'α_k = [H₍ₙ₋ₖ₎Aᵏ⁻] / C_T,   Σα_k = 1', terms: [['α_k', 'k번째 화학종이 차지하는 비율'], ['C_T', '모든 형태를 더한 전체 농도']], read: '분율도는 pH만의 함수라 농도와 상관없이 모양이 같습니다. 세로선 하나를 그으면 그 pH에서 무엇이 몇 %인지 바로 읽혀요.' },
      ],
      theory: '적정 곡선과 분율도는 같은 평형을 다른 축으로 본 그림입니다. 왼쪽 곡선의 현재 pH에서 오른쪽에 세로선을 내리면, 지금 비커 속 화학종 비율이 나옵니다. 곡선이 평평한 곳은 두 화학종이 비슷하게 섞인 완충 구간이고, 가파른 곳은 한 화학종이 거의 다 바뀐 당량점입니다.',
    },
  },

  controls(p) {
    return `
      ${choice('acid', '적정할 산', Object.entries(ACIDS).map(([k, a]) => ({ value: k, label: a.label })), p.acid, 2)}
      ${slider('V', '넣은 NaOH 부피', { min: 0, max: 35, step: 0.25, value: p.V, unit: 'mL', fmt: (v) => v.toFixed(2) })}
      ${toggle('alphaLine', '분율도에 현재 pH 세로선', p.alphaLine)}
      ${note(`0.100 M 산 10.0 mL · 0.100 M NaOH. 당량점은 10, 20${ACIDS[p.acid].pKa.length > 2 ? ', 30' : ''} mL에 옵니다.`, 'teal')}
    `;
  },

  render(p) {
    const a = ACIDS[p.acid];
    const pts = curve(p.acid);
    const pH = phAt(a, p.V);
    const al = alphas(a, pH);
    const dom = al.indexOf(Math.max(...al));

    // 왼쪽: 적정 곡선
    const X0 = 50, Y0 = 40, W = 270, H = 236;
    const gx = (v) => X0 + (v / 35) * W;
    const gy = (ph) => Y0 + H - (ph / 14) * H;
    let ticks = '';
    for (let v = 0; v <= 35; v += 5) ticks += text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let ph = 0; ph <= 14; ph += 2) ticks += text(X0 - 6, gy(ph) + 3, ph, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const eqV = a.pKa.map((_, i) => 10 * (i + 1));
    const eqLines = eqV.map((v) => `<line x1="${gx(v)}" y1="${Y0}" x2="${gx(v)}" y2="${Y0 + H}" stroke="#94A3B8" stroke-dasharray="3 4"/>`).join('');
    const pkaLines = a.pKa.map((pk) => `<line x1="${X0}" y1="${gy(pk)}" x2="${X0 + W}" y2="${gy(pk)}" stroke="#0F766E" stroke-opacity="0.25" stroke-dasharray="2 3"/>${text(X0 + W + 3, gy(pk) + 3, `pKa ${pk}`, { size: 8.5, color: '#0F766E' })}`).join('');
    const half1 = phAt(a, 5), eq1 = phAt(a, 10);

    // 오른쪽: 분율도
    const X1 = 390, W1 = 230;
    const hx = (ph) => X1 + (ph / 14) * W1;
    const hy = (v) => Y0 + H - v * H;
    let fr = '';
    for (let k = 0; k < a.sp.length; k++) {
      const line = [];
      for (let i = 0; i <= 140; i++) { const ph = (14 * i) / 140; line.push([hx(ph), hy(alphas(a, ph)[k])]); }
      fr += polyline(line, SP_COL[k], 2.2);
    }
    // 분율선 이름표 (각 화학종이 가장 많은 pH에)
    const peaks = a.sp.map((_, k) => {
      const lo = k === 0 ? 0 : a.pKa[k - 1], hi = k === a.sp.length - 1 ? 14 : a.pKa[k];
      return k === 0 ? Math.max(1.1, lo + (hi - lo) * 0.25) : k === a.sp.length - 1 ? Math.min(13.4, lo + (hi - lo) * 0.6) : (lo + hi) / 2;
    });
    const labels = a.sp.map((s, k) => text(hx(peaks[k]), Y0 - 6 + (k % 2) * 0, s, { size: 9, anchor: 'middle', weight: 700, color: SP_COL[k] })).join('');
    let ticks2 = '';
    for (let ph = 0; ph <= 14; ph += 2) ticks2 += text(hx(ph), Y0 + H + 14, ph, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let v = 0; v <= 1.001; v += 0.25) ticks2 += text(X1 - 6, hy(v) + 3, v.toFixed(2), { size: 9, anchor: 'end', opacity: 0.7 });
    const midPH = (a.pKa[0] + a.pKa[1]) / 2;

    const svg = stageSvg(`
      ${text(X0, 16, '적정 곡선 (pH vs. NaOH 부피)', { size: 11.5, weight: 800 })}
      ${text(X1, 16, '화학종 분율도 (α vs. pH)', { size: 11.5, weight: 800 })}
      <rect x="${gx(Math.max(0, 5 - 2.5))}" y="${Y0}" width="${gx(7.5) - gx(2.5)}" height="${H}" fill="#0F766E" fill-opacity="0.06"/>
      ${eqLines}${pkaLines}
      ${polyline(pts.map(([v, ph]) => [gx(v), gy(ph)]), '#0F172A', 2.4)}
      <circle cx="${gx(p.V)}" cy="${gy(pH)}" r="6" fill="${SP_COL[dom]}" stroke="#fff" stroke-width="2"/>
      ${axes(X0, Y0, W, H, 'V NaOH (mL)', 'pH')}${ticks}
      ${pin(gx(5), gy(half1), 1, { dx: -18, dy: -22 })}
      ${pin(gx(10), gy(eq1), 2, { dx: 18, dy: 6 })}

      ${fr}${labels}
      ${p.alphaLine ? `<line x1="${hx(pH)}" y1="${Y0}" x2="${hx(pH)}" y2="${Y0 + H}" stroke="#0F172A" stroke-width="1.4" stroke-dasharray="4 3"/>${al.map((v, k) => (v > 0.02 ? `<circle cx="${hx(pH)}" cy="${hy(v)}" r="4" fill="${SP_COL[k]}" stroke="#fff" stroke-width="1.5"/>` : '')).join('')}` : ''}
      ${axes(X1, Y0, W1, H, 'pH', 'α')}${ticks2}
      ${pin(hx(a.pKa[0]), hy(0.5), 1, { dx: 14, dy: 16 })}
      ${pin(hx(midPH), hy(alphas(a, midPH)[1]), 3, { dx: 0, dy: 22 })}
    `, 312);

    const d = 0.1;
    const pa = phAt(a, Math.max(0, p.V - d)), pb = phAt(a, p.V + d);
    const beta = ((CB * (p.V + d - Math.max(0, p.V - d))) / (VA + p.V) / Math.max(1e-6, pb - pa)) * 1000;
    const nextEq = eqV.find((v) => v > p.V + 0.01);
    return {
      cond: `${a.label} · V(NaOH) = ${p.V.toFixed(2)} mL · pKa = ${a.pKa.join(', ')}`,
      svg,
      metrics: [
        { label: '현재 pH', value: pH.toFixed(2), color: 'teal' },
        { label: '가장 많은 화학종', value: `${a.sp[dom]} (${(al[dom] * 100).toFixed(0)}%)`, color: 'indigo', small: true },
        { label: '다음 당량점까지', value: nextEq ? `${(nextEq - p.V).toFixed(2)} mL` : '모두 지남', color: 'amber' },
        { label: '완충 용량 β (mM/pH)', value: beta.toFixed(1), color: 'dark' },
      ],
    };
  },
};
