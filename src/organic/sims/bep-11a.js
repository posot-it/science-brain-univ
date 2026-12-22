import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11A. 벨-에반스-폴라니 관계 (같은 계열 반응의 Ea – ΔH 직선)
// Ea = E₀ + α·ΔH  (α: 전이 상태 위치, 0 = 반응물 닮음, 1 = 생성물 닮음)
// 예: X• + R–H → H–X + R•,  ΔH = BDE(R–H) − BDE(H–X)
const BDE_RH = {
  me: { label: 'CH₃–H (메틸)', bde: 439 },
  p1: { label: '1° C–H (에테인)', bde: 423 },
  s2: { label: '2° C–H (프로페인)', bde: 413 },
  t3: { label: '3° C–H (아이소뷰테인)', bde: 404 },
  bz: { label: '벤질 C–H (톨루엔)', bde: 375 },
  al: { label: '알릴 C–H (프로펜)', bde: 369 },
};
const HX = { cl: { label: 'Cl•', bde: 432, E0: 8, a: 0.3 }, br: { label: 'Br•', bde: 366, E0: 12, a: 0.8 } };
const R = 8.314;

export default {
  id: '11A',
  code: '11A',
  title: '벨-에반스-폴라니 관계',
  defaults: { X: 'br', RH: 's2', a: 0.8, E0: 12, T: 25 },
  meta: {
    subtitle: '같은 계열의 수소 떼기 반응에서 반응 엔탈피 ΔH가 바뀔 때 활성화 에너지가 직선으로 따라 변하는 것을 확인하고, 기울기 α가 전이 상태 위치를 뜻함을 연결',
    tags: ['Ea = E₀ + αΔH', '결합 해리 에너지', 'Cl• vs Br•', '선택성'],
    presets: [
      { label: 'Br• + 2° C–H', values: { X: 'br', RH: 's2', a: 0.8, E0: 12 } },
      { label: 'Cl• + 2° C–H', values: { X: 'cl', RH: 's2', a: 0.3, E0: 8 } },
      { label: 'Br• + 벤질 (거의 중립)', values: { X: 'br', RH: 'bz', a: 0.8, E0: 12 } },
      { label: 'α = 0.5 (중간 TS)', values: { a: 0.5 } },
    ],
    summary: [
      '같은 종류의 반응끼리는 생성물이 더 안정할수록(ΔH가 작을수록) 활성화 에너지도 작아지는 경향이 있고, 이를 Ea = E₀ + αΔH의 직선으로 나타낸 것이 벨-에반스-폴라니(BEP) 관계입니다. 열역학(ΔH)으로 속도(Ea)를 어림하는 다리예요.',
      '기울기 α는 0~1 사이로 전이 상태가 반응 좌표에서 어디쯤 있는지를 뜻합니다. 흡열인 Br• 떼기는 α가 커서(늦은 TS) ΔH 차이가 Ea에 거의 그대로 반영되고, 발열인 Cl• 떼기는 α가 작아(이른 TS) 차이가 적게 반영됩니다.',
      '그래서 Br•는 3°와 1° C–H를 크게 구별하고(선택적), Cl•는 덜 구별합니다(반응적). 다만 BEP는 경험식이라 엔트로피, 다단계 반응, 다른 계열의 반응에는 맞지 않을 수 있어요.',
    ],
    quizzes: [
      {
        q: 'Br• + R–H에서 ΔH = BDE(R–H) − 366 kJ/mol이다. 3° C–H(404)의 ΔH는?',
        options: ['−38 kJ/mol', '+38 kJ/mol', '+770 kJ/mol'],
        answer: 1,
        exp: '끊는 결합(404) − 만드는 결합(366) = +38 kJ/mol로 흡열입니다.',
      },
      {
        q: 'BEP 기울기 α가 1에 가깝다는 것은?',
        options: ['전이 상태가 반응물을 닮았다', '전이 상태가 생성물을 닮았다', '반응이 매우 발열이다'],
        answer: 1,
        exp: 'α ≈ 1이면 ΔH의 변화가 Ea에 그대로 옮겨지므로 TS가 생성물과 비슷한(늦은) 전이 상태입니다.',
      },
      {
        q: 'Br•가 Cl•보다 C–H 종류를 더 잘 구별하는 이유로 알맞은 것은?',
        options: ['Br 떼기는 흡열이라 α가 커서 ΔH 차이가 Ea 차이로 크게 나타나므로', 'Br•가 더 작아서', 'Cl• 반응이 흡열이라서'],
        answer: 0,
        exp: '흡열 → 늦은 TS → 큰 α → 같은 ΔH 차이도 큰 Ea 차이 → 큰 속도 차이(선택성)입니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('X', '떼어 내는 라디칼', Object.entries(HX).map(([k, v]) => ({ value: k, label: v.label })), p.X, 2)}
      ${choice('RH', '끊는 C–H', Object.entries(BDE_RH).map(([k, v]) => ({ value: k, label: v.label })), p.RH, 2)}
      ${slider('a', '기울기 α (TS 위치)', { min: 0.1, max: 1, step: 0.05, value: p.a, fmt: (v) => v.toFixed(2) })}
      ${slider('E0', '기준 E₀ (ΔH = 0일 때 Ea)', { min: 2, max: 30, step: 1, value: p.E0, unit: 'kJ/mol' })}
      ${slider('T', '온도', { min: -50, max: 150, step: 5, value: p.T, unit: '°C' })}
      ${note(`${HX[p.X].label} 추천값: α = ${HX[p.X].a}, E₀ = ${HX[p.X].E0} (프리셋으로 불러오세요)`, 'teal')}
    `;
  },

  render(p) {
    const X = HX[p.X];
    const Ea = (dH) => Math.max(dH, 0, p.E0 + p.a * dH); // Ea는 흡열이면 ΔH보다 작을 수 없음
    const fam = Object.entries(BDE_RH).map(([k, v]) => ({ k, label: v.label, dH: v.bde - X.bde }));
    fam.forEach((f) => { f.Ea = Ea(f.dH); });
    const cur = fam.find((f) => f.k === p.RH);
    const T = p.T + 273.15;
    const ref = fam.find((f) => f.k === 'p1');
    const rel = Math.exp(-((cur.Ea - ref.Ea) * 1000) / (R * T));

    // 왼쪽: Ea – ΔH
    const X0 = 50, Y0 = 36, W = 270, H = 210;
    const xmin = -80, xmax = 90, ymax = 100;
    const gx = (v) => X0 + ((v - xmin) / (xmax - xmin)) * W;
    const gy = (v) => Y0 + H - (v / ymax) * H;
    const line = [];
    for (let v = xmin; v <= xmax; v += 2) line.push([gx(v), gy(Math.min(ymax, Ea(v)))]);
    const diag = [[gx(0), gy(0)], [gx(xmax), gy(xmax)]];
    const dots = fam.map((f) => `<circle cx="${gx(f.dH)}" cy="${gy(f.Ea)}" r="${f.k === p.RH ? 7 : 4.5}" fill="${f.k === p.RH ? '#DB2777' : '#64748B'}" stroke="#fff" stroke-width="1.5"/>`).join('');
    const left = `
      ${text(X0 - 30, 16, `Ea – ΔH (${X.label} + R–H 계열)`, { size: 11, weight: 800 })}
      <line x1="${gx(0)}" y1="${Y0}" x2="${gx(0)}" y2="${Y0 + H}" stroke="#CBD5E1" stroke-dasharray="3 3"/>
      ${polyline(diag, '#F59E0B', 1.2, '4 3')}
      ${text(gx(70), gy(78), 'Ea = ΔH', { size: 9, color: '#B45309' })}
      ${polyline(line, '#0F766E', 2.6)}
      ${dots}
      ${axes(X0, Y0, W, H, 'ΔH (kJ/mol)', 'Ea (kJ/mol)')}
      ${[-80, -40, 0, 40, 80].map((v) => text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[0, 50, 100].map((v) => text(X0 - 5, gy(v) + 3, v, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      ${pin(gx(cur.dH), gy(cur.Ea), 1, { dx: -16, dy: -18 })}
      ${pin(gx(-50), gy(Ea(-50)), 2, { dy: -22 })}
    `;

    // 오른쪽: 에너지 도표 (1° 와 선택한 C–H 비교)
    const ox = 380, ow = 240, base = 200, sc = 1.3;
    const prof = (f, color, dash) => {
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const s = i / 60;
        const xpos = Math.min(0.85, Math.max(0.15, 0.5 + 0.35 * (p.a - 0.5)));
        const yv = s < xpos ? f.Ea * Math.sin((Math.PI / 2) * (s / xpos)) ** 2 : f.dH + (f.Ea - f.dH) * Math.cos((Math.PI / 2) * ((s - xpos) / (1 - xpos))) ** 2;
        pts.push([ox + s * ow, base - yv * sc]);
      }
      return polyline(pts, color, 2.4, dash);
    };
    const right = `
      ${text(ox - 10, 16, '에너지 도표 (1° C–H와 비교)', { size: 11, weight: 800 })}
      <line x1="${ox}" y1="${base}" x2="${ox + ow}" y2="${base}" stroke="#CBD5E1"/>
      ${prof(ref, '#94A3B8', '5 3')}
      ${prof(cur, '#DB2777', '')}
      ${text(ox, base + 16, 'R–H + X•', { size: 9.5, opacity: 0.7 })}
      ${text(ox + ow, base - cur.dH * sc + (cur.dH > 0 ? -6 : 14), 'R• + H–X', { size: 9.5, anchor: 'end', opacity: 0.7 })}
      ${text(ox, 250, `분홍: ${cur.label}  ·  회색 점선: 1° C–H`, { size: 9.5, opacity: 0.8 })}
      ${text(ox, 272, `상대 속도 k/k(1°) = ${rel >= 100 ? rel.toFixed(0) : rel.toFixed(2)} (${p.T} °C)`, { size: 11, weight: 800, color: '#BE185D' })}
    `;

    return {
      cond: `${X.label} + ${cur.label} · α = ${p.a.toFixed(2)} · E₀ = ${p.E0} kJ/mol · ${p.T} °C`,
      svg: stageSvg(`${left}${right}`, 290),
      metrics: [
        { label: 'ΔH', value: `${cur.dH > 0 ? '+' : ''}${cur.dH} kJ/mol`, color: cur.dH > 0 ? 'rose' : 'teal' },
        { label: 'Ea (BEP)', value: `${cur.Ea.toFixed(1)} kJ/mol`, color: 'indigo' },
        { label: '1° 대비 상대 속도', value: rel >= 100 ? rel.toFixed(0) : rel.toFixed(2), color: 'amber' },
        { label: '전이 상태', value: p.a > 0.6 ? '늦은 TS (생성물 닮음)' : p.a < 0.4 ? '이른 TS (반응물 닮음)' : '중간', color: 'sky', small: true },
      ],
    };
  },
};
