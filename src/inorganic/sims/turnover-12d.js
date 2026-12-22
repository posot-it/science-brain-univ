import { choice, slider, note, stageSvg, axes, polyline, text, arrow } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 12D. 촉매 효율: TOF · TON과 스즈키 교차 결합 순환
// TOF = (k_B T / h)·exp(−ΔG‡_RDS / RT)   (속도 결정 단계가 정함)
// 촉매 비활성화 k_d: 활성 촉매 [cat] = [cat]₀·e^(−k_d t)
// 촉매 하나당 생성물 n(t) = TOF·(1 − e^(−k_d t)) / k_d,  TON_max = TOF / k_d
// 전환율 = min(1, (촉매 mol%/100)·n(t))
const KB = 1.380649e-23, HP = 6.62607e-34, R = 8.314;
const STEPS = [
  { k: 'oa', label: '산화적 첨가', sub: 'Pd(0) + Ar–X → Ar–Pd(II)–X' },
  { k: 'tm', label: '금속 교환', sub: 'Ar–Pd–X + Ar′–B(OH)₂ → Ar–Pd–Ar′' },
  { k: 're', label: '환원적 제거', sub: 'Ar–Pd–Ar′ → Ar–Ar′ + Pd(0)' },
];

export default {
  id: '12D',
  code: '12D',
  title: '촉매 효율 TON · TOF와 교차 결합 순환',
  defaults: { rds: 'oa', dG: 92, T: 80, logL: 0, logKd: -4 },
  meta: {
    subtitle: '스즈키 교차 결합 순환에서 속도 결정 단계의 장벽, 온도, 촉매 양, 촉매가 죽는 속도를 바꾸며 전환율 곡선과 TON·TOF가 어떻게 정해지는지 확인',
    tags: ['TON · TOF', '속도 결정 단계', '촉매 비활성화', '스즈키 반응'],
    presets: [
      { label: '보통 조건 (1 mol%, 80 °C)', values: { rds: 'oa', dG: 92, T: 80, logL: 0, logKd: -4 } },
      { label: 'ppm 촉매 (0.01 mol%)', values: { logL: -2 } },
      { label: '촉매가 빨리 죽음', values: { logKd: -2 } },
      { label: '실온 (25 °C)', values: { T: 25 } },
    ],
    summary: [
      '촉매 효율은 두 숫자로 봅니다. TON(turnover number)은 촉매 한 분자가 죽기 전까지 바꾼 기질 분자 수, TOF(turnover frequency)는 단위 시간당 순환 횟수예요. 이상적인 촉매는 TON이 무한대입니다.',
      'TOF는 순환에서 가장 느린 단계(속도 결정 단계, RDS)의 장벽이 정합니다. 스즈키 반응은 보통 산화적 첨가(Ar–Cl이면 특히)나 금속 교환이 느리고, 장벽이 5.7 kJ/mol 낮아질 때마다(25 °C 기준) TOF가 약 10배 커져요.',
      'TON은 TOF와 촉매가 죽는 속도의 비(TOF/k_d)로 정해집니다. 촉매 양을 줄여도 TON_max × 촉매 비율이 1보다 크면 반응은 끝까지 가지만, 작으면 중간에 멈춥니다. 그래서 산업 공정은 TON이 큰(안정한) 촉매를 찾아요.',
    ],
    quizzes: [
      {
        q: 'TOF를 주로 결정하는 것은?',
        options: ['가장 빠른 단계', '속도 결정 단계(가장 느린 단계)의 장벽', '촉매의 분자량'],
        answer: 1,
        exp: '순환 속도는 가장 느린 단계를 넘지 못합니다. 그 장벽이 TOF를 정해요.',
      },
      {
        q: '촉매 0.01 mol%로 반응을 끝까지 보내려면 TON이 적어도 얼마여야 하나?',
        options: ['100', '1,000', '10,000'],
        answer: 2,
        exp: '촉매 1분자가 기질 10,000분자를 바꿔야 합니다 (1 / 0.0001).',
      },
      {
        q: '스즈키 반응 순환의 마지막 단계로 C–C 결합을 만들며 Pd(0)을 되돌리는 것은?',
        options: ['산화적 첨가', '금속 교환', '환원적 제거'],
        answer: 2,
        exp: 'Ar–Pd(II)–Ar′에서 두 아릴이 결합하며 떨어지고 Pd(0)이 다시 순환에 들어갑니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('rds', '속도 결정 단계 (RDS)', STEPS.map((s) => ({ value: s.k, label: s.label })), p.rds, 3)}
      ${slider('dG', 'RDS 장벽 ΔG‡', { min: 70, max: 115, step: 1, value: p.dG, unit: 'kJ/mol' })}
      ${slider('T', '온도', { min: 20, max: 140, step: 5, value: p.T, unit: '°C' })}
      ${slider('logL', '촉매 양', { min: -3, max: 1, step: 0.25, value: p.logL, fmt: (v) => `${(10 ** v).toPrecision(2)} mol%` })}
      ${slider('logKd', '촉매 비활성화 속도 k_d', { min: -6, max: -1, step: 0.25, value: p.logKd, fmt: (v) => `10^${v} s⁻¹` })}
      ${note('전환율 곡선이 100 %에 닿기 전에 평평해지면 촉매가 먼저 죽은 거예요.', 'teal')}
    `;
  },

  render(p) {
    const T = p.T + 273.15;
    const tof = ((KB * T) / HP) * Math.exp((-p.dG * 1000) / (R * T));
    const kd = 10 ** p.logKd;
    const load = 10 ** p.logL / 100;
    const tonMax = tof / kd;
    const conv = (t) => Math.min(1, load * (tof * (1 - Math.exp(-kd * t))) / kd);
    const final = Math.min(1, load * tonMax);
    let t90 = null;
    for (let l = 0; l <= 7; l += 0.02) { if (conv(10 ** l) >= 0.9) { t90 = 10 ** l; break; } }

    // 왼쪽: 전환율 – log 시간
    const X0 = 50, Y0 = 34, W = 290, H = 200;
    const gx = (l) => X0 + (l / 7) * W; // 1 s ~ 10⁷ s
    const gy = (c) => Y0 + H - c * H;
    const pts = [];
    for (let l = 0; l <= 7; l += 0.05) pts.push([gx(l), gy(conv(10 ** l))]);
    const ticks = [[0, '1초'], [Math.log10(60), '1분'], [Math.log10(3600), '1시간'], [Math.log10(86400), '1일'], [Math.log10(86400 * 30), '1달']];
    const left = `
      ${text(X0 - 30, 16, '전환율 – 시간 (로그)', { size: 11, weight: 800 })}
      ${ticks.map(([l, s]) => `<line x1="${gx(l)}" y1="${Y0}" x2="${gx(l)}" y2="${Y0 + H}" stroke="#E2E8F0"/>${text(gx(l), Y0 + H + 14, s, { size: 9.5, anchor: 'middle', opacity: 0.7 })}`).join('')}
      <line x1="${X0}" y1="${gy(final)}" x2="${X0 + W}" y2="${gy(final)}" stroke="#F59E0B" stroke-dasharray="4 3"/>
      ${text(X0 + W - 2, gy(final) - 5, `최종 ${(final * 100).toFixed(0)} %`, { size: 9.5, anchor: 'end', color: '#B45309', weight: 800 })}
      ${polyline(pts, '#0F766E', 2.8)}
      ${axes(X0, Y0, W, H, '', '전환율')}
      ${[0, 0.5, 1].map((c) => text(X0 - 5, gy(c) + 3, `${c * 100}%`, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      ${pin(X0 + W - 30, gy(final), 1, { dy: final > 0.85 ? 20 : -20 })}
    `;

    // 오른쪽: 스즈키 순환 (RDS 강조)
    const cx = 490, cy = 140, r = 78;
    const ang = [-90, 30, 150];
    const node = (i) => [cx + r * Math.cos((ang[i] * Math.PI) / 180), cy + r * Math.sin((ang[i] * Math.PI) / 180)];
    const species = ['Pd(0)L₂', 'Ar–Pd–X', 'Ar–Pd–Ar′'];
    const right = `
      ${text(390, 16, '스즈키 교차 결합 순환', { size: 11, weight: 800 })}
      ${STEPS.map((s, i) => {
        const [x1, y1] = node(i), [x2, y2] = node((i + 1) % 3);
        const hot = s.k === p.rds;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const ox = (mx - cx) * 0.42, oy = (my - cy) * 0.42;
        return `${arrow(x1 + (x2 - x1) * 0.22, y1 + (y2 - y1) * 0.22, x1 + (x2 - x1) * 0.78, y1 + (y2 - y1) * 0.78, hot ? '#DB2777' : '#94A3B8', hot ? 3.5 : 1.8)}
          ${text(mx + ox, my + oy, s.label, { size: 10.5, weight: 800, anchor: 'middle', color: hot ? '#BE185D' : '#475569' })}
          ${hot ? text(mx + ox, my + oy + 13, 'RDS', { size: 9.5, weight: 800, anchor: 'middle', color: '#BE185D' }) : ''}`;
      }).join('')}
      ${species.map((sp, i) => { const [x, y] = node(i); return `<rect x="${x - 40}" y="${y - 12}" width="80" height="24" rx="12" fill="#fff" stroke="#334155"/>${text(x, y + 4, sp, { size: 10, weight: 800, anchor: 'middle' })}`; }).join('')}
      ${text(cx, cy + 4, `TOF ${tof >= 1 ? tof.toFixed(1) : tof.toExponential(1)} s⁻¹`, { size: 10.5, weight: 800, anchor: 'middle', color: '#0F766E' })}
      ${text(390, 268, STEPS.find((s) => s.k === p.rds).sub, { size: 9.5, mono: true, opacity: 0.8 })}
      ${pin(cx, cy - 8, 2, { dx: 0, dy: -22 })}
    `;

    const fmtN = (v) => (v >= 1e6 ? v.toExponential(1) : v >= 10 ? v.toFixed(0) : v.toPrecision(2));
    return {
      cond: `RDS ${STEPS.find((s) => s.k === p.rds).label} · ΔG‡ = ${p.dG} kJ/mol · ${p.T} °C · 촉매 ${(10 ** p.logL).toPrecision(2)} mol%`,
      svg: stageSvg(`${left}${right}`, 290),
      metrics: [
        { label: 'TOF', value: `${tof >= 0.01 ? fmtN(tof) : tof.toExponential(1)} s⁻¹`, color: 'teal' },
        { label: 'TON_max = TOF/k_d', value: fmtN(tonMax), color: 'indigo' },
        { label: '최종 전환율', value: `${(final * 100).toFixed(0)} %`, color: final > 0.99 ? 'teal' : 'rose' },
        { label: '90 % 도달', value: t90 === null ? '도달 못 함' : t90 < 60 ? `${t90.toFixed(0)} 초` : t90 < 3600 ? `${(t90 / 60).toFixed(0)} 분` : t90 < 172800 ? `${(t90 / 3600).toFixed(1)} 시간` : `${(t90 / 86400).toFixed(0)} 일`, color: 'amber', small: true },
      ],
    };
  },
};
