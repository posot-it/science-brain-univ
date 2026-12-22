import { slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 9-A. 속도론적 지배 vs 열역학적 지배 (1,3-뷰타다이엔 + HBr → 1,2- / 1,4-첨가)
const R = 8.314, KB = 1.380649e-23, HP = 6.62607e-34;
// 알릴 양이온(C)을 0으로 둔 자유 에너지 (kJ/mol)
const E = { C: 0, TS12: 40.0, TS14: 42.2, P12: -60.0, P14: -64.5 };
const LOG_T0 = -3, LOG_T1 = 6; // 1 ms ~ 11.6일

const eyring = (dG, T) => ((KB * T) / HP) * Math.exp((-dG * 1000) / (R * T));

function solve3(A, b) {
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(A);
  return [0, 1, 2].map((i) => det(A.map((row, r) => row.map((v, c) => (c === i ? b[r] : v)))) / D);
}

// x = [C, P12, P14] 를 로그 시간 간격으로 적분 (음함수 오일러: 빠른/느린 속도가 섞여도 안정)
function simulate(Tc) {
  const T = Tc + 273.15;
  const k1 = eyring(E.TS12 - E.C, T), k2 = eyring(E.TS14 - E.C, T);
  const km1 = eyring(E.TS12 - E.P12, T), km2 = eyring(E.TS14 - E.P14, T);
  const M = [[-(k1 + k2), km1, km2], [k1, -km1, 0], [k2, 0, -km2]];
  let x = [1, 0, 0];
  let t = 0;
  const out = [];
  const N = 700;
  for (let i = 0; i <= N; i++) {
    const tn = 10 ** (-12 + ((LOG_T1 + 12) * i) / N);
    const dt = tn - t;
    const A = M.map((row, r) => row.map((v, c) => (r === c ? 1 : 0) - dt * v));
    x = solve3(A, x);
    t = tn;
    const lt = Math.log10(tn);
    if (lt >= LOG_T0 - 0.01) out.push({ lt, f14: x[2] / Math.max(1e-30, x[1] + x[2]) });
  }
  const Keq = Math.exp(((E.P12 - E.P14) * 1000) / (R * T));
  return { out, kin14: k2 / (k1 + k2), eq14: Keq / (1 + Keq), km1, km2 };
}

export default {
  id: '9A',
  code: '9-A',
  title: '속도론적 지배 vs 열역학적 지배',
  defaults: { T: -80, lt: 1 },
  meta: {
    subtitle: '1,3-뷰타다이엔 + HBr의 1,2-/1,4-첨가 생성물 비율이 온도와 반응 시간에 따라 뒤집히는 이유를 에너지 도표로 확인',
    tags: ['알릴 양이온', '1,2- vs 1,4-첨가', '에너지 도표', '가역성'],
    presets: [
      { label: '−80 °C, 짧게', values: { T: -80, lt: 1 } },
      { label: '0 °C, 1분', values: { T: 0, lt: 1.8 } },
      { label: '40 °C, 하루', values: { T: 40, lt: 4.94 } },
      { label: '저온 생성물을 데우면?', values: { T: 40, lt: 2 } },
    ],
    summary: [
      '공통 중간체(알릴 양이온)에서 두 길로 갈라질 때, 생성물이 되돌아오지 못하면 비율은 활성화 에너지 차이(ΔΔG‡)로 정해집니다. 이것이 속도론적 지배이고, 저온에서 1,2-생성물이 주로 생깁니다.',
      '온도가 높아 생성물이 다시 양이온으로 돌아갈 수 있으면(가역), 시간이 지나며 비율이 생성물 안정도 차이(ΔG°)로 정해집니다. 이것이 열역학적 지배이고, 더 치환된 이중 결합을 가진 1,4-생성물이 우세합니다.',
      '1,2-생성물이 빨리 생기는 이유는 Br⁻가 이온쌍으로 가까이 있는 C2(더 치환된 양이온 탄소)를 바로 공격하기 때문입니다. "더 빨리 생기는 것"과 "더 안정한 것"이 다를 수 있다는 것이 핵심입니다.',
    ],
    quizzes: [
      {
        q: '−80 °C에서 1,2-첨가 생성물이 주로 생기는 이유는?',
        options: ['1,2-생성물이 더 안정해서', '1,2-생성물로 가는 전이 상태가 더 낮고, 저온에서는 되돌아가지 않아서', '저온에서 Br⁻가 C4만 공격해서'],
        answer: 1,
        exp: '저온에서는 역반응이 사실상 멈춰서 처음 갈라질 때의 속도 비율(ΔΔG‡)이 그대로 남습니다.',
      },
      {
        q: '−80 °C에서 얻은 혼합물을 40 °C로 오래 두면?',
        options: ['그대로 유지된다', '1,4-생성물 비율이 늘어난다', '모두 뷰타다이엔으로 돌아간다'],
        answer: 1,
        exp: '40 °C에서는 C–Br 이온화가 다시 일어나 평형에 다가가고, 더 안정한 1,4-생성물 쪽으로 옮겨 갑니다.',
      },
      {
        q: '열역학적 지배에서 생성물 비율을 정하는 값은?',
        options: ['두 전이 상태의 에너지 차', '두 생성물의 자유 에너지 차 ΔG°', '양이온의 생성 속도'],
        answer: 1,
        exp: '평형에서는 [1,4]/[1,2] = exp(−ΔG°/RT) 로 생성물 안정도만이 비율을 정합니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('T', '반응 온도', { min: -80, max: 60, step: 1, value: p.T, unit: '°C' })}
      ${slider('lt', '반응 시간 (로그 눈금)', { min: LOG_T0, max: LOG_T1, step: 0.02, value: p.lt, fmt: (v) => { const s = 10 ** v; return s < 1 ? `${(s * 1000).toFixed(0)} ms` : s < 60 ? `${s.toFixed(1)} 초` : s < 3600 ? `${(s / 60).toFixed(1)} 분` : s < 86400 ? `${(s / 3600).toFixed(1)} 시간` : `${(s / 86400).toFixed(1)} 일`; } })}
      ${note('ΔG‡(1,2) = 40.0, ΔG‡(1,4) = 42.2 kJ/mol (양이온 기준) · 1,4-생성물이 4.5 kJ/mol 더 안정. 실험값(−80 °C 약 80:20, 40 °C 약 15:85)에 맞춘 모형입니다.', 'slate')}
    `;
  },

  render(p) {
    const sim = simulate(p.T);
    const cur = sim.out.reduce((a, b) => (Math.abs(b.lt - p.lt) < Math.abs(a.lt - p.lt) ? b : a));
    const f14 = cur.f14, f12 = 1 - f14;

    // 왼쪽: 에너지 도표
    const L0 = 30, LW = 270, LY = 40, LH = 230;
    const eMin = -72, eMax = 52;
    const ey = (e) => LY + LH - ((e - eMin) / (eMax - eMin)) * LH;
    const cx = L0 + LW / 2;
    const path = (x1, e1, xt, et, x2, e2, col) => {
      const [y1, yt, y2] = [ey(e1), ey(et), ey(e2)];
      return `<path d="M${x1} ${y1} C ${x1 + (xt - x1) * 0.55} ${y1}, ${xt - (xt - x1) * 0.35} ${yt}, ${xt} ${yt} C ${xt + (x2 - xt) * 0.35} ${yt}, ${x2 - (x2 - xt) * 0.55} ${y2}, ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="2.4"/>`;
    };
    const level = (x, e, label, col, anchor = 'middle') => `<line x1="${x - 22}" y1="${ey(e)}" x2="${x + 22}" y2="${ey(e)}" stroke="${col}" stroke-width="3"/>${text(x, ey(e) + 16, label, { size: 10, anchor, weight: 700, color: col })}`;
    const energy = `
      <line x1="${L0}" y1="${LY}" x2="${L0}" y2="${LY + LH}" stroke="currentColor" stroke-opacity="0.5"/>
      ${text(L0 - 4, LY - 10, 'G (kJ/mol)', { size: 10, opacity: 0.75 })}
      ${path(cx, 0, cx - 60, E.TS12, cx - 115, E.P12, '#BE185D')}
      ${path(cx, 0, cx + 60, E.TS14, cx + 115, E.P14, '#0F766E')}
      ${level(cx, 0, '알릴 양이온 + Br⁻', '#334155')}
      ${level(cx - 115, E.P12, '1,2-생성물', '#BE185D')}
      ${level(cx + 115, E.P14, '1,4-생성물', '#0F766E')}
      ${text(cx - 60, ey(E.TS12) - 8, 'TS 40.0', { size: 9.5, anchor: 'middle', color: '#BE185D', weight: 700 })}
      ${text(cx + 60, ey(E.TS14) - 8, 'TS 42.2', { size: 9.5, anchor: 'middle', color: '#0F766E', weight: 700 })}
      <line x1="${cx - 115}" y1="${ey(E.P14)}" x2="${cx + 90}" y2="${ey(E.P14)}" stroke="#94A3B8" stroke-dasharray="3 3"/>
      ${text(cx, ey(E.P14) - 5, 'ΔG° = 4.5 kJ/mol', { size: 9.5, anchor: 'middle', opacity: 0.75 })}
      ${text(L0 + 6, LY + LH + 24, '역반응 장벽: 1,2 → 100 · 1,4 → 106.7 kJ/mol', { size: 9.5, opacity: 0.75 })}`;

    // 오른쪽: 시간에 따른 1,4 비율
    const G0 = 360, GW = 250, GY = 40, GH = 200;
    const gx = (lt) => G0 + ((lt - LOG_T0) / (LOG_T1 - LOG_T0)) * GW;
    const gy = (f) => GY + GH - f * GH;
    let ticks = '';
    for (let lt = LOG_T0; lt <= LOG_T1; lt += 3) ticks += `<line x1="${gx(lt)}" y1="${GY + GH}" x2="${gx(lt)}" y2="${GY + GH + 4}" stroke="currentColor" stroke-opacity="0.5"/>${text(gx(lt), GY + GH + 15, `10${{ '-3': '⁻³', 0: '⁰', 3: '³', 6: '⁶' }[lt]} s`, { size: 9.5, anchor: 'middle', opacity: 0.7 })}`;
    const graph = `
      ${axes(G0, GY, GW, GH, '반응 시간 (로그)', '생성물 중 비율')}${ticks}
      <rect x="${G0}" y="${GY}" width="${GW}" height="${GH}" fill="#FDF2F8" fill-opacity="0.5"/>
      ${polyline(sim.out.map((o) => [gx(o.lt), gy(o.f14)]), '#0F766E', 2.6)}
      ${polyline(sim.out.map((o) => [gx(o.lt), gy(1 - o.f14)]), '#BE185D', 2.2, '5 4')}
      <line x1="${G0}" y1="${gy(sim.eq14)}" x2="${G0 + GW}" y2="${gy(sim.eq14)}" stroke="#0F766E" stroke-opacity="0.35" stroke-dasharray="2 3"/>
      ${text(G0 + GW - 2, gy(sim.eq14) - 4, `평형 1,4 = ${(sim.eq14 * 100).toFixed(0)}%`, { size: 9, anchor: 'end', color: '#0F766E', opacity: 0.85 })}
      <line x1="${gx(p.lt)}" y1="${GY}" x2="${gx(p.lt)}" y2="${GY + GH}" stroke="#F59E0B" stroke-width="1.6"/>
      <circle cx="${gx(p.lt)}" cy="${gy(f14)}" r="5" fill="#0F766E" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${gx(p.lt)}" cy="${gy(f12)}" r="5" fill="#BE185D" stroke="#fff" stroke-width="1.5"/>
      ${text(G0 + 6, GY + 14, '— 1,4-생성물', { size: 10, weight: 700, color: '#0F766E' })}
      ${text(G0 + 6, GY + 28, '- - 1,2-생성물', { size: 10, weight: 700, color: '#BE185D' })}
      <rect x="${G0}" y="${GY + GH + 30}" width="${GW}" height="16" rx="4" fill="#F1F5F9"/>
      <rect x="${G0}" y="${GY + GH + 30}" width="${GW * f12}" height="16" rx="4" fill="#BE185D" fill-opacity="0.8"/>
      ${text(G0 + 6, GY + GH + 42, `1,2 : 1,4 = ${(f12 * 100).toFixed(0)} : ${(f14 * 100).toFixed(0)}`, { size: 10, weight: 800, color: '#fff' })}`;

    const control = Math.abs(f14 - sim.kin14) < 0.03 && Math.abs(sim.kin14 - sim.eq14) > 0.05 ? '속도론적 지배' : Math.abs(f14 - sim.eq14) < 0.03 ? '열역학적 지배' : '넘어가는 중';
    const tEq = 1 / (sim.km1 * (1 - sim.kin14) + sim.km2 * sim.kin14);
    const fmtT = (s) => (s > 3.15e9 ? '사실상 ∞' : s > 86400 ? `${(s / 86400).toFixed(1)} 일` : s > 3600 ? `${(s / 3600).toFixed(1)} 시간` : s > 60 ? `${(s / 60).toFixed(1)} 분` : `${s.toFixed(2)} 초`);
    return {
      cond: `${p.T} °C · t = 10^${p.lt.toFixed(2)} s`,
      svg: stageSvg(energy + graph),
      metrics: [
        { label: '1,2-생성물', value: `${(f12 * 100).toFixed(1)} %`, color: 'rose' },
        { label: '1,4-생성물', value: `${(f14 * 100).toFixed(1)} %`, color: 'teal' },
        { label: '지금 지배 방식', value: control, color: 'amber' },
        { label: '평형까지 걸리는 시간 (약)', value: fmtT(tEq), color: 'indigo' },
      ],
    };
  },
};
