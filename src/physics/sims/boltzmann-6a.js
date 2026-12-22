import { choice, slider, note, stageSvg, text, sci } from '../../lab-kit/ui.js';

// 6A. 볼츠만 분포와 분자 분배함수
const KB_CM = 0.695035; // cm⁻¹/K  (k_B / hc)

const SYSTEMS = {
  vib: { label: '조화 진동자 (등간격, g = 1)', unit: 'ν̃', E: (n, s) => n * s, g: () => 1, def: 300, min: 50, max: 3000, step: 10 },
  rot: { label: '강체 회전자 (E = BJ(J+1), g = 2J+1)', unit: 'B', E: (J, s) => s * J * (J + 1), g: (J) => 2 * J + 1, def: 10, min: 0.5, max: 60, step: 0.5 },
  two: { label: '두 준위 계 (g₀ = 1, g₁ = 1)', unit: 'Δε', E: (n, s) => n * s, g: () => 1, def: 200, min: 20, max: 2000, step: 10, levels: 2 },
};

function levels(sys, s, T, nMax = 400) {
  const kT = KB_CM * T;
  const list = [];
  let q = 0;
  const N = SYSTEMS[sys].levels || nMax;
  for (let n = 0; n < N; n++) {
    const E = SYSTEMS[sys].E(n, s);
    const g = SYSTEMS[sys].g(n);
    const w = g * Math.exp(-E / kT);
    list.push({ n, E, g, w });
    q += w;
    if (n > 8 && w / q < 1e-9) break;
  }
  let Eavg = 0;
  list.forEach((l) => { l.p = l.w / q; Eavg += l.p * l.E; });
  return { list, q, Eavg, kT };
}

