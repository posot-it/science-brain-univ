import { choice, slider, toggle, note, stageSvg, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 12C. β-수소 제거: 알킬 착물이 언제 분해되는가
// 조건 ① β 탄소에 H가 있다 ② 금속에 빈자리(16전자 이하) ③ M–C–C–H가 syn-평면(이면각 ≈ 0°)
// 상대 속도 ∝ [β-H] × [빈자리] × cos²(이면각)  (이면각 90° 이상이면 0)
const ALKYL = {
  et: { label: '에틸 –CH₂CH₃', beta: 3, why: 'β 탄소에 H가 3개라 조건만 맞으면 쉽게 제거됩니다.' },
  bu: { label: 'n-뷰틸 –CH₂CH₂Et', beta: 2, why: 'β-H가 있어 1-뷰텐과 M–H로 분해됩니다. 알켄 이성질화의 원인이기도 해요.' },
  me: { label: '메틸 –CH₃', beta: 0, why: 'β 탄소가 아예 없어 β-수소 제거가 불가능합니다.' },
  np: { label: '네오펜틸 –CH₂C(CH₃)₃', beta: 0, why: 'β 탄소가 4차라 H가 없습니다. 안정한 알킬 착물을 만들 때 씁니다.' },
  bz: { label: '벤질 –CH₂Ph', beta: 0, why: 'β 자리가 방향족 고리 탄소라 제거할 H가 없습니다(제거하면 방향족성이 깨짐).' },
  nb: { label: '1-노보닐 (다리목)', beta: 2, lock: 90, why: 'β-H는 있지만 생길 알켄이 다리목 이중 결합(브레트 규칙 위반)이고, M–C–C–H가 syn-평면이 될 수 없습니다.' },
};

export default {
  id: '12C',
  code: '12C',
  title: 'β-수소 제거와 알킬 착물의 안정성',
  defaults: { R: 'et', vac: true, dih: 0 },
  meta: {
    subtitle: '알킬의 종류, 금속의 빈자리, M–C–C–H 이면각을 바꾸며 β-수소 제거가 일어나는 세 조건을 확인하고, 안정한 알킬 착물을 설계하는 방법 연결',
    tags: ['β-수소 제거', 'syn-평면', '빈자리 (16e)', '네오펜틸·벤질'],
    presets: [
      { label: '에틸 + 빈자리 (빠름)', values: { R: 'et', vac: true, dih: 0 } },
      { label: '18전자 (빈자리 없음)', values: { R: 'et', vac: false, dih: 0 } },
      { label: '네오펜틸 (β-H 없음)', values: { R: 'np', vac: true, dih: 0 } },
      { label: '이면각 90° (평면 불가)', values: { R: 'et', vac: true, dih: 90 } },
    ],
    summary: [
      'β-수소 제거는 M–CH₂–CH₂R에서 β 탄소의 H가 금속으로 옮겨 가며 M–H와 알켄(CH₂=CHR)이 생기는 반응으로, 1,2-삽입의 역반응입니다. 산화수는 그대로, 배위수 +1, 전자 수 +2예요.',
      '세 조건이 모두 필요합니다: ① β 탄소에 H가 있을 것, ② 금속에 H와 알켄이 들어갈 빈자리가 있을 것(16전자 이하), ③ M–C–C–H가 같은 평면(syn-평면, 이면각 ≈ 0°)을 이룰 수 있을 것. 11B의 β-아고스틱 상호작용이 바로 이 반응 직전 모습이에요.',
      '그래서 안정한 알킬 착물은 β-H가 없는 메틸·네오펜틸·벤질을 쓰거나, 18전자로 빈자리를 막거나, 고리 구조로 syn-평면을 막아 만듭니다. 반대로 촉매에서는 β-수소 제거가 헥 반응의 생성물 방출, 중합의 사슬 종결로 쓰여요.',
    ],
    quizzes: [
      {
        q: '다음 중 β-수소 제거가 일어날 수 없는 알킬은?',
        options: ['에틸', 'n-프로필', '네오펜틸'],
        answer: 2,
        exp: '네오펜틸 –CH₂C(CH₃)₃의 β 탄소는 4차 탄소라 H가 없습니다.',
      },
      {
        q: '18전자 알킬 착물이 β-수소 제거를 하려면 먼저 무엇이 필요한가?',
        options: ['리간드 해리로 빈자리 만들기', '산화적 첨가', '온도를 낮추기'],
        answer: 0,
        exp: 'β-수소 제거는 전자 수를 2 늘리므로 18전자 착물은 먼저 리간드 하나를 잃어 16전자가 되어야 합니다.',
      },
      {
        q: 'β-수소 제거 전이 상태에서 M–C–C–H 원자의 배치는?',
        options: ['anti-평면 (180°)', 'syn-평면 (0°)', '서로 수직 (90°)'],
        answer: 1,
        exp: '금속과 β-H가 같은 쪽 같은 평면에 있어야 4중심 전이 상태를 이룰 수 있습니다.',
      },
    ],
  },

  controls(p) {
    const A = ALKYL[p.R];
    return `
      ${choice('R', '알킬 리간드', Object.entries(ALKYL).map(([k, v]) => ({ value: k, label: v.label })), p.R, 2)}
      ${toggle('vac', '금속에 빈자리 있음 (16전자 이하)', p.vac)}
      ${slider('dih', 'M–C–C–H 이면각', { min: 0, max: 180, step: 5, value: A.lock ?? p.dih, unit: '°' })}
      ${note(A.why, A.beta ? 'teal' : 'amber')}
    `;
  },

  render(p) {
    const A = ALKYL[p.R];
    const dih = A.lock ?? p.dih;
    const geo = dih >= 90 ? 0 : Math.cos((dih * Math.PI) / 180) ** 2;
    const conds = [
      ['β 탄소에 H', A.beta > 0],
      ['빈자리 (≤ 16e)', p.vac],
      ['syn-평면 가능', geo > 0.05 && !A.lock],
    ];
    const relK = (A.beta / 3) * (p.vac ? 1 : 0) * geo * (A.lock ? 0 : 1);

    // 왼쪽: 뉴먼 투영 (C_α 앞, C_β 뒤) — M이 앞쪽 위, β-H가 뒤쪽에서 이면각만큼 회전
    const cx = 160, cy = 150, r = 70;
    const front = [[90, 'M', '#475569'], [210, 'H', '#94A3B8'], [330, 'H', '#94A3B8']];
    const bLabels = A.beta >= 2 ? ['H', A.beta === 3 ? 'H' : 'R', A.beta === 3 ? 'H' : 'H'] : A.label.includes('네오') ? ['CH₃', 'CH₃', 'CH₃'] : A.label.includes('벤질') ? ['Ph', '', ''] : ['', '', ''];
    const back = [0, 120, 240].map((o, i) => [90 + dih + o, bLabels[i], i === 0 && A.beta > 0 ? '#DB2777' : '#64748B']);
    const pos = (deg, rr) => [cx + rr * Math.cos((-deg * Math.PI) / 180), cy + rr * Math.sin((-deg * Math.PI) / 180)];
    const newman = `
      ${text(30, 18, '뉴먼 투영 (앞 Cα, 뒤 Cβ)', { size: 11, weight: 800 })}
      ${A.label.startsWith('메틸') ? `${text(cx, cy, 'β 탄소 없음', { size: 13, weight: 800, anchor: 'middle', color: '#B45309' })}` : `
      ${back.map(([d, l, col]) => { const [x, y] = pos(d, r + 26); const [x0, y0] = pos(d, 40); return l ? `<line x1="${x0}" y1="${y0}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="2.5"/>${text(x + (x - cx) * 0.18, y + (y - cy) * 0.18 + 4, l, { size: 11, weight: 800, anchor: 'middle', color: col })}` : ''; }).join('')}
      <circle cx="${cx}" cy="${cy}" r="40" fill="#fff" stroke="#334155" stroke-width="2.5"/>
      ${front.map(([d, l, col]) => { const [x, y] = pos(d, r); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="3"/>${text(x + (x - cx) * 0.18, y + (y - cy) * 0.18 + 4, l, { size: 12, weight: 800, anchor: 'middle', color: col })}`; }).join('')}
      ${text(cx, 268, `M–C–C–H 이면각 ${dih}°`, { size: 11, weight: 700, anchor: 'middle', color: '#BE185D' })}`}
      ${pin(cx + 14, cy - r - 6, 1, { dx: 30, dy: -6 })}
    `;

    // 오른쪽: 세 조건 체크 + 상대 속도
    const right = `
      ${text(340, 18, 'β-수소 제거 세 조건', { size: 11, weight: 800 })}
      ${conds.map(([l, ok], i) => `
        <rect x="340" y="${36 + i * 46}" width="270" height="36" rx="10" fill="${ok ? '#F0FDFA' : '#FFF1F2'}" stroke="${ok ? '#5EEAD4' : '#FDA4AF'}"/>
        ${text(356, 59 + i * 46, ok ? '✓' : '✕', { size: 15, weight: 800, color: ok ? '#0F766E' : '#BE123C' })}
        ${text(380, 59 + i * 46, l, { size: 12, weight: 700 })}`).join('')}
      ${text(340, 190, '상대 속도', { size: 11, weight: 800 })}
      <rect x="340" y="200" width="270" height="20" rx="10" fill="#E2E8F0"/>
      <rect x="340" y="200" width="${270 * relK}" height="20" rx="10" fill="#DB2777"/>
      ${text(340, 244, relK > 0.05 ? `→ M–H + 알켄으로 분해 (${(relK * 100).toFixed(0)} %)` : '→ 알킬 착물이 안정하게 남아요', { size: 12, weight: 800, color: relK > 0.05 ? '#BE185D' : '#0F766E' })}
      ${pin(340 + 270 * relK, 210, 2, { dy: 24 })}
    `;

    return {
      cond: `${A.label} · 빈자리 ${p.vac ? '있음' : '없음'} · 이면각 ${dih}°`,
      svg: stageSvg(`${newman}${right}`, 290),
      metrics: [
        { label: 'β-H 개수', value: `${A.beta}개`, color: 'indigo' },
        { label: 'cos²(이면각)', value: geo.toFixed(2), color: 'teal' },
        { label: '상대 속도', value: `${(relK * 100).toFixed(0)} %`, color: 'rose' },
        { label: '결과', value: relK > 0.05 ? '분해 (알켄 + M–H)' : '안정', color: 'sky', small: true },
      ],
    };
  },
};
