import { choice, slider, note, stageSvg, axes, polyline, text, sci } from '../../lab-kit/ui.js';

// 4A. 네른스트 식과 전지 기전력
const R = 8.314, F = 96485;
const CELLS = {
  daniell: {
    label: '다니엘 전지 Zn | Zn²⁺ ‖ Cu²⁺ | Cu', E0: 1.10, n: 2,
    an: { metal: 'Zn', ion: 'Zn²⁺', color: '#94A3B8', sol: '#F1F5F9' }, ca: { metal: 'Cu', ion: 'Cu²⁺', color: '#C2410C', sol: '#DBEAFE' },
    Q: (a, c) => a / c, Qtxt: '[Zn²⁺] / [Cu²⁺]', rxn: 'Zn + Cu²⁺ → Zn²⁺ + Cu',
  },
  zinc_silver: {
    label: 'Zn | Zn²⁺ ‖ Ag⁺ | Ag', E0: 1.56, n: 2,
    an: { metal: 'Zn', ion: 'Zn²⁺', color: '#94A3B8', sol: '#F1F5F9' }, ca: { metal: 'Ag', ion: 'Ag⁺', color: '#CBD5E1', sol: '#F8FAFC' },
    Q: (a, c) => a / (c * c), Qtxt: '[Zn²⁺] / [Ag⁺]²', rxn: 'Zn + 2Ag⁺ → Zn²⁺ + 2Ag',
  },
  conc: {
    label: '농도차 전지 Cu | Cu²⁺(묽음) ‖ Cu²⁺(진함) | Cu', E0: 0, n: 2,
    an: { metal: 'Cu', ion: 'Cu²⁺', color: '#C2410C', sol: '#EFF6FF' }, ca: { metal: 'Cu', ion: 'Cu²⁺', color: '#C2410C', sol: '#BFDBFE' },
    Q: (a, c) => a / c, Qtxt: '[Cu²⁺]묽음 / [Cu²⁺]진함', rxn: 'Cu²⁺(진함) → Cu²⁺(묽음)',
  },
};

