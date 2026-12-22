import { choice, note, stageSvg, axes, polyline, text, arrow } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11A. π-역결합과 CO 신축 진동 (톨먼 전자 변수)
// ν = (1/2πc)·√(k/μ)  →  같은 원자쌍이면 ν² ∝ k (결합 세기)
// 금속 d → CO π* 역결합이 강할수록 C≡O 결합이 약해져 ν(CO)가 낮아집니다.
const FREE_CO = 2143;
const K_FREE = 1857; // 자유 CO 힘상수 (N/m)

// (L)Ni(CO)₃의 A₁ ν(CO) — 톨먼 전자 변수 (cm⁻¹)
const TOLMAN = {
  ptbu3: { label: 'P(t-Bu)₃', nu: 2056.1, kind: '강한 σ-주개' },
  pme3: { label: 'PMe₃', nu: 2064.1, kind: 'σ-주개' },
  pan3: { label: 'P(C₆H₄OMe)₃', nu: 2066.0, kind: 'σ-주개' },
  pph3: { label: 'PPh₃', nu: 2068.9, kind: '기준' },
  pfc3: { label: 'P(C₆H₄F)₃', nu: 2071.3, kind: '약한 π-받개' },
  poet3: { label: 'P(OEt)₃', nu: 2076.3, kind: 'π-받개' },
  pcl3: { label: 'PCl₃', nu: 2097.0, kind: '강한 π-받개' },
};
// 등전자(d⁶) 육카보닐 계열: 금속 전하가 바뀌면 역결합이 바뀝니다.
const ISO = {
  ti: { label: '[Ti(CO)₆]²⁻', nu: 1748, q: -2 },
  v: { label: '[V(CO)₆]⁻', nu: 1859, q: -1 },
  cr: { label: 'Cr(CO)₆', nu: 2000, q: 0 },
  mn: { label: '[Mn(CO)₆]⁺', nu: 2094, q: 1 },
  fe: { label: '[Fe(CO)₆]²⁺', nu: 2204, q: 2 },
};
// 동위원소: 환산 질량 μ = m₁m₂/(m₁+m₂)
const ISOTOPE = {
  c12o16: { label: '¹²C¹⁶O', mu: (12 * 16) / 28 },
  c13o16: { label: '¹³C¹⁶O', mu: (13 * 16) / 29 },
  c12o18: { label: '¹²C¹⁸O', mu: (12 * 18) / 30 },
};

