import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 10C. 반응 속도 동위원소 효과 (KIE)
// 1차 KIE: 전이 상태에서 C–H 신축 영점 에너지가 사라진다고 보면 kH/kD = exp(ΔZPE / kT)
// ΔZPE = ½h c (ν̃_CH − ν̃_CD), ν̃_CD ≈ ν̃_CH / √2 (환산 질량 근사 1.36배)
const HC = 1.98645e-23; // h·c (J·cm)
const KB = 1.380649e-23;
const MECH = {
  e2: { label: 'E2 제거 (C–H 끊김이 속도 결정)', broken: 1, note: '염기가 β-H를 떼는 순간 C–Br도 끊어지는 한 단계라 C–H 결합 끊김이 속도 결정 단계에 들어 있어요.' },
  e1: { label: 'E1 제거 (탄소 양이온 생성이 느림)', broken: 0, note: '느린 단계는 C–Br이 끊어지는 이온화이고, C–H는 그 뒤 빠른 단계에서 끊어져요. 그래서 kH/kD ≈ 1 (2차 효과 정도)이에요.' },
  ox: { label: 'C–H 산화 (크로뮴산, 수소 떼기)', broken: 1, note: '알코올의 α-C–H가 속도 결정 단계에서 끊어져 큰 1차 효과가 나타나요.' },
};

