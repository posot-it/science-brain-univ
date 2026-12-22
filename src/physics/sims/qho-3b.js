import { choice, slider, toggle, note, stageSvg, polyline, text } from '../../lab-kit/ui.js';

// 3B. 양자 조화 진동자와 터널링
const HBAR = 1.054572e-34, CL = 2.99792e10, AMU = 1.660539e-27, NA = 6.02214e23, HP = 6.62607e-34;
const MOLS = {
  H2: { label: 'H₂', k: 575, mu: 0.504 },
  HCl: { label: 'HCl', k: 516, mu: 0.9796 },
  CO: { label: 'CO', k: 1902, mu: 6.856 },
  I2: { label: 'I₂', k: 172, mu: 63.45 },
};

function hermite(v, x) {
  let h0 = 1, h1 = 2 * x;
  if (v === 0) return h0;
  for (let k = 1; k < v; k++) { const h2 = 2 * x * h1 - 2 * k * h0; h0 = h1; h1 = h2; }
  return h1;
}
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
// 무차원 ξ에서 정규화된 ψ_v
const psi = (v, xi) => (1 / Math.sqrt(2 ** v * fact(v) * Math.sqrt(Math.PI))) * hermite(v, xi) * Math.exp(-xi * xi / 2);
// 고전적 금지 영역(|ξ| > √(2v+1))에 있을 확률
function outside(v) {
  const xt = Math.sqrt(2 * v + 1);
  let s = 0;
  const dx = 0.002;
  for (let x = xt; x < xt + 8; x += dx) s += psi(v, x) ** 2 * dx;
  return 2 * s;
}

