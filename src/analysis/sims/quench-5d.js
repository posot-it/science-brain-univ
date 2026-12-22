import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 5D. 형광 분광법과 Stern-Volmer 소광
// 동적(충돌) 소광: K_SV = k_q τ₀, k_q ∝ T/η (온도↑ → K_SV↑), τ도 줄어듦
// 정적(착물) 소광: K_S = 형성 상수 (온도↑ → 착물 분해 → K_S↓), τ는 그대로
export default {
  id: '5D',
  code: '5D',
  title: '형광 분광법과 Stern-Volmer 소광',
  defaults: { mode: 'dynamic', q: 20, ksv: 60, tau0: 5, T: 298 },
  meta: {
    subtitle: '소광제 농도·소광 상수·온도를 바꾸며 형광 세기가 줄어드는 정도와 동적·정적 소광을 구별하는 방법 확인',
    tags: ['Stern-Volmer 식', 'F₀/F = 1 + K_SV[Q]', '형광 수명 τ', '동적 vs 정적 소광'],
    presets: [
      { label: '동적 소광 (산소, 아이오딘화 이온)', values: { mode: 'dynamic', q: 20, ksv: 60, tau0: 5, T: 298 } },
      { label: '정적 소광 (바닥 상태 착물)', values: { mode: 'static', q: 20, ksv: 60, T: 298 } },
      { label: '동적, 뜨겁게 (330 K)', values: { mode: 'dynamic', T: 330 } },
      { label: '정적, 뜨겁게 (330 K)', values: { mode: 'static', T: 330 } },
    ],
    summary: [
      '들뜬 형광 분자가 소광제 Q와 만나면 빛을 내지 않고 에너지를 잃습니다. 형광 세기 비는 Stern-Volmer 식 F₀/F = 1 + K_SV[Q]를 따라 [Q]에 대해 직선이고, 기울기가 소광 상수 K_SV입니다.',
      '동적 소광은 들뜬 상태가 충돌로 꺼지는 것이라 K_SV = k_q τ₀이고 형광 수명도 τ₀/τ = F₀/F로 함께 줄어듭니다. 온도가 높으면 확산이 빨라 K_SV가 커집니다. k_q가 10¹⁰ M⁻¹s⁻¹보다 훨씬 크면 확산 한계를 넘으므로 정적 소광을 의심합니다.',
      '정적 소광은 바닥 상태에서 형광 없는 착물이 생기는 것이라 남은 자유 분자의 수명은 그대로(τ = τ₀)입니다. 온도가 높으면 착물이 깨져 K_S가 작아집니다. 수명 측정과 온도 의존성으로 두 경우를 구별합니다.',
    ],
    quizzes: [
      {
        q: 'F₀/F가 [Q]에 따라 커지는데 형광 수명 τ는 변하지 않았다. 어떤 소광인가?',
        options: ['동적(충돌) 소광', '정적(착물) 소광', '내부 필터 효과만'],
        answer: 1,
        exp: '정적 소광은 착물이 빛을 아예 내지 않고, 자유 분자는 원래 수명대로 빛을 냅니다.',
      },
      {
        q: '온도를 올렸더니 K_SV가 커졌다. 가장 그럴듯한 것은?',
        options: ['동적 소광', '정적 소광', '소광 없음'],
        answer: 0,
        exp: '온도가 오르면 점도가 낮아지고 확산이 빨라져 충돌 소광이 늘어납니다. 정적 소광은 반대로 줄어요.',
      },
      {
        q: 'K_SV = 60 M⁻¹, τ₀ = 5 ns일 때 k_q는?',
        options: ['1.2 × 10¹⁰ M⁻¹s⁻¹', '3 × 10⁸ M⁻¹s⁻¹', '1.2 × 10⁷ M⁻¹s⁻¹'],
        answer: 0,
        exp: 'k_q = K_SV/τ₀ = 60 / 5×10⁻⁹ = 1.2 × 10¹⁰ M⁻¹s⁻¹로 확산 한계 정도라 동적 소광과 잘 맞습니다.',
      },
    ],
    guide: {
      axes: ['왼쪽 · 가로축 파장 (nm), 세로축 형광 세기', '오른쪽 · 가로축 소광제 농도 [Q] (mM), 세로축 F₀/F와 τ₀/τ'],
      points: [
        { title: '스펙트럼 높이의 감소', see: '점선([Q] = 0)보다 실선이 낮아진 비율.', means: '봉우리 위치는 그대로이고 높이만 줄면 소광입니다. 줄어든 비율 F/F₀가 오른쪽 그래프의 한 점이 돼요.' },
        { title: 'Stern-Volmer 직선의 기울기', see: '초록 직선(F₀/F)의 기울기.', means: '기울기 = K_SV. 이 값을 형광 수명 τ₀로 나누면 소광 속도 상수 k_q가 나옵니다.' },
        { title: '보라선(τ₀/τ)이 초록선과 겹치는지', see: '수명 비가 세기 비를 따라가는지, 1에 머무는지.', means: '겹치면 동적(충돌) 소광, 1에 머물면 정적(착물) 소광입니다. 두 경우를 가르는 가장 확실한 증거예요.' },
      ],
      eqs: [
        { f: 'F₀/F = 1 + K_SV·[Q] = 1 + k_q·τ₀·[Q]', terms: [['K_SV', 'Stern-Volmer 상수 (M⁻¹)'], ['k_q', '소광 속도 상수'], ['τ₀', '소광제 없을 때 수명']], read: '[Q] = 1/K_SV일 때 형광이 정확히 절반이 됩니다.' },
        { f: '동적: τ₀/τ = F₀/F   ·   정적: τ₀/τ = 1', terms: [], read: '동적 소광은 들뜬 분자를 빨리 꺼서 수명도 짧아지고, 정적 소광은 아예 빛나지 못하는 분자를 만들 뿐 나머지 수명은 그대로입니다.' },
      ],
      theory: '용액에서 분자 충돌 속도의 상한(확산 한계)은 약 10¹⁰ M⁻¹s⁻¹입니다. 계산한 k_q가 이보다 훨씬 크면 충돌만으로는 설명이 안 되므로 바닥 상태 착물(정적 소광)을 의심합니다. 온도를 올리면 동적은 커지고 정적은 작아지는 것도 구별 단서입니다.',
    },
  },

  controls(p) {
    return `
      ${choice('mode', '소광 방식', [{ value: 'dynamic', label: '동적 (충돌)' }, { value: 'static', label: '정적 (착물)' }], p.mode, 2)}
      ${slider('q', '소광제 농도 [Q]', { min: 0, max: 60, step: 1, value: p.q, unit: 'mM' })}
      ${slider('ksv', '298 K에서의 소광 상수 K', { min: 10, max: 200, step: 5, value: p.ksv, unit: 'M⁻¹' })}
      ${slider('tau0', '소광제 없을 때 수명 τ₀', { min: 1, max: 20, step: 0.5, value: p.tau0, unit: 'ns' })}
      ${slider('T', '온도 T', { min: 278, max: 340, step: 1, value: p.T, unit: 'K' })}
      ${note('오른쪽 그래프의 회색 점선은 298 K일 때 직선이에요. 온도를 바꿔 기울기가 어느 쪽으로 움직이는지 보세요.', 'teal')}
    `;
  },

  render(p) {
    // 온도 효과: 동적은 T/η(T) 비례 (물 점도 근사), 정적은 반트호프 (ΔH = −25 kJ/mol)
    const eta = (T) => 2.414e-5 * 10 ** (247.8 / (T - 140));
    const K = (T) => (p.mode === 'dynamic' ? p.ksv * (T / eta(T)) / (298 / eta(298)) : p.ksv * Math.exp((25000 / 8.314) * (1 / T - 1 / 298)));
    const Ksv = K(p.T);
    const Q = p.q / 1000;
    const F0F = 1 + Ksv * Q;
    const tau = p.mode === 'dynamic' ? p.tau0 / F0F : p.tau0;
    const kq = Ksv / (p.tau0 * 1e-9);

    // 왼쪽: 형광 스펙트럼
    const X0 = 50, Y0 = 44, W = 250, H = 214;
    const lam = (i) => 400 + i * 2.5;
    const gx = (l) => X0 + ((l - 400) / 250) * W;
    const gy = (v) => Y0 + H - v * H * 0.9;
    const spec = (amp) => { const o = []; for (let i = 0; i <= 100; i++) { const l = lam(i); const v = amp * (Math.exp(-((l - 470) ** 2) / 900) + 0.55 * Math.exp(-((l - 505) ** 2) / 1400)); o.push([gx(l), gy(v / 1.18)]); } return o; };
    const sp0 = spec(1), sp = spec(1 / F0F);
    const left = `
      ${text(X0 - 10, 14, '형광 방출 스펙트럼', { size: 11, weight: 800 })}
      <polygon points="${[[gx(400), gy(0)], ...sp, [gx(650), gy(0)]].map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#22C55E" fill-opacity="0.22"/>
      ${polyline(sp0, '#94A3B8', 1.6, '5 4')}
      ${polyline(sp, '#16A34A', 2.6)}
      ${axes(X0, Y0, W, H, '파장 (nm)', '세기')}
      ${[400, 500, 600].map((l) => text(gx(l), Y0 + H + 14, l, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${text(gx(560), gy(0.85), '점선: [Q] = 0', { size: 9.5, opacity: 0.7 })}
      ${text(gx(560), gy(0.75), `실선: F/F₀ = ${(100 / F0F).toFixed(0)} %`, { size: 10, weight: 700, color: '#16A34A' })}
    `;

    // 오른쪽: Stern-Volmer 그래프 (F₀/F, τ₀/τ)
    const GX = 360, GY = 44, GW = 260, GH = 214;
    const qMax = 60;
    const yMax = Math.max(3, 1 + Math.max(Ksv, p.ksv) * 0.06) * 1.1;
    const sx = (q) => GX + (q / qMax) * GW;
    const sy = (v) => GY + GH - ((v - 1) / (yMax - 1)) * GH * 0.95 - 0;
    const lineFor = (k) => [[sx(0), sy(1)], [sx(qMax), sy(1 + k * qMax / 1000)]];
    const tauLine = p.mode === 'dynamic' ? lineFor(Ksv) : [[sx(0), sy(1)], [sx(qMax), sy(1)]];
    const pts = [10, 20, 30, 40, 50, 60].map((q) => `<circle cx="${sx(q)}" cy="${sy(1 + Ksv * q / 1000)}" r="4" fill="#16A34A"/>`).join('');
    const right = `
      ${text(GX - 10, 14, 'Stern-Volmer 도시', { size: 11, weight: 800 })}
      ${polyline(lineFor(p.ksv), '#94A3B8', 1.4, '4 4')}
      ${polyline(lineFor(Ksv), '#16A34A', 2.6)}
      ${polyline(tauLine, '#7C3AED', 2, '6 3')}
      ${pts}
      ${axes(GX, GY, GW, GH, '[Q] (mM)', 'F₀/F, τ₀/τ')}
      ${[0, 20, 40, 60].map((q) => text(sx(q), GY + GH + 14, q, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${Array.from({ length: Math.floor(yMax) }, (_, i) => i + 1).filter((v) => yMax < 8 || v % 2 === 1).map((v) => text(GX - 5, sy(v) + 3, v, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${sx(p.q)}" cy="${sy(F0F)}" r="6.5" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${text(GX + 8, GY + 10, '초록: F₀/F', { size: 9.5, weight: 700, color: '#16A34A' })}
      ${text(GX + 8, GY + 24, `보라: τ₀/τ ${p.mode === 'dynamic' ? '(F₀/F와 겹침)' : '(= 1, 수명 그대로)'}`, { size: 9.5, weight: 700, color: '#7C3AED' })}
      ${text(GX + 8, GY + 38, '회색: 298 K 기준', { size: 9.5, opacity: 0.7 })}
    `;
    const foot = `
      <rect x="40" y="292" width="580" height="36" rx="10" fill="${kq > 2e10 ? '#FFF1F2' : '#F0FDF4'}" stroke="${kq > 2e10 ? '#FECDD3' : '#BBF7D0'}"/>
      ${text(54, 314, `k_q = K/τ₀ = ${(kq / 1e10).toFixed(2)} × 10¹⁰ M⁻¹s⁻¹ ${kq > 2e10 ? '→ 확산 한계(약 10¹⁰)보다 큼: 정적 소광의 신호' : '→ 확산 한계 정도: 충돌 소광으로 설명 가능'}`, { size: 10.5, weight: 700, color: kq > 2e10 ? '#BE123C' : '#15803D' })}
    `;

    const svg = stageSvg(`${left}${right}${foot}`, 340);
    return {
      cond: `${p.mode === 'dynamic' ? '동적' : '정적'} 소광 · [Q] = ${p.q} mM · T = ${p.T} K · τ₀ = ${p.tau0} ns`,
      svg,
      metrics: [
        { label: '남은 형광 F/F₀', value: `${(100 / F0F).toFixed(1)} %`, color: 'teal' },
        { label: '소광 상수 (현재 온도)', value: `${Ksv.toFixed(1)} M⁻¹`, color: 'amber' },
        { label: '형광 수명 τ', value: `${tau.toFixed(2)} ns`, color: 'indigo' },
        { label: 'F₀/F', value: F0F.toFixed(2), color: 'sky' },
      ],
    };
  },
};
