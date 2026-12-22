import { slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 2A. UV-Vis 분광광도계 광학 경로 & Beer-Lambert 편차
// 시료: 흡수 극대 525 nm, ε_max = 1.50 mM⁻¹cm⁻¹ (가우스 띠, 표준편차 35 nm), b = 1.00 cm
const LMAX = 525, SIG = 35, EMAX = 1.5, B = 1;
const eps = (l) => EMAX * Math.exp(-((l - LMAX) ** 2) / (2 * SIG * SIG));

function wlColor(l) {
  if (l < 440) return '#7C3AED';
  if (l < 490) return '#2563EB';
  if (l < 560) return '#059669';
  if (l < 590) return '#CA8A04';
  if (l < 630) return '#EA580C';
  return '#DC2626';
}

// 슬릿 띠너비(삼각형 창) 안 파장들의 투과를 평균 + 미광
function absObs(c, lam, slit, stray) {
  let num = 0, den = 0;
  const n = 21;
  for (let i = 0; i < n; i++) {
    const d = -slit + (2 * slit * i) / (n - 1);
    const w = slit > 0 ? 1 - Math.abs(d) / slit : 1;
    if (w <= 0) continue;
    num += w * 10 ** (-eps(lam + d) * B * c);
    den += w;
  }
  const T = num / den;
  const s = stray / 100;
  return -Math.log10((T + s) / (1 + s));
}

export default {
  id: '2A',
  code: '2A',
  title: 'UV-Vis 분광광도계 광학 경로 & Beer-Lambert 편차',
  defaults: { lam: 525, slit: 2, stray: 0.1, c: 0.6 },
  meta: {
    subtitle: '측정 파장, 출구 슬릿 띠너비, 미광을 바꾸며 흡광도–농도 검량선이 곧은 직선에서 아래로 휘어지는 까닭을 광학 경로와 흡수 스펙트럼으로 함께 봅니다.',
    tags: ['A = εbc', '띠너비 (다색광)', '미광', '권장 흡광도 범위'],
    presets: [
      { label: '이상적 (극대 · 좁은 슬릿)', values: { lam: 525, slit: 1, stray: 0 } },
      { label: '봉우리 옆에서 측정', values: { lam: 575, slit: 10 } },
      { label: '미광 1 %', values: { lam: 525, slit: 2, stray: 1 } },
      { label: '너무 진한 시료', values: { c: 1.6 } },
    ],
    summary: [
      'Beer-Lambert 법칙 A = εbc는 단색광, 묽은 용액, 흡수 물질의 평형 변화가 없을 때 성립합니다. 이때 검량선은 원점을 지나는 직선이고 기울기는 εb입니다.',
      '슬릿을 넓히면 띠너비 안의 여러 파장이 함께 들어옵니다. ε가 작은 파장의 빛은 진한 용액에서도 잘 빠져나와 겉보기 흡광도를 낮추므로 곡선이 아래로 휩니다. 흡수 극대(ε가 평평한 곳)에서 측정하면 이 오차가 가장 작습니다.',
      '미광(시료를 거치지 않거나 엉뚱한 파장의 빛)은 진한 용액에서 상대적으로 커져 흡광도에 천장을 만듭니다. 그래서 정량은 보통 A = 0.2 ~ 1.0 사이에서 합니다.',
    ],
    quizzes: [
      {
        q: '고농도에서 검량선이 아래로 휘는 기기적 원인은?',
        options: ['넓은 슬릿에 의한 다색광과 미광', '큐벳이 길어짐', '램프 온도가 낮아짐'],
        answer: 0,
        exp: '시료가 강하게 흡수할수록 투과광이 줄어 미광과 비흡수 파장 빛의 몫이 상대적으로 커지고, 겉보기 흡광도가 실제보다 작게 나옵니다.',
      },
      {
        q: '측정 파장을 흡수 극대(525 nm)에 두는 가장 큰 이유는?',
        options: ['색이 가장 예뻐서', '감도가 최대이고 ε가 평평해 띠너비 오차가 가장 작아서', '미광이 0이 되어서'],
        answer: 1,
        exp: '봉우리 꼭대기에서는 파장이 조금 달라도 ε가 거의 같아 다색광 편차가 작고, 기울기(감도)도 가장 큽니다.',
      },
      {
        q: '미광이 1 %일 때 흡광도가 넘기 어려운 대략의 한계는?',
        options: ['A ≈ 1', 'A ≈ 2', 'A ≈ 5'],
        answer: 1,
        exp: '투과율이 0에 가까워져도 미광 1 %는 남으므로 A = −log(0.01) ≈ 2 근처에서 포화됩니다.',
      },
    ],
    guide: {
      axes: ['왼쪽 아래 · 가로축 농도 c (mM), 세로축 흡광도 A', '오른쪽 아래 · 가로축 파장 λ (nm), 세로축 몰흡광계수 ε'],
      points: [
        { n: 1, title: '원점 근처의 곧은 구간', see: '묽은 쪽에서 실선(실측)과 점선(이상)이 겹치는 부분.', means: '여기서는 A = εbc가 잘 맞습니다. 기울기 = εb이므로 기울기만 알면 농도를 바로 구해요.' },
        { n: 2, title: '실선이 점선에서 떨어지는 곳', see: '진한 쪽에서 실측 곡선이 아래로 휘며 평평해지는 부분.', means: '다색광·미광 때문에 흡광도가 덜 나옵니다(음의 편차). 이 구간의 시료는 희석해서 다시 재야 합니다.' },
        { n: 3, title: '슬릿 창과 흡수 봉우리의 위치', see: '오른쪽 스펙트럼에서 주황색 창의 너비와 봉우리 경사.', means: '창 안에서 ε가 많이 변할수록(봉우리 옆, 넓은 창) 휘어짐이 큽니다. 창이 봉우리 꼭대기에 좁게 있으면 직선이 오래 유지돼요.' },
      ],
      eqs: [
        { f: 'A = −log(P/P₀) = ε·b·c', terms: [['P₀, P', '들어간 빛, 나온 빛의 세기'], ['ε', '몰흡광계수 (mM⁻¹cm⁻¹)'], ['b', '광로 길이 1.00 cm']], read: 'A가 1 늘 때마다 나오는 빛이 1/10로 줄어요. A = 1이면 10 %, A = 2면 1 %만 나옵니다.' },
        { f: 'A_obs = −log[(Σ wᵢ·10^(−εᵢbc) + s) / (1 + s)]', terms: [['wᵢ', '슬릿 창 안 각 파장의 몫'], ['s', '미광 비율']], read: '여러 파장의 투과율을 먼저 평균하고 나서 log를 취하기 때문에, ε가 작은 파장이 평균을 끌어올려 A가 작게 나옵니다.' },
      ],
      theory: '분광광도계의 빛은 광원 → 회절격자(파장 분산) → 출구 슬릿(파장 고르기) → 큐벳(흡수) → 검출기(PMT) 순서로 지납니다. 슬릿이 좁을수록 단색에 가깝지만 빛이 줄어 잡음이 커지므로, 시료 흡수 띠너비의 1/10 정도 슬릿을 고르는 것이 보통입니다.',
    },
  },

  controls(p) {
    return `
      ${slider('lam', '측정 파장 λ', { min: 420, max: 640, step: 5, value: p.lam, unit: 'nm' })}
      ${slider('slit', '슬릿 띠너비 (반너비)', { min: 0.5, max: 30, step: 0.5, value: p.slit, unit: 'nm', fmt: (v) => v.toFixed(1) })}
      ${slider('stray', '미광', { min: 0, max: 3, step: 0.05, value: p.stray, unit: '%', fmt: (v) => v.toFixed(2) })}
      ${slider('c', '시료 농도 c', { min: 0.05, max: 2, step: 0.05, value: p.c, unit: 'mM', fmt: (v) => v.toFixed(2) })}
      ${note('시료의 흡수 극대는 525 nm(초록 빛을 흡수해 자주색으로 보임)입니다. 봉우리 옆으로 옮기고 슬릿을 넓혀 보세요.', 'teal')}
    `;
  },

  render(p) {
    const col = wlColor(p.lam);
    const aI = eps(p.lam) * B * p.c;
    const aO = absObs(p.c, p.lam, p.slit, p.stray);
    const T = 10 ** -aO;
    const dev = aI > 0 ? ((aO - aI) / aI) * 100 : 0;

    // 광학 경로 (위)
    const y = 62;
    const gap = Math.max(3, Math.min(18, p.slit * 0.8));
    const outW = Math.max(1.2, 6 * T);
    const optics = `
      <circle cx="44" cy="${y}" r="16" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/><circle cx="44" cy="${y}" r="6" fill="#F59E0B"/>
      ${text(44, y + 32, '광원', { size: 10, anchor: 'middle', weight: 600 })}
      <line x1="60" y1="${y}" x2="146" y2="${y}" stroke="#F59E0B" stroke-width="4"/>
      <rect x="146" y="${y - 22}" width="10" height="44" rx="2" fill="#334155" transform="rotate(-18 151 ${y})"/>
      ${text(151, y + 32, '회절격자', { size: 10, anchor: 'middle', weight: 600 })}
      ${['#7C3AED', '#2563EB', '#059669', '#CA8A04', '#DC2626'].map((c, i) => `<line x1="154" y1="${y}" x2="236" y2="${y - 20 + i * 10}" stroke="${c}" stroke-width="1.6" opacity="0.55"/>`).join('')}
      <line x1="154" y1="${y}" x2="236" y2="${y}" stroke="${col}" stroke-width="3.5"/>
      <rect x="236" y="${y - 30}" width="7" height="${30 - gap / 2}" fill="#0F172A"/><rect x="236" y="${y + gap / 2}" width="7" height="${30 - gap / 2}" fill="#0F172A"/>
      ${text(240, y + 44, '출구 슬릿', { size: 10, anchor: 'middle', weight: 600 })}
      <line x1="243" y1="${y}" x2="330" y2="${y}" stroke="${col}" stroke-width="${Math.max(2, gap * 0.35)}"/>
      <rect x="330" y="${y - 24}" width="40" height="48" rx="4" fill="#F0FDFA" stroke="#0F766E" stroke-width="1.6"/>
      <rect x="332" y="${y - 16}" width="36" height="38" fill="#A21CAF" fill-opacity="${Math.min(0.8, 0.08 + p.c * 0.38).toFixed(2)}"/>
      ${text(350, y + 40, '큐벳 b = 1 cm', { size: 10, anchor: 'middle', weight: 600 })}
      <line x1="370" y1="${y}" x2="452" y2="${y}" stroke="${col}" stroke-width="${outW.toFixed(1)}"/>
      ${text(410, y - 10, `P = ${(T * 100).toFixed(1)}% P₀`, { size: 9.5, anchor: 'middle', color: '#475569', mono: true })}
      <rect x="452" y="${y - 26}" width="170" height="52" rx="10" fill="#0F172A"/>
      ${text(537, y - 8, 'PMT 검출기', { size: 9.5, anchor: 'middle', color: '#94A3B8' })}
      ${text(537, y + 12, `A = ${aO.toFixed(3)}`, { size: 15, anchor: 'middle', weight: 800, color: '#34D399', mono: true })}`;

    // 검량선 (왼쪽 아래)
    const X0 = 50, Y0 = 136, W = 300, H = 160;
    const cMax = 2, aMax = 3.2;
    const gx = (c) => X0 + (c / cMax) * W;
    const gy = (a) => Y0 + H - (Math.min(a, aMax) / aMax) * H;
    const ideal = [], obs = [];
    for (let i = 0; i <= 80; i++) { const c = (cMax * i) / 80; ideal.push([gx(c), gy(eps(p.lam) * B * c)]); obs.push([gx(c), gy(absObs(c, p.lam, p.slit, p.stray))]); }
    let devC = cMax;
    for (let i = 1; i <= 80; i++) { const c = (cMax * i) / 80; const ai = eps(p.lam) * B * c; if (ai > 0.02 && (ai - absObs(c, p.lam, p.slit, p.stray)) / ai > 0.05) { devC = c; break; } }
    let ticks = '';
    for (let c = 0; c <= cMax + 1e-9; c += 0.5) ticks += text(gx(c), Y0 + H + 14, c.toFixed(1), { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let a = 0; a <= aMax; a += 1) ticks += text(X0 - 6, gy(a) + 3, a.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 });

    // 흡수 스펙트럼 (오른쪽 아래)
    const X1 = 420, W1 = 200;
    const hx = (l) => X1 + ((l - 400) / 260) * W1;
    const hy = (e) => Y0 + H - (e / (EMAX * 1.15)) * H;
    const sp = [];
    for (let l = 400; l <= 660; l += 4) sp.push([hx(l), hy(eps(l))]);
    let t2 = '';
    for (let l = 400; l <= 660; l += 50) t2 += text(hx(l), Y0 + H + 14, l, { size: 9.5, anchor: 'middle', opacity: 0.7 });

    const svg = stageSvg(`
      ${text(20, 18, `단일 빔 UV-Vis 광학 경로 (λ = ${p.lam} nm, 띠너비 ±${p.slit.toFixed(1)} nm)`, { size: 11.5, weight: 800 })}
      ${optics}
      <rect x="${X0}" y="${gy(1.0)}" width="${W}" height="${gy(0.2) - gy(1.0)}" fill="#0F766E" fill-opacity="0.07"/>
      ${text(X0 + W - 4, gy(1.0) + 12, '권장 A 0.2~1.0', { size: 9, anchor: 'end', color: '#0F766E', weight: 700 })}
      ${polyline(ideal, '#94A3B8', 1.8, '5 4')}
      ${polyline(obs, '#A21CAF', 2.5)}
      <circle cx="${gx(p.c)}" cy="${gy(aO)}" r="6" fill="#A21CAF" stroke="#fff" stroke-width="2"/>
      ${axes(X0, Y0, W, H, '농도 c (mM)', '흡광도 A')}${ticks}
      ${pin(gx(Math.min(0.15, devC * 0.4)), gy(eps(p.lam) * B * Math.min(0.15, devC * 0.4)), 1, { dx: 16, dy: -16 })}
      ${devC < cMax ? pin(gx(devC), gy(absObs(devC, p.lam, p.slit, p.stray)), 2, { dx: 14, dy: 18 }) : ''}

      <rect x="${hx(p.lam - p.slit)}" y="${Y0}" width="${Math.max(2, hx(p.lam + p.slit) - hx(p.lam - p.slit))}" height="${H}" fill="#F59E0B" fill-opacity="0.22"/>
      <line x1="${hx(p.lam)}" y1="${Y0}" x2="${hx(p.lam)}" y2="${Y0 + H}" stroke="${col}" stroke-width="1.6"/>
      ${polyline(sp, '#0F172A', 2.2)}
      ${axes(X1, Y0, W1, H, 'λ (nm)', 'ε')}${t2}
      ${pin(hx(p.lam + p.slit), Y0 + 18, 3, { dx: 14, dy: 0 })}
    `, 332);

    return {
      cond: `λ = ${p.lam} nm (ε = ${eps(p.lam).toFixed(3)}) · 띠너비 ±${p.slit.toFixed(1)} nm · 미광 ${p.stray.toFixed(2)} % · c = ${p.c.toFixed(2)} mM`,
      svg,
      metrics: [
        { label: '이론 흡광도 A = εbc', value: aI.toFixed(3), color: 'dark' },
        { label: '실측 흡광도', value: aO.toFixed(3), color: 'indigo' },
        { label: '편차', value: `${dev.toFixed(1)} %`, color: Math.abs(dev) > 5 ? 'rose' : 'teal' },
        { label: '투과율 %T', value: `${(T * 100).toFixed(1)} %`, color: 'amber' },
      ],
    };
  },
};
