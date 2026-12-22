import { choice, slider, toggle, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 2A. 맥스웰-볼츠만 속력 분포
const R = 8.314;
const GASES = {
  H2: { label: 'H₂ (2)', M: 2.016, color: '#0EA5E9' },
  He: { label: 'He (4)', M: 4.003, color: '#7C3AED' },
  N2: { label: 'N₂ (28)', M: 28.01, color: '#0F766E' },
  O2: { label: 'O₂ (32)', M: 32.0, color: '#DC2626' },
  CO2: { label: 'CO₂ (44)', M: 44.01, color: '#B45309' },
  Xe: { label: 'Xe (131)', M: 131.3, color: '#475569' },
};

const vp = (T, M) => Math.sqrt((2 * R * T) / (M / 1000));
const f = (v, T, M) => { const a = vp(T, M); const x = v / a; return (4 / Math.sqrt(Math.PI)) * (x * x / a) * Math.exp(-x * x); };
function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}
// v 이상인 분자의 비율
const tailX = (x) => 1 - erf(x) + (2 / Math.sqrt(Math.PI)) * x * Math.exp(-x * x);
const tail = (v, T, M) => tailX(v / vp(T, M));

// 상자 속 분자 40개: 분포의 분위수에서 고른 속력 (v / vp 단위)
const N = 40;
const QUANT = (() => {
  const out = [];
  for (let i = 0; i < N; i++) {
    const target = 1 - (i + 0.5) / N; // tail 비율
    let lo = 0, hi = 5;
    for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (tailX(m) > target) lo = m; else hi = m; }
    out.push((lo + hi) / 2);
  }
  return out;
})();

