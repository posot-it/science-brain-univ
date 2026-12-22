import { choice, note, stageSvg, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11B. 합토수 · 다리 리간드 · NO · 아고스틱 전자 세기 (이온법)
// 총 전자 = 금속 dⁿ (산화수 반영) + Σ 리간드 주개 전자 + M–M 결합(금속당 1)
// 같은 착물이라도 리간드를 어떻게 보느냐(η⁵/η³, NO⁺/NO⁻, C–H 아고스틱)에 따라 숫자가 바뀝니다.
const COMPLEX = {
  allyl: {
    label: '알릴 망가니즈 카보닐',
    variants: [
      { label: 'η³-알릴 Mn(CO)₄', metal: 'Mn', ox: 1, d: 6, lig: [['η³-C₃H₅⁻', 4, 1], ['CO', 2, 4]], why: '알릴 음이온의 세 탄소가 모두 결합하면 4전자 주개(LX)입니다.' },
      { label: 'η¹-알릴 Mn(CO)₅', metal: 'Mn', ox: 1, d: 6, lig: [['η¹-C₃H₅⁻', 2, 1], ['CO', 2, 5]], why: '한 탄소만 붙으면 2전자(X)라 CO가 하나 더 들어와야 18전자가 됩니다.' },
    ],
  },
  cpw: {
    label: 'Cp₂W(CO)₂ (고리 미끄러짐)',
    variants: [
      { label: '(η⁵-Cp)(η³-Cp)W(CO)₂', metal: 'W', ox: 2, d: 4, lig: [['η⁵-Cp⁻', 6, 1], ['η³-Cp⁻', 4, 1], ['CO', 2, 2]], why: '한 Cp 고리가 η³로 미끄러져 18전자를 지킵니다 (실제 구조).' },
      { label: '(η⁵-Cp)₂W(CO)₂ (가상)', metal: 'W', ox: 2, d: 4, lig: [['η⁵-Cp⁻', 6, 2], ['CO', 2, 2]], why: '두 고리가 모두 η⁵면 20전자가 되어 불안정합니다.' },
    ],
  },
  arene: {
    label: '벤젠·Cp 샌드위치',
    variants: [
      { label: '(η⁶-C₆H₆)Cr(CO)₃', metal: 'Cr', ox: 0, d: 6, lig: [['η⁶-C₆H₆', 6, 1], ['CO', 2, 3]], why: '벤젠의 π 전자 6개가 모두 금속에 주어집니다 (L₃).' },
      { label: '페로센 (η⁵-Cp)₂Fe', metal: 'Fe', ox: 2, d: 6, lig: [['η⁵-Cp⁻', 6, 2]], why: 'Cp⁻ 두 개가 각각 6전자, Fe(II) d⁶과 합쳐 18전자입니다.' },
    ],
  },
  fe2: {
    label: 'Fe₂(CO)₉ (다리 CO)',
    variants: [
      { label: 'Fe–Fe 결합 포함', metal: 'Fe', ox: 0, d: 8, lig: [['말단 CO', 2, 3], ['μ-CO (Fe 하나당)', 1, 3]], mm: 1, why: '다리 CO는 두 금속에 1전자씩 나눠 주고, Fe–Fe 결합이 각 Fe에 1전자를 더합니다.' },
      { label: 'Fe–Fe 결합 무시', metal: 'Fe', ox: 0, d: 8, lig: [['말단 CO', 2, 3], ['μ-CO (Fe 하나당)', 1, 3]], mm: 0, why: '금속–금속 결합을 빼면 17전자가 되어, 홀전자가 남는 셈입니다.' },
    ],
  },
  mn2: {
    label: 'Mn₂(CO)₁₀',
    variants: [
      { label: 'Mn–Mn 결합 포함', metal: 'Mn', ox: 0, d: 7, lig: [['CO', 2, 5]], mm: 1, why: 'Mn(0) d⁷ + CO 5개 = 17, 두 Mn이 홀전자를 하나씩 내 Mn–Mn 결합을 만들어 18이 됩니다.' },
      { label: '•Mn(CO)₅ 단량체', metal: 'Mn', ox: 0, d: 7, lig: [['CO', 2, 5]], mm: 0, why: '빛을 쪼이면 Mn–Mn이 끊겨 17전자 라디칼이 생깁니다.', verdict: '반응성 큰 라디칼 중간체예요' },
    ],
  },
  fenp: {
    label: '[Fe(CN)₅(NO)]²⁻ (나이트로프루사이드)',
    variants: [
      { label: '직선 NO⁺ (L형)', metal: 'Fe', ox: 2, d: 6, lig: [['CN⁻', 2, 5], ['NO⁺ (직선, 180°)', 2, 1]], why: 'NO를 NO⁺로 보면 Fe(II) d⁶ → 18전자. 실제로 Fe–N–O는 거의 직선입니다.' },
      { label: '굽은 NO⁻ (X형)', metal: 'Fe', ox: 4, d: 4, lig: [['CN⁻', 2, 5], ['NO⁻ (굽음, ~120°)', 2, 1]], why: 'NO⁻로 보면 Fe(IV) d⁴ → 16전자가 되어 맞지 않습니다.' },
    ],
  },
  cono: {
    label: '[CoCl(en)₂(NO)]⁺',
    variants: [
      { label: '굽은 NO⁻ (X형)', metal: 'Co', ox: 3, d: 6, lig: [['Cl⁻', 2, 1], ['en', 4, 2], ['NO⁻ (굽음, ~120°)', 2, 1]], why: 'NO⁻로 보면 Co(III) d⁶ → 18전자. 실제로 Co–N–O가 굽어 있습니다.' },
      { label: '직선 NO⁺ (L형)', metal: 'Co', ox: 1, d: 8, lig: [['Cl⁻', 2, 1], ['en', 4, 2], ['NO⁺ (직선, 180°)', 2, 1]], why: 'NO⁺로 보면 Co(I) d⁸ → 20전자가 되어, 굽은 쪽이 맞습니다.' },
    ],
  },
  agostic: {
    label: 'EtTiCl₃(dmpe) (β-아고스틱)',
    variants: [
      { label: 'C–H 아고스틱 포함', metal: 'Ti', ox: 4, d: 0, lig: [['Cl⁻', 2, 3], ['dmpe', 4, 1], ['Et⁻', 2, 1], ['β-C–H (3중심 2전자)', 2, 1]], why: '전자가 부족한 Ti(IV)는 β-탄소의 C–H 결합 전자쌍을 끌어와 빈자리를 채웁니다.', verdict: 'd⁰ 초기 금속은 18 미만도 흔해요' },
      { label: '아고스틱 무시', metal: 'Ti', ox: 4, d: 0, lig: [['Cl⁻', 2, 3], ['dmpe', 4, 1], ['Et⁻', 2, 1]], why: '12전자로 매우 부족해서, Ti–C–C 각이 ~86°로 좁아지며 C–H가 금속 쪽으로 기울어집니다.' },
    ],
  },
};
const COLORS = ['#0F766E', '#7C3AED', '#0EA5E9', '#F59E0B', '#DB2777'];

export default {
  id: '11B',
  code: '11B',
  title: '합토수 · 다리 리간드 · NO 전자 세기',
  defaults: { cx: 'fenp', v: 0 },
  meta: {
    subtitle: '같은 착물을 η⁵/η³, 직선/굽은 NO, 금속–금속 결합, 아고스틱 C–H로 다르게 세어 보며 어느 해석이 18전자 규칙과 실제 구조에 맞는지 비교',
    tags: ['합토수 ηⁿ', '다리 리간드 μ', 'NO⁺ / NO⁻', '아고스틱', 'M–M 결합'],
    presets: [
      { label: '나이트로프루사이드 (직선 NO)', values: { cx: 'fenp', v: 0 } },
      { label: 'Co–NO 굽음', values: { cx: 'cono', v: 0 } },
      { label: 'Fe₂(CO)₉ 다리 CO', values: { cx: 'fe2', v: 0 } },
      { label: 'β-아고스틱 Ti', values: { cx: 'agostic', v: 0 } },
    ],
    summary: [
      '이온법 전자 세기 = 금속 dⁿ(형식 산화수를 뺀 d 전자) + 리간드 주개 전자의 합입니다. Cp⁻는 η⁵면 6전자, 알릴⁻는 η³면 4전자, η¹이면 2전자로, 붙은 탄소 수(합토수 η)에 따라 주는 전자가 달라집니다.',
      '다리 리간드 μ-CO는 두 금속에 1전자씩, 금속–금속 결합은 금속마다 1전자씩 더합니다. Mn₂(CO)₁₀, Fe₂(CO)₉는 이렇게 세어야 각 금속이 18전자가 됩니다.',
      'NO는 직선(M–N–O ≈ 180°)이면 NO⁺(2전자 L형)로, 굽으면(≈ 120°) NO⁻(2전자 X형)로 보고 금속 산화수를 2만큼 다르게 매깁니다. 전자가 부족한 d⁰ 금속은 C–H 결합 전자쌍을 끌어오는 아고스틱 상호작용(3중심 2전자)으로 빈자리를 메웁니다.',
    ],
    quizzes: [
      {
        q: '(η³-C₃H₅)Mn(CO)₄의 전자 수는? (이온법: Mn(I) d⁶)',
        options: ['16', '18', '20'],
        answer: 1,
        exp: 'd⁶ + η³-알릴⁻ 4 + CO 4×2 = 18전자입니다.',
      },
      {
        q: '[Fe(CN)₅(NO)]²⁻에서 NO를 NO⁺로 볼 때 Fe의 산화수와 전자 수는?',
        options: ['+2, 18전자', '+4, 16전자', '0, 20전자'],
        answer: 0,
        exp: '전하 −2 = Fe + 5×(−1) + (+1) → Fe = +2, d⁶ + 10 + 2 = 18전자입니다. 직선 Fe–N–O 구조와 맞아요.',
      },
      {
        q: '아고스틱 상호작용에 대한 설명으로 옳은 것은?',
        options: ['금속이 C–H σ 결합 전자쌍과 3중심 2전자 결합을 이룬다', '금속이 C=C π 결합과 결합한다', '수소가 금속에서 떨어져 나간다'],
        answer: 0,
        exp: '전자가 부족한 금속이 리간드의 C–H 결합을 끌어와 M···H–C 3중심 2전자 결합을 만듭니다. NMR에서 J(C–H)가 작아지고, β-수소 제거의 전 단계로 볼 수 있어요.',
      },
    ],
  },

  controls(p) {
    const c = COMPLEX[p.cx];
    const v = Math.min(p.v, c.variants.length - 1);
    return `
      ${choice('cx', '착물', Object.entries(COMPLEX).map(([k, o]) => ({ value: k, label: o.label })), p.cx, 2)}
      ${choice('v', '세는 방법', c.variants.map((o, i) => ({ value: i, label: o.label })), v, 2)}
      ${note(c.variants[v].why, 'teal')}
    `;
  },

  render(p) {
    const c = COMPLEX[p.cx];
    const vr = c.variants[Math.min(p.v, c.variants.length - 1)];
    const mm = vr.mm || 0;
    const parts = [[`${vr.metal}${vr.ox ? `(${['', 'I', 'II', 'III', 'IV'][vr.ox]})` : '(0)'} d${vr.d}`, vr.d], ...vr.lig.map(([n, e, k]) => [`${n}${k > 1 ? ` ×${k}` : ''}`, e * k])];
    if (mm) parts.push(['M–M 결합', mm]);
    const total = parts.reduce((s, [, e]) => s + e, 0);

    // 위: 전자 수 막대 (0~22)
    const X0 = 40, W = 560, Y = 54, Hb = 40;
    const gx = (e) => X0 + (e / 22) * W;
    let acc = 0;
    const bars = parts.map(([name, e], i) => {
      const x = gx(acc), w = gx(acc + e) - x;
      acc += e;
      return `<rect x="${x}" y="${Y}" width="${w}" height="${Hb}" fill="${i === 0 ? '#334155' : COLORS[(i - 1) % COLORS.length]}" fill-opacity="${i === 0 ? 0.85 : 0.8}" stroke="#fff" stroke-width="1.5"/>
        ${w > 18 ? text(x + w / 2, Y + Hb / 2 + 4, e, { size: 11, weight: 800, anchor: 'middle', color: '#fff' }) : ''}`;
    }).join('');
    const ok = total === 18;
    const top = `
      ${text(X0, 20, `${vr.label} · 금속 하나당 전자 수`, { size: 11.5, weight: 800 })}
      ${bars}
      <line x1="${gx(18)}" y1="${Y - 14}" x2="${gx(18)}" y2="${Y + Hb + 10}" stroke="#DC2626" stroke-width="2" stroke-dasharray="5 3"/>
      ${text(gx(18), Y - 18, '18', { size: 10.5, weight: 800, anchor: 'middle', color: '#DC2626' })}
      ${[0, 4, 8, 12, 16, 20].map((e) => text(gx(e), Y + Hb + 16, e, { size: 9.5, anchor: 'middle', opacity: 0.6 })).join('')}
      ${pin(gx(total), Y + Hb, 1, { dy: 28 })}
    `;

    // 아래: 항목 표
    const rows = parts.map(([name, e], i) => {
      const y = 140 + i * 22;
      return `<rect x="${X0}" y="${y - 12}" width="12" height="12" rx="3" fill="${i === 0 ? '#334155' : COLORS[(i - 1) % COLORS.length]}"/>
        ${text(X0 + 20, y - 2, name, { size: 11 })}
        ${text(X0 + 300, y - 2, `+${e}`, { size: 11, weight: 800, anchor: 'end', mono: true })}`;
    }).join('');
    const yEnd = 140 + parts.length * 22;
    const table = `
      ${text(X0, 118, '항목별 전자', { size: 11, weight: 800 })}
      ${rows}
      <line x1="${X0}" y1="${yEnd - 8}" x2="${X0 + 300}" y2="${yEnd - 8}" stroke="#CBD5E1"/>
      ${text(X0 + 20, yEnd + 8, '합계', { size: 11.5, weight: 800 })}
      ${text(X0 + 300, yEnd + 8, total, { size: 12, weight: 800, anchor: 'end', mono: true, color: ok ? '#0F766E' : '#DC2626' })}
      <rect x="380" y="118" width="220" height="${Math.max(110, yEnd - 100)}" rx="12" fill="${ok ? '#F0FDFA' : '#FFF1F2'}" stroke="${ok ? '#5EEAD4' : '#FDA4AF'}"/>
      ${text(490, 146, ok ? '18전자 ✓' : total < 18 ? `${total}전자 (부족)` : `${total}전자 (초과)`, { size: 15, weight: 800, anchor: 'middle', color: ok ? '#0F766E' : '#BE123C' })}
      ${text(490, 170, `형식 산화수 ${vr.metal}${vr.ox > 0 ? '+' : ''}${vr.ox}`, { size: 11, anchor: 'middle' })}
      ${text(490, 190, `d 전자 ${vr.d}개`, { size: 11, anchor: 'middle' })}
      ${text(490, 214, vr.verdict ? vr.verdict : ok ? '이 해석이 구조와 맞아요' : total < 18 ? '다른 해석을 찾아보세요' : '이 해석은 맞지 않아요', { size: 10.5, anchor: 'middle', weight: 700, opacity: 0.8 })}
    `;

    const ligE = parts.slice(1).reduce((s, [, e]) => s + e, 0) - mm;
    return {
      cond: `${c.label} · ${vr.label}`,
      svg: stageSvg(`${top}${table}`, Math.max(300, yEnd + 30)),
      metrics: [
        { label: '총 전자 수', value: `${total} e⁻`, color: ok ? 'teal' : 'rose' },
        { label: '형식 산화수', value: `${vr.ox > 0 ? '+' : ''}${vr.ox}`, color: 'indigo' },
        { label: '금속 d 전자', value: `d${vr.d}`, color: 'amber' },
        { label: '리간드 + M–M', value: `${ligE} + ${mm}`, color: 'sky', small: true },
      ],
    };
  },
};
