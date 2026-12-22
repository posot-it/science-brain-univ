import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 4A. 사중극자 질량분석기 (Mathieu 안정 영역 & 질량 스펙트럼)
// 첫 안정 영역 근사 경계: 아래 a = q²/2 − 7q⁴/128,  위 a = 1 − q − q²/8 + q³/64 − q⁴/1536
const lower = (q) => q * q / 2 - (7 * q ** 4) / 128;
const upper = (q) => 1 - q - (q * q) / 8 + q ** 3 / 64 - q ** 4 / 1536;
const TIP_Q = 0.706, TIP_A = 0.237, TIP_SLOPE = TIP_A / TIP_Q;

const COMPOUNDS = {
  toluene: { label: '톨루엔 C₇H₈', M: 92, peaks: [[91, 100, 'C₇H₇⁺ 트로필륨'], [92, 62, 'M⁺•'], [93, 4.5, 'M+1 (¹³C)'], [65, 12, 'C₅H₅⁺'], [39, 9, '']] },
  chloro: { label: '클로로벤젠 C₆H₅Cl', M: 112, peaks: [[112, 100, 'M⁺• (³⁵Cl)'], [114, 32, 'M+2 (³⁷Cl)'], [77, 48, 'C₆H₅⁺'], [51, 14, ''], [113, 6.6, '']] },
  bromo: { label: '브로모벤젠 C₆H₅Br', M: 156, peaks: [[156, 100, 'M⁺• (⁷⁹Br)'], [158, 97, 'M+2 (⁸¹Br)'], [77, 62, 'C₆H₅⁺'], [51, 22, ''], [157, 6.6, '']] },
  benzoate: { label: '벤조산 메틸 C₈H₈O₂', M: 136, peaks: [[105, 100, 'C₆H₅CO⁺'], [77, 68, 'C₆H₅⁺'], [136, 28, 'M⁺•'], [51, 20, ''], [106, 8, '']] },
};

