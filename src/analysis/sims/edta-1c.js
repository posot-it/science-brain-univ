import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 1C. EDTA 착물 적정 & 조건부 형성상수 K′f
// 0.0100 M 금속 이온 50.0 mL를 0.0200 M EDTA로 적정 (당량점 25.0 mL)
const CM = 0.01, VM = 50, CY = 0.02, VE = 25;
const PKA_EDTA = [0.0, 1.5, 2.0, 2.66, 6.16, 10.24];
const METALS = {
  Ca: { label: 'Ca²⁺ (log Kf 10.65)', logKf: 10.65 },
  Mg: { label: 'Mg²⁺ (log Kf 8.79)', logKf: 8.79 },
  Zn: { label: 'Zn²⁺ (log Kf 16.5)', logKf: 16.5 },
  Fe: { label: 'Fe³⁺ (log Kf 25.1)', logKf: 25.1 },
};

function alphaY4(pH) {
  const H = 10 ** -pH;
  const Ka = PKA_EDTA.map((p) => 10 ** -p);
  let den = H ** 6, prod = 1;
  for (let k = 1; k <= 6; k++) { prod *= Ka[k - 1]; den += prod * H ** (6 - k); }
  return prod / den;
}

// 전체 M, 전체 Y로 [M] 풀기: K′ = x / ((cM − x)(cY − x))
function freeM(V, Kp) {
  const Vt = VM + V;
  const cM = (CM * VM) / Vt, cY = (CY * V) / Vt;
  if (cY <= 0) return cM;
  const a = Kp, b = -(Kp * (cM + cY) + 1), c = Kp * cM * cY;
  const x = (-b - Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
  return Math.max(1e-30, cM - x);
}

export default {
  id: '1C',
  code: '1C',
  title: "EDTA 착물 적정 & 조건부 형성상수 K′f",
  defaults: { metal: 'Ca', pH: 10, V: 18 },
  meta: {
    subtitle: '0.0100 M 금속 이온 50.0 mL를 0.0200 M EDTA로 적정합니다. 완충 pH를 바꾸면 α_Y⁴⁻와 K′f가 변해 당량점 도약 높이가 달라집니다.',
    tags: ['EDTA 1:1 착물', "K′f = α_Y⁴⁻·Kf", 'pM 도약', '적정 가능 pH'],
    presets: [
      { label: 'Ca²⁺ · pH 10 (선명)', values: { metal: 'Ca', pH: 10 } },
      { label: 'Ca²⁺ · pH 6 (흐림)', values: { metal: 'Ca', pH: 6 } },
      { label: 'Zn²⁺ · pH 5', values: { metal: 'Zn', pH: 5 } },
      { label: 'Fe³⁺ · pH 2', values: { metal: 'Fe', pH: 2 } },
    ],
    summary: [
      'EDTA는 전하와 상관없이 금속 이온과 항상 1 : 1 킬레이트를 만듭니다. 하지만 금속과 결합하는 것은 양성자를 모두 잃은 Y⁴⁻ 형태뿐입니다.',
      'Y⁴⁻ 분율 α_Y⁴⁻는 pH가 낮을수록 급격히 작아지므로, 실제 적정 세기는 조건부 형성상수 K′f = α_Y⁴⁻ × Kf로 판단합니다. 대략 log K′f ≥ 8이면 선명한 종말점을 기대할 수 있습니다.',
      '형성상수가 큰 금속(Fe³⁺, Zn²⁺)은 낮은 pH에서도 적정되고, 작은 금속(Mg²⁺, Ca²⁺)은 pH 10 근처 완충액이 필요합니다. 이 차이로 pH를 골라 금속을 하나씩 따로 적정할 수 있습니다.',
    ],
    quizzes: [
      {
        q: 'Ca²⁺(log Kf 10.65)를 pH 4에서 적정하기 어려운 이유는?',
        options: ['α_Y⁴⁻가 매우 작아 K′f가 너무 작아지기 때문', 'Ca(OH)₂가 침전하기 때문', 'EDTA가 산화되기 때문'],
        answer: 0,
        exp: 'pH 4에서 α_Y⁴⁻ ≈ 3.6×10⁻⁹라 log K′f ≈ 2.2밖에 안 되어 착물 형성이 정량적으로 끝나지 않습니다.',
      },
      {
        q: 'Fe³⁺와 Ca²⁺가 섞인 시료에서 Fe³⁺만 먼저 적정하려면?',
        options: ['pH 10에서 적정', 'pH 2 정도에서 적정', 'pH와 상관없다'],
        answer: 1,
        exp: 'pH 2에서도 Fe³⁺는 log K′f가 충분히 크지만 Ca²⁺는 거의 결합하지 못해 Fe³⁺만 반응합니다.',
      },
      {
        q: '당량점 이후 pM이 다시 평평해지는 까닭은?',
        options: ['EDTA가 남아 [M]이 K′f와 남은 EDTA 양으로 정해지기 때문', '금속이 다시 풀려나기 때문', '지시약이 다 소모되기 때문'],
        answer: 0,
        exp: '과량 EDTA가 있으면 [M] = [MY]/(K′f·C_EDTA)로 거의 일정해집니다. 그래서 K′f가 클수록 이 평평한 단의 높이도 높습니다.',
      },
    ],
    guide: {
      axes: ['왼쪽 · 가로축 EDTA 부피 (mL), 세로축 pM = −log[Mⁿ⁺]', '오른쪽 · 가로축 pH, 세로축 log α_Y⁴⁻'],
      points: [
        { n: 1, title: '당량점 이전의 완만한 오름', see: '0~25 mL 사이 pM이 천천히 올라가는 구간.', means: '아직 금속이 남아 있어 [M]은 “남은 금속 ÷ 전체 부피”로 정해집니다. 이 구간은 pH나 K′f와 거의 상관없어요.' },
        { n: 2, title: '당량점 도약 (25.0 mL)', see: 'pM이 수직으로 뛰는 높이.', means: '도약이 높을수록 종말점이 선명합니다. 높이는 log K′f가 정하므로, 같은 금속이라도 pH를 낮추면 도약이 줄어들다 사라집니다.' },
        { n: 3, title: '현재 pH의 α_Y⁴⁻', see: '오른쪽 곡선 위 점의 세로 위치.', means: '이 값만큼 Kf가 깎입니다. log K′f = log Kf + log α_Y⁴⁻. pH 10에서 −0.45, pH 4에서는 약 −8.4예요.' },
      ],
      eqs: [
        { f: "K′f = α_Y⁴⁻ · Kf = [MY] / ([Mⁿ⁺]·C_EDTA)", terms: [['C_EDTA', '금속과 안 붙은 EDTA 전체'], ['α_Y⁴⁻', '그중 Y⁴⁻ 분율']], read: '양성자가 붙은 EDTA도 “남은 EDTA”로 묶어 세는 대신, 결합 상수를 그만큼 깎아 쓰는 식입니다.' },
        { f: 'α_Y⁴⁻ = K₁K₂…K₆ / ([H⁺]⁶ + [H⁺]⁵K₁ + … + K₁…K₆)', terms: [['K₁~K₆', 'EDTA 6단계 해리 상수 (pKₐ₆ = 10.24)']], read: 'pH가 pKₐ₆(10.24)보다 1 낮아질 때마다 α가 약 10배씩 작아지고, 더 낮은 pH에서는 더 빠르게 떨어집니다.' },
      ],
      theory: 'EDTA 적정의 종말점은 Eriochrome Black T 같은 금속 지시약으로 봅니다. 지시약–금속 착물(포도주색)이 EDTA에 금속을 빼앗기면 유리 지시약(하늘색)으로 바뀌는데, 이것이 선명하려면 EDTA가 지시약보다 훨씬 강하게(큰 K′f) 금속을 잡아야 합니다. 그래서 pH 완충이 필수입니다.',
    },
  },

  controls(p) {
    return `
      ${choice('metal', '적정할 금속 이온', Object.entries(METALS).map(([k, m]) => ({ value: k, label: m.label })), p.metal, 2)}
      ${slider('pH', '완충 pH', { min: 1, max: 12, step: 0.5, value: p.pH, fmt: (v) => v.toFixed(1) })}
      ${slider('V', '넣은 EDTA 부피', { min: 0, max: 40, step: 0.25, value: p.V, unit: 'mL', fmt: (v) => v.toFixed(2) })}
      ${note('금속 0.0100 M 50.0 mL · EDTA 0.0200 M → 당량점 25.0 mL. 실제로는 높은 pH에서 금속 수산화물 침전이 생길 수 있어요 (여기서는 무시).', 'teal')}
    `;
  },

  render(p) {
    const m = METALS[p.metal];
    const aY = alphaY4(p.pH);
    const logKp = m.logKf + Math.log10(aY);
    const Kp = 10 ** logKp;
    const pM = (V) => -Math.log10(freeM(V, Kp));
    const cur = pM(p.V);

    const X0 = 50, Y0 = 40, W = 300, H = 236;
    const yTop = 24;
    const gx = (v) => X0 + (v / 40) * W;
    const gy = (y) => Y0 + H - (Math.min(yTop, y) / yTop) * H;
    const pts = [];
    for (let i = 0; i <= 320; i++) { const V = (40 * i) / 320; pts.push([gx(V), gy(pM(V))]); }
    // 다른 pH 비교선 (회색)
    const ref = [4, 7, 10].filter((ph) => Math.abs(ph - p.pH) > 0.6).map((ph) => {
      const kp = 10 ** (m.logKf + Math.log10(alphaY4(ph)));
      const q = [];
      for (let i = 0; i <= 160; i++) { const V = (40 * i) / 160; q.push([gx(V), gy(-Math.log10(freeM(V, kp)))]); }
      return polyline(q, '#94A3B8', 1.2, '3 3') + text(gx(39.5), gy(-Math.log10(freeM(39.5, kp))) - 4, `pH ${ph}`, { size: 8.5, anchor: 'end', color: '#64748B' });
    }).join('');
    let ticks = '';
    for (let v = 0; v <= 40; v += 5) ticks += text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let y = 0; y <= yTop; y += 4) ticks += text(X0 - 6, gy(y) + 3, y, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const jumpLo = pM(24.5), jumpHi = pM(25.5);

    // 오른쪽: log α_Y4- vs pH
    const X1 = 420, W1 = 200;
    const hx = (ph) => X1 + ((ph - 1) / 13) * W1;
    const hy = (la) => Y0 + (Math.min(0, Math.max(-18, la)) / -18) * H;
    const ap = [];
    for (let i = 0; i <= 130; i++) { const ph = 1 + (13 * i) / 130; ap.push([hx(ph), hy(Math.log10(alphaY4(ph)))]); }
    let t2 = '';
    for (let ph = 2; ph <= 14; ph += 2) t2 += text(hx(ph), Y0 + H + 14, ph, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let la = 0; la >= -18; la -= 3) t2 += text(X1 - 6, hy(la) + 3, la, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const goodLine = hy(8 - m.logKf);

    const svg = stageSvg(`
      ${text(X0, 16, `pM 적정 곡선 · ${m.label}`, { size: 11.5, weight: 800 })}
      ${text(X1, 16, 'EDTA의 Y⁴⁻ 분율 (log α)', { size: 11.5, weight: 800 })}
      <line x1="${gx(VE)}" y1="${Y0}" x2="${gx(VE)}" y2="${Y0 + H}" stroke="#94A3B8" stroke-dasharray="3 4"/>
      ${ref}
      ${polyline(pts, '#0F766E', 2.5)}
      <line x1="${gx(VE) + 8}" y1="${gy(jumpLo)}" x2="${gx(VE) + 8}" y2="${gy(jumpHi)}" stroke="#DC2626" stroke-width="3"/>
      <circle cx="${gx(p.V)}" cy="${gy(cur)}" r="6" fill="#0F766E" stroke="#fff" stroke-width="2"/>
      ${axes(X0, Y0, W, H, 'V EDTA (mL)', 'pM')}${ticks}
      ${pin(gx(10), gy(pM(10)), 1, { dx: 0, dy: -22 })}
      ${pin(gx(VE) + 8, gy((jumpLo + jumpHi) / 2), 2, { dx: 22, dy: 0 })}

      ${goodLine > Y0 && goodLine < Y0 + H ? `<rect x="${X1}" y="${Y0}" width="${W1}" height="${goodLine - Y0}" fill="#0F766E" fill-opacity="0.07"/>${text(X1 + W1 - 4, goodLine - 5, `log K′f ≥ 8 영역`, { size: 9, anchor: 'end', color: '#0F766E', weight: 700 })}<line x1="${X1}" y1="${goodLine}" x2="${X1 + W1}" y2="${goodLine}" stroke="#0F766E" stroke-dasharray="4 3"/>` : ''}
      ${polyline(ap, '#4F46E5', 2.3)}
      <circle cx="${hx(p.pH)}" cy="${hy(Math.log10(aY))}" r="6" fill="#4F46E5" stroke="#fff" stroke-width="2"/>
      ${axes(X1, Y0, W1, H, 'pH', 'log α_Y⁴⁻')}${t2}
      ${pin(hx(p.pH), hy(Math.log10(aY)), 3, { dx: -20, dy: 14 })}
    `, 300);

    return {
      cond: `${m.label} · pH ${p.pH.toFixed(1)} · V = ${p.V.toFixed(2)} mL`,
      svg,
      metrics: [
        { label: 'α_Y⁴⁻', value: aY.toExponential(2), color: 'indigo' },
        { label: "log K′f", value: logKp.toFixed(2), color: logKp >= 8 ? 'teal' : 'rose' },
        { label: '현재 pM', value: cur.toFixed(2), color: 'dark' },
        { label: '당량점 도약 (±0.5 mL)', value: `${(jumpHi - jumpLo).toFixed(2)} pM`, color: 'amber' },
      ],
    };
  },
};
