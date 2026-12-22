import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 5A. 상평형 그림과 클라우지우스-클라페이롱 식
const R = 8.314;
// Tt, Pt: 삼중점 / Tc, Pc: 임계점 / dHvap: 삼중점과 기준점(끓는점 또는 임계점)을 지나도록 맞춘 값
// fusSlope: 융해 곡선 기울기 dP/dT = ΔfusH / (T ΔV) [Pa/K]
const SUBSTANCES = {
  water: {
    name: '물 (H₂O)', Tt: 273.16, Pt: 611.657, Tc: 647.1, Pc: 2.2064e7,
    dHvap: 43300, dHfus: 6010, fusSlope: -1.35e7, Tmin: 230, Tmax: 680,
    fusNote: '얼음이 물보다 부피가 커서(ΔV < 0) 융해 곡선이 왼쪽으로 기웁니다. 압력을 높이면 녹는점이 내려갑니다.',
  },
  co2: {
    name: '이산화탄소 (CO₂)', Tt: 216.55, Pt: 5.17e5, Tc: 304.13, Pc: 7.38e6,
    dHvap: 16600, dHfus: 9020, fusSlope: 4.58e6, Tmin: 170, Tmax: 330,
    fusNote: '삼중점 압력(5.17 bar)이 1 atm보다 높아서 1 atm에서는 액체 없이 바로 승화합니다(드라이아이스).',
  },
  benzene: {
    name: '벤젠 (C₆H₆)', Tt: 278.7, Pt: 4830, Tc: 562, Pc: 4.89e6,
    dHvap: 33400, dHfus: 9870, fusSlope: 2.98e6, Tmin: 240, Tmax: 590,
    fusNote: '대부분의 물질처럼 고체가 더 촘촘해서(ΔV > 0) 융해 곡선이 오른쪽으로 기웁니다.',
  },
};
const LOGP_MIN = 2; // 100 Pa
const LOGP_MAX = 8; // 100 MPa

const pVap = (s, T) => s.Pt * Math.exp((-s.dHvap / R) * (1 / T - 1 / s.Tt));
const pSub = (s, T) => s.Pt * Math.exp((-(s.dHvap + s.dHfus) / R) * (1 / T - 1 / s.Tt));
const tMelt = (s, P) => s.Tt + (P - s.Pt) / s.fusSlope;
const tBoil = (s, P) => 1 / (1 / s.Tt - (R / s.dHvap) * Math.log(P / s.Pt));

function phaseOf(s, T, P) {
  const PcCurve = pVap(s, s.Tc);
  if (T >= s.Tc && P >= PcCurve) return { key: 'sc', label: '초임계 유체', color: '#7C3AED' };
  if (P < s.Pt) {
    if (T < s.Tt && P > pSub(s, T)) return { key: 's', label: '고체', color: '#0369A1' };
    return { key: 'g', label: '기체', color: '#B45309' };
  }
  if (T < tMelt(s, P)) return { key: 's', label: '고체', color: '#0369A1' };
  if (T < s.Tc && P > pVap(s, T)) return { key: 'l', label: '액체', color: '#0F766E' };
  return { key: 'g', label: '기체', color: '#B45309' };
}

const fmtP = (P) => (P >= 1e6 ? `${(P / 1e6).toFixed(2)} MPa` : P >= 1e3 ? `${(P / 1e3).toFixed(P >= 1e5 ? 0 : 2)} kPa` : `${P.toFixed(0)} Pa`);

