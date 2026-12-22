import { slider, note, stageSvg, text } from '../../lab-kit/ui.js';

// 9-C. 반지름 비 규칙과 배위수
// 실제 구조: 대표 이온 결정 (Shannon 반지름, pm; 배위수에 맞는 값)
const PAIRS = [
  { k: 'CsCl', rp: 174, rm: 181, actual: 8, type: 'CsCl형' },
  { k: 'CaF₂', rp: 112, rm: 133, actual: 8, type: '형석형 (Ca²⁺ CN 8)' },
  { k: 'NaCl', rp: 102, rm: 181, actual: 6, type: '암염형' },
  { k: 'MgO', rp: 72, rm: 140, actual: 6, type: '암염형' },
  { k: 'ZnS', rp: 60, rm: 184, actual: 4, type: '섬아연석형' },
  { k: 'LiI', rp: 76, rm: 220, actual: 6, type: '암염형 (규칙 예외)' },
  { k: 'BeO', rp: 27, rm: 138, actual: 4, type: '섬유아연석형' },
];
const LIMITS = [
  { cn: 3, min: 0.155, max: 0.225, geo: '삼각형' },
  { cn: 4, min: 0.225, max: 0.414, geo: '사면체' },
  { cn: 6, min: 0.414, max: 0.732, geo: '팔면체' },
  { cn: 8, min: 0.732, max: 1.0, geo: '정육면체' },
];
const predict = (r) => (r < 0.155 ? { cn: 2, geo: '직선' } : LIMITS.find((l) => r < l.max) || LIMITS[3]);

