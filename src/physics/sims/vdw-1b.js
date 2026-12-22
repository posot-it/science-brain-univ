import { choice, slider, toggle, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 1B. 반데르발스 상태방정식과 상전이
// 환산 변수: Pr = 8Tr/(3Vr − 1) − 3/Vr²  (Vr = Vm/Vc, Tr = T/Tc, Pr = P/Pc)
const RL = 0.083145; // L·bar/(K·mol)
const GASES = {
  He: { label: 'He', a: 0.0346, b: 0.0238 },
  N2: { label: 'N₂', a: 1.37, b: 0.0387 },
  CO2: { label: 'CO₂', a: 3.64, b: 0.0427 },
  H2O: { label: 'H₂O', a: 5.536, b: 0.0305 },
};
const VR_MIN = 0.42, VR_MAX = 12, PR_MAX = 2.0;

const pr = (Tr, Vr) => (8 * Tr) / (3 * Vr - 1) - 3 / (Vr * Vr);
const intP = (Tr, Vr) => ((8 * Tr) / 3) * Math.log(3 * Vr - 1) + 3 / Vr; // ∫Pr dVr

// Pr 높이에서 등온선과 만나는 Vr들 (작은 것부터)
function roots(Tr, P) {
  const out = [];
  let prev = null;
  for (let i = 0; i <= 1200; i++) {
    const v = 0.3400001 * (60 / 0.34) ** (i / 1200);
    const f = pr(Tr, v) - P;
    if (prev && Math.sign(f) !== Math.sign(prev.f)) {
      let lo = prev.v, hi = v;
      for (let k = 0; k < 50; k++) {
        const m = (lo + hi) / 2;
        if (Math.sign(pr(Tr, m) - P) === Math.sign(prev.f)) lo = m; else hi = m;
      }
      out.push((lo + hi) / 2);
    }
    prev = { v, f };
  }
  return out;
}

// 맥스웰 같은 넓이 작도: 포화 증기압 Pr_sat과 액체·기체 몰부피
const MX_CACHE = new Map();
function maxwell(Tr) {
  if (Tr >= 1) return null;
  const key = Tr.toFixed(3);
  if (!MX_CACHE.has(key)) MX_CACHE.set(key, maxwellRaw(Tr));
  return MX_CACHE.get(key);
}
function maxwellRaw(Tr) {
  let pmin = Infinity, pmax = -Infinity;
  for (let i = 0; i <= 600; i++) {
    const v = 0.4 + (4 - 0.4) * (i / 600);
    const pp = pr(Tr, v);
    if (v > 0.5 && v < 1) pmin = Math.min(pmin, pp);
    if (v > 1 && v < 4) pmax = Math.max(pmax, pp);
  }
  // 극솟값·극댓값 사이에서 이분법
  let lo = Math.max(1e-4, pmin), hi = pmax;
  const area = (P) => { const r = roots(Tr, P); if (r.length < 3) return null; const [vl, , vg] = r; return { f: intP(Tr, vg) - intP(Tr, vl) - P * (vg - vl), vl, vg }; };
  let res = null;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    const a = area(m);
    if (!a) { hi = m; continue; }
    res = { P: m, vl: a.vl, vg: a.vg };
    if (a.f > 0) lo = m; else hi = m;
  }
  return res;
}

