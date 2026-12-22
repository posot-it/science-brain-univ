import { choice, slider, toggle, note, stageSvg, polyline, text } from '../../lab-kit/ui.js';

// 10D. 3d 금속 M²⁺의 '이중 봉우리': 수화 엔탈피와 이온 반지름
// −ΔH_hyd (kJ/mol), 고스핀 6배위 이온 반지름 (pm), [M(H₂O)₆]²⁺ Δo (cm⁻¹, Ti는 추정값)
const IONS = [
  { s: 'Ca', d: 0, hyd: 2480, r: 100, dq: 0 },
  { s: 'Ti', d: 2, hyd: 2745, r: 86, dq: 15000 },
  { s: 'V', d: 3, hyd: 2790, r: 79, dq: 12400 },
  { s: 'Cr', d: 4, hyd: 2795, r: 80, dq: 13900 },
  { s: 'Mn', d: 5, hyd: 2735, r: 83, dq: 7800 },
  { s: 'Fe', d: 6, hyd: 2840, r: 78, dq: 10400 },
  { s: 'Co', d: 7, hyd: 2915, r: 74.5, dq: 9300 },
  { s: 'Ni', d: 8, hyd: 2995, r: 69, dq: 8500 },
  { s: 'Cu', d: 9, hyd: 3010, r: 73, dq: 12600 },
  { s: 'Zn', d: 10, hyd: 2945, r: 74, dq: 0 },
];
const CFSE_UNITS = [0, -0.4, -0.8, -1.2, -0.6, 0, -0.4, -0.8, -1.2, -0.6, 0]; // 팔면체 고스핀, Δo 단위
const CM_TO_KJ = 0.011963;

