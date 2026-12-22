import { slider, choice, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 10D. 축합 중합: 카로더스 식과 분자량 분포
// X_n = (1 + r) / (1 + r − 2rp),  플로리 분포 (r = 1): 수 분율 x_n = (1 − p) p^{n−1}, 무게 분율 w_n = n(1 − p)² p^{n−1}
const MONO = {
  nylon66: { label: '나일론-6,6 (아디프산 + 헥사메틸렌다이아민)', M0: 113, note: '반복 단위 절반의 평균 질량 ≈ 113 g/mol (반복 단위 226 g/mol)' },
  pet: { label: 'PET (테레프탈산 + 에틸렌 글리콜)', M0: 96, note: '반복 단위 절반 ≈ 96 g/mol (반복 단위 192 g/mol)' },
};

export default {
  id: '10D',
  code: '10D',
  title: '축합 중합: 카로더스 식과 분자량',
  defaults: { mono: 'nylon66', p: 0.98, r: 1 },
  meta: {
    subtitle: '작용기 반응 정도 p와 두 단량체 몰비 r을 바꾸며 평균 중합도, 분자량, 분자량 분포가 어떻게 변하는지 확인',
    tags: ['단계 성장 중합', '카로더스 식', '몰비 불균형', '분산도 Đ'],
    presets: [
      { label: '반응 90 %', values: { p: 0.9, r: 1 } },
      { label: '반응 99 %', values: { p: 0.99, r: 1 } },
      { label: '반응 99.9 %', values: { p: 0.999, r: 1 } },
      { label: '몰비 1 % 어긋남', values: { p: 0.999, r: 0.99 } },
    ],
    summary: [
      '단계 성장 중합에서는 아무 사슬끼리나 작용기가 반응해 길어집니다. 작용기의 반응 비율이 p일 때 평균 사슬 길이는 카로더스 식 X_n = 1/(1 − p)라 p = 0.99여도 100개에 불과합니다. 섬유로 쓰려면 99 % 이상의 높은 전환율이 필요합니다.',
      '두 단량체 몰비가 조금만 어긋나도(r < 1) 적은 쪽이 먼저 바닥나 사슬 끝이 모두 같은 작용기로 막힙니다. 이때 X_n = (1 + r)/(1 + r − 2rp)이고, p → 1이어도 (1 + r)/(1 − r)을 넘지 못합니다. 나일론 염(1:1 염)을 만들어 몰비를 맞추는 이유입니다.',
      '사슬 길이는 플로리 분포를 따라 짧은 사슬이 수로는 가장 많지만, 무게로는 긴 사슬이 많습니다. 무게 평균 X_w = (1 + p)/(1 − p)이고, 분산도 Đ = X_w/X_n = 1 + p는 p → 1에서 2에 가까워집니다.',
    ],
    quizzes: [
      {
        q: '몰비가 정확히 1:1일 때 p = 0.99면 수 평균 중합도는?',
        options: ['약 10', '약 100', '약 1000'],
        answer: 1,
        exp: 'X_n = 1/(1 − 0.99) = 100입니다.',
      },
      {
        q: '한 단량체를 1 % 더 넣으면(r = 0.99) 얻을 수 있는 최대 X_n은?',
        options: ['약 100', '약 199', '제한 없음'],
        answer: 1,
        exp: 'p = 1일 때 X_n = (1 + 0.99)/(1 − 0.99) = 199입니다. 몰비 불균형이 분자량 상한을 정합니다.',
      },
      {
        q: '고전환율의 단계 성장 중합체 분산도 Đ는 대략?',
        options: ['1.0', '2.0', '10'],
        answer: 1,
        exp: 'Đ = 1 + p라 p → 1이면 2에 가까워집니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('mono', '단량체 쌍', Object.entries(MONO).map(([k, v]) => ({ value: k, label: v.label })), p.mono, 1)}
      ${slider('p', '작용기 반응 정도 p', { min: 0.5, max: 0.999, step: 0.001, value: p.p, fmt: (v) => `${(v * 100).toFixed(1)} %` })}
      ${slider('r', '몰비 r = N_A / N_B (≤ 1)', { min: 0.9, max: 1, step: 0.001, value: p.r, fmt: (v) => v.toFixed(3) })}
      ${note(MONO[p.mono].note, 'teal')}
    `;
  },

  render(p) {
    const M0 = MONO[p.mono].M0;
    const Xn = (1 + p.r) / (1 + p.r - 2 * p.r * p.p);
    const pe = 1 - 1 / Xn; // 같은 X_n을 주는 유효 p (분포 그림용)
    const Xw = (1 + pe) / (1 - pe);
    const D = Xw / Xn;
    const Mn = Xn * M0, Mw = Xw * M0;
    const Xmax = p.r < 1 ? (1 + p.r) / (1 - p.r) : Infinity;

    // 왼쪽: X_n – p 곡선
    const X0 = 56, Y0 = 44, W = 250, H = 230;
    const gx = (pp) => X0 + ((pp - 0.5) / 0.5) * W;
    const lMax = 3.3;
    const gy = (x) => Y0 + H - (Math.log10(Math.max(1, x)) / lMax) * H;
    const cur = [], ideal = [];
    for (let i = 0; i <= 200; i++) {
      const pp = 0.5 + (0.4999 * i) / 200;
      ideal.push([gx(pp), gy(1 / (1 - pp))]);
      cur.push([gx(pp), gy((1 + p.r) / (1 + p.r - 2 * p.r * pp))]);
    }
    const left = `
      ${text(X0 - 20, 16, '평균 중합도 X_n – 반응 정도 p', { size: 11, weight: 800 })}
      ${polyline(ideal, '#94A3B8', 1.6, '5 4')}
      ${polyline(cur, '#7C3AED', 2.6)}
      ${Xmax < 2000 ? `<line x1="${X0}" y1="${gy(Xmax)}" x2="${X0 + W}" y2="${gy(Xmax)}" stroke="#DC2626" stroke-dasharray="3 3"/>${text(X0 + 4, gy(Xmax) - 5, `상한 ${Xmax.toFixed(0)} (몰비 때문)`, { size: 9.5, weight: 700, color: '#DC2626' })}` : ''}
      ${axes(X0, Y0, W, H, 'p', 'X_n (로그)')}
      ${[0.5, 0.75, 1].map((v) => text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[1, 10, 100, 1000].map((v) => text(X0 - 5, gy(v) + 3, v, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${gx(p.p)}" cy="${gy(Xn)}" r="6.5" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${text(X0 + W - 4, Y0 + H - 10, '점선: 몰비 1:1', { size: 9.5, anchor: 'end', opacity: 0.7 })}
    `;

    // 오른쪽: 플로리 분포 (수 분율, 무게 분율)
    const GX = 360, GY = 44, GW = 260, GH = 180;
    const nMax = Math.max(20, Math.min(4000, Math.round(Xw * 3)));
    const num = [], wt = [];
    let nPeak = 0, wPeak = 0;
    const N = 160;
    for (let i = 1; i <= N; i++) {
      const n = Math.max(1, Math.round((nMax * i) / N));
      const xn = (1 - pe) * pe ** (n - 1);
      const wn = n * (1 - pe) ** 2 * pe ** (n - 1);
      num.push([n, xn]); wt.push([n, wn]);
      nPeak = Math.max(nPeak, xn); wPeak = Math.max(wPeak, wn);
    }
    const sx = (n) => GX + (n / nMax) * GW;
    const syN = (v) => GY + GH - (v / nPeak) * GH * 0.9;
    const syW = (v) => GY + GH - (v / wPeak) * GH * 0.9;
    const right = `
      ${text(GX - 10, 16, '사슬 길이 분포 (플로리)', { size: 11, weight: 800 })}
      ${polyline(num.map(([n, v]) => [sx(n), syN(v)]), '#0EA5E9', 2.2)}
      ${polyline(wt.map(([n, v]) => [sx(n), syW(v)]), '#C2410C', 2.6)}
      <line x1="${sx(Xn)}" y1="${GY}" x2="${sx(Xn)}" y2="${GY + GH}" stroke="#0EA5E9" stroke-dasharray="3 3"/>
      <line x1="${sx(Xw)}" y1="${GY}" x2="${sx(Xw)}" y2="${GY + GH}" stroke="#C2410C" stroke-dasharray="3 3"/>
      ${text(sx(Xn) + 3, GY + 12, 'X_n', { size: 9.5, weight: 700, color: '#0EA5E9' })}
      ${text(sx(Xw) + 3, GY + 26, 'X_w', { size: 9.5, weight: 700, color: '#C2410C' })}
      ${axes(GX, GY, GW, GH, '사슬 길이 n', '분율 (각자 최대 = 1)')}
      ${[0, 0.5, 1].map((f) => text(sx(nMax * f), GY + GH + 14, Math.round(nMax * f), { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${text(GX + GW - 4, GY + 44, '파랑: 수 분율 (짧은 사슬이 가장 많음)', { size: 9.5, anchor: 'end', color: '#0369A1' })}
      ${text(GX + GW - 4, GY + 58, '주황: 무게 분율', { size: 9.5, anchor: 'end', color: '#C2410C' })}
      <rect x="${GX}" y="${GY + GH + 38}" width="${GW}" height="36" rx="10" fill="${Mn > 10000 ? '#F0FDFA' : '#FFF7ED'}" stroke="${Mn > 10000 ? '#99F6E4' : '#FDBA74'}"/>
      ${text(GX + 12, GY + GH + 61, Mn > 10000 ? `M_n ≈ ${Math.round(Mn).toLocaleString()} g/mol: 섬유로 뽑을 만한 분자량 ✓` : `M_n ≈ ${Math.round(Mn).toLocaleString()} g/mol: 섬유로 쓰기엔 짧음`, { size: 10.5, weight: 700, color: Mn > 10000 ? '#0F766E' : '#C2410C' })}
    `;

    const svg = stageSvg(`${left}${right}`, 320);
    return {
      cond: `${MONO[p.mono].label} · p = ${p.p.toFixed(3)} · r = ${p.r.toFixed(3)}`,
      svg,
      metrics: [
        { label: '수 평균 중합도 X_n', value: Xn.toFixed(1), color: 'indigo' },
        { label: '수 평균 분자량 M_n', value: `${Mn >= 1000 ? (Mn / 1000).toFixed(1) + ' k' : Mn.toFixed(0)} g/mol`, color: 'teal' },
        { label: '무게 평균 M_w', value: `${Mw >= 1000 ? (Mw / 1000).toFixed(1) + ' k' : Mw.toFixed(0)} g/mol`, color: 'amber' },
        { label: '분산도 Đ = M_w/M_n', value: D.toFixed(2), color: 'rose' },
      ],
    };
  },
};
