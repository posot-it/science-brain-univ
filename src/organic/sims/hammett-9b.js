import { choice, slider, toggle, note, stageSvg, axes, text, sci } from '../../lab-kit/ui.js';

// 9-B. 하멧 도시: 치환기 상수 σ와 반응 상수 ρ
const SUBS = [
  { k: 'p-OCH3', label: 'p-OCH₃', s: -0.27, sp: -0.78 },
  { k: 'p-CH3', label: 'p-CH₃', s: -0.17, sp: -0.31 },
  { k: 'm-CH3', label: 'm-CH₃', s: -0.07, sp: -0.07 },
  { k: 'H', label: 'H', s: 0, sp: 0 },
  { k: 'p-F', label: 'p-F', s: 0.06, sp: -0.07 },
  { k: 'p-Cl', label: 'p-Cl', s: 0.23, sp: 0.11 },
  { k: 'm-Cl', label: 'm-Cl', s: 0.37, sp: 0.40 },
  { k: 'p-CN', label: 'p-CN', s: 0.66, sp: 0.66 },
  { k: 'm-NO2', label: 'm-NO₂', s: 0.71, sp: 0.67 },
  { k: 'p-NO2', label: 'p-NO₂', s: 0.78, sp: 0.79 },
];
// best: 이 반응을 실제로 잘 설명하는 치환기 상수 (σ 또는 σ⁺)
const RXNS = {
  acid: { label: '벤조산 이온화 (물, 25 °C)', rho: 1.0, best: 's', charge: '카복실레이트 음전하가 생김', k0: 'Ka(H) = 6.3×10⁻⁵' },
  ester: { label: '에틸 벤조에이트 염기 가수분해', rho: 2.51, best: 's', charge: '사면체 중간체에 음전하가 쌓임', k0: 'OH⁻ 첨가가 속도 결정' },
  solv: { label: '쿠밀 클로라이드 SN1 가용매분해', rho: -4.54, best: 'sp', charge: '벤질 자리에 양전하(탄소 양이온)가 생김', k0: '공명으로 양전하와 직접 짝지음 → σ⁺' },
};

function fit(points) {
  const n = points.length;
  const mx = points.reduce((a, p) => a + p[0], 0) / n;
  const my = points.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  points.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
  const m = sxy / sxx;
  return { m, b: my - m * mx, r2: (sxy * sxy) / (sxx * syy) };
}

