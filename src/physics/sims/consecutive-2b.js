import { slider, toggle, note, stageSvg, axes, polyline, text, arrow } from '../../lab-kit/ui.js';

// 2B. 연속 반응 속도론 A → B → C (모두 1차, [A]₀ = 1 M)
function conc(k1, k2, t) {
  const A = Math.exp(-k1 * t);
  const B = Math.abs(k2 - k1) < 1e-6 ? k1 * t * Math.exp(-k1 * t) : (k1 / (k2 - k1)) * (Math.exp(-k1 * t) - Math.exp(-k2 * t));
  return { A, B, C: Math.max(0, 1 - A - B) };
}
const tMaxB = (k1, k2) => (Math.abs(k2 - k1) < 1e-6 ? 1 / k1 : Math.log(k2 / k1) / (k2 - k1));
const COL = { A: '#2563EB', B: '#D97706', C: '#0F766E' };

export default {
  id: '2B',
  code: '2B',
  title: '연속 반응 속도론 (A → B → C)',
  defaults: { lk1: 0, lk2: Math.log10(3), tf: 0.3, ssa: true },
  meta: {
    subtitle: '두 단계 속도 상수를 바꾸며 중간체 B가 쌓였다 사라지는 모습, 최대 시점, 정류 상태 근사가 맞는 조건 확인',
    tags: ['연속 1차 반응', '중간체 극대점', '정류 상태 근사', '속도 결정 단계'],
    presets: [
      { label: '기본 (k₂ = 3k₁)', values: { lk1: 0, lk2: Math.log10(3), ssa: true } },
      { label: '중간체 쌓임 (k₂ ≪ k₁)', values: { lk1: 0, lk2: Math.log10(0.15), ssa: false } },
      { label: '정류 상태 (k₂ = 20k₁)', values: { lk1: Math.log10(0.5), lk2: 1, ssa: true } },
      { label: 'k₁ = k₂', values: { lk1: 0, lk2: 0 } },
    ],
    summary: [
      '중간체 B는 k₁[A]로 생기고 k₂[B]로 사라집니다. 처음에는 생성이 빨라 쌓이다가, 두 속도가 같아지는 t_max = ln(k₂/k₁)/(k₂ − k₁)에서 최대가 되고 그 뒤로 줄어듭니다.',
      '최종 생성물 C는 B가 있어야 생기므로 처음 기울기가 0인 유도기를 거친 뒤 S자로 늘어납니다. 전체 속도는 두 단계 중 느린 쪽(속도 결정 단계)이 정합니다.',
      'k₂ ≫ k₁이면 B가 생기자마자 사라져 아주 낮게 유지되므로 d[B]/dt ≈ 0으로 두는 정류 상태 근사 [B] ≈ (k₁/k₂)[A]가 잘 맞습니다. 반대로 k₂ ≪ k₁이면 B가 크게 쌓여 근사가 틀립니다.',
    ],
    quizzes: [
      {
        q: 'k₂ ≫ k₁일 때 옳은 설명은?',
        options: ['[B]가 낮게 유지되어 d[B]/dt ≈ 0 근사가 맞고, 전체 속도는 k₁이 정한다', '전체 속도는 빠른 k₂가 정한다', '[B]가 [A]보다 높게 쌓인다'],
        answer: 0,
        exp: 'B가 곧바로 C로 바뀌어 정류 상태가 되고, 느린 첫 단계가 속도 결정 단계가 됩니다.',
      },
      {
        q: '[C]–t 곡선이 처음에 기울기 0으로 시작하는 이유는?',
        options: ['C는 B에서만 생기는데 t = 0에서 [B] = 0이므로', 'k₂가 0이라서', 'C가 다시 B로 돌아가서'],
        answer: 0,
        exp: 'd[C]/dt = k₂[B]이고 처음에는 [B] = 0이라 생성 속도도 0입니다. 이것이 유도기입니다.',
      },
      {
        q: 'k₁ = 1 s⁻¹, k₂ = 3 s⁻¹일 때 [B]가 최대인 시간은?',
        options: ['약 0.33 s', '약 0.55 s', '약 1.0 s'],
        answer: 1,
        exp: 't_max = ln(3/1)/(3 − 1) = 1.099/2 ≈ 0.55 s입니다. 시뮬레이션의 지표와 비교해 보세요.',
      },
    ],
  },

  controls(p) {
    const k1 = 10 ** p.lk1, k2 = 10 ** p.lk2;
    return `
      ${slider('lk1', '1단계 속도 상수 k₁ (A → B)', { min: -1.3, max: 1, step: 0.01, value: p.lk1, fmt: (v) => `${(10 ** v).toFixed(2)} s⁻¹` })}
      ${slider('lk2', '2단계 속도 상수 k₂ (B → C)', { min: -1.3, max: 1.3, step: 0.01, value: p.lk2, fmt: (v) => `${(10 ** v).toFixed(2)} s⁻¹` })}
      ${slider('tf', '관찰 시점 (그래프 위치)', { min: 0, max: 1, step: 0.005, value: p.tf, fmt: (v) => `${(v * 6 / Math.min(k1, k2)).toFixed(2)} s` })}
      ${toggle('ssa', '정류 상태 근사 [B] ≈ (k₁/k₂)[A] 겹쳐 보기', p.ssa)}
      ${note(k2 / k1 > 10 ? 'k₂/k₁ > 10: 정류 상태 근사가 잘 맞는 조건이에요.' : k2 / k1 < 0.5 ? 'k₂가 작아서 중간체 B가 크게 쌓여요. 정류 상태 근사는 맞지 않아요.' : '두 단계 빠르기가 비슷해요. 근사 곡선과 실제 곡선을 비교해 보세요.', k2 / k1 > 10 ? 'teal' : 'amber')}
    `;
  },

  render(p) {
    const k1 = 10 ** p.lk1, k2 = 10 ** p.lk2;
    const tEnd = 6 / Math.min(k1, k2);
    const tc = p.tf * tEnd;
    const now = conc(k1, k2, tc);
    const tm = tMaxB(k1, k2);
    const Bmax = conc(k1, k2, tm).B;

    const X0 = 56, Y0 = 26, W = 390, H = 262;
    const gx = (t) => X0 + (t / tEnd) * W;
    const gy = (c) => Y0 + H - c * H;
    const ser = (key) => { const out = []; for (let i = 0; i <= 240; i++) { const t = (tEnd * i) / 240; out.push([gx(t), gy(conc(k1, k2, t)[key])]); } return out; };
    const ssaPts = [];
    for (let i = 0; i <= 240; i++) { const t = (tEnd * i) / 240; ssaPts.push([gx(t), gy(Math.min(1.05, (k1 / k2) * Math.exp(-k1 * t)))]); }
    let ticks = '';
    for (let i = 0; i <= 4; i++) ticks += text(gx((tEnd * i) / 4), Y0 + H + 14, ((tEnd * i) / 4).toFixed(tEnd > 20 ? 0 : 1), { size: 9.5, anchor: 'middle', opacity: 0.7 });
    [0, 0.5, 1].forEach((c) => { ticks += text(X0 - 6, gy(c) + 3, c.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 }); });

    // 오른쪽: 비커 막대 + 반응 도식
    const BX = 488, BY = 70, BW = 120, BH = 170;
    const hA = now.A * BH, hB = now.B * BH, hC = now.C * BH;
    const legend = [['A', now.A], ['B', now.B], ['C', now.C]].map(([k, v], i) => `<rect x="${BX}" y="${BY + BH + 16 + i * 18}" width="10" height="10" rx="2" fill="${COL[k]}"/>${text(BX + 16, BY + BH + 25 + i * 18, `[${k}] = ${v.toFixed(3)} M`, { size: 10.5, mono: true })}`).join('');
    const right = `
      ${text(BX - 18, 26, 'A', { size: 15, weight: 800, color: COL.A })}
      ${arrow(BX - 2, 21, BX + 34, 21, '#64748B', 1.6)}${text(BX + 16, 14, `k₁`, { size: 10, anchor: 'middle', opacity: 0.8 })}
      ${text(BX + 42, 26, 'B', { size: 15, weight: 800, color: COL.B })}
      ${arrow(BX + 58, 21, BX + 94, 21, '#64748B', 1.6)}${text(BX + 76, 14, `k₂`, { size: 10, anchor: 'middle', opacity: 0.8 })}
      ${text(BX + 102, 26, 'C', { size: 15, weight: 800, color: COL.C })}
      ${text(BX + BW / 2, BY - 14, `t = ${tc.toFixed(2)} s의 조성`, { size: 11, weight: 700, anchor: 'middle' })}
      <rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/>
      <rect x="${BX + 2}" y="${BY + BH - hC}" width="${BW - 4}" height="${Math.max(0, hC - 2)}" fill="${COL.C}" fill-opacity="0.75"/>
      <rect x="${BX + 2}" y="${BY + BH - hC - hB}" width="${BW - 4}" height="${hB}" fill="${COL.B}" fill-opacity="0.8"/>
      <rect x="${BX + 2}" y="${BY + BH - hC - hB - hA + 2}" width="${BW - 4}" height="${Math.max(0, hA - 2)}" fill="${COL.A}" fill-opacity="0.7"/>
      ${legend}
    `;

    const svg = stageSvg(`
      ${polyline(ser('A'), COL.A, 2.6)}${polyline(ser('B'), COL.B, 2.8)}${polyline(ser('C'), COL.C, 2.6)}
      ${p.ssa ? polyline(ssaPts, '#7C3AED', 1.8, '5 4') + text(X0 + W - 4, Y0 + 14, '보라 점선: 정류 상태 근사', { size: 9.5, anchor: 'end', color: '#7C3AED' }) : ''}
      ${tm < tEnd ? `<line x1="${gx(tm)}" y1="${gy(Bmax)}" x2="${gx(tm)}" y2="${Y0 + H}" stroke="${COL.B}" stroke-dasharray="3 3"/><circle cx="${gx(tm)}" cy="${gy(Bmax)}" r="4.5" fill="${COL.B}"/>${text(gx(tm) + 6, gy(Bmax) - 6, `t_max = ${tm.toFixed(2)} s`, { size: 10, weight: 700, color: COL.B })}` : ''}
      <line x1="${gx(tc)}" y1="${Y0}" x2="${gx(tc)}" y2="${Y0 + H}" stroke="#0F172A" stroke-opacity="0.5" stroke-width="1.2"/>
      ${['A', 'B', 'C'].map((k) => `<circle cx="${gx(tc)}" cy="${gy(now[k])}" r="5" fill="${COL[k]}" stroke="#fff" stroke-width="1.5"/>`).join('')}
      ${axes(X0, Y0, W, H, '시간 t (s)', '농도 (M)')}${ticks}
      <line x1="466" y1="16" x2="466" y2="328" stroke="#E2E8F0"/>
      ${right}
    `, 340);

    return {
      cond: `k₁ = ${k1.toFixed(2)} s⁻¹ · k₂ = ${k2.toFixed(2)} s⁻¹ · k₂/k₁ = ${(k2 / k1).toFixed(2)} · [A]₀ = 1 M`,
      svg,
      metrics: [
        { label: '[B] 최대 시점 t_max', value: `${tm.toFixed(2)} s`, color: 'amber' },
        { label: '[B] 최댓값', value: `${Bmax.toFixed(3)} M`, color: 'amber' },
        { label: '속도 결정 단계', value: k1 < k2 ? '1단계 (A → B)' : k1 > k2 ? '2단계 (B → C)' : '비슷함', color: 'teal', small: true },
        { label: `t = ${tc.toFixed(2)} s의 [C]`, value: `${now.C.toFixed(3)} M`, color: 'indigo' },
      ],
    };
  },
};
