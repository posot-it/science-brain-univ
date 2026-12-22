import { choice, slider, note, stageSvg, text } from '../../lab-kit/ui.js';

// 10B. 라디칼 할로젠화의 선택성 (통계 인자 × 상대 반응성)
// 25 °C 상대 반응성 (1° : 2° : 3°): Cl· ≈ 1 : 3.8 : 5.0, Br· ≈ 1 : 82 : 1600
// 온도 의존: 반응성 비 = exp(ΔEa / RT) 꼴로 두고, 25 °C 값에서 ΔEa를 역산합니다.
const R = 8.314;
const HAL = {
  Cl: { label: 'Cl₂ / hν', rel: { 1: 1, 2: 3.8, 3: 5.0 }, dH: '약 −4 kJ/mol (발열)', ts: '이른 전이 상태 (반응물 닮음)' },
  Br: { label: 'Br₂ / hν', rel: { 1: 1, 2: 82, 3: 1600 }, dH: '약 +63 kJ/mol (흡열)', ts: '늦은 전이 상태 (라디칼 닮음)' },
};
const ALK = {
  propane: { label: '프로페인 CH₃CH₂CH₃', H: [{ type: 1, n: 6, prod: '1-할로프로페인' }, { type: 2, n: 2, prod: '2-할로프로페인' }] },
  isobutane: { label: '아이소뷰테인 (CH₃)₃CH', H: [{ type: 1, n: 9, prod: '1-할로-2-메틸프로페인' }, { type: 3, n: 1, prod: '2-할로-2-메틸프로페인' }] },
  butane: { label: '뷰테인 CH₃CH₂CH₂CH₃', H: [{ type: 1, n: 6, prod: '1-할로뷰테인' }, { type: 2, n: 4, prod: '2-할로뷰테인' }] },
  methylbutane: { label: '2-메틸뷰테인', H: [{ type: 1, n: 9, prod: '1° 생성물 2종' }, { type: 2, n: 2, prod: '2° 생성물' }, { type: 3, n: 1, prod: '3° 생성물' }] },
};
const COL = { 1: '#0EA5E9', 2: '#F59E0B', 3: '#DC2626' };

function relAt(hal, type, T) {
  const r25 = HAL[hal].rel[type];
  const dEa = R * 298 * Math.log(r25);
  return Math.exp(dEa / (R * T));
}