export default {
  id: '11A',
  code: '11A',
  title: 'π-역결합과 CO 신축 진동',
  defaults: { set: 'iso', iso: 'cr', L: 'pph3', isotope: 'c12o16' },
  meta: {
    subtitle: '금속의 전하와 함께 있는 리간드를 바꾸며 금속 d → CO π* 역결합 세기가 IR의 ν(CO) 봉우리를 어디로 옮기는지 확인',
    tags: ['π-역결합', 'ν(CO)', '톨먼 전자 변수', 'ν ∝ √(k/μ)'],
    presets: [
      { label: 'Cr(CO)₆ 기준', values: { set: 'iso', iso: 'cr', isotope: 'c12o16' } },
      { label: '음이온 [V(CO)₆]⁻', values: { set: 'iso', iso: 'v', isotope: 'c12o16' } },
      { label: '비고전 카보닐 [Fe(CO)₆]²⁺', values: { set: 'iso', iso: 'fe', isotope: 'c12o16' } },
      { label: '톨먼: PCl₃ vs P(t-Bu)₃', values: { set: 'tolman', L: 'pcl3', isotope: 'c12o16' } },
    ],
    summary: [
      'CO는 C의 고립 전자쌍으로 금속에 σ-주개 결합을 하고, 비어 있는 π* 오비탈로 금속 d 전자를 되받는 π-역결합을 합니다. π*에 전자가 들어갈수록 C≡O 결합 차수가 줄어 IR 신축 진동수 ν(CO)가 자유 CO(2143 cm⁻¹)보다 낮아집니다.',
      '금속이 전자가 많을수록(음전하, 낮은 산화수) 역결합이 강해 ν(CO)가 크게 내려가고, 양전하가 되면 역결합이 약해집니다. [Fe(CO)₆]²⁺처럼 2143 cm⁻¹보다 높아지면 σ-주개 효과만 남은 “비고전 카보닐”입니다.',
      '같은 (L)Ni(CO)₃에서 L이 강한 σ-주개면 금속이 전자가 많아져 ν(CO)가 낮고, π-받개(PCl₃, 아인산 에스터)면 L이 금속 전자를 나눠 가져 ν(CO)가 높습니다. 이 값이 리간드의 전자 성질을 재는 톨먼 전자 변수입니다.',
    ],
    quizzes: [
      {
        q: 'Cr(CO)₆, [V(CO)₆]⁻, [Mn(CO)₆]⁺ 중 ν(CO)가 가장 낮은 것은?',
        options: ['[Mn(CO)₆]⁺', 'Cr(CO)₆', '[V(CO)₆]⁻'],
        answer: 2,
        exp: '음전하인 V가 d 전자를 CO π*로 가장 많이 밀어 넣어 C≡O 결합이 가장 약해지므로 ν(CO) ≈ 1859 cm⁻¹로 가장 낮습니다.',
      },
      {
        q: '(L)Ni(CO)₃에서 ν(CO)가 PMe₃ < PPh₃ < PCl₃ 순으로 커지는 이유는?',
        options: ['PCl₃가 가장 무거워서', 'PCl₃가 π-받개라 금속의 역결합 전자를 나눠 가져서', 'PMe₃가 π-받개라서'],
        answer: 1,
        exp: 'Cl의 전기음성도 때문에 PCl₃의 P–Cl σ*가 낮아져 π-받개가 됩니다. 금속 전자가 PCl₃로도 가니 CO로 가는 역결합이 줄어 ν(CO)가 올라갑니다.',
      },
      {
        q: '¹²C¹⁶O를 ¹³C¹⁶O로 바꾸면 ν(CO)는? (힘상수는 같음)',
        options: ['약 2 % 낮아진다', '변하지 않는다', '약 2 % 높아진다'],
        answer: 0,
        exp: 'ν ∝ √(k/μ)에서 μ가 6.86 → 7.17로 커져 ν는 √(6.86/7.17) ≈ 0.978배, 약 2 % 낮아집니다. 봉우리 배정을 확인할 때 쓰는 방법이에요.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('set', '비교할 계열', [{ value: 'iso', label: '금속 전하 (d⁶ M(CO)₆)' }, { value: 'tolman', label: '리간드 L ((L)Ni(CO)₃)' }], p.set, 2)}
      ${p.set === 'iso'
        ? choice('iso', '착물', Object.entries(ISO).map(([k, v]) => ({ value: k, label: v.label })), p.iso, 3)
        : choice('L', '인 리간드 L', Object.entries(TOLMAN).map(([k, v]) => ({ value: k, label: v.label })), p.L, 3)}
      ${choice('isotope', 'CO 동위원소', Object.entries(ISOTOPE).map(([k, v]) => ({ value: k, label: v.label })), p.isotope, 3)}
      ${note('금속 → CO π* 역결합이 셀수록 C≡O가 약해져 봉우리가 <b>오른쪽(낮은 파수)</b>으로 갑니다.', 'teal')}
    `;
  },

  render(p) {
    const list = p.set === 'iso' ? ISO : TOLMAN;
    const key = p.set === 'iso' ? p.iso : p.L;
    const cur = list[key];
    const isoF = Math.sqrt(ISOTOPE.c12o16.mu / ISOTOPE[p.isotope].mu);
    const nu = cur.nu * isoF;
    const kForce = K_FREE * (cur.nu / FREE_CO) ** 2; // 힘상수는 동위원소와 무관
    const back = Math.max(0, Math.min(1, (FREE_CO - cur.nu) / 400)); // 역결합 세기(그림용 0~1)

    // 왼쪽: IR 스펙트럼 (파수는 왼쪽이 큼)
    const X0 = 40, Y0 = 40, W = 330, H = 200;
    const lo = 1700, hi = 2250;
    const gx = (v) => X0 + ((hi - v) / (hi - lo)) * W;
    const gy = (a) => Y0 + 10 + a * (H - 20); // a=0 위(투과 100 %)
    const lor = (v, c, w) => 1 / (1 + ((v - c) / w) ** 2);
    const pts = [];
    for (let v = hi; v >= lo; v -= 2) pts.push([gx(v), gy(0.92 * lor(v, nu, 9))]);
    const others = Object.entries(list).filter(([k]) => k !== key).map(([, o]) => {
      const x = gx(o.nu * isoF);
      return `<line x1="${x}" y1="${Y0 + 10}" x2="${x}" y2="${Y0 + 26}" stroke="#94A3B8" stroke-width="2"/>`;
    }).join('');
    const left = `
      ${text(X0 - 20, 14, 'IR 스펙트럼 · ν(CO) 영역', { size: 11, weight: 800 })}
      <line x1="${gx(FREE_CO)}" y1="${Y0}" x2="${gx(FREE_CO)}" y2="${Y0 + H}" stroke="#F59E0B" stroke-dasharray="4 3"/>
      ${text(gx(FREE_CO) + 4, Y0 + H - 6, '자유 CO 2143', { size: 9.5, color: '#B45309', weight: 700 })}
      ${others}
      ${polyline(pts, '#0F766E', 2.6)}
      ${axes(X0, Y0, W, H, 'ν (cm⁻¹)', '흡수 ↓')}
      ${[2200, 2100, 2000, 1900, 1800].map((v) => text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${text(gx(nu), gy(0.92) + 16, `${nu.toFixed(0)}`, { size: 11, weight: 800, anchor: 'middle', color: '#0F766E' })}
      ${pin(gx(nu), gy(0.92) + 30, 1, { dx: 18, dy: 12 })}
      ${pin(gx(FREE_CO), Y0 + 8, 2, { dx: -16 })}
      ${text(X0 + 4, Y0 + 40, '회색 눈금: 같은 계열의 다른 착물', { size: 9, opacity: 0.6 })}
    `;

    // 오른쪽: 오비탈 그림 (금속 d → CO π*)
    const mx = 430, cx = 560, baseY = 150;
    const dY = baseY + 40 - back * 70; // 전자가 많을수록 d 준위가 높아져 π*에 가까워짐
    const piY = 80;
    const wArrow = 1 + back * 5;
    const right = `
      ${text(400, 14, '금속 d(π) → CO π* 역결합', { size: 11, weight: 800 })}
      <line x1="${mx - 34}" y1="${dY}" x2="${mx + 34}" y2="${dY}" stroke="#334155" stroke-width="3"/>
      ${text(mx, dY + 18, '금속 d(t₂g)', { size: 10, anchor: 'middle', weight: 700 })}
      <text x="${mx - 8}" y="${dY - 4}" font-size="16" text-anchor="middle" fill="#DC2626" font-weight="800">↑</text>
      <text x="${mx + 8}" y="${dY - 4}" font-size="16" text-anchor="middle" fill="#2563EB" font-weight="800">↓</text>
      <line x1="${cx - 34}" y1="${piY}" x2="${cx + 34}" y2="${piY}" stroke="#334155" stroke-width="3" stroke-dasharray="6 3"/>
      ${text(cx, piY - 8, 'CO π* (빈 오비탈)', { size: 10, anchor: 'middle', weight: 700 })}
      <line x1="${cx - 34}" y1="${baseY + 70}" x2="${cx + 34}" y2="${baseY + 70}" stroke="#334155" stroke-width="3"/>
      ${text(cx, baseY + 88, 'CO σ (C 고립쌍)', { size: 10, anchor: 'middle', weight: 700 })}
      ${arrow(mx + 36, dY - 4, cx - 38, piY + 4, '#7C3AED', wArrow)}
      ${arrow(cx - 38, baseY + 66, mx + 36, dY + 8, '#0EA5E9', 2)}
      ${text(495, (dY + piY) / 2 - 10, 'π-역결합', { size: 10, weight: 800, anchor: 'middle', color: '#6D28D9' })}
      ${text(495, (dY + baseY + 70) / 2 + 18, 'σ-주개', { size: 10, weight: 800, anchor: 'middle', color: '#0369A1' })}
      ${text(400, 286, `M–C 결합 ↑ · C≡O 결합 ↓  (역결합 ${back < 0.05 ? '거의 없음' : back < 0.3 ? '약함' : back < 0.6 ? '보통' : '강함'})`, { size: 10.5, weight: 700, color: '#6D28D9' })}
    `;

    const dnu = nu - FREE_CO;
    return {
      cond: `${cur.label} · ${ISOTOPE[p.isotope].label}${p.set === 'tolman' ? ` · ${cur.kind}` : ` · 전하 ${cur.q > 0 ? '+' : ''}${cur.q}`}`,
      svg: stageSvg(`${left}${right}`, 300),
      metrics: [
        { label: 'ν(CO)', value: `${nu.toFixed(0)} cm⁻¹`, color: 'teal' },
        { label: '자유 CO 대비 Δν', value: `${dnu > 0 ? '+' : ''}${dnu.toFixed(0)} cm⁻¹`, color: dnu > 0 ? 'rose' : 'indigo' },
        { label: 'C–O 힘상수 k', value: `${kForce.toFixed(0)} N/m`, color: 'amber' },
        { label: '해석', value: dnu > 0 ? '비고전 (σ만)' : back > 0.5 ? '역결합 강함' : '역결합 보통', color: 'sky', small: true },
      ],
    };
  },
};