export default {
  id: '3B',
  code: '3B',
  title: '양자 조화 진동자와 터널링',
  animated: true,
  defaults: { mol: 'HCl', v: 0, show: 'prob', classic: true },
  meta: {
    subtitle: '진동 양자수와 분자를 바꾸며 등간격 준위, 파동함수 모양, 고전적으로 갈 수 없는 영역에 스며든 확률 확인',
    tags: ['E_v = (v + ½)hν', '영점 진동', '고전적 전환점', '터널링 확률'],
    presets: [
      { label: 'HCl 바닥 상태', values: { mol: 'HCl', v: 0, show: 'prob' } },
      { label: 'v = 1 파동함수', values: { v: 1, show: 'psi' } },
      { label: 'v = 5 (고전 극한)', values: { v: 5, show: 'prob', classic: true } },
      { label: '무거운 I₂', values: { mol: 'I2', v: 0 } },
    ],
    summary: [
      '결합 길이가 평형에서 조금 벗어나면 퍼텐셜은 포물선 V = ½k x²로 근사됩니다. 슈뢰딩거 식을 풀면 에너지가 E_v = (v + ½)hν로 같은 간격 hν마다 놓이고, ν = (1/2π)√(k/μ)입니다.',
      'v = 0에서도 ½hν의 영점 진동 에너지가 남아 분자는 0 K에서도 멈추지 않습니다. 바닥 상태 확률은 가운데(x = 0)가 가장 크지만, 고전 진동자는 양 끝(전환점)에서 가장 오래 머뭅니다.',
      '양자 파동함수는 E < V인 고전적 금지 영역에도 지수적으로 스며듭니다 (v = 0에서 약 16 %). v가 커질수록 양자 확률은 고전 분포에 가까워집니다 (대응 원리).',
    ],
    quizzes: [
      {
        q: '바닥 상태(v = 0)에서 원자를 찾을 확률이 가장 큰 곳은?',
        options: ['평형 위치 x = 0', '고전적 전환점 x = ±x_t', '금지 영역 바깥'],
        answer: 0,
        exp: 'ψ₀는 가우스 함수라 가운데에서 최대입니다. 고전 진동자가 끝에서 오래 머무는 것과 반대예요.',
      },
      {
        q: 'H₂를 D₂로 바꾸면 진동수는? (힘 상수는 같음)',
        options: ['√2배 커진다', '1/√2배로 작아진다', '그대로다'],
        answer: 1,
        exp: 'ν ∝ √(k/μ)이고 D₂의 환산 질량이 2배라 진동수가 1/√2배가 됩니다. 동위원소 효과입니다.',
      },
      {
        q: 'v가 커질수록 금지 영역에 있을 확률은?',
        options: ['커진다', '작아진다', '항상 16 %로 같다'],
        answer: 1,
        exp: '조금씩 줄어듭니다 (v = 0: 15.8 %, v = 5: 약 7.4 %). 시뮬레이션 지표로 확인해 보세요.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('mol', '분자 (힘 상수 k, 환산 질량 μ)', Object.entries(MOLS).map(([k, m]) => ({ value: k, label: m.label })), p.mol, 4)}
      ${slider('v', '진동 양자수 v', { min: 0, max: 6, step: 1, value: p.v })}
      ${choice('show', '그림', [{ value: 'psi', label: '파동함수 ψ_v' }, { value: 'prob', label: '확률밀도 |ψ_v|²' }], p.show, 2)}
      ${toggle('classic', '고전 진동자 확률 겹쳐 보기', p.classic)}
      ${note(`${MOLS[p.mol].label}: k = ${MOLS[p.mol].k} N/m, μ = ${MOLS[p.mol].mu} u`, 'teal')}
    `;
  },

  render(p, t = 0) {
    const m = MOLS[p.mol];
    const mu = m.mu * AMU;
    const omega = Math.sqrt(m.k / mu);
    const nu = omega / (2 * Math.PI) / CL; // cm⁻¹
    const alpha = Math.sqrt((mu * omega) / HBAR); // 1/m
    const v = p.v;
    const xt = Math.sqrt(2 * v + 1); // ξ 단위 전환점
    const xtPm = (xt / alpha) * 1e12;
    const pOut = outside(v);
    const EvKJ = (v + 0.5) * HP * omega / (2 * Math.PI) * NA / 1000;

    const X0 = 40, W = 430, Y0 = 30, H = 280;
    const XI = 5; // ξ 범위 ±5
    const gx = (xi) => X0 + ((xi + XI) / (2 * XI)) * W;
    const eMax = 7.5; // ħω 단위
    const gy = (e) => Y0 + H - (e / eMax) * H;
    // 포물선 V = ξ²/2 (ħω 단위)
    const para = [];
    for (let i = 0; i <= 200; i++) { const xi = -XI + (2 * XI * i) / 200; para.push([gx(xi), gy((xi * xi) / 2)]); }
    let levels = '';
    for (let k = 0; k <= 6; k++) {
      const e = k + 0.5;
      const xk = Math.sqrt(2 * k + 1);
      levels += `<line x1="${gx(-xk)}" y1="${gy(e)}" x2="${gx(xk)}" y2="${gy(e)}" stroke="${k === v ? '#0F766E' : '#CBD5E1'}" stroke-width="${k === v ? 2 : 1}"/>`;
      levels += text(X0 + W + 6, gy(e) + 3, `v=${k}`, { size: 9.5, opacity: k === v ? 1 : 0.6, weight: k === v ? 800 : 500 });
    }
    // 파동
    const base = gy(v + 0.5);
    const scale = 70;
    const wpts = [];
    const fill = [];
    for (let i = 0; i <= 300; i++) {
      const xi = -XI + (2 * XI * i) / 300;
      const y = psi(v, xi);
      const val = p.show === 'psi' ? y : y * y * 1.8;
      wpts.push([gx(xi), base - val * scale]);
      if (Math.abs(xi) > xt) fill.push([gx(xi), base - val * scale]);
    }
    const forbid = (sign) => {
      const seg = wpts.filter(([x]) => (sign < 0 ? x < gx(-xt) : x > gx(xt)));
      if (!seg.length) return '';
      const a = sign < 0 ? [[seg[0][0], base], ...seg, [gx(-xt), base]] : [[gx(xt), base], ...seg, [seg[seg.length - 1][0], base]];
      return `<polygon points="${a.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="#DC2626" fill-opacity="0.28"/>`;
    };
    // 고전 확률 P(ξ) = 1/(π√(xt² − ξ²))
    let classic = '';
    if (p.classic && p.show === 'prob') {
      const cp = [];
      for (let i = 1; i < 200; i++) { const xi = -xt + (2 * xt * i) / 200; cp.push([gx(xi), base - Math.min(1.2, 1 / (Math.PI * Math.sqrt(xt * xt - xi * xi))) * 1.8 * scale]); }
      classic = polyline(cp, '#7C3AED', 1.6, '4 3');
    }
    // 고전 공 (전환점 사이 왕복)
    const ballXi = xt * Math.cos(t * 2.2);
    const ball = `<circle cx="${gx(ballXi)}" cy="${gy((ballXi * ballXi) / 2) - 7}" r="6" fill="#F59E0B" stroke="#fff" stroke-width="1.5"/>`;

    // 오른쪽 정보 상자
    const IX = 516;
    const info = `
      <rect x="${IX - 8}" y="30" width="128" height="150" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(IX, 50, `${m.label} 진동`, { size: 11, weight: 800 })}
      ${text(IX, 70, `ν̃ = ${nu.toFixed(0)} cm⁻¹`, { size: 10.5, mono: true })}
      ${text(IX, 88, `간격 hν 일정`, { size: 10, opacity: 0.8 })}
      ${text(IX, 106, `영점 ½hν =`, { size: 10, opacity: 0.8 })}
      ${text(IX, 122, `${(0.5 * HP * omega / (2 * Math.PI) * NA / 1000).toFixed(2)} kJ/mol`, { size: 10.5, mono: true })}
      ${text(IX, 142, `전환점 ±${xtPm.toFixed(1)} pm`, { size: 10.5, mono: true })}
      ${text(IX, 166, '빨강: 금지 영역', { size: 10, weight: 700, color: '#DC2626' })}
      <rect x="${IX - 8}" y="192" width="128" height="70" rx="10" fill="#FFFBEB" stroke="#FDE68A"/>
      ${text(IX, 212, '주황 공 = 고전 진동자', { size: 10, weight: 700, color: '#B45309' })}
      ${text(IX, 230, '전환점에서 멈췄다', { size: 10, opacity: 0.8 })}
      ${text(IX, 246, '되돌아옵니다', { size: 10, opacity: 0.8 })}
    `;

    const svg = stageSvg(`
      <defs><clipPath id="qho3b"><rect x="${X0}" y="${Y0 - 8}" width="${W}" height="${H + 8}"/></clipPath></defs>
      <g clip-path="url(#qho3b)">
        <rect x="${X0}" y="${Y0 - 20}" width="${gx(-xt) - X0}" height="${H + 20}" fill="#FEF2F2" fill-opacity="0.7"/>
        <rect x="${gx(xt)}" y="${Y0 - 20}" width="${X0 + W - gx(xt)}" height="${H + 20}" fill="#FEF2F2" fill-opacity="0.7"/>
        ${levels}${polyline(para, '#334155', 2)}
        ${forbid(-1)}${forbid(1)}
        ${classic}
        ${polyline(wpts, p.show === 'psi' ? '#0F766E' : '#4F46E5', 2.6)}
        ${ball}
      </g>
      <line x1="${gx(-xt)}" y1="${Y0 - 10}" x2="${gx(-xt)}" y2="${Y0 + H}" stroke="#DC2626" stroke-dasharray="3 3"/>
      <line x1="${gx(xt)}" y1="${Y0 - 10}" x2="${gx(xt)}" y2="${Y0 + H}" stroke="#DC2626" stroke-dasharray="3 3"/>
      <line x1="${X0}" y1="${Y0 + H}" x2="${X0 + W}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.55"/>
      ${text(gx(0), Y0 + H + 16, 'x = 0 (평형 결합 길이)', { size: 10, anchor: 'middle', opacity: 0.75 })}
      ${text(X0, Y0 + H + 16, `−${(XI / alpha * 1e12).toFixed(0)} pm`, { size: 9.5, opacity: 0.6 })}
      ${text(X0 + W, Y0 + H + 16, `+${(XI / alpha * 1e12).toFixed(0)} pm`, { size: 9.5, anchor: 'end', opacity: 0.6 })}
      ${text(X0, 14, 'V(x) = ½kx²와 진동 준위', { size: 11, weight: 800 })}
      ${info}
    `, 340);

    return {
      cond: `${m.label} · v = ${v} · ν̃ = ${nu.toFixed(0)} cm⁻¹`,
      svg,
      metrics: [
        { label: `E_${v} = (v + ½)hν`, value: `${EvKJ.toFixed(2)} kJ/mol`, color: 'teal' },
        { label: '진동 파수 ν̃', value: `${nu.toFixed(0)} cm⁻¹`, color: 'indigo' },
        { label: '고전적 전환점', value: `±${xtPm.toFixed(1)} pm`, color: 'amber' },
        { label: '금지 영역 확률', value: `${(pOut * 100).toFixed(1)} %`, color: 'rose' },
      ],
    };
  },
};