export default {
  id: '10C',
  code: '10C',
  title: '반응 속도 동위원소 효과 (KIE)',
  defaults: { mech: 'e2', nu: 2900, T: 298, frac: 1 },
  meta: {
    subtitle: 'C–H를 C–D로 바꾸면 반응이 얼마나 느려지는지 영점 에너지로 계산하고, kH/kD로 속도 결정 단계를 알아내는 방법 확인',
    tags: ['영점 에너지', 'kH/kD', '1차 동위원소 효과', '메커니즘 판별'],
    presets: [
      { label: 'E2 (kH/kD ≈ 7)', values: { mech: 'e2', nu: 2900, T: 298, frac: 1 } },
      { label: 'E1 (kH/kD ≈ 1)', values: { mech: 'e1', T: 298 } },
      { label: '뜨겁게 (450 K)', values: { mech: 'e2', T: 450 } },
      { label: '대칭이 아닌 전이 상태 (50 %)', values: { mech: 'e2', frac: 0.5 } },
    ],
    summary: [
      'C–D 결합은 D가 두 배 무거워 진동수가 약 1/√2배이고, 그래서 영점 진동 에너지(½hν)가 더 낮습니다. 결합 세기(퍼텐셜)는 같지만 C–D가 우물 바닥에 더 가까이 앉아 있는 셈입니다.',
      '속도 결정 단계에서 그 결합이 끊어지면 전이 상태에서는 신축 진동이 사라지므로, C–D가 넘어야 할 장벽이 영점 에너지 차이만큼 더 높습니다. 25 °C에서 kH/kD는 최대 약 7입니다 (1차 동위원소 효과).',
      'kH/kD가 2~8이면 C–H 끊김이 속도 결정 단계에 있고, 약 1이면 없습니다. E2는 큰 효과, E1은 거의 없는 효과를 보여 메커니즘을 구별하는 증거가 됩니다. 온도가 오르면 효과가 작아집니다.',
    ],
    quizzes: [
      {
        q: 'C–D의 영점 에너지가 C–H보다 낮은 이유는?',
        options: ['C–D 결합이 더 강해서', 'D가 무거워 진동수가 낮아서', 'D의 전자가 더 많아서'],
        answer: 1,
        exp: '퍼텐셜(결합 세기)은 같고 환산 질량만 커집니다. ν ∝ 1/√μ라 진동수와 영점 에너지가 낮아집니다.',
      },
      {
        q: '어떤 제거 반응에서 kH/kD = 6.7이 나왔다. 결론은?',
        options: ['C–H 결합 끊김이 속도 결정 단계에 있다 (E2 가능성)', 'E1 메커니즘이다', '동위원소는 속도와 무관하다'],
        answer: 0,
        exp: '큰 1차 동위원소 효과는 속도 결정 단계에서 C–H가 끊어진다는 뜻입니다.',
      },
      {
        q: '온도를 높이면 kH/kD는?',
        options: ['커진다', '1에 가까워진다', '변하지 않는다'],
        answer: 1,
        exp: 'kH/kD = exp(ΔZPE/kT)에서 kT가 커지면 지수가 작아져 1에 가까워집니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('mech', '반응', Object.entries(MECH).map(([k, v]) => ({ value: k, label: v.label })), p.mech, 1)}
      ${slider('nu', 'C–H 신축 진동 파수', { min: 2700, max: 3300, step: 10, value: p.nu, unit: 'cm⁻¹' })}
      ${slider('T', '온도', { min: 200, max: 500, step: 5, value: p.T, unit: 'K' })}
      ${slider('frac', '전이 상태에서 사라지는 영점 에너지 비율', { min: 0, max: 1, step: 0.05, value: p.frac, fmt: (v) => `${(v * 100).toFixed(0)} %` })}
      ${note(MECH[p.mech].note, 'teal')}
    `;
  },

  render(p) {
    const m = MECH[p.mech];
    const nuD = p.nu / 1.36;
    const zH = 0.5 * HC * p.nu, zD = 0.5 * HC * nuD;
    const dZ = (zH - zD) * p.frac * (m.broken ? 1 : 0.06);
    const kie = Math.exp(dZ / (KB * p.T));
    const dZkJ = (zH - zD) * 6.02214e23 / 1000;

    // 왼쪽: 모스 퍼텐셜과 영점 준위
    const X0 = 40, Y0 = 44, W = 280, H = 236;
    const De = 1;
    const morse = (r) => De * (1 - Math.exp(-2.2 * (r - 1))) ** 2;
    const gx = (r) => X0 + ((r - 0.55) / 2.2) * W;
    const gy = (e) => Y0 + H - (e / 1.15) * H;
    const pts = [];
    for (let i = 0; i <= 200; i++) { const r = 0.62 + (2.13 * i) / 200; pts.push([gx(r), gy(Math.min(1.15, morse(r)))]); }
    const eH = 0.24, eD = 0.24 / 1.36; // 보기 쉽게 키운 영점 준위
    const span = (e) => { const d = Math.sqrt(e / De); const a = -Math.log(1 - d) / 2.2, b = -Math.log(1 + d) / 2.2; return [1 + b, 1 + a]; };
    const [hL, hR] = span(eH), [dL, dR] = span(eD);
    const left = `
      ${text(X0 - 10, 18, 'C–H와 C–D: 같은 퍼텐셜, 다른 영점 에너지', { size: 11, weight: 800 })}
      ${polyline(pts, '#334155', 2.2)}
      <line x1="${gx(hL)}" y1="${gy(eH)}" x2="${gx(hR)}" y2="${gy(eH)}" stroke="#0EA5E9" stroke-width="3"/>
      <line x1="${gx(dL)}" y1="${gy(eD)}" x2="${gx(dR)}" y2="${gy(eD)}" stroke="#DC2626" stroke-width="3"/>
      ${text(gx(hR) + 6, gy(eH) + 4, 'C–H 영점', { size: 10, weight: 700, color: '#0EA5E9' })}
      ${text(gx(dR) + 6, gy(eD) + 10, 'C–D 영점', { size: 10, weight: 700, color: '#DC2626' })}
      <line x1="${gx(2.6)}" y1="${gy(De)}" x2="${gx(0.9)}" y2="${gy(De)}" stroke="#94A3B8" stroke-dasharray="4 3"/>
      ${text(gx(2.55), gy(De) - 6, '결합 해리 (같음)', { size: 9.5, anchor: 'end', opacity: 0.75 })}
      <line x1="${gx(1)}" y1="${gy(eD)}" x2="${gx(1)}" y2="${gy(eH)}" stroke="#7C3AED" stroke-width="2"/>
      ${text(gx(1.55), gy(0.55), `ΔZPE = ${dZkJ.toFixed(1)} kJ/mol`, { size: 10, weight: 700, color: '#7C3AED' })}
      ${axes(X0, Y0, W, H, '결합 길이 r', '에너지')}
    `;

    // 오른쪽: 반응 좌표 (장벽)
    const PX = 360, PY = 40, PW = 260, PH = 200;
    const baseY = PY + PH - 40;
    const curve = (lift) => { const o = []; for (let i = 0; i <= 100; i++) { const x = i / 100; const yv = 130 * Math.exp(-((x - 0.5) ** 2) / 0.03) - lift * (1 - Math.exp(-((x - 0.5) ** 2) / 0.03)); o.push([PX + x * PW, baseY - yv]); } return o; };
    const zpPxH = 26, zpPxD = 26 / 1.36;
    const gapPx = (zpPxH - zpPxD) * p.frac * (m.broken ? 1 : 0.06);
    const right = `
      ${text(PX - 10, 18, '반응 좌표: 넘어야 할 장벽', { size: 11, weight: 800 })}
      ${polyline(curve(0), '#334155', 2.2)}
      <line x1="${PX}" y1="${baseY - zpPxH}" x2="${PX + 70}" y2="${baseY - zpPxH}" stroke="#0EA5E9" stroke-width="3"/>
      <line x1="${PX}" y1="${baseY - zpPxD}" x2="${PX + 70}" y2="${baseY - zpPxD}" stroke="#DC2626" stroke-width="3"/>
      <line x1="${PX + 30}" y1="${baseY - zpPxH}" x2="${PX + 30}" y2="${baseY - 130}" stroke="#0EA5E9" stroke-dasharray="3 3"/>
      <line x1="${PX + 50}" y1="${baseY - zpPxD}" x2="${PX + 50}" y2="${baseY - 130 + (zpPxH - zpPxD) - gapPx}" stroke="#DC2626" stroke-dasharray="3 3"/>
      ${text(PX + 26, baseY - 74, 'Eₐ(H)', { size: 9.5, weight: 700, color: '#0EA5E9', anchor: 'end' })}
      ${text(PX + 56, baseY - 64, 'Eₐ(D)', { size: 9.5, weight: 700, color: '#DC2626' })}
      ${text(PX + PW / 2, baseY - 138, '전이 상태', { size: 10, anchor: 'middle', opacity: 0.75 })}
      ${text(PX + PW * 0.78, baseY - 80, m.broken ? 'C–H 신축이 사라짐' : 'C–H는 아직 그대로', { size: 9.5, anchor: 'middle', color: m.broken ? '#7C3AED' : '#64748B' })}
      <rect x="${PX}" y="${PY + PH + 6}" width="${PW}" height="58" rx="10" fill="${kie > 2 ? '#FFF7ED' : '#F1F5F9'}" stroke="${kie > 2 ? '#FDBA74' : '#CBD5E1'}"/>
      ${text(PX + 14, PY + PH + 30, `kH / kD = ${kie.toFixed(2)}`, { size: 16, weight: 800, color: kie > 2 ? '#C2410C' : '#334155' })}
      ${text(PX + 14, PY + PH + 50, kie > 2 ? '1차 동위원소 효과: C–H 끊김이 속도 결정 단계' : 'C–H 끊김은 속도 결정 단계가 아님', { size: 10, weight: 700, color: kie > 2 ? '#C2410C' : '#475569' })}
    `;

    const svg = stageSvg(`${left}${right}`, 320);
    return {
      cond: `${m.label} · ν̃(C–H) = ${p.nu} → ν̃(C–D) ≈ ${nuD.toFixed(0)} cm⁻¹ · T = ${p.T} K`,
      svg,
      metrics: [
        { label: 'kH / kD', value: kie.toFixed(2), color: 'amber' },
        { label: 'C–D 신축 파수', value: `${nuD.toFixed(0)} cm⁻¹`, color: 'rose' },
        { label: '영점 에너지 차', value: `${dZkJ.toFixed(2)} kJ/mol`, color: 'indigo' },
        { label: 'D 화합물 반감기', value: `H의 ${kie.toFixed(1)}배`, color: 'teal' },
      ],
    };
  },
};
