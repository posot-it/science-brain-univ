import { choice, slider, note, stageSvg, axes, polyline, text, arrow } from '../../lab-kit/ui.js';

// 1A. 카르노 순환과 열기관 효율 (이상기체 1 mol)
const R = 8.314;
const GAS = {
  mono: { label: '단원자 (He, Ar) γ = 5/3', g: 5 / 3 },
  di: { label: '이원자 (N₂, 공기) γ = 7/5', g: 7 / 5 },
};
const STAGES = [
  { name: '① 등온 팽창', heat: 'hot', color: '#DC2626', desc: '고온 열원에서 Q_H를 받아 그대로 일로 내보냄 (ΔU = 0)' },
  { name: '② 단열 팽창', heat: 'none', color: '#D97706', desc: '열 출입 없이 내부 에너지로 일을 해서 T_H → T_C로 식음' },
  { name: '③ 등온 압축', heat: 'cold', color: '#2563EB', desc: '저온 열원에 Q_C를 버리며 압축됨 (ΔU = 0)' },
  { name: '④ 단열 압축', heat: 'none', color: '#0F766E', desc: '열 출입 없이 압축되어 T_C → T_H로 데워짐' },
];

function cycle(p) {
  const g = GAS[p.gas].g;
  const TH = p.TH;
  const TC = Math.min(p.TC, p.TH - 20);
  const V1 = 1.0; // L
  const V2 = V1 * p.r;
  const k = (TH / TC) ** (1 / (g - 1));
  const V3 = V2 * k;
  const V4 = V1 * k;
  const P = (T, V) => (R * T) / (V / 1000) / 1e5; // bar
  return { g, TH, TC, V1, V2, V3, V4, P };
}

// 단계 s(0~4)에서 (V, P, T, S) 구하기
function stateAt(c, s) {
  const i = Math.min(3, Math.floor(s));
  const f = s - i;
  const lerpLog = (a, b) => a * (b / a) ** f;
  const S0 = 0, S1 = R * Math.log(c.V2 / c.V1);
  if (i === 0) { const V = lerpLog(c.V1, c.V2); return { V, T: c.TH, P: c.P(c.TH, V), S: S0 + R * Math.log(V / c.V1) }; }
  if (i === 1) { const V = lerpLog(c.V2, c.V3); const T = c.TH * (c.V2 / V) ** (c.g - 1); return { V, T, P: c.P(T, V), S: S1 }; }
  if (i === 2) { const V = lerpLog(c.V3, c.V4); return { V, T: c.TC, P: c.P(c.TC, V), S: S1 - R * Math.log(c.V3 / V) }; }
  const V = lerpLog(c.V4, c.V1); const T = c.TC * (c.V4 / V) ** (c.g - 1); return { V, T, P: c.P(T, V), S: S0 };
}