export default {
  id: '2A',
  code: '2A',
  title: '맥스웰-볼츠만 속력 분포',
  animated: true,
  defaults: { gas: 'N2', T: 300, vmin: 1000, ref: true },
  meta: {
    subtitle: '온도와 몰질량을 바꾸며 속력 분포의 모양, 세 가지 특성 속력, 문턱 속력을 넘는 분자 비율 확인',
    tags: ['속력 분포', 'v_p < v_avg < v_rms', '분포 꼬리', '반응 속도와 온도'],
    presets: [
      { label: '실온 N₂', values: { gas: 'N2', T: 300, vmin: 1000 } },
      { label: '불꽃 속 N₂ (1500 K)', values: { gas: 'N2', T: 1500, vmin: 1000 } },
      { label: '가벼운 H₂', values: { gas: 'H2', T: 300, vmin: 3000 } },
      { label: '무거운 Xe', values: { gas: 'Xe', T: 300, vmin: 400 } },
    ],
    summary: [
      '기체 분자의 속력은 f(v) = 4π(M/2πRT)^{3/2} v² e^{−Mv²/2RT}로 퍼져 있습니다. v²는 빠른 속력일수록 방향이 많다는 뜻이고, 지수 항은 큰 운동에너지일수록 드물다는 볼츠만 인자입니다.',
      '특성 속력은 v_p = √(2RT/M) < v_avg = √(8RT/πM) < v_rms = √(3RT/M) 순서입니다. 온도가 높거나 분자가 가벼우면 곡선이 오른쪽으로 납작하게 퍼지고, 넓이는 언제나 1입니다.',
      '반응은 문턱 에너지를 넘는 빠른 분자(분포 꼬리)가 일으킵니다. 꼬리 비율은 온도에 지수적으로 민감해서 온도를 조금만 올려도 반응 속도가 크게 늘어납니다.',
    ],
    quizzes: [
      {
        q: '같은 온도에서 He(4)와 CO₂(44)의 분포를 비교하면?',
        options: ['CO₂의 v_p가 더 크다', 'He의 v_p가 √11배 크고 곡선은 더 낮고 넓다', '두 곡선 아래 넓이가 다르다'],
        answer: 1,
        exp: 'v_p ∝ 1/√M이라 He가 √(44/4) ≈ 3.3배 빠릅니다. 넓이는 1로 같아서 넓게 퍼진 만큼 봉우리는 낮아집니다.',
      },
      {
        q: '같은 온도의 두 기체에서 같은 값은?',
        options: ['v_rms', '분자 하나의 평균 병진 운동에너지 (3/2)kT', '최빈 속력'],
        answer: 1,
        exp: '평균 병진 운동에너지는 (3/2)kT로 온도만으로 정해집니다. 그래서 무거운 분자는 더 느립니다.',
      },
      {
        q: 'T를 300 K에서 330 K로 10 % 올렸을 때 문턱 속력을 넘는 분자 비율은?',
        options: ['정확히 10 % 늘어난다', '문턱이 꼬리 쪽이면 10 %보다 훨씬 크게 늘어난다', '줄어든다'],
        answer: 1,
        exp: '꼬리 비율은 대략 e^{−E_a/RT}처럼 변해 온도에 지수적으로 민감합니다. 시뮬레이션에서 비율 변화를 확인해 보세요.',
      },
    ],
  },

  controls(p) {
    const g = GASES[p.gas];
    return `
      ${choice('gas', '기체 (몰질량 g/mol)', Object.entries(GASES).map(([k, v]) => ({ value: k, label: v.label })), p.gas, 3)}
      ${slider('T', '온도 T', { min: 100, max: 2000, step: 10, value: p.T, unit: 'K' })}
      ${slider('vmin', '문턱 속력 v_min (반응에 필요한 속력)', { min: 100, max: Math.round(vp(2000, g.M) * 2.2 / 100) * 100, step: 50, value: p.vmin, unit: 'm/s' })}
      ${toggle('ref', '300 K 곡선 함께 보기', p.ref)}
      ${note('오른쪽 상자의 분자 40개는 이 분포를 그대로 따릅니다. 빨간 분자는 문턱 속력보다 빠른 분자예요.', 'teal')}
    `;
  },

  render(p, t = 0) {
    const g = GASES[p.gas];
    const M = g.M;
    const a = vp(p.T, M);
    const vavg = Math.sqrt((8 * R * p.T) / (Math.PI * M / 1000));
    const vrms = Math.sqrt((3 * R * p.T) / (M / 1000));
    const frac = tail(p.vmin, p.T, M);
    const frac300 = tail(p.vmin, 300, M);

    const X0 = 60, Y0 = 26, W = 360, H = 260;
    const vMax = vp(Math.max(p.T, 400), M) * 3.2;
    const Tlow = p.ref ? Math.min(p.T, 300) : p.T;
    const fMax = f(vp(Tlow, M), Tlow, M) * 1.12;
    const gx = (v) => X0 + (v / vMax) * W;
    const gy = (y) => Y0 + H - Math.min(1.08, y / fMax) * H;
    const curve = (T) => { const out = []; for (let i = 0; i <= 200; i++) { const v = (vMax * i) / 200; out.push([gx(v), gy(f(v, T, M))]); } return out; };
    const cur = curve(p.T);
    const tailPts = cur.filter(([x]) => x >= gx(p.vmin));
    const tailPoly = tailPts.length ? `<polygon points="${[[gx(p.vmin), Y0 + H], ...tailPts, [gx(vMax), Y0 + H]].map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="#DC2626" fill-opacity="0.18"/>` : '';
    const mark = (v, label, color, dy) => `<line x1="${gx(v)}" y1="${gy(f(v, p.T, M))}" x2="${gx(v)}" y2="${Y0 + H}" stroke="${color}" stroke-dasharray="3 3"/>${text(gx(v) + 3, gy(f(v, p.T, M)) - 6 - dy, label, { size: 10, weight: 700, color })}`;
    let ticks = '';
    const step = vMax > 12000 ? 4000 : vMax > 6000 ? 2000 : vMax > 3000 ? 1000 : vMax > 1500 ? 500 : 250;
    for (let v = 0; v <= vMax; v += step) ticks += text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 });

    // 상자 속 분자
    const BX = 450, BY = 34, BW = 170, BH = 170;
    const speedScale = 26 / vp(300, 28.01); // 화면 속도: 실온 N₂의 v_p가 26 px/s
    let mol = '';
    QUANT.forEach((x, i) => {
      const v = x * a;
      const ang = i * 2.399;
      const sp = v * speedScale;
      const bounce = (x0, d, L) => { let u = (x0 + d) % (2 * L); if (u < 0) u += 2 * L; return u > L ? 2 * L - u : u; };
      const px = BX + 5 + bounce(((i * 53) % 160), Math.cos(ang) * sp * t, BW - 10);
      const py = BY + 5 + bounce(((i * 97) % 160), Math.sin(ang) * sp * t, BH - 10);
      const fast = v >= p.vmin;
      mol += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${fast ? 4 : 3.2}" fill="${fast ? '#DC2626' : g.color}" fill-opacity="${fast ? 1 : 0.75}"/>`;
    });
    const nFast = QUANT.filter((x) => x * a >= p.vmin).length;

    const svg = stageSvg(`
      ${p.ref && p.T !== 300 ? polyline(curve(300), '#94A3B8', 1.6, '5 4') + text(gx(vp(300, M)) + 4, gy(f(vp(300, M), 300, M)) - 6, '300 K', { size: 9.5, opacity: 0.7 }) : ''}
      ${tailPoly}
      ${polyline(cur, g.color, 2.8)}
      ${axes(X0, Y0, W, H, '속력 v (m/s)', '확률 밀도 f(v)')}${ticks}
      ${mark(a, 'v_p', '#0F766E', 16)}${mark(vavg, 'v_avg', '#B45309', 4)}${mark(vrms, 'v_rms', '#7C3AED', -8)}
      <line x1="${gx(Math.min(p.vmin, vMax))}" y1="${Y0}" x2="${gx(Math.min(p.vmin, vMax))}" y2="${Y0 + H}" stroke="#DC2626" stroke-width="1.6"/>
      ${text(Math.min(gx(p.vmin) + 4, X0 + W - 110), Y0 + 12, `v ≥ ${p.vmin}: ${(frac * 100).toFixed(frac < 0.01 ? 3 : 1)} %`, { size: 10.5, weight: 800, color: '#DC2626' })}

      ${text(BX, BY - 12, `상자 속 ${g.label.split(' ')[0]} 분자 ${N}개`, { size: 11, weight: 800 })}
      <rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="8" fill="#fff" stroke="#334155" stroke-width="1.6"/>
      ${mol}
      <rect x="${BX}" y="${BY + BH + 12}" width="${BW}" height="26" rx="8" fill="#FEF2F2" stroke="#FECACA"/>
      ${text(BX + BW / 2, BY + BH + 29, `빠른 분자 ${nFast} / ${N}개`, { size: 11, weight: 800, anchor: 'middle', color: '#DC2626' })}
      ${text(BX, BY + BH + 60, `평균 운동에너지 (3/2)RT`, { size: 10, opacity: 0.8 })}
      ${text(BX, BY + BH + 76, `= ${((1.5 * R * p.T) / 1000).toFixed(2)} kJ/mol`, { size: 10.5, mono: true, weight: 700 })}
      ${text(BX, BY + BH + 96, `300 K일 때 꼬리: ${(frac300 * 100).toFixed(frac300 < 0.01 ? 3 : 1)} %`, { size: 10, opacity: 0.8 })}
    `, 340);

    return {
      cond: `${g.label.split(' ')[0]} · M = ${M} g/mol · T = ${p.T} K`,
      svg,
      metrics: [
        { label: '최빈 속력 v_p', value: `${a.toFixed(0)} m/s`, color: 'teal' },
        { label: '평균 속력 v_avg', value: `${vavg.toFixed(0)} m/s`, color: 'amber' },
        { label: '제곱평균근 v_rms', value: `${vrms.toFixed(0)} m/s`, color: 'indigo' },
        { label: '문턱 넘는 비율', value: `${(frac * 100).toFixed(frac < 0.01 ? 3 : 2)} %`, color: 'rose' },
      ],
    };
  },
};
