import { choice, slider, note, stageSvg, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11C. 해먼드 가설 (전이 상태는 에너지가 가까운 쪽을 닮는다)
// 두 포물선 모형: G_R = c·x²,  G_P = c·(x−1)² + ΔH  →  x‡ = ½ + ΔH / 2c
// x‡: 반응 좌표 위 TS 위치 (0 = 반응물, 1 = 생성물)
// 예: X• + H–CH₃ → H–X + •CH₃,  ΔH = 439 − BDE(H–X)
const HAL = {
  f: { label: 'F•', bde: 570, r0: 0.92 },
  cl: { label: 'Cl•', bde: 432, r0: 1.27 },
  br: { label: 'Br•', bde: 366, r0: 1.41 },
  i: { label: 'I•', bde: 298, r0: 1.61 },
};
const C_H = 439, R0_CH = 1.09;
// 폴링 결합 길이–차수: r = r₀ − 0.26·ln n
const len = (r0, n) => r0 - 0.26 * Math.log(Math.max(n, 0.03));

export default {
  id: '11C',
  code: '11C',
  title: '해먼드 가설과 전이 상태 구조',
  defaults: { X: 'cl', c: 100 },
  meta: {
    subtitle: '할로젠 라디칼이 메테인의 수소를 떼는 반응에서 발열·흡열 정도를 바꾸며 전이 상태가 반응물과 생성물 중 어느 쪽을 닮는지, 결합 길이로 확인',
    tags: ['해먼드 가설', '이른/늦은 TS', 'F• → I•', '결합 차수'],
    presets: [
      { label: 'F• (매우 발열)', values: { X: 'f' } },
      { label: 'Cl• (거의 중립)', values: { X: 'cl' } },
      { label: 'Br• (흡열)', values: { X: 'br' } },
      { label: 'I• (매우 흡열)', values: { X: 'i' } },
    ],
    summary: [
      '해먼드 가설: 연달아 있는 두 상태(전이 상태와 반응물 또는 생성물)의 에너지가 비슷하면 구조도 비슷합니다. 그래서 발열 반응의 전이 상태는 반응물을 닮고(이른 TS), 흡열 반응의 전이 상태는 생성물을 닮습니다(늦은 TS).',
      'F• + CH₄는 매우 발열이라 TS에서 C–H가 거의 늘어나지 않았고, I• + CH₄는 매우 흡열이라 TS에서 C–H가 거의 끊기고 H–I가 거의 다 만들어져 있습니다. 두 포물선 모형에서 x‡ = ½ + ΔH/2c로 이 경향이 바로 나와요.',
      'SN1에서 탄소양이온을 만드는 흡열 단계의 TS는 탄소양이온을 닮아서, 탄소양이온을 안정화하는 요인(3°, 공명)이 그대로 속도를 높입니다. 해먼드 가설은 중간체 안정성으로 속도를 추론하게 해 주는 도구예요.',
    ],
    quizzes: [
      {
        q: 'Br• + CH₄ → HBr + •CH₃ (ΔH = +73 kJ/mol)의 전이 상태는?',
        options: ['반응물을 닮은 이른 TS', '생성물(•CH₃ + HBr)을 닮은 늦은 TS', '반응물과 생성물의 정확히 중간'],
        answer: 1,
        exp: '흡열이라 TS가 에너지상 생성물에 가깝고, 해먼드 가설에 따라 구조도 생성물을 닮습니다.',
      },
      {
        q: 'F• + CH₄에서 TS의 C–H 결합 길이는?',
        options: ['반응물의 C–H(1.09 Å)와 거의 같다', '거의 끊어져 매우 길다', 'H–F와 같다'],
        answer: 0,
        exp: '매우 발열(−131 kJ/mol)이라 이른 TS로, C–H가 조금만 늘어난 상태에서 장벽을 넘습니다.',
      },
      {
        q: '해먼드 가설로 설명할 수 있는 것은?',
        options: ['SN1 속도가 탄소양이온 안정성 순서를 따르는 것', '모든 반응의 속도가 같은 것', '촉매가 평형 상수를 바꾸는 것'],
        answer: 0,
        exp: '흡열인 이온화 단계의 TS가 탄소양이온을 닮으므로, 탄소양이온을 안정화하는 요인이 TS도 안정화합니다.',
      },
    ],
  },

  controls(p) {
    const dH = C_H - HAL[p.X].bde;
    return `
      ${choice('X', '할로젠 라디칼 X• (+ CH₄)', Object.entries(HAL).map(([k, v]) => ({ value: k, label: v.label })), p.X, 4)}
      ${slider('c', '포물선 곡률 c (장벽 크기)', { min: 60, max: 300, step: 10, value: p.c, unit: 'kJ/mol' })}
      ${note(`ΔH = BDE(C–H) − BDE(H–X) = ${C_H} − ${HAL[p.X].bde} = <b>${dH > 0 ? '+' : ''}${dH} kJ/mol</b> (${dH < -20 ? '발열' : dH > 20 ? '흡열' : '거의 중립'})`, 'teal')}
    `;
  },

  render(p) {
    const X = HAL[p.X];
    const dH = C_H - X.bde;
    const c = p.c;
    const xt = Math.min(0.97, Math.max(0.03, 0.5 + dH / (2 * c)));
    const Ea = Math.max(dH, 0, c * xt * xt);
    const nCH = 1 - xt, nHX = xt;
    const rCH = len(R0_CH, nCH), rHX = len(X.r0, nHX);

    // 위: 에너지 도표 (두 포물선 + 아래쪽 경로)
    const X0 = 40, W = 560, base = 140, sc = 0.55;
    const gx = (x) => X0 + x * W;
    const gy = (g) => base - g * sc;
    const pts = [];
    for (let i = 0; i <= 100; i++) {
      const x = i / 100;
      pts.push([gx(x), gy(Math.min(c * x * x, c * (x - 1) ** 2 + dH))]);
    }
    const ghostR = [], ghostP = [];
    for (let i = 0; i <= 100; i++) { const x = i / 100; if (c * x * x < 220) ghostR.push([gx(x), gy(c * x * x)]); const g = c * (x - 1) ** 2 + dH; if (g < 220) ghostP.push([gx(x), gy(g)]); }
    const top = `
      ${text(X0, 14, `${X.label} + H–CH₃ → H–X + •CH₃ 에너지 도표`, { size: 11, weight: 800 })}
      ${polyline(ghostR, '#94A3B8', 1, '3 3')}${polyline(ghostP, '#94A3B8', 1, '3 3')}
      ${polyline(pts, '#7C3AED', 2.8)}
      <circle cx="${gx(xt)}" cy="${gy(Ea)}" r="6" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${text(gx(xt), gy(Ea) - 10, 'TS', { size: 10, weight: 800, anchor: 'middle', color: '#B45309' })}
      ${text(gx(0), gy(0) + 16, 'X• + H–CH₃', { size: 9.5, weight: 700, anchor: 'start' })}
      ${text(gx(1), gy(dH) + 16, 'H–X + •CH₃', { size: 9.5, weight: 700, anchor: 'end' })}
      <rect x="${X0}" y="${base + 38}" width="${W}" height="8" rx="4" fill="#E2E8F0"/>
      <circle cx="${gx(xt)}" cy="${base + 42}" r="7" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${text(X0, base + 62, '반응물 닮음', { size: 9.5, opacity: 0.7 })}
      ${text(X0 + W, base + 62, '생성물 닮음', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      ${pin(gx(xt), base + 42, 1, { dy: 22 })}
    `;

    // 아래: TS 구조 (C ··· H ··· X), 길이 비례
    const s = 70, cy = 262;
    const cx0 = 200;
    const hx = cx0 + rCH * s, xx = hx + rHX * s;
    const atom = (x, lbl, fill, r) => `<circle cx="${x}" cy="${cy}" r="${r}" fill="${fill}"/>${text(x, cy + 4, lbl, { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}`;
    const bond = (x1, x2, n) => `<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="#334155" stroke-width="${1 + 4 * n}" stroke-dasharray="${n < 0.95 ? '5 4' : ''}"/>`;
    const bottom = `
      ${text(40, 228, '전이 상태 구조 (길이는 비율대로)', { size: 11, weight: 800 })}
      ${bond(cx0, hx, nCH)}${bond(hx, xx, nHX)}
      ${atom(cx0, 'C', '#334155', 15)}${atom(hx, 'H', '#94A3B8', 10)}${atom(xx, X.label.replace('•', ''), '#0F766E', 15)}
      ${text((cx0 + hx) / 2, cy - 14, `${rCH.toFixed(2)} Å`, { size: 9.5, anchor: 'middle', mono: true })}
      ${text((hx + xx) / 2, cy - 14, `${rHX.toFixed(2)} Å`, { size: 9.5, anchor: 'middle', mono: true })}
      ${text(40, cy + 4, 'H₃C', { size: 11, weight: 700 })}
      ${text(470, cy - 6, `C–H 차수 ${nCH.toFixed(2)} (원래 1.09 Å)`, { size: 10, weight: 700 })}
      ${text(470, cy + 12, `H–X 차수 ${nHX.toFixed(2)} (완성 ${X.r0} Å)`, { size: 10, weight: 700, color: '#0F766E' })}
    `;

    return {
      cond: `${X.label} + CH₄ · ΔH = ${dH > 0 ? '+' : ''}${dH} kJ/mol · c = ${c}`,
      svg: stageSvg(`${top}${bottom}`, 300),
      metrics: [
        { label: 'ΔH', value: `${dH > 0 ? '+' : ''}${dH} kJ/mol`, color: dH > 0 ? 'rose' : 'teal' },
        { label: 'Ea (모형)', value: `${Ea.toFixed(1)} kJ/mol`, color: 'amber' },
        { label: 'TS 위치 x‡', value: xt.toFixed(2), color: 'indigo' },
        { label: 'TS가 닮은 쪽', value: xt < 0.4 ? '반응물 (이른 TS)' : xt > 0.6 ? '생성물 (늦은 TS)' : '중간', color: 'sky', small: true },
      ],
    };
  },
};
