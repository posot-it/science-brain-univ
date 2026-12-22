import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 9-D. 킬레이트 효과와 어빙-윌리엄스 계열 (25 °C, 수용액)
// enK1: log K₁ (M²⁺ + en), nh3B2: log β₂ (M²⁺ + 2NH₃)  — 두 경우 모두 N 주개 2개
const METALS = [
  { k: 'Mn', d: 'd⁵', enK1: 2.73, nh3B2: 1.3 },
  { k: 'Fe', d: 'd⁶', enK1: 4.34, nh3B2: 2.2 },
  { k: 'Co', d: 'd⁷', enK1: 5.89, nh3B2: 3.6 },
  { k: 'Ni', d: 'd⁸', enK1: 7.52, nh3B2: 5.0 },
  { k: 'Cu', d: 'd⁹', enK1: 10.55, nh3B2: 7.5 },
  { k: 'Zn', d: 'd¹⁰', enK1: 5.71, nh3B2: 4.8 },
];
const LN10RT = 2.303 * 8.314 * 298 / 1000; // kJ/mol per log unit

export default {
  id: '9D',
  code: '9-D',
  title: '킬레이트 효과와 어빙-윌리엄스 계열',
  defaults: { m: 3, logL: -3 },
  meta: {
    subtitle: '같은 N 주개 2개라도 en(두 자리)이 NH₃ 두 개보다 훨씬 단단히 붙는 이유와, 희석할수록 그 차이가 커지는 모습 확인',
    tags: ['킬레이트 효과', '엔트로피', '안정도 상수 β', 'Mn < Fe < Co < Ni < Cu > Zn'],
    presets: [
      { label: 'Ni²⁺, 1 mM', values: { m: 3, logL: -3 } },
      { label: 'Ni²⁺, 아주 묽게 (10 μM)', values: { m: 3, logL: -5 } },
      { label: 'Cu²⁺ (최고 안정)', values: { m: 4, logL: -4 } },
      { label: 'Mn²⁺ (가장 약함)', values: { m: 0, logL: -2 } },
    ],
    summary: [
      '킬레이트 효과: [M(NH₃)₂]²⁺ + en → [M(en)]²⁺ + 2NH₃ 는 결합 수가 같아 ΔH는 비슷하지만, 자유 분자 수가 늘어(2 → 3) ΔS > 0 이라 자발적입니다. Ni²⁺에서 log K 차이가 약 2.5(≈ 14 kJ/mol)입니다.',
      '농도 효과로도 볼 수 있습니다. 한쪽 N이 붙은 en의 다른 쪽 N은 금속 바로 옆에 있어 "유효 농도"가 매우 높습니다. 그래서 리간드가 묽을수록 단자리 리간드는 떨어지고 킬레이트만 붙어 있습니다.',
      '어빙-윌리엄스 계열: 고스핀 M²⁺ 착물 안정도는 Mn < Fe < Co < Ni < Cu > Zn 순입니다. 이온 반지름 감소와 결정장 안정화(CFSE) 증가, Cu²⁺의 얀-텔러 안정화가 원인이고, Zn²⁺(d¹⁰)는 CFSE가 0이라 다시 떨어집니다.',
    ],
    quizzes: [
      {
        q: '킬레이트 효과의 주된 열역학적 원인은?',
        options: ['ΔH가 훨씬 음수라서', '자유 입자 수가 늘어 ΔS가 양수라서', '킬레이트가 더 무거워서'],
        answer: 1,
        exp: '두 자리 리간드 하나가 단자리 리간드 둘을 내보내므로 용액 속 입자 수가 늘어 엔트로피가 증가합니다.',
      },
      {
        q: '어빙-윌리엄스 계열에서 가장 안정한 착물을 만드는 M²⁺는?',
        options: ['Ni²⁺', 'Cu²⁺', 'Zn²⁺'],
        answer: 1,
        exp: 'Cu²⁺(d⁹)는 얀-텔러 뒤틀림으로 추가 안정화를 얻어 계열의 꼭대기에 있습니다.',
      },
      {
        q: '리간드 농도를 10배 묽게 하면 어느 쪽 착물이 더 많이 풀리나?',
        options: ['en 착물 (킬레이트)', '2NH₃ 착물 (단자리)', '똑같이 풀린다'],
        answer: 1,
        exp: '단자리 2개는 [L]²에, en은 [L]¹에 비례하므로 묽힐수록 NH₃ 착물이 훨씬 빨리 해리됩니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('m', '중심 금속 M²⁺', METALS.map((x, i) => ({ value: i, label: `${x.k}²⁺ (${x.d})` })), p.m, 3)}
      ${slider('logL', '리간드 농도 (N 주개 기준)', { min: -7, max: 0, step: 0.1, value: p.logL, fmt: (v) => { const c = 10 ** v; return c >= 1e-3 ? `${(c * 1000).toFixed(c >= 0.01 ? 0 : 1)} mM` : `${(c * 1e6).toFixed(c >= 1e-5 ? 0 : 1)} μM`; } })}
      ${note('공정한 비교를 위해 N 주개 수를 같게 맞췄습니다: en 농도 = [L]/2, NH₃ 농도 = [L]. 결합 비율 = ML / (M + ML).', 'teal')}
    `;
  },

  render(p) {
    const M = METALS[p.m];
    const L = 10 ** p.logL;
    const fEn = (l) => { const x = 10 ** M.enK1 * (l / 2); return x / (1 + x); };
    const fNH = (l) => { const x = 10 ** M.nh3B2 * l * l; return x / (1 + x); };
    // 왼쪽: 결합 비율 vs log[L]
    const X0 = 60, Y0 = 30, W = 290, H = 220;
    const xs = (lg) => X0 + ((lg + 7) / 7) * W;
    const ys = (f) => Y0 + H - f * H;
    const en = [], nh = [];
    for (let lg = -7; lg <= 0.001; lg += 0.05) { en.push([xs(lg), ys(fEn(10 ** lg))]); nh.push([xs(lg), ys(fNH(10 ** lg))]); }
    let ticks = '';
    for (let lg = -7; lg <= 0; lg++) ticks += `<line x1="${xs(lg)}" y1="${Y0 + H}" x2="${xs(lg)}" y2="${Y0 + H + 4}" stroke="currentColor" stroke-opacity="0.5"/>${lg % 2 === 1 || lg === 0 ? '' : text(xs(lg), Y0 + H + 15, `10${{ '-7': '⁻⁷', '-5': '⁻⁵', '-3': '⁻³', '-1': '⁻¹' }[lg] || ''}`, { size: 9, anchor: 'middle', opacity: 0.7 })}`;
    for (let f = 0; f <= 1; f += 0.5) ticks += text(X0 - 6, ys(f) + 4, `${f * 100}%`, { size: 9, anchor: 'end', opacity: 0.7 });
    const a = fEn(L), b = fNH(L);
    // 오른쪽: 어빙-윌리엄스 막대
    const B0 = 400, BW = 220, BY = 40, BH = 200;
    const bmax = 11;
    const by = (v) => BY + BH - (v / bmax) * BH;
    let bars = '';
    METALS.forEach((x, i) => {
      const bx = B0 + i * (BW / 6) + 4;
      const w = BW / 6 - 8;
      const on = i === p.m;
      bars += `<rect x="${bx}" y="${by(x.enK1)}" width="${w / 2}" height="${by(0) - by(x.enK1)}" fill="#0F766E" fill-opacity="${on ? 1 : 0.45}"/>`;
      bars += `<rect x="${bx + w / 2}" y="${by(x.nh3B2)}" width="${w / 2}" height="${by(0) - by(x.nh3B2)}" fill="#BE185D" fill-opacity="${on ? 1 : 0.4}"/>`;
      bars += text(bx + w / 2, by(0) + 14, x.k, { size: 10, weight: on ? 800 : 500, anchor: 'middle' });
    });
    const ipts = METALS.map((x, i) => [B0 + i * (BW / 6) + 4 + (BW / 6 - 8) / 4, by(x.enK1)]);
    const svg = stageSvg(`
      ${axes(X0, Y0, W, H, '리간드 농도 [L] (M, 로그)', '금속 중 결합된 비율')}${ticks}
      ${polyline(en, '#0F766E', 2.6)}${polyline(nh, '#BE185D', 2.4, '6 4')}
      <line x1="${xs(p.logL)}" y1="${Y0}" x2="${xs(p.logL)}" y2="${Y0 + H}" stroke="#F59E0B" stroke-width="1.5"/>
      <circle cx="${xs(p.logL)}" cy="${ys(a)}" r="5.5" fill="#0F766E" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${xs(p.logL)}" cy="${ys(b)}" r="5.5" fill="#BE185D" stroke="#fff" stroke-width="1.5"/>
      ${text(X0, 286, `— ${M.k}²⁺ + en (log K₁ = ${M.enK1})`, { size: 9.5, weight: 700, color: '#0F766E' })}
      ${text(X0 + 150, 286, `- - ${M.k}²⁺ + 2NH₃ (log β₂ = ${M.nh3B2})`, { size: 9.5, weight: 700, color: '#BE185D' })}
      <rect x="${B0 - 16}" y="${BY - 24}" width="${BW + 24}" height="${BH + 70}" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(B0 - 6, BY - 8, '어빙-윌리엄스 계열 (log K)', { size: 10, weight: 700 })}
      <line x1="${B0}" y1="${by(0)}" x2="${B0 + BW}" y2="${by(0)}" stroke="currentColor" stroke-opacity="0.5"/>
      ${bars}
      ${polyline(ipts, '#0F766E', 1.4, '2 3')}
      ${text(B0 - 6, by(0) + 32, '■ en  ■ 2NH₃', { size: 9.5, opacity: 0.8 })}
      <rect x="60" y="298" width="290" height="32" rx="8" fill="#F0FDFA" stroke="#99F6E4"/>
      ${text(72, 318, `킬레이트 이득 Δlog K = ${(M.enK1 - M.nh3B2).toFixed(2)} → ${(LN10RT * (M.enK1 - M.nh3B2)).toFixed(1)} kJ/mol 더 안정`, { size: 10.5, weight: 700, color: '#0F766E' })}
    `);
    return {
      cond: `${M.k}²⁺ (${M.d}) · [L] = ${L.toExponential(1)} M`,
      svg,
      metrics: [
        { label: 'en 결합 비율', value: `${(a * 100).toFixed(1)} %`, color: 'teal' },
        { label: '2NH₃ 결합 비율', value: `${(b * 100).toFixed(1)} %`, color: 'rose' },
        { label: 'Δlog K (en − 2NH₃)', value: (M.enK1 - M.nh3B2).toFixed(2), color: 'amber' },
        { label: '킬레이트 ΔG° 이득', value: `−${(LN10RT * (M.enK1 - M.nh3B2)).toFixed(1)} kJ/mol`, color: 'indigo' },
      ],
    };
  },
};