export default {
  id: '9B',
  code: '9-B',
  title: '하멧 도시: 치환기 효과를 숫자로',
  defaults: { rx: 'ester', sub: 9, plus: false },
  meta: {
    subtitle: '벤젠 고리 치환기가 반응 속도·평형을 얼마나 바꾸는지 log(k/k₀) = ρσ 로 계산하고, ρ의 부호로 전이 상태의 전하를 읽기',
    tags: ['하멧 식', '치환기 상수 σ / σ⁺', '반응 상수 ρ', '자유 에너지 직선 관계'],
    presets: [
      { label: '에스터 가수분해 + p-NO₂', values: { rx: 'ester', sub: 9, plus: false } },
      { label: '에스터 가수분해 + p-OCH₃', values: { rx: 'ester', sub: 0, plus: false } },
      { label: 'SN1에 σ를 쓰면?', values: { rx: 'solv', sub: 0, plus: false } },
      { label: 'SN1에 σ⁺를 쓰면', values: { rx: 'solv', sub: 0, plus: true } },
    ],
    summary: [
      '하멧 식 log(k/k₀) = ρσ: σ는 치환기의 전자 끌기 정도(기준 반응 = 벤조산 이온화, ρ ≡ 1), ρ는 그 반응이 치환기 효과에 얼마나 민감한지를 나타냅니다.',
      'ρ > 0 이면 전자 끄는 기(σ > 0)가 반응을 빠르게 하므로 전이 상태에 음전하가 쌓이고, ρ < 0 이면 양전하가 쌓입니다. |ρ|가 클수록 전하가 고리 가까이에 크게 생깁니다.',
      '양전하가 고리와 직접 공명하는 반응(SN1, EAS)은 p-OCH₃ 같은 공명 주개 효과가 커서 σ 대신 σ⁺를 써야 직선이 됩니다. 직선에서 벗어나는 모양 자체가 메커니즘 단서입니다.',
    ],
    quizzes: [
      {
        q: '어떤 반응의 ρ = −4.5 라면 전이 상태에 대해 알 수 있는 것은?',
        options: ['음전하가 크게 쌓인다', '양전하가 크게 쌓인다', '전하 변화가 거의 없다'],
        answer: 1,
        exp: 'ρ < 0 은 전자 주는 기가 반응을 빠르게 한다는 뜻 → 양전하가 생기는 반응이고, |ρ|가 커서 그 전하가 큽니다.',
      },
      {
        q: 'ρ = +2.5인 반응에서 p-NO₂(σ = 0.78) 치환체는 H 치환체보다 약 몇 배 빠른가?',
        options: ['약 2.5배', '약 90배', '약 0.01배'],
        answer: 1,
        exp: 'log(k/k₀) = 2.5 × 0.78 = 1.95 → k/k₀ ≈ 10^1.95 ≈ 89 배입니다.',
      },
      {
        q: 'SN1 가용매분해에서 σ로 그리면 p-OCH₃ 점이 직선 위로 크게 벗어나는 이유는?',
        options: ['측정 오차 때문에', 'p-OCH₃의 공명 주개 효과가 생기는 양이온을 직접 안정화해서', 'OCH₃가 입체 장애를 일으켜서'],
        answer: 1,
        exp: '파라 자리 OCH₃의 비공유 전자쌍이 벤질 양이온과 공명해 σ가 예측하는 것보다 훨씬 빠릅니다. 이를 반영한 값이 σ⁺입니다.',
      },
    ],
  },

  controls(p) {
    const s = SUBS[p.sub];
    return `
      ${choice('rx', '반응', Object.entries(RXNS).map(([k, v]) => ({ value: k, label: `${v.label} (ρ = ${v.rho > 0 ? '+' : ''}${v.rho})` })), p.rx, 1)}
      ${slider('sub', '고를 치환기', { min: 0, max: SUBS.length - 1, step: 1, value: p.sub, fmt: (i) => `${SUBS[i].label}` })}
      ${toggle('plus', 'x축에 σ⁺ 쓰기 (공명 짝지음 반영)', p.plus)}
      ${note(`${s.label}: σ = ${s.s.toFixed(2)}, σ⁺ = ${s.sp.toFixed(2)}. 점의 높이는 실제 반응이 따르는 값(${RXNS[p.rx].best === 'sp' ? 'σ⁺' : 'σ'})으로 정했습니다.`, 'teal')}
    `;
  },

  render(p) {
    const rx = RXNS[p.rx];
    const xKey = p.plus ? 'sp' : 's';
    const pts = SUBS.map((s) => [s[xKey], rx.rho * s[rx.best]]);
    const f = fit(pts);
    const X0 = 70, Y0 = 26, W = 360, H = 270;
    const xmin = -0.9, xmax = 0.9;
    const ylim = Math.max(1.2, Math.abs(rx.rho) * 0.85);
    const xs = (x) => X0 + ((x - xmin) / (xmax - xmin)) * W;
    const ys = (y) => Y0 + H / 2 - (y / ylim) * (H / 2);
    let grid = '';
    for (let x = -0.8; x <= 0.81; x += 0.4) grid += `<line x1="${xs(x)}" y1="${Y0}" x2="${xs(x)}" y2="${Y0 + H}" stroke="#E2E8F0"/>${text(xs(x), Y0 + H + 14, x.toFixed(1), { size: 9.5, anchor: 'middle', opacity: 0.7 })}`;
    const yStep = ylim > 3 ? 1 : 0.5;
    for (let y = -Math.floor(ylim / yStep) * yStep; y <= ylim; y += yStep) grid += `<line x1="${X0}" y1="${ys(y)}" x2="${X0 + W}" y2="${ys(y)}" stroke="#E2E8F0"/>${text(X0 - 6, ys(y) + 4, y.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 })}`;
    const sel = SUBS[p.sub];
    let dots = '';
    SUBS.forEach((s, i) => {
      const [x, y] = pts[i];
      const on = i === p.sub;
      dots += `<circle cx="${xs(x)}" cy="${ys(y)}" r="${on ? 7 : 4.5}" fill="${on ? '#F59E0B' : '#0F766E'}" stroke="#fff" stroke-width="1.5"/>`;
      dots += text(xs(x) + 7, ys(y) - 6, s.label, { size: on ? 10.5 : 8.5, weight: on ? 800 : 500, opacity: on ? 1 : 0.7 });
    });
    const logk = rx.rho * sel[rx.best];
    const svg = stageSvg(`
      <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="#fff"/>
      ${grid}
      <line x1="${X0}" y1="${ys(0)}" x2="${X0 + W}" y2="${ys(0)}" stroke="#94A3B8"/>
      <line x1="${xs(0)}" y1="${Y0}" x2="${xs(0)}" y2="${Y0 + H}" stroke="#94A3B8"/>
      ${axes(X0, Y0, W, H, p.plus ? '치환기 상수 σ⁺' : '치환기 상수 σ', 'log(k / k₀)')}
      <line x1="${xs(xmin)}" y1="${ys(f.m * xmin + f.b)}" x2="${xs(xmax)}" y2="${ys(f.m * xmax + f.b)}" stroke="#BE185D" stroke-width="2" stroke-dasharray="6 4"/>
      ${dots}
      ${text(xs(-0.85), Y0 + 16, '← 전자 주는 기', { size: 9.5, opacity: 0.7 })}
      ${text(xs(0.85), Y0 + 16, '전자 끄는 기 →', { size: 9.5, opacity: 0.7, anchor: 'end' })}
      <rect x="460" y="30" width="166" height="150" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(472, 52, '직선 맞춤 결과', { size: 10.5, weight: 700 })}
      ${text(472, 76, `기울기 ρ = ${f.m.toFixed(2)}`, { size: 12, weight: 800, color: '#BE185D', mono: true })}
      ${text(472, 98, `R² = ${f.r2.toFixed(3)}`, { size: 12, weight: 800, color: f.r2 > 0.97 ? '#0F766E' : '#B45309', mono: true })}
      ${text(472, 120, f.r2 > 0.97 ? '직선이 잘 맞음' : '직선에서 벗어남!', { size: 10, weight: 700, color: f.r2 > 0.97 ? '#0F766E' : '#B45309' })}
      ${text(472, 142, rx.rho > 0 ? 'ρ > 0 : 음전하 생성' : 'ρ < 0 : 양전하 생성', { size: 10, opacity: 0.85 })}
      ${text(472, 162, rx.k0, { size: 9, opacity: 0.7 })}
      <rect x="460" y="192" width="166" height="96" rx="10" fill="#FFFBEB" stroke="#FCD34D"/>
      ${text(472, 212, `${sel.label} 치환체`, { size: 10.5, weight: 800, color: '#B45309' })}
      ${text(472, 234, `log(k/k₀) = ${rx.rho} × ${sel[rx.best].toFixed(2)}`, { size: 9.5, mono: true })}
      ${text(472, 252, `= ${logk.toFixed(2)}`, { size: 11, weight: 800, mono: true })}
      ${text(472, 274, `k/k₀ ≈ ${sci(10 ** logk, 3)} 배`, { size: 11, weight: 800, color: '#B45309' })}
    `);
    return {
      cond: `${rx.label} · ρ = ${rx.rho} · x축 ${p.plus ? 'σ⁺' : 'σ'}`,
      svg,
      metrics: [
        { label: `${sel.label}의 ${rx.best === 'sp' ? 'σ⁺' : 'σ'}`, value: sel[rx.best].toFixed(2), color: 'indigo' },
        { label: 'k / k₀', value: `${sci(10 ** logk, 3)} 배`, color: 'amber' },
        { label: '직선 맞춤 R²', value: f.r2.toFixed(3), color: f.r2 > 0.97 ? 'teal' : 'rose' },
        { label: '전이 상태 전하', value: rx.charge, color: 'dark', small: true },
      ],
    };
  },
};
