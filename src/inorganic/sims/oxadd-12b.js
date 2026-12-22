import { choice, slider, note, stageSvg, axes, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 12B. Pd(0)에 대한 Ar–X 산화적 첨가 반응성
// 단순 모형: ΔG‡ = 60 + 0.35·(BDE − 280) − 2·(2069 − TEP) − (부피 큰 리간드면 8)  [kJ/mol]
//   BDE: Ph–X 결합 해리 에너지 · TEP: 톨먼 전자 변수(11A) · 원뿔각 > 165°면 PdL(12전자) 활성종이 쉽게 생김
// k = (k_B T / h)·exp(−ΔG‡/RT),  t½ = ln2 / k
const KB = 1.380649e-23, HP = 6.62607e-34, R = 8.314;
const ARX = {
  i: { label: 'Ar–I', bde: 280 },
  otf: { label: 'Ar–OTf', bde: 320 },
  br: { label: 'Ar–Br', bde: 336 },
  cl: { label: 'Ar–Cl', bde: 400 },
  f: { label: 'Ar–F', bde: 526 },
};
const LIG = {
  pph3: { label: 'PPh₃', tep: 2068.9, cone: 145 },
  pme3: { label: 'PMe₃', tep: 2064.1, cone: 118 },
  potol: { label: 'P(o-tol)₃', tep: 2066.6, cone: 194 },
  pcy3: { label: 'PCy₃', tep: 2056.4, cone: 170 },
  ptbu3: { label: 'P(t-Bu)₃', tep: 2056.1, cone: 182 },
};
const barrier = (bde, L) => 60 + 0.35 * (bde - 280) - 2 * (2069 - L.tep) - (L.cone > 165 ? 8 : 0);
const rate = (dG, T) => ((KB * T) / HP) * Math.exp((-dG * 1000) / (R * T));
function fmtTime(s) {
  if (s < 1e-3) return '< 1 ms';
  if (s < 60) return `${s < 10 ? s.toPrecision(2) : s.toFixed(0)} 초`;
  if (s < 3600) return `${(s / 60).toFixed(0)} 분`;
  if (s < 86400 * 2) return `${(s / 3600).toFixed(1)} 시간`;
  if (s < 86400 * 365) return `${(s / 86400).toFixed(0)} 일`;
  return '수년 이상';
}

export default {
  id: '12B',
  code: '12B',
  title: 'Ar–X 산화적 첨가와 리간드 설계',
  defaults: { X: 'cl', L: 'pph3', T: 25 },
  meta: {
    subtitle: '할로젠화 아릴의 C–X 결합 세기와 인 리간드의 전자·부피 성질을 바꾸며, Pd(0)에 대한 산화적 첨가 속도가 어떻게 달라지는지와 Ar–Cl을 쓰려면 어떤 리간드가 필요한지 확인',
    tags: ['산화적 첨가', 'I > OTf > Br ≫ Cl', '전자 풍부 리간드', '원뿔각'],
    presets: [
      { label: 'PPh₃ + Ar–Cl (실온)', values: { X: 'cl', L: 'pph3', T: 25 } },
      { label: 'P(t-Bu)₃ + Ar–Cl (실온)', values: { X: 'cl', L: 'ptbu3', T: 25 } },
      { label: 'PPh₃ + Ar–I', values: { X: 'i', L: 'pph3', T: 25 } },
      { label: 'PPh₃ + Ar–Cl 가열 120 °C', values: { X: 'cl', L: 'pph3', T: 120 } },
    ],
    summary: [
      '교차 결합의 첫 단계는 Pd(0)이 Ar–X 결합 사이로 끼어드는 산화적 첨가입니다(Pd(0) → Pd(II), 3중심 협동 전이 상태). C–X 결합이 약할수록 쉬워서 반응성은 Ar–I > Ar–OTf > Ar–Br ≫ Ar–Cl ≫ Ar–F 순이에요.',
      '금속은 전자를 내주며 산화되므로, 전자를 많이 주는 리간드(작은 TEP: P(t-Bu)₃, PCy₃)가 금속을 전자 풍부하게 만들어 산화적 첨가를 빠르게 합니다.',
      '부피가 큰 리간드(원뿔각이 큰 P(t-Bu)₃)는 PdL₂에서 리간드 하나가 쉽게 떨어져 매우 반응성이 큰 12전자 PdL을 만듭니다. 그래서 싸고 흔하지만 느린 Ar–Cl도 실온에서 쓸 수 있게 되었어요.',
    ],
    quizzes: [
      {
        q: 'Pd(0)에 대한 산화적 첨가가 가장 빠른 것은?',
        options: ['Ar–Cl', 'Ar–Br', 'Ar–I'],
        answer: 2,
        exp: 'C–I 결합이 가장 약해(약 280 kJ/mol) 가장 쉽게 끊어집니다.',
      },
      {
        q: 'P(t-Bu)₃가 Ar–Cl 산화적 첨가를 빠르게 하는 이유 두 가지는?',
        options: ['π-받개라서 + 작아서', '강한 σ-주개라 금속이 전자 풍부 + 부피가 커서 활성종 PdL 생성', '전기음성도가 커서 + 킬레이트라서'],
        answer: 1,
        exp: '전자 풍부한 금속이 C–Cl σ*에 전자를 잘 밀어 넣고, 큰 원뿔각이 리간드 해리를 도와 12전자 PdL을 만듭니다.',
      },
      {
        q: 'Pd(0)L₂ + Ar–Br → Pd(II)(Ar)(Br)L₂에서 바뀌는 값이 아닌 것은?',
        options: ['산화수 (0 → +2)', '전자 수 (14 → 16)', 'Pd 원자의 개수'],
        answer: 2,
        exp: '산화적 첨가는 산화수 +2, 배위수 +2, 전자 수 +2입니다 (12A 참고).',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('X', '할로젠화 아릴 Ar–X', Object.entries(ARX).map(([k, v]) => ({ value: k, label: `${v.label} (${v.bde})` })), p.X, 3)}
      ${choice('L', '인 리간드 (Pd(0)L₂)', Object.entries(LIG).map(([k, v]) => ({ value: k, label: `${v.label} · ${v.cone}°` })), p.L, 2)}
      ${slider('T', '반응 온도', { min: 0, max: 150, step: 5, value: p.T, unit: '°C' })}
      ${note('괄호 숫자는 Ph–X 결합 해리 에너지(kJ/mol), 각도는 톨먼 원뿔각이에요. 이 실험의 장벽은 경향을 보여 주는 단순 모형입니다.', 'teal')}
    `;
  },

  render(p) {
    const L = LIG[p.L], T = p.T + 273.15;
    const rows = Object.entries(ARX).map(([k, v]) => {
      const dG = barrier(v.bde, L);
      return { k, label: v.label, dG, t: Math.log(2) / rate(dG, T) };
    });
    const cur = rows.find((r) => r.k === p.X);

    // 왼쪽: 반감기 막대 (로그)
    const X0 = 80, Y0 = 34, W = 260, H = 200;
    const lmin = -3, lmax = 9; // log10 초
    const gx = (t) => X0 + ((Math.min(lmax, Math.max(lmin, Math.log10(t))) - lmin) / (lmax - lmin)) * W;
    const bh = 26;
    const marks = [[0, '1초'], [Math.log10(3600), '1시간'], [Math.log10(86400), '1일'], [Math.log10(86400 * 365), '1년']];
    const bars = rows.map((r, i) => {
      const y = Y0 + 12 + i * (bh + 12);
      return `<rect x="${X0}" y="${y}" width="${gx(r.t) - X0}" height="${bh}" rx="6" fill="${r.k === p.X ? '#DB2777' : '#0F766E'}" fill-opacity="${r.k === p.X ? 0.9 : 0.45}"/>
        ${text(X0 - 8, y + bh / 2 + 4, r.label, { size: 11, weight: 800, anchor: 'end' })}
        ${text(Math.min(gx(r.t) + 6, X0 + W - 4), y + bh / 2 + 4, fmtTime(r.t), { size: 10, weight: 700, anchor: gx(r.t) + 60 > X0 + W ? 'end' : 'start', color: gx(r.t) + 60 > X0 + W ? '#fff' : '#334155' })}`;
    }).join('');
    const left = `
      ${text(X0 - 60, 16, `반감기 t½ (Pd(0)${L.label.replace('₃', '₃')}, ${p.T} °C)`, { size: 11, weight: 800 })}
      ${marks.map(([l, s]) => { const x = X0 + ((l - lmin) / (lmax - lmin)) * W; return `<line x1="${x}" y1="${Y0}" x2="${x}" y2="${Y0 + H}" stroke="#CBD5E1" stroke-dasharray="3 3"/>${text(x, Y0 + H + 14, s, { size: 9.5, anchor: 'middle', opacity: 0.7 })}`; }).join('')}
      ${bars}
      ${axes(X0, Y0, W, H, '느림 →', '')}
      ${pin(gx(cur.t), Y0 + 12 + rows.indexOf(cur) * (bh + 12) + bh / 2, 1, { dx: 0, dy: -20 })}
    `;

    // 오른쪽: 3중심 협동 전이 상태
    const cx = 500, cy = 150;
    const right = `
      ${text(400, 16, '3중심 협동 전이 상태', { size: 11, weight: 800 })}
      <line x1="${cx}" y1="${cy}" x2="${cx + 70}" y2="${cy - 50}" stroke="#334155" stroke-width="2.5" stroke-dasharray="5 4"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + 70}" y2="${cy + 50}" stroke="#334155" stroke-width="2.5" stroke-dasharray="5 4"/>
      <line x1="${cx + 70}" y1="${cy - 50}" x2="${cx + 70}" y2="${cy + 50}" stroke="#334155" stroke-width="2.5" stroke-dasharray="${p.X === 'i' ? '6 6' : '2 3'}"/>
      <line x1="${cx}" y1="${cy}" x2="${cx - 60}" y2="${cy - 40}" stroke="#334155" stroke-width="3"/>
      ${L.cone > 165 ? '' : `<line x1="${cx}" y1="${cy}" x2="${cx - 60}" y2="${cy + 40}" stroke="#334155" stroke-width="3"/>`}
      <circle cx="${cx}" cy="${cy}" r="18" fill="#475569"/>${text(cx, cy + 4, 'Pd', { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}
      <circle cx="${cx - 60}" cy="${cy - 40}" r="14" fill="#F59E0B"/>${text(cx - 60, cy - 36, 'L', { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}
      ${L.cone > 165 ? '' : `<circle cx="${cx - 60}" cy="${cy + 40}" r="14" fill="#F59E0B"/>${text(cx - 60, cy + 44, 'L', { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}`}
      <circle cx="${cx + 70}" cy="${cy - 50}" r="16" fill="#0F766E"/>${text(cx + 70, cy - 46, 'Ar', { size: 10.5, weight: 800, anchor: 'middle', color: '#fff' })}
      <circle cx="${cx + 70}" cy="${cy + 50}" r="16" fill="#DB2777"/>${text(cx + 70, cy + 54, ARX[p.X].label.split('–')[1], { size: 10, weight: 800, anchor: 'middle', color: '#fff' })}
      ${text(400, 232, L.cone > 165 ? `원뿔각 ${L.cone}° → 12전자 PdL 활성종` : `원뿔각 ${L.cone}° → 14전자 PdL₂`, { size: 10.5, weight: 700, color: '#B45309' })}
      ${text(400, 252, `TEP ${L.tep} cm⁻¹ → ${L.tep < 2060 ? '전자 풍부 (빠름)' : '보통'}`, { size: 10.5, weight: 700, color: '#0F766E' })}
      ${text(400, 272, `ΔG‡ ≈ ${cur.dG.toFixed(0)} kJ/mol`, { size: 12, weight: 800, mono: true })}
    `;

    const k = rate(cur.dG, T);
    return {
      cond: `${ARX[p.X].label} + Pd(0)/${L.label} · ${p.T} °C`,
      svg: stageSvg(`${left}${right}`, 290),
      metrics: [
        { label: 'ΔG‡ (모형)', value: `${cur.dG.toFixed(0)} kJ/mol`, color: 'amber' },
        { label: 'k', value: `${k > 1e3 || k < 1e-2 ? k.toExponential(1) : k.toFixed(2)} s⁻¹`, color: 'indigo', small: true },
        { label: '반감기 t½', value: fmtTime(cur.t), color: 'rose' },
        { label: '판정', value: cur.t < 3600 ? '잘 진행' : cur.t < 86400 ? '느림 (가열 고려)' : '사실상 안 됨', color: 'sky', small: true },
      ],
    };
  },
};