export default {
  id: '4A',
  code: '4A',
  title: '네른스트 식과 전지 기전력',
  animated: true,
  defaults: { cell: 'daniell', la: -1, lc: 0, T: 298 },
  meta: {
    subtitle: '두 전극 용액의 농도와 온도를 바꾸며 반응 지수 Q에 따라 기전력이 줄어드는 모습, ΔrG와 평형 상수 확인',
    tags: ['네른스트 식', '반응 지수 Q', 'Δ_rG = −nFE', '평형 상수 K'],
    presets: [
      { label: '표준 상태 (1 M, 1 M)', values: { cell: 'daniell', la: 0, lc: 0, T: 298 } },
      { label: '거의 다 쓴 전지', values: { cell: 'daniell', la: 0, lc: -4 } },
      { label: '농도차 전지 0.001 / 1 M', values: { cell: 'conc', la: -3, lc: 0 } },
      { label: '뜨거운 전지 (350 K)', values: { cell: 'daniell', la: 0, lc: -3, T: 350 } },
    ],
    summary: [
      '전지 기전력은 E = E° − (RT/nF) ln Q입니다. 반응이 진행되어 생성물(산화된 이온)이 늘고 반응물이 줄면 Q가 커져 E가 줄어듭니다. 25 °C에서 Q가 10배 될 때마다 0.0592/n V씩 떨어집니다.',
      'Δ_rG = −nFE라 E > 0이면 반응이 저절로 일어나고 전자는 산화 전극(−)에서 환원 전극(+)으로 흐릅니다. Q = K가 되면 E = 0, Δ_rG = 0으로 전지가 다 닳은 평형 상태입니다.',
      '표준 기전력으로 평형 상수를 구할 수 있습니다: ln K = nFE°/RT. 다니엘 전지는 K ≈ 10³⁷로 사실상 끝까지 진행됩니다. E° = 0인 농도차 전지도 농도 차이만으로 전압이 생깁니다.',
    ],
    quizzes: [
      {
        q: '다니엘 전지에서 [Cu²⁺]를 줄이면 기전력은?',
        options: ['커진다', '작아진다', '그대로다'],
        answer: 1,
        exp: 'Q = [Zn²⁺]/[Cu²⁺]가 커져서 E = E° − (RT/nF) ln Q가 작아집니다.',
      },
      {
        q: '전지가 다 닳아 E = 0이 되었을 때 옳은 것은?',
        options: ['Q = K, Δ_rG = 0', 'Q = 1', 'Δ_rG가 최소(가장 음수)'],
        answer: 0,
        exp: 'E = 0이면 Δ_rG = 0이고 반응 지수가 평형 상수와 같아진 상태입니다.',
      },
      {
        q: '농도차 전지(E° = 0)에서 전압이 생기는 까닭은?',
        options: ['두 전극 금속이 달라서', '진한 쪽 이온이 환원되고 묽은 쪽에서 산화되어 농도가 같아지려는 경향 때문', '온도가 달라서'],
        answer: 1,
        exp: 'E = −(RT/nF) ln(c묽음/c진함) > 0입니다. 농도가 같아지는 방향이 자발적이라 전압이 생깁니다.',
      },
    ],
  },

  controls(p) {
    const c = CELLS[p.cell];
    return `
      ${choice('cell', '전지', Object.entries(CELLS).map(([k, v]) => ({ value: k, label: v.label })), p.cell, 1)}
      ${slider('la', `산화 전극 쪽 [${c.an.ion}]${p.cell === 'conc' ? ' (묽은 쪽)' : ''}`, { min: -4, max: 0.3, step: 0.05, value: p.la, fmt: (v) => `${sci(10 ** v, 2)} M` })}
      ${slider('lc', `환원 전극 쪽 [${c.ca.ion}]${p.cell === 'conc' ? ' (진한 쪽)' : ''}`, { min: -4, max: 0.3, step: 0.05, value: p.lc, fmt: (v) => `${sci(10 ** v, 2)} M` })}
      ${slider('T', '온도 T', { min: 273, max: 373, step: 1, value: p.T, unit: 'K' })}
      ${note(`반응: ${c.rxn}<br>Q = ${c.Qtxt}`, 'teal')}
    `;
  },

  render(p, t = 0) {
    const c = CELLS[p.cell];
    const a = 10 ** p.la, ca = 10 ** p.lc;
    const Q = c.Q(a, ca);
    const slope = (R * p.T) / (c.n * F);
    const E = c.E0 - slope * Math.log(Q);
    const dG = (-c.n * F * E) / 1000;
    const lnK = (c.n * F * c.E0) / (R * p.T);
    const log10K = lnK / Math.LN10;

    // ---- 왼쪽: 전지 그림 ----
    const Lb = { x: 30, y: 120, w: 120, h: 130 }, Rb = { x: 250, y: 120, w: 120, h: 130 };
    const beaker = (b, side, cc) => {
      const level = b.y + 30;
      const shade = Math.min(1, 0.25 + 0.75 * (Math.log10(cc) + 4) / 4.3);
      return `
        <path d="M${b.x} ${b.y} L${b.x} ${b.y + b.h} Q${b.x} ${b.y + b.h + 8} ${b.x + 8} ${b.y + b.h + 8} L${b.x + b.w - 8} ${b.y + b.h + 8} Q${b.x + b.w} ${b.y + b.h + 8} ${b.x + b.w} ${b.y + b.h} L${b.x + b.w} ${b.y}" fill="none" stroke="#334155" stroke-width="2"/>
        <rect x="${b.x + 2}" y="${level}" width="${b.w - 4}" height="${b.h + 6 - 30}" fill="${p.cell === 'conc' || side.ion === 'Cu²⁺' ? '#3B82F6' : '#94A3B8'}" fill-opacity="${(0.08 + 0.32 * shade).toFixed(2)}"/>
        <rect x="${b.x + b.w / 2 - 12}" y="${b.y - 40}" width="24" height="${b.h - 10}" fill="${side.color}" stroke="#334155" stroke-width="1.2"/>
        ${text(b.x + b.w / 2, b.y - 46, side.metric || side.metal, { size: 12, weight: 800, anchor: 'middle' })}
        ${text(b.x + b.w / 2, b.y + b.h - 6, `${side.ion} ${sci(cc, 2)} M`, { size: 10.5, weight: 700, anchor: 'middle', color: '#1E3A8A' })}`;
    };
    // 염다리
    const bridge = `<path d="M${Lb.x + Lb.w - 26} ${Lb.y + 60} L${Lb.x + Lb.w - 26} ${Lb.y + 6} L${Rb.x + 26} ${Rb.y + 6} L${Rb.x + 26} ${Rb.y + 60}" fill="none" stroke="#E2E8F0" stroke-width="16" stroke-linejoin="round"/>
      <path d="M${Lb.x + Lb.w - 26} ${Lb.y + 60} L${Lb.x + Lb.w - 26} ${Lb.y + 6} L${Rb.x + 26} ${Rb.y + 6} L${Rb.x + 26} ${Rb.y + 60}" fill="none" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="2 3" stroke-linejoin="round"/>
      ${text((Lb.x + Rb.x + Rb.w) / 2, Lb.y + 24, '염다리 (KNO₃)', { size: 9.5, anchor: 'middle', opacity: 0.7 })}`;
    // 도선 + 전압계
    const wy = 40;
    const lx = Lb.x + Lb.w / 2, rx = Rb.x + Rb.w / 2;
    const wire = `<path d="M${lx} ${Lb.y - 40} L${lx} ${wy} L${rx} ${wy} L${rx} ${Rb.y - 40}" fill="none" stroke="#334155" stroke-width="2"/>
      <rect x="${(lx + rx) / 2 - 46}" y="${wy - 18}" width="92" height="36" rx="8" fill="#0F172A"/>
      ${text((lx + rx) / 2, wy + 6, `${E >= 0 ? '' : '−'}${Math.abs(E).toFixed(3)} V`, { size: 15, weight: 800, anchor: 'middle', color: '#5EEAD4', mono: true })}`;
    // 전자 흐름
    let electrons = '';
    const pathLen = (wy - (Lb.y - 40)) * -1 + (rx - lx) + ((Rb.y - 40) - wy);
    const L1 = (Lb.y - 40) - wy, L2 = rx - lx;
    const total = L1 * 2 + L2;
    if (Math.abs(E) > 0.002) {
      const speed = Math.min(80, 20 + Math.abs(E) * 50);
      for (let i = 0; i < 8; i++) {
        let s = ((t * speed + (i * total) / 8) % total);
        if (E < 0) s = total - s;
        let x, y;
        if (s < L1) { x = lx; y = (Lb.y - 40) - s; } else if (s < L1 + L2) { x = lx + (s - L1); y = wy; } else { x = rx; y = wy + (s - L1 - L2); }
        if (Math.abs(x - (lx + rx) / 2) < 48 && Math.abs(y - wy) < 20) continue;
        electrons += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#F59E0B"/>`;
      }
    }
    void pathLen;
    const anodeLeft = E >= 0;
    const left = `
      ${wire}${electrons}${bridge}
      ${beaker(Lb, c.an, a)}${beaker(Rb, c.ca, ca)}
      ${text(Lb.x + Lb.w / 2, Lb.y + Lb.h + 30, anodeLeft ? '산화 전극 (−)' : '환원 전극 (+)', { size: 11, weight: 800, anchor: 'middle', color: anodeLeft ? '#DC2626' : '#2563EB' })}
      ${text(Rb.x + Rb.w / 2, Rb.y + Rb.h + 30, anodeLeft ? '환원 전극 (+)' : '산화 전극 (−)', { size: 11, weight: 800, anchor: 'middle', color: anodeLeft ? '#2563EB' : '#DC2626' })}
      ${Math.abs(E) > 0.002 ? text((lx + rx) / 2, wy - 26, anodeLeft ? 'e⁻ 흐름 →' : '← e⁻ 흐름 (반대 방향)', { size: 10.5, weight: 700, anchor: 'middle', color: '#B45309' }) : text((lx + rx) / 2, wy - 26, '평형: 전류 없음', { size: 10.5, weight: 700, anchor: 'middle', color: '#64748B' })}
    `;

    // ---- 오른쪽: E vs log Q ----
    const X0 = 430, Y0 = 34, W = 190, H = 230;
    const lqMin = -6, lqMax = 6;
    const eMin = c.E0 - 0.3, eMax = c.E0 + 0.3;
    const gx = (lq) => X0 + ((lq - lqMin) / (lqMax - lqMin)) * W;
    const gy = (e) => Y0 + H - ((e - eMin) / (eMax - eMin)) * H;
    const line = [[gx(lqMin), gy(c.E0 - slope * Math.LN10 * lqMin)], [gx(lqMax), gy(c.E0 - slope * Math.LN10 * lqMax)]];
    const lq = Math.log10(Q);
    const clampY = (y) => Math.max(Y0, Math.min(Y0 + H, y));
    const graph = `
      <defs><clipPath id="nern4a"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      ${text(X0 - 10, 14, 'E_cell – log Q 그래프', { size: 11, weight: 800 })}
      <g clip-path="url(#nern4a)">
        ${c.E0 - 0.3 < 0 ? `<line x1="${X0}" y1="${gy(0)}" x2="${X0 + W}" y2="${gy(0)}" stroke="#DC2626" stroke-dasharray="3 3"/>` : ''}
        <line x1="${gx(0)}" y1="${Y0}" x2="${gx(0)}" y2="${Y0 + H}" stroke="#CBD5E1" stroke-dasharray="3 3"/>
        ${polyline(line, '#0F766E', 2.6)}
      </g>
      ${axes(X0, Y0, W, H, 'log Q', 'E (V)')}
      ${[-6, -3, 0, 3, 6].map((v) => text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[eMin, c.E0, eMax].map((e) => text(X0 - 5, gy(e) + 3, e.toFixed(2), { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${gx(Math.max(lqMin, Math.min(lqMax, lq)))}" cy="${clampY(gy(E))}" r="6.5" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${text(X0 + 4, Y0 + H + 44, `기울기 = −2.303RT/nF`, { size: 10, weight: 700, color: '#0F766E' })}
      ${text(X0 + 4, Y0 + H + 60, `= ${(-slope * Math.LN10 * 1000).toFixed(1)} mV / 10배`, { size: 10, mono: true, color: '#0F766E' })}
    `;

    const svg = stageSvg(`${left}<line x1="398" y1="14" x2="398" y2="328" stroke="#E2E8F0"/>${graph}`, 340);
    return {
      cond: `${c.label} · T = ${p.T} K · Q = ${sci(Q, 3)}`,
      svg,
      metrics: [
        { label: '기전력 E_cell', value: `${E.toFixed(3)} V`, color: 'teal' },
        { label: 'Δ_rG = −nFE', value: `${dG.toFixed(1)} kJ/mol`, color: dG < 0 ? 'sky' : 'rose' },
        { label: '반응 지수 Q', value: sci(Q, 3), color: 'amber' },
        { label: '평형 상수 K', value: c.E0 === 0 ? '1' : `10^${log10K.toFixed(1)}`, color: 'indigo' },
      ],
    };
  },
};