export default {
  id: '1A',
  code: '1A',
  title: '카르노 순환과 열기관 효율',
  animated: true,
  defaults: { TH: 600, TC: 300, r: 2.5, gas: 'di', view: 'pv' },
  meta: {
    subtitle: '두 열원 온도와 팽창 비를 바꾸며 4단계 가역 순환을 돌려 보고, 효율이 오직 T_C/T_H로 정해지는 이유 확인',
    tags: ['카르노 순환', '등온·단열', 'P-V · T-S 선도', '열효율'],
    presets: [
      { label: '기본 600 K / 300 K', values: { TH: 600, TC: 300, r: 2.5, gas: 'di' } },
      { label: '증기 터빈 (800 K / 300 K)', values: { TH: 800, TC: 300, r: 3, gas: 'di' } },
      { label: '온도 차 작음 (400 / 350 K)', values: { TH: 400, TC: 350, r: 2.5, gas: 'di' } },
      { label: 'T-S 선도로 보기', values: { view: 'ts' } },
    ],
    summary: [
      '카르노 순환은 등온 팽창 → 단열 팽창 → 등온 압축 → 단열 압축의 네 가역 과정입니다. 등온 구간은 ΔU = 0이라 받은 열이 모두 일이 되고, 단열 구간은 Q = 0이라 내부 에너지로 일을 하며 온도가 바뀝니다.',
      'P-V 선도에서 닫힌 곡선 안쪽 넓이가 한 바퀴의 알짜 일 W = Q_H − |Q_C|입니다. T-S 선도에서는 순환이 직사각형이 되고, 넓이 (T_H − T_C)ΔS가 같은 알짜 일입니다.',
      '열효율 η = W/Q_H = 1 − T_C/T_H는 기체 종류(γ)나 팽창 비와 무관합니다. 팽창 비를 키우면 한 바퀴 일은 커지지만 효율은 그대로이고, T_C > 0인 한 η < 1입니다 (열역학 제2법칙).',
    ],
    quizzes: [
      {
        q: 'T_H를 2배로 올리는 것과 T_C를 절반으로 내리는 것 중 카르노 효율 증가량은?',
        options: ['T_H를 올릴 때가 더 크다', 'T_C를 내릴 때가 더 크다', '둘 다 T_C/T_H가 절반이 되어 같다'],
        answer: 2,
        exp: 'η = 1 − T_C/T_H는 비율에만 의존합니다. 두 경우 모두 비율이 절반이 되므로 효율이 똑같이 바뀝니다.',
      },
      {
        q: '등온 팽창 비 V₂/V₁을 2.5에서 4로 키우면?',
        options: ['효율이 커진다', '한 바퀴 알짜 일은 커지고 효율은 그대로다', '알짜 일과 효율 모두 그대로다'],
        answer: 1,
        exp: 'Q_H = RT_H ln(V₂/V₁)와 W가 함께 커지지만 W/Q_H = 1 − T_C/T_H는 변하지 않습니다.',
      },
      {
        q: 'T-S 선도에서 단열 과정이 수직선으로 그려지는 이유는?',
        options: ['가역 단열 과정은 dS = dq_rev/T = 0이라 엔트로피가 일정하므로', '온도가 일정하므로', '부피가 일정하므로'],
        answer: 0,
        exp: '가역 단열 과정은 등엔트로피 과정입니다. 그래서 T만 바뀌고 S는 그대로인 수직선이 됩니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('view', '그래프', [{ value: 'pv', label: 'P-V 선도' }, { value: 'ts', label: 'T-S 선도' }], p.view, 2)}
      ${slider('TH', '고온 열원 T_H', { min: 350, max: 1000, step: 10, value: p.TH, unit: 'K' })}
      ${slider('TC', '저온 열원 T_C', { min: 200, max: 600, step: 10, value: p.TC, unit: 'K' })}
      ${slider('r', '등온 팽창 비 V₂/V₁', { min: 1.5, max: 5, step: 0.1, value: p.r, fmt: (v) => `${v.toFixed(1)} 배` })}
      ${choice('gas', '작동 기체', Object.entries(GAS).map(([k, v]) => ({ value: k, label: v.label })), p.gas, 1)}
      ${p.TC >= p.TH - 20 ? note('T_C는 T_H보다 낮아야 해요. 지금은 T_H − 20 K로 계산합니다.', 'rose') : note('기체를 바꿔도 효율은 그대로예요. 단열 구간의 부피 변화만 달라집니다.', 'teal')}
    `;
  },

  render(p, t = 0) {
    const c = cycle(p);
    const eta = 1 - c.TC / c.TH;
    const QH = R * c.TH * Math.log(c.V2 / c.V1);
    const QC = R * c.TC * Math.log(c.V2 / c.V1);
    const W = QH - QC;
    const s = (t * 0.32) % 4;
    const st = stateAt(c, s);
    const stage = STAGES[Math.min(3, Math.floor(s))];

    // ---- 왼쪽: 피스톤 기관 ----
    const CX = 24, CY = 70, CW = 180, CH = 96;
    const vFrac = Math.log(st.V / c.V1) / Math.log(c.V3 / c.V1);
    const pistonX = CX + 50 + vFrac * (CW - 70);
    const hot = stage.heat === 'hot', cold = stage.heat === 'cold';
    const resColor = hot ? '#FEE2E2' : cold ? '#DBEAFE' : '#F1F5F9';
    const resStroke = hot ? '#DC2626' : cold ? '#2563EB' : '#94A3B8';
    const resLabel = hot ? `고온 열원 ${c.TH} K` : cold ? `저온 열원 ${c.TC} K` : '단열 (열 차단)';
    const tFrac = (st.T - c.TC) / (c.TH - c.TC);
    const gasColor = `rgb(${Math.round(59 + tFrac * 180)},${Math.round(130 - tFrac * 60)},${Math.round(246 - tFrac * 190)})`;
    let dots = '';
    for (let i = 0; i < 16; i++) {
      const w = pistonX - CX - 8;
      const ph = i * 2.39 + t * (1.5 + tFrac * 2.5);
      const x = CX + 6 + ((Math.sin(ph) + 1) / 2) * w;
      const y = CY + 8 + ((Math.cos(ph * 1.37 + i) + 1) / 2) * (CH - 16);
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${gasColor}"/>`;
    }
    const left = `
      ${text(CX, 30, '피스톤 기관 (1 mol)', { size: 12, weight: 800 })}
      ${text(CX, 48, stage.name, { size: 12, weight: 800, color: stage.color })}
      <rect x="${CX - 6}" y="${CY + CH + 14}" width="${CW + 12}" height="30" rx="8" fill="${resColor}" stroke="${resStroke}" stroke-width="1.5"/>
      ${text(CX + CW / 2, CY + CH + 33, resLabel, { size: 11, weight: 700, anchor: 'middle', color: resStroke })}
      ${hot ? arrow(CX + CW / 2 - 40, CY + CH + 14, CX + CW / 2 - 40, CY + CH + 2, '#DC2626', 2) + text(CX + CW / 2 - 32, CY + CH + 10, '+Q_H', { size: 10, weight: 700, color: '#DC2626' }) : ''}
      ${cold ? arrow(CX + CW / 2 + 30, CY + CH + 2, CX + CW / 2 + 30, CY + CH + 14, '#2563EB', 2) + text(CX + CW / 2 + 38, CY + CH + 10, '−Q_C', { size: 10, weight: 700, color: '#2563EB' }) : ''}
      <rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" fill="#fff" stroke="#334155" stroke-width="2"/>
      <rect x="${CX}" y="${CY}" width="${pistonX - CX}" height="${CH}" fill="${gasColor}" fill-opacity="0.12"/>
      ${dots}
      <rect x="${pistonX}" y="${CY + 2}" width="10" height="${CH - 4}" fill="#475569"/>
      <rect x="${pistonX + 10}" y="${CY + CH / 2 - 4}" width="${CX + CW + 30 - pistonX}" height="8" fill="#94A3B8"/>
      ${text(CX, CY + CH + 70, `V = ${st.V.toFixed(2)} L`, { size: 11, mono: true })}
      ${text(CX, CY + CH + 88, `P = ${st.P.toFixed(2)} bar`, { size: 11, mono: true })}
      ${text(CX, CY + CH + 106, `T = ${st.T.toFixed(0)} K`, { size: 11, mono: true, color: gasColor })}
      <foreignObject x="${CX - 6}" y="${CY + CH + 116}" width="${CW + 20}" height="64"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:10.5px;line-height:1.45;color:#475569">${stage.desc}</div></foreignObject>
    `;

    // ---- 오른쪽: P-V 또는 T-S 선도 ----
    const X0 = 290, Y0 = 26, GW = 320, GH = 262;
    const pts = [];
    for (let i = 0; i <= 160; i++) pts.push(stateAt(c, (i / 160) * 3.9999));
    let graph;
    if (p.view === 'pv') {
      const vMax = c.V3 * 1.08, pMax = c.P(c.TH, c.V1) * 1.08;
      const gx = (v) => X0 + (v / vMax) * GW;
      const gy = (pp) => Y0 + GH - (pp / pMax) * GH;
      const segs = [0, 1, 2, 3].map((k) => pts.filter((_, i) => Math.min(3, Math.floor((i / 160) * 3.9999)) === k).map((q) => [gx(q.V), gy(q.P)]));
      graph = `
        <polygon points="${pts.map((q) => `${gx(q.V).toFixed(1)},${gy(q.P).toFixed(1)}`).join(' ')}" fill="#0F766E" fill-opacity="0.10"/>
        ${segs.map((sg, k) => polyline(sg, STAGES[k].color, 2.6)).join('')}
        ${axes(X0, Y0, GW, GH, '부피 V (L)', '압력 P (bar)')}
        ${[[c.V1, c.TH, '1'], [c.V2, c.TH, '2'], [c.V3, c.TC, '3'], [c.V4, c.TC, '4']].map(([v, T, l]) => `<circle cx="${gx(v)}" cy="${gy(c.P(T, v))}" r="3.5" fill="#0F172A"/>${text(gx(v) + 6, gy(c.P(T, v)) - 6, l, { size: 11, weight: 800 })}`).join('')}
        ${text(gx((c.V2 + c.V4) / 2) + 8, gy(c.P(c.TH, (c.V2 + c.V4) / 2)) + 4, `W = ${(W / 1000).toFixed(2)} kJ`, { size: 11, weight: 800, color: '#0F766E' })}
        ${[0, 0.25, 0.5, 0.75, 1].map((f) => text(gx(vMax * f), Y0 + GH + 14, (vMax * f).toFixed(0), { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
        ${[0, 0.5, 1].map((f) => text(X0 - 6, gy(pMax * f) + 3, (pMax * f).toFixed(0), { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
        <circle cx="${gx(st.V)}" cy="${gy(st.P)}" r="7" fill="${stage.color}" stroke="#fff" stroke-width="2"/>
      `;
    } else {
      const S1 = R * Math.log(c.V2 / c.V1);
      const sMax = Math.max(S1 * 1.25, 8);
      const tMax = 1050;
      const gx = (S) => X0 + 20 + (S / sMax) * (GW - 30);
      const gy = (T) => Y0 + GH - (T / tMax) * GH;
      graph = `
        <rect x="${gx(0)}" y="${gy(c.TH)}" width="${gx(S1) - gx(0)}" height="${gy(c.TC) - gy(c.TH)}" fill="#0F766E" fill-opacity="0.12"/>
        <rect x="${gx(0)}" y="${gy(c.TC)}" width="${gx(S1) - gx(0)}" height="${gy(0) - gy(c.TC)}" fill="#2563EB" fill-opacity="0.07"/>
        ${polyline([[gx(0), gy(c.TH)], [gx(S1), gy(c.TH)]], STAGES[0].color, 2.6)}
        ${polyline([[gx(S1), gy(c.TH)], [gx(S1), gy(c.TC)]], STAGES[1].color, 2.6)}
        ${polyline([[gx(S1), gy(c.TC)], [gx(0), gy(c.TC)]], STAGES[2].color, 2.6)}
        ${polyline([[gx(0), gy(c.TC)], [gx(0), gy(c.TH)]], STAGES[3].color, 2.6)}
        ${axes(X0, Y0, GW, GH, '엔트로피 변화 ΔS (J/K)', '온도 T (K)')}
        ${text((gx(0) + gx(S1)) / 2, (gy(c.TH) + gy(c.TC)) / 2 + 4, `W = (T_H − T_C)ΔS`, { size: 11, weight: 800, anchor: 'middle', color: '#0F766E' })}
        ${gy(0) - gy(c.TC) > 36 ? text((gx(0) + gx(S1)) / 2, (gy(c.TC) + gy(0)) / 2 + 4, `버리는 열 |Q_C| = T_CΔS`, { size: 10.5, weight: 700, anchor: 'middle', color: '#2563EB' }) : ''}
        ${[0, 250, 500, 750, 1000].map((T) => text(X0 - 6, gy(T) + 3, T, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
        ${text(gx(S1), Y0 + GH + 14, `ΔS = ${S1.toFixed(2)}`, { size: 9.5, anchor: 'middle', opacity: 0.8 })}
        ${text(gx(0) - 4, Y0 + GH + 14, '0', { size: 9.5, anchor: 'middle', opacity: 0.7 })}
        <circle cx="${gx(st.S)}" cy="${gy(st.T)}" r="7" fill="${stage.color}" stroke="#fff" stroke-width="2"/>
      `;
    }
    const legend = STAGES.map((sg, k) => `<rect x="${X0 + k * 82}" y="${Y0 + GH + 34}" width="12" height="4" fill="${sg.color}"/>${text(X0 + k * 82 + 16, Y0 + GH + 39, sg.name, { size: 9.5, opacity: 0.85 })}`).join('');

    const svg = stageSvg(`${left}<line x1="262" y1="16" x2="262" y2="328" stroke="#E2E8F0"/>${graph}${legend}`, 340);
    return {
      cond: `T_H = ${c.TH} K · T_C = ${c.TC} K · V₂/V₁ = ${p.r.toFixed(1)} · γ = ${c.g.toFixed(2)}`,
      svg,
      metrics: [
        { label: '열효율 η = 1 − T_C/T_H', value: `${(eta * 100).toFixed(1)} %`, color: 'teal' },
        { label: '흡수열 Q_H', value: `${(QH / 1000).toFixed(2)} kJ`, color: 'rose' },
        { label: '버린 열 |Q_C|', value: `${(QC / 1000).toFixed(2)} kJ`, color: 'sky' },
        { label: '알짜 일 W', value: `${(W / 1000).toFixed(2)} kJ`, color: 'amber' },
      ],
    };
  },
};
