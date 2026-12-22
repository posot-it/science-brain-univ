import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 10C. 자기 감수율과 스핀 교차 (팔면체 착물)
// 고스핀 분율 γ = 1 / (1 + exp((ΔH − TΔS)/RT)),  T½ = ΔH/ΔS
// 스핀만 고려한 μ = √(n(n+2)) μB,  χ_M·T ≈ μ_eff² / 8 (cm³·K/mol)
const R = 8.314;
const ION = {
  fe2: { label: 'Fe(II) d⁶ (예: [Fe(ptz)₆]²⁺)', hsN: 4, lsN: 0, d: 6 },
  co2: { label: 'Co(II) d⁷', hsN: 3, lsN: 1, d: 7 },
  fe3: { label: 'Fe(III) d⁵', hsN: 5, lsN: 1, d: 5 },
};
const mu = (n) => Math.sqrt(n * (n + 2));

// 팔면체 t2g(3) / eg(2) 전자 배치
function fill(d, high) {
  const t = [0, 0, 0], e = [0, 0];
  let left = d;
  if (high) {
    const order = [['t', 0], ['t', 1], ['t', 2], ['e', 0], ['e', 1]];
    for (let pass = 0; pass < 2 && left > 0; pass++) for (const [k, i] of order) { if (left <= 0) break; if (k === 't') t[i]++; else e[i]++; left--; }
  } else {
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 3 && left > 0; i++) { t[i]++; left--; }
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 2 && left > 0; i++) { e[i]++; left--; }
  }
  return { t, e };
}

