import { choice, slider, note, stageSvg, polyline, text, arrow } from '../../lab-kit/ui.js';

// 3A. 1차원 상자 속 입자
const H = 6.62607e-34, ME = 9.10938e-31, EV = 1.602177e-19, C = 2.99792e8;
const PARTICLES = {
  e: { label: '전자', m: ME },
  mu: { label: '뮤온 (207 mₑ)', m: 207 * ME },
};
const En = (n, L, m) => (n * n * H * H) / (8 * m * (L * 1e-9) ** 2) / EV; // eV

export default {
  id: '3A',
  code: '3A',
  title: '1차원 상자 속 입자 모델',
  animated: true,
  defaults: { n: 2, L: 1.0, part: 'e', show: 'psi' },
  meta: {
    subtitle: '양자수와 상자 길이를 바꾸며 정상파 모양, 마디 수, 에너지 준위 간격, 흡수 빛의 파장 확인',
    tags: ['정상파 ψ_n', '마디 n − 1개', 'E ∝ n²/L²', '공액 분자 흡수'],
    presets: [
      { label: '바닥 상태 n = 1', values: { n: 1, L: 1.0, part: 'e' } },
      { label: '부타디엔 π 전자 (0.58 nm, n = 2→3)', values: { n: 2, L: 0.58, part: 'e' } },
      { label: '높은 n = 8 (고전 극한)', values: { n: 8, show: 'prob' } },
      { label: '상자 2배 (2 nm)', values: { L: 2.0 } },
    ],
    summary: [
      '양쪽 벽에서 ψ = 0이어야 하므로 상자 안에는 반파장이 정수 개 들어가는 정상파 ψ_n = √(2/L) sin(nπx/L)만 남습니다. 그래서 에너지가 E_n = n²h²/(8mL²)로 띄엄띄엄 정해집니다.',
      'n = 1에서도 에너지가 0이 아닌 영점 에너지가 있고, n이 커질수록 마디(n − 1개)가 늘고 곡률이 커져 운동에너지가 n²에 비례해 커집니다. 준위 간격 E_{n+1} − E_n = (2n+1)h²/(8mL²)도 넓어집니다.',
      '상자가 길어지면 (L↑) 모든 준위가 1/L²로 내려가고 간격이 좁아져 더 긴 파장의 빛을 흡수합니다. 공액 사슬이 긴 색소일수록 색이 붉은 쪽으로 옮겨 가는 이유입니다.',
    ],
    quizzes: [
      {
        q: 'n = 4 상태에서 벽을 뺀 상자 안쪽 마디는 몇 개인가요?',
        options: ['2개', '3개', '4개'],
        answer: 1,
        exp: 'sin(4πx/L) = 0인 안쪽 점은 x/L = 1/4, 2/4, 3/4로 n − 1 = 3개입니다.',
      },
      {
        q: '상자 길이를 2배로 늘리면 n = 1 → 2 흡수 파장은?',
        options: ['2배 길어진다', '4배 길어진다', '그대로다'],
        answer: 1,
        exp: 'ΔE ∝ 1/L²이라 길이 2배면 ΔE가 1/4, 파장 λ = hc/ΔE는 4배가 됩니다.',
      },
      {
        q: '같은 상자에서 전자 대신 무거운 뮤온을 넣으면?',
        options: ['에너지 준위가 질량에 반비례해 낮아진다', '준위가 높아진다', '마디 수가 줄어든다'],
        answer: 0,
        exp: 'E_n ∝ 1/m이라 207배 무거운 뮤온은 준위가 1/207로 낮아집니다. 마디 수는 n으로만 정해집니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('n', '양자수 n', { min: 1, max: 8, step: 1, value: p.n })}
      ${slider('L', '상자 길이 L', { min: 0.3, max: 2.5, step: 0.01, value: p.L, unit: 'nm' })}
      ${choice('part', '입자', Object.entries(PARTICLES).map(([k, v]) => ({ value: k, label: v.label })), p.part, 2)}
      ${choice('show', '그림', [{ value: 'psi', label: '파동함수 ψ (진동)' }, { value: 'prob', label: '확률밀도 |ψ|²' }], p.show, 2)}
      ${note('오른쪽 사다리는 n = 1~8 준위예요. 화살표는 n → n+1 전이와 그때 흡수하는 빛입니다.', 'teal')}
    `;
  },

  render(p, t = 0) {
    const m = PARTICLES[p.part].m;
    const n = p.n;
    const E = En(n, p.L, m);
    const dE = En(n + 1, p.L, m) - E;
    const lam = (H * C) / (dE * EV) * 1e9; // nm

    // 왼쪽: 상자와 파동
    const BX = 40, BY = 40, BW = 380, BH = 240;
    const mid = BY + BH * 0.55;
    const amp = 85;
    const pts = [];
    const phase = Math.cos(t * (1.2 + n * 0.25));
    for (let i = 0; i <= 200; i++) {
      const x = i / 200;
      const s = Math.sin(n * Math.PI * x);
      const y = p.show === 'psi' ? s * phase : s * s * 1.6 - 0.8;
      pts.push([BX + x * BW, mid - y * amp]);
    }
    const env = [];
    for (let i = 0; i <= 200; i++) { const x = i / 200; const s = Math.sin(n * Math.PI * x); env.push([BX + x * BW, mid - (s * s * 1.6 - 0.8) * amp]); }
    let nodes = '';
    for (let k = 1; k < n; k++) nodes += `<circle cx="${BX + (k / n) * BW}" cy="${p.show === 'psi' ? mid : mid + 0.8 * amp}" r="4.5" fill="#DC2626"/>`;
    const wave = p.show === 'psi'
      ? `<polygon points="${[[BX, mid + 0.8 * amp], ...env, [BX + BW, mid + 0.8 * amp]].map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#6366F1" fill-opacity="0.10"/>
         <line x1="${BX}" y1="${mid}" x2="${BX + BW}" y2="${mid}" stroke="#94A3B8" stroke-dasharray="4 4"/>
         ${polyline(pts, '#0F766E', 3)}`
      : `<polygon points="${[[BX, mid + 0.8 * amp], ...pts, [BX + BW, mid + 0.8 * amp]].map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#6366F1" fill-opacity="0.25"/>${polyline(pts, '#4F46E5', 2.6)}`;
    const wall = (x) => `<rect x="${x}" y="${BY - 10}" width="14" height="${BH + 10}" fill="url(#hatch3a)" stroke="#334155" stroke-width="1.5"/>`;
    const left = `
      <defs><pattern id="hatch3a" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fff"/><line x1="0" y1="0" x2="0" y2="7" stroke="#334155" stroke-width="2"/></pattern></defs>
      ${text(BX, 24, p.show === 'psi' ? `ψ_${n}(x, t): 제자리에서 진동하는 정상파` : `|ψ_${n}|²: 입자를 찾을 확률`, { size: 12, weight: 800 })}
      ${wall(BX - 14)}${wall(BX + BW)}
      <line x1="${BX}" y1="${BY + BH}" x2="${BX + BW}" y2="${BY + BH}" stroke="#334155" stroke-width="2"/>
      ${wave}${nodes}
      ${text(BX, BY + BH + 18, 'x = 0', { size: 10, opacity: 0.7, anchor: 'middle' })}
      ${text(BX + BW, BY + BH + 18, `x = L = ${p.L.toFixed(2)} nm`, { size: 10, opacity: 0.7, anchor: 'end' })}
      ${n > 1 ? text(BX + BW / 2, BY + BH + 36, `빨간 점: 마디 ${n - 1}개 (ψ = 0, 입자를 찾을 수 없는 곳)`, { size: 10.5, weight: 700, color: '#DC2626', anchor: 'middle' }) : text(BX + BW / 2, BY + BH + 36, '바닥 상태: 안쪽 마디 없음, 가운데에서 찾을 확률 최대', { size: 10.5, weight: 700, color: '#0F766E', anchor: 'middle' })}
    `;

    // 오른쪽: 에너지 사다리
    const LX = 480, LW = 120, LY = 34, LH = 260;
    const E8 = En(9, p.L, m);
    const ly = (e) => LY + LH - (e / E8) * LH;
    let ladder = '';
    for (let k = 1; k <= 8; k++) {
      const e = En(k, p.L, m);
      const on = k === n, nx = k === n + 1;
      ladder += `<line x1="${LX}" y1="${ly(e)}" x2="${LX + LW}" y2="${ly(e)}" stroke="${on ? '#0F766E' : nx ? '#D97706' : '#94A3B8'}" stroke-width="${on || nx ? 2.8 : 1.4}"/>`;
      if ((k > 1 && k <= 4) || on || nx || (k === 1 && n === 1)) ladder += text(LX - 6, ly(e) + 4, `n=${k}`, { size: 9.5, anchor: 'end', weight: on ? 800 : 500, opacity: on ? 1 : 0.7 });
    }
    const e1 = En(n + 1, p.L, m);
    const ex = LX + LW * 0.62;
    ladder += n < 8 ? arrow(ex, ly(E), ex, ly(e1) + 3, '#D97706', 2) : '';
    const visible = lam >= 380 && lam <= 750;
    const lamColor = visible ? `hsl(${Math.max(0, Math.min(270, 270 - ((lam - 380) / 370) * 270))},85%,45%)` : '#64748B';
    const right = `
      ${text(LX + LW / 2, 22, '에너지 준위', { size: 11, weight: 800, anchor: 'middle' })}
      <line x1="${LX - 30}" y1="${LY + LH}" x2="${LX - 30}" y2="${LY}" stroke="#334155" stroke-opacity="0.5"/>
      ${text(LX - 34, LY - 4, 'E', { size: 10, opacity: 0.7 })}
      ${ladder}
      ${n < 8 ? `<rect x="${LX - 20}" y="${LY + LH + 8}" width="${LW + 30}" height="24" rx="8" fill="#fff" stroke="${lamColor}"/>${text(LX + LW / 2 - 5, LY + LH + 24, `흡수 λ = ${lam >= 1e4 ? (lam / 1000).toFixed(1) + ' μm' : lam.toFixed(0) + ' nm'} ${visible ? '(가시광)' : lam < 380 ? '(자외선)' : '(적외선)'}`, { size: 10, weight: 800, anchor: 'middle', color: lamColor })}` : ''}
    `;

    const svg = stageSvg(`${left}<line x1="446" y1="14" x2="446" y2="328" stroke="#E2E8F0"/>${right}`, 340);
    return {
      cond: `${PARTICLES[p.part].label} · L = ${p.L.toFixed(2)} nm · n = ${n}`,
      svg,
      metrics: [
        { label: `에너지 E_${n}`, value: `${E < 0.01 ? E.toExponential(2) : E.toFixed(3)} eV`, color: 'teal' },
        { label: `간격 E_${n + 1} − E_${n}`, value: `${dE < 0.01 ? dE.toExponential(2) : dE.toFixed(3)} eV`, color: 'amber' },
        { label: '흡수 파장 λ', value: lam >= 1e4 ? `${(lam / 1000).toFixed(1)} μm` : `${lam.toFixed(0)} nm`, color: 'indigo' },
        { label: '안쪽 마디 수', value: `${n - 1} 개`, color: 'rose' },
      ],
    };
  },
};