export default {
  id: '10D',
  code: '10D',
  title: '3d 금속의 이중 봉우리와 결정장 안정화',
  defaults: { prop: 'hyd', idx: 7, corr: false },
  meta: {
    subtitle: 'Ca²⁺부터 Zn²⁺까지 수화 엔탈피와 이온 반지름이 매끈한 추세에서 벗어나는 모양을 보고, 결정장 안정화 에너지(CFSE)를 빼서 설명하기',
    tags: ['CFSE', '이중 봉우리', '이온 반지름', '얀-텔러 (Cu²⁺)'],
    presets: [
      { label: '수화 엔탈피', values: { prop: 'hyd', corr: false, idx: 7 } },
      { label: 'CFSE 빼고 보기', values: { prop: 'hyd', corr: true } },
      { label: '이온 반지름', values: { prop: 'r', idx: 7 } },
      { label: 'Mn²⁺ d⁵ (CFSE 0)', values: { idx: 4 } },
    ],
    summary: [
      'Ca²⁺ → Zn²⁺로 갈수록 유효 핵전하가 커져 이온이 작아지고 물과의 결합(수화 엔탈피)이 강해지는 매끈한 추세가 기대됩니다. 그런데 실제 값은 d³(V)와 d⁸(Ni) 근처가 튀어나오고 d⁵(Mn)에서 꺼진 이중 봉우리 모양입니다.',
      '팔면체 고스핀에서 t₂g 전자는 −0.4Δo, e_g 전자는 +0.6Δo씩 에너지를 얻고 잃어 CFSE가 d⁰·d⁵·d¹⁰에서 0, d³·d⁸에서 −1.2Δo로 가장 큽니다. 측정값에서 CFSE를 빼면 점들이 d⁰–d⁵–d¹⁰을 잇는 매끈한 선 위로 돌아옵니다.',
      '이온 반지름도 같은 이유로 뒤집힌 이중 봉우리입니다. e_g 오비탈(리간드를 향함)이 비어 있을수록 리간드가 가까이 올 수 있어 V²⁺·Ni²⁺가 작습니다. Cu²⁺는 얀-텔러 뒤틀림으로 추가 안정화를 얻습니다.',
    ],
    quizzes: [
      {
        q: 'Mn²⁺(d⁵ 고스핀)의 수화 엔탈피가 이웃보다 작은 이유는?',
        options: ['CFSE가 0이라 추가 안정화가 없으므로', '반지름이 가장 작아서', '전하가 달라서'],
        answer: 0,
        exp: 't₂g³e_g²로 −1.2 + 1.2 = 0Δo입니다. 그래서 매끈한 기준선 위에 그대로 놓입니다.',
      },
      {
        q: 'Ni²⁺(d⁸) 팔면체의 CFSE는?',
        options: ['−0.4Δo', '−1.2Δo', '0'],
        answer: 1,
        exp: 't₂g⁶e_g²: 6 × (−0.4) + 2 × 0.6 = −1.2Δo입니다.',
      },
      {
        q: 'CFSE를 뺀 값이 d⁰–d⁵–d¹⁰ 직선 근처로 모이는 것이 뜻하는 것은?',
        options: ['이중 봉우리의 원인이 결정장 안정화라는 것', '실험값이 틀렸다는 것', '공유 결합이 없다는 것'],
        answer: 0,
        exp: 'CFSE만 빼도 매끈한 추세가 회복되므로, 튀어나온 부분은 d 전자의 결정장 안정화에서 온 것입니다.',
      },
    ],
  },

  controls(p) {
    const ion = IONS[p.idx];
    return `
      ${choice('prop', '보는 값', [{ value: 'hyd', label: '수화 엔탈피 −ΔH' }, { value: 'r', label: '이온 반지름' }], p.prop, 2)}
      ${slider('idx', '이온 고르기', { min: 0, max: 9, step: 1, value: p.idx, fmt: (v) => `${IONS[v].s}²⁺ (d${IONS[v].d})` })}
      ${toggle('corr', 'CFSE 빼고 보기 (수화 엔탈피)', p.corr)}
      ${note(`${ion.s}²⁺ d${ion.d}: CFSE = ${CFSE_UNITS[ion.d]}Δo${ion.dq ? ` = ${(CFSE_UNITS[ion.d] * ion.dq * CM_TO_KJ).toFixed(0)} kJ/mol (Δo ≈ ${ion.dq.toLocaleString()} cm⁻¹${ion.s === 'Ti' ? ', 추정' : ''})` : ''}`, 'teal')}
    `;
  },

  render(p) {
    const ion = IONS[p.idx];
    const isHyd = p.prop === 'hyd';
    const val = (io) => {
      if (!isHyd) return io.r;
      const c = -CFSE_UNITS[io.d] * io.dq * CM_TO_KJ;
      return p.corr ? io.hyd - c : io.hyd;
    };
    const X0 = 56, Y0 = 34, W = 340, H = 242;
    const [lo, hi] = isHyd ? [2400, 3080] : [64, 104];
    const gx = (d) => X0 + (d / 10) * W;
    const gy = (v) => (isHyd ? Y0 + H - ((v - lo) / (hi - lo)) * H : Y0 + ((v - lo) / (hi - lo)) * H);
    // 기준선 d0–d5–d10
    const base = [IONS[0], IONS[4], IONS[9]].map((io) => [gx(io.d), gy(isHyd ? io.hyd : io.r)]);
    const raw = IONS.map((io) => [gx(io.d), gy(isHyd ? io.hyd : io.r)]);
    const cur = IONS.map((io) => [gx(io.d), gy(val(io))]);
    let ticks = '';
    IONS.forEach((io) => { ticks += text(gx(io.d), Y0 + H + 14, io.s, { size: 10, anchor: 'middle', weight: io === ion ? 800 : 500, opacity: io === ion ? 1 : 0.7 }); });
    const step = isHyd ? 200 : 10;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks += text(X0 - 5, gy(v) + 3, v, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const left = `
      ${text(X0 - 20, 14, isHyd ? `M²⁺ 수화 엔탈피 −ΔH_hyd (kJ/mol)${p.corr ? ' − CFSE' : ''}` : 'M²⁺ 고스핀 이온 반지름 (pm, 아래로 갈수록 큼)', { size: 11, weight: 800 })}
      ${polyline(base, '#94A3B8', 1.6, '5 4')}
      ${p.corr && isHyd ? polyline(raw, '#CBD5E1', 1.4) : ''}
      ${polyline(cur, '#0F766E', 2.6)}
      ${IONS.map((io, i) => `<circle cx="${cur[i][0]}" cy="${cur[i][1]}" r="${io === ion ? 7 : 4.5}" fill="${io === ion ? '#F59E0B' : '#0F766E'}" stroke="#fff" stroke-width="1.5"/>`).join('')}
      <line x1="${X0}" y1="${Y0 + H}" x2="${X0 + W}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.55"/>
      <line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.55"/>
      ${ticks}
      ${text(X0 + W, Y0 + H - 8, '회색 점선: d⁰–d⁵–d¹⁰ 기준선', { size: 9.5, anchor: 'end', opacity: 0.7 })}
    `;

    // 오른쪽: 선택한 이온의 d 전자 배치와 CFSE
    const f = { t: 0, e: 0 };
    const nT = Math.min(3, ion.d) + Math.max(0, Math.min(3, ion.d - 5));
    const nE = Math.max(0, Math.min(2, ion.d - 3)) + Math.max(0, Math.min(2, ion.d - 8));
    f.t = nT; f.e = nE;
    const tArr = [0, 0, 0].map((_, i) => (i < Math.min(3, ion.d) ? 1 : 0) + (i < Math.max(0, ion.d - 5) ? 1 : 0));
    const eArr = [0, 0].map((_, i) => (i < Math.max(0, Math.min(2, ion.d - 3)) ? 1 : 0) + (i < Math.max(0, ion.d - 8) ? 1 : 0));
    const orb = (cx, cy, n) => `
      <line x1="${cx - 16}" y1="${cy}" x2="${cx + 16}" y2="${cy}" stroke="#334155" stroke-width="2"/>
      ${n >= 1 ? `<text x="${cx - 5}" y="${cy - 3}" font-size="15" text-anchor="middle" fill="#DC2626" font-weight="800">↑</text>` : ''}
      ${n >= 2 ? `<text x="${cx + 6}" y="${cy - 3}" font-size="15" text-anchor="middle" fill="#2563EB" font-weight="800">↓</text>` : ''}`;
    const RX = 430;
    const cfse = CFSE_UNITS[ion.d];
    const right = `
      <rect x="${RX}" y="20" width="194" height="186" rx="12" fill="#fff" stroke="#CBD5E1"/>
      ${text(RX + 14, 42, `${ion.s}²⁺ · d${ion.d} (팔면체 고스핀)`, { size: 11, weight: 800 })}
      ${orb(RX + 74, 84, eArr[0])}${orb(RX + 124, 84, eArr[1])}
      ${orb(RX + 50, 142, tArr[0])}${orb(RX + 99, 142, tArr[1])}${orb(RX + 148, 142, tArr[2])}
      ${text(RX + 14, 88, 'e_g', { size: 10, opacity: 0.7 })}${text(RX + 14, 146, 't₂g', { size: 10, opacity: 0.7 })}
      ${text(RX + 176, 88, '+0.6Δo', { size: 9, anchor: 'end', opacity: 0.6 })}${text(RX + 176, 160, '−0.4Δo', { size: 9, anchor: 'end', opacity: 0.6 })}
      ${text(RX + 14, 176, `t₂g ${f.t}개×(−0.4) + e_g ${f.e}개×0.6`, { size: 9.5, mono: true, opacity: 0.85 })}
      ${text(RX + 14, 195, `CFSE = ${cfse.toFixed(1)}Δo`, { size: 11, mono: true, weight: 800, color: '#0F766E' })}
      <rect x="${RX}" y="218" width="194" height="84" rx="12" fill="#F0FDFA" stroke="#99F6E4"/>
      ${text(RX + 14, 240, isHyd ? `−ΔH_hyd = ${ion.hyd} kJ/mol` : `반지름 = ${ion.r} pm`, { size: 10.5, mono: true, weight: 700 })}
      ${text(RX + 14, 260, ion.dq ? `CFSE ≈ ${(cfse * ion.dq * CM_TO_KJ).toFixed(0)} kJ/mol` : 'CFSE = 0', { size: 10.5, mono: true })}
      ${text(RX + 14, 282, ion.s === 'Cu' ? '얀-텔러 뒤틀림으로 추가 안정화' : cfse === 0 ? '기준선 위에 그대로 놓임' : '기준선보다 튀어나옴', { size: 10, weight: 700, color: '#0F766E' })}
    `;

    const svg = stageSvg(`${left}${right}`, 310);
    const baseAt = (d) => (d <= 5 ? IONS[0].hyd + ((IONS[4].hyd - IONS[0].hyd) * d) / 5 : IONS[4].hyd + ((IONS[9].hyd - IONS[4].hyd) * (d - 5)) / 5);
    return {
      cond: `${isHyd ? '수화 엔탈피' : '이온 반지름'} · ${ion.s}²⁺ (d${ion.d})${p.corr && isHyd ? ' · CFSE 뺀 값' : ''}`,
      svg,
      metrics: [
        { label: 'd 전자 수', value: `d${ion.d}`, color: 'dark' },
        { label: 'CFSE', value: `${cfse.toFixed(1)} Δo`, color: 'teal' },
        { label: 'CFSE (kJ/mol)', value: ion.dq ? `${(cfse * ion.dq * CM_TO_KJ).toFixed(0)}` : '0', color: 'amber' },
        { label: '기준선보다 더 안정', value: `${(ion.hyd - baseAt(ion.d)).toFixed(0)} kJ/mol`, color: 'rose' },
      ],
    };
  },
};
