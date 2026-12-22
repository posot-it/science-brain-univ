import { choice, note, stageSvg, text, sci } from '../../lab-kit/ui.js';

// 9-C. 케토-엔올 호변이성
const R = 8.314, T = 298;
// 엔올 백분율 (%): 비극성 용매(헥세인 등) / 순수 액체 / 물
const CPDS = {
  acetone: { label: '아세톤', keto: 'CH₃–CO–CH₃', enol: 'CH₂=C(OH)–CH₃', pKa: '19.3', enolPct: { hex: 1e-6, neat: 6e-7, water: 5e-7 },
    why: '단순 케톤은 C=O 결합(약 745 kJ/mol)이 C=C보다 훨씬 강해 케토형이 압도적입니다.', ring: 'none' },
  cyclohexanone: { label: '사이클로헥산온', keto: '고리 C=O (C₆H₁₀O)', enol: '1-사이클로헥센-1-올', pKa: '≈ 17', enolPct: { hex: 1e-4, neat: 1e-4, water: 4e-5 },
    why: '고리 안 이중 결합이 조금 더 안정해 아세톤보다 엔올이 100배쯤 많지만 여전히 아주 적습니다.', ring: 'none' },
  eaa: { label: '아세토아세트산 에틸', keto: 'CH₃CO–CH₂–CO₂Et', enol: 'CH₃C(OH)=CH–CO₂Et', pKa: '10.7', enolPct: { hex: 46, neat: 8, water: 0.4 },
    why: '엔올형은 C=C–C=O 공액과 6원 고리 분자 내 수소 결합으로 안정해집니다. 물은 케토형 C=O와 수소 결합해 분자 내 수소 결합의 이점을 없앱니다.', ring: 'hb' },
  acac: { label: '아세틸아세톤', keto: 'CH₃CO–CH₂–COCH₃', enol: 'CH₃C(OH)=CH–COCH₃', pKa: '9.0', enolPct: { hex: 92, neat: 80, water: 15 },
    why: '두 케톤 사이 CH₂의 엔올은 공액 + 분자 내 수소 결합이 모두 강해, 비극성 용매에서는 엔올이 주성분입니다.', ring: 'hb' },
  phenol: { label: '페놀', keto: '2,4-사이클로헥사다이엔온', enol: '페놀 (방향족 C₆H₅OH)', pKa: '10.0 (O–H)', enolPct: { hex: 100 - 1e-11, neat: 100 - 1e-11, water: 100 - 1e-11 },
    why: '엔올형이 방향족성(약 150 kJ/mol 안정화)을 얻기 때문에 케토형이 거의 존재하지 않습니다.', ring: 'arom' },
};
const SOLV = { hex: '비극성 용매 (헥세인)', neat: '순수 액체', water: '물' };

function fmtPct(v) {
  if (v > 99.99) return '≈ 100 %';
  if (v >= 0.1) return `${v.toFixed(v >= 10 ? 0 : 1)} %`;
  return `${sci(v, 2)} %`;
}