export default {
  id: '10B',
  code: '10B',
  title: '라디칼 할로젠화의 선택성',
  defaults: { alk: 'propane', hal: 'Cl', T: 298 },
  meta: {
    subtitle: '알케인과 할로젠, 온도를 바꾸며 수소 개수(통계)와 라디칼 안정도(반응성)가 생성물 비율을 어떻게 나누는지 확인',
    tags: ['1° < 2° < 3° 라디칼', '통계 인자', '반응성-선택성', '하몬드 가설'],
    presets: [
      { label: '프로페인 + Cl₂', values: { alk: 'propane', hal: 'Cl', T: 298 } },
      { label: '프로페인 + Br₂', values: { alk: 'propane', hal: 'Br', T: 298 } },
      { label: '아이소뷰테인 + Br₂', values: { alk: 'isobutane', hal: 'Br', T: 298 } },
      { label: 'Cl₂, 고온 (600 K)', values: { hal: 'Cl', T: 600 } },
    ],
    summary: [
      '생성물 비율 = (그 종류 수소의 개수) × (그 수소의 상대 반응성)입니다. 수소 개수는 1°가 많아 유리하고, 반응성은 더 안정한 라디칼을 만드는 3° > 2° > 1° 순입니다.',
      '염소화는 수소 떼기 단계가 발열이라 전이 상태가 반응물을 닮아(이른 전이 상태) 라디칼 안정도 차이가 덜 반영됩니다. 그래서 반응성 비가 1 : 3.8 : 5로 작아 여러 생성물이 섞입니다.',
      '브로민화는 수소 떼기가 흡열이라 전이 상태가 라디칼을 닮아(하몬드 가설) 안정도 차이가 크게 반영됩니다 (1 : 82 : 1600). "반응성이 낮을수록 선택성이 높다"는 원리이고, 온도를 올리면 선택성이 떨어집니다.',
    ],
    quizzes: [
      {
        q: '프로페인 염소화에서 2-클로로프로페인 비율은? (1° : 2° 반응성 = 1 : 3.8)',
        options: ['약 25 %', '약 56 %', '약 97 %'],
        answer: 1,
        exp: '1°: 6 × 1 = 6, 2°: 2 × 3.8 = 7.6 → 7.6 / 13.6 ≈ 56 %입니다.',
      },
      {
        q: '브로민화가 염소화보다 선택적인 이유는?',
        options: ['Br·가 더 반응성이 커서', '수소 떼기가 흡열이라 전이 상태가 라디칼을 닮아 안정도 차이가 크게 반영되므로', 'Br₂가 더 무거워서'],
        answer: 1,
        exp: '하몬드 가설: 흡열 단계의 전이 상태는 생성물(라디칼)과 비슷해 라디칼 안정도가 활성화 에너지 차이로 크게 나타납니다.',
      },
      {
        q: '온도를 높이면 생성물 분포는?',
        options: ['통계 비율(수소 개수 비)에 가까워진다', '3° 생성물만 남는다', '변하지 않는다'],
        answer: 0,
        exp: '높은 온도에서는 kT가 커져 활성화 에너지 차이의 영향이 줄고, 수소 개수가 비율을 더 많이 정합니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('alk', '알케인', Object.entries(ALK).map(([k, v]) => ({ value: k, label: v.label })), p.alk, 1)}
      ${choice('hal', '할로젠', Object.entries(HAL).map(([k, v]) => ({ value: k, label: v.label })), p.hal, 2)}
      ${slider('T', '온도', { min: 250, max: 700, step: 5, value: p.T, fmt: (v) => `${v} K (${(v - 273).toFixed(0)} °C)` })}
      ${note(`${HAL[p.hal].label}: 수소 떼기 ΔH ${HAL[p.hal].dH}<br>${HAL[p.hal].ts}`, 'teal')}
    `;
  },

  render(p) {
    const a = ALK[p.alk];
    const rows = a.H.map((h) => ({ ...h, rel: relAt(p.hal, h.type, p.T) }));
    rows.forEach((r) => { r.score = r.n * r.rel; });
    const tot = rows.reduce((s, r) => s + r.score, 0);
    const nTot = rows.reduce((s, r) => s + r.n, 0);
    rows.forEach((r) => { r.frac = r.score / tot; r.stat = r.n / nTot; });
    const major = rows.reduce((m, r) => (r.frac > m.frac ? r : m), rows[0]);

    // 위: 계산 표
    let y = 34;
    let table = `
      ${text(20, 20, '생성물 비율 = 수소 개수 × 상대 반응성', { size: 11.5, weight: 800 })}
      ${text(30, y + 14, '수소 종류', { size: 10, weight: 700, opacity: 0.7 })}${text(160, y + 14, '개수', { size: 10, weight: 700, opacity: 0.7, anchor: 'middle' })}${text(240, y + 14, '반응성', { size: 10, weight: 700, opacity: 0.7, anchor: 'middle' })}${text(330, y + 14, '곱', { size: 10, weight: 700, opacity: 0.7, anchor: 'middle' })}${text(410, y + 14, '생성물', { size: 10, weight: 700, opacity: 0.7 })}`;
    y += 24;
    rows.forEach((r) => {
      table += `
        <rect x="20" y="${y}" width="600" height="28" rx="8" fill="${r === major ? '#FFF7ED' : '#F8FAFC'}" stroke="${r === major ? '#FDBA74' : '#E2E8F0'}"/>
        <circle cx="36" cy="${y + 14}" r="6" fill="${COL[r.type]}"/>
        ${text(48, y + 18, `${r.type}° 수소`, { size: 11, weight: 700 })}
        ${text(160, y + 18, r.n, { size: 11, mono: true, anchor: 'middle' })}
        ${text(240, y + 18, `× ${r.rel.toFixed(r.rel < 10 ? 2 : 0)}`, { size: 11, mono: true, anchor: 'middle' })}
        ${text(330, y + 18, `= ${r.score.toFixed(r.score < 100 ? 1 : 0)}`, { size: 11, mono: true, anchor: 'middle', weight: 700 })}
        ${text(410, y + 18, r.prod, { size: 10.5 })}`;
      y += 34;
    });

    // 아래: 두 막대 (통계 비율 vs 실제 비율)
    const BY = 200;
    const stack = (yy, key, label) => {
      let x = 120;
      let out = text(20, yy + 17, label, { size: 10.5, weight: 700 });
      rows.forEach((r) => {
        const w = r[key] * 480;
        out += `<rect x="${x}" y="${yy}" width="${Math.max(0, w)}" height="26" fill="${COL[r.type]}" fill-opacity="0.85"/>`;
        if (w > 44) out += text(x + w / 2, yy + 17, `${(r[key] * 100).toFixed(0)} %`, { size: 10.5, weight: 800, anchor: 'middle', color: '#fff' });
        x += w;
      });
      return out;
    };
    const bars = `
      ${text(20, BY - 12, '생성물 분포 비교', { size: 11.5, weight: 800 })}
      ${stack(BY, 'stat', '수소 개수만')}
      ${stack(BY + 36, 'frac', `실제 (${p.T} K)`)}
      ${[1, 2, 3].filter((t) => rows.some((r) => r.type === t)).map((t, i) => `<circle cx="${130 + i * 80}" cy="${BY + 84}" r="5" fill="${COL[t]}"/>${text(140 + i * 80, BY + 88, `${t}°`, { size: 10 })}`).join('')}
      ${text(20, BY + 118, `주생성물: ${major.prod} (${(major.frac * 100).toFixed(1)} %)`, { size: 12, weight: 800, color: '#C2410C' })}
    `;

    const svg = stageSvg(`${table}${bars}`, 340);
    const sel = Math.max(...rows.map((r) => r.rel));
    return {
      cond: `${a.label} · ${HAL[p.hal].label} · T = ${p.T} K`,
      svg,
      metrics: [
        { label: '주생성물 비율', value: `${(major.frac * 100).toFixed(1)} %`, color: 'amber' },
        { label: '주생성물', value: `${major.type}° 할로젠화물`, color: 'rose', small: true },
        { label: '가장 큰 반응성 비', value: `${sel.toFixed(sel < 10 ? 2 : 0)} : 1`, color: 'indigo' },
        { label: '수소 개수만의 비율', value: `${(major.stat * 100).toFixed(0)} %`, color: 'sky' },
      ],
    };
  },
};
