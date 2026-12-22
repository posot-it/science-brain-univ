import { slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 5C. 용매 추출과 분배 (약산 HA: 물 ↔ 유기 용매)
const Dof = (KD, pKa, pH) => { const h = 10 ** -pH, Ka = 10 ** -pKa; return (KD * h) / (h + Ka); };

export default {
  id: '5C',
  code: '5C',
  title: '용매 추출과 분배 계수',
  defaults: { lkd: 1, pKa: 4.2, pH: 3, ratio: 0.5, n: 1 },
  meta: {
    subtitle: '분배 계수·pKa·수용액 pH·용매 부피·추출 횟수를 바꾸며 약산이 유기층으로 얼마나 옮겨 가는지 확인',
    tags: ['분배 계수 K_D', '분배비 D와 pH', '여러 번 나눠 추출', '분액 깔때기'],
    presets: [
      { label: '벤조산, 산성 물 (pH 2)', values: { lkd: 1.8, pKa: 4.2, pH: 2, ratio: 0.5, n: 1 } },
      { label: '같은 산, 염기성 물 (pH 8)', values: { lkd: 1.8, pKa: 4.2, pH: 8, n: 1 } },
      { label: 'K_D 작음: 한 번에', values: { lkd: 0.5, pKa: 4.2, pH: 2, ratio: 1, n: 1 } },
      { label: 'K_D 작음: 5번 나눠서', values: { lkd: 0.5, pKa: 4.2, pH: 2, ratio: 1, n: 5 } },
    ],
    summary: [
      '용질은 두 용매 사이에서 분배 계수 K_D = [HA]유기/[HA]물에 따라 나뉩니다. 물층에 남는 비율은 q = V_물 / (V_물 + D·V_유기)이고, 같은 양의 용매를 n번에 나눠 쓰면 q가 n제곱으로 줄어 한 번에 쓰는 것보다 훨씬 많이 뽑아냅니다.',
      '약산은 중성형 HA만 유기층으로 갑니다. 그래서 실제 분배비는 D = K_D·[H⁺]/([H⁺] + K_a)로 pH에 따라 달라집니다. pH < pKa − 2면 D ≈ K_D, pH가 pKa보다 크면 이온 A⁻가 되어 물에 남습니다.',
      '이 원리로 산·염기·중성 물질 혼합물을 pH를 바꿔 가며 차례로 분리합니다. 염기성 물로 씻으면 산이 물층으로 빠지고, 다시 산성화하면 유기층으로 되돌릴 수 있습니다 (역추출).',
    ],
    quizzes: [
      {
        q: 'pKa 4.2인 산을 유기층으로 잘 옮기려면 물층의 pH를?',
        options: ['2 정도로 낮춘다', '7로 맞춘다', '10으로 높인다'],
        answer: 0,
        exp: 'pH가 pKa보다 2 낮으면 99 %가 중성형 HA라 D ≈ K_D로 최대가 됩니다.',
      },
      {
        q: 'D = 2, V_물 = V_유기 총량 = 100 mL일 때 한 번(100 mL)과 두 번(50 mL × 2) 중 물에 남는 양이 적은 것은?',
        options: ['한 번: 33 % 남음', '두 번: 25 % 남음', '같다'],
        answer: 1,
        exp: '한 번: 1/(1+2) = 0.333. 두 번: [1/(1+2×0.5)]² = 0.25. 나눠서 여러 번 추출하는 것이 유리합니다.',
      },
      {
        q: '유기층에 녹아 있는 카복실산을 물층으로 빼내고 싶다. 어떤 물로 씻나요?',
        options: ['묽은 HCl 수용액', '묽은 NaHCO₃(염기성) 수용액', '증류수'],
        answer: 1,
        exp: '염기성 물에서 산이 A⁻ 이온이 되어 D가 매우 작아지므로 물층으로 옮겨 갑니다.',
      },
    ],
    guide: {
      axes: ['가운데 · 가로축 pH, 세로축 log D (분배비, 0이면 D = 1)', '오른쪽 · 추출 횟수별 뽑아낸 비율 막대'],
      points: [
        { title: 'log D 곡선의 높은 평지', see: 'pH가 pKa보다 낮은 왼쪽의 평평한 부분.', means: '산이 거의 다 중성형 HA라 D ≈ K_D입니다. 추출이 가장 잘 되는 pH 구간이에요.' },
        { title: 'pKa 근처의 꺾임', see: '곡선이 pKa 표시선에서 꺾여 기울기 −1로 떨어지기 시작하는 곳.', means: 'pH가 pKa보다 1 클 때마다 D가 10배씩 줄어듭니다. 이온형 A⁻는 유기층으로 못 가요.' },
        { title: '나눠 추출 막대', see: '같은 용매를 1회, 2회, … 나눠 썼을 때 막대 높이.', means: '나눌수록 막대가 높아지지만 늘어나는 폭은 줄어듭니다. 보통 2~3회가 시간 대비 효율이 좋아요.' },
      ],
      eqs: [
        { f: 'D = K_D·[H⁺] / ([H⁺] + K_a)', terms: [['K_D', '중성형의 분배 계수'], ['K_a', '산 해리 상수']], read: '[H⁺]가 K_a보다 훨씬 크면(산성) D = K_D, 훨씬 작으면(염기성) D ≈ K_D·[H⁺]/K_a로 작아집니다.' },
        { f: 'q_n = [V_물 / (V_물 + D·V_유기)]ⁿ', terms: [['q_n', 'n번 추출 후 물층에 남은 비율'], ['V_유기', '한 번에 쓰는 유기 용매 부피']], read: '전체 용매 양이 같아도 n을 늘리면 괄호 속이 커지는 대신 n제곱이 붙어 남는 양이 훨씬 줄어요.' },
      ],
      theory: '산–염기 추출은 유기 실험의 기본 분리법입니다. 카복실산(pKa ≈ 4~5)과 페놀(pKa ≈ 10)이 섞여 있으면 NaHCO₃(pH ≈ 8.3)로 씻어 카복실산만 물층으로 빼고, 이어 NaOH로 페놀을 뺄 수 있습니다.',
    },
  },

  controls(p) {
    return `
      ${slider('lkd', '분배 계수 K_D (중성형 HA)', { min: -0.5, max: 2.5, step: 0.05, value: p.lkd, fmt: (v) => (10 ** v).toFixed(v < 0.5 ? 2 : 1) })}
      ${slider('pKa', '약산의 pKa', { min: 2, max: 10, step: 0.1, value: p.pKa, fmt: (v) => v.toFixed(1) })}
      ${slider('pH', '물층 pH', { min: 0, max: 14, step: 0.1, value: p.pH, fmt: (v) => v.toFixed(1) })}
      ${slider('ratio', '유기 용매 총 부피 / 물 부피', { min: 0.1, max: 2, step: 0.05, value: p.ratio, fmt: (v) => v.toFixed(2) })}
      ${slider('n', '나눠서 추출하는 횟수 n', { min: 1, max: 6, step: 1, value: p.n, unit: '회' })}
      ${note('유기 용매 총량은 같고, n번에 나눠 쓰면 한 번에 V/n씩 씁니다.', 'teal')}
    `;
  },

  render(p) {
    const KD = 10 ** p.lkd;
    const D = Dof(KD, p.pKa, p.pH);
    const q1 = 1 / (1 + D * p.ratio);
    const qn = (1 / (1 + D * (p.ratio / p.n))) ** p.n;
    const fracHA = 1 / (1 + 10 ** (p.pH - p.pKa));

    // 분액 깔때기
    const FX = 40, FY = 30;
    const orgFrac = 1 - qn;
    const orgH = 40 + 50 * Math.min(1, p.ratio / p.n / 1.2);
    const aqH = 90;
    const funnel = `
      ${text(FX, 18, `분액 깔때기 (${p.n}번째 추출 뒤)`, { size: 11, weight: 800 })}
      <path d="M${FX + 30} ${FY + 10} L${FX + 30} ${FY + 30} Q${FX - 10} ${FY + 80} ${FX + 20} ${FY + 190} L${FX + 75} ${FY + 240} L${FX + 85} ${FY + 240} L${FX + 140} ${FY + 190} Q${FX + 170} ${FY + 80} ${FX + 130} ${FY + 30} L${FX + 130} ${FY + 10}" fill="#fff" stroke="#334155" stroke-width="2"/>
      <clipPath id="fun5c"><path d="M${FX + 30} ${FY + 30} Q${FX - 10} ${FY + 80} ${FX + 20} ${FY + 190} L${FX + 75} ${FY + 240} L${FX + 85} ${FY + 240} L${FX + 140} ${FY + 190} Q${FX + 170} ${FY + 80} ${FX + 130} ${FY + 30} Z"/></clipPath>
      <g clip-path="url(#fun5c)">
        <rect x="${FX - 20}" y="${FY + 240 - aqH - orgH}" width="200" height="${orgH}" fill="#FEF3C7"/>
        <rect x="${FX - 20}" y="${FY + 240 - aqH - orgH}" width="200" height="${orgH}" fill="#B45309" fill-opacity="${(0.08 + 0.55 * orgFrac).toFixed(2)}"/>
        <rect x="${FX - 20}" y="${FY + 240 - aqH}" width="200" height="${aqH}" fill="#DBEAFE"/>
        <rect x="${FX - 20}" y="${FY + 240 - aqH}" width="200" height="${aqH}" fill="#1D4ED8" fill-opacity="${(0.06 + 0.55 * qn).toFixed(2)}"/>
      </g>
      <rect x="${FX + 72}" y="${FY + 240}" width="16" height="30" fill="#E2E8F0" stroke="#334155"/>
      ${text(FX + 175, FY + 240 - aqH - orgH / 2 + 4, `유기층 ${(orgFrac * 100).toFixed(1)} %`, { size: 10.5, weight: 800, color: '#B45309' })}
      ${text(FX + 175, FY + 240 - aqH / 2 + 4, `물층 ${(qn * 100).toFixed(1)} %`, { size: 10.5, weight: 800, color: '#1D4ED8' })}
      ${text(FX + 175, FY + 240 - aqH / 2 + 20, `(pH ${p.pH.toFixed(1)})`, { size: 9.5, opacity: 0.7 })}
      ${text(FX, FY + 290, `중성형 HA 비율 = ${(fracHA * 100).toFixed(1)} %`, { size: 10.5, mono: true })}
    `;

    // D vs pH (로그)
    const X0 = 330, Y0 = 40, W = 290, H = 104;
    const gx = (pH) => X0 + (pH / 14) * W;
    const lMin = -4, lMax = 3;
    const gy = (l) => Y0 + H - ((Math.max(lMin, Math.min(lMax, l)) - lMin) / (lMax - lMin)) * H;
    const dPts = [];
    for (let i = 0; i <= 140; i++) { const ph = (14 * i) / 140; dPts.push([gx(ph), gy(Math.log10(Dof(KD, p.pKa, ph)))]); }
    const dGraph = `
      ${text(X0 - 8, 14, '분배비 D – pH (로그)', { size: 11, weight: 800 })}
      <line x1="${gx(p.pKa)}" y1="${Y0}" x2="${gx(p.pKa)}" y2="${Y0 + H}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      ${text(gx(p.pKa) + 3, Y0 + H - 6, 'pKa', { size: 9.5, opacity: 0.7 })}
      <line x1="${X0}" y1="${gy(0)}" x2="${X0 + W}" y2="${gy(0)}" stroke="#CBD5E1"/>
      ${text(X0 + W - 2, gy(0) - 4, 'D = 1', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      ${polyline(dPts, '#B45309', 2.6)}
      ${axes(X0, Y0, W, H, 'pH', 'log D')}
      ${[0, 7, 14].map((v) => text(gx(v), Y0 + H + 13, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[-4, -2, 0, 2].map((l) => text(X0 - 5, gy(l) + 3, l, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${gx(p.pH)}" cy="${gy(Math.log10(D))}" r="6" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
    `;

    // 추출 횟수별 막대
    const BX = 340, BY = 222, BW = 280, BH = 84;
    let bars = '';
    for (let k = 1; k <= 6; k++) {
      const q = (1 / (1 + D * (p.ratio / k))) ** k;
      const x = BX + (k - 1) * (BW / 6) + 6;
      const w = BW / 6 - 12;
      const h = (1 - q) * BH;
      bars += `<rect x="${x}" y="${BY + BH - h}" width="${w}" height="${h}" rx="3" fill="${k === p.n ? '#B45309' : '#FCD34D'}"/>${text(x + w / 2, BY + BH + 13, `${k}회`, { size: 9.5, anchor: 'middle', opacity: 0.75 })}${text(x + w / 2, BY + BH - h - 4, `${((1 - q) * 100).toFixed(0)}`, { size: 9.5, anchor: 'middle', weight: 700 })}`;
    }
    const barGraph = `
      ${text(BX - 18, BY - 26, '같은 용매를 n번에 나눌 때 뽑아낸 %', { size: 11, weight: 800 })}
      <line x1="${BX}" y1="${BY + BH}" x2="${BX + BW}" y2="${BY + BH}" stroke="currentColor" stroke-opacity="0.55"/>
      ${bars}
    `;

    const svg = stageSvg(`${funnel}${dGraph}${barGraph}`, 340);
    return {
      cond: `K_D = ${KD.toFixed(2)} · pKa = ${p.pKa.toFixed(1)} · pH = ${p.pH.toFixed(1)} · V유기/V물 = ${p.ratio.toFixed(2)} · ${p.n}회`,
      svg,
      metrics: [
        { label: '분배비 D', value: D >= 0.01 ? D.toFixed(2) : D.toExponential(1), color: 'amber' },
        { label: '한 번에 추출', value: `${((1 - q1) * 100).toFixed(1)} %`, color: 'sky' },
        { label: `${p.n}번 나눠 추출`, value: `${((1 - qn) * 100).toFixed(1)} %`, color: 'teal' },
        { label: '물층에 남은 비율 q', value: `${(qn * 100).toFixed(1)} %`, color: 'indigo' },
      ],
    };
  },
};