export default {
  id: '9C',
  code: '9-C',
  title: '케토-엔올 호변이성과 α-수소',
  defaults: { c: 'acac', s: 'hex' },
  meta: {
    subtitle: '화합물과 용매를 바꾸며 엔올 함량이 10⁻⁷ %부터 거의 100 %까지 달라지는 이유를 결합 에너지·공액·수소 결합·방향족성으로 설명',
    tags: ['호변이성', '엔올 함량', '분자 내 수소 결합', 'α-수소 산도'],
    presets: [
      { label: '아세톤 (물)', values: { c: 'acetone', s: 'water' } },
      { label: '아세틸아세톤 (헥세인)', values: { c: 'acac', s: 'hex' } },
      { label: '아세틸아세톤 (물)', values: { c: 'acac', s: 'water' } },
      { label: '페놀', values: { c: 'phenol', s: 'neat' } },
    ],
    summary: [
      '케토형과 엔올형은 H 하나와 이중 결합 위치만 다른 구조 이성질체(호변이성체)이고, 산이나 염기 촉매로 빠르게 평형을 이룹니다. 공명 구조와 달리 실제로 서로 다른 분자입니다.',
      '단순 케톤은 C=O가 C=C보다 강해 엔올이 거의 없지만, 1,3-다이카보닐은 공액과 6원 고리 분자 내 수소 결합 덕분에 엔올이 크게 늘고, 페놀은 방향족성 때문에 엔올형만 남습니다.',
      '극성·수소 결합 용매(물)는 더 극성인 케토형을 용매화해 엔올 함량을 줄입니다. 엔올(레이트)을 만드는 α-수소의 pKa가 낮을수록(아세톤 19 → 아세틸아세톤 9) 엔올레이트 화학이 쉬워집니다.',
    ],
    quizzes: [
      {
        q: '아세톤의 엔올 함량이 극히 작은 가장 큰 이유는?',
        options: ['C=O 결합이 C=C 결합보다 훨씬 강해서', '아세톤에 α-수소가 없어서', '엔올이 방향족이 아니라서'],
        answer: 0,
        exp: '케토형은 C=O + C–H, 엔올형은 C=C + O–H 입니다. 결합 에너지 합이 케토형 쪽이 커서 케토형이 안정합니다.',
      },
      {
        q: '아세틸아세톤의 엔올 함량이 헥세인에서 물로 바꾸면 크게 줄어드는 이유는?',
        options: ['물이 엔올형을 분해해서', '물이 케토형 C=O와 수소 결합해 분자 내 수소 결합의 이점이 사라져서', '물에서 α-수소가 없어져서'],
        answer: 1,
        exp: '비극성 용매에서는 엔올형의 분자 내 수소 결합이 큰 이점이지만, 물은 두 형태 모두에 수소 결합을 줘서 그 이점이 줄어듭니다.',
      },
      {
        q: 'K_T = [엔올]/[케토] = 4 일 때 25 °C의 ΔG°(케토 → 엔올)는?',
        options: ['약 +3.4 kJ/mol', '약 −3.4 kJ/mol', '0'],
        answer: 1,
        exp: 'ΔG° = −RT ln K = −8.314 × 298 × ln 4 ≈ −3.4 kJ/mol 로 엔올형이 더 안정합니다.',
      },
    ],
  },

  controls(p) {
    const c = CPDS[p.c];
    return `
      ${choice('c', '화합물', Object.entries(CPDS).map(([k, v]) => ({ value: k, label: v.label })), p.c, 2)}
      ${choice('s', '용매', Object.entries(SOLV).map(([k, v]) => ({ value: k, label: v })), p.s, 1)}
      ${note(c.why, 'teal')}
    `;
  },

  render(p) {
    const c = CPDS[p.c];
    const pct = c.enolPct[p.s];
    const frac = pct / 100;
    const K = frac / (1 - frac);
    const dG = (-R * T * Math.log(K)) / 1000;
    // 로그 막대: 10⁻⁸ % ~ 100 %
    const lp = Math.log10(Math.max(1e-8, pct));
    const barW = 520 * ((lp + 8) / 10);

    const box = (x, title, formula, col, w) => `
      <rect x="${x}" y="40" width="250" height="130" rx="14" fill="#fff" stroke="${col}" stroke-width="${1.2 + 2.5 * w}"/>
      ${text(x + 16, 64, title, { size: 12, weight: 800, color: col })}
      ${text(x + 234, 64, w > 0.5 ? '우세' : '소수', { size: 11, weight: 800, anchor: 'end', color: col, opacity: 0.85 })}
      ${text(x + 125, 98, formula, { size: 14, weight: 700, anchor: 'middle' })}`;
    let deco = '';
    if (c.ring === 'hb') {
      deco = `<g transform="translate(495 122)">
        <path d="M-40 18 L-20 -6 L12 -6 L30 18" fill="none" stroke="#0F766E" stroke-width="2"/>
        <circle cx="-40" cy="22" r="7" fill="#fff" stroke="#BE185D" stroke-width="2"/><text x="-40" y="26" font-size="9" text-anchor="middle" fill="#BE185D" font-weight="800">O</text>
        <circle cx="30" cy="22" r="7" fill="#fff" stroke="#BE185D" stroke-width="2"/><text x="30" y="26" font-size="9" text-anchor="middle" fill="#BE185D" font-weight="800">O</text>
        <circle cx="-5" cy="34" r="5" fill="#0EA5E9"/><text x="-5" y="37" font-size="7" text-anchor="middle" fill="#fff" font-weight="800">H</text>
        <line x1="-33" y1="26" x2="-10" y2="33" stroke="#0EA5E9" stroke-width="1.8"/>
        <line x1="0" y1="33" x2="23" y2="26" stroke="#0EA5E9" stroke-width="1.8" stroke-dasharray="3 2"/>
      </g>${text(495, 188, '6원 고리 분자 내 수소 결합', { size: 9, anchor: 'middle', color: '#0369A1' })}`;
    } else if (c.ring === 'arom') {
      deco = `<g transform="translate(495 130)"><polygon points="0,-22 19,-11 19,11 0,22 -19,11 -19,-11" fill="none" stroke="#0F766E" stroke-width="2"/><circle r="12" fill="none" stroke="#0F766E" stroke-width="1.6"/></g>${text(495, 188, '방향족 고리 획득', { size: 9, anchor: 'middle', color: '#0F766E' })}`;
    }
    const wE = frac, wK = 1 - frac;
    const svg = stageSvg(`
      ${box(20, '케토형', c.keto, '#334155', wK)}
      ${box(370, '엔올형', c.enol, '#0F766E', wE)}
      ${deco}
      <line x1="280" y1="${96}" x2="360" y2="96" stroke="#0F766E" stroke-width="${1 + 4 * wE}"/><path d="M360 96 l-9 -5 v10z" fill="#0F766E"/>
      <line x1="360" y1="${116}" x2="280" y2="116" stroke="#334155" stroke-width="${1 + 4 * wK}"/><path d="M280 116 l9 -5 v10z" fill="#334155"/>
      ${text(320, 86, 'H⁺ 또는 OH⁻ 촉매', { size: 9, anchor: 'middle', opacity: 0.7 })}
      ${text(60, 214, '엔올 함량 (로그 눈금)', { size: 10.5, weight: 700 })}
      <rect x="60" y="224" width="520" height="22" rx="6" fill="#F1F5F9"/>
      <rect x="60" y="224" width="${Math.max(3, barW)}" height="22" rx="6" fill="#0F766E" fill-opacity="0.85"/>
      ${[-8, -6, -4, -2, 0, 2].map((e) => `<line x1="${60 + 52 * (e + 8)}" y1="248" x2="${60 + 52 * (e + 8)}" y2="254" stroke="currentColor" stroke-opacity="0.5"/>${text(60 + 52 * (e + 8), 266, e === 2 ? '100%' : `10${{ '-8': '⁻⁸', '-6': '⁻⁶', '-4': '⁻⁴', '-2': '⁻²', 0: '⁰' }[e]}%`, { size: 9.5, anchor: 'middle', opacity: 0.7 })}`).join('')}
      ${text(60, 300, `${c.label} · ${SOLV[p.s]}: 엔올 ${fmtPct(pct)}`, { size: 12, weight: 800, color: '#0F766E' })}
      ${text(60, 320, `α-수소(또는 O–H) pKa ≈ ${c.pKa}`, { size: 10.5, opacity: 0.8 })}
    `);
    return {
      cond: `${c.label} · ${SOLV[p.s]} · 25 °C`,
      svg,
      metrics: [
        { label: '엔올 함량', value: fmtPct(pct), color: 'teal' },
        { label: 'K_T = [엔올]/[케토]', value: K > 1e6 ? '> 10⁶' : sci(K, 2), color: 'amber' },
        { label: 'ΔG° (케토 → 엔올)', value: K > 1e6 ? '< −34 kJ/mol' : `${dG > 0 ? '+' : ''}${dG.toFixed(1)} kJ/mol`, color: dG > 0 ? 'rose' : 'teal' },
        { label: 'pKa', value: c.pKa, color: 'indigo' },
      ],
    };
  },
};
