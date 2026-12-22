import { choice, slider, note, stageSvg, polyline, text } from '../../lab-kit/ui.js';

// 10A. 푸르베 도표 (철–물, 25 °C)
// 경계선 (농도 c = 용해된 철 농도, 기본 10⁻⁶ M):
//  Fe²⁺/Fe:       E = −0.44 + 0.0296 log c
//  Fe³⁺/Fe²⁺:     E = 0.77
//  Fe(OH)₃/Fe²⁺:  E = 1.057 − 0.1773 pH − 0.0591 log c
//  Fe³⁺/Fe(OH)₃:  pH = 1.53 − (1/3) log c   (Ksp 근사)
//  Fe(OH)₂/Fe²⁺:  pH = 6.65 − ½ log c
//  Fe(OH)₂/Fe:    E = −0.047 − 0.0591 pH
//  Fe(OH)₃/Fe(OH)₂: E = 0.271 − 0.0591 pH
const N = 0.0591;
const ZONES = {
  Fe: { label: 'Fe (금속, 면역)', color: '#CBD5E1' },
  Fe2: { label: 'Fe²⁺ (녹아 나감, 부식)', color: '#BBF7D0' },
  Fe3: { label: 'Fe³⁺ (녹아 나감, 부식)', color: '#FDE68A' },
  FeOH3: { label: 'Fe(OH)₃ (녹, 부동태)', color: '#FDBA74' },
  FeOH2: { label: 'Fe(OH)₂ (부동태)', color: '#A5F3FC' },
};

function lines(lc) {
  const pH3 = 1.53 - lc / 3;
  const pH2 = 6.65 - lc / 2;
  return {
    eFe2: -0.44 + 0.0296 * lc,
    e32: 0.77,
    pH3,
    pH2,
    eOH3_2: (pH) => 1.057 - 0.1773 * pH - N * lc,
    eOH2_Fe: (pH) => -0.047 - N * pH,
    eOH3_OH2: (pH) => 0.271 - N * pH,
  };
}

function zoneOf(E, pH, L) {
  if (pH < L.pH3) {
    if (E > L.e32) return 'Fe3';
    if (E > L.eFe2) return 'Fe2';
    return 'Fe';
  }
  if (pH < L.pH2) {
    if (E > L.eOH3_2(pH)) return 'FeOH3';
    if (E > L.eFe2) return 'Fe2';
    return 'Fe';
  }
  if (E > L.eOH3_OH2(pH)) return 'FeOH3';
  if (E > L.eOH2_Fe(pH)) return 'FeOH2';
  return 'Fe';
}