export default {
  id: '6A',
  code: '6A',
  title: '볼츠만 분포와 분자 분배함수',
  defaults: { sys: 'vib', s: 300, T: 300 },
  meta: {
    subtitle: '온도와 준위 간격을 바꾸며 각 준위의 점유 확률과 분배함수 q(= 쓸 수 있는 준위의 수)가 어떻게 변하는지 확인',
    tags: ['볼츠만 인자', '분배함수 q', '축퇴도 g', '평균 에너지'],
    presets: [
      { label: 'N₂ 진동 (2330 cm⁻¹), 상온', values: { sys: 'vib', s: 2330, T: 300 } },
      { label: 'I₂ 진동 (214 cm⁻¹), 상온', values: { sys: 'vib', s: 214, T: 300 } },
      { label: 'HCl 회전 (B = 10.6 cm⁻¹)', values: { sys: 'rot', s: 10.6, T: 300 } },
      { label: 'CO 회전 (B = 1.93 cm⁻¹)', values: { sys: 'rot', s: 1.93, T: 300 } },
      { label: '두 준위 고온 극한', values: { sys: 'two', s: 100, T: 3000 } },
    ],
    summary: [
      '열평형에서 준위 i의 점유 확률은 pᵢ = gᵢ e^(−εᵢ/kT) / q 입니다. 준위 간격이 kT(상온에서 약 208 cm⁻¹)보다 훨씬 크면 거의 모든 분자가 바닥 상태에 있습니다.',
      '분자 분배함수 q = Σ gᵢ e^(−εᵢ/kT)는 그 온도에서 실제로 쓸 수 있는 준위의 수입니다. 진동은 q = 1/(1 − e^(−hcν̃/kT)), 회전은 고온에서 q ≈ kT/(hcB)로 근사됩니다.',
      '회전 준위는 축퇴도 2J+1 때문에 바닥(J = 0)이 아니라 중간 J에서 점유가 가장 큽니다(J_max ≈ √(kT/2hcB) − ½). 두 준위 계는 T → ∞에서도 위쪽 점유가 50 %를 넘지 못합니다(밀도 반전은 열평형으로 불가능).',
    ],
    quizzes: [
      {
        q: '상온(300 K)에서 N₂(ν̃ = 2330 cm⁻¹)의 진동 분배함수 q에 가장 가까운 값은?',
        options: ['약 1.00', '약 2', '약 11'],
        answer: 0,
        exp: 'hcν̃/kT ≈ 2330/208 ≈ 11.2 → e^(−11.2) ≈ 10⁻⁵ 이므로 q ≈ 1, 거의 모든 분자가 v = 0 입니다.',
      },
      {
        q: '강체 회전자에서 점유가 가장 큰 J가 0이 아닌 이유는?',
        options: ['J가 클수록 에너지가 낮아서', '축퇴도 2J+1이 커지는 효과가 볼츠만 인자 감소를 처음엔 이겨서', '회전 선택 규칙 ΔJ = ±1 때문에'],
        answer: 1,
        exp: '(2J+1)은 J에 따라 커지고 e^(−BJ(J+1)/kT)는 줄어들어, 두 곱이 중간 J에서 최대가 됩니다.',
      },
      {
        q: '두 준위 계(g₀ = g₁)에서 온도를 무한히 올리면 위 준위 점유 확률은?',
        options: ['1에 가까워진다', '1/2에 가까워진다', '0에 가까워진다'],
        answer: 1,
        exp: 'e^(−Δε/kT) → 1 이므로 p₁ = 1/(1 + e^(Δε/kT)) → 1/2 입니다.',
      },
    ],
  },

  controls(p) {
    const S = SYSTEMS[p.sys];
    const s = Math.min(S.max, Math.max(S.min, p.s));
    return `
      ${choice('sys', '계 종류', Object.entries(SYSTEMS).map(([k, v]) => ({ value: k, label: v.label })), p.sys, 1)}
      ${slider('s', `준위 간격 ${S.unit}`, { min: S.min, max: S.max, step: S.step, value: s, unit: 'cm⁻¹' })}
      ${slider('T', '온도 T', { min: 10, max: 3000, step: 10, value: p.T, unit: 'K' })}
      ${note(`지금 kT = <b>${(KB_CM * p.T).toFixed(0)} cm⁻¹</b>. 막대 길이는 각 준위의 점유 확률입니다.`, 'teal')}
    `;
  },

  render(p) {
    const S = SYSTEMS[p.sys];
    const s = Math.min(S.max, Math.max(S.min, p.s));
    const { list, q, Eavg, kT } = levels(p.sys, s, p.T);
    const shown = list.slice(0, p.sys === 'rot' ? 16 : 9);
    const Etop = Math.max(shown[shown.length - 1].E, kT * 1.2, s);
    const X0 = 70, Y0 = 26, H = 280;
    const ys = (E) => Y0 + H - (E / Etop) * (H - 10);
    const maxP = Math.max(...shown.map((l) => l.p));
    let lv = '';
    shown.forEach((l) => {
      const y = ys(l.E);
      const bar = (l.p / maxP) * 240;
      lv += `<line x1="${X0}" y1="${y}" x2="${X0 + 90}" y2="${y}" stroke="#334155" stroke-width="2"/>`;
      if (shown.length <= 10 || l.n % 2 === 0 || l.n < 6) {
        lv += text(X0 - 6, y + 4, `${p.sys === 'rot' ? 'J' : 'n'}=${l.n}`, { size: 9.5, anchor: 'end', opacity: 0.8, mono: true });
        if (l.g > 1 && l.n < 8) lv += text(X0 + 94, y + 4, `g=${l.g}`, { size: 8.5, opacity: 0.6, mono: true });
      }
      lv += `<rect x="${X0 + 130}" y="${y - 3.5}" width="${Math.max(0.5, bar)}" height="7" rx="2" fill="#0F766E" fill-opacity="${0.35 + 0.65 * (l.p / maxP)}"/>`;
      if (l.p > 0.004) lv += text(X0 + 136 + bar, y + 4, `${(l.p * 100).toFixed(l.p > 0.1 ? 0 : 1)}%`, { size: 9, opacity: 0.85, mono: true });
    });
    const yk = ys(kT);
    const ya = ys(Eavg);
    const svg = stageSvg(`
      <line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.5"/>
      ${text(X0 - 8, Y0 - 8, '에너지 (cm⁻¹)', { size: 10.5, opacity: 0.75 })}
      ${text(X0 + 130, Y0 - 8, '점유 확률 pᵢ', { size: 10.5, opacity: 0.75 })}
      ${lv}
      ${yk > Y0 ? `<line x1="${X0}" y1="${yk}" x2="${X0 + 400}" y2="${yk}" stroke="#F59E0B" stroke-dasharray="5 4" stroke-width="1.5"/>${text(X0 + 404, yk + 4, 'kT', { size: 11, weight: 800, color: '#D97706' })}` : ''}
      ${ya > Y0 ? `<line x1="${X0}" y1="${ya}" x2="${X0 + 400}" y2="${ya}" stroke="#7C3AED" stroke-dasharray="2 3" stroke-width="1.5"/>${text(X0 + 404 + (Math.abs(ya - yk) < 12 ? 22 : 0), ya + 4, '⟨ε⟩', { size: 11, weight: 800, color: '#7C3AED' })}` : ''}
      <rect x="500" y="40" width="126" height="110" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(512, 62, '분배함수 q', { size: 10.5, opacity: 0.8 })}
      ${text(512, 88, q.toFixed(q < 10 ? 3 : 1), { size: 20, weight: 800, color: '#0F766E', mono: true })}
      ${text(512, 112, '≈ 쓸 수 있는 준위 수', { size: 9.5, opacity: 0.7 })}
      ${text(512, 134, `ε/kT = ${(s / kT).toFixed(2)}`, { size: 9.5, opacity: 0.7, mono: true })}
    `);
    const top = list.reduce((a, b) => (b.p > a.p ? b : a));
    return {
      cond: `${S.label} · 간격 ${s} cm⁻¹ · T = ${p.T} K`,
      svg,
      metrics: [
        { label: '분배함수 q', value: q.toFixed(3), color: 'teal' },
        { label: '바닥 상태 점유', value: `${(list[0].p * 100).toFixed(1)} %`, color: 'indigo' },
        { label: '가장 많이 점유된 준위', value: `${p.sys === 'rot' ? 'J' : 'n'} = ${top.n}`, color: 'amber' },
        { label: '평균 에너지 ⟨ε⟩', value: `${sci(Eavg, 3)} cm⁻¹`, color: 'rose' },
      ],
    };
  },
};
