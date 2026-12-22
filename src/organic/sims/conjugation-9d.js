import { slider, toggle, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 9-D. 공액 길이와 UV-Vis 흡수 (상자 속 자유 전자 모형)
const HP = 6.62607e-34, ME = 9.10938e-31, C = 2.99792e8;
const BOND = 1.40e-10; // 평균 C–C 결합 길이 (m)
// 실험 λmax (nm): 에틸렌, 뷰타다이엔, 헥사트라이엔 … β-카로틴(11, 고리 비틀림으로 약간 짧음)
const EXP = { 1: 165, 2: 217, 3: 258, 4: 290, 5: 334, 6: 364, 8: 410, 10: 447, 11: 452 };
const NAMES = { 1: '에틸렌', 2: '1,3-뷰타다이엔', 3: '1,3,5-헥사트라이엔', 4: '옥타테트라엔', 11: 'β-카로틴' };

function model(n) {
  const N = 2 * n; // π 전자 수
  const L = (2 * n + 1) * BOND; // 양 끝에 결합 하나씩 더한 상자 길이
  const dE = ((HP ** 2) * (N + 1)) / (8 * ME * L ** 2);
  return { N, L, dE, lam: (HP * C) / dE * 1e9 };
}
function expLam(n) {
  if (EXP[n]) return EXP[n];
  const ks = Object.keys(EXP).map(Number);
  const lo = Math.max(...ks.filter((k) => k < n)), hi = Math.min(...ks.filter((k) => k > n));
  return EXP[lo] + ((EXP[hi] - EXP[lo]) * (n - lo)) / (hi - lo);
}
// 파장 → 화면 색
function lamRGB(l) {
  let r = 0, g = 0, b = 0;
  if (l >= 380 && l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else if (l <= 750) { r = 1; }
  return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
}
function seenColor(l) {
  if (l < 400) return { name: '무색 (자외선 흡수)', css: '#F8FAFC' };
  if (l < 435) return { name: '연노랑 (보라 흡수)', css: '#FDE68A' };
  if (l < 480) return { name: '노랑~주황 (파랑 흡수)', css: '#FBBF24' };
  if (l < 500) return { name: '주황~빨강 (청록 흡수)', css: '#F97316' };
  if (l < 560) return { name: '자주 (초록 흡수)', css: '#A21CAF' };
  if (l < 595) return { name: '파랑~보라 (노랑 흡수)', css: '#4F46E5' };
  return { name: '청록 (빨강 흡수)', css: '#0D9488' };
}

export default {
  id: '9D',
  code: '9-D',
  title: '공액 길이와 UV-Vis 흡수',
  defaults: { n: 2, show: true },
  meta: {
    subtitle: 'C=C 공액이 길어질수록 HOMO–LUMO 간격이 줄어 λmax가 길어지는 원리를 상자 속 입자 모형과 실험값으로 비교',
    tags: ['π → π* 전이', 'HOMO–LUMO 간격', '상자 속 입자', '보색'],
    presets: [
      { label: '뷰타다이엔 (2)', values: { n: 2 } },
      { label: '헥사트라이엔 (3)', values: { n: 3 } },
      { label: '레티날 근처 (6)', values: { n: 6 } },
      { label: 'β-카로틴 (11)', values: { n: 11 } },
    ],
    summary: [
      '공액 π 전자를 길이 L인 상자 속 입자로 보면 Eₖ = k²h²/(8mL²) 이고, π 전자 N개가 아래부터 2개씩 채워집니다. 가장 낮은 흡수는 HOMO(k = N/2) → LUMO(k = N/2 + 1) 전이입니다.',
      'ΔE = h²(N+1)/(8mL²) 에서 N과 L이 함께 커지면 ΔE가 줄어 λmax가 길어집니다. 공액 C=C가 8개쯤 넘으면 흡수가 가시광에 들어와 색이 보입니다(β-카로틴은 파랑을 흡수해 주황색).',
      '단순 모형은 공액이 길수록 실험보다 λ를 크게 예측합니다. 실제 폴리엔은 단일·이중 결합 길이가 교대로 달라(결합 길이 교대) 간격이 0으로 줄지 않고 일정 값에 다가가기 때문입니다.',
    ],
    quizzes: [
      {
        q: '공액 이중 결합 수가 늘 때 λmax가 길어지는 직접적인 이유는?',
        options: ['분자량이 커져서', 'HOMO–LUMO 에너지 간격이 작아져서', 'σ 결합이 늘어나서'],
        answer: 1,
        exp: 'λ = hc/ΔE 이므로 HOMO–LUMO 간격이 작아질수록 더 긴 파장의 빛을 흡수합니다.',
      },
      {
        q: 'π 전자가 6개인 헥사트라이엔에서 HOMO와 LUMO의 상자 양자수 k는?',
        options: ['k = 2 → 3', 'k = 3 → 4', 'k = 6 → 7'],
        answer: 1,
        exp: '한 준위에 전자 2개씩 → 6개는 k = 1, 2, 3을 채웁니다. HOMO = 3, LUMO = 4 입니다.',
      },
      {
        q: 'β-카로틴(λmax ≈ 452 nm)이 주황색으로 보이는 이유는?',
        options: ['주황 빛을 흡수해서', '파랑 빛을 흡수하고 나머지(보색)가 보여서', '형광을 내서'],
        answer: 1,
        exp: '파랑~청록 영역을 흡수하므로 우리 눈에는 보색인 노랑~주황이 보입니다.',
      },
    ],
  },

  controls(p) {
    const m = model(p.n);
    return `
      ${slider('n', '공액 C=C 수', { min: 1, max: 11, step: 1, value: p.n, fmt: (v) => `${v}개${NAMES[v] ? ` (${NAMES[v]})` : ''}` })}
      ${toggle('show', '실험값 점 보기', p.show)}
      ${note(`π 전자 N = ${m.N}개, 상자 길이 L = (2n+1) × 1.40 Å = ${(m.L * 1e10).toFixed(1)} Å`, 'teal')}
    `;
  },

  render(p) {
    const m = model(p.n);
    const lamE = expLam(p.n);
    const kH = p.n, kL = p.n + 1;
    // 왼쪽: 상자 준위
    const X0 = 40, Y0 = 30, H = 260;
    const kTop = kL + 1;
    const ey = (k) => Y0 + H - ((k * k) / (kTop * kTop)) * (H - 10);
    let lv = '';
    for (let k = 1; k <= kTop; k++) {
      const y = ey(k);
      const col = k === kH ? '#0F766E' : k === kL ? '#BE185D' : '#334155';
      lv += `<line x1="${X0 + 20}" y1="${y}" x2="${X0 + 120}" y2="${y}" stroke="${col}" stroke-width="${k === kH || k === kL ? 2.6 : 1.6}"/>`;
      if (kTop <= 8 || k >= kH - 1) lv += text(X0 + 14, y + 4, `k=${k}`, { size: 9, anchor: 'end', opacity: 0.75, mono: true });
      if (k <= kH && (kTop <= 8 || y - ey(k - 1) > 6 || k === kH)) lv += `${text(X0 + 58, y - 3, '↑', { size: 12, weight: 800, color: '#0F766E', anchor: 'middle' })}${text(X0 + 82, y - 3, '↓', { size: 12, weight: 800, color: '#0F766E', anchor: 'middle' })}`;
    }
    lv += `<line x1="${X0 + 150}" y1="${ey(kH)}" x2="${X0 + 150}" y2="${ey(kL) + 8}" stroke="#F59E0B" stroke-width="2.4"/><path d="M${X0 + 150} ${ey(kL)} l-5 9 h10z" fill="#F59E0B"/>`;
    lv += text(X0 + 158, (ey(kH) + ey(kL)) / 2 + 4, 'hν', { size: 11, weight: 800, color: '#D97706' });
    lv += text(X0 + 126, ey(kH) + 4, 'HOMO', { size: 9, weight: 700, color: '#0F766E' }) + text(X0 + 126, ey(kL) + 4, 'LUMO', { size: 9, weight: 700, color: '#BE185D' });
    lv += text(X0, Y0 - 10, '상자 속 π 준위', { size: 10.5, weight: 700 });

    // 오른쪽: λmax vs n
    const G0 = 290, GW = 300, GY = 30, GH = 220;
    const lmin = 100, lmax = 900;
    const gx = (n) => G0 + ((n - 1) / 10) * GW;
    const gy = (l) => GY + GH - ((l - lmin) / (lmax - lmin)) * GH;
    const modelPts = [];
    for (let n = 1; n <= 11; n += 0.25) modelPts.push([gx(n), gy(Math.min(lmax, model(n).lam))]);
    const vis = `<rect x="${G0}" y="${gy(750)}" width="${GW}" height="${gy(380) - gy(750)}" fill="url(#vis9d)" fill-opacity="0.22"/>`;
    let ticks = '';
    for (let n = 1; n <= 11; n += 2) ticks += text(gx(n), GY + GH + 14, n, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let l = 200; l <= 800; l += 200) ticks += `<line x1="${G0 - 4}" y1="${gy(l)}" x2="${G0}" y2="${gy(l)}" stroke="currentColor" stroke-opacity="0.5"/>${text(G0 - 6, gy(l) + 4, l, { size: 9.5, anchor: 'end', opacity: 0.7 })}`;
    const expDots = p.show ? Object.entries(EXP).map(([n, l]) => `<rect x="${gx(+n) - 4}" y="${gy(l) - 4}" width="8" height="8" fill="#0F172A" transform="rotate(45 ${gx(+n)} ${gy(l)})"/>`).join('') : '';
    const seen = seenColor(lamE);
    const svg = stageSvg(`
      <defs><linearGradient id="vis9d" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="${lamRGB(390)}"/><stop offset="0.25" stop-color="${lamRGB(470)}"/><stop offset="0.45" stop-color="${lamRGB(530)}"/><stop offset="0.65" stop-color="${lamRGB(580)}"/><stop offset="1" stop-color="${lamRGB(700)}"/>
      </linearGradient></defs>
      ${lv}
      ${vis}
      ${axes(G0, GY, GW, GH, '공액 C=C 수 n', 'λmax (nm)')}${ticks}
      ${text(G0 + GW - 4, gy(400) - 4, '가시광 영역', { size: 9.5, anchor: 'end', opacity: 0.75 })}
      ${polyline(modelPts, '#BE185D', 2.2, '6 4')}
      ${expDots}
      <line x1="${gx(p.n)}" y1="${GY}" x2="${gx(p.n)}" y2="${GY + GH}" stroke="#F59E0B" stroke-width="1.4"/>
      <circle cx="${gx(p.n)}" cy="${gy(Math.min(lmax, m.lam))}" r="6" fill="#BE185D" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${gx(p.n)}" cy="${gy(lamE)}" r="6" fill="#0F766E" stroke="#fff" stroke-width="1.5"/>
      ${text(G0 + 8, GY + 12, '- - 상자 모형', { size: 10, weight: 700, color: '#BE185D' })}
      ${text(G0 + 8, GY + 26, '◆ 실험값', { size: 10, weight: 700 })}
      <rect x="290" y="286" width="40" height="40" rx="8" fill="${seen.css}" stroke="#CBD5E1"/>
      ${text(340, 302, `실험 λmax ≈ ${lamE.toFixed(0)} nm → 보이는 색`, { size: 10.5, weight: 700 })}
      ${text(340, 320, seen.name, { size: 10.5, color: '#0F766E', weight: 700 })}
    `);
    return {
      cond: `공액 C=C ${p.n}개 · π 전자 ${m.N}개 · L = ${(m.L * 1e10).toFixed(1)} Å`,
      svg,
      metrics: [
        { label: 'HOMO → LUMO', value: `k = ${kH} → ${kL}`, color: 'indigo' },
        { label: '모형 ΔE', value: `${(m.dE / 1.602e-19).toFixed(2)} eV`, color: 'amber' },
        { label: '모형 λmax', value: `${m.lam.toFixed(0)} nm`, color: 'rose' },
        { label: '실험 λmax', value: `${lamE.toFixed(0)} nm${EXP[p.n] ? '' : ' (보간)'}`, color: 'teal' },
      ],
    };
  },
};
