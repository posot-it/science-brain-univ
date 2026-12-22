import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 2B. FT-IR 마이컬슨 간섭계 & 푸리에 변환 스펙트럼
// 봉우리: [파수 cm⁻¹, 깊이(흡광도), 반너비 cm⁻¹, 이름]
const SAMPLES = {
  ethanol: { label: '에탄올 (O–H)', peaks: [[3350, 0.9, 160, 'O–H (수소결합, 넓음)'], [2970, 0.55, 30, 'C–H'], [1050, 0.8, 25, 'C–O'], [1380, 0.25, 15, '']] },
  acetone: { label: '아세톤 (C=O)', peaks: [[1715, 1.1, 14, 'C=O (날카롭고 셈)'], [2970, 0.3, 25, 'C–H'], [1360, 0.45, 14, 'CH₃ 굽힘'], [1220, 0.6, 16, 'C–C(=O)–C']] },
  acid: { label: '아세트산 (COOH)', peaks: [[3000, 0.75, 260, 'O–H (매우 넓음)'], [1710, 1.05, 18, 'C=O'], [1290, 0.6, 20, 'C–O'], [940, 0.35, 30, 'O–H 굽힘']] },
  nitrile: { label: '아세토나이트릴 (C≡N)', peaks: [[2253, 0.7, 10, 'C≡N'], [2950, 0.25, 22, 'C–H'], [1375, 0.35, 14, ''], [1040, 0.3, 14, '']] },
};
const WN_MIN = 500, WN_MAX = 4000;

function absAt(s, wn, res) {
  let a = 0;
  s.peaks.forEach(([c, d, w]) => {
    const ww = Math.sqrt(w * w + res * res);
    a += d * (w / ww) * Math.exp(-(((wn - c) / ww) ** 2));
  });
  return a;
}

const IG_CACHE = {};
function interferogram(key, res) {
  const k = `${key}-${res}`;
  if (IG_CACHE[k]) return IG_CACHE[k];
  const s = SAMPLES[key];
  // 광원 세기 B(ν̃) (흑체 비슷한 넓은 띠) × 시료 투과
  const bins = [];
  for (let wn = 600; wn <= 3900; wn += 30) {
    const src = Math.exp(-(((wn - 2000) / 1400) ** 2));
    bins.push([wn, src * 10 ** -absAt(s, wn, res)]);
  }
  const pts = [];
  for (let i = 0; i <= 300; i++) {
    const d = -0.004 + (0.008 * i) / 300; // cm
    let I = 0;
    bins.forEach(([wn, b]) => { I += b * Math.cos(2 * Math.PI * wn * d); });
    pts.push([d, I]);
  }
  IG_CACHE[k] = pts;
  return pts;
}