export default {
  id: '9C',
  code: '9-C',
  title: '반지름 비 규칙과 배위수',
  defaults: { rp: 102, rm: 181, pair: 2 },
  meta: {
    subtitle: '양이온·음이온 반지름을 바꾸며 양이온이 음이온 구멍에 "꽉 끼는지, 흔들리는지" 보고 배위수(4·6·8)와 결정 구조를 예측',
    tags: ['r₊/r₋', '임계 반지름 비', '배위 다면체', '규칙의 한계'],
    presets: PAIRS.map((q, i) => ({ label: q.k, values: { rp: q.rp, rm: q.rm, pair: i } })),
    summary: [
      '이온 결정은 양이온 주위에 음이온이 최대한 많이 붙되, 음이온끼리는 서로 닿지 않고 양이온과는 닿아야 안정합니다. 그 한계가 임계 반지름 비 0.225(사면체), 0.414(팔면체), 0.732(정육면체)입니다.',
      '예: 팔면체 구멍에서 음이온 네 개가 정사각형으로 서로 닿을 때 대각선 = 2(r₊ + r₋) = 2√2 r₋ → r₊/r₋ = √2 − 1 = 0.414. 이보다 작은 양이온은 구멍 안에서 흔들려 배위수가 낮은 구조가 유리합니다.',
      '반지름 비 규칙은 이온을 단단한 공으로 본 근사라 맞지 않는 경우가 많습니다(LiI는 0.35인데 암염형). 공유 결합성, 분극, 격자 에너지의 작은 차이가 실제 구조를 정합니다.',
    ],
    quizzes: [
      {
        q: 'r₊/r₋ = 0.56인 이온 결정의 예상 배위수는?',
        options: ['4', '6', '8'],
        answer: 1,
        exp: '0.414 ≤ 0.56 < 0.732 이므로 팔면체 배위(CN 6), 즉 암염형 구조가 예상됩니다(NaCl).',
      },
      {
        q: '팔면체 구멍의 임계 반지름 비 0.414는 어떻게 나오나?',
        options: ['정사각형에서 √2 − 1', '정삼각형에서 2/√3 − 1', '정육면체에서 √3 − 1'],
        answer: 0,
        exp: '음이온 네 개가 정사각형으로 닿을 때 r₊ + r₋ = √2 r₋ → r₊/r₋ = √2 − 1 ≈ 0.414 입니다. √3 − 1 = 0.732는 정육면체(CN 8)입니다.',
      },
      {
        q: '반지름 비가 임계값보다 작아지면(양이온이 너무 작으면) 무슨 일이 생기나?',
        options: ['음이온끼리 닿아 반발이 커지고 양이온이 흔들려, 배위수가 낮은 구조가 유리해진다', '배위수가 더 커진다', '결정이 금속이 된다'],
        answer: 0,
        exp: '양이온이 음이온과 닿지 못하면 인력은 줄고 음이온끼리 반발만 남아 더 낮은 배위수 구조로 바뀝니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('rp', '양이온 반지름 r₊', { min: 20, max: 180, step: 1, value: p.rp, unit: 'pm' })}
      ${slider('rm', '음이온 반지름 r₋', { min: 120, max: 230, step: 1, value: p.rm, unit: 'pm' })}
      ${note('위 프리셋으로 실제 화합물을 불러오면 실제 구조와 비교할 수 있습니다. 세 그림은 각 구멍의 중심을 지나는 단면이고, 음이온끼리 닿도록 그렸습니다(사면체의 점선 원은 단면 앞뒤에 있는 음이온 2개).', 'teal')}
    `;
  },

  render(p) {
    const r = p.rp / p.rm;
    const pr = predict(r);
    const pair = PAIRS[p.pair];
    const isPair = pair && pair.rp === p.rp && pair.rm === p.rm;
    // 세 단면: CN4 (정삼각형 단면 근사 → 사면체 임계 0.225), CN6 (정사각형), CN8 (정육면체 대각 단면)
    const panels = [
      { cn: 4, crit: 0.225, title: '사면체 구멍 (CN 4)' },
      { cn: 6, crit: 0.414, title: '팔면체 구멍 (CN 6)' },
      { cn: 8, crit: 0.732, title: '정육면체 구멍 (CN 8)' },
    ];
    const S = 34; // 음이온 반지름을 34 px로
    let g = '';
    panels.forEach((pn, i) => {
      const cx = 110 + i * 210, cy = 130;
      const on = pr.cn === pn.cn;
      const fits = r >= pn.crit;
      g += `<rect x="${cx - 98}" y="22" width="196" height="232" rx="14" fill="${on ? '#F0FDFA' : '#fff'}" stroke="${on ? '#0F766E' : '#CBD5E1'}" stroke-width="${on ? 2.4 : 1}"/>`;
      g += text(cx, 44, pn.title, { size: 11, weight: 800, anchor: 'middle', color: on ? '#0F766E' : '#334155' });
      g += `<clipPath id="rr9c${i}"><rect x="${cx - 97}" y="52" width="194" height="152"/></clipPath><g clip-path="url(#rr9c${i})">`;
      const kx = Math.max(1, (r + 1) / (pn.crit + 1)); // 양이온이 구멍보다 크면 음이온이 벌어짐
      let an;
      if (pn.cn === 4) {
        // 사면체의 두 꼭짓점과 중심을 지나는 단면: 음이온 2개는 이 면에 있고, 나머지 2개는 앞뒤로 비켜 있음(점선)
        an = [[cx - S * kx, cy - (S / Math.SQRT2) * kx], [cx + S * kx, cy - (S / Math.SQRT2) * kx]];
      } else if (pn.cn === 6) {
        an = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * S * kx, cy + b * S * kx]);
      } else {
        // 대각 단면: 가로 2r₋·√2, 세로 2r₋ 의 직사각형 꼭짓점
        const hw = S * Math.SQRT2;
        an = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * hw * kx, cy + b * S * kx]);
      }
      an.forEach(([x, y]) => { g += `<circle cx="${x}" cy="${y}" r="${S}" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.5" fill-opacity="0.85"/>`; });
      if (pn.cn === 4) g += `<circle cx="${cx}" cy="${cy + (S / Math.SQRT2) * kx}" r="${S}" fill="none" stroke="#0369A1" stroke-dasharray="4 3" stroke-opacity="0.6"/>`;
      // 양이온: 실제 크기 비
      const rc = r * S;
      // 구멍 크기 (임계 반지름)
      const hole = pn.crit * S;
      g += `<circle cx="${cx}" cy="${cy}" r="${hole}" fill="none" stroke="#94A3B8" stroke-dasharray="2 2"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${Math.min(rc, 60)}" fill="${fits ? '#BE185D' : '#F59E0B'}" fill-opacity="${fits ? 0.85 : 0.7}" stroke="#fff" stroke-width="1.5"/>`;
      g += '</g>';
      const status = fits ? (r > pn.crit * 1.0 && pn.cn !== pr.cn ? '음이온이 벌어짐 (더 큰 CN 가능)' : '꽉 맞음 · 안정') : '양이온이 흔들림 (불안정)';
      g += text(cx, 222, `임계 r₊/r₋ = ${pn.crit}`, { size: 10, anchor: 'middle', opacity: 0.75, mono: true });
      g += text(cx, 242, status, { size: 10, weight: 700, anchor: 'middle', color: fits ? (on ? '#0F766E' : '#64748B') : '#B45309' });
    });
    // 아래 눈금 막대
    const BX = 40, BW = 560, BY = 290;
    const bx = (v) => BX + v * BW;
    const bands = [[0, 0.155, '2'], [0.155, 0.225, '3'], [0.225, 0.414, '4'], [0.414, 0.732, '6'], [0.732, 1, '8']];
    bands.forEach(([a, b, cn], i) => {
      g += `<rect x="${bx(a)}" y="${BY}" width="${bx(b) - bx(a)}" height="16" fill="${['#F1F5F9', '#E2E8F0', '#CCFBF1', '#99F6E4', '#5EEAD4'][i]}"/>`;
      g += text((bx(a) + bx(b)) / 2, BY + 12, `CN ${cn}`, { size: 9.5, anchor: 'middle', weight: 700 });
    });
    g += `<path d="M${bx(Math.min(1, r))} ${BY - 2} l-6 -9 h12z" fill="#BE185D"/>`;
    g += text(bx(Math.min(1, r)), BY - 14, `r₊/r₋ = ${r.toFixed(3)}`, { size: 10.5, weight: 800, anchor: 'middle', color: '#BE185D' });
    [0.225, 0.414, 0.732].forEach((v) => { g += text(bx(v), BY + 30, v, { size: 9, anchor: 'middle', opacity: 0.7, mono: true }); });
    return {
      cond: `r₊ = ${p.rp} pm · r₋ = ${p.rm} pm${isPair ? ` · ${pair.k}` : ''}`,
      svg: stageSvg(g),
      metrics: [
        { label: '반지름 비 r₊/r₋', value: r.toFixed(3), color: 'rose' },
        { label: '예상 배위수', value: `CN ${pr.cn} (${pr.geo})`, color: 'teal' },
        { label: '실제 구조', value: isPair ? `${pair.k}: CN ${pair.actual}` : '프리셋으로 비교', color: isPair && pair.actual !== pr.cn ? 'amber' : 'indigo', small: !isPair },
        { label: '규칙 맞음?', value: isPair ? (pair.actual === pr.cn ? `맞음 · ${pair.type}` : `예외 · ${pair.type}`) : '—', color: isPair && pair.actual !== pr.cn ? 'amber' : 'teal', small: true },
      ],
    };
  },
};
