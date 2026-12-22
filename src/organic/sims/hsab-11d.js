import { choice, note, stageSvg, axes, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11D. HSAB (단단하고 무른 산·염기)
// 할로젠화 이온 착물의 안정도 상수 log K₁ (물, 25 °C, 교재 대표값을 반올림)
// 단단한 산(class a): F⁻ ≫ I⁻,  무른 산(class b): I⁻ ≫ F⁻
// 절대 경도 η = (I − A)/2 (피어슨, eV)
const ACID = {
  fe3: { label: 'Fe³⁺', eta: 12.1, K: [5.2, 1.5, 0.5, null], cls: '단단함' },
  al3: { label: 'Al³⁺', eta: 45.8, K: [6.1, null, null, null], cls: '단단함' },
  zn2: { label: 'Zn²⁺', eta: 10.8, K: [0.7, 0.4, -0.6, -1.3], cls: '경계' },
  pb2: { label: 'Pb²⁺', eta: 8.5, K: [1.4, 1.6, 1.8, 1.9], cls: '경계' },
  cd2: { label: 'Cd²⁺', eta: 10.3, K: [0.5, 2.0, 2.2, 2.4], cls: '무름' },
  ag1: { label: 'Ag⁺', eta: 6.9, K: [0.4, 3.3, 4.3, 6.6], cls: '무름' },
  hg2: { label: 'Hg²⁺', eta: 7.7, K: [1.0, 6.7, 8.9, 12.9], cls: '무름' },
};
const HALIDE = [
  { label: 'F⁻', eta: 7.0 },
  { label: 'Cl⁻', eta: 4.7 },
  { label: 'Br⁻', eta: 4.2 },
  { label: 'I⁻', eta: 3.7 },
];

export default {
  id: '11D',
  code: '11D',
  title: 'HSAB: 단단하고 무른 산·염기',
  defaults: { A: 'hg2' },
  meta: {
    subtitle: '금속 이온(루이스 산)을 바꾸며 F⁻ → I⁻ 할로젠화 이온과의 착물 안정도가 어느 방향으로 커지는지 비교하고, 단단함·무름이 결합 성격(이온성/공유성)과 어떻게 이어지는지 확인',
    tags: ['HSAB', '경도 η', 'class a / b', '안정도 상수 log K₁'],
    presets: [
      { label: '무른 산 Hg²⁺', values: { A: 'hg2' } },
      { label: '단단한 산 Fe³⁺', values: { A: 'fe3' } },
      { label: '경계 Zn²⁺', values: { A: 'zn2' } },
      { label: 'Ag⁺ (AgI 침전)', values: { A: 'ag1' } },
    ],
    summary: [
      '피어슨의 HSAB 원리: 단단한 산은 단단한 염기와, 무른 산은 무른 염기와 더 잘 결합합니다. 단단함은 작고 전하가 크며 잘 찌그러지지 않는(분극률이 작은) 성질, 무름은 크고 전하가 작으며 잘 찌그러지는 성질이에요.',
      '단단한 산(Fe³⁺, Al³⁺)은 F⁻ > Cl⁻ > Br⁻ > I⁻ 순으로 안정하고(이온 결합, 정전기), 무른 산(Hg²⁺, Ag⁺)은 반대로 I⁻ > Br⁻ > Cl⁻ > F⁻ 순입니다(공유 결합, 오비탈 겹침). Zn²⁺, Pb²⁺ 같은 경계 산은 차이가 작아요.',
      '유기화학에서도 쓰입니다. 엔올레이트의 O(단단)와 C(무름), 싸이오사이안산 SCN⁻의 N(단단)과 S(무름), 친핵체 RS⁻(무름)가 sp³ 탄소(무름)를 잘 공격하는 것 등이 HSAB로 설명돼요. 절대 경도 η = (I − A)/2로 수치화할 수 있습니다.',
    ],
    quizzes: [
      {
        q: 'Hg²⁺와 가장 안정한 착물을 만드는 할로젠화 이온은?',
        options: ['F⁻', 'Cl⁻', 'I⁻'],
        answer: 2,
        exp: 'Hg²⁺는 무른 산이라 가장 무른 염기 I⁻와 가장 강하게 결합합니다 (log K₁ ≈ 12.9).',
      },
      {
        q: '다음 중 단단한 산은?',
        options: ['Ag⁺', 'Al³⁺', 'Hg²⁺'],
        answer: 1,
        exp: 'Al³⁺는 작고 전하가 커서 분극되기 어려운 대표적 단단한 산입니다.',
      },
      {
        q: 'SCN⁻가 Fe³⁺와 Hg²⁺에 붙는 원자로 HSAB 예측에 맞는 것은?',
        options: ['Fe³⁺–NCS, Hg²⁺–SCN', 'Fe³⁺–SCN, Hg²⁺–NCS', '둘 다 S로 붙는다'],
        answer: 0,
        exp: 'N은 단단해서 단단한 Fe³⁺에, S는 물러서 무른 Hg²⁺에 붙습니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('A', '루이스 산 (금속 이온)', Object.entries(ACID).map(([k, v]) => ({ value: k, label: `${v.label} · ${v.cls}` })), p.A, 2)}
      ${note('막대가 <b>오른쪽(I⁻)으로 갈수록 높아지면 무른 산</b>, 왼쪽(F⁻)이 가장 높으면 단단한 산이에요. 빈 칸은 측정값이 거의 없거나 너무 작은 경우예요.', 'teal')}
    `;
  },

  render(p) {
    const A = ACID[p.A];
    const vals = A.K;
    const known = vals.map((v, i) => [v, i]).filter(([v]) => v !== null);
    const best = known.reduce((m, c) => (c[0] > m[0] ? c : m), known[0]);
    const slope = known.length > 1 ? (known[known.length - 1][0] - known[0][0]) / (known[known.length - 1][1] - known[0][1]) : -3;

    // 왼쪽: log K₁ 막대
    const X0 = 50, Y0 = 36, W = 300, H = 200;
    const kmin = -2, kmax = 14;
    const gy = (v) => Y0 + H - ((v - kmin) / (kmax - kmin)) * H;
    const bw = 48;
    const bars = HALIDE.map((h, i) => {
      const x = X0 + 24 + i * 70;
      const v = vals[i];
      const top = v === null ? null : gy(Math.max(v, kmin));
      return `${v === null
        ? `<rect x="${x}" y="${gy(0) - 30}" width="${bw}" height="30" rx="6" fill="none" stroke="#CBD5E1" stroke-dasharray="4 3"/>${text(x + bw / 2, gy(0) - 12, '–', { size: 12, anchor: 'middle', opacity: 0.5 })}`
        : `<rect x="${x}" y="${Math.min(top, gy(0))}" width="${bw}" height="${Math.abs(gy(0) - top)}" rx="6" fill="${i === best[1] ? '#DB2777' : '#0F766E'}" fill-opacity="${0.55 + i * 0.12}"/>
           ${text(x + bw / 2, (v >= 0 ? top - 6 : top + 14), v.toFixed(1), { size: 11, weight: 800, anchor: 'middle', mono: true })}`}
        ${text(x + bw / 2, Y0 + H + 16, h.label, { size: 11.5, weight: 800, anchor: 'middle' })}`;
    }).join('');
    const left = `
      ${text(X0 - 30, 16, `${A.label} + X⁻ ⇌ ${A.label.replace(/[⁺]/g, '')}X  ·  log K₁`, { size: 11, weight: 800 })}
      <line x1="${X0}" y1="${gy(0)}" x2="${X0 + W}" y2="${gy(0)}" stroke="#94A3B8"/>
      ${bars}
      ${axes(X0, Y0, W, H, '', 'log K₁')}
      ${[0, 5, 10].map((v) => text(X0 - 5, gy(v) + 3, v, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      ${text(X0 + W, Y0 + H + 34, '단단함 → 무름 (분극률 ↑)', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      ${pin(X0 + 24 + best[1] * 70 + bw / 2, gy(Math.max(best[0], 0)) - 26, 1)}
    `;

    // 오른쪽: 경도 사다리 (산과 할로젠화 이온)
    const RX = 420, RY0 = 40, RH = 220;
    const em = 14; // η 축 0..14 (Al³⁺는 위로 잘림 표시)
    const ry = (e) => RY0 + RH - (Math.min(e, em) / em) * RH;
    const acids = Object.entries(ACID).sort((a, b) => a[1].eta - b[1].eta).map(([k, v], i) => `
      <circle cx="${RX + 40}" cy="${ry(v.eta)}" r="${k === p.A ? 7 : 4.5}" fill="${k === p.A ? '#DB2777' : '#64748B'}"/>
      ${i % 2 ? `<line x1="${RX + 30}" y1="${ry(v.eta)}" x2="${RX - 4}" y2="${ry(v.eta)}" stroke="#CBD5E1"/>` : ''}
      ${text(RX + (i % 2 ? -8 : 28), ry(v.eta) + 4, `${v.label}${v.eta > em ? ` (${v.eta})` : ''}`, { size: k === p.A ? 10.5 : 9, anchor: 'end', weight: k === p.A ? 800 : 500 })}`).join('');
    const bases = HALIDE.map((h, i) => `<rect x="${RX + 118}" y="${ry(h.eta) - 5}" width="10" height="10" fill="#0F766E"/>${i % 2 ? `<line x1="${RX + 130}" y1="${ry(h.eta)}" x2="${RX + 160}" y2="${ry(h.eta)}" stroke="#CBD5E1"/>` : ''}${text(RX + (i % 2 ? 164 : 134), ry(h.eta) + 4, h.label, { size: 9.5, weight: 700 })}`).join('');
    const right = `
      ${text(RX - 20, 16, '절대 경도 η = (I − A)/2 (eV)', { size: 11, weight: 800 })}
      <line x1="${RX + 40}" y1="${RY0}" x2="${RX + 40}" y2="${RY0 + RH}" stroke="#CBD5E1" stroke-width="2"/>
      <line x1="${RX + 123}" y1="${RY0}" x2="${RX + 123}" y2="${RY0 + RH}" stroke="#CBD5E1" stroke-width="2"/>
      ${text(RX + 40, RY0 + RH + 16, '산', { size: 10, weight: 800, anchor: 'middle' })}
      ${text(RX + 123, RY0 + RH + 16, '염기', { size: 10, weight: 800, anchor: 'middle' })}
      ${text(RX + 190, RY0 + 8, '↑ 단단함', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      ${text(RX + 190, RY0 + RH, '↓ 무름', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      ${acids}${bases}
      ${pin(RX + 40, ry(A.eta), 2, { dx: 30, dy: -14 })}
    `;

    return {
      cond: `${A.label} (${A.cls}, η = ${A.eta} eV) · 할로젠화 이온 F⁻ → I⁻`,
      svg: stageSvg(`${left}${right}`, 290),
      metrics: [
        { label: '가장 안정한 짝', value: `${A.label}–${HALIDE[best[1]].label.replace('⁻', '')}`, color: 'rose' },
        { label: 'F⁻ → I⁻ 경향', value: slope > 0.3 ? '증가 (class b)' : slope < -0.3 ? '감소 (class a)' : '거의 평평 (경계)', color: 'indigo', small: true },
        { label: '산의 경도 η', value: `${A.eta} eV`, color: 'amber' },
        { label: '결합 성격', value: slope > 0.3 ? '공유성 우세' : slope < -0.3 ? '이온성 우세' : '섞임', color: 'sky', small: true },
      ],
    };
  },
};
