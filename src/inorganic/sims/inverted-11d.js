import { slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11D. 역전된 리간드장과 형식 산화수 (사각평면 d⁸ "Cu(III)")
// 금속 d_x²−y²(E_M)와 리간드 σ 묶음(E_L)의 2준위 섞임:
//   반결합 σ*의 금속 성분 c_M² = ½ (1 + Δ / √(Δ² + 4β²)),  Δ = E_M − E_L
// Δ > 0 (보통): 빈 σ*가 주로 금속 → d⁸.  Δ < 0 (역전): 빈 σ*가 주로 리간드 → d¹⁰ + 리간드 정공.
const metalFrac = (D, b) => 0.5 * (1 + D / Math.sqrt(D * D + 4 * b * b));

export default {
  id: '11D',
  code: '11D',
  title: '역전된 리간드장과 형식 산화수',
  defaults: { D: 2.5, beta: 1.2 },
  meta: {
    subtitle: '금속 d 오비탈과 리간드 오비탈의 에너지 순서를 뒤집어 보며, 빈 반결합 오비탈이 금속 쪽에서 리간드 쪽으로 넘어가 형식 산화수와 실제 d 전자 수가 달라지는 현상 확인',
    tags: ['역전된 리간드장', '[Cu(CF₃)₄]⁻', '리간드 정공', '형식 vs 실제 산화수'],
    presets: [
      { label: '보통 리간드장 ([PtCl₄]²⁻ 형)', values: { D: 2.5, beta: 1.2 } },
      { label: '경계 (두 준위가 같음)', values: { D: 0, beta: 1.2 } },
      { label: '역전 ([Cu(CF₃)₄]⁻)', values: { D: -2.5, beta: 1.2 } },
      { label: '센 섞임 (공유성 큼)', values: { D: -1, beta: 2.4 } },
    ],
    summary: [
      '보통 리간드장 이론에서는 리간드 오비탈이 금속 d보다 낮아, 결합 오비탈은 주로 리간드, 반결합 오비탈(d_x²−y² 성격)은 주로 금속입니다. 그래서 사각평면 d⁸ 착물의 빈 오비탈은 “금속 d 오비탈”이라고 부를 수 있어요.',
      '금속이 늦은 전이금속이고 산화수가 높으며 리간드가 전기음성도가 낮은 탄소·인 같은 원자면, 금속 d가 리간드보다 아래로 내려가는 역전된 리간드장이 됩니다. 이때 빈 σ*는 주로 리간드 성분이라 전자가 빠진 곳(정공)이 리간드에 있습니다.',
      '[Cu(CF₃)₄]⁻는 형식적으로 Cu(III) d⁸이지만 계산과 분광으로 보면 Cu 쪽은 d¹⁰에 가깝고 리간드가 정공을 나눠 가집니다(“Cu(III)의 신화”). 형식 산화수는 세는 규칙일 뿐이고, 실제 전자 분포(분광학적 산화수)와 다를 수 있어요.',
    ],
    quizzes: [
      {
        q: '역전된 리간드장에서 사각평면 착물의 빈 σ* 오비탈은 주로 어디에 있나요?',
        options: ['금속 d_x²−y²', '리간드 오비탈', '금속 4s'],
        answer: 1,
        exp: '금속 d가 리간드보다 아래로 내려가면 반결합 σ*의 주성분이 리간드가 되어, 정공이 리간드에 생깁니다.',
      },
      {
        q: '[Cu(CF₃)₄]⁻의 형식 산화수와, 역전된 리간드장으로 본 Cu의 실제 d 전자 수에 가까운 것은?',
        options: ['+3, d⁸', '+3이지만 실제로는 d¹⁰에 가까움', '+1, d⁸'],
        answer: 1,
        exp: '형식적으로는 −1 = Cu + 4×(−1) → Cu(III) d⁸이지만, 빈 오비탈이 주로 CF₃ 쪽이라 Cu는 d¹⁰ 성격이 강합니다.',
      },
      {
        q: '역전된 리간드장이 잘 생기는 조건이 아닌 것은?',
        options: ['늦은 전이금속, 높은 산화수', '전기음성도가 낮은 리간드 (C, P, S)', '이른 전이금속, 낮은 산화수, F⁻ 리간드'],
        answer: 2,
        exp: '이른 전이금속·낮은 산화수는 d 준위가 높고, F⁻는 오비탈이 매우 낮아 보통 리간드장이 됩니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('D', 'Δ = E(금속 d) − E(리간드 σ)', { min: -4, max: 4, step: 0.1, value: p.D, unit: 'eV', fmt: (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1)) })}
      ${slider('beta', '섞임 세기 β (공유성)', { min: 0.4, max: 3, step: 0.1, value: p.beta, unit: 'eV', fmt: (v) => v.toFixed(1) })}
      ${note(p.D > 0.3 ? 'Δ > 0: 금속 d가 위 → 빈 오비탈이 금속 쪽 (보통 리간드장)' : p.D < -0.3 ? 'Δ < 0: 금속 d가 아래 → 빈 오비탈이 리간드 쪽 (역전된 리간드장)' : 'Δ ≈ 0: 금속과 리간드가 반반 섞인 경계', p.D < -0.3 ? 'rose' : 'teal')}
    `;
  },

  render(p) {
    const D = p.D, b = p.beta;
    const fM = metalFrac(D, b); // σ*의 금속 성분
    const split = Math.sqrt(D * D + 4 * b * b);
    const mid = 0; // 두 준위 평균
    const EM = mid + D / 2, EL = mid - D / 2;
    const Eanti = mid + split / 2, Ebond = mid - split / 2;

    // 왼쪽: 2준위 MO 도표
    const gy = (E) => 150 - E * 22;
    const lvl = (x, y, color, lbl, w = 46) => `<line x1="${x - w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y}" stroke="${color}" stroke-width="3.2"/>${text(x, y + 16, lbl, { size: 10, anchor: 'middle', weight: 700 })}`;
    const mx = 70, lx = 330, cx = 200;
    const elec = (x, y) => `<text x="${x - 6}" y="${y - 3}" font-size="15" text-anchor="middle" fill="#DC2626" font-weight="800">↑</text><text x="${x + 6}" y="${y - 3}" font-size="15" text-anchor="middle" fill="#2563EB" font-weight="800">↓</text>`;
    const bar = (x, y, f) => `<rect x="${x - 40}" y="${y - 26}" width="80" height="8" rx="4" fill="#F59E0B" fill-opacity="0.35"/><rect x="${x - 40}" y="${y - 26}" width="${80 * f}" height="8" rx="4" fill="#475569"/>`;
    const left = `
      ${text(16, 16, 'd_x²−y² · 리간드 σ 섞임 (사각평면)', { size: 11, weight: 800 })}
      ${lvl(mx, gy(EM), '#475569', '금속 d')}
      ${lvl(lx, gy(EL), '#D97706', '리간드 σ')}
      ${lvl(cx, gy(Eanti), '#BE123C', 'σ* (빈 오비탈)', 70)}
      ${lvl(cx, gy(Ebond), '#0F766E', 'σ (채워짐)', 70)}
      ${elec(cx, gy(Ebond))}
      ${bar(cx, gy(Eanti), fM)}${bar(cx, gy(Ebond) + 44, 1 - fM)}
      <line x1="${mx + 23}" y1="${gy(EM)}" x2="${cx - 35}" y2="${gy(Eanti)}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      <line x1="${mx + 23}" y1="${gy(EM)}" x2="${cx - 35}" y2="${gy(Ebond)}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      <line x1="${lx - 23}" y1="${gy(EL)}" x2="${cx + 35}" y2="${gy(Eanti)}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      <line x1="${lx - 23}" y1="${gy(EL)}" x2="${cx + 35}" y2="${gy(Ebond)}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      ${text(16, 290, '막대: 회색 = 금속 성분, 주황 = 리간드 성분', { size: 9.5, opacity: 0.7 })}
      ${pin(cx + 44, gy(Eanti) - 22, 1, { dx: 18 })}
    `;

    // 오른쪽: Δ에 따른 σ*의 금속 성분
    const X0 = 420, Y0 = 40, W = 190, H = 180;
    const gx = (d) => X0 + ((d + 4) / 8) * W;
    const gyy = (f) => Y0 + H - f * H;
    const pts = [];
    for (let d = -4; d <= 4.001; d += 0.1) pts.push([gx(d), gyy(metalFrac(d, b))]);
    const right = `
      ${text(X0 - 20, 16, '빈 σ*의 금속 성분', { size: 11, weight: 800 })}
      <rect x="${X0}" y="${Y0}" width="${gx(0) - X0}" height="${H}" fill="#FFE4E6" fill-opacity="0.6"/>
      ${text(X0 + 4, Y0 + 14, '역전', { size: 9.5, weight: 800, color: '#BE123C' })}
      ${text(X0 + W - 4, Y0 + 14, '보통', { size: 9.5, weight: 800, anchor: 'end', color: '#0F766E' })}
      <line x1="${X0}" y1="${gyy(0.5)}" x2="${X0 + W}" y2="${gyy(0.5)}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      ${polyline(pts, '#7C3AED', 2.6)}
      ${axes(X0, Y0, W, H, 'Δ (eV)', '')}
      ${[-4, 0, 4].map((d) => text(gx(d), Y0 + H + 14, d, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[0, 0.5, 1].map((f) => text(X0 - 5, gyy(f) + 3, `${f * 100}%`, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${gx(D)}" cy="${gyy(fM)}" r="6.5" fill="#7C3AED" stroke="#fff" stroke-width="2"/>
      ${pin(gx(0), gyy(0.5), 2, { dx: -22, dy: 22 })}
    `;

    const dPhys = 8 + 2 * (1 - fM); // 금속 쪽 실제 d 전자 수 (근사)
    const hole = 1 - fM; // σ*에 빠진 전자쌍 중 리간드 몫(정공, 쌍 단위)
    return {
      cond: `Δ = ${D.toFixed(1)} eV · β = ${b.toFixed(1)} eV · 형식 d⁸ (사각평면)`,
      svg: stageSvg(`${left}${right}`, 300),
      metrics: [
        { label: 'σ*의 금속 성분', value: `${(fM * 100).toFixed(0)} %`, color: fM < 0.5 ? 'rose' : 'teal' },
        { label: '금속의 실제 d 전자 (근사)', value: `d${dPhys.toFixed(1)}`, color: 'indigo' },
        { label: '리간드 정공 (2e 중 몫)', value: `${(hole * 2).toFixed(2)} e`, color: 'amber' },
        { label: '판정', value: D > 0.3 ? '보통 리간드장' : D < -0.3 ? '역전된 리간드장' : '경계', color: 'sky', small: true },
      ],
    };
  },
};
