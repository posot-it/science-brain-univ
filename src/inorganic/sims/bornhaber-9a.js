import { choice, slider, note, stageSvg, text } from '../../lab-kit/ui.js';

// 9-A. 보른-하버 순환과 격자 에너지 (kJ/mol)
// sub: 금속 승화, ie: 이온화 에너지 합, diss: 비금속 원자화(½D 또는 D/2 × 계수), ea: 전자 친화 엔탈피 합(전자 얻기 ΔH)
const CPDS = {
  NaCl: { label: 'NaCl', M: 'Na', X: 'Cl', z: [1, 1], f: -411, sub: 107, ie: 496, diss: 122, ea: -349, r: [102, 181], st: 'Na(s) + ½Cl₂(g)', ieL: 'IE₁(Na)', dL: '½D(Cl₂)', eaL: 'EA(Cl)' },
  KCl: { label: 'KCl', M: 'K', X: 'Cl', z: [1, 1], f: -437, sub: 89, ie: 419, diss: 122, ea: -349, r: [138, 181], st: 'K(s) + ½Cl₂(g)', ieL: 'IE₁(K)', dL: '½D(Cl₂)', eaL: 'EA(Cl)' },
  LiF: { label: 'LiF', M: 'Li', X: 'F', z: [1, 1], f: -616, sub: 159, ie: 520, diss: 79, ea: -328, r: [76, 133], st: 'Li(s) + ½F₂(g)', ieL: 'IE₁(Li)', dL: '½D(F₂)', eaL: 'EA(F)' },
  NaF: { label: 'NaF', M: 'Na', X: 'F', z: [1, 1], f: -576, sub: 107, ie: 496, diss: 79, ea: -328, r: [102, 133], st: 'Na(s) + ½F₂(g)', ieL: 'IE₁(Na)', dL: '½D(F₂)', eaL: 'EA(F)' },
  MgO: { label: 'MgO', M: 'Mg', X: 'O', z: [2, 2], f: -602, sub: 148, ie: 2189, diss: 249, ea: 657, r: [72, 140], st: 'Mg(s) + ½O₂(g)', ieL: 'IE₁+IE₂(Mg)', dL: '½D(O₂)', eaL: 'EA₁+EA₂(O)' },
};

// 카푸스틴스키 식: U ≈ 1.2025×10⁵ · ν|z₊z₋| / r₀ · (1 − 34.5/r₀)   (r₀ in pm, kJ/mol)
const kapustinskii = (c) => { const r0 = c.r[0] + c.r[1]; return (1.2025e5 * 2 * c.z[0] * c.z[1] / r0) * (1 - 34.5 / r0); };