export default {
  id: '10C',
  code: '10C',
  title: '자기 감수율과 스핀 교차',
  defaults: { ion: 'fe2', T12: 200, dH: 12, T: 300 },
  meta: {
    subtitle: '온도를 내리고 올리며 고스핀과 저스핀 상태가 바뀌는 스핀 교차를 χT 곡선과 d 전자 배치로 확인하고, 홀전자 수와 자기 모멘트 연결',
    tags: ['μ = √(n(n+2))', '고스핀/저스핀', '스핀 교차 T½', 'χ_M T'],
    presets: [
      { label: 'Fe(II) 교차 (T½ = 200 K)', values: { ion: 'fe2', T12: 200, dH: 12, T: 300 } },
      { label: '저온 77 K (액체 질소)', values: { ion: 'fe2', T: 77 } },
      { label: '가파른 교차 (ΔH 큼)', values: { dH: 24, T: 200 } },
      { label: 'Fe(III) d⁵', values: { ion: 'fe3', T12: 250, dH: 10, T: 300 } },
    ],
    summary: [
      '팔면체 착물에서 d⁴~d⁷ 이온은 Δ_o와 짝짓기 에너지 P의 크기에 따라 홀전자가 많은 고스핀(Δ_o < P) 또는 적은 저스핀(Δ_o > P)이 됩니다. 두 값이 비슷하면 온도에 따라 상태가 바뀌는 스핀 교차가 일어납니다.',
      '저스핀은 에너지(ΔH)가 낮고, 고스핀은 eg 오비탈 전자 때문에 결합이 길어지고 진동이 많아 엔트로피(ΔS)가 큽니다. 그래서 낮은 온도에서는 저스핀, 높은 온도에서는 TΔS가 이겨 고스핀이 되며, 반씩 섞이는 온도가 T½ = ΔH/ΔS입니다.',
      '자기 모멘트는 홀전자 수 n으로 μ ≈ √(n(n+2)) μB이고, 측정량 χ_M T ≈ μ²/8은 고스핀 분율에 따라 변합니다. Fe(II) d⁶은 홀전자 4개(4.90 μB) ↔ 0개(반자성)로 바뀌어 색과 자성이 함께 바뀝니다.',
    ],
    quizzes: [
      {
        q: '고스핀 Fe(II) d⁶의 홀전자 수와 스핀만 고려한 μ는?',
        options: ['2개, 2.83 μB', '4개, 4.90 μB', '0개, 0 μB'],
        answer: 1,
        exp: 't₂g⁴e_g²로 홀전자 4개, μ = √(4×6) = 4.90 μB입니다.',
      },
      {
        q: '스핀 교차에서 높은 온도에 고스핀이 우세한 이유는?',
        options: ['고스핀의 엔트로피가 커서 TΔS가 ΔH를 이기므로', '고스핀의 에너지가 더 낮아서', '온도가 Δ_o를 키워서'],
        answer: 0,
        exp: 'ΔG = ΔH − TΔS에서 ΔH > 0이지만 ΔS > 0이라, T > T½이면 ΔG < 0으로 고스핀이 안정합니다.',
      },
      {
        q: 'ΔH = 12 kJ/mol, ΔS = 60 J/K·mol일 때 T½은?',
        options: ['20 K', '200 K', '720 K'],
        answer: 1,
        exp: 'T½ = ΔH/ΔS = 12000/60 = 200 K입니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('ion', '금속 이온', Object.entries(ION).map(([k, v]) => ({ value: k, label: v.label })), p.ion, 1)}
      ${slider('T', '온도 T', { min: 4, max: 400, step: 1, value: p.T, unit: 'K' })}
      ${slider('T12', '교차 온도 T½', { min: 80, max: 360, step: 5, value: p.T12, unit: 'K' })}
      ${slider('dH', 'ΔH (고스핀 − 저스핀)', { min: 4, max: 30, step: 0.5, value: p.dH, unit: 'kJ/mol' })}
      ${note(`ΔS = ΔH / T½ = ${((p.dH * 1000) / p.T12).toFixed(0)} J/K·mol · ΔH가 클수록 교차가 가팔라져요.`, 'teal')}
    `;
  },

  render(p) {
    const ion = ION[p.ion];
    const dS = (p.dH * 1000) / p.T12;
    const gam = (T) => 1 / (1 + Math.exp((p.dH * 1000 - T * dS) / (R * Math.max(T, 1))));
    const g = gam(p.T);
    const muHS = mu(ion.hsN), muLS = mu(ion.lsN);
    const mu2 = g * muHS ** 2 + (1 - g) * muLS ** 2;
    const chiT = mu2 / 8;
    const muEff = Math.sqrt(mu2);
    const chi = chiT / p.T;

    // 왼쪽: χT – T
    const X0 = 56, Y0 = 44, W = 300, H = 222;
    const yMax = Math.ceil((muHS ** 2 / 8) * 1.15 * 2) / 2;
    const gx = (T) => X0 + (T / 400) * W;
    const gy = (v) => Y0 + H - (v / yMax) * H;
    const pts = [], gp = [];
    for (let i = 1; i <= 200; i++) { const T = (400 * i) / 200; const gg = gam(T); pts.push([gx(T), gy((gg * muHS ** 2 + (1 - gg) * muLS ** 2) / 8)]); gp.push([gx(T), Y0 + H - gg * H]); }
    const left = `
      ${text(X0 - 20, 14, 'χ_M T – 온도 (스핀 교차 곡선)', { size: 11, weight: 800 })}
      ${polyline(gp, '#F59E0B', 1.4, '4 3')}
      ${polyline(pts, '#7C3AED', 2.8)}
      <line x1="${gx(p.T12)}" y1="${Y0}" x2="${gx(p.T12)}" y2="${Y0 + H}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      ${text(gx(p.T12) + 4, Y0 + 12, `T½ = ${p.T12} K`, { size: 9.5, weight: 700, opacity: 0.8 })}
      ${axes(X0, Y0, W, H, 'T (K)', 'χ_M T (cm³·K/mol)')}
      ${[0, 100, 200, 300, 400].map((T) => text(gx(T), Y0 + H + 14, T, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[0, yMax / 2, yMax].map((v) => text(X0 - 5, gy(v) + 3, v.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      <circle cx="${gx(p.T)}" cy="${gy(chiT)}" r="6.5" fill="#7C3AED" stroke="#fff" stroke-width="2"/>
      ${text(X0 + W - 4, Y0 + H - 8, '주황 점선: 고스핀 분율 γ', { size: 9.5, anchor: 'end', color: '#B45309' })}
    `;

    // 오른쪽: d 오비탈 배치 (HS / LS), 우세한 쪽 강조
    const box = (x, y, high, active) => {
      const f = fill(ion.d, high);
      const gap = high ? 34 : 64;
      const orb = (cx, cy, nE) => `
        <line x1="${cx - 14}" y1="${cy}" x2="${cx + 14}" y2="${cy}" stroke="#334155" stroke-width="2"/>
        ${nE >= 1 ? `<text x="${cx - 5}" y="${cy - 3}" font-size="15" text-anchor="middle" fill="#DC2626" font-weight="800">↑</text>` : ''}
        ${nE >= 2 ? `<text x="${cx + 5}" y="${cy - 3}" font-size="15" text-anchor="middle" fill="#2563EB" font-weight="800">↓</text>` : ''}`;
      const ty = y + 110, ey = ty - gap;
      return `
        <rect x="${x}" y="${y}" width="120" height="150" rx="10" fill="${active ? '#F5F3FF' : '#fff'}" stroke="${active ? '#7C3AED' : '#E2E8F0'}" stroke-width="${active ? 2 : 1}"/>
        ${text(x + 60, y + 18, high ? '고스핀' : '저스핀', { size: 11, weight: 800, anchor: 'middle', color: active ? '#6D28D9' : '#64748B' })}
        ${orb(x + 42, ey, f.e[0])}${orb(x + 78, ey, f.e[1])}
        ${orb(x + 26, ty, f.t[0])}${orb(x + 60, ty, f.t[1])}${orb(x + 94, ty, f.t[2])}
        ${text(x + 8, ey + 4, 'e_g', { size: 9, opacity: 0.7 })}${text(x + 8, ty + 14, 't₂g', { size: 9, opacity: 0.7 })}
        ${text(x + 60, y + 140, `홀전자 ${high ? ion.hsN : ion.lsN}개 · ${mu(high ? ion.hsN : ion.lsN).toFixed(2)} μB`, { size: 9.5, weight: 700, anchor: 'middle' })}`;
    };
    const right = `
      ${box(374, 20, false, g < 0.5)}${box(502, 20, true, g >= 0.5)}
      <rect x="374" y="184" width="248" height="26" rx="13" fill="#E2E8F0"/>
      <rect x="374" y="184" width="${248 * g}" height="26" rx="13" fill="#7C3AED" fill-opacity="0.85"/>
      ${text(386, 202, `저스핀 ${((1 - g) * 100).toFixed(0)} %`, { size: 10.5, weight: 800, color: g < 0.25 ? '#334155' : '#fff' })}
      ${text(612, 202, `고스핀 ${(g * 100).toFixed(0)} %`, { size: 10.5, weight: 800, anchor: 'end', color: g > 0.75 ? '#fff' : '#334155' })}
      ${text(374, 236, `ΔG(고스핀 − 저스핀) = ${((p.dH * 1000 - p.T * dS) / 1000).toFixed(2)} kJ/mol`, { size: 10.5, mono: true })}
      ${text(374, 256, p.T > p.T12 ? 'T > T½ → TΔS가 이겨 고스핀 우세' : 'T < T½ → ΔH가 이겨 저스핀 우세', { size: 10.5, weight: 700, color: '#6D28D9' })}
      ${text(374, 280, ion.lsN === 0 && g < 0.1 ? '거의 반자성 (홀전자 없음)' : '상자성', { size: 10.5, opacity: 0.8 })}
    `;

    const svg = stageSvg(`${left}${right}`, 300);
    return {
      cond: `${ion.label} · T = ${p.T} K · T½ = ${p.T12} K · ΔH = ${p.dH} kJ/mol`,
      svg,
      metrics: [
        { label: '고스핀 분율 γ', value: `${(g * 100).toFixed(1)} %`, color: 'amber' },
        { label: '유효 자기 모멘트 μ_eff', value: `${muEff.toFixed(2)} μB`, color: 'indigo' },
        { label: 'χ_M T', value: `${chiT.toFixed(2)} cm³·K/mol`, color: 'teal', small: true },
        { label: 'χ_M', value: `${(chi * 1000).toFixed(2)}×10⁻³ cm³/mol`, color: 'sky', small: true },
      ],
    };
  },
};