export default {
  id: '5A',
  code: '5A',
  title: '상평형 그림과 클라우지우스-클라페이롱 식',
  defaults: { sub: 'water', T: 373, logP: 5.006 },
  meta: {
    subtitle: '온도·압력을 움직여 P-T 상평형 그림 위의 상을 찾고, 증기압 곡선이 ΔvapH로 결정되는 원리 확인',
    tags: ['상평형 그림', '삼중점·임계점', '증기압 곡선', '클라페이롱 식'],
    presets: [
      { label: '물 1 atm 끓는점', values: { sub: 'water', T: 373, logP: 5.006 } },
      { label: '에베레스트 정상 (0.33 atm)', values: { sub: 'water', T: 344, logP: 4.524 } },
      { label: '압력솥 (2 atm)', values: { sub: 'water', T: 394, logP: 5.307 } },
      { label: '드라이아이스 1 atm', values: { sub: 'co2', T: 195, logP: 5.006 } },
      { label: 'CO₂ 초임계 추출', values: { sub: 'co2', T: 315, logP: 7.0 } },
    ],
    summary: [
      '상평형 그림의 곡선은 두 상의 화학 퍼텐셜이 같은 (T, P)입니다. 세 곡선이 만나는 삼중점에서는 세 상이 공존하고, 증기압 곡선은 임계점에서 끝나며 그 너머는 초임계 유체입니다.',
      '클라페이롱 식 dP/dT = ΔH / (TΔV)는 곡선의 기울기를 줍니다. 기체가 관여하면 ΔV ≈ RT/P로 두어 ln P = −ΔH/(RT) + C (클라우지우스-클라페이롱)가 되고, ln P–1/T 그래프 기울기가 −ΔvapH/R입니다.',
      '융해 곡선의 기울기 부호는 ΔV 부호가 정합니다. 물은 얼음이 더 가벼워 기울기가 음수(압력↑ → 녹는점↓)이고, CO₂는 삼중점이 1 atm보다 높아 상압에서 승화합니다.',
    ],
    quizzes: [
      {
        q: '높은 산 위에서 물이 100 °C보다 낮은 온도에서 끓는 이유는?',
        options: ['대기압이 낮아 증기압이 외부 압력과 같아지는 온도가 낮아지므로', '산소가 적어 수소 결합이 약해지므로', 'ΔvapH가 커지므로'],
        answer: 0,
        exp: '끓는점은 증기압 = 외부 압력인 온도입니다. 외부 압력이 낮으면 증기압 곡선을 따라 더 낮은 온도에서 만납니다.',
      },
      {
        q: '물의 융해 곡선 기울기(dP/dT)가 음수인 직접적인 이유는?',
        options: ['ΔfusH < 0 이므로', '얼음의 몰부피가 액체보다 커서 ΔfusV < 0 이므로', '삼중점 압력이 낮으므로'],
        answer: 1,
        exp: '녹을 때 ΔH > 0이지만 부피가 줄어(ΔV < 0) 클라페이롱 식의 기울기 ΔH/(TΔV)가 음수가 됩니다.',
      },
      {
        q: '승화 곡선이 같은 온도의 증기압 곡선보다 가파른 이유는?',
        options: ['ΔsubH = ΔfusH + ΔvapH > ΔvapH 이므로', '고체의 엔트로피가 더 커서', '승화는 비가역 과정이라서'],
        answer: 0,
        exp: '클라우지우스-클라페이롱 기울기는 −ΔH/R에 비례하고, 승화 엔탈피가 증발 엔탈피보다 커서 더 가파릅니다.',
      },
    ],
  },

  controls(p) {
    const s = SUBSTANCES[p.sub];
    return `
      ${choice('sub', '물질', Object.entries(SUBSTANCES).map(([k, v]) => ({ value: k, label: v.name })), p.sub, 1)}
      ${slider('T', '온도 T', { min: s.Tmin, max: s.Tmax, step: 1, value: Math.min(s.Tmax, Math.max(s.Tmin, p.T)), fmt: (v) => `${v} K (${(v - 273.15).toFixed(0)} °C)` })}
      ${slider('logP', '압력 P (로그 눈금)', { min: LOGP_MIN, max: LOGP_MAX, step: 0.01, value: p.logP, fmt: (v) => `${fmtP(10 ** v)} (${(10 ** v / 101325).toFixed(3)} atm)` })}
      ${note(s.fusNote, 'teal')}
      ${note('증기압 곡선은 ΔvapH가 일정하다고 본 클라우지우스-클라페이롱 근사입니다. 실제 곡선은 임계점 근처에서 조금 다릅니다.', 'slate')}
    `;
  },

  render(p) {
    const s = SUBSTANCES[p.sub];
    const T = Math.min(s.Tmax, Math.max(s.Tmin, p.T));
    const P = 10 ** p.logP;
    const X0 = 70, Y0 = 24, W = 380, H = 270;
    const xs = (t) => X0 + ((t - s.Tmin) / (s.Tmax - s.Tmin)) * W;
    const ys = (pp) => Y0 + H - ((Math.log10(pp) - LOGP_MIN) / (LOGP_MAX - LOGP_MIN)) * H;
    const clipY = (y) => Math.max(Y0, Math.min(Y0 + H, y));

    // 곡선 점 만들기
    const vap = [], sub = [], fus = [];
    for (let i = 0; i <= 80; i++) {
      const t = s.Tt + ((s.Tc - s.Tt) * i) / 80;
      vap.push([xs(t), clipY(ys(pVap(s, t)))]);
    }
    for (let i = 0; i <= 60; i++) {
      const t = s.Tmin + ((s.Tt - s.Tmin) * i) / 60;
      const pp = pSub(s, t);
      if (Math.log10(pp) >= LOGP_MIN) sub.push([xs(t), ys(pp)]);
    }
    for (let i = 0; i <= 60; i++) {
      const lp = Math.log10(s.Pt) + ((LOGP_MAX - Math.log10(s.Pt)) * i) / 60;
      const t = tMelt(s, 10 ** lp);
      if (t >= s.Tmin && t <= s.Tmax) fus.push([xs(t), ys(10 ** lp)]);
    }
    const top = Y0, bot = Y0 + H, left = X0, right = X0 + W;
    const tp = [xs(s.Tt), ys(s.Pt)];
    const cp = [xs(s.Tc), clipY(ys(pVap(s, s.Tc)))];
    const fusEnd = fus[fus.length - 1] || tp;
    // 영역 채우기
    const solidFill = `<polygon points="${[...[[left, top], [fusEnd[0], top]], ...fus.slice().reverse(), tp, ...sub.slice().reverse(), [sub.length ? sub[0][0] : left, bot], [left, bot]].map((q) => q.join(',')).join(' ')}" fill="#E0F2FE" fill-opacity="0.8"/>`;
    const liquidFill = `<polygon points="${[...fus, [fusEnd[0], top], [cp[0], top], ...vap.slice().reverse()].map((q) => q.join(',')).join(' ')}" fill="#CCFBF1" fill-opacity="0.8"/>`;
    const scFill = `<rect x="${cp[0]}" y="${top}" width="${right - cp[0]}" height="${cp[1] - top}" fill="#EDE9FE" fill-opacity="0.8"/>`;

    // 눈금
    let ticks = '';
    for (let lp = LOGP_MIN; lp <= LOGP_MAX; lp++) {
      ticks += `<line x1="${X0 - 4}" y1="${ys(10 ** lp)}" x2="${X0}" y2="${ys(10 ** lp)}" stroke="currentColor" stroke-opacity="0.5"/>${text(X0 - 7, ys(10 ** lp) + 4, `10${['²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][lp - 2]}`, { size: 10, anchor: 'end', opacity: 0.7 })}`;
    }
    const tStep = s.Tmax - s.Tmin > 300 ? 100 : 40;
    for (let t = Math.ceil(s.Tmin / tStep) * tStep; t <= s.Tmax; t += tStep) {
      ticks += `<line x1="${xs(t)}" y1="${bot}" x2="${xs(t)}" y2="${bot + 4}" stroke="currentColor" stroke-opacity="0.5"/>${text(xs(t), bot + 15, t, { size: 10, anchor: 'middle', opacity: 0.7 })}`;
    }
    const atm = ys(101325);
    const ph = phaseOf(s, T, P);
    const px = xs(T), py = ys(P);

    // 오른쪽 ln P – 1/T 그래프 (증기압 곡선이 직선)
    const G0 = 490, GW = 130, GY = 40, GH = 120;
    const invMin = 1 / s.Tc, invMax = 1 / s.Tt;
    const lnMin = Math.log(s.Pt), lnMax = Math.log(pVap(s, s.Tc));
    const gx = (inv) => G0 + ((inv - invMin) / (invMax - invMin)) * GW;
    const gy = (ln) => GY + GH - ((ln - lnMin) / (lnMax - lnMin)) * GH;
    const slope = -s.dHvap / R;
    const curT = Math.min(s.Tc, Math.max(s.Tt, T));

    const svg = stageSvg(`
      <defs><clipPath id="pd5a"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      <g clip-path="url(#pd5a)">${solidFill}${liquidFill}${scFill}
        <line x1="${left}" y1="${atm}" x2="${right}" y2="${atm}" stroke="#94A3B8" stroke-dasharray="4 4"/>
      </g>
      ${polyline(vap, '#0F766E', 2.4)}${polyline(sub, '#0369A1', 2.4)}${polyline(fus, '#334155', 2.4)}
      ${axes(X0, Y0, W, H, '온도 T (K)', '압력 P (Pa, 로그)')}${ticks}
      ${text(right - 4, atm - 5, '1 atm', { size: 10, anchor: 'end', opacity: 0.7 })}
      ${text(X0 + 14, Y0 + 40, '고체', { size: 14, weight: 800, color: '#0369A1' })}
      ${text((fusEnd[0] + cp[0]) / 2 + 10, Y0 + 40, '액체', { size: 14, weight: 800, color: '#0F766E' })}
      ${text(right - 12, bot - 16, '기체', { size: 14, weight: 800, color: '#B45309', anchor: 'end' })}
      ${cp[1] > top + 18 ? text(right - 8, top + 18, '초임계', { size: 12, weight: 800, color: '#7C3AED', anchor: 'end' }) : ''}
      <circle cx="${tp[0]}" cy="${tp[1]}" r="4.5" fill="#0F172A"/>${text(tp[0] + 7, tp[1] + 15, '삼중점', { size: 10, weight: 700 })}
      <circle cx="${cp[0]}" cy="${cp[1]}" r="4.5" fill="#7C3AED"/>${text(cp[0] - 6, cp[1] + 16, '임계점', { size: 10, weight: 700, anchor: 'end', color: '#7C3AED' })}
      <line x1="${px}" y1="${bot}" x2="${px}" y2="${py}" stroke="${ph.color}" stroke-dasharray="3 3" stroke-opacity="0.6"/>
      <line x1="${left}" y1="${py}" x2="${px}" y2="${py}" stroke="${ph.color}" stroke-dasharray="3 3" stroke-opacity="0.6"/>
      <circle cx="${px}" cy="${py}" r="7" fill="${ph.color}" stroke="#fff" stroke-width="2"/>
      <rect x="${Math.min(px + 10, right - 96)}" y="${Math.max(top + 2, py - 30)}" width="90" height="22" rx="6" fill="#fff" stroke="${ph.color}"/>
      ${text(Math.min(px + 10, right - 96) + 45, Math.max(top + 2, py - 30) + 15, ph.label, { size: 11, weight: 800, anchor: 'middle', color: ph.color })}

      <rect x="${G0 - 22}" y="${GY - 26}" width="${GW + 40}" height="${GH + 62}" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(G0 - 12, GY - 10, 'ln P – 1/T (증기압 곡선)', { size: 10, weight: 700 })}
      <line x1="${G0}" y1="${GY + GH}" x2="${G0 + GW}" y2="${GY + GH}" stroke="currentColor" stroke-opacity="0.5"/>
      <line x1="${G0}" y1="${GY}" x2="${G0}" y2="${GY + GH}" stroke="currentColor" stroke-opacity="0.5"/>
      <line x1="${gx(invMin)}" y1="${gy(lnMax)}" x2="${gx(invMax)}" y2="${gy(lnMin)}" stroke="#0F766E" stroke-width="2.2"/>
      <circle cx="${gx(1 / curT)}" cy="${gy(Math.log(pVap(s, curT)))}" r="4.5" fill="#F59E0B" stroke="#fff" stroke-width="1.5"/>
      ${text(G0 + GW, GY + GH + 14, '1/T →', { size: 9, anchor: 'end', opacity: 0.7 })}
      ${text(G0 + 4, GY + 10, 'ln P', { size: 9, opacity: 0.7 })}
      ${text(G0 - 12, GY + GH + 30, `기울기 = −ΔvapH/R = ${slope.toFixed(0)} K`, { size: 9.5, weight: 700, color: '#0F766E' })}

      <rect x="${G0 - 22}" y="${GY + GH + 48}" width="${GW + 40}" height="96" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(G0 - 12, GY + GH + 66, s.name, { size: 10.5, weight: 800 })}
      ${text(G0 - 12, GY + GH + 84, `삼중점 ${s.Tt} K, ${fmtP(s.Pt)}`, { size: 9.5, opacity: 0.85 })}
      ${text(G0 - 12, GY + GH + 100, `임계점 ${s.Tc} K, ${fmtP(s.Pc)}`, { size: 9.5, opacity: 0.85 })}
      ${text(G0 - 12, GY + GH + 116, `ΔvapH ≈ ${(s.dHvap / 1000).toFixed(1)} kJ/mol`, { size: 9.5, opacity: 0.85 })}
      ${text(G0 - 12, GY + GH + 132, `ΔfusH = ${(s.dHfus / 1000).toFixed(2)} kJ/mol`, { size: 9.5, opacity: 0.85 })}
    `);

    const pv = T >= s.Tt && T <= s.Tc ? pVap(s, T) : T < s.Tt ? pSub(s, T) : null;
    const bp = P > s.Pt && P < pVap(s, s.Tc) ? tBoil(s, P) : null;
    return {
      cond: `${s.name} · T = ${T} K · P = ${fmtP(P)}`,
      svg,
      metrics: [
        { label: '지금 상태', value: ph.label, color: 'teal' },
        { label: T < s.Tt ? '이 온도의 승화압' : '이 온도의 증기압', value: pv ? fmtP(pv) : '임계 온도 이상', color: 'amber', small: !pv },
        { label: '이 압력의 끓는점', value: bp ? `${bp.toFixed(1)} K (${(bp - 273.15).toFixed(1)} °C)` : P <= s.Pt ? '액체 없음 (승화)' : '임계 압력 이상', color: 'indigo', small: true },
        { label: '이 압력의 녹는점', value: P >= s.Pt ? `${tMelt(s, P).toFixed(2)} K` : '—', color: 'sky' },
      ],
    };
  },
};

