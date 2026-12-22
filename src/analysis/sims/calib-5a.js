import { slider, toggle, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 5A. 검량선 · 최소제곱 회귀 · 검출 한계
const TRUE_M = 0.052, TRUE_B = 0.012; // 참 감도(신호/ppm)와 바탕 신호
// 고정된 정규 난수 (같은 화면이 다시 나오도록)
const Z = [0.42, -1.13, 0.77, -0.35, 1.38, -0.81, 0.15, -1.52, 0.96, 0.31, -0.58, 1.09];

function fit(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); syy += (ys[i] - my) ** 2; });
  const m = sxy / sxx, b = my - m * mx;
  const ssr = ys.reduce((a, y, i) => a + (y - (m * xs[i] + b)) ** 2, 0);
  const sy = Math.sqrt(ssr / (n - 2));
  return { m, b, sy, r2: 1 - ssr / syy, mx, my, sxx, n };
}

export default {
  id: '5A',
  code: '5A',
  title: '검량선 · 최소제곱 회귀 · 검출 한계',
  defaults: { n: 6, cmax: 10, noise: 0.012, y0: 0.30, band: true },
  meta: {
    subtitle: '표준 용액 수와 측정 잡음을 바꾸며 최소제곱 직선, R², 미지 시료 농도의 불확도, 검출 한계(LOD)와 정량 한계(LOQ) 확인',
    tags: ['외부 검량선', '최소제곱 회귀', 'LOD = 3.3σ/m', '농도 불확도'],
    presets: [
      { label: '보통 실험 (표준 6개)', values: { n: 6, cmax: 10, noise: 0.012, y0: 0.3 } },
      { label: '잡음 큼', values: { noise: 0.035 } },
      { label: '표준 3개만', values: { n: 3, noise: 0.012 } },
      { label: '검량 범위 밖 시료', values: { y0: 0.72, cmax: 10 } },
    ],
    summary: [
      '농도를 아는 표준 용액들의 신호로 최소제곱 직선 y = mx + b를 구하면 기울기 m이 감도, 절편 b가 바탕 신호입니다. 미지 시료 농도는 x = (y₀ − b)/m으로 구합니다.',
      '회귀 잔차의 표준편차 s_y가 측정 잡음의 크기입니다. 미지 농도의 불확도 s_x = (s_y/m)√(1/k + 1/n + (y₀ − ȳ)²/(m²Σ(x − x̄)²))는 표준이 많고, 반복 측정(k)이 많고, 시료 신호가 검량선 가운데일수록 작아집니다.',
      '검출 한계 LOD ≈ 3.3 s_y/m은 "있다"고 말할 수 있는 최소 농도, 정량 한계 LOQ ≈ 10 s_y/m은 믿을 만한 숫자를 줄 수 있는 최소 농도입니다. R²가 1에 가깝다고 해서 정밀도가 좋다는 뜻은 아니며, 검량 범위 밖으로 외삽하면 안 됩니다.',
    ],
    quizzes: [
      {
        q: '잡음(s_y)이 2배가 되면 검출 한계(LOD)는?',
        options: ['그대로다', '2배가 된다', '절반이 된다'],
        answer: 1,
        exp: 'LOD ≈ 3.3 s_y/m이라 감도가 같으면 잡음에 정비례합니다.',
      },
      {
        q: '미지 시료 농도의 불확도가 가장 작아지는 시료 신호 위치는?',
        options: ['검량선 맨 아래', '표준 신호들의 평균(가운데) 근처', '검량선 맨 위보다 큰 곳'],
        answer: 1,
        exp: '(y₀ − ȳ)² 항이 0이 되는 가운데에서 불확도가 가장 작고, 양 끝과 바깥으로 갈수록 커집니다 (신뢰띠가 나팔 모양).',
      },
      {
        q: '시료 신호가 가장 진한 표준보다 클 때 올바른 처리는?',
        options: ['직선을 연장해서 계산한다', '시료를 정확히 희석해 검량 범위 안에서 다시 측정한다', 'R²가 크면 상관없다'],
        answer: 1,
        exp: '범위 밖에서는 직선성이 보장되지 않습니다. 희석해서 범위 안으로 들인 뒤 희석 배율을 곱합니다.',
      },
    ],
    guide: {
      axes: ['가로축 · 표준 용액 농도 (ppm)', '세로축 · 기기 신호 (흡광도)'],
      points: [
        { title: '흰 점과 직선 사이의 흩어짐', see: '표준 점들이 초록 직선에서 위아래로 벗어난 정도.', means: '이 흩어짐의 표준편차가 s_y(측정 잡음)입니다. 흩어짐이 크면 R²가 떨어지고 LOD가 올라가요.' },
        { title: '나팔 모양 신뢰띠', see: '직선을 감싼 옅은 띠가 가운데서 좁고 양 끝에서 넓어지는 모양.', means: '표준들의 평균 근처에서 직선을 가장 정확히 알고, 끝으로 갈수록 기울기 오차가 커집니다. 시료 신호는 가운데에 오게 맞추는 게 좋아요.' },
        { title: '빨강·주황 띠 (LOD·LOQ)', see: '왼쪽 바닥의 색 띠와 보라 점선이 떨어지는 위치.', means: '보라 점(시료)이 빨강 띠 안이면 “있는지조차 확실하지 않음”, 주황 띠 안이면 “있지만 숫자는 믿기 어려움”입니다.' },
      ],
      eqs: [
        { f: 'y = m·x + b,   x_시료 = (y₀ − b) / m', terms: [['m', '감도 (농도 1 ppm당 신호)'], ['b', '바탕 신호'], ['y₀', '시료 신호 평균']], read: '세로축에서 시료 신호를 찾아 직선까지 가로로 간 뒤 아래로 내려 읽는 것과 같습니다 (보라 점선).' },
        { f: 'LOD ≈ 3.3·s_y/m,   LOQ ≈ 10·s_y/m', terms: [['s_y', '회귀 잔차의 표준편차']], read: '잡음이 작을수록, 감도가 클수록 한계 농도가 낮아집니다. 두 값은 같은 비율로 움직여요.' },
      ],
      theory: 'R²는 점들이 직선에 얼마나 잘 맞는지를 말할 뿐 시료 농도의 불확도를 직접 알려 주지 않습니다. 불확도는 s_y, 표준 수 n, 반복 측정 수 k, 그리고 시료가 검량선의 어디에 있는지가 함께 정합니다.',
    },
  },

  controls(p) {
    return `
      ${slider('n', '표준 용액 수 n', { min: 3, max: 12, step: 1, value: p.n, unit: '개' })}
      ${slider('cmax', '가장 진한 표준 농도', { min: 4, max: 20, step: 1, value: p.cmax, unit: 'ppm' })}
      ${slider('noise', '측정 잡음 (신호 표준편차)', { min: 0.002, max: 0.04, step: 0.001, value: p.noise, fmt: (v) => v.toFixed(3) })}
      ${slider('y0', '미지 시료 신호 y₀ (3회 평균)', { min: 0.05, max: 1.0, step: 0.005, value: p.y0, fmt: (v) => v.toFixed(3) })}
      ${toggle('band', '95 % 신뢰띠 보기', p.band)}
      ${note('점은 표준 용액 측정값이에요. 잡음을 키우면 점이 직선에서 흩어지고 LOD가 올라갑니다.', 'teal')}
    `;
  },

  render(p) {
    const xs = [], ys = [];
    for (let i = 0; i < p.n; i++) {
      const x = (p.cmax * i) / (p.n - 1);
      xs.push(x);
      ys.push(TRUE_B + TRUE_M * x + Z[i % Z.length] * p.noise);
    }
    const F = fit(xs, ys);
    const k = 3;
    const xu = (p.y0 - F.b) / F.m;
    const sx = (F.sy / F.m) * Math.sqrt(1 / k + 1 / F.n + (p.y0 - F.my) ** 2 / (F.m * F.m * F.sxx));
    const lod = (3.3 * F.sy) / F.m, loq = (10 * F.sy) / F.m;
    const out = xu > p.cmax * 1.0001 || xu < 0;

    const X0 = 60, Y0 = 24, W = 400, H = 262;
    const xMax = Math.max(p.cmax * 1.25, xu * 1.08);
    const yMax = Math.max(TRUE_B + TRUE_M * xMax, p.y0) * 1.1;
    const gx = (x) => X0 + (x / xMax) * W;
    const gy = (y) => Y0 + H - (y / yMax) * H;
    // 신뢰띠 (t ≈ 2.0 근사 대신 자유도별 값)
    const T95 = [0, 12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.20][Math.min(11, F.n - 2)] || 2.2;
    const up = [], dn = [];
    for (let i = 0; i <= 60; i++) {
      const x = (xMax * i) / 60;
      const yh = F.m * x + F.b;
      const s = F.sy * Math.sqrt(1 / F.n + (x - F.mx) ** 2 / F.sxx);
      up.push([gx(x), gy(yh + T95 * s)]);
      dn.push([gx(x), gy(yh - T95 * s)]);
    }
    const band = p.band ? `<polygon points="${[...up, ...dn.reverse()].map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#0F766E" fill-opacity="0.12"/>` : '';
    const dots = xs.map((x, i) => `<circle cx="${gx(x)}" cy="${gy(ys[i])}" r="5" fill="#fff" stroke="#0F766E" stroke-width="2"/>`).join('');
    let ticks = '';
    const st = xMax > 20 ? 5 : 2;
    for (let x = 0; x <= xMax; x += st) ticks += text(gx(x), Y0 + H + 14, x, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let y = 0; y <= yMax; y += 0.2) ticks += text(X0 - 6, gy(y) + 3, y.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 });

    const ux = gx(Math.max(0, xu));
    const svg = stageSvg(`
      <defs><clipPath id="cal5a"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      <g clip-path="url(#cal5a)">
        <rect x="${gx(0)}" y="${Y0}" width="${gx(Math.min(lod, xMax)) - gx(0)}" height="${H}" fill="#DC2626" fill-opacity="0.08"/>
        <rect x="${gx(Math.min(lod, xMax))}" y="${Y0}" width="${Math.max(0, gx(Math.min(loq, xMax)) - gx(Math.min(lod, xMax)))}" height="${H}" fill="#F59E0B" fill-opacity="0.08"/>
        <rect x="${gx(p.cmax)}" y="${Y0}" width="${X0 + W - gx(p.cmax)}" height="${H}" fill="#94A3B8" fill-opacity="0.10"/>
        ${band}
        ${polyline([[gx(0), gy(F.b)], [gx(xMax), gy(F.m * xMax + F.b)]], '#0F766E', 2.4)}
        <line x1="${X0}" y1="${gy(p.y0)}" x2="${ux}" y2="${gy(p.y0)}" stroke="#7C3AED" stroke-dasharray="4 3" stroke-width="1.6"/>
        <line x1="${ux}" y1="${gy(p.y0)}" x2="${ux}" y2="${Y0 + H}" stroke="#7C3AED" stroke-dasharray="4 3" stroke-width="1.6"/>
        ${xu > 0 ? `<rect x="${gx(Math.max(0, xu - 2 * sx))}" y="${Y0 + H - 8}" width="${Math.max(2, gx(xu + 2 * sx) - gx(Math.max(0, xu - 2 * sx)))}" height="8" fill="#7C3AED" fill-opacity="0.35"/>` : ''}
      </g>
      ${dots}
      <circle cx="${ux}" cy="${gy(p.y0)}" r="6" fill="#7C3AED" stroke="#fff" stroke-width="2"/>
      ${axes(X0, Y0, W, H, '농도 (ppm)', '신호 (흡광도)')}${ticks}
      ${lod < xMax * 0.9 ? text(gx(Math.min(lod, xMax)) + 3, Y0 + 14, 'LOD', { size: 9.5, weight: 700, color: '#DC2626' }) : ''}
      ${loq < xMax * 0.9 ? text(gx(Math.min(loq, xMax)) + 3, Y0 + 28, 'LOQ', { size: 9.5, weight: 700, color: '#B45309' }) : ''}
      ${text(gx(p.cmax) + 4, Y0 + H - 14, '검량 범위 밖', { size: 9.5, opacity: 0.7 })}

      <rect x="480" y="24" width="144" height="162" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(492, 44, '회귀 결과', { size: 11, weight: 800 })}
      ${text(492, 64, `y = ${F.m.toFixed(4)}x`, { size: 10.5, mono: true })}
      ${text(492, 80, `    ${F.b >= 0 ? '+' : '−'} ${Math.abs(F.b).toFixed(4)}`, { size: 10.5, mono: true })}
      ${text(492, 100, `R² = ${F.r2.toFixed(5)}`, { size: 10.5, mono: true })}
      ${text(492, 118, `s_y = ${F.sy.toFixed(4)}`, { size: 10.5, mono: true })}
      ${text(492, 138, `LOD = ${lod.toFixed(2)} ppm`, { size: 10.5, mono: true, color: '#DC2626' })}
      ${text(492, 156, `LOQ = ${loq.toFixed(2)} ppm`, { size: 10.5, mono: true, color: '#B45309' })}
      ${text(492, 176, `참 감도 ${TRUE_M}`, { size: 9.5, opacity: 0.6 })}
      <rect x="480" y="198" width="144" height="76" rx="10" fill="${out ? '#FFF1F2' : '#F5F3FF'}" stroke="${out ? '#FECDD3' : '#DDD6FE'}"/>
      ${text(492, 218, '미지 시료', { size: 11, weight: 800, color: '#6D28D9' })}
      ${text(492, 238, `${xu.toFixed(2)} ± ${(2 * sx).toFixed(2)} ppm`, { size: 10.5, mono: true, weight: 700 })}
      ${text(492, 258, out ? '범위 밖: 희석 후 재측정!' : xu < loq ? 'LOQ 미만: 숫자 신뢰 낮음' : '검량 범위 안 ✓', { size: 10, weight: 700, color: out || xu < loq ? '#BE123C' : '#0F766E' })}
    `, 300);

    return {
      cond: `표준 ${p.n}개 (0 ~ ${p.cmax} ppm) · 잡음 σ = ${p.noise.toFixed(3)} · 시료 3회 평균 y₀ = ${p.y0.toFixed(3)}`,
      svg,
      metrics: [
        { label: '시료 농도', value: `${xu.toFixed(2)} ppm`, color: 'indigo' },
        { label: '농도 불확도 (±2s_x)', value: `± ${(2 * sx).toFixed(2)} ppm`, color: 'amber' },
        { label: '결정 계수 R²', value: F.r2.toFixed(4), color: 'teal' },
        { label: '검출 한계 LOD', value: `${lod.toFixed(2)} ppm`, color: 'rose' },
      ],
    };
  },
};
