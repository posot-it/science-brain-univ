import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 3A. 역상 HPLC (C18) & Van Deemter 곡선
// log k = a − S·φ  (φ = 아세토나이트릴 부피 분율)
const ANALYTES = [
  { name: '유라실 (t₀ 표지)', a: -9, S: 0, h: 0.5, col: '#94A3B8' },
  { name: '카페인', a: 1.05, S: 2.6, h: 0.8, col: '#0F766E' },
  { name: '페놀', a: 1.55, S: 2.9, h: 0.65, col: '#4F46E5' },
  { name: '톨루엔', a: 2.75, S: 3.6, h: 0.9, col: '#DB2777' },
  { name: '나프탈렌', a: 2.8, S: 3.6, h: 1.0, col: '#D97706' },
];

function vd(dp, u) {
  const A = 1.5 * dp, Bc = 12, C = 0.1 * dp * dp; // H (μm), u (mm/s)
  return { A, B: Bc / u, C: C * u, H: A + Bc / u + C * u, uopt: Math.sqrt(Bc / C), Hmin: A + 2 * Math.sqrt(Bc * C) };
}

function run(p) {
  const u = p.u; // mm/s 선속도
  const t0 = (p.L / u) / 60; // min
  const v = vd(p.dp, u);
  const N = (p.L * 1000) / v.H;
  const peaks = ANALYTES.map((an) => {
    const k = an.S === 0 ? 0 : 10 ** (an.a - an.S * p.phi);
    const tR = t0 * (1 + k);
    const sigma = tR / Math.sqrt(N);
    return { ...an, k, tR, sigma, W: 4 * sigma };
  });
  const Rs = [];
  for (let i = 2; i < peaks.length; i++) Rs.push((peaks[i].tR - peaks[i - 1].tR) / ((peaks[i].W + peaks[i - 1].W) / 2));
  const P = (22 * u * p.L) / (p.dp * p.dp); // 대략 압력 (bar): u·L/d_p²에 비례
  return { t0, v, N, peaks, Rs, P, tEnd: peaks[peaks.length - 1].tR + 3 * peaks[peaks.length - 1].sigma };
}

