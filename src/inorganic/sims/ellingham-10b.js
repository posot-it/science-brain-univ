import { choice, slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';

// 10B. 엘링엄 도표: 산화물 환원과 금속 제련
// ΔG° = ΔH° − TΔS° (O₂ 1 mol 기준, kJ/mol, ΔS° J/K·mol) · 상변화는 무시한 근사
const OX = {
  Ag: { label: '2Ag₂O (은)', dH: -62, dS: -133, color: '#94A3B8' },
  Cu: { label: '2Cu₂O (구리)', dH: -337, dS: -145, color: '#C2410C' },
  Fe: { label: '2FeO (철)', dH: -544, dS: -141, color: '#7C2D12' },
  Zn: { label: '2ZnO (아연)', dH: -701, dS: -201, color: '#64748B' },
  Cr: { label: '⅔Cr₂O₃ (크로뮴)', dH: -753, dS: -165, color: '#15803D' },
  Ti: { label: 'TiO₂ (타이타늄)', dH: -944, dS: -185, color: '#0E7490' },
  Al: { label: '⅔Al₂O₃ (알루미늄)', dH: -1117, dS: -209, color: '#6366F1' },
  Mg: { label: '2MgO (마그네슘)', dH: -1202, dS: -217, color: '#DB2777' },
};
const RED = {
  C_CO: { label: '탄소 → CO (2C + O₂ → 2CO)', dH: -221, dS: 179, color: '#0F172A' },
  CO: { label: '일산화탄소 (2CO + O₂ → 2CO₂)', dH: -566, dS: -173, color: '#475569' },
  H2: { label: '수소 (2H₂ + O₂ → 2H₂O)', dH: -484, dS: -89, color: '#2563EB' },
  Al: { label: '알루미늄 (테르밋)', dH: -1117, dS: -209, color: '#6366F1' },
};
const G = (o, T) => o.dH - (T * o.dS) / 1000;

export default {
  id: '10B',
  code: '10B',
  title: '엘링엄 도표와 금속 제련',
  defaults: { metal: 'Fe', red: 'C_CO', T: 1200 },
  meta: {
    subtitle: '금속 산화물과 환원제를 골라 온도를 올리며 두 선의 위아래가 바뀌는 지점, 즉 제련이 가능해지는 온도 확인',
    tags: ['ΔG° = ΔH° − TΔS°', '환원 조건', '용광로', '테르밋'],
    presets: [
      { label: '용광로: FeO + C', values: { metal: 'Fe', red: 'C_CO', T: 1200 } },
      { label: 'ZnO + C (고온 필요)', values: { metal: 'Zn', red: 'C_CO', T: 1100 } },
      { label: '테르밋: Cr₂O₃ + Al', values: { metal: 'Cr', red: 'Al', T: 900 } },
      { label: 'Al₂O₃는 탄소로? (전기분해)', values: { metal: 'Al', red: 'C_CO', T: 2000 } },
    ],
    summary: [
      '엘링엄 도표는 O₂ 1 mol 기준 산화물 생성 ΔG°를 온도에 대해 그린 것입니다. 기울기는 −ΔS°라 기체 O₂가 고체 산화물에 묶이는 대부분의 금속 선은 오른쪽 위로 올라가고, 2C + O₂ → 2CO는 기체가 늘어나 오른쪽 아래로 내려갑니다.',
      '어떤 온도에서 환원제의 선이 금속 산화물 선보다 아래에 있으면, 환원제가 산소를 빼앗는 반응 MO + 환원제 → M + 환원제 산화물의 ΔG°가 음수라 제련이 가능합니다. 두 선이 만나는 온도가 최소 제련 온도입니다.',
      '탄소 선이 내려가므로 충분히 뜨겁게 하면 철·아연 같은 많은 금속을 탄소로 얻을 수 있습니다. 알루미늄·마그네슘은 선이 너무 아래라 실용 온도에서는 탄소로 안 되어 전기분해로 얻고, 거꾸로 알루미늄은 크로뮴 산화물을 환원하는 데 씁니다(테르밋).',
    ],
    quizzes: [
      {
        q: '2C + O₂ → 2CO 선이 온도가 오르면 내려가는 이유는?',
        options: ['기체 몰수가 늘어 ΔS° > 0이므로', 'ΔH°가 양수라서', '탄소가 녹아서'],
        answer: 0,
        exp: '기체 1 mol이 2 mol이 되어 엔트로피가 늘고, 기울기 −ΔS°가 음수가 됩니다.',
      },
      {
        q: '어떤 온도에서 환원이 저절로 일어나는 조건은?',
        options: ['환원제 선이 금속 산화물 선보다 아래', '환원제 선이 위', '두 선이 평행'],
        answer: 0,
        exp: 'ΔG°(반응) = ΔG°(환원제 산화) − ΔG°(금속 산화) < 0이어야 하므로 환원제 선이 더 아래(더 음수)에 있어야 합니다.',
      },
      {
        q: '알루미늄을 탄소로 제련하지 않고 전기분해하는 이유는?',
        options: ['Al₂O₃ 선이 매우 낮아 아주 높은 온도에서야 탄소 선과 만나므로', 'Al이 너무 무거워서', 'Al₂O₃가 기체라서'],
        answer: 0,
        exp: '교차 온도가 2000 °C를 훌쩍 넘어 비용과 부반응(탄화물) 때문에 전기분해를 씁니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('metal', '환원할 금속 산화물', Object.entries(OX).map(([k, v]) => ({ value: k, label: v.label })), p.metal, 2)}
      ${choice('red', '환원제', Object.entries(RED).map(([k, v]) => ({ value: k, label: v.label })), p.red, 1)}
      ${slider('T', '온도 T', { min: 300, max: 2500, step: 10, value: p.T, fmt: (v) => `${v} K (${v - 273} °C)` })}
      ${note('굵은 두 선이 고른 산화물과 환원제예요. 노란 점이 있는 온도에서 환원제 선이 아래에 있으면 제련이 됩니다.', 'teal')}
    `;
  },

  render(p) {
    const m = OX[p.metal], r = RED[p.red];
    const gM = G(m, p.T), gR = G(r, p.T);
    const dG = gR - gM;
    const ok = dG < 0;
    const dSdiff = r.dS - m.dS;
    const Tx = Math.abs(dSdiff) > 1e-6 ? ((r.dH - m.dH) * 1000) / dSdiff : Infinity;

    const X0 = 60, Y0 = 20, W = 420, H = 290;
    const Tmin = 300, Tmax = 2500, gMin = -1200, gMax = 0;
    const gx = (T) => X0 + ((T - Tmin) / (Tmax - Tmin)) * W;
    const gy = (g) => Y0 + H - ((g - gMin) / (gMax - gMin)) * H;
    const line = (o, w) => polyline([[gx(Tmin), gy(G(o, Tmin))], [gx(Tmax), gy(G(o, Tmax))]], o.color, w);
    let all = '';
    Object.entries(OX).forEach(([k, o]) => { if (k !== p.metal) all += `<g opacity="0.35">${line(o, 1.4)}</g>`; });
    Object.entries(RED).forEach(([k, o]) => { if (k !== p.red && k !== 'Al') all += `<g opacity="0.35">${polyline([[gx(Tmin), gy(G(o, Tmin))], [gx(Tmax), gy(G(o, Tmax))]], o.color, 1.4, '5 4')}</g>`; });
    const labelAt = (o, txt, dy = -5) => { const Tl = 2380; const y = gy(G(o, Tl)); return y > Y0 + 8 && y < Y0 + H - 4 ? text(gx(Tl), y + dy, txt, { size: 9.5, weight: 700, anchor: 'end', color: o.color }) : ''; };
    let ticks = '';
    for (let T = 500; T <= 2500; T += 500) ticks += text(gx(T), Y0 + H + 14, T, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let g = -1200; g <= 0; g += 200) ticks += text(X0 - 6, gy(g) + 3, g, { size: 9.5, anchor: 'end', opacity: 0.7 });
    const cross = Tx > Tmin && Tx < Tmax ? `<circle cx="${gx(Tx)}" cy="${gy(G(m, Tx))}" r="5" fill="#fff" stroke="#0F172A" stroke-width="2"/>${text(gx(Tx) - 8, gy(G(m, Tx)) - 10, `교차 ${Tx.toFixed(0)} K`, { size: 10, weight: 800, anchor: "end" })}` : '';

    const svg = stageSvg(`
      <defs><clipPath id="el10b"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      <g clip-path="url(#el10b)">
        ${all}
        ${ok ? `<rect x="${gx(p.T) - 3}" y="${gy(gM)}" width="6" height="${Math.max(0, gy(gR) - gy(gM))}" fill="#16A34A" fill-opacity="0.5"/>` : `<rect x="${gx(p.T) - 3}" y="${gy(gR)}" width="6" height="${Math.max(0, gy(gM) - gy(gR))}" fill="#DC2626" fill-opacity="0.4"/>`}
        ${polyline([[gx(Tmin), gy(G(m, Tmin))], [gx(Tmax), gy(G(m, Tmax))]], m.color, 3)}
        ${polyline([[gx(Tmin), gy(G(r, Tmin))], [gx(Tmax), gy(G(r, Tmax))]], r.color, 3, '7 4')}
      </g>
      <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="#334155" stroke-opacity="0.5"/>
      ${axes(X0, Y0, W, H, '온도 T (K)', 'ΔG° (kJ / mol O₂)')}${ticks}
      ${labelAt(m, m.label)}${labelAt(r, r.label.split(' (')[0], 12)}
      ${cross}
      <line x1="${gx(p.T)}" y1="${Y0}" x2="${gx(p.T)}" y2="${Y0 + H}" stroke="#F59E0B" stroke-width="1.4"/>
      <circle cx="${gx(p.T)}" cy="${gy(gM)}" r="5.5" fill="${m.color}" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${gx(p.T)}" cy="${gy(gR)}" r="5.5" fill="${r.color}" stroke="#fff" stroke-width="1.5"/>

      <rect x="500" y="24" width="124" height="150" rx="10" fill="${ok ? '#F0FDF4' : '#FFF1F2'}" stroke="${ok ? '#BBF7D0' : '#FECDD3'}"/>
      ${text(512, 46, `${p.T} K에서`, { size: 11, weight: 800 })}
      ${text(512, 74, ok ? '제련 가능' : '제련 불가', { size: 17, weight: 800, color: ok ? '#15803D' : '#BE123C' })}
      ${text(512, 98, `ΔG° = ${dG.toFixed(0)} kJ`, { size: 10.5, mono: true, weight: 700 })}
      ${text(512, 118, ok ? '환원제 선이 아래' : '환원제 선이 위', { size: 10, opacity: 0.85 })}
      ${text(512, 144, Tx > 0 && Tx < 5000 ? `최소 온도 ≈ ${Tx.toFixed(0)} K` : '교차점 없음', { size: 10, weight: 700 })}
      ${text(512, 160, Tx > 0 && Tx < 5000 ? `(${(Tx - 273).toFixed(0)} °C)` : '', { size: 9.5, opacity: 0.75 })}
      <rect x="500" y="186" width="124" height="124" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
      ${text(512, 206, '실선: 금속 산화물', { size: 9.5, weight: 700 })}
      ${text(512, 222, '점선: 환원제', { size: 9.5, weight: 700 })}
      ${text(512, 244, '아래쪽일수록', { size: 9.5, opacity: 0.85 })}
      ${text(512, 260, '산화물이 안정', { size: 9.5, opacity: 0.85 })}
      ${text(512, 282, '기울기 = −ΔS°', { size: 9.5, mono: true, opacity: 0.85 })}
    `, 340);

    return {
      cond: `${m.label} + ${r.label.split(' (')[0]} · T = ${p.T} K`,
      svg,
      metrics: [
        { label: `ΔG°(${p.metal} 산화물)`, value: `${gM.toFixed(0)} kJ`, color: 'rose' },
        { label: 'ΔG°(환원제 산화)', value: `${gR.toFixed(0)} kJ`, color: 'sky' },
        { label: 'ΔG°(제련 반응)', value: `${dG.toFixed(0)} kJ`, color: ok ? 'teal' : 'rose' },
        { label: '최소 제련 온도', value: Tx > 0 && Tx < 5000 ? `${Tx.toFixed(0)} K` : (ok ? '항상 가능' : '불가'), color: 'amber' },
      ],
    };
  },
};
