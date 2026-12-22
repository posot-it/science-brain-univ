import { slider, note, stageSvg, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11C. 금속–금속 다중 결합과 δ 결합 (M₂L₈ 이핵 착물)
// d 오비탈 겹침: σ(d_z²) < π(d_xz, d_yz) < δ(d_xy) < δ* < π* < σ*
// 결합 차수 = (결합 전자 − 반결합 전자) / 2,  δ 겹침 ∝ cos 2χ (χ = 비틀림 각)
const LEVELS = [
  { k: 'σ', n: 1, bond: 1, E: -3.0 },
  { k: 'π', n: 2, bond: 1, E: -1.8 },
  { k: 'δ', n: 1, bond: 1, E: -0.6, delta: true },
  { k: 'δ*', n: 1, bond: -1, E: 0.6, delta: true },
  { k: 'π*', n: 2, bond: -1, E: 1.8 },
  { k: 'σ*', n: 1, bond: -1, E: 3.0 },
];
const EXAMPLES = {
  re2cl8: { label: '[Re₂Cl₈]²⁻', d: 4, chi: 0, why: 'Re(III) d⁴ + d⁴ = 8전자 → σ²π⁴δ², 사중 결합. δ 결합 때문에 Cl이 가려진(eclipsed) 형태로 고정됩니다.' },
  mo2: { label: 'Mo₂(O₂CCH₃)₄', d: 4, chi: 0, why: 'Mo(II) d⁴ 두 개의 사중 결합. 아세트산 다리가 가려진 형태를 잡아 줍니다.' },
  re2p: { label: 'Re₂Cl₄(PMe₂Ph)₄', d: 5, chi: 0, why: 'Re(II) d⁵ + d⁵ = 10전자 → σ²π⁴δ²δ*², 삼중 결합. δ*까지 차서 δ 효과가 사라져요.' },
  os2: { label: '[Os₂Cl₈]²⁻', d: 5, chi: 45, why: 'Os(III) d⁵, 삼중 결합. δ와 δ*가 모두 차 있어 비틀림에 대한 제약이 없어 엇갈린 형태입니다.' },
  mn2: { label: 'Mn₂(CO)₁₀ (비교)', d: 7, chi: 45, why: 'd⁷ + d⁷이면 σ*만 빼고 거의 다 차서 결합 차수 1, 단일 결합 (11B의 M–M 1전자 세기와 같은 결과).' },
};

// 지금 d·χ에 맞는 실제 예시 설명 (없으면 일반 설명)
function exampleFor(p) {
  const all = Object.values(EXAMPLES).filter((e) => e.d === p.d);
  const ex = all.find((e) => (e.chi === 0) === (p.chi < 23)) || all[0];
  return ex ? `<b>${ex.label}</b> · ${ex.why}` : `d${p.d}–d${p.d}: 전자 ${p.d * 2}개를 아래 오비탈부터 채워 결합 차수를 확인해 보세요.`;
}

function fillLevels(nE, chi) {
  const cos2 = Math.cos((2 * chi * Math.PI) / 180);
  let left = nE;
  return LEVELS.map((L) => {
    const cap = L.n * 2;
    const e = Math.min(cap, left);
    left -= e;
    const E = L.delta ? Math.sign(L.E) * Math.abs(L.E) * Math.max(0, cos2) : L.E;
    return { ...L, e, E };
  });
}

export default {
  id: '11C',
  code: '11C',
  title: '금속–금속 다중 결합과 δ 결합',
  defaults: { d: 4, chi: 0 },
  meta: {
    subtitle: '금속당 d 전자 수와 두 MX₄ 단위의 비틀림 각을 바꾸며 σ·π·δ 오비탈이 채워지는 순서, 결합 차수, 사중 결합이 가려진 형태를 고집하는 이유 확인',
    tags: ['사중 결합', 'σ·π·δ', '결합 차수', '[Re₂Cl₈]²⁻'],
    presets: [
      { label: '[Re₂Cl₈]²⁻ 사중 결합', values: { d: 4, chi: 0 } },
      { label: '45° 비틀기 (δ 끊김)', values: { d: 4, chi: 45 } },
      { label: 'd⁵ 삼중 결합', values: { d: 5, chi: 0 } },
      { label: 'd⁷ 단일 결합', values: { d: 7, chi: 45 } },
    ],
    summary: [
      '두 금속의 d 오비탈 다섯 쌍이 겹치면 겹침이 큰 순서로 σ(d_z², 정면) < π(d_xz·d_yz, 옆면 2개) < δ(d_xy, 네 잎이 마주봄) 결합 오비탈과, 그 반대 순서의 반결합 오비탈이 생깁니다.',
      'd⁴–d⁴ 이핵 착물([Re₂Cl₈]²⁻, Mo₂(O₂CR)₄)은 전자 8개가 σ²π⁴δ²로 들어가 결합 차수 4, 사중 결합이 됩니다. 전자가 더 들어가면 δ*, π*가 차서 차수가 3, 2, 1로 줄어요.',
      'δ 겹침은 비틀림 각 χ에 대해 cos 2χ에 비례해, 45°로 엇갈리면 0이 됩니다. 그래서 δ 결합이 있는 [Re₂Cl₈]²⁻는 Cl이 입체적으로 불리한 가려진 형태를 고집합니다. 이것이 사중 결합의 구조적 증거예요.',
    ],
    quizzes: [
      {
        q: '[Re₂Cl₈]²⁻에서 Re의 산화수와 결합 차수는?',
        options: ['+3, 4', '+2, 3', '+4, 2'],
        answer: 0,
        exp: '−2 = 2Re + 8×(−1) → Re = +3, d⁴. 두 Re의 전자 8개가 σ²π⁴δ²로 들어가 결합 차수 4입니다.',
      },
      {
        q: '[Re₂Cl₈]²⁻가 가려진(eclipsed) 형태인 이유는?',
        options: ['Cl끼리 끌어당겨서', 'd_xy끼리의 δ 겹침이 가려진 형태에서만 최대라서', 'σ 결합이 비틀림에 민감해서'],
        answer: 1,
        exp: 'σ, π 겹침은 축 둘레 회전에 무관하지만 δ 겹침은 cos 2χ로 줄어 45°에서 사라집니다. 입체 반발을 감수하고 가려진 형태를 택해요.',
      },
      {
        q: '금속당 d⁵인 M₂ 이핵 착물의 결합 차수는? (σ²π⁴δ²δ*²)',
        options: ['4', '3.5', '3'],
        answer: 2,
        exp: '결합 전자 8, 반결합 전자 2 → (8 − 2)/2 = 3입니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('d', '금속당 d 전자 수 (dⁿ–dⁿ)', { min: 1, max: 9, step: 1, value: p.d, fmt: (v) => `d${v}` })}
      ${slider('chi', '비틀림 각 χ', { min: 0, max: 45, step: 1, value: p.chi, unit: '°' })}
      ${note(exampleFor(p), 'teal')}
    `;
  },

  render(p) {
    const nE = p.d * 2;
    const lv = fillLevels(nE, p.chi);
    const bondE = lv.filter((l) => l.bond > 0).reduce((s, l) => s + l.e, 0);
    const antiE = lv.filter((l) => l.bond < 0).reduce((s, l) => s + l.e, 0);
    const bo = (bondE - antiE) / 2;
    const cos2 = Math.max(0, Math.cos((2 * p.chi * Math.PI) / 180));
    const dNet = (lv[2].e - lv[3].e) / 2; // δ 기여 (형식)

    // 왼쪽: MO 도표
    const cx = 200, gy = (E) => 160 - E * 38;
    const ao = (x) => [0, 1, 2, 3, 4].map((i) => `<line x1="${x - 18}" y1="${gy(0) - 16 + i * 8}" x2="${x + 18}" y2="${gy(0) - 16 + i * 8}" stroke="#94A3B8" stroke-width="2"/>`).join('');
    const levels = lv.map((L) => {
      const y = gy(L.E);
      const w = L.n === 2 ? 2 : 1;
      let left = L.e;
      const boxes = [];
      for (let j = 0; j < w; j++) {
        const bx = cx - (w - 1) * 26 + j * 52;
        const ne = Math.min(2, left); left -= ne;
        boxes.push(`<line x1="${bx - 20}" y1="${y}" x2="${bx + 20}" y2="${y}" stroke="${L.bond > 0 ? '#0F766E' : '#BE123C'}" stroke-width="3"/>
          ${ne >= 1 ? `<text x="${bx - 6}" y="${y - 3}" font-size="15" text-anchor="middle" fill="#DC2626" font-weight="800">↑</text>` : ''}
          ${ne >= 2 ? `<text x="${bx + 6}" y="${y - 3}" font-size="15" text-anchor="middle" fill="#2563EB" font-weight="800">↓</text>` : ''}`);
      }
      return `${boxes.join('')}${text(cx + 66, y + 4, L.k, { size: 12, weight: 800, color: L.bond > 0 ? '#0F766E' : '#BE123C' })}`;
    }).join('');
    const left = `
      ${text(20, 16, `M₂ 이핵 MO 도표 · d${p.d}–d${p.d} (전자 ${nE}개)`, { size: 11, weight: 800 })}
      ${ao(60)}${ao(340)}
      ${text(60, gy(0) + 38, 'M (5d)', { size: 10, anchor: 'middle', opacity: 0.7 })}
      ${text(340, gy(0) + 38, 'M (5d)', { size: 10, anchor: 'middle', opacity: 0.7 })}
      ${levels}
      ${pin(cx - 40, gy(lv[2].E), 1, { dx: -26 })}
    `;

    // 오른쪽: 위에서 본 두 MCl₄ 단위 (χ 비틀림) + d_xy 겹침
    const ox = 510, oy = 110, r = 58;
    const sq = (rot, color, dash) => [0, 1, 2, 3].map((i) => {
      const a = ((rot + 45 + i * 90) * Math.PI) / 180;
      const x = ox + r * Math.cos(a), y = oy + r * Math.sin(a);
      return `<line x1="${ox}" y1="${oy}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="3" ${dash ? 'stroke-dasharray="5 3"' : ''}/><circle cx="${x}" cy="${y}" r="9" fill="${color}" fill-opacity="${dash ? 0.45 : 0.9}"/>`;
    }).join('');
    const right = `
      ${text(410, 16, 'M–M 축 방향에서 본 모습', { size: 11, weight: 800 })}
      ${sq(p.chi, '#16A34A', true)}${sq(0, '#15803D', false)}
      <circle cx="${ox}" cy="${oy}" r="13" fill="#475569"/>
      ${text(ox, oy + 4, 'M', { size: 11, weight: 800, anchor: 'middle', color: '#fff' })}
      ${text(ox, 196, `χ = ${p.chi}° ${p.chi === 0 ? '(가려진 형태)' : p.chi === 45 ? '(엇갈린 형태)' : ''}`, { size: 11, weight: 700, anchor: 'middle' })}
      <rect x="420" y="212" width="180" height="16" rx="8" fill="#E2E8F0"/>
      <rect x="420" y="212" width="${180 * cos2}" height="16" rx="8" fill="#7C3AED"/>
      ${text(510, 244, `δ 겹침 ∝ cos 2χ = ${cos2.toFixed(2)}`, { size: 10.5, weight: 700, anchor: 'middle', color: '#6D28D9' })}
      ${pin(420 + 180 * cos2, 220, 2, { dy: -20 })}
      ${text(410, 280, `결합 차수 = (${bondE} − ${antiE}) / 2 = ${bo}`, { size: 12, weight: 800, mono: true })}
    `;

    const name = ['없음', '단일', '이중', '삼중', '사중', '오중'][Math.round(bo)] || '';
    return {
      cond: `d${p.d}–d${p.d} · 전자 ${nE}개 · χ = ${p.chi}°`,
      svg: stageSvg(`${left}${right}`, 300),
      metrics: [
        { label: '결합 차수', value: `${bo}${Number.isInteger(bo) ? ` (${name})` : ''}`, color: 'teal' },
        { label: '전자 배치', value: lv.filter((l) => l.e).map((l) => `${l.k}${l.e}`).join(' '), color: 'indigo', small: true },
        { label: 'δ 순기여', value: dNet === 0 ? '0 (비틀림 무관)' : `${dNet} × cos2χ`, color: 'amber', small: true },
        { label: '선호 형태', value: dNet > 0 ? '가려진 형태' : '엇갈려도 됨', color: 'sky', small: true },
      ],
    };
  },
};
