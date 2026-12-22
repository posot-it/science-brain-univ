import { slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 3B. 기체 크로마토그래피 승온 분석 (비극성 모세관 컬럼, n-알케인)
// k(T) = exp[(ΔH/R)(1/T − 1/T*)],  T*: k = 1이 되는 온도
const ALKANES = [6, 8, 10, 12, 14].map((n, i) => {
  const Tb = [69, 126, 174, 216, 254][i];
  return { n, name: `C${n}`, Tb, H: 30000 + 3100 * (n - 6), Ts: Tb + 20 + 273.15, col: ['#0F766E', '#0284C7', '#4F46E5', '#DB2777', '#D97706'][i] };
});
const R = 8.314, N_PLATES = 25000, T_LIMIT = 40;

const kAt = (a, Tc) => Math.exp((a.H / R) * (1 / (Tc + 273.15) - 1 / a.Ts));

function simulate(p) {
  const t0 = 1.6 / p.flow; // min (He 유속 1.0 mL/min → 1.6 min)
  const Tof = (t) => Math.min(p.Tf, p.T0 + p.ramp * Math.max(0, t - p.hold));
  const dt = 0.01;
  return {
    t0,
    Tof,
    peaks: ALKANES.map((a) => {
      let z = 0, t = 0;
      while (z < 1 && t < T_LIMIT * 3) { z += dt / (t0 * (1 + kAt(a, Tof(t)))); t += dt; }
      const kE = kAt(a, Tof(t));
      const sigma = (t0 * (1 + kE)) / Math.sqrt(N_PLATES);
      return { ...a, tR: t, kE, sigma, Telute: Tof(t) };
    }),
  };
}

export default {
  id: '3B',
  code: '3B',
  title: '기체 크로마토그래피 (GC) 승온 분석',
  defaults: { T0: 60, ramp: 15, hold: 1, Tf: 260, flow: 1.0 },
  meta: {
    subtitle: 'C6~C14 n-알케인 혼합물을 비극성 컬럼에 넣고 오븐 처음 온도와 승온 속도를 바꿔, 낮은 끓는점과 높은 끓는점 성분을 모두 좋은 모양으로 꺼내는 조건을 찾습니다.',
    tags: ['일반 용리 문제', '승온 프로그램', '끓는점 순서', 'FID'],
    presets: [
      { label: '등온 60 °C', values: { ramp: 0, T0: 60 } },
      { label: '등온 180 °C', values: { ramp: 0, T0: 180 } },
      { label: '승온 15 °C/min', values: { T0: 60, ramp: 15, hold: 1 } },
      { label: '빠른 승온 40 °C/min', values: { T0: 60, ramp: 40 } },
    ],
    summary: [
      'GC의 이동상(He)은 시료와 상호작용하지 않으므로 머무름은 오직 온도와 분석물의 증기압이 정합니다. 비극성 컬럼에서 n-알케인은 끓는점 순서대로 나옵니다.',
      '낮은 온도로 등온 분석하면 앞 성분은 잘 갈라지지만 끓는점 높은 성분이 너무 늦고 넓게 나오며, 높은 온도로 등온하면 뒤는 빨라져도 앞 성분들이 한데 몰려 겹칩니다. 이것이 일반 용리 문제입니다.',
      '오븐 온도를 시간에 따라 올리면(승온) 각 성분이 자기 증기압이 충분해지는 온도에서 차례로 출발해, 봉우리 간격이 고르고 폭이 비슷해집니다. LC의 기울기 용리와 같은 역할입니다.',
    ],
    quizzes: [
      {
        q: '등온 60 °C에서 C14 봉우리가 거의 안 나오는 이유는?',
        options: ['C14가 검출기에 안 보여서', '증기압이 너무 낮아 k가 수천에 이르러 아주 늦게, 넓게 나오기 때문', '운반 기체가 부족해서'],
        answer: 1,
        exp: 'k가 크면 t_R = t₀(1 + k)가 길어지고 봉우리 폭도 (1 + k)에 비례해 넓어져 바탕선에 묻힙니다.',
      },
      {
        q: '승온 속도를 너무 빠르게(40 °C/min) 하면?',
        options: ['분석은 빨라지지만 앞쪽 성분끼리 분리능이 떨어진다', '분리능이 무한히 좋아진다', '끓는점 순서가 거꾸로 된다'],
        answer: 0,
        exp: '모든 성분이 금방 뜨거운 오븐 속에서 같이 달려 나가 간격이 좁아집니다. 속도와 분리 사이에서 타협이 필요해요.',
      },
      {
        q: 'GC에서 승온 프로그램과 같은 역할을 하는 HPLC 기법은?',
        options: ['등용매 용리', '기울기 용리 (유기 용매 비율을 점점 높임)', '유속을 낮춤'],
        answer: 1,
        exp: '둘 다 분석 도중 이동상(또는 온도)을 점점 강하게 해 늦게 나오는 성분을 빨리, 좁게 꺼냅니다.',
      },
    ],
    guide: {
      axes: ['가로축 · 시간 t (min)', '왼쪽 세로축 · FID 신호 (봉우리)', '오른쪽 세로축 · 오븐 온도 (°C, 주황 점선)'],
      points: [
        { n: 1, title: '앞쪽 봉우리들의 간격', see: 'C6·C8·C10 봉우리 사이의 거리.', means: '간격이 너무 좁으면 앞쪽은 온도가 너무 높은 것입니다. 처음 온도를 낮추거나 잠깐 유지(hold)하면 벌어집니다.' },
        { n: 2, title: '마지막 봉우리의 시간과 폭', see: 'C14가 나오는 시간과 납작함.', means: '늦고 넓으면 온도가 너무 낮은 것. 승온으로 이 성분이 나올 때쯤 온도를 충분히 올려 주면 날카로워져요.' },
        { n: 3, title: '오븐 온도선과 봉우리가 만나는 높이', see: '각 봉우리 꼭대기 바로 위의 주황 점선 온도.', means: '그 성분이 실제로 컬럼을 빠져나간 온도(용리 온도)입니다. 승온에서는 끓는점보다 대략 수십 °C 낮은 온도에서 차례로 나옵니다.' },
      ],
      eqs: [
        { f: 'ln k = −ΔH_vap/(RT) + 상수,   t_R = t₀(1 + k)', terms: [['ΔH_vap', '고정상에서 빠져나오는 데 드는 엔탈피 (탄소수와 함께 커짐)'], ['t₀', '머무르지 않는 기체가 지나는 시간']], read: '온도를 30 °C쯤 올릴 때마다 k가 대략 절반으로 줄어요. 탄소수가 큰 분자일수록 온도에 더 민감합니다.' },
        { f: 'σ ≈ t₀(1 + k_용리) / √N', terms: [['k_용리', '빠져나오는 순간의 k'], ['N', '이론단수 (모세관 컬럼은 수만~수십만)']], read: '승온에서는 모든 성분이 비슷한 k로 빠져나오기 때문에 봉우리 폭이 거의 같아집니다.' },
      ],
      theory: '모세관 GC는 길이 30 m, 안지름 0.25 mm 정도의 관 안쪽에 얇은 고정상 막을 입힌 것으로, 이론단수가 매우 커서 끓는점 차이가 작은 성분도 갈라냅니다. FID(불꽃 이온화 검출기)는 탄소-수소 결합이 탈 때 생기는 이온을 세므로 탄화수소에 감도가 높고 선형 범위가 넓습니다.',
    },
  },

  controls(p) {
    return `
      ${slider('T0', '처음 오븐 온도', { min: 40, max: 200, step: 5, value: p.T0, unit: '°C' })}
      ${slider('hold', '처음 온도 유지', { min: 0, max: 5, step: 0.5, value: p.hold, unit: 'min', fmt: (v) => v.toFixed(1) })}
      ${slider('ramp', '승온 속도 (0 = 등온)', { min: 0, max: 40, step: 1, value: p.ramp, unit: '°C/min' })}
      ${slider('Tf', '최종 온도', { min: 150, max: 300, step: 10, value: p.Tf, unit: '°C' })}
      ${slider('flow', 'He 유속', { min: 0.5, max: 2.5, step: 0.1, value: p.flow, unit: 'mL/min', fmt: (v) => v.toFixed(1) })}
      ${note(`${T_LIMIT}분 안에 나오지 않은 봉우리는 오른쪽 끝에 “안 나옴”으로 표시돼요.`, 'teal')}
    `;
  },

  render(p) {
    const S = simulate(p);
    const tMax = T_LIMIT;
    const X0 = 50, Y0 = 46, W = 520, H = 240;
    const gx = (t) => X0 + (t / tMax) * W;
    const sig = (t) => S.peaks.reduce((s, pk) => s + (Math.exp(-0.5 * ((t - pk.tR) / pk.sigma) ** 2)) * Math.min(1, 0.06 / pk.sigma) * 0.95, 0);
    const gy = (v) => Y0 + H - (v / 1.1) * H;
    const tr = [];
    for (let i = 0; i <= 1600; i++) { const t = (tMax * i) / 1600; tr.push([gx(t), gy(sig(t))]); }
    const Tmax = 320;
    const ty = (T) => Y0 + H - (T / Tmax) * H;
    const temp = [];
    for (let i = 0; i <= 200; i++) { const t = (tMax * i) / 200; temp.push([gx(t), ty(S.Tof(t))]); }
    let ticks = '';
    for (let t = 0; t <= tMax; t += 5) ticks += text(gx(t), Y0 + H + 14, t, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let T = 0; T <= Tmax; T += 80) ticks += text(X0 + W + 6, ty(T) + 3, `${T}°`, { size: 9, color: '#D97706' });
    const inside = S.peaks.filter((pk) => pk.tR <= tMax);
    const outside = S.peaks.filter((pk) => pk.tR > tMax);
    const labels = inside.map((pk) => text(gx(pk.tR), gy(sig(pk.tR)) - 6, pk.name, { size: 9.5, anchor: 'middle', weight: 800, color: pk.col })).join('');
    const outs = outside.map((pk, i) => text(X0 + W - 4, Y0 + 14 + i * 14, `${pk.name} 안 나옴 (t_R ≈ ${pk.tR > 100 ? '100+' : pk.tR.toFixed(0)} min)`, { size: 9.5, anchor: 'end', color: '#BE123C', weight: 700 })).join('');
    let minRs = Infinity;
    for (let i = 1; i < inside.length; i++) minRs = Math.min(minRs, (inside[i].tR - inside[i - 1].tR) / (2 * (inside[i].sigma + inside[i - 1].sigma)));
    const first3 = inside.slice(0, 3);
    const lastIn = inside[inside.length - 1];

    const svg = stageSvg(`
      ${text(X0, 18, `GC 크로마토그램 · ${p.ramp === 0 ? `등온 ${p.T0} °C` : `${p.T0} °C (${p.hold.toFixed(1)} min) → ${p.ramp} °C/min → ${p.Tf} °C`}`, { size: 11.5, weight: 800 })}
      ${polyline(temp, '#F59E0B', 1.6, '5 4')}
      ${polyline(tr, '#0F172A', 1.7)}
      ${labels}${outs}
      ${inside.map((pk) => `<circle cx="${gx(pk.tR)}" cy="${ty(pk.Telute)}" r="3" fill="#F59E0B"/>`).join('')}
      ${axes(X0, Y0, W, H, '시간 t (min)', 'FID 신호')}${ticks}
      <line x1="${X0 + W}" y1="${Y0}" x2="${X0 + W}" y2="${Y0 + H}" stroke="#F59E0B" stroke-opacity="0.6"/>
      ${text(X0 + W + 4, Y0 - 8, '오븐 °C', { size: 9.5, color: '#D97706', weight: 700 })}
      ${first3.length >= 2 ? pin(gx((first3[0].tR + first3[first3.length - 1].tR) / 2), gy(1.0), 1, { dx: 0, dy: -12 }) : ''}
      ${lastIn ? pin(gx(lastIn.tR), gy(sig(lastIn.tR) * 0.5), 2, { dx: 22, dy: 0 }) : ''}
      ${inside[1] ? pin(gx(inside[1].tR), ty(inside[1].Telute), 3, { dx: 16, dy: -14 }) : ''}
    `, 330);

    return {
      cond: `n-알케인 C6~C14 · He ${p.flow.toFixed(1)} mL/min (t₀ = ${S.t0.toFixed(2)} min) · N = ${N_PLATES.toLocaleString()}`,
      svg,
      metrics: [
        { label: '마지막 봉우리 t_R', value: lastIn ? `${lastIn.name} · ${lastIn.tR.toFixed(1)} min` : '없음', color: 'indigo', small: true },
        { label: '나오지 않은 성분', value: outside.length ? outside.map((o) => o.name).join(', ') : '없음', color: outside.length ? 'rose' : 'teal', small: true },
        { label: '가장 좁은 이웃 분리능', value: Number.isFinite(minRs) ? minRs.toFixed(1) : '—', color: minRs >= 1.5 ? 'teal' : 'rose' },
        { label: 'C6 머무름 인자 k', value: kAt(ALKANES[0], p.T0).toFixed(2), color: 'amber' },
      ],
    };
  },
};
