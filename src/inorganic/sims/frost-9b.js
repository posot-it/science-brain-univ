import { choice, slider, note, stageSvg, axes, text } from '../../lab-kit/ui.js';

// 9-B. 프로스트(산화 상태) 도표: nE° (V) vs 산화수
const SETS = {
  mnA: { label: 'Mn · 산성 (pH 0)', pts: [[0, 0, 'Mn'], [2, -2.36, 'Mn²⁺'], [3, -0.85, 'Mn³⁺'], [4, 0.10, 'MnO₂'], [6, 4.62, 'MnO₄²⁻'], [7, 5.18, 'MnO₄⁻']] },
  mnB: { label: 'Mn · 염기성 (pH 14)', pts: [[0, 0, 'Mn'], [2, -3.12, 'Mn(OH)₂'], [3, -3.37, 'Mn₂O₃'], [4, -3.22, 'MnO₂'], [6, -2.02, 'MnO₄²⁻'], [7, -1.46, 'MnO₄⁻']] },
  fe: { label: 'Fe · 산성', pts: [[0, 0, 'Fe'], [2, -0.88, 'Fe²⁺'], [3, -0.11, 'Fe³⁺'], [6, 6.49, 'FeO₄²⁻']] },
  cu: { label: 'Cu · 산성', pts: [[0, 0, 'Cu'], [1, 0.52, 'Cu⁺'], [2, 0.68, 'Cu²⁺']] },
};