export default {
  id: '10A',
  code: '10A',
  title: '푸르베 도표: 철은 언제 녹스나',
  defaults: { pH: 7, E: -0.2, lc: -6 },
  meta: {
    subtitle: '전위 E와 pH를 움직여 철이 금속으로 남는지, 녹아 나가는지, 녹 피막이 생기는지 찾고 부식 방지 원리 확인',
    tags: ['E–pH 도표', '부식·면역·부동태', '물의 안정 영역', '음극 방식'],
    presets: [
      { label: '산성 빗물 (pH 4, 공기)', values: { pH: 4, E: 0.6 } },
      { label: '중성 물 + 산소', values: { pH: 7, E: 0.5 } },
      { label: '음극 방식 (−0.8 V)', values: { pH: 7, E: -0.8 } },
      { label: '콘크리트 속 철근 (pH 12.5)', values: { pH: 12.5, E: 0.1 } },
    ],
    summary: [
      '푸르베 도표는 가로축 pH, 세로축 전위 E에서 어떤 화학종이 가장 안정한지를 보여 줍니다. 수평선은 H⁺가 관여하지 않는 전자 이동, 수직선은 전자 없이 H⁺만 관여하는 산·염기 반응, 기울어진 선은 둘 다 관여하는 반응입니다.',
      '철이 금속으로 안정한 아래쪽은 면역 영역, Fe²⁺·Fe³⁺로 녹는 곳은 부식 영역, Fe(OH)₃ 같은 고체가 표면을 덮는 곳은 부동태 영역입니다. 점선 두 개 사이가 물이 분해되지 않는 범위입니다.',
      '음극 방식은 철의 전위를 면역 영역까지 낮추고(아연 희생 양극, 외부 전원), 콘크리트는 pH를 12 이상으로 높여 부동태 피막을 유지합니다. 녹아 나간 철 농도가 낮을수록 부식 영역이 넓어집니다.',
    ],
    quizzes: [
      {
        q: 'Fe³⁺/Fe²⁺ 경계선이 수평선인 이유는?',
        options: ['H⁺가 반응에 참여하지 않아 pH와 무관하므로', '전자가 이동하지 않으므로', '두 이온의 농도가 0이라서'],
        answer: 0,
        exp: 'Fe³⁺ + e⁻ → Fe²⁺는 H⁺가 없는 반응이라 네른스트 식에 pH가 들어가지 않습니다.',
      },
      {
        q: '배관에 아연 덩어리를 연결하는 음극 방식의 원리는?',
        options: ['철의 전위를 면역 영역(아래쪽)으로 낮춘다', 'pH를 높인다', '철을 Fe³⁺로 바꾼다'],
        answer: 0,
        exp: '아연이 대신 산화되며 전자를 철에 공급해 철의 전위가 금속 Fe가 안정한 영역으로 내려갑니다.',
      },
      {
        q: '콘크리트 속 철근이 잘 녹슬지 않다가 콘크리트가 중성화되면 녹스는 까닭은?',
        options: ['pH가 낮아져 부동태 영역에서 부식(Fe²⁺) 영역으로 옮겨 가므로', '산소가 사라지므로', '전위가 높아지므로'],
        answer: 0,
        exp: '높은 pH에서는 수산화물 피막이 표면을 보호하지만, CO₂ 등으로 pH가 낮아지면 Fe²⁺로 녹는 영역이 됩니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('pH', 'pH', { min: 0, max: 14, step: 0.1, value: p.pH, fmt: (v) => v.toFixed(1) })}
      ${slider('E', '전위 E (vs SHE)', { min: -1.2, max: 1.4, step: 0.01, value: p.E, fmt: (v) => `${v.toFixed(2)} V` })}
      ${choice('lc', '녹아 있는 철 농도 (경계 기준)', [{ value: -6, label: '10⁻⁶ M (부식 판정)' }, { value: -2, label: '10⁻² M' }], p.lc, 2)}
      ${note('주황 점을 옮겨 보세요. 점이 있는 영역의 이름이 지표에 나와요.', 'teal')}
    `;
  },

  render(p) {
    const L = lines(p.lc);
    const X0 = 60, Y0 = 20, W = 400, H = 290;
    const eMin = -1.2, eMax = 1.4;
    const gx = (pH) => X0 + (pH / 14) * W;
    const gy = (E) => Y0 + H - ((E - eMin) / (eMax - eMin)) * H;

    // 영역 채우기: 격자 칠하기 (간단·정확)
    let cells = '';
    const nx = 56, ny = 48;
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const pH = ((i + 0.5) / nx) * 14;
        const E = eMin + ((j + 0.5) / ny) * (eMax - eMin);
        const z = zoneOf(E, pH, L);
        cells += `<rect x="${(X0 + (i / nx) * W).toFixed(1)}" y="${(Y0 + H - ((j + 1) / ny) * H).toFixed(1)}" width="${(W / nx + 0.6).toFixed(1)}" height="${(H / ny + 0.6).toFixed(1)}" fill="${ZONES[z].color}"/>`;
      }
    }
    // 경계선
    const seg = (pts) => polyline(pts.map(([a, b]) => [gx(a), gy(b)]), '#334155', 2);
    const bound = `
      ${seg([[0, L.eFe2], [L.pH2, L.eFe2]])}
      ${seg([[0, L.e32], [L.pH3, L.e32]])}
      ${seg([[L.pH3, L.e32], [L.pH3, eMax]])}
      ${seg([[L.pH3, L.eOH3_2(L.pH3)], [L.pH2, L.eOH3_2(L.pH2)]])}
      ${seg([[L.pH2, L.eFe2], [L.pH2, L.eOH3_OH2(L.pH2)]])}
      ${seg([[L.pH2, L.eOH2_Fe(L.pH2)], [14, L.eOH2_Fe(14)]])}
      ${seg([[L.pH2, L.eOH3_OH2(L.pH2)], [14, L.eOH3_OH2(14)]])}
    `;
    const water = `
      ${polyline([[gx(0), gy(1.229)], [gx(14), gy(1.229 - N * 14)]], '#2563EB', 1.6, '6 4')}
      ${polyline([[gx(0), gy(0)], [gx(14), gy(-N * 14)]], '#2563EB', 1.6, '6 4')}
      ${text(gx(13.8), gy(1.229 - N * 13.8) - 5, 'O₂ / H₂O', { size: 9.5, anchor: 'end', color: '#1D4ED8' })}
      ${text(gx(13.8), gy(-N * 13.8) - 5, 'H₂O / H₂', { size: 9.5, anchor: 'end', color: '#1D4ED8' })}
    `;
    const labels = `
      ${text(gx(0.6), gy(-0.95), 'Fe (면역)', { size: 12, weight: 800, color: '#334155' })}
      ${text(gx(0.6), gy(0.25), 'Fe²⁺', { size: 13, weight: 800, color: '#15803D' })}
      ${text(gx(0.3), gy(0.86), 'Fe³⁺', { size: 12, weight: 800, color: '#A16207' })}
      ${text(gx(8.5), gy(0.75), 'Fe(OH)₃ (녹)', { size: 12, weight: 800, color: '#C2410C' })}
      ${text(gx(10.2), gy(-0.6), 'Fe(OH)₂', { size: 12, weight: 800, color: '#0E7490' })}
    `;
    let ticks = '';
    for (let ph = 0; ph <= 14; ph += 2) ticks += text(gx(ph), Y0 + H + 14, ph, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    for (let e = -1.0; e <= 1.41; e += 0.5) ticks += text(X0 - 6, gy(e) + 3, e.toFixed(1), { size: 9.5, anchor: 'end', opacity: 0.7 });
    const z = zoneOf(p.E, p.pH, L);
    const kind = z === 'Fe' ? '면역' : z === 'Fe2' || z === 'Fe3' ? '부식' : '부동태';
    const kindColor = kind === '면역' ? '#334155' : kind === '부식' ? '#BE123C' : '#C2410C';
    const inWater = p.E < 1.229 - N * p.pH && p.E > -N * p.pH;

    const side = `
      <rect x="484" y="24" width="140" height="120" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(496, 46, '지금 위치', { size: 11, weight: 800 })}
      ${text(496, 72, kind, { size: 20, weight: 800, color: kindColor })}
      ${text(496, 94, ZONES[z].label.split(' (')[0], { size: 11, weight: 700 })}
      ${text(496, 114, `pH ${p.pH.toFixed(1)}, E ${p.E.toFixed(2)} V`, { size: 10, mono: true, opacity: 0.8 })}
      ${text(496, 132, inWater ? '물 안정 범위 안' : '물이 분해되는 전위', { size: 9.5, weight: 700, color: inWater ? '#1D4ED8' : '#BE123C' })}
      <rect x="484" y="156" width="140" height="150" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
      ${text(496, 176, '선의 기울기', { size: 10.5, weight: 800 })}
      ${text(496, 196, '수평: e⁻만', { size: 10, opacity: 0.85 })}
      ${text(496, 214, '수직: H⁺만', { size: 10, opacity: 0.85 })}
      ${text(496, 232, '기울어짐: e⁻와 H⁺', { size: 10, opacity: 0.85 })}
      ${text(496, 250, '−0.0591·(m/n) V/pH', { size: 10, mono: true, opacity: 0.85 })}
      ${text(496, 276, '파랑 점선 사이:', { size: 10, weight: 700, color: '#1D4ED8' })}
      ${text(496, 292, '물이 안정한 범위', { size: 10, weight: 700, color: '#1D4ED8' })}
    `;

    const svg = stageSvg(`
      <defs><clipPath id="pb10a"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      <g clip-path="url(#pb10a)">${cells}${bound}${water}</g>
      ${labels}
      <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="#334155" stroke-opacity="0.6"/>
      ${ticks}
      ${text(X0 + W, Y0 + H + 30, 'pH', { size: 11, anchor: 'end', opacity: 0.75 })}
      ${text(X0 - 50, Y0 + 8, 'E (V)', { size: 11, opacity: 0.75 })}
      <circle cx="${gx(p.pH)}" cy="${gy(p.E)}" r="8" fill="#F59E0B" stroke="#fff" stroke-width="2.5"/>
      ${side}
    `, 340);

    return {
      cond: `Fe–H₂O, 25 °C · 녹은 철 농도 10${p.lc === -6 ? '⁻⁶' : '⁻²'} M · pH ${p.pH.toFixed(1)} · E ${p.E.toFixed(2)} V`,
      svg,
      metrics: [
        { label: '안정한 화학종', value: ZONES[z].label.split(' (')[0], color: 'amber' },
        { label: '판정', value: kind, color: kind === '부식' ? 'rose' : kind === '면역' ? 'dark' : 'amber' },
        { label: 'Fe²⁺/Fe 전위', value: `${L.eFe2.toFixed(3)} V`, color: 'teal' },
        { label: '물 안정 범위', value: inWater ? '안' : '밖', color: 'sky' },
      ],
    };
  },
};
