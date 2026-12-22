import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 10A. SN1 · SN2 속도 법칙과 기질·용매 효과
// 상대 속도 상수 (25 °C, 대표값 규모)
const SUB = {
  me: { label: 'CH₃–Br (메틸)', k2: 30, k1: 1e-6 },
  pri: { label: 'CH₃CH₂–Br (1°)', k2: 1, k1: 1e-5 },
  sec: { label: '(CH₃)₂CH–Br (2°)', k2: 0.025, k1: 0.012 },
  ter: { label: '(CH₃)₃C–Br (3°)', k2: 1e-6, k1: 1.2 },
};
const SOLV = {
  protic: { label: '양성자성 (물·에탄올)', f2: 1, f1: 1 },
  aprotic: { label: '비양성자성 극성 (DMSO·아세톤)', f2: 500, f1: 0.002 },
};

export default {
  id: '10A',
  code: '10A',
  title: 'SN1 · SN2 속도 법칙과 기질·용매',
  defaults: { sub: 'sec', solv: 'protic', lnu: -1, lrx: -1.3 },
  meta: {
    subtitle: '기질 차수·용매·친핵체 농도를 바꾸며 두 경로의 속도를 비교하고, 어느 쪽이 우세한지와 속도 법칙의 차수 확인',
    tags: ['속도 = k[RX][Nu]', '속도 = k[RX]', '입체 장애', '용매 효과'],
    presets: [
      { label: '1° + 비양성자성 → SN2', values: { sub: 'pri', solv: 'aprotic', lnu: -1 } },
      { label: '3° + 물 → SN1', values: { sub: 'ter', solv: 'protic', lnu: -1 } },
      { label: '2°, 친핵체 진하게', values: { sub: 'sec', solv: 'aprotic', lnu: 0 } },
      { label: '2°, 친핵체 묽게 + 물', values: { sub: 'sec', solv: 'protic', lnu: -3 } },
    ],
    summary: [
      'SN2는 친핵체가 뒤쪽에서 공격하며 이탈기가 동시에 떨어지는 한 단계 반응이라 속도 = k₂[RX][Nu]입니다. 탄소 주변이 붐빌수록(메틸 > 1° > 2° ≫ 3°) 공격이 막혀 느려지고, 입체 배치가 뒤집힙니다.',
      'SN1은 이탈기가 먼저 떨어져 탄소 양이온이 생기는 단계가 느린 단계라 속도 = k₁[RX]로 친핵체 농도와 무관합니다. 탄소 양이온이 안정할수록(3° > 2° ≫ 1°) 빠르고, 평면 양이온이라 라세미 혼합물이 생깁니다.',
      '양성자성 용매는 양이온·이탈기를 수소 결합으로 안정화해 SN1을 돕고, 친핵체를 둘러싸 SN2를 늦춥니다. DMSO·아세톤 같은 비양성자성 극성 용매는 음이온 친핵체를 "벌거벗겨" SN2를 수백 배 빠르게 합니다.',
    ],
    quizzes: [
      {
        q: '[Nu]를 2배로 했더니 속도가 그대로였다. 어떤 경로인가요?',
        options: ['SN1', 'SN2', '판단할 수 없다'],
        answer: 0,
        exp: 'SN1의 속도 결정 단계에는 친핵체가 참여하지 않아 속도 = k₁[RX]입니다.',
      },
      {
        q: '(R)-2-브로모뷰테인이 SN2로 반응하면 생성물의 입체화학은?',
        options: ['(R) 유지', '(S)로 뒤집힘 (발덴 반전)', '라세미'],
        answer: 1,
        exp: '친핵체가 이탈기 반대편에서 공격해 우산이 뒤집히듯 배치가 반전됩니다.',
      },
      {
        q: 'CH₃CH₂Br + CN⁻ 반응을 빠르게 하려면 어떤 용매가 좋은가요?',
        options: ['물', 'DMSO', '헥세인'],
        answer: 1,
        exp: '1° 기질의 SN2이므로 음이온 친핵체를 덜 감싸는 비양성자성 극성 용매가 유리합니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('sub', '기질 (할로젠화 알킬)', Object.entries(SUB).map(([k, v]) => ({ value: k, label: v.label })), p.sub, 2)}
      ${choice('solv', '용매', Object.entries(SOLV).map(([k, v]) => ({ value: k, label: v.label })), p.solv, 1)}
      ${slider('lnu', '친핵체 농도 [Nu⁻]', { min: -3, max: 0.3, step: 0.05, value: p.lnu, fmt: (v) => `${(10 ** v).toFixed(v < -2 ? 4 : 3)} M` })}
      ${slider('lrx', '기질 농도 [RX]', { min: -3, max: 0, step: 0.05, value: p.lrx, fmt: (v) => `${(10 ** v).toFixed(3)} M` })}
      ${note('오른쪽 그래프는 [Nu⁻]에 따른 두 경로의 속도예요. SN2는 기울기 1인 직선, SN1은 수평선입니다 (로그 눈금).', 'teal')}
    `;
  },

  render(p) {
    const s = SUB[p.sub], v = SOLV[p.solv];
    const k2 = s.k2 * v.f2 * 1e-3, k1 = s.k1 * v.f1 * 1e-3;
    const RX = 10 ** p.lrx, Nu = 10 ** p.lnu;
    const r2 = k2 * RX * Nu, r1 = k1 * RX;
    const f2 = r2 / (r1 + r2);
    const win = f2 > 0.5 ? 'SN2' : 'SN1';

    // 왼쪽: 두 경로 그림
    const sn2 = `
      ${text(20, 22, 'SN2: 한 단계, 뒤쪽 공격', { size: 11.5, weight: 800, color: '#0F766E' })}
      <circle cx="60" cy="72" r="13" fill="#2563EB"/>${text(60, 76, 'Nu', { size: 10, weight: 800, anchor: 'middle', color: '#fff' })}
      <line x1="76" y1="72" x2="108" y2="72" stroke="#2563EB" stroke-dasharray="3 3" stroke-width="2"/>
      ${[[130, 42], [108, 96], [152, 96]].map(([x, y], i) => { const big = i < { me: 0, pri: 1, sec: 2, ter: 3 }[p.sub]; return `<line x1="130" y1="72" x2="${x}" y2="${y}" stroke="#64748B" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${big ? 11 : 6}" fill="${big ? '#94A3B8' : '#E2E8F0'}" stroke="#64748B"/>${big ? text(x, y + 3.5, 'CH₃', { size: 7.5, weight: 800, anchor: 'middle', color: '#fff' }) : ''}`; }).join('')}
      <circle cx="130" cy="72" r="15" fill="#334155"/>${text(130, 76, 'C', { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}
      <line x1="146" y1="72" x2="176" y2="72" stroke="#DC2626" stroke-width="2"/>
      <circle cx="192" cy="72" r="14" fill="#B45309"/>${text(192, 76, 'Br', { size: 10, weight: 800, anchor: 'middle', color: '#fff' })}
      ${text(20, 122, p.sub === 'ter' ? '메틸기 3개가 뒤쪽을 막음 → 거의 안 됨' : p.sub === 'sec' ? '두 치환기가 일부 막음' : '뒤쪽이 열려 있음', { size: 10, opacity: 0.85 })}
    `;
    const cX = 226;
    const sn1 = `
      ${text(cX, 22, 'SN1: 이탈 먼저 → 탄소 양이온', { size: 11.5, weight: 800, color: '#7C3AED' })}
      <circle cx="${cX + 30}" cy="72" r="15" fill="#334155"/>${text(cX + 30, 76, 'C', { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}
      ${text(cX + 46, 62, '+', { size: 16, weight: 800, color: '#7C3AED' })}
      <polygon points="${cX + 6},56 ${cX + 54},56 ${cX + 54},88 ${cX + 6},88" fill="#7C3AED" fill-opacity="0.08" stroke="#7C3AED" stroke-dasharray="3 3"/>
      <circle cx="${cX + 100}" cy="72" r="14" fill="#B45309"/>${text(cX + 100, 76, 'Br⁻', { size: 9.5, weight: 800, anchor: 'middle', color: '#fff' })}
      ${text(cX + 130, 66, '평면 양이온', { size: 10, opacity: 0.8 })}
      ${text(cX + 130, 80, '양쪽에서 공격', { size: 10, opacity: 0.8 })}
      ${text(cX, 122, p.sub === 'ter' ? '3° 양이온: 초공액으로 안정' : p.sub === 'sec' ? '2° 양이온: 중간' : '1°·메틸 양이온: 너무 불안정', { size: 10, opacity: 0.85 })}
    `;

    // 아래: 우세 경로 막대
    const bar = `
      <rect x="20" y="146" width="380" height="26" rx="13" fill="#EDE9FE"/>
      <rect x="20" y="146" width="${Math.max(0, 380 * f2)}" height="26" rx="13" fill="#0F766E"/>
      ${text(28, 164, `SN2 ${(f2 * 100).toFixed(1)} %`, { size: 11, weight: 800, color: f2 > 0.28 ? '#fff' : '#0F766E' })}
      ${text(392, 164, `SN1 ${((1 - f2) * 100).toFixed(1)} %`, { size: 11, weight: 800, anchor: 'end', color: f2 < 0.85 ? '#5B21B6' : '#fff' })}
      ${text(20, 194, `우세 경로: ${win}`, { size: 14, weight: 800, color: win === 'SN2' ? '#0F766E' : '#7C3AED' })}
      ${text(20, 214, win === 'SN2' ? '생성물: 배치 반전 (한 가지 입체 이성질체)' : '생성물: 라세미 + 일부 E1 제거 생성물', { size: 10.5, opacity: 0.85 })}
      ${text(20, 240, `k₂ = ${k2.toExponential(1)} M⁻¹s⁻¹`, { size: 10.5, mono: true })}
      ${text(20, 258, `k₁ = ${k1.toExponential(1)} s⁻¹`, { size: 10.5, mono: true })}
      ${text(20, 282, `반감기 (빠른 쪽 기준) ≈ ${fmtT(Math.LN2 / (k1 + k2 * Nu))}`, { size: 10.5, weight: 700 })}
    `;

    // 오른쪽: log rate vs log [Nu]
    const X0 = 450, Y0 = 44, W = 170, H = 216;
    const lMin = -12, lMax = 0;
    const gx = (l) => X0 + ((l + 3) / 3.3) * W;
    const gy = (l) => Y0 + H - ((Math.max(lMin, Math.min(lMax, l)) - lMin) / (lMax - lMin)) * H;
    const l2 = (ln) => Math.log10(k2 * RX * 10 ** ln);
    const l1 = Math.log10(r1);
    const graph = `
      ${text(X0 - 20, 14, '속도 – [Nu⁻] (로그)', { size: 11, weight: 800 })}
      ${polyline([[gx(-3), gy(l2(-3))], [gx(0.3), gy(l2(0.3))]], '#0F766E', 2.6)}
      ${polyline([[gx(-3), gy(l1)], [gx(0.3), gy(l1)]], '#7C3AED', 2.6)}
      ${axes(X0, Y0, W, H, 'log [Nu⁻]', 'log 속도')}
      ${[-3, -2, -1, 0].map((l) => text(gx(l), Y0 + H + 14, l, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[-12, -8, -4, 0].map((l) => text(X0 - 5, gy(l) + 3, l, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${gx(p.lnu)}" cy="${gy(l2(p.lnu))}" r="5.5" fill="#0F766E" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${gx(p.lnu)}" cy="${gy(l1)}" r="5.5" fill="#7C3AED" stroke="#fff" stroke-width="1.5"/>
      ${text(X0 + W - 2, gy(l2(0.3)) + (l2(0.3) > l1 ? -6 : 14), 'SN2 (기울기 1)', { size: 9.5, weight: 700, anchor: 'end', color: '#0F766E' })}
      ${text(X0 + 4, gy(l1) + (l1 > l2(-3) ? -6 : 14), 'SN1 (수평)', { size: 9.5, weight: 700, color: '#7C3AED' })}
    `;

    const svg = stageSvg(`${sn2}${sn1}${bar}<line x1="424" y1="140" x2="424" y2="320" stroke="#E2E8F0"/>${graph}`, 330);
    return {
      cond: `${s.label} · ${v.label} · [Nu⁻] = ${Nu.toFixed(3)} M · [RX] = ${RX.toFixed(3)} M`,
      svg,
      metrics: [
        { label: 'SN2 속도', value: `${r2.toExponential(1)} M/s`, color: 'teal' },
        { label: 'SN1 속도', value: `${r1.toExponential(1)} M/s`, color: 'indigo' },
        { label: 'SN2 : SN1', value: `${(f2 * 100).toFixed(0)} : ${((1 - f2) * 100).toFixed(0)}`, color: 'amber' },
        { label: '우세 경로', value: win, color: win === 'SN2' ? 'teal' : 'indigo' },
      ],
    };
  },
};

function fmtT(s) {
  if (s < 60) return `${s.toFixed(1)} 초`;
  if (s < 3600) return `${(s / 60).toFixed(1)} 분`;
  if (s < 86400 * 2) return `${(s / 3600).toFixed(1)} 시간`;
  if (s < 86400 * 365 * 2) return `${(s / 86400).toFixed(0)} 일`;
  return `${(s / 86400 / 365).toFixed(0)} 년`;
}