export default {
  id: '2B',
  code: '2B',
  title: 'FT-IR 마이컬슨 간섭계 & 푸리에 변환 스펙트럼',
  defaults: { sample: 'ethanol', delta: 0, res: 4 },
  meta: {
    subtitle: '움직이는 거울이 만드는 광로차 δ에 따라 간섭 신호(인터페로그램)가 생기고, 이것을 푸리에 변환하면 파수별 투과율 스펙트럼이 됩니다.',
    tags: ['마이컬슨 간섭계', 'Centerburst (δ = 0)', '푸리에 변환', '작용기 · 지문 영역'],
    presets: [
      { label: '알코올 O–H', values: { sample: 'ethanol' } },
      { label: '케톤 C=O', values: { sample: 'acetone' } },
      { label: '카복실산 (넓은 O–H)', values: { sample: 'acid' } },
      { label: '저분해능 16 cm⁻¹', values: { res: 16 } },
    ],
    summary: [
      '광분할기가 빛을 둘로 나눠 고정 거울과 움직이는 거울로 보낸 뒤 다시 합칩니다. 두 빛의 길이 차(광로차 δ = 2 × 거울 이동 거리)에 따라 각 파수의 빛이 보강·상쇄 간섭합니다.',
      'δ = 0(영광로차)에서는 모든 파수가 동시에 보강 간섭해 가장 큰 Centerburst가 생기고, δ가 커질수록 파수마다 위상이 어긋나 신호가 잦아듭니다. 이 신호 전체를 푸리에 변환하면 스펙트럼이 나옵니다.',
      '거울을 멀리 움직일수록(최대 광로차 L이 클수록) 분해능 Δν̃ ≈ 1/L이 좋아집니다. 슬릿이 없어 빛을 많이 쓰고(Jacquinot 이점) 모든 파수를 한 번에 재서(Fellgett 이점) 신호 대 잡음비가 큽니다.',
    ],
    quizzes: [
      {
        q: 'δ = 0에서 인터페로그램에 나타나는 것은?',
        options: ['모든 파수가 보강 간섭한 가장 큰 Centerburst', '신호가 0', '한 파수만 통과'],
        answer: 0,
        exp: '광로차가 0이면 모든 파수의 위상차가 0이라 동시에 보강 간섭해 최대 신호가 됩니다.',
      },
      {
        q: '1715 cm⁻¹의 날카롭고 강한 흡수가 뜻하는 작용기는?',
        options: ['O–H', 'C=O (카보닐)', 'C≡N'],
        answer: 1,
        exp: '카보닐 C=O 신축은 1700 cm⁻¹ 근처에 강하고 좁게 나타납니다. 케톤은 약 1715 cm⁻¹입니다.',
      },
      {
        q: '분해능을 4 cm⁻¹에서 1 cm⁻¹로 높이려면 최대 광로차를 약 몇 배로?',
        options: ['1/4배', '그대로', '4배'],
        answer: 2,
        exp: 'Δν̃ ≈ 1/L이므로 분해능을 4배 좋게 하려면 거울을 4배 멀리 움직여야 합니다 (측정 시간도 늘어요).',
      },
    ],
    guide: {
      axes: ['위 · 가로축 광로차 δ (μm), 세로축 검출기 신호 (간섭 세기)', '아래 · 가로축 파수 ν̃ (4000 → 500 cm⁻¹, 오른쪽으로 갈수록 작아짐), 세로축 투과율 %T'],
      points: [
        { n: 1, title: 'Centerburst (δ = 0)', see: '인터페로그램 한가운데 가장 크게 솟은 봉우리.', means: '모든 파수가 동시에 보강 간섭한 지점. 이 봉우리 양옆으로 잦아드는 물결에 각 파수의 정보가 섞여 있어, 푸리에 변환으로 풀어냅니다.' },
        { n: 2, title: '작용기 영역 (4000~1500 cm⁻¹)', see: '스펙트럼 왼쪽의 아래로 꺼진 띠들.', means: '띠 위치로 작용기를 알아봅니다. 넓은 3300 = O–H, 2950 = C–H, 2250 = C≡N, 날카로운 1715 = C=O. IR 스펙트럼은 아래로 꺼질수록 흡수가 셉니다.' },
        { n: 3, title: '지문 영역 (1500~500 cm⁻¹)', see: '오른쪽의 복잡한 작은 띠들.', means: '골격 굽힘·단일결합 진동이 얽혀 분자마다 모양이 다릅니다. 작용기 해석보다는 표준 스펙트럼과 겹쳐 보며 같은 물질인지 확인하는 데 씁니다.' },
      ],
      eqs: [
        { f: 'I(δ) = ∫ B(ν̃)·cos(2πν̃δ) dν̃', terms: [['B(ν̃)', '파수별 빛 세기 (= 스펙트럼)'], ['δ', '광로차 (cm)']], read: '스펙트럼의 각 파수가 cos 물결 하나씩을 보태 인터페로그램을 만듭니다. 거꾸로 변환하면 B(ν̃)가 다시 나와요.' },
        { f: 'ν̃ = 1/λ,   E = hcν̃,   Δν̃ ≈ 1/L', terms: [['ν̃', '파수 (cm⁻¹) — 클수록 에너지 큼'], ['L', '최대 광로차']], read: '결합이 단단하고 원자가 가벼울수록 진동수가 커서 왼쪽(큰 파수)에 나옵니다: C≡N > C=O > C–O.' },
      ],
      theory: '분자 진동 진동수는 용수철 모형 ν̃ = (1/2πc)√(k/μ)로 어림합니다. 결합 차수가 클수록 k가 커지고, 수소처럼 가벼운 원자가 붙으면 μ가 작아져 파수가 큽니다. O–H 띠가 넓은 것은 수소결합 세기가 분자마다 조금씩 달라 여러 파수가 겹치기 때문입니다.',
    },
  },

  controls(p) {
    return `
      ${choice('sample', '시료', Object.entries(SAMPLES).map(([k, s]) => ({ value: k, label: s.label })), p.sample, 2)}
      ${slider('delta', '광로차 δ (거울 위치 × 2)', { min: -40, max: 40, step: 0.5, value: p.delta, unit: 'μm', fmt: (v) => v.toFixed(1) })}
      ${choice('res', '분해능 Δν̃', [{ value: 1, label: '1 cm⁻¹' }, { value: 4, label: '4 cm⁻¹' }, { value: 16, label: '16 cm⁻¹' }], p.res, 3)}
      ${note('δ를 0에 두면 검출기 신호가 가장 커요. 분해능을 16 cm⁻¹로 낮추면 날카로운 띠가 뭉툭해집니다.', 'teal')}
    `;
  },

  render(p) {
    const s = SAMPLES[p.sample];
    const ig = interferogram(p.sample, p.res);
    const igMax = Math.max(...ig.map((q) => Math.abs(q[1])));
    const dCm = p.delta * 1e-4;
    const cur = ig.reduce((best, q) => (Math.abs(q[0] - dCm) < Math.abs(best[0] - dCm) ? q : best), ig[0]);

    // 마이컬슨 간섭계 그림 (왼쪽 위)
    const mx = 150 + p.delta * 0.9;
    const mich = `
      <circle cx="28" cy="86" r="11" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.5"/>
      ${text(28, 110, '광원', { size: 9.5, anchor: 'middle', weight: 600 })}
      <line x1="39" y1="86" x2="96" y2="86" stroke="#DC2626" stroke-width="2.5"/>
      <line x1="84" y1="98" x2="108" y2="74" stroke="#334155" stroke-width="4"/>
      ${text(96, 118, '광분할기', { size: 9.5, anchor: 'middle', weight: 600 })}
      <line x1="96" y1="86" x2="96" y2="40" stroke="#DC2626" stroke-width="2" opacity="0.8"/>
      <rect x="80" y="32" width="32" height="6" fill="#64748B"/>
      ${text(96, 28, '고정 거울', { size: 9, anchor: 'middle' })}
      <line x1="96" y1="86" x2="${mx}" y2="86" stroke="#DC2626" stroke-width="2" opacity="0.8"/>
      <rect x="${mx}" y="70" width="6" height="32" fill="#0F766E"/>
      ${text(mx + 3, 64, '이동 거울', { size: 9, anchor: 'middle', color: '#0F766E', weight: 700 })}
      <line x1="96" y1="86" x2="96" y2="138" stroke="#7C3AED" stroke-width="2.5"/>
      <rect x="82" y="138" width="28" height="12" rx="2" fill="#E0E7FF" stroke="#4F46E5"/>
      ${text(122, 148, '시료 → 검출기', { size: 9, weight: 600, color: '#4F46E5' })}`;

    // 인터페로그램 (오른쪽 위)
    const X0 = 240, Y0 = 30, W = 380, H = 110;
    const gx = (d) => X0 + ((d + 0.004) / 0.008) * W;
    const gy = (I) => Y0 + H / 2 - (I / igMax) * (H / 2) * 0.92;
    let t1 = '';
    for (let um = -40; um <= 40; um += 20) t1 += text(gx(um * 1e-4), Y0 + H + 13, um, { size: 9, anchor: 'middle', opacity: 0.7 });

    // 스펙트럼 (아래)
    const X1 = 50, Y1 = 204, W1 = 570, H1 = 116;
    const sx = (wn) => X1 + ((WN_MAX - wn) / (WN_MAX - WN_MIN)) * W1;
    const sy = (T) => Y1 + H1 - (T / 100) * H1;
    const sp = [];
    for (let wn = WN_MAX; wn >= WN_MIN; wn -= 6) sp.push([sx(wn), sy(100 * 10 ** -absAt(s, wn, p.res))]);
    let t2 = '';
    for (let wn = 4000; wn >= 500; wn -= 500) t2 += text(sx(wn), Y1 + H1 + 13, wn, { size: 9, anchor: 'middle', opacity: 0.7 });
    for (let T = 0; T <= 100; T += 50) t2 += text(X1 - 6, sy(T) + 3, T, { size: 9, anchor: 'end', opacity: 0.7 });
    const labels = s.peaks.filter((q) => q[3]).map(([c, , , name]) => {
      const T = 100 * 10 ** -absAt(s, c, p.res);
      const below = sy(T) + 23 < Y1 + H1 - 4;
      const ly = below ? sy(T) + 23 : sy(T) - 8;
      return `${below ? `<line x1="${sx(c)}" y1="${sy(T) + 2}" x2="${sx(c)}" y2="${sy(T) + 12}" stroke="#DC2626"/>` : ''}${text(sx(c) + (below ? 0 : 6), ly, `${name} ${c}`, { size: 8.5, anchor: below ? 'middle' : 'start', color: '#B91C1C', weight: 700 })}`;
    }).join('');

    const svg = stageSvg(`
      ${text(20, 16, '마이컬슨 간섭계', { size: 11.5, weight: 800 })}
      ${text(X0, 16, '인터페로그램 I(δ)', { size: 11.5, weight: 800 })}
      ${mich}
      <line x1="${X0}" y1="${Y0 + H / 2}" x2="${X0 + W}" y2="${Y0 + H / 2}" stroke="currentColor" stroke-opacity="0.25"/>
      ${polyline(ig.map(([d, I]) => [gx(d), gy(I)]), '#4F46E5', 1.5)}
      <line x1="${gx(dCm)}" y1="${Y0}" x2="${gx(dCm)}" y2="${Y0 + H}" stroke="#0F766E" stroke-dasharray="3 3"/>
      <circle cx="${gx(cur[0])}" cy="${gy(cur[1])}" r="5" fill="#0F766E" stroke="#fff" stroke-width="2"/>
      <line x1="${X0}" y1="${Y0 + H}" x2="${X0 + W}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.5"/>
      ${text(X0 + W, Y0 + H + 26, 'δ (μm)', { size: 10, anchor: 'end', opacity: 0.75 })}${t1}
      ${pin(gx(0), gy(igMax), 1, { dx: 22, dy: 6 })}

      ${text(X1 + 30, Y1 - 16, `FT-IR 스펙트럼 · ${s.label} (분해능 ${p.res} cm⁻¹)`, { size: 11.5, weight: 800 })}
      <rect x="${sx(4000)}" y="${Y1}" width="${sx(1500) - sx(4000)}" height="${H1}" fill="#0F766E" fill-opacity="0.05"/>
      <rect x="${sx(1500)}" y="${Y1}" width="${sx(500) - sx(1500)}" height="${H1}" fill="#F59E0B" fill-opacity="0.07"/>
      ${polyline(sp, '#0F172A', 1.8)}
      ${labels}
      ${axes(X1, Y1, W1, H1, '파수 ν̃ (cm⁻¹)', '%T')}${t2}
      ${pin(sx(3800), Y1 + 14, 2)}
      ${pin(sx(700), Y1 + 14, 3)}
      ${text(sx(3700), Y1 + 18, '작용기 영역', { size: 9.5, color: '#0F766E', weight: 700 })}
      ${text(sx(800), Y1 + 18, '지문 영역', { size: 9.5, color: '#B45309', weight: 700, anchor: 'end' })}
    `, 352);

    const strongest = [...s.peaks].sort((a, b) => b[1] - a[1])[0];
    return {
      cond: `${s.label} · 광로차 δ = ${p.delta.toFixed(1)} μm (거울 이동 ${(p.delta / 2).toFixed(2)} μm) · 분해능 ${p.res} cm⁻¹`,
      svg,
      metrics: [
        { label: '검출기 신호 (상대)', value: `${((cur[1] / igMax) * 100).toFixed(0)} %`, color: 'indigo' },
        { label: '가장 센 띠', value: `${strongest[0]} cm⁻¹`, color: 'rose' },
        { label: '필요 최대 광로차 L', value: `${(1 / p.res).toFixed(2)} cm`, color: 'amber' },
        { label: '가장 센 띠 %T', value: `${(100 * 10 ** -absAt(s, strongest[0], p.res)).toFixed(0)} %`, color: 'teal' },
      ],
    };
  },
};