export default {
  id: '3A',
  code: '3A',
  title: '역상 HPLC & Van Deemter 확산',
  defaults: { phi: 0.55, u: 1.5, dp: 5, L: 150 },
  animated: true,
  meta: {
    subtitle: '이동상 아세토나이트릴 비율, 선속도, 충전 입자 크기, 컬럼 길이를 바꾸며 머무름 시간·봉우리 폭·분리능이 어떻게 바뀌는지, 그리고 Van Deemter 곡선의 최적 유속을 봅니다.',
    tags: ['역상 C18', '머무름 인자 k', 'H = A + B/u + Cu', '분리능 Rs'],
    presets: [
      { label: '기본 (5 μm · 55 %)', values: { phi: 0.55, u: 1.5, dp: 5, L: 150 } },
      { label: '유기 용매 많음 (빠르지만 겹침)', values: { phi: 0.75 } },
      { label: '너무 느린 유속', values: { u: 0.25 } },
      { label: 'UHPLC 1.7 μm · 고속', values: { dp: 1.7, u: 5, L: 50 } },
    ],
    summary: [
      '역상 HPLC는 소수성 고정상(C18)과 극성 이동상(물 + 유기 용매)을 씁니다. 소수성이 큰 분자일수록 고정상에 오래 머물러 늦게 나오며, 유기 용매 비율 φ를 높이면 모두 빨리 나옵니다 (log k = a − Sφ).',
      '봉우리 폭은 이론단 높이 H로 정해집니다. H = A(소용돌이 확산) + B/u(세로 확산) + C·u(물질 전달 저항). 유속이 너무 느리면 B항이, 너무 빠르면 C항이 커져 그 사이 최저점 u_opt에서 효율(N = L/H)이 가장 좋습니다.',
      '분리능 Rs = Δt_R / 평균 봉우리 폭이 1.5 이상이면 두 봉우리가 바닥까지 갈라집니다. 입자를 작게 하면 A와 C가 줄어 빠른 유속에서도 효율이 유지되지만 압력이 입자 크기의 제곱에 반비례해 커집니다.',
    ],
    quizzes: [
      {
        q: '유속을 u_opt보다 훨씬 느리게 하면 H가 커지는 주된 이유는?',
        options: ['세로 확산(B/u)이 커져서', '물질 전달 저항(C·u)이 커져서', '소용돌이 확산(A)이 커져서'],
        answer: 0,
        exp: '느리게 흐르면 분자가 컬럼에 오래 머물며 앞뒤로 퍼지는 확산이 커집니다.',
      },
      {
        q: '아세토나이트릴 비율을 55 %에서 75 %로 높이면?',
        options: ['모든 머무름 시간이 늘고 분리능도 오른다', '머무름 시간이 줄고 비슷한 분자끼리 겹치기 쉬워진다', '아무 변화 없다'],
        answer: 1,
        exp: '이동상이 강해져 k가 작아집니다. 빨리 끝나지만 k가 작으면 Rs도 줄어 톨루엔/나프탈렌 같은 짝이 겹치기 쉬워요.',
      },
      {
        q: '입자를 5 μm에서 1.7 μm로 줄였을 때 Van Deemter 곡선의 변화는?',
        options: ['아래로 내려가고 최저점이 높은 유속 쪽으로 옮겨진다', '위로 올라간다', '모양이 같다'],
        answer: 0,
        exp: 'A ∝ d_p, C ∝ d_p²라서 H_min이 작아지고 u_opt = √(B/C)는 커집니다. 그래서 UHPLC는 빠르면서도 효율이 좋아요.',
      },
    ],
    guide: {
      axes: ['왼쪽 · 가로축 시간 t (min), 세로축 UV 검출기 신호', '오른쪽 · 가로축 선속도 u (mm/s), 세로축 이론단 높이 H (μm)'],
      points: [
        { n: 1, title: 't₀ (머무르지 않는 표지)', see: '맨 처음 작은 회색 봉우리.', means: '고정상에 전혀 붙지 않는 유라실이 컬럼을 지나는 시간입니다. 다른 봉우리의 k = (t_R − t₀)/t₀ 계산의 기준이에요.' },
        { n: 2, title: '가장 붙어 있는 짝의 분리능', see: '마지막 두 봉우리(톨루엔·나프탈렌) 사이 골의 깊이.', means: '골이 바닥까지 내려가면 Rs ≥ 1.5. 덜 내려가면 겹쳐서 넓이(양)를 정확히 못 잽니다. φ를 낮추거나 N을 키우면 벌어져요.' },
        { n: 3, title: 'Van Deemter 최저점 u_opt', see: '오른쪽 검은 곡선의 바닥과 지금 유속 점의 위치.', means: '점이 바닥 왼쪽이면 세로 확산(B/u), 오른쪽이면 물질 전달(Cu) 때문에 봉우리가 넓어집니다. 실무에서는 시간을 아끼려 바닥보다 조금 오른쪽을 씁니다.' },
      ],
      eqs: [
        { f: 'k = (t_R − t₀) / t₀,   log k = a − S·φ', terms: [['k', '머무름 인자 (고정상에 있는 시간 ÷ 이동상에 있는 시간)'], ['φ', '유기 용매 비율']], read: 'φ가 0.1 늘면 log k가 0.1S만큼 줄어요. S가 큰(더 소수성인) 분자일수록 φ에 민감합니다.' },
        { f: 'H = A + B/u + C·u,   N = L/H,   Rs = Δt_R / W̄', terms: [['A', '경로가 여러 갈래라 생기는 퍼짐 (∝ d_p)'], ['B/u', '앞뒤로 퍼지는 확산'], ['C·u', '고정상 안팎을 오가는 데 걸리는 지연 (∝ d_p²)'], ['W̄', '두 봉우리 바닥 폭의 평균']], read: 'H가 작을수록 같은 길이에 이론단이 많아 봉우리가 좁아집니다. N이 4배가 되면 Rs는 2배(√N) 좋아져요.' },
      ],
      theory: '분리능은 Rs = (√N/4)·((α−1)/α)·(k/(1+k)) 세 요소로 나뉩니다. N(효율)은 컬럼·유속으로, α(선택성)는 고정상·용매 종류로, k(머무름)는 용매 세기로 조절합니다. 가장 효과가 큰 것은 α이고, k는 2~10 사이가 알맞습니다.',
    },
  },

  controls(p) {
    return `
      ${slider('phi', '아세토나이트릴 비율 φ', { min: 0.35, max: 0.85, step: 0.01, value: p.phi, fmt: (v) => `${Math.round(v * 100)} %` })}
      ${slider('u', '선속도 u', { min: 0.2, max: 8, step: 0.05, value: p.u, unit: 'mm/s', fmt: (v) => v.toFixed(2) })}
      ${choice('dp', '충전 입자 크기 d_p', [{ value: 1.7, label: '1.7 μm' }, { value: 3, label: '3 μm' }, { value: 5, label: '5 μm' }], p.dp, 3)}
      ${slider('L', '컬럼 길이 L', { min: 50, max: 250, step: 10, value: p.L, unit: 'mm' })}
      ${note('위 컬럼 그림에서 색 띠가 고정상에 붙었다 떨어지며 흘러갑니다. 늦게 나오는 띠일수록 넓어지는 것도 보세요.', 'teal')}
    `;
  },

  render(p, t) {
    const R = run(p);
    const tMax = Math.max(R.tEnd * 1.05, R.t0 * 3);
    const tc = ((t * tMax) / 6) % (tMax * 1.15); // 6초에 한 번 분석

    // 컬럼 그림 (위)
    const cx0 = 60, cx1 = 560, cy = 44;
    const colLen = cx1 - cx0;
    let bands = '';
    R.peaks.forEach((pk) => {
      const pos = tc / pk.tR; // 0~1 이면 컬럼 안
      if (pos < 0 || pos > 1.02) return;
      const x = cx0 + pos * colLen;
      const w = Math.max(3, (pk.sigma / pk.tR) * colLen * pos * 4 + 3);
      bands += `<rect x="${(x - w / 2).toFixed(1)}" y="${cy - 9}" width="${w.toFixed(1)}" height="18" rx="3" fill="${pk.col}" fill-opacity="0.75"/>`;
    });
    const column = `
      <rect x="${cx0}" y="${cy - 11}" width="${colLen}" height="22" rx="6" fill="#F1F5F9" stroke="#64748B"/>
      ${Array.from({ length: 50 }, (_, i) => `<circle cx="${cx0 + 6 + i * 10}" cy="${cy + (i % 2 ? 4 : -4)}" r="2.2" fill="#CBD5E1"/>`).join('')}
      ${bands}
      ${text(cx0 - 8, cy + 4, '주입', { size: 9.5, anchor: 'end', weight: 600 })}
      <rect x="${cx1 + 6}" y="${cy - 12}" width="54" height="24" rx="5" fill="#0F172A"/>
      ${text(cx1 + 33, cy + 4, 'UV 254', { size: 9.5, anchor: 'middle', color: '#A7F3D0', weight: 700 })}
      ${text(cx0, 18, `C18 컬럼 ${p.L} mm · d_p ${p.dp} μm · 압력 약 ${R.P.toFixed(0)} bar`, { size: 11.5, weight: 800 })}`;

    // 크로마토그램 (왼쪽 아래)
    const X0 = 46, Y0 = 92, W = 330, H = 200;
    const gx = (tt) => X0 + (tt / tMax) * W;
    const sig = (tt) => R.peaks.reduce((s, pk) => s + (pk.h * Math.exp(-0.5 * ((tt - pk.tR) / pk.sigma) ** 2)) / Math.max(0.6, Math.sqrt(pk.sigma / R.peaks[1].sigma)), 0);
    const yMax = 1.15;
    const gy = (s) => Y0 + H - (s / yMax) * H;
    const full = [], drawn = [];
    for (let i = 0; i <= 500; i++) {
      const tt = (tMax * i) / 500;
      const q = [gx(tt), gy(sig(tt))];
      full.push(q);
      if (tt <= tc) drawn.push(q);
    }
    let ticks = '';
    const step = tMax > 30 ? 10 : tMax > 12 ? 4 : tMax > 5 ? 2 : 1;
    for (let tt = 0; tt <= tMax; tt += step) ticks += text(gx(tt), Y0 + H + 14, tt, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    const last = R.peaks[R.peaks.length - 1], prev = R.peaks[R.peaks.length - 2];
    const valleyT = (last.tR + prev.tR) / 2;
    const names = R.peaks.map((pk) => (pk.tR < tMax ? text(gx(pk.tR), gy(sig(pk.tR)) - 6, pk.name.split(' ')[0], { size: 8.5, anchor: 'middle', color: pk.col, weight: 700 }) : '')).join('');

    // Van Deemter (오른쪽 아래)
    const X1 = 430, W1 = 190;
    const uMax = 8;
    const hx = (u) => X1 + (u / uMax) * W1;
    const Hmax = 60;
    const hy = (h) => Y0 + H - (Math.min(h, Hmax) / Hmax) * H;
    const curve = (fn) => { const a = []; for (let i = 1; i <= 80; i++) { const u = 0.15 + ((uMax - 0.15) * i) / 80; a.push([hx(u), hy(fn(u))]); } return a; };
    const v = R.v;
    let t2 = '';
    for (let u = 0; u <= uMax; u += 2) t2 += text(hx(u), Y0 + H + 14, u, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let h = 0; h <= Hmax; h += 20) t2 += text(X1 - 6, hy(h) + 3, h, { size: 9.5, anchor: 'end', opacity: 0.7 });

    const svg = stageSvg(`
      ${column}
      ${text(X0 + 40, Y0 - 8, '크로마토그램', { size: 11.5, weight: 800 })}
      ${polyline(full, '#CBD5E1', 1.2)}
      ${drawn.length > 1 ? polyline(drawn, '#0F172A', 2) : ''}
      ${names}
      <line x1="${X0}" y1="${Y0 + H}" x2="${X0 + W}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.55"/>
      ${text(X0 + W, Y0 + H + 28, '시간 t (min)', { size: 10.5, anchor: 'end', opacity: 0.75 })}${ticks}
      ${pin(gx(R.t0), gy(sig(R.t0)), 1, { dx: 0, dy: -22 })}
      ${valleyT < tMax ? pin(gx(valleyT), gy(sig(valleyT)), 2, { dx: 0, dy: -36 }) : ''}

      ${text(X1 + 40, Y0 - 8, 'Van Deemter 곡선', { size: 11.5, weight: 800 })}
      ${polyline(curve(() => v.A), '#94A3B8', 1.2, '3 3')}
      ${polyline(curve((u) => 12 / u), '#0EA5E9', 1.2, '3 3')}
      ${polyline(curve((u) => 0.1 * p.dp * p.dp * u), '#F59E0B', 1.2, '3 3')}
      ${polyline(curve((u) => vd(p.dp, u).H), '#0F172A', 2.4)}
      ${text(hx(0.5), hy(12 / 0.5) + 12, 'B/u', { size: 9, color: '#0284C7', weight: 700 })}
      ${text(hx(7.6), hy(0.1 * p.dp * p.dp * 7.6) - 4, 'C·u', { size: 9, color: '#B45309', weight: 700, anchor: 'end' })}
      ${text(hx(7.6), hy(v.A) - 4, 'A', { size: 9, color: '#64748B', weight: 700, anchor: 'end' })}
      <circle cx="${hx(Math.min(uMax, p.u))}" cy="${hy(v.H)}" r="6" fill="#DB2777" stroke="#fff" stroke-width="2"/>
      ${axes(X1, Y0, W1, H, 'u (mm/s)', 'H (μm)')}${t2}
      ${pin(hx(v.uopt), hy(v.Hmin), 3, { dx: 0, dy: 22 })}
    `, 330);

    const minRs = Math.min(...R.Rs);
    return {
      cond: `φ = ${Math.round(p.phi * 100)} % ACN · u = ${p.u.toFixed(2)} mm/s · t₀ = ${R.t0.toFixed(2)} min · N = ${Math.round(R.N).toLocaleString()}`,
      svg,
      metrics: [
        { label: '이론단수 N', value: Math.round(R.N).toLocaleString(), color: 'teal' },
        { label: '이론단 높이 H', value: `${v.H.toFixed(1)} μm`, color: 'dark' },
        { label: '마지막 짝 분리능 Rs', value: R.Rs[R.Rs.length - 1].toFixed(2), color: minRs >= 1.5 ? 'indigo' : 'rose' },
        { label: '분석 시간', value: `${R.tEnd.toFixed(1)} min`, color: 'amber' },
      ],
    };
  },
};
