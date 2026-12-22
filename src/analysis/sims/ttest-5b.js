import { choice, slider, note, stageSvg, polyline, text } from '../../lab-kit/ui.js';

// 5B. 반복 측정의 신뢰 구간과 t-검정 (인증 표준물질 비교)
const TCRIT = {
  90: [6.314, 2.920, 2.353, 2.132, 2.015, 1.943, 1.895, 1.860, 1.833, 1.812, 1.796],
  95: [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201],
  99: [63.657, 9.925, 5.841, 4.604, 4.032, 3.707, 3.499, 3.355, 3.250, 3.169, 3.106],
};
const RAW = [0.9, -1.4, 0.3, 1.6, -0.6, -0.2, 1.1, -1.0, 0.5, -0.8, 1.3, -1.7];
const REF = 10.10; // 인증값 (mg/g)

function lnGamma(z) {
  const g = [76.18009173, -86.50532033, 24.01409824, -1.231739572, 0.001208650974, -0.000005395239385];
  let x = z, y = z, tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.00000000019;
  for (let j = 0; j < 6; j++) ser += g[j] / ++y;
  return -tmp + Math.log((2.506628274631 * ser) / x);
}
const tpdf = (t, v) => Math.exp(lnGamma((v + 1) / 2) - lnGamma(v / 2)) / Math.sqrt(v * Math.PI) * (1 + (t * t) / v) ** (-(v + 1) / 2);

// n개를 골라 평균 0, 표준편차 1로 맞춘 편차
function devs(n) {
  const z = RAW.slice(0, n);
  const m = z.reduce((a, b) => a + b, 0) / n;
  const s = Math.sqrt(z.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1));
  return z.map((v) => (v - m) / s);
}