// 스캔선 a = λq와 안정 영역이 겹치는 q 구간
function window(lam) {
  // 아래 경계와의 교점 (q < tip) , 위 경계와의 교점 (q > ... )
  const solve = (f, lo, hi) => { for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
  if (lam >= TIP_SLOPE) return null;
  const q1 = solve((q) => lower(q) - lam * q, 0.05, TIP_Q);
  const q2 = solve((q) => upper(q) - lam * q, TIP_Q - 0.2, 0.908);
  return q1 < q2 ? [q1, q2] : null;
}

export default {
  id: '4A',
  code: '4A',
  title: '사중극자(Quadrupole) 질량분석기',
  defaults: { comp: 'toluene', uv: 0.99, target: 91 },
  meta: {
    subtitle: '네 막대에 거는 직류(U)와 고주파(V) 전압의 비 U/V를 바꾸면 Mathieu 안정 영역을 지나는 스캔선이 달라져, 질량 분해능과 감도가 서로 맞바뀌는 모습을 스펙트럼으로 봅니다.',
    tags: ['m/z', 'Mathieu 안정 영역', '분해능 R = m/Δm', '동위원소 피크'],
    presets: [
      { label: '톨루엔 · 보통', values: { comp: 'toluene', uv: 0.99 } },
      { label: '저분해능 (91/92 겹침)', values: { comp: 'toluene', uv: 0.9 } },
      { label: '클로로벤젠 M+2', values: { comp: 'chloro', uv: 0.995, target: 112 } },
      { label: '브로모벤젠 1:1', values: { comp: 'bromo', uv: 0.995, target: 156 } },
    ],
    summary: [
      '사중극자는 마주 보는 막대 두 쌍에 +U + V cos ωt, −U − V cos ωt를 걸어 둔 질량 필터입니다. 이온의 궤도는 Mathieu 매개변수 a ∝ U/m, q ∝ V/m으로 정해지고, (a, q)가 안정 영역 안에 있는 이온만 막대 사이를 지나 검출기에 닿습니다.',
      'U/V 비를 고정한 채 V를 키우면 모든 이온이 a = (2U/V)·q 직선(스캔선)을 따라 움직이며 차례로 안정 영역을 통과합니다. 스캔선이 영역 꼭짓점(q ≈ 0.706, a ≈ 0.237) 가까이 지날수록 통과 창이 좁아져 분해능은 오르고 통과 이온 수(감도)는 줄어듭니다.',
      '스펙트럼에서 가장 큰 피크(기준 피크)를 100 %로 두고, 분자에서 전자 하나만 빠진 분자 이온 M⁺•로 분자량을 읽습니다. Cl은 M : M+2 ≈ 3 : 1, Br은 ≈ 1 : 1 동위원소 무늬를 남깁니다.',
    ],
    quizzes: [
      {
        q: 'U/V 비를 높여 분해능을 키울 때 함께 생기는 일은?',
        options: ['통과 창이 좁아져 감도(이온 수)가 줄어든다', '모든 이온이 동시에 통과한다', '분자량이 두 배로 보인다'],
        answer: 0,
        exp: '분해능과 감도는 맞바꾸는 관계입니다. 꼭짓점 근처만 지나면 창이 좁아 이온이 적게 지나갑니다.',
      },
      {
        q: 'm/z 112와 114가 3 : 1로 나오면 들어 있는 원소는?',
        options: ['브로민', '염소 한 개', '황'],
        answer: 1,
        exp: '³⁵Cl : ³⁷Cl ≈ 75.8 : 24.2라 M : M+2가 약 3 : 1입니다. 브로민은 ⁷⁹Br : ⁸¹Br ≈ 1 : 1이에요.',
      },
      {
        q: '톨루엔의 기준 피크가 m/z 92가 아니라 91인 까닭은?',
        options: ['분자 이온이 H 하나를 잃고 매우 안정한 트로필륨(C₇H₇⁺)이 되기 때문', '검출기 오차', '¹³C 때문'],
        answer: 0,
        exp: '벤질 양이온이 고리 확장해 방향족 7원 고리 트로필륨이 되어 매우 안정하므로 가장 많이 생깁니다.',
      },
    ],
    guide: {
      axes: ['왼쪽 · 가로축 q (∝ V/m), 세로축 a (∝ U/m) — Mathieu 안정 영역', '오른쪽 · 가로축 질량 대 전하비 m/z, 세로축 상대 세기 (%)'],
      points: [
        { n: 1, title: '안정 영역 꼭짓점', see: '삼각형 모양 초록 영역의 맨 위 (q 0.706, a 0.237).', means: '스캔선이 이 점을 넘으면 어떤 이온도 통과 못 합니다. 꼭짓점에 가까이 지날수록 통과 창이 좁아져 분해능이 커져요.' },
        { n: 2, title: '스캔선이 영역을 자르는 길이', see: '빨간 직선 중 초록 영역 안에 든 굵은 부분.', means: '이 길이가 통과하는 m/z 폭(Δm)입니다. 짧으면 피크가 날카롭고 낮아지고, 길면 높지만 옆 피크와 겹칩니다.' },
        { n: 3, title: '분자 이온 M⁺•과 동위원소 무늬', see: '오른쪽 스펙트럼의 가장 큰 m/z 묶음.', means: '분자량과 원소 구성을 알려 줍니다. M+1은 탄소 수(약 1.1 %/C), M+2 비는 Cl(3 : 1)·Br(1 : 1)의 지문이에요.' },
      ],
      eqs: [
        { f: 'a = 8zeU / (m r₀² ω²),   q = 4zeV / (m r₀² ω²)', terms: [['U, V', '직류, 고주파 전압'], ['r₀', '막대 사이 반지름'], ['ω', '고주파 각진동수']], read: '같은 전압에서 무거운 이온일수록 a, q가 작아요. a/q = 2U/V는 질량과 상관없어서 모든 이온이 한 직선 위에 놓입니다.' },
        { f: 'R = m / Δm', terms: [['Δm', '한 피크의 폭 (보통 반높이 폭)']], read: 'm/z 91과 92를 가르려면 R ≥ 92 정도가 필요합니다. 사중극자는 보통 “단위 분해능”(Δm ≈ 1)으로 씁니다.' },
      ],
      theory: '사중극자는 x–z 평면에서는 무거운 이온만, y–z 평면에서는 가벼운 이온만 안정하게 지나게 하는 두 필터가 겹친 것입니다. 두 조건이 동시에 맞는 좁은 m/z만 끝까지 갑니다. 빠르고 값싸서 GC-MS, LC-MS의 검출기로 가장 널리 쓰입니다.',
    },
  },

  controls(p) {
    const c = COMPOUNDS[p.comp];
    return `
      ${choice('comp', '시료', Object.entries(COMPOUNDS).map(([k, v]) => ({ value: k, label: v.label })), p.comp, 2)}
      ${slider('uv', 'U/V 비 (꼭짓점 기울기 대비)', { min: 0.85, max: 0.999, step: 0.001, value: p.uv, fmt: (v) => `${(v * 100).toFixed(1)} %` })}
      ${choice('target', '지금 통과시킬 m/z', c.peaks.slice(0, 3).map(([m, , n]) => ({ value: m, label: `${m}${n ? ` · ${n.split(' ')[0]}` : ''}` })), p.target, 3)}
      ${note('U/V 비를 99.9 %에 가깝게 올리면 피크가 매우 날카롭지만 낮아지고, 90 % 아래로 내리면 91과 92가 한 덩어리가 됩니다.', 'teal')}
    `;
  },

  render(p) {
    const c = COMPOUNDS[p.comp];
    const lam = TIP_SLOPE * p.uv;
    const win = window(lam);
    const qMid = win ? (win[0] + win[1]) / 2 : TIP_Q;
    const dq = win ? win[1] - win[0] : 0;
    const R = win ? qMid / dq : Infinity; // m/Δm = q/Δq
    const W85 = window(TIP_SLOPE * 0.85);
    const trans = win ? Math.min(1, dq / (W85[1] - W85[0])) : 0;
    const target = c.peaks.find((pk) => pk[0] === p.target) ? p.target : c.peaks[0][0];

    // Mathieu 그림 (왼쪽)
    const X0 = 50, Y0 = 40, W = 250, H = 230;
    const gx = (q) => X0 + (q / 1.0) * W;
    const gy = (a) => Y0 + H - (a / 0.3) * H;
    const up = [], lo = [];
    for (let i = 0; i <= 60; i++) { const q = (TIP_Q * i) / 60; lo.push([gx(q), gy(Math.max(0, lower(q)))]); }
    for (let i = 0; i <= 60; i++) { const q = TIP_Q + ((0.908 - TIP_Q) * i) / 60; up.push([gx(q), gy(Math.max(0, upper(q)))]); }
    const region = `<polygon points="${[...lo, ...up, [gx(0.908), gy(0)]].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="#10B981" fill-opacity="0.18" stroke="#059669" stroke-width="1.5"/>`;
    // 이온 점: 표적 m/z가 창 가운데 오도록 V를 맞춘 상태
    // 이온 점은 꼭짓점 근처에 몰리므로, 번호는 표적 이온만 붙이고 나머지는 오른쪽 아래 목록으로 정리합니다.
    const ionList = [];
    const ions = c.peaks.map(([m]) => {
      const q = (qMid * target) / m;
      const a = lam * q;
      const inside = win && q >= win[0] && q <= win[1];
      ionList.push({ m, q, inside, gone: q > 0.908 || a > upper(q) || a < lower(q) });
      if (q > 1) return '';
      return `<circle cx="${gx(q)}" cy="${gy(a)}" r="${m === target ? 5.5 : 3.6}" fill="${inside ? '#DC2626' : '#fff'}" stroke="#DC2626" stroke-width="1.5"/>`;
    }).join('');
    const tq = (qMid * target) / target;
    const ionTag = `<line x1="${gx(tq) + 6}" y1="${gy(lam * tq) + 4}" x2="${gx(0.84)}" y2="${gy(0.215)}" stroke="#B91C1C" stroke-width="1"/>${text(gx(0.84) + 3, gy(0.215) + 3, `m/z ${target} 통과`, { size: 9, color: '#B91C1C', weight: 700 })}`;
    const others = ionList.filter((o) => o.m !== target).sort((x, y) => y.m - x.m);
    // 아래 경계 밑 빈 곳(이온이 없는 자리)에 나머지 이온 목록
    const ionLegend = others.map((o, i) => text(gx(0.42), gy(0.07) + i * 12, `m/z ${o.m} · q ${o.q.toFixed(2)} · ${o.inside ? '통과' : '튕겨 나감'}`, { size: 8.5, color: o.inside ? '#B91C1C' : '#64748B', weight: 600 })).join('');
    // 꼭짓점 확대 그림
    const IX = 70, IY = 48, IW = 120, IH = 82;
    const iq = (q) => IX + ((q - 0.62) / 0.18) * IW, ia = (a) => IY + IH - ((a - 0.17) / 0.08) * IH;
    const zl = [], zu = [];
    for (let i = 0; i <= 30; i++) { const q = 0.62 + ((TIP_Q - 0.62) * i) / 30; zl.push([iq(q), ia(lower(q))]); }
    for (let i = 0; i <= 30; i++) { const q = TIP_Q + ((0.8 - TIP_Q) * i) / 30; zu.push([iq(q), ia(upper(q))]); }
    const inset = `<g><rect x="${IX}" y="${IY}" width="${IW}" height="${IH}" fill="#fff" stroke="#94A3B8"/>
      <clipPath id="q4ai"><rect x="${IX}" y="${IY}" width="${IW}" height="${IH}"/></clipPath>
      <g clip-path="url(#q4ai)"><polygon points="${[...zl, ...zu, [iq(0.8), ia(0.17)], [iq(0.62), ia(0.17)]].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="#10B981" fill-opacity="0.2" stroke="#059669"/>
      <line x1="${iq(0.62)}" y1="${ia(lam * 0.62)}" x2="${iq(0.8)}" y2="${ia(lam * 0.8)}" stroke="#DC2626" stroke-dasharray="4 3"/>
      ${win ? `<line x1="${iq(win[0])}" y1="${ia(lam * win[0])}" x2="${iq(win[1])}" y2="${ia(lam * win[1])}" stroke="#DC2626" stroke-width="4"/>` : ''}</g>
      ${text(IX + 4, IY + 11, '꼭짓점 확대', { size: 8.5, weight: 700, opacity: 0.7 })}</g>`;
    let t1 = '';
    for (let q = 0; q <= 1.0001; q += 0.2) t1 += text(gx(q), Y0 + H + 14, q.toFixed(1), { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let a = 0; a <= 0.3001; a += 0.1) t1 += text(X0 - 6, gy(a) + 3, a.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 });

    // 스펙트럼 (오른쪽)
    const X1 = 370, W1 = 250;
    const mMin = 30, mMax = Math.max(...c.peaks.map((q) => q[0])) + 12;
    const sx = (m) => X1 + ((m - mMin) / (mMax - mMin)) * W1;
    const sy = (r) => Y0 + H - (r / 110) * H;
    const fwhm = win ? Math.max(0.15, target / R) : 0;
    const spec = [], raw = [];
    for (let i = 0; i <= 900; i++) {
      const m = mMin + ((mMax - mMin) * i) / 900;
      let s = 0;
      c.peaks.forEach(([mm, rel]) => { const fw = Math.max(0.15, mm / R); s += rel * Math.exp(-4 * Math.LN2 * ((m - mm) / fw) ** 2); });
      raw.push([m, s]);
    }
    const sMax = Math.max(...raw.map((q) => q[1]));
    raw.forEach(([m, v]) => spec.push([sx(m), sy((v / sMax) * 100)]));
    const ideal = c.peaks.map(([mm, rel]) => `<line x1="${sx(mm)}" y1="${sy(0)}" x2="${sx(mm)}" y2="${sy(rel)}" stroke="#CBD5E1" stroke-width="2"/>`).join('');
    // 봉우리 이름표: 봉우리 선·다른 이름표·게이지와 겹치지 않는 자리를 차례로 찾습니다.
    const textW = (str) => [...str].reduce((w, ch) => w + (ch.charCodeAt(0) >= 0xAC00 && ch.charCodeAt(0) <= 0xD7A3 ? 8.6 : 5.3), 0);
    const boxes = [[X1 + 4, Y0 - 2, X1 + 96, Y0 + 28]]; // 검출 이온 수 게이지
    c.peaks.forEach(([mm, rel]) => boxes.push([sx(mm) - 2, sy((rel / 100) * 100) - 1, sx(mm) + 2, sy(0)]));
    const hit = (b) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    let mLabel = null;
    const labels = c.peaks.filter((q) => q[2]).sort((x, y) => y[1] - x[1]).map(([mm, rel, name]) => {
      const w = textW(name), x = sx(mm), top = sy(rel);
      const tries = [];
      for (let k = 0; k < 6; k++) tries.push([x - w / 2, top - 8 - k * 12]);
      for (let k = 0; k < 6; k++) [5, 14, 24].forEach((g) => tries.push([x + g, top + 10 + k * 12], [x - g - w, top + 10 + k * 12]));
      let pick = tries.find(([lx, ly]) => ly - 9 > Y0 - 14 && lx > X1 && lx + w < X1 + W1 + 14 && !hit([lx, ly - 9, lx + w, ly + 2]));
      if (!pick) pick = tries[0];
      boxes.push([pick[0], pick[1] - 9, pick[0] + w, pick[1] + 2]);
      if (mm === c.M) mLabel = { x: pick[0], y: pick[1] };
      return text(pick[0], pick[1], name, { size: 8.5, color: '#334155', weight: 700 });
    }).join('');
    let t2 = '';
    for (let m = Math.ceil(mMin / 20) * 20; m <= mMax; m += 20) t2 += text(sx(m), Y0 + H + 14, m, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let r = 0; r <= 100; r += 50) t2 += text(X1 - 6, sy(r) + 3, r, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const Mpk = c.peaks.find((q) => q[0] === c.M);

    const svg = stageSvg(`
      ${text(X0, 16, 'Mathieu 안정 영역과 스캔선', { size: 11.5, weight: 800 })}
      ${text(X1, 16, `질량 스펙트럼 · ${c.label}`, { size: 11.5, weight: 800 })}
      ${region}
      <line x1="${gx(0)}" y1="${gy(0)}" x2="${gx(1)}" y2="${gy(lam)}" stroke="#DC2626" stroke-width="1.4" stroke-dasharray="4 3"/>
      ${win ? `<line x1="${gx(win[0])}" y1="${gy(lam * win[0])}" x2="${gx(win[1])}" y2="${gy(lam * win[1])}" stroke="#DC2626" stroke-width="4"/>` : ''}
      ${ions}${ionTag}${ionLegend}
      ${axes(X0, Y0, W, H, 'q', 'a')}${t1}
      ${inset}
      ${pin(iq(TIP_Q), ia(TIP_A), 1, { dx: 0, dy: -14 })}
      ${win ? pin(iq(qMid), ia(lam * qMid), 2, { dx: 12, dy: 16 }) : ''}

      ${ideal}
      ${polyline(spec, '#4F46E5', 1.8)}
      ${labels}
      <line x1="${sx(target)}" y1="${Y0}" x2="${sx(target)}" y2="${Y0 + H}" stroke="#DC2626" stroke-dasharray="3 3" stroke-opacity="0.7"/>
      ${axes(X1, Y0, W1, H, 'm/z', '상대 세기 (%)')}${t2}
      ${text(X1 + 8, Y0 + 12, '검출 이온 수', { size: 9, weight: 700, opacity: 0.7 })}
      <rect x="${X1 + 8}" y="${Y0 + 18}" width="80" height="7" rx="3" fill="#E2E8F0"/><rect x="${X1 + 8}" y="${Y0 + 18}" width="${(80 * trans).toFixed(1)}" height="7" rx="3" fill="${trans > 0.3 ? '#0F766E' : '#E11D48'}"/>
      ${mLabel ? pin(mLabel.x - 11, mLabel.y - 3, 3) : Mpk ? pin(sx(c.M), sy(Mpk[1]), 3, { dx: 16, dy: -16 }) : ''}
    `, 300);

    return {
      cond: `U/V = 꼭짓점의 ${(p.uv * 100).toFixed(1)} % (a/q = ${lam.toFixed(3)}) · 통과 m/z ${target} · 회색 막대 = 이상적 세기`,
      svg,
      metrics: [
        { label: '분해능 R = m/Δm', value: Number.isFinite(R) ? R.toFixed(0) : '∞', color: 'indigo' },
        { label: `m/z ${target} 피크 폭`, value: win ? `${fwhm.toFixed(2)} u` : '통과 없음', color: 'dark' },
        { label: '상대 감도 (통과율)', value: `${Math.round(trans * 100)} %`, color: trans > 0.3 ? 'teal' : 'rose' },
        { label: '1 u 이웃 피크', value: R >= target ? '갈라짐' : '겹침', color: R >= target ? 'teal' : 'amber' },
      ],
    };
  },
};
