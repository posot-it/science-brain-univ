import { choice, note, stageSvg, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 12A. 유기금속 기본 반응 판별기
// 반응마다 형식 산화수(OS) · 배위수(CN) · 전자 수(e)가 얼마나 바뀌는지 정리하고,
// 출발 착물에 적용해 18전자 규칙·d 전자 조건에 맞는지 확인합니다.
const STEP = {
  ld: { label: '리간드 해리', eq: 'LₙM–L → LₙM + L', d: [0, -1, -2], why: '2전자 주개 L이 떨어져 나가며 빈자리가 생깁니다. 18전자 착물이 반응을 시작하는 첫 단계예요.' },
  la: { label: '리간드 결합', eq: 'LₙM + L → LₙM–L', d: [0, 1, 2], why: '빈자리에 L이 들어옵니다. 16전자 이하 착물만 가능해요.' },
  oa: { label: '산화적 첨가', eq: 'LₙM + A–B → LₙM(A)(B)', d: [2, 2, 2], why: 'A–B 결합이 끊어져 X형 리간드 두 개가 붙습니다. 금속이 전자 2개를 내주므로 산화수 +2, d 전자 −2.' },
  re: { label: '환원적 제거', eq: 'LₙM(A)(B) → LₙM + A–B', d: [-2, -2, -2], why: '산화적 첨가의 역반응. cis 위치의 두 X 리간드가 새 결합을 만들며 떨어집니다 (교차 결합의 마지막 단계).' },
  i11: { label: '1,1-삽입 (CO)', eq: 'M(R)(CO) → M–C(=O)R', d: [0, -1, -2], why: 'cis의 알킬이 CO 탄소로 옮겨 아실이 됩니다. 산화수는 그대로, 빈자리가 하나 생겨요.' },
  i12: { label: '1,2-삽입 (알켄)', eq: 'M(H)(CH₂=CH₂) → M–CH₂CH₃', d: [0, -1, -2], why: 'cis의 H(또는 R)가 알켄으로 옮겨 알킬이 됩니다. 중합·수소화의 핵심 단계예요.' },
  bh: { label: 'β-수소 제거', eq: 'M–CH₂CH₂R → M(H)(CH₂=CHR)', d: [0, 1, 2], why: '1,2-삽입의 역반응. 빈자리와 syn-평면 β-H가 필요합니다.' },
  sbm: { label: 'σ-결합 복분해', eq: 'M–R + H–H → M–H + R–H', d: [0, 0, 0], why: '4중심 전이 상태로 결합이 맞바뀝니다. 산화수가 못 올라가는 d⁰ 금속(Sc, Zr, 란타넘족)의 길이에요.' },
  oc: { label: '산화적 짝지음', eq: 'LₙM(알켄)₂ → 메탈라사이클', d: [2, 0, -2], why: '두 π 리간드(L)가 C–C로 이어져 X형 두 개가 됩니다. 산화수 +2, 전자 수 −2.' },
};
const CPLX = {
  vaska: { label: 'IrCl(CO)(PPh₃)₂ (바스카)', os: 1, cn: 4, e: 16, dn: 8, nX: 1 },
  pd0: { label: 'Pd(PPh₃)₂', os: 0, cn: 2, e: 14, dn: 10, nX: 0 },
  wilk: { label: 'RhCl(PPh₃)₃ (윌킨슨)', os: 1, cn: 4, e: 16, dn: 8, nX: 1 },
  mnme: { label: 'CH₃Mn(CO)₅', os: 1, cn: 6, e: 18, dn: 6, nX: 1 },
  zr: { label: 'Cp₂Zr(CH₃)Cl (d⁰)', os: 4, cn: 4, e: 16, dn: 0, nX: 2 },
  ptme: { label: 'PtMe₂(H)₂(PMe₃)₂ (Pt(IV))', os: 4, cn: 6, e: 18, dn: 6, nX: 4 },
};

function check(c, s) {
  const [dOs, dCn, dE] = STEP[s].d;
  const after = { os: c.os + dOs, cn: c.cn + dCn, e: c.e + dE, dn: c.dn - dOs };
  const warn = [];
  if (after.e > 18) warn.push('18전자를 넘어요 → 먼저 리간드 해리가 필요해요');
  if (after.dn < 0) warn.push(`d${c.dn} 금속은 산화수를 더 올릴 d 전자가 없어요 → σ-결합 복분해로 가요`);
  if (s === 're' && c.nX < 2) warn.push('X형 리간드가 2개 이상 있어야 환원적 제거가 돼요');
  if (s === 'ld' && c.cn <= 2) warn.push('배위수가 너무 낮아 더 떨어질 리간드가 없어요');
  if ((s === 'bh' || s === 'la') && c.e >= 18) warn.push('18전자 착물은 빈자리가 없어요 → 먼저 리간드 해리');
  return { after, warn };
}

export default {
  id: '12A',
  code: '12A',
  title: '유기금속 기본 반응 판별기',
  defaults: { cx: 'vaska', st: 'oa' },
  meta: {
    subtitle: '산화적 첨가·환원적 제거·삽입·β-수소 제거·σ-결합 복분해 등을 출발 착물에 적용해, 산화수·배위수·전자 수가 어떻게 바뀌고 어느 반응이 가능한지 판별',
    tags: ['산화적 첨가/환원적 제거', '이동 삽입', 'β-수소 제거', 'σ-결합 복분해'],
    presets: [
      { label: '바스카 + H₂ (산화적 첨가)', values: { cx: 'vaska', st: 'oa' } },
      { label: 'Pt(IV) 환원적 제거', values: { cx: 'ptme', st: 're' } },
      { label: '18전자 CH₃Mn(CO)₅ → CO 삽입', values: { cx: 'mnme', st: 'i11' } },
      { label: 'd⁰ Zr에 산화적 첨가?', values: { cx: 'zr', st: 'oa' } },
    ],
    summary: [
      '유기금속 반응은 몇 가지 기본 단계의 조합입니다. 산화적 첨가는 A–B를 끊어 산화수·배위수·전자 수를 모두 +2 하고, 환원적 제거는 모두 −2 합니다. 리간드 해리/결합은 산화수 변화 없이 배위수 ±1, 전자 수 ±2예요.',
      '이동 삽입(1,1: CO, 1,2: 알켄)은 cis에 있는 두 리간드가 하나로 합쳐져 산화수는 그대로, 배위수 −1, 전자 수 −2이고, β-수소 제거는 그 역반응입니다. 그래서 삽입 뒤 생긴 빈자리에 새 리간드가 들어오며 순환이 이어져요.',
      'd⁰ 금속은 산화수를 올릴 전자가 없어 산화적 첨가 대신 σ-결합 복분해(4중심 결합 교환)로 반응하고, 18전자 착물은 먼저 리간드가 떨어져야 다음 단계가 진행됩니다. 7실의 촉매 순환이 모두 이 규칙으로 읽혀요.',
    ],
    quizzes: [
      {
        q: 'IrCl(CO)(PPh₃)₂ + H₂ → IrH₂Cl(CO)(PPh₃)₂에서 Ir의 산화수와 전자 수 변화는?',
        options: ['+1 → +3, 16 → 18', '+1 → +1, 16 → 18', '+1 → +3, 16 → 16'],
        answer: 0,
        exp: '산화적 첨가로 H⁻ 두 개(X형)가 붙어 산화수 +2, 배위수 +2, 전자 수 +2입니다.',
      },
      {
        q: '이동 삽입(1,2-삽입)에서 바뀌지 않는 것은?',
        options: ['전자 수', '형식 산화수', '배위수'],
        answer: 1,
        exp: 'M–H와 알켄(L)이 M–알킬(X)로 바뀌어 X 개수가 같으니 산화수는 그대로, 배위수 −1, 전자 수 −2입니다.',
      },
      {
        q: 'Cp₂Zr(CH₃)Cl이 H₂와 반응하는 경로로 알맞은 것은?',
        options: ['산화적 첨가', 'σ-결합 복분해', '환원적 제거'],
        answer: 1,
        exp: 'Zr(IV)는 d⁰라 산화수를 +6으로 올릴 수 없습니다. 4중심 TS로 Zr–CH₃ + H–H → Zr–H + CH₄가 돼요.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('cx', '출발 착물', Object.entries(CPLX).map(([k, v]) => ({ value: k, label: v.label })), p.cx, 2)}
      ${choice('st', '기본 반응', Object.entries(STEP).map(([k, v]) => ({ value: k, label: v.label })), p.st, 3)}
      ${note(STEP[p.st].why, 'teal')}
    `;
  },

  render(p) {
    const c = CPLX[p.cx], s = STEP[p.st];
    const { after, warn } = check(c, p.st);
    const ok = warn.length === 0;

    // 위: 반응식
    const top = `
      ${text(320, 26, s.eq, { size: 15, weight: 800, anchor: 'middle', mono: true })}
      ${text(320, 46, `${c.label} 에 「${s.label}」 적용`, { size: 10.5, anchor: 'middle', opacity: 0.75 })}
    `;

    // 가운데: 세 지표 전/후 막대
    const rows = [['형식 산화수', c.os, after.os, 6], ['배위수', c.cn, after.cn, 8], ['전자 수', c.e, after.e, 20]];
    const bars = rows.map(([lbl, b, a, mx], i) => {
      const y = 78 + i * 52, X0 = 130, W = 360;
      const w = (v) => (Math.max(0, v) / mx) * W;
      const d = a - b;
      return `
        ${text(X0 - 10, y + 16, lbl, { size: 11.5, weight: 800, anchor: 'end' })}
        <rect x="${X0}" y="${y}" width="${w(b)}" height="14" rx="4" fill="#94A3B8"/>
        <rect x="${X0}" y="${y + 18}" width="${w(a)}" height="14" rx="4" fill="${lbl === '전자 수' && a > 18 ? '#E11D48' : '#0F766E'}"/>
        ${text(X0 + w(b) + 6, y + 11, `전 ${b > 0 && lbl === '형식 산화수' ? '+' : ''}${b}`, { size: 10, mono: true })}
        ${text(X0 + w(a) + 6, y + 29, `후 ${a > 0 && lbl === '형식 산화수' ? '+' : ''}${a}`, { size: 10, mono: true, weight: 800 })}
        ${text(590, y + 24, d === 0 ? '변화 없음' : `${d > 0 ? '+' : ''}${d}`, { size: 14, weight: 800, anchor: 'end', color: d > 0 ? '#0F766E' : d < 0 ? '#BE123C' : '#64748B' })}
        ${lbl === '전자 수' ? `<line x1="${X0 + (18 / mx) * W}" y1="${y - 4}" x2="${X0 + (18 / mx) * W}" y2="${y + 36}" stroke="#DC2626" stroke-dasharray="4 3"/>${text(X0 + (18 / mx) * W, y - 7, '18', { size: 9.5, anchor: 'middle', color: '#DC2626', weight: 800 })}` : ''}`;
    }).join('');

    // 아래: 판정
    const verdict = `
      <rect x="40" y="240" width="560" height="${ok ? 40 : 26 + warn.length * 18}" rx="12" fill="${ok ? '#F0FDFA' : '#FFF1F2'}" stroke="${ok ? '#5EEAD4' : '#FDA4AF'}"/>
      ${ok
        ? text(320, 265, `가능 ✓  d${c.dn} → d${after.dn}, ${after.e}전자`, { size: 12.5, weight: 800, anchor: 'middle', color: '#0F766E' })
        : warn.map((w, i) => text(56, 258 + i * 18, `✕ ${w}`, { size: 11, weight: 700, color: '#BE123C' })).join('')}
      ${pin(320 + 260, 252, 1, { dx: 14, dy: -10 })}
    `;

    return {
      cond: `${c.label} · ${s.label}`,
      svg: stageSvg(`${top}${bars}${verdict}`, 300),
      metrics: [
        { label: 'Δ 산화수', value: `${s.d[0] > 0 ? '+' : ''}${s.d[0]}`, color: 'indigo' },
        { label: 'Δ 배위수', value: `${s.d[1] > 0 ? '+' : ''}${s.d[1]}`, color: 'teal' },
        { label: 'Δ 전자 수', value: `${s.d[2] > 0 ? '+' : ''}${s.d[2]}`, color: 'amber' },
        { label: '판정', value: ok ? '가능' : '이 착물엔 불리', color: ok ? 'sky' : 'rose', small: true },
      ],
    };
  },
};