export default {
  id: '9A',
  code: '9-A',
  title: '보른-하버 순환과 격자 에너지',
  defaults: { c: 'NaCl', step: 6 },
  meta: {
    subtitle: '헤스 법칙으로 측정할 수 없는 격자 에너지를 구하고, 전하·이온 크기가 격자 에너지를 어떻게 바꾸는지 카푸스틴스키 식과 비교',
    tags: ['헤스 법칙', '격자 엔탈피', '이온화 에너지·전자 친화도', '카푸스틴스키 식'],
    presets: [
      { label: 'NaCl 전체 순환', values: { c: 'NaCl', step: 6 } },
      { label: 'LiF (작은 이온)', values: { c: 'LiF', step: 6 } },
      { label: 'MgO (2+, 2−)', values: { c: 'MgO', step: 6 } },
      { label: '한 단계씩 (NaCl)', values: { c: 'NaCl', step: 1 } },
    ],
    summary: [
      '격자 엔탈피는 직접 잴 수 없지만, 원소 → 기체 원자 → 기체 이온 → 이온 결정의 순환에서 헤스 법칙으로 구합니다: ΔfH = ΔsubH + IE + ½D + EA + U.',
      '격자 에너지는 쿨롱 인력이라 |z₊z₋| / (r₊ + r₋)에 비례합니다(카푸스틴스키 식). 그래서 MgO(2+, 2−)는 NaCl보다 약 5배 크고, 작은 이온(LiF)일수록 큽니다.',
      'O²⁻를 만드는 두 번째 전자 친화(+798 kJ/mol)와 Mg²⁺의 두 번째 이온화 에너지는 크게 불리하지만, 그보다 훨씬 큰 격자 에너지가 이를 보상해 MgO가 안정한 화합물이 됩니다.',
    ],
    quizzes: [
      {
        q: '다음 중 격자 에너지 크기가 가장 큰 것은?',
        options: ['NaCl', 'KCl', 'MgO'],
        answer: 2,
        exp: '전하 곱 |z₊z₋| = 4로 가장 크고 이온도 작아서 MgO의 격자 에너지(약 3850 kJ/mol)가 가장 큽니다.',
      },
      {
        q: 'NaCl의 격자 에너지(−787)보다 KCl의 격자 에너지(−718)가 작은(덜 음수인) 이유는?',
        options: ['K⁺가 Na⁺보다 커서 이온 사이 거리가 멀기 때문', 'K의 이온화 에너지가 작기 때문', 'K가 더 무거워서'],
        answer: 0,
        exp: '쿨롱 인력은 거리에 반비례합니다. K⁺(138 pm)가 Na⁺(102 pm)보다 커서 r₀가 길어집니다.',
      },
      {
        q: '보른-하버 순환에서 O(g) → O²⁻(g) 단계의 ΔH가 양수인 이유는?',
        options: ['O가 전자를 싫어해서', '음이온 O⁻에 두 번째 전자를 넣을 때 전자 사이 반발을 이겨야 해서', '산소 분자를 끊어야 해서'],
        answer: 1,
        exp: '첫 번째 전자 친화는 발열(−141)이지만, 이미 음전하인 O⁻에 전자를 더하는 두 번째 단계는 크게 흡열(+798)입니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('c', '이온 화합물', Object.keys(CPDS).map((k) => ({ value: k, label: CPDS[k].label })), p.c, 3)}
      ${slider('step', '순환 단계 보기', { min: 1, max: 6, step: 1, value: p.step, fmt: (v) => ['', '① 승화', '② 이온화', '③ 원자화', '④ 전자 얻기', '⑤ 격자 형성', '⑥ 순환 닫기'][v] })}
      ${note('위로 가는 화살표는 흡열(+), 아래로 가는 화살표는 발열(−)입니다. 격자 에너지 U는 기체 이온이 결정이 될 때의 ΔH로 표시했습니다.', 'teal')}
    `;
  },

  render(p) {
    const c = CPDS[p.c];
    const U = c.f - (c.sub + c.ie + c.diss + c.ea);
    const lv = [0, c.sub, c.sub + c.ie, c.sub + c.ie + c.diss, c.sub + c.ie + c.diss + c.ea];
    const hi = Math.max(...lv), lo = Math.min(c.f, 0);
    const Y0 = 24, H = 290;
    const ey = (e) => Y0 + ((hi - e) / (hi - lo)) * H;
    const zM = c.z[0] === 2 ? '²⁺' : '⁺', zX = c.z[1] === 2 ? '²⁻' : '⁻';
    const labels = [
      c.st,
      `${c.M}(g) + ${c.X === 'O' ? '½O₂' : `½${c.X}₂`}(g)`,
      `${c.M}${zM}(g) + ${c.X === 'O' ? '½O₂' : `½${c.X}₂`}(g) + ${c.z[0]}e⁻`,
      `${c.M}${zM}(g) + ${c.X}(g) + ${c.z[0]}e⁻`,
      `${c.M}${zM}(g) + ${c.X}${zX}(g)`,
    ];
    const steps = [
      { from: 0, to: 1, v: c.sub, name: `ΔsubH(${c.M})` },
      { from: 1, to: 2, v: c.ie, name: c.ieL },
      { from: 2, to: 3, v: c.diss, name: c.dL },
      { from: 3, to: 4, v: c.ea, name: c.eaL },
    ];
    let g = '';
    const XL = 60, XR = 320;
    const shownLv = Math.min(p.step, 5);
    for (let i = 0; i < Math.min(lv.length, shownLv); i++) {
      g += `<line x1="${XL + 120}" y1="${ey(lv[i])}" x2="${XR + 120}" y2="${ey(lv[i])}" stroke="#334155" stroke-width="2"/>`;
      g += text(XR + 126, ey(lv[i]) + 4, labels[i], { size: 9.5, weight: 600 });
    }
    steps.forEach((s, i) => {
      if (p.step < i + 2) return;
      const x = XL + 135 + i * 55;
      const y1 = ey(lv[s.from]), y2 = ey(lv[s.to]);
      const up = s.v > 0;
      const col = up ? '#BE185D' : '#0F766E';
      g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 + (up ? 6 : -6)}" stroke="${col}" stroke-width="2.4"/><path d="M${x} ${y2} l-5 ${up ? 9 : -9} h10z" fill="${col}"/>`;
      const lab = `${s.name} ${up ? '+' : ''}${s.v}`;
      g += `<rect x="${x - 8 - lab.length * 5.6}" y="${(y1 + y2) / 2 - 8}" width="${lab.length * 5.6 + 4}" height="14" rx="3" fill="#fff" fill-opacity="0.9"/>`;
      g += text(x - 6, (y1 + y2) / 2 + 3, lab, { size: 9, anchor: 'end', color: col, weight: 700 });
    });
    // 생성물 준위와 격자 에너지
    const yF = ey(c.f);
    g += `<line x1="${XL + 120}" y1="${yF}" x2="${XR + 120}" y2="${yF}" stroke="#7C3AED" stroke-width="2.4"/>${text(XR + 126, yF + 4, `${c.label}(s)`, { size: 10, weight: 800, color: '#7C3AED' })}`;
    g += `<line x1="${XL + 100}" y1="${ey(0)}" x2="${XL + 100}" y2="${yF - 6}" stroke="#7C3AED" stroke-width="2" stroke-dasharray="4 3"/><path d="M${XL + 100} ${yF} l-5 -9 h10z" fill="#7C3AED"/>`;
    g += text(XL + 94, (ey(0) + yF) / 2, `ΔfH = ${c.f}`, { size: 9.5, anchor: 'end', color: '#7C3AED', weight: 700 });
    if (p.step >= 5) {
      const x = XL + 365;
      g += `<line x1="${x}" y1="${ey(lv[4])}" x2="${x}" y2="${yF - 6}" stroke="#F59E0B" stroke-width="3"/><path d="M${x} ${yF} l-6 -10 h12z" fill="#F59E0B"/>`;
      g += `<rect x="${x - 92}" y="${(ey(lv[4]) + yF) / 2 - 12}" width="86" height="22" rx="6" fill="#FFFBEB" stroke="#F59E0B"/>${text(x - 49, (ey(lv[4]) + yF) / 2 + 3, `U = ${p.step >= 6 ? U : '?'}`, { size: 10.5, anchor: 'middle', weight: 800, color: '#B45309' })}`;
    }
    g += `<line x1="${XL + 116}" y1="${ey(0)}" x2="${XL + 116}" y2="${ey(0)}" />`;
    g += text(20, Y0 + 4, 'H', { size: 11, weight: 700, opacity: 0.6 });
    g += `<line x1="28" y1="${Y0 + 10}" x2="28" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.3"/>`;
    const K = kapustinskii(c);
    return {
      cond: `${c.label} · 단계 ${p.step}/6 · r₊ = ${c.r[0]} pm, r₋ = ${c.r[1]} pm`,
      svg: stageSvg(g),
      metrics: [
        { label: '격자 엔탈피 U (순환)', value: p.step >= 6 ? `${U} kJ/mol` : '순환을 닫아 보세요', color: 'amber', small: p.step < 6 },
        { label: '카푸스틴스키 추정', value: `−${K.toFixed(0)} kJ/mol`, color: 'indigo' },
        { label: '흡열 단계 합', value: `+${[c.sub, c.ie, c.diss, c.ea].filter((v) => v > 0).reduce((a, b) => a + b, 0)} kJ/mol`, color: 'rose' },
        { label: '|z₊z₋| / r₀', value: `${c.z[0] * c.z[1]} / ${c.r[0] + c.r[1]} pm`, color: 'teal' },
      ],
    };
  },
};