export default {
  id: '5B',
  code: '5B',
  title: '반복 측정의 신뢰 구간과 t-검정',
  defaults: { n: 5, mean: 10.02, s: 0.06, conf: 95 },
  meta: {
    subtitle: '측정 횟수·평균·표준편차·신뢰 수준을 바꾸며 신뢰 구간 폭과 인증값과의 t-검정 결과가 어떻게 달라지는지 확인',
    tags: ['평균과 표준편차', '신뢰 구간', 't-검정', '계통 오차'],
    presets: [
      { label: '5회 측정, 정확함', values: { n: 5, mean: 10.08, s: 0.06, conf: 95 } },
      { label: '계통 오차 있음', values: { n: 5, mean: 9.95, s: 0.06, conf: 95 } },
      { label: '같은 평균, 12회 측정', values: { n: 12, mean: 10.05, s: 0.06 } },
      { label: '99 % 신뢰 수준', values: { conf: 99 } },
    ],
    summary: [
      '같은 시료를 n번 재면 평균 x̄과 표준편차 s를 얻습니다. 참값이 들어 있을 신뢰 구간은 x̄ ± t·s/√n이고, t는 자유도 n − 1과 신뢰 수준으로 정해집니다. 측정이 적을수록 t가 커서 구간이 넓습니다.',
      '인증 표준물질과 비교할 때는 t_계산 = |x̄ − μ|√n / s를 표의 t_임계와 비교합니다. t_계산 > t_임계이면 차이가 우연이 아니라 계통 오차(방법이나 기기의 치우침)가 있다고 판단합니다.',
      '신뢰 수준을 높이면(95 → 99 %) 구간이 넓어져 "차이 있음" 판정이 어려워집니다. 측정 횟수를 늘리면 s/√n이 줄어 작은 치우침도 찾아낼 수 있습니다.',
    ],
    quizzes: [
      {
        q: '측정 횟수를 4배로 늘리면(s는 같음) 평균의 표준오차 s/√n은?',
        options: ['1/4로 준다', '1/2로 준다', '그대로다'],
        answer: 1,
        exp: '√4 = 2라 표준오차가 절반이 됩니다. 신뢰 구간은 t도 작아져 절반보다 조금 더 좁아집니다.',
      },
      {
        q: 't_계산 = 3.1, 자유도 4, 95 % t_임계 = 2.776일 때 결론은?',
        options: ['차이가 유의하다 (계통 오차 의심)', '차이가 없다', '판단할 수 없다'],
        answer: 0,
        exp: 't_계산 > t_임계이므로 95 % 신뢰 수준에서 평균과 인증값의 차이가 유의합니다.',
      },
      {
        q: '같은 데이터에서 신뢰 수준을 95 %에서 99 %로 올리면?',
        options: ['구간이 좁아진다', '구간이 넓어진다', '평균이 바뀐다'],
        answer: 1,
        exp: '더 확신하려면 더 넓은 범위를 말해야 합니다. t_임계가 커져 구간이 넓어집니다.',
      },
    ],
    guide: {
      axes: ['위 · 측정값 축 (mg/g) 위의 점들과 신뢰 구간 막대', '아래 · t 분포 곡선 (가로축 t, 넓이 = 확률)'],
      points: [
        { title: '신뢰 구간 막대와 인증값 선', see: '청록 막대(x̄ ± t·s/√n)가 보라 세로선(μ)을 덮는지.', means: '덮으면 “차이가 우연일 수 있음”, 막대 밖에 있으면 “계통 오차가 있음”. 아래 t-검정과 같은 결론이 나와요.' },
        { title: '빨간 꼬리 (t_임계 바깥)', see: 't 분포 양 끝의 빨간 넓이와 경계선.', means: '우연만으로 이만큼 벗어날 확률(5 % 또는 1 %)입니다. 자유도가 작을수록 꼬리가 두꺼워 t_임계가 커져요.' },
        { title: 't_계산 화살표의 위치', see: '|x̄ − μ|를 표준오차로 나눈 값이 꼬리 안에 들어가는지.', means: '꼬리 안이면 “차이 있음” 판정. n을 늘리면 같은 차이도 t_계산이 커져 잡아내기 쉬워집니다.' },
      ],
      eqs: [
        { f: 'μ = x̄ ± t·s/√n', terms: [['s', '표준편차 (흩어짐)'], ['s/√n', '평균의 표준오차'], ['t', '자유도 n − 1, 신뢰 수준으로 정해지는 값']], read: '측정을 4배 늘리면 구간 폭이 대략 절반이 됩니다 (t도 조금 줄어 실제로는 더 좁아져요).' },
        { f: 't_계산 = |x̄ − μ|·√n / s', terms: [['μ', '인증값 (참값으로 봄)']], read: '차이를 “평균이 우연히 흔들릴 수 있는 크기”로 나눈 배수입니다. 2~3배를 넘으면 우연으로 보기 어려워요.' },
      ],
      theory: '우연 오차는 반복할수록 평균에서 상쇄되지만, 계통 오차(잘못 보정된 기기, 방법의 치우침)는 반복해도 사라지지 않습니다. 인증 표준물질로 t-검정을 하는 것은 내 방법에 계통 오차가 있는지 확인하는 표준 절차입니다.',
    },
  },

  controls(p) {
    return `
      ${slider('n', '측정 횟수 n', { min: 2, max: 12, step: 1, value: p.n, unit: '회' })}
      ${slider('mean', '측정 평균 x̄', { min: 9.80, max: 10.40, step: 0.005, value: p.mean, fmt: (v) => `${v.toFixed(3)} mg/g` })}
      ${slider('s', '표준편차 s', { min: 0.01, max: 0.25, step: 0.005, value: p.s, fmt: (v) => `${v.toFixed(3)} mg/g` })}
      ${choice('conf', '신뢰 수준', [{ value: 90, label: '90 %' }, { value: 95, label: '95 %' }, { value: 99, label: '99 %' }], p.conf, 3)}
      ${note(`인증 표준물질의 값 μ = ${REF.toFixed(2)} mg/g과 내 측정이 같은지 검정해요.`, 'teal')}
    `;
  },

  render(p) {
    const df = p.n - 1;
    const tc = TCRIT[p.conf][df - 1];
    const se = p.s / Math.sqrt(p.n);
    const half = tc * se;
    const tcalc = Math.abs(p.mean - REF) / se;
    const sig = tcalc > tc;
    const xs = devs(p.n).map((z) => p.mean + z * p.s);

    // 위: 수직선 위 측정값과 신뢰 구간
    const X0 = 50, W = 560;
    const lo = 9.4, hi = 10.8;
    const gx = (v) => X0 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * W;
    let ticks = '';
    for (let v = 9.4; v <= 10.801; v += 0.2) ticks += `<line x1="${gx(v)}" y1="118" x2="${gx(v)}" y2="123" stroke="currentColor" stroke-opacity="0.5"/>${text(gx(v), 136, v.toFixed(1), { size: 9.5, anchor: 'middle', opacity: 0.7 })}`;
    const dots = xs.map((v, i) => `<circle cx="${gx(v)}" cy="${60 - (i % 3) * 11}" r="5" fill="#0EA5E9" fill-opacity="0.85" stroke="#fff"/>`).join('');
    const top = `
      ${text(X0, 16, `측정값 ${p.n}개와 ${p.conf} % 신뢰 구간`, { size: 11.5, weight: 800 })}
      <line x1="${X0}" y1="118" x2="${X0 + W}" y2="118" stroke="currentColor" stroke-opacity="0.55"/>
      ${ticks}
      ${dots}
      <rect x="${gx(p.mean - half)}" y="82" width="${Math.max(2, gx(p.mean + half) - gx(p.mean - half))}" height="22" rx="5" fill="${sig ? '#FEE2E2' : '#CCFBF1'}" stroke="${sig ? '#DC2626' : '#0F766E'}" stroke-width="1.5"/>
      <line x1="${gx(p.mean)}" y1="76" x2="${gx(p.mean)}" y2="110" stroke="#0F172A" stroke-width="2"/>
      ${text(gx(p.mean), 74, `x̄ = ${p.mean.toFixed(3)}`, { size: 10, weight: 700, anchor: 'middle' })}
      <line x1="${gx(REF)}" y1="26" x2="${gx(REF)}" y2="118" stroke="#7C3AED" stroke-width="2" stroke-dasharray="5 3"/>
      ${text(gx(REF) + 5, 34, `인증값 μ = ${REF.toFixed(2)}`, { size: 10, weight: 700, color: '#7C3AED' })}
      ${text(X0 + W, 150, 'mg/g', { size: 9.5, anchor: 'end', opacity: 0.7 })}
    `;

    // 아래: t 분포
    const GX = 60, GY = 170, GW = 360, GH = 140;
    const tmax = Math.max(5, Math.min(12, tcalc * 1.15, tc * 1.6));
    const tx = (t) => GX + ((t + tmax) / (2 * tmax)) * GW;
    const pmax = tpdf(0, Math.max(df, 1)) * 1.1;
    const ty = (y) => GY + GH - (y / pmax) * GH;
    const curve = [];
    for (let i = 0; i <= 200; i++) { const t = -tmax + (2 * tmax * i) / 200; curve.push([tx(t), ty(tpdf(t, df))]); }
    const tailPoly = (a, b) => {
      const pts = [[tx(a), GY + GH]];
      for (let i = 0; i <= 40; i++) { const t = a + ((b - a) * i) / 40; pts.push([tx(t), ty(tpdf(t, df))]); }
      pts.push([tx(b), GY + GH]);
      return `<polygon points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#DC2626" fill-opacity="0.22"/>`;
    };
    const tcClamp = Math.min(tc, tmax);
    const tcalcX = tx(Math.min(tcalc, tmax));
    const bottom = `
      ${text(GX, GY - 10, `t 분포 (자유도 ${df})`, { size: 11.5, weight: 800 })}
      ${tc < tmax ? tailPoly(tc, tmax) + tailPoly(-tmax, -tc) : ''}
      ${polyline(curve, '#334155', 2)}
      <line x1="${GX}" y1="${GY + GH}" x2="${GX + GW}" y2="${GY + GH}" stroke="currentColor" stroke-opacity="0.55"/>
      <line x1="${tx(tcClamp)}" y1="${GY + 10}" x2="${tx(tcClamp)}" y2="${GY + GH}" stroke="#DC2626" stroke-dasharray="3 3"/>
      ${text(tx(tcClamp) + 3, GY + 20, `t_임계 = ${tc.toFixed(2)}`, { size: 10, weight: 700, color: '#DC2626' })}
      <line x1="${tcalcX}" y1="${GY}" x2="${tcalcX}" y2="${GY + GH}" stroke="${sig ? '#DC2626' : '#0F766E'}" stroke-width="2.4"/>
      <circle cx="${tcalcX}" cy="${GY + GH}" r="5" fill="${sig ? '#DC2626' : '#0F766E'}"/>
      ${text(tcalcX + (tcalcX > GX + GW - 80 ? -4 : 4), GY + GH - 8, `t_계산 = ${tcalc.toFixed(2)}${tcalc > tmax ? ' →' : ''}`, { size: 10, weight: 800, color: sig ? '#DC2626' : '#0F766E', anchor: tcalcX > GX + GW - 80 ? 'end' : 'start' })}
      ${[-tmax, 0, tmax].map((t) => text(tx(t), GY + GH + 14, t.toFixed(t === 0 ? 0 : 1), { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${text(GX + GW / 2, GY + GH + 30, '빨간 꼬리 넓이 = 유의 수준 (우연히 이만큼 벗어날 확률)', { size: 9.5, anchor: 'middle', opacity: 0.75 })}

      <rect x="452" y="${GY - 4}" width="172" height="${GH + 10}" rx="10" fill="${sig ? '#FFF1F2' : '#F0FDFA'}" stroke="${sig ? '#FECDD3' : '#99F6E4'}"/>
      ${text(466, GY + 18, '판정', { size: 11, weight: 800 })}
      ${text(466, GY + 42, sig ? '차이 있음' : '차이 없음', { size: 16, weight: 800, color: sig ? '#BE123C' : '#0F766E' })}
      ${text(466, GY + 64, sig ? '계통 오차를 의심해요' : '우연 오차로 설명돼요', { size: 10.5, weight: 700, color: sig ? '#BE123C' : '#0F766E' })}
      ${text(466, GY + 88, `|x̄ − μ| = ${Math.abs(p.mean - REF).toFixed(3)}`, { size: 10, mono: true })}
      ${text(466, GY + 106, `s/√n = ${se.toFixed(4)}`, { size: 10, mono: true })}
      ${text(466, GY + 124, `t_계산 ${sig ? '>' : '≤'} t_임계`, { size: 10.5, mono: true, weight: 700 })}
    `;

    const svg = stageSvg(`${top}${bottom}`, 340);
    return {
      cond: `n = ${p.n} · x̄ = ${p.mean.toFixed(3)} · s = ${p.s.toFixed(3)} mg/g · 신뢰 수준 ${p.conf} %`,
      svg,
      metrics: [
        { label: `${p.conf} % 신뢰 구간`, value: `${p.mean.toFixed(3)} ± ${half.toFixed(3)}`, color: 'teal', small: true },
        { label: '평균의 표준오차 s/√n', value: se.toFixed(4), color: 'sky' },
        { label: 't_계산 / t_임계', value: `${tcalc.toFixed(2)} / ${tc.toFixed(2)}`, color: 'amber' },
        { label: '판정', value: sig ? '유의한 차이' : '차이 없음', color: sig ? 'rose' : 'teal' },
      ],
    };
  },
};