export default {
  id: '1B',
  code: '1B',
  title: '반데르발스 상태방정식과 상전이',
  animated: true,
  defaults: { gas: 'CO2', Tr: 0.9, lv: Math.log10(3), maxwell: true },
  meta: {
    subtitle: '온도를 임계 온도 위아래로 옮기며 등온선이 S자로 꺾이는 모습과 기액 공존 구간, 압축인자 Z 확인',
    tags: ['반데르발스 식', '임계점', '맥스웰 작도', '압축인자 Z'],
    presets: [
      { label: 'CO₂ 임계 아래 (0.9 Tc)', values: { gas: 'CO2', Tr: 0.9, lv: Math.log10(3), maxwell: true } },
      { label: '임계 등온선', values: { Tr: 1.0, lv: 0 } },
      { label: '기액 공존 한가운데', values: { Tr: 0.85, lv: Math.log10(1.6), maxwell: true } },
      { label: '초임계 (1.3 Tc)', values: { Tr: 1.3, lv: Math.log10(1.2) } },
    ],
    summary: [
      '반데르발스 식 (P + a/V_m²)(V_m − b) = RT는 이상기체 식에 두 가지를 고칩니다. b는 분자 자체 부피라 움직일 공간이 V_m − b로 줄고, a/V_m²은 분자 사이 인력이 벽을 치는 압력을 낮추는 효과입니다.',
      '임계 온도 T_c = 8a/(27Rb) 아래에서는 등온선이 S자로 꺾입니다. 실제로는 이 구간에서 압력이 일정한 채로 기체가 액체로 바뀌고, 그 압력(포화 증기압)은 위아래 넓이가 같아지는 맥스웰 작도로 구합니다.',
      'V_m, T, P를 임계값으로 나눈 환산 변수로 쓰면 모든 기체가 같은 식 P_r = 8T_r/(3V_r − 1) − 3/V_r²을 따릅니다 (대응 상태의 원리). Z = PV_m/RT < 1이면 인력이, Z > 1이면 분자 부피가 우세합니다.',
    ],
    quizzes: [
      {
        q: '압축인자 Z = PV_m/RT가 1보다 작아지는 주된 원인은?',
        options: ['분자 자체 부피(b) 때문', '분자 사이 인력(a/V_m²)이 벽에 미치는 압력을 낮추기 때문', '온도가 매우 높기 때문'],
        answer: 1,
        exp: '중간 압력과 낮은 온도에서는 인력 항이 우세해 같은 V_m에서 이상기체보다 압력이 낮고, 그래서 Z < 1이 됩니다.',
      },
      {
        q: 'T < T_c 등온선에서 dP/dV_m > 0인 구간(S자 가운데)이 실제로 나타나지 않는 이유는?',
        options: ['압축하면 압력이 내려가는 불안정한 상태라 기체와 액체로 나뉘기 때문', '반데르발스 식이 틀려서', '온도가 임계점보다 높아서'],
        answer: 0,
        exp: '역학적으로 불안정한 구간이라 계는 두 상으로 나뉘고, 그 사이에서는 포화 증기압으로 압력이 일정합니다.',
      },
      {
        q: '반데르발스 기체의 임계 몰부피 V_c는?',
        options: ['b', '2b', '3b'],
        answer: 2,
        exp: '임계점 조건 (∂P/∂V)_T = 0, (∂²P/∂V²)_T = 0을 풀면 V_c = 3b, T_c = 8a/(27Rb), P_c = a/(27b²)입니다.',
      },
    ],
  },

  controls(p) {
    const g = GASES[p.gas];
    const Vc = 3 * g.b;
    return `
      ${choice('gas', '기체', Object.entries(GASES).map(([k, v]) => ({ value: k, label: v.label })), p.gas, 4)}
      ${slider('Tr', '온도 T / T_c', { min: 0.8, max: 1.5, step: 0.01, value: p.Tr, fmt: (v) => `${v.toFixed(2)} (${(v * (8 * g.a) / (27 * RL * g.b)).toFixed(0)} K)` })}
      ${slider('lv', '몰부피 V_m (로그 눈금)', { min: Math.log10(0.45), max: Math.log10(10), step: 0.005, value: p.lv, fmt: (v) => `${(10 ** v * Vc).toFixed(3)} L/mol` })}
      ${toggle('maxwell', '맥스웰 작도 (기액 공존선)', p.maxwell)}
      ${note(`a = ${g.a} L²·bar/mol², b = ${g.b} L/mol<br>a가 클수록 인력이 세서 T_c가 높아요.`, 'teal')}
    `;
  },

  render(p, t = 0) {
    const g = GASES[p.gas];
    const Tc = (8 * g.a) / (27 * RL * g.b);
    const Pc = g.a / (27 * g.b * g.b);
    const Vc = 3 * g.b;
    const Vr = 10 ** p.lv;
    const mx = p.Tr < 1 ? maxwell(p.Tr) : null;

    const X0 = 62, Y0 = 22, W = 380, H = 270;
    const gx = (v) => X0 + (Math.log(v / VR_MIN) / Math.log(VR_MAX / VR_MIN)) * W;
    const gy = (P) => Y0 + H - (P / PR_MAX) * H;
    const clip = (P) => Math.max(-0.1, Math.min(PR_MAX + 0.1, P));
    const iso = (Tr) => {
      const out = [];
      for (let i = 0; i <= 220; i++) {
        const v = VR_MIN * (VR_MAX / VR_MIN) ** (i / 220);
        out.push([gx(v), gy(clip(pr(Tr, v)))]);
      }
      return out;
    };
    let family = '';
    [0.85, 0.9, 0.95, 1.0, 1.1, 1.2, 1.4].forEach((Tr) => {
      if (Math.abs(Tr - p.Tr) < 0.004) return;
      family += polyline(iso(Tr), Tr === 1 ? '#7C3AED' : '#94A3B8', Tr === 1 ? 1.4 : 1, Tr === 1 ? '5 4' : '');
    });
    // 이상기체 같은 온도
    const ideal = [];
    for (let i = 0; i <= 120; i++) { const v = VR_MIN * (VR_MAX / VR_MIN) ** (i / 120); ideal.push([gx(v), gy(clip((8 * p.Tr) / (3 * v)))]); }

    // 공존 영역 돔 (여러 온도의 맥스웰 점)
    const domeL = [], domeR = [];
    for (let k = 80; k < 100; k++) { const Tr = k / 100; const m = maxwell(Tr); if (m) { domeL.push([gx(m.vl), gy(m.P)]); domeR.push([gx(m.vg), gy(m.P)]); } }
    domeL.push([gx(1), gy(1)]);
    const dome = `<polygon points="${[...domeL, ...domeR.reverse()].map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="#CCFBF1" fill-opacity="0.55"/>`;

    let mxSvg = '';
    if (mx && p.maxwell) {
      const sh = [];
      for (let i = 0; i <= 80; i++) { const v = mx.vl + ((mx.vg - mx.vl) * i) / 80; sh.push([gx(v), gy(clip(pr(p.Tr, v)))]); }
      mxSvg = `
        <polygon points="${[[gx(mx.vl), gy(mx.P)], ...sh, [gx(mx.vg), gy(mx.P)]].map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="#F59E0B" fill-opacity="0.22"/>
        <line x1="${gx(mx.vl)}" y1="${gy(mx.P)}" x2="${gx(mx.vg)}" y2="${gy(mx.P)}" stroke="#B45309" stroke-width="2.4"/>
        ${text(gx(mx.vl) + 4, gy(mx.P) - 6, `P_sat = ${(mx.P * Pc).toFixed(1)} bar`, { size: 10, weight: 700, color: '#B45309' })}`;
    }
    const inTwo = mx && Vr > mx.vl && Vr < mx.vg;
    const Pcur = inTwo && p.maxwell ? mx.P : pr(p.Tr, Vr);
    const Z = (Pcur * Pc * Vr * Vc) / (RL * p.Tr * Tc);
    const phase = p.Tr >= 1 ? (Pcur > 1 ? '초임계 유체' : '기체') : inTwo ? '기체 + 액체 공존' : mx && Vr <= mx.vl ? '액체' : '기체';

    // 눈금 (실제 단위)
    let ticks = '';
    [0.5, 1, 2, 4, 8].forEach((v) => { ticks += `<line x1="${gx(v)}" y1="${Y0 + H}" x2="${gx(v)}" y2="${Y0 + H + 4}" stroke="currentColor" stroke-opacity="0.5"/>${text(gx(v), Y0 + H + 15, (v * Vc).toFixed(2), { size: 9.5, anchor: 'middle', opacity: 0.7 })}`; });
    [0, 0.5, 1, 1.5, 2].forEach((P) => { ticks += `${text(X0 - 6, gy(P) + 3, (P * Pc).toFixed(0), { size: 9.5, anchor: 'end', opacity: 0.7 })}`; });

    // 오른쪽 분자 상자
    const BX = 470, BY = 40, BW = 150, BH = 150;
    const nMol = 34;
    let mol = '';
    const liqFrac = inTwo ? (mx.vg - Vr) / (mx.vg - mx.vl) : phase === '액체' ? 1 : 0;
    const nLiq = Math.round(nMol * liqFrac);
        const liqH = inTwo ? Math.max(14, (nLiq / nMol) * BH * (mx.vl / Vr) * 2.2) : phase === '액체' ? BH : 0;
    for (let i = 0; i < nMol; i++) {
      const isLiq = i < nLiq;
      const ph = i * 1.93 + t * (isLiq ? 0.6 : 1.6 + p.Tr);
      let x, y;
      if (isLiq) {
        const cols = Math.max(4, Math.round(Math.sqrt(nLiq * (BW / Math.max(liqH, 1)))));
        const col = i % cols, row = Math.floor(i / cols);
        x = BX + 8 + (col + 0.5) * ((BW - 16) / cols) + Math.sin(ph) * 1.5;
        y = BY + BH - 7 - row * 9 + Math.cos(ph) * 1.2;
      } else {
        const gasTop = BY + 8, gasBot = BY + BH - liqH - 8;
        const hash = (k) => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); };
        const u = hash(i + 1), w = hash(i + 101);
        x = BX + 8 + u * (BW - 16) + Math.sin(ph) * 5;
        y = gasTop + w * Math.max(4, gasBot - gasTop) + Math.cos(ph * 1.3) * 5;
      }
      mol += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${isLiq ? '#0F766E' : '#0EA5E9'}" fill-opacity="0.9"/>`;
    }
    const box = `
      ${text(BX, BY - 12, '용기 속 분자 모습', { size: 11, weight: 800 })}
      <rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/>
      ${liqH > 0 ? `<rect x="${BX + 1}" y="${BY + BH - liqH}" width="${BW - 2}" height="${liqH - 1}" fill="#99F6E4" fill-opacity="0.5"/>` : ''}
      ${mol}
      <rect x="${BX}" y="${BY + BH + 12}" width="${BW}" height="26" rx="8" fill="#F0FDFA" stroke="#99F6E4"/>
      ${text(BX + BW / 2, BY + BH + 29, phase, { size: 11.5, weight: 800, anchor: 'middle', color: '#0F766E' })}
      ${text(BX, BY + BH + 62, `T_c = ${Tc.toFixed(1)} K`, { size: 10.5, mono: true })}
      ${text(BX, BY + BH + 78, `P_c = ${Pc.toFixed(1)} bar`, { size: 10.5, mono: true })}
      ${text(BX, BY + BH + 94, `V_c = 3b = ${Vc.toFixed(3)} L/mol`, { size: 10.5, mono: true })}
    `;

    const cur = iso(p.Tr);
    const svg = stageSvg(`
      <defs><clipPath id="vdw1b"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      <g clip-path="url(#vdw1b)">${dome}${family}${polyline(ideal, '#64748B', 1.4, '3 4')}${mxSvg}${polyline(cur, '#0F766E', 2.8)}</g>
      ${axes(X0, Y0, W, H, '몰부피 V_m (L/mol, 로그)', '압력 P (bar)')}${ticks}
      <circle cx="${gx(1)}" cy="${gy(1)}" r="4.5" fill="#7C3AED"/>${text(gx(1) + 7, gy(1) - 6, '임계점', { size: 10, weight: 700, color: '#7C3AED' })}
      ${text(gx(0.62), gy(1.75), '액체', { size: 12, weight: 800, color: '#0F766E', anchor: 'middle' })}
      ${text(gx(5.5), gy(0.18), '기체', { size: 12, weight: 800, color: '#0369A1', anchor: 'middle' })}
      ${text(X0 + W - 4, Y0 + 14, '점선: 같은 온도의 이상기체', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      <circle cx="${gx(Vr)}" cy="${gy(clip(Pcur))}" r="7" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      ${box}
    `, 340);

    return {
      cond: `${g.label} · T = ${(p.Tr * Tc).toFixed(1)} K (${p.Tr.toFixed(2)} T_c) · V_m = ${(Vr * Vc).toFixed(3)} L/mol`,
      svg,
      metrics: [
        { label: '압력 P', value: `${(Pcur * Pc).toFixed(1)} bar`, color: 'teal' },
        { label: '압축인자 Z', value: Z.toFixed(3), color: Z < 1 ? 'sky' : 'rose' },
        { label: '상태', value: phase, color: 'indigo', small: true },
        { label: mx ? '포화 증기압' : '임계 온도 T_c', value: mx ? `${(mx.P * Pc).toFixed(1)} bar` : `${Tc.toFixed(1)} K`, color: 'amber' },
      ],
    };
  },
};
