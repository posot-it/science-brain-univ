import { choice, slider, toggle, note, stageSvg, text } from '../../lab-kit/ui.js';

// 6B. 이원자 분자의 진동-회전 스펙트럼 (P·R 가지)
const KB_CM = 0.695035;
const H = 6.62607e-34, C = 2.99792e10, AMU = 1.66054e-27;
const MOLS = {
  hcl: { label: 'H³⁵Cl', nu0: 2886.0, B0: 10.44, B1: 10.14, m1: 1.00783, m2: 34.96885 },
  dcl: { label: 'D³⁵Cl', nu0: 2091.0, B0: 5.39, B1: 5.28, m1: 2.01410, m2: 34.96885 },
  co: { label: '¹²C¹⁶O', nu0: 2143.3, B0: 1.915, B1: 1.898, m1: 12.0, m2: 15.99491 },
};

export default {
  id: '6B',
  code: '6B',
  title: '진동-회전 스펙트럼과 결합 길이',
  defaults: { mol: 'hcl', T: 300, alpha: true },
  meta: {
    subtitle: 'HCl·DCl·CO의 IR 흡수에서 P·R 가지가 생기는 이유, 선 간격 2B로 결합 길이를 구하는 방법 확인',
    tags: ['선택 규칙 Δv = ±1, ΔJ = ±1', 'P·R 가지', '회전 상수 B', '동위원소 효과'],
    presets: [
      { label: 'HCl 상온', values: { mol: 'hcl', T: 300 } },
      { label: 'HCl 저온 (80 K)', values: { mol: 'hcl', T: 80 } },
      { label: 'DCl (동위원소 치환)', values: { mol: 'dcl', T: 300 } },
      { label: 'CO 고온 (1000 K)', values: { mol: 'co', T: 1000 } },
    ],
    summary: [
      '진동 전이(Δv = +1)에는 회전 전이 ΔJ = ±1이 함께 일어납니다. ΔJ = +1은 높은 파수 쪽 R 가지, ΔJ = −1은 낮은 파수 쪽 P 가지이고, ΔJ = 0이 금지라 띠 가운데(ν̃₀)에 빈자리가 생깁니다.',
      '선 사이 간격은 약 2B 이고 B = h / (8π²cμr²) 이므로 간격에서 결합 길이 r을 구할 수 있습니다. 선 세기는 처음 준위의 볼츠만 점유 (2J+1)e^(−BJ(J+1)hc/kT)를 따릅니다.',
      'v = 1 상태는 결합이 조금 길어 B₁ < B₀ 입니다(진동-회전 상호작용). 그래서 R 가지 선 간격은 점점 좁아지고 P 가지는 넓어집니다. D로 바꾸면 μ가 커져 ν̃₀는 약 1/√2, B는 약 1/2이 됩니다.',
    ],
    quizzes: [
      {
        q: 'HCl IR 스펙트럼 띠 가운데(ν̃₀)에 흡수선이 없는 이유는?',
        options: ['ΔJ = 0 전이가 이원자 분자에서 금지되어서', 'v = 0 → 1 전이가 금지되어서', '그 파수에서 물이 흡수해서'],
        answer: 0,
        exp: '¹Σ 이원자 분자는 진동 전이 때 ΔJ = ±1만 허용되어 Q 가지(ΔJ = 0)가 없습니다.',
      },
      {
        q: '온도를 높이면 P·R 가지의 세기 최대 위치는?',
        options: ['띠 가운데로 모인다', '더 큰 J(띠 바깥쪽)로 이동한다', '변하지 않는다'],
        answer: 1,
        exp: '점유 최대 J_max ≈ √(kT/2hcB) − ½ 이 온도와 함께 커지므로 가장 센 선이 바깥으로 이동합니다.',
      },
      {
        q: 'HCl을 DCl로 바꿨을 때 회전 선 간격은?',
        options: ['약 2배로 넓어진다', '약 절반으로 좁아진다', '그대로이다'],
        answer: 1,
        exp: '환산 질량 μ가 약 2배가 되어 B ∝ 1/μ가 절반 정도로 줄고, 선 간격 2B도 좁아집니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('mol', '분자', Object.entries(MOLS).map(([k, v]) => ({ value: k, label: v.label })), p.mol, 3)}
      ${slider('T', '온도 T', { min: 40, max: 1500, step: 10, value: p.T, unit: 'K' })}
      ${toggle('alpha', 'B₁ < B₀ (진동-회전 상호작용) 반영', p.alpha)}
      ${note('막대 높이 = 상대 흡수 세기. 선 위 숫자는 아래 준위의 J 입니다 (R(J), P(J)).', 'teal')}
    `;
  },

  render(p) {
    const m = MOLS[p.mol];
    const B0 = m.B0, B1 = p.alpha ? m.B1 : m.B0;
    const kT = KB_CM * p.T;
    const pop = (J) => (2 * J + 1) * Math.exp((-B0 * J * (J + 1)) / kT);
    const lines = [];
    for (let J = 0; J < 60; J++) {
      const w = pop(J);
      if (J > 3 && w < 1e-3 * pop(Math.max(0, Math.round(Math.sqrt(kT / (2 * B0)) - 0.5)))) break;
      lines.push({ br: 'R', J, nu: m.nu0 + B1 * (J + 1) * (J + 2) - B0 * J * (J + 1), w });
      if (J >= 1) lines.push({ br: 'P', J, nu: m.nu0 + B1 * (J - 1) * J - B0 * J * (J + 1), w });
    }
    const wmax = Math.max(...lines.map((l) => l.w));
    const nus = lines.map((l) => l.nu);
    const span = Math.max(m.nu0 - Math.min(...nus), Math.max(...nus) - m.nu0) * 1.08 + 4 * B0;
    const X0 = 30, W = 580, Yb = 260, Hb = 180;
    const xs = (nu) => X0 + ((nu - (m.nu0 - span)) / (2 * span)) * W;
    let bars = '';
    const labelEvery = lines.length > 40 ? 4 : lines.length > 20 ? 2 : 1;
    lines.forEach((l) => {
      const h = (l.w / wmax) * Hb;
      const x = xs(l.nu);
      const col = l.br === 'R' ? '#0F766E' : '#BE185D';
      bars += `<line x1="${x.toFixed(1)}" y1="${Yb}" x2="${x.toFixed(1)}" y2="${(Yb - h).toFixed(1)}" stroke="${col}" stroke-width="${lines.length > 50 ? 1.2 : 2.2}"/>`;
      if (l.J % labelEvery === 0 && h > 14) bars += text(x, Yb - h - 4, l.J, { size: 8.5, anchor: 'middle', color: col, mono: true });
    });
    // 눈금
    let ticks = '';
    const step = span > 300 ? 100 : span > 120 ? 50 : 20;
    for (let v = Math.ceil((m.nu0 - span) / step) * step; v <= m.nu0 + span; v += step) {
      ticks += `<line x1="${xs(v)}" y1="${Yb}" x2="${xs(v)}" y2="${Yb + 4}" stroke="currentColor" stroke-opacity="0.5"/>${text(xs(v), Yb + 16, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })}`;
    }
    const mu = (m.m1 * m.m2) / (m.m1 + m.m2);
    const r = Math.sqrt(H / (8 * Math.PI ** 2 * C * mu * AMU * B0)) * 1e10;
    const Jmax = Math.max(0, Math.round(Math.sqrt(kT / (2 * B0)) - 0.5));
    // R(0)–R(1) 와 P(1)–P(2) 간격
    const R0 = m.nu0 + 2 * B1, R1 = m.nu0 + 6 * B1 - 2 * B0;
    const P1 = m.nu0 - 2 * B0, P2 = m.nu0 + 2 * B1 - 6 * B0;
    const svg = stageSvg(`
      <line x1="${X0}" y1="${Yb}" x2="${X0 + W}" y2="${Yb}" stroke="currentColor" stroke-opacity="0.6"/>
      ${ticks}
      ${text(X0 + W, Yb + 32, '파수 ν̃ (cm⁻¹)', { size: 10.5, anchor: 'end', opacity: 0.75 })}
      <line x1="${xs(m.nu0)}" y1="${Yb - Hb - 30}" x2="${xs(m.nu0)}" y2="${Yb}" stroke="#94A3B8" stroke-dasharray="4 4"/>
      ${text(xs(m.nu0), 30, `ν̃₀ = ${m.nu0} (빈자리: ΔJ = 0 금지)`, { size: 10, anchor: 'middle', weight: 700, opacity: 0.8 })}
      ${bars}
      ${text(xs(m.nu0) - 40, 56, '← P 가지 (ΔJ = −1)', { size: 12, weight: 800, color: '#BE185D', anchor: 'end' })}
      ${text(xs(m.nu0) + 40, 56, 'R 가지 (ΔJ = +1) →', { size: 12, weight: 800, color: '#0F766E' })}
      ${text(X0, 326, `${m.label}: B₀ = ${B0} cm⁻¹, B₁ = ${B1} cm⁻¹, μ = ${mu.toFixed(4)} u`, { size: 10, opacity: 0.8, mono: true })}
    `);
    return {
      cond: `${m.label} · T = ${p.T} K · kT = ${kT.toFixed(0)} cm⁻¹`,
      svg,
      metrics: [
        { label: '결합 길이 r (B₀에서)', value: `${r.toFixed(3)} Å`, color: 'teal' },
        { label: '가장 센 선의 J', value: `J = ${Jmax}`, color: 'amber' },
        { label: 'R(1)−R(0) 간격', value: `${(R1 - R0).toFixed(2)} cm⁻¹`, color: 'indigo' },
        { label: 'P(1)−P(2) 간격', value: `${(P1 - P2).toFixed(2)} cm⁻¹`, color: 'rose' },
      ],
    };
  },
};