export default {
  id: '9B',
  code: '9-B',
  title: '프로스트 도표로 읽는 산화·환원 안정성',
  defaults: { set: 'mnA', a: 3, b: 5 },
  meta: {
    subtitle: '산화 상태별 nE° 그래프에서 가장 안정한 상태, 불균등화·균등화가 일어나는 화학종, 두 상태 사이 표준 전위를 기울기로 읽기',
    tags: ['nE° = −ΔG°/F', '불균등화', '균등화', '표준 환원 전위'],
    presets: [
      { label: 'Mn³⁺ 불균등화 (산성)', values: { set: 'mnA', a: 2, b: 1 } },
      { label: 'MnO₄⁻ / Mn²⁺ 전위', values: { set: 'mnA', a: 5, b: 1 } },
      { label: '염기성에서 Mn₂O₃는?', values: { set: 'mnB', a: 2, b: 1 } },
      { label: 'Cu⁺ 불균등화', values: { set: 'cu', a: 1, b: 0 } },
    ],
    summary: [
      '프로스트 도표는 원소(0)를 기준으로 각 산화 상태의 nE°(= −ΔG°/F)를 산화수 N에 대해 그린 것입니다. 가장 아래 점이 열역학적으로 가장 안정한 상태입니다(산성 Mn에서는 Mn²⁺).',
      '두 점을 이은 선의 기울기가 그 두 상태 사이의 표준 환원 전위 E° 입니다. 기울기가 가파를수록(오른쪽 위로) 높은 산화 상태가 강한 산화제입니다(MnO₄⁻ → Mn²⁺, 1.51 V).',
      '어떤 점이 양옆 이웃을 이은 선보다 위에 있으면(볼록) 불균등화하고, 아래에 있으면(오목) 양옆 두 상태가 섞여 그 상태로 균등화됩니다. pH가 바뀌면 화학종과 도표 모양이 함께 바뀝니다.',
    ],
    quizzes: [
      {
        q: '프로스트 도표에서 Mn³⁺ 점이 Mn²⁺–MnO₂를 이은 선보다 위에 있다면?',
        options: ['Mn³⁺는 Mn²⁺와 MnO₂로 불균등화한다', 'Mn³⁺가 가장 안정하다', 'Mn²⁺와 MnO₂가 반응해 Mn³⁺가 된다'],
        answer: 0,
        exp: '볼록한 점은 양옆 두 상태의 평균보다 G가 높아서 2Mn³⁺ → Mn²⁺ + MnO₂(+4) 쪽이 자발적입니다.',
      },
      {
        q: '산성 Mn 도표에서 MnO₄⁻(7, 5.18)와 Mn²⁺(2, −2.36) 사이 표준 전위는?',
        options: ['약 1.51 V', '약 0.75 V', '약 7.54 V'],
        answer: 0,
        exp: 'E° = Δ(nE°)/ΔN = (5.18 − (−2.36)) / (7 − 2) ≈ 1.51 V 입니다.',
      },
      {
        q: '도표에서 가장 낮은 점이 의미하는 것은?',
        options: ['가장 강한 산화제', '열역학적으로 가장 안정한 산화 상태', '가장 빠르게 반응하는 상태'],
        answer: 1,
        exp: 'nE° = −ΔG°/F 이므로 가장 낮은 점이 깁스 에너지가 가장 낮은 상태입니다. 반응 속도는 알 수 없습니다.',
      },
    ],
  },

  controls(p) {
    const pts = SETS[p.set].pts;
    const a = Math.min(p.a, pts.length - 1), b = Math.min(p.b, pts.length - 1);
    return `
      ${choice('set', '원소 · 조건', Object.entries(SETS).map(([k, v]) => ({ value: k, label: v.label })), p.set, 2)}
      ${slider('a', '살펴볼 화학종', { min: 0, max: pts.length - 1, step: 1, value: a, fmt: (i) => `${pts[i][2]} (${pts[i][0] > 0 ? '+' : ''}${pts[i][0]})` })}
      ${slider('b', '비교할 화학종 (기울기 = E°)', { min: 0, max: pts.length - 1, step: 1, value: b, fmt: (i) => `${pts[i][2]} (${pts[i][0] > 0 ? '+' : ''}${pts[i][0]})` })}
      ${note('주황 점선 = 두 화학종 사이 E°. 살펴볼 화학종의 양옆 이웃을 이은 회색 선보다 점이 위면 불균등화, 아래면 안정(균등화 생성물)입니다.', 'teal')}
    `;
  },

  render(p) {
    const S = SETS[p.set];
    const pts = S.pts;
    const a = Math.min(p.a, pts.length - 1), b = Math.min(p.b, pts.length - 1);
    const nMax = pts[pts.length - 1][0];
    const ys0 = pts.map((q) => q[1]);
    const ymin = Math.min(...ys0) - 0.8, ymax = Math.max(...ys0) + 0.8;
    const X0 = 70, Y0 = 26, W = 380, H = 270;
    const xs = (n) => X0 + (n / nMax) * W;
    const ys = (v) => Y0 + H - ((v - ymin) / (ymax - ymin)) * H;
    let grid = '';
    for (let n = 0; n <= nMax; n++) grid += `<line x1="${xs(n)}" y1="${Y0}" x2="${xs(n)}" y2="${Y0 + H}" stroke="#E2E8F0"/>${text(xs(n), Y0 + H + 14, n, { size: 10, anchor: 'middle', opacity: 0.7 })}`;
    const step = ymax - ymin > 6 ? 2 : 1;
    for (let v = Math.ceil(ymin / step) * step; v <= ymax; v += step) grid += `<line x1="${X0}" y1="${ys(v)}" x2="${X0 + W}" y2="${ys(v)}" stroke="#E2E8F0"/>${text(X0 - 6, ys(v) + 4, v, { size: 9.5, anchor: 'end', opacity: 0.7 })}`;
    const path = pts.map((q, i) => `${i ? 'L' : 'M'}${xs(q[0])} ${ys(q[1])}`).join(' ');
    // 이웃 판정
    let verdict = '양 끝 화학종 (이웃이 한쪽뿐)';
    let hull = '';
    if (a > 0 && a < pts.length - 1) {
      const [n1, v1] = pts[a - 1], [n2, v2] = pts[a + 1];
      const vLine = v1 + ((v2 - v1) * (pts[a][0] - n1)) / (n2 - n1);
      const above = pts[a][1] > vLine;
      verdict = above ? `불균등화 → ${pts[a - 1][2]} + ${pts[a + 1][2]}` : '불균등화하지 않음 (오목)';
      hull = `<line x1="${xs(n1)}" y1="${ys(v1)}" x2="${xs(n2)}" y2="${ys(v2)}" stroke="#64748B" stroke-width="1.6" stroke-dasharray="3 3"/>
        <line x1="${xs(pts[a][0])}" y1="${ys(pts[a][1])}" x2="${xs(pts[a][0])}" y2="${ys(vLine)}" stroke="${above ? '#BE185D' : '#0F766E'}" stroke-width="2"/>`;
    }
    const E = a !== b ? (pts[a][1] - pts[b][1]) / (pts[a][0] - pts[b][0]) : null;
    const slope = a !== b ? `<line x1="${xs(pts[a][0])}" y1="${ys(pts[a][1])}" x2="${xs(pts[b][0])}" y2="${ys(pts[b][1])}" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="6 4"/>` : '';
    const minI = ys0.indexOf(Math.min(...ys0));
    let dots = '';
    pts.forEach((q, i) => {
      const on = i === a, cmp = i === b;
      dots += `<circle cx="${xs(q[0])}" cy="${ys(q[1])}" r="${on ? 8 : cmp ? 6.5 : 5}" fill="${on ? '#BE185D' : cmp ? '#F59E0B' : i === minI ? '#0F766E' : '#334155'}" stroke="#fff" stroke-width="2"/>`;
      dots += text(xs(q[0]) + (q[0] === nMax ? -8 : 8), ys(q[1]) - 9, q[2], { size: on ? 11.5 : 10, weight: on ? 800 : 600, anchor: q[0] === nMax ? 'end' : 'start' });
    });
    const svg = stageSvg(`
      <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="#fff"/>
      ${grid}
      ${axes(X0, Y0, W, H, '산화수 N', 'nE° (V)')}
      <path d="${path}" fill="none" stroke="#334155" stroke-width="2"/>
      ${hull}${slope}${dots}
      <rect x="470" y="30" width="156" height="128" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(482, 52, S.label, { size: 10.5, weight: 800 })}
      ${text(482, 76, '가장 안정한 상태', { size: 9.5, opacity: 0.75 })}
      ${text(482, 94, pts[minI][2], { size: 13, weight: 800, color: '#0F766E' })}
      ${text(482, 118, `${pts[a][2]} ↔ ${pts[b][2]}`, { size: 9.5, opacity: 0.75 })}
      ${text(482, 138, E === null ? '같은 화학종' : `E° = ${E.toFixed(2)} V`, { size: 13, weight: 800, color: '#B45309', mono: true })}
      <rect x="470" y="170" width="156" height="120" rx="10" fill="#FFF1F2" stroke="#FDA4AF"/>
      ${text(482, 192, `${pts[a][2]}의 운명`, { size: 10.5, weight: 800, color: '#BE185D' })}
      ${verdict.split(' → ').map((t, i) => text(482, 214 + i * 18, (i ? '→ ' : '') + t, { size: 10, weight: 600 })).join('')}
      ${text(482, 270, 'nE° = −ΔG°/F', { size: 9.5, opacity: 0.7, mono: true })}
    `);
    return {
      cond: `${S.label} · 살펴볼 ${pts[a][2]} · 비교 ${pts[b][2]}`,
      svg,
      metrics: [
        { label: `E°(${pts[a][2]}/${pts[b][2]})`, value: E === null ? '—' : `${E.toFixed(2)} V`, color: 'amber' },
        { label: '불균등화 판정', value: verdict.startsWith('불균등화 →') ? '불균등화함' : verdict.startsWith('불균등화하지') ? '안정' : '판정 불가(끝)', color: verdict.startsWith('불균등화 →') ? 'rose' : 'teal' },
        { label: '가장 안정한 상태', value: pts[minI][2], color: 'teal' },
        { label: `${pts[a][2]}의 ΔG°f 상대값`, value: `${(-pts[a][1] * 96.485).toFixed(0)} kJ/mol`, color: 'indigo' },
      ],
    };
  },
};
