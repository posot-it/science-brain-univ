// 분석화학 1A~4B 「장비 구조와 작동 원리」 (src/lab-kit/instrument.js 모양)
// 그림은 실제 장비의 배치를 단순화한 단면도이며, 일부는 현재 조건(p)에 따라 바뀝니다.

const T = (x, y, s, { size = 10, w = 600, c = '#1E293B', a = 'middle' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}">${s}</text>`;
const part = (id, inner) => `<g data-part="${id}">${inner}</g>`;
const arrow = (x1, y1, x2, y2, c = '#64748B') => {
  const ang = Math.atan2(y2 - y1, x2 - x1), L = 6;
  const p1 = [x2 - L * Math.cos(ang - 0.45), y2 - L * Math.sin(ang - 0.45)];
  const p2 = [x2 - L * Math.cos(ang + 0.45), y2 - L * Math.sin(ang + 0.45)];
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.6"/><polygon points="${x2},${y2} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${c}"/>`;
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 파장(nm) → 대략적인 색
function wlColor(l) {
  if (l < 400) return '#7C3AED';
  if (l < 450) return '#4F46E5';
  if (l < 495) return '#0EA5E9';
  if (l < 570) return '#16A34A';
  if (l < 590) return '#EAB308';
  if (l < 620) return '#F97316';
  return '#DC2626';
}

// 공통 그림: 뷰렛, 비커+교반기
function burette(x, V, Vmax, liquid, label) {
  const top = 30, len = 120, lvl = top + 6 + (clamp(V / Vmax, 0, 1)) * (len - 12);
  let ticks = '';
  for (let i = 0; i <= 10; i++) ticks += `<line x1="${x - 7}" y1="${top + 6 + i * 10.8}" x2="${x - (i % 5 ? 3 : 0)}" y2="${top + 6 + i * 10.8}" stroke="#94A3B8" stroke-width="0.8"/>`;
  return `<rect x="${x - 7}" y="${top}" width="14" height="${len}" rx="3" fill="#F8FAFC" stroke="#475569" stroke-width="1.4"/>
    <rect x="${x - 5.5}" y="${lvl}" width="11" height="${top + len - lvl - 1}" fill="${liquid}" opacity="0.55"/>${ticks}
    <rect x="${x - 10}" y="${top + len}" width="20" height="7" rx="2" fill="#334155"/>
    <path d="M${x - 2} ${top + len + 7} L${x - 1} ${top + len + 22} L${x + 1} ${top + len + 22} L${x + 2} ${top + len + 7}Z" fill="#94A3B8"/>
    ${T(x, top - 8, label, { size: 9.5 })}`;
}
function beaker(x, y, w, h, fill) {
  return `<path d="M${x} ${y} L${x} ${y + h} Q${x} ${y + h + 6} ${x + 6} ${y + h + 6} L${x + w - 6} ${y + h + 6} Q${x + w} ${y + h + 6} ${x + w} ${y + h} L${x + w} ${y}" fill="none" stroke="#475569" stroke-width="1.6"/>
    <rect x="${x + 1.5}" y="${y + h * 0.3}" width="${w - 3}" height="${h * 0.7 + 4}" fill="${fill}" opacity="0.5"/>`;
}
function stirrer(x, y, w) {
  return `<rect x="${x}" y="${y}" width="${w}" height="20" rx="4" fill="#334155"/><circle cx="${x + w - 14}" cy="${y + 10}" r="4" fill="#94A3B8"/>
    ${T(x + w / 2 - 6, y + 14, '자석 교반기', { size: 8.5, c: '#E2E8F0' })}`;
}

const INSTRUMENTS = {
  '1A': {
    name: '자동 전위차 적정 장치',
    h: 240,
    draw(p) {
      return `
      ${part('burette', burette(120, p.V, 35, '#38BDF8', '0.100 M NaOH'))}
      ${part('stirrer', `${beaker(80, 140, 110, 60, '#E0F2FE')}${stirrer(70, 214, 130)}<rect x="122" y="196" width="22" height="5" rx="2" fill="#F8FAFC" stroke="#64748B"/>`)}
      ${part('electrode', `<rect x="160" y="70" width="14" height="118" rx="6" fill="#F1F5F9" stroke="#475569" stroke-width="1.4"/>
        <circle cx="167" cy="186" r="9" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.4"/>
        <line x1="167" y1="80" x2="167" y2="178" stroke="#94A3B8" stroke-width="1.2"/>
        <rect x="171" y="160" width="5" height="4" fill="#F59E0B"/>
        <path d="M167 70 C167 40 230 40 262 70" fill="none" stroke="#0F172A" stroke-width="2"/>
        ${T(212, 150, '복합 유리전극', { size: 9.5, a: 'start' })}${T(212, 163, '(유리막 + 기준전극)', { size: 8.5, c: '#64748B', a: 'start' })}`)}
      ${part('meter', `<rect x="262" y="52" width="120" height="70" rx="8" fill="#0F172A"/>
        ${T(322, 72, 'pH / mV 미터', { size: 9.5, c: '#94A3B8' })}${T(322, 98, `V = ${p.V.toFixed(2)} mL`, { size: 12, w: 700, c: '#34D399' })}
        ${T(322, 114, '고임피던스 전위계', { size: 8, c: '#64748B' })}`)}
      ${part('data', `<rect x="420" y="40" width="190" height="150" rx="8" fill="#fff" stroke="#CBD5E1"/>
        ${T(515, 58, '적정 곡선 + 1차 미분', { size: 9.5 })}
        <path d="M435 170 C470 165 480 160 495 150 C505 140 505 110 515 100 C530 90 560 88 600 84" fill="none" stroke="#0F766E" stroke-width="2"/>
        <path d="M435 178 L500 176 Q506 120 512 176 L600 178" fill="none" stroke="#F59E0B" stroke-width="1.6"/>
        ${T(512, 135, '종말점', { size: 8.5, c: '#B45309', a: 'start' })}`)}
      ${arrow(382, 88, 418, 100)}
      `;
    },
    parts: [
      { id: 'burette', name: '뷰렛 · 도징 펌프', at: [100, 36], role: '농도를 정확히 아는 표준 적정액(NaOH)을 정확한 부피만큼 넣습니다.', how: '자동 적정기는 모터가 피스톤을 밀어 0.001 mL 단위로 넣고, 당량점 근처에서는 pH 변화를 보고 한 번에 넣는 양을 스스로 줄입니다.', eq: 'n(OH⁻) = C_NaOH × V_NaOH', tip: 'NaOH는 공기 중 CO₂를 흡수해 농도가 변하므로 프탈산수소칼륨(KHP)으로 미리 표준화해야 합니다.' },
      { id: 'stirrer', name: '적정 비커 · 자석 교반기', at: [62, 222], role: '넣은 적정액이 곧바로 고르게 섞이게 해서 측정하는 pH가 용액 전체의 값이 되게 합니다.', how: '비커 바닥의 자석 막대가 돌며 용액을 섞습니다. 산–염기 반응은 아주 빨라 섞이는 즉시 평형에 이릅니다.', tip: '너무 세게 돌리면 거품과 소용돌이로 전극 신호가 흔들리고, 공기 중 CO₂가 녹아 들어갑니다.' },
      { id: 'electrode', name: '복합 유리전극', at: [200, 146], role: '용액의 H⁺ 활동도를 전압으로 바꿔 줍니다. 지시약 없이 종말점을 찾을 수 있게 하는 핵심 부품입니다.', how: '끝의 얇은 유리막 표면이 H⁺와 이온 교환을 해서 막 안팎의 H⁺ 차이에 비례한 전위가 생깁니다. 안에 있는 Ag/AgCl 기준전극과 비교해 그 전위를 읽습니다.', eq: 'E = K − 0.05916 × pH  (25 °C, pH 1당 59.16 mV)', tip: '사용 전 pH 4·7·10 완충 용액으로 두 점 이상 보정하고, 강염기(pH > 12)에서는 Na⁺도 반응하는 알칼리 오차가 생깁니다.' },
      { id: 'meter', name: 'pH / mV 미터', at: [254, 46], role: '유리전극이 만드는 아주 작은 전압을 전류를 거의 흘리지 않고 읽습니다.', how: '유리막의 저항이 수백 MΩ이라 입력 저항이 10¹² Ω 이상인 전위계를 써야 전압이 떨어지지 않습니다. 온도 보정으로 Nernst 기울기를 맞춥니다.', eq: '기울기 = 2.303RT/F = 0.1984 × T (mV/pH)' },
      { id: 'data', name: '데이터 처리 (1차 미분)', at: [430, 34], role: '기록한 pH–부피 곡선에서 당량점을 수치로 찾습니다.', how: '곡선이 가장 가파른 곳, 즉 dpH/dV가 최대인 곳(2차 미분이 0인 곳)이 당량점입니다. 눈으로 지시약 색을 보는 것보다 정확합니다.', eq: '당량점: d²pH/dV² = 0', tip: '다양성자 산은 pKa 차이가 3 이상이어야 각 당량점이 따로 뚜렷하게 보입니다.' },
    ],
    steps: [
      '펌프가 NaOH를 조금 넣으면 OH⁻가 산의 H⁺와 바로 반응합니다.',
      '교반기가 섞어 용액 전체가 새 평형(새 pH)에 이릅니다.',
      '유리막이 H⁺ 활동도에 따라 전위를 만들고, 미터가 mV를 pH로 바꿉니다.',
      'pH–부피 점들이 모여 적정 곡선이 되고, 미분 최대점에서 당량점을 읽습니다.',
    ],
  },

  '1B': {
    name: '표준물 첨가법 (원자흡수분광기 측정)',
    h: 240,
    draw(p) {
      const flasks = [0, 1, 2, 3, 4].map((i) => {
        const x = 150 + i * 46, a = 0.15 + i * 0.13;
        return `<path d="M${x + 8} 98 L${x + 8} 124 L${x - 6} 158 Q${x - 8} 166 ${x} 166 L${x + 24} 166 Q${x + 32} 166 ${x + 30} 158 L${x + 16} 124 L${x + 16} 98" fill="#fff" stroke="#475569" stroke-width="1.3"/>
          <path d="M${x - 3} 150 L${x + 27} 150 L${x + 30} 158 Q${x + 32} 166 ${x + 24} 166 L${x} 166 Q${x - 8} 166 ${x - 6} 158Z" fill="#8B5CF6" opacity="${a.toFixed(2)}"/>
          <line x1="${x + 7}" y1="110" x2="${x + 17}" y2="110" stroke="#475569"/>
          ${T(x + 12, 180, `+${i} mL`, { size: 8.5, c: '#475569' })}`;
      }).join('');
      return `
      ${part('stock', `<rect x="30" y="100" width="60" height="70" rx="6" fill="#F5F3FF" stroke="#7C3AED" stroke-width="1.4"/><rect x="44" y="88" width="32" height="14" rx="3" fill="#7C3AED"/>
        ${T(60, 134, '표준 용액', { size: 9 })}${T(60, 148, 'C_s (ppm)', { size: 8.5, c: '#6D28D9' })}`)}
      ${part('pipette', `<rect x="108" y="34" width="10" height="60" rx="3" fill="#E2E8F0" stroke="#475569"/><rect x="104" y="24" width="18" height="12" rx="3" fill="#0F766E"/>
        <path d="M110 94 L113 112 L115 94Z" fill="#94A3B8"/>${T(113, 18, '정밀 피펫', { size: 9 })}`)}
      ${part('flasks', `${flasks}${T(252, 92, `같은 시료 V_x + 표준 0~4 mL → 표선까지`, { size: 9, c: '#475569' })}`)}
      ${part('matrix', `<rect x="150" y="196" width="214" height="26" rx="13" fill="#FEF3C7" stroke="#F59E0B"/>
        ${T(257, 213, `모든 플라스크 = 같은 매트릭스 (감도 ×${p.matrix.toFixed(2)})`, { size: 9, c: '#92400E' })}`)}
      ${part('aas', `<rect x="400" y="96" width="44" height="30" rx="6" fill="#FDE68A" stroke="#D97706"/>${T(422, 140, '속빈 음극등', { size: 8.5 })}
        <line x1="444" y1="111" x2="590" y2="111" stroke="#F59E0B" stroke-width="3"/>
        <path d="M494 126 Q500 98 506 126Z" fill="#F97316" opacity="0.8"/><path d="M497 126 Q500 108 503 126Z" fill="#FDE047"/>
        <rect x="486" y="126" width="28" height="8" fill="#475569"/>${T(500, 150, '불꽃 (원자화)', { size: 8.5 })}
        <rect x="532" y="98" width="20" height="26" fill="#334155"/>${T(542, 90, '단색화', { size: 8.5 })}`)}
      ${part('detector', `<rect x="572" y="94" width="48" height="34" rx="6" fill="#0F172A"/>${T(596, 115, 'PMT', { size: 9.5, c: '#34D399', w: 700 })}${T(596, 146, '흡광도 A', { size: 8.5 })}`)}
      ${arrow(370, 150, 486, 134)}${T(426, 170, '분무기로 빨아올림', { size: 8.5, c: '#64748B' })}
      `;
    },
    parts: [
      { id: 'stock', name: '표준 용액', at: [30, 92], role: '농도를 정확히 아는 분석 물질 용액으로, 시료에 “알고 있는 양”을 더해 주는 재료입니다.', how: '1차 표준 시약을 무게로 달아 녹이거나 인증 표준 용액을 묽혀 만듭니다. 시료보다 진하게 만들어 적은 부피만 더해야 부피 변화가 작습니다.', eq: '더한 양 = C_s × V_s' },
      { id: 'pipette', name: '정밀 피펫', at: [96, 30], role: '표준 용액을 정해진 부피(0, 1, 2, 3, 4 mL)만큼 정확히 옮깁니다.', how: '부피 오차가 그대로 기울기 오차가 되므로 홀 피펫이나 보정된 마이크로피펫을 씁니다.', tip: '피펫 끝을 용액으로 2~3번 헹구고(프리린스), 같은 각도로 배출해야 재현성이 좋습니다.' },
      { id: 'flasks', name: '부피 플라스크 5개', at: [132, 124], role: '모든 플라스크에 같은 양의 시료(V_x)를 넣고, 표준만 다르게 더한 뒤 같은 부피로 맞춥니다.', how: '시료 양과 최종 부피가 같으므로 매트릭스(시료 속 다른 성분)의 농도도 모두 같습니다. 달라지는 것은 더한 분석 물질의 양뿐입니다.', eq: 'C_플라스크 = (C_x·V_x + C_s·V_s) / V_전체' },
      { id: 'matrix', name: '매트릭스 효과', at: [150, 190], role: '시료 속 염, 단백질, 점도 등이 분석 물질의 신호를 줄이거나 늘리는 효과입니다.', how: '불꽃에서 원자화가 덜 되거나(화학적 방해), 분무 효율이 바뀌면(물리적 방해) 같은 농도라도 신호가 달라집니다. 표준물 첨가법은 같은 매트릭스 안에서 기울기를 재므로 이 효과가 상쇄됩니다.', tip: '매트릭스 효과가 신호를 곱하는 형태(기울기 변화)일 때만 보정됩니다. 바탕 신호를 더하는 방해(분광 겹침)는 따로 빼야 합니다.' },
      { id: 'aas', name: '원자화 장치 (속빈 음극등 · 불꽃)', at: [392, 90], role: '용액 속 금속 이온을 자유 원자로 만들고, 그 원소만 흡수하는 빛을 쪼여 줍니다.', how: '분무기가 용액을 안개로 만들어 2300 °C 불꽃에 넣으면 용매가 증발하고 염이 분해되어 바닥 상태 원자가 생깁니다. 속빈 음극등은 측정 원소와 같은 금속으로 만들어 그 원소의 아주 좁은 선 스펙트럼을 냅니다.', eq: 'A = k′ · C_플라스크  (k′는 매트릭스에 따라 달라짐)' },
      { id: 'detector', name: '단색화장치 · 검출기', at: [620, 88], role: '측정 파장만 골라 세기를 재고 흡광도로 바꿉니다.', how: '불꽃의 빛과 다른 선을 걸러 낸 뒤 광전자증배관이 빛을 전류로 바꿉니다. 등의 세기 P₀와 시료를 지난 세기 P로 A = log(P₀/P)를 계산합니다.' },
    ],
    steps: [
      '같은 시료에 표준을 0, 1, 2, 3, 4 mL 더해 같은 부피로 맞춥니다.',
      '각 플라스크를 불꽃에 분무해 원자로 만들고, 속빈 음극등 빛의 흡수를 잽니다.',
      '신호를 더한 부피에 대해 그리면 직선이 되고, 기울기에 매트릭스 효과가 들어 있습니다.',
      '직선을 왼쪽으로 늘려 신호 0이 되는 x절편의 크기에서 시료 농도를 구합니다.',
    ],
  },

  '1C': {
    name: 'EDTA 킬레이트 적정 장치',
    h: 240,
    draw(p) {
      const Veq = 25;
      const after = p.V >= Veq;
      const col = after ? '#3B82F6' : '#9F1239';
      return `
      ${part('burette', burette(120, p.V, 40, '#A7F3D0', '0.0200 M EDTA'))}
      ${part('beaker', `${beaker(76, 140, 118, 60, col)}${stirrer(66, 214, 138)}
        ${T(135, 182, after ? '파란색 (자유 EBT)' : '포도주색 (M–EBT)', { size: 8.5, c: '#fff', w: 700 })}`)}
      ${part('buffer', `<rect x="222" y="132" width="62" height="54" rx="6" fill="#ECFEFF" stroke="#0891B2" stroke-width="1.4"/>
        ${T(253, 152, '완충 용액', { size: 9 })}${T(253, 167, `pH ${p.pH.toFixed(1)}`, { size: 10, w: 700, c: '#0E7490' })}${T(253, 180, 'NH₃/NH₄Cl', { size: 8, c: '#64748B' })}
        ${arrow(222, 160, 196, 168, '#0891B2')}`)}
      ${part('indicator', `<g transform="translate(320 46)"><rect width="128" height="80" rx="8" fill="#fff" stroke="#CBD5E1"/>
        ${T(64, 16, '금속 지시약 EBT', { size: 9.5 })}
        <circle cx="28" cy="44" r="13" fill="#9F1239"/>${T(28, 70, 'M–In⁻', { size: 8.5 })}
        ${arrow(46, 44, 80, 44)}${T(63, 36, '+Y⁴⁻', { size: 8, c: '#047857' })}
        <circle cx="100" cy="44" r="13" fill="#3B82F6"/>${T(100, 70, 'HIn²⁻', { size: 8.5 })}</g>`)}
      ${part('chelate', `<g transform="translate(470 46)"><rect width="150" height="140" rx="8" fill="#fff" stroke="#CBD5E1"/>
        ${T(75, 16, 'EDTA가 금속을 감쌈 (1:1)', { size: 9.5 })}
        <circle cx="75" cy="80" r="12" fill="#0F766E"/>${T(75, 84, 'M', { size: 10, c: '#fff', w: 800 })}
        ${[[0, -34], [30, -17], [30, 17], [0, 34], [-30, 17], [-30, -17]].map(([dx, dy], i) => `<line x1="75" y1="80" x2="${75 + dx}" y2="${80 + dy}" stroke="#94A3B8" stroke-width="1.5"/><circle cx="${75 + dx}" cy="${80 + dy}" r="7" fill="${i < 4 ? '#FEE2E2' : '#DBEAFE'}" stroke="${i < 4 ? '#DC2626' : '#2563EB'}"/>${T(75 + dx, 80 + dy + 3, i < 4 ? 'O' : 'N', { size: 8, w: 800 })}`).join('')}
        ${T(75, 132, 'O 4개 + N 2개 = 6자리', { size: 8.5, c: '#475569' })}</g>`)}
      ${part('ise', `<rect x="168" y="62" width="12" height="122" rx="5" fill="#FDF4FF" stroke="#A21CAF" stroke-width="1.3"/><rect x="168" y="176" width="12" height="8" fill="#A21CAF"/>
        ${T(214, 58, 'Ca²⁺ 이온선택전극', { size: 9, a: 'start' })}${T(214, 71, '(선택: pM 직접 측정)', { size: 8, c: '#64748B', a: 'start' })}`)}
      `;
    },
    parts: [
      { id: 'burette', name: 'EDTA 표준 용액 뷰렛', at: [100, 36], role: 'Na₂H₂Y·2H₂O로 만든 EDTA 용액을 정확한 부피만큼 넣습니다.', how: 'EDTA는 금속 이온의 전하와 상관없이 항상 1 : 1로 결합하므로 넣은 몰수가 곧 금속 몰수입니다.', eq: 'n(M) = C_EDTA × V_eq', tip: 'EDTA 용액은 유리에서 녹아 나온 금속과 반응하므로 폴리에틸렌 병에 보관하고, 탄산칼슘 표준으로 표준화합니다.' },
      { id: 'beaker', name: '반응 비커 (색 변화)', at: [62, 222], role: '금속 이온, 완충 용액, 지시약이 함께 들어 있는 곳으로, 종말점에서 색이 바뀝니다.', how: '처음에는 소량의 금속이 지시약과 결합한 포도주색입니다. EDTA가 자유 금속을 다 잡은 뒤 지시약에 붙은 금속까지 빼앗으면 자유 지시약의 파란색이 나타납니다.', tip: '종말점 근처에서는 금속–지시약 착물이 천천히 풀리므로 한 방울씩 넣고 잠시 기다립니다.' },
      { id: 'buffer', name: '완충 용액 (pH 고정)', at: [222, 126], role: 'pH를 일정하게 유지해 EDTA가 금속을 잡는 힘(조건부 형성 상수)을 정해 줍니다.', how: 'EDTA는 H⁺를 6개까지 가질 수 있어 산성일수록 Y⁴⁻ 비율 α_Y⁴⁻가 줄어듭니다. 반응 중 H⁺가 나오므로(H₂Y²⁻ + M²⁺ → MY²⁻ + 2H⁺) 완충 용액이 없으면 pH가 떨어집니다.', eq: "K′_f = α_Y⁴⁻ × K_f  (적정 가능: K′_f ≥ 10⁶~10⁸)", tip: '너무 염기성이면 금속 수산화물이 침전하므로, NH₃ 같은 보조 착화제를 함께 써서 금속을 녹아 있게 합니다.' },
      { id: 'indicator', name: '금속 지시약 (EBT)', at: [328, 42], role: '자유 금속 이온이 거의 없어지는 순간을 색으로 알려 줍니다.', how: '지시약은 금속과 EDTA보다 약하게 결합하는 염료입니다. 금속과 붙었을 때와 떨어졌을 때 색이 다릅니다. 지시약 자체도 산–염기 색이 있어서 쓸 수 있는 pH 범위가 정해져 있습니다.', eq: 'M–In (포도주색) + Y⁴⁻ → MY + In (파란색)', tip: 'Cu²⁺, Ni²⁺처럼 지시약에 너무 단단히 붙는 금속은 지시약을 “막아” 색이 안 바뀝니다(봉쇄). 이때는 역적정을 합니다.' },
      { id: 'chelate', name: 'EDTA 킬레이트 착물', at: [478, 42], role: '여섯 자리 리간드 EDTA가 금속 하나를 감싸는 안정한 1 : 1 착물입니다.', how: '카복실산 산소 4개와 아민 질소 2개가 팔면체로 금속을 둘러쌉니다. 고리 5개가 생겨 킬레이트 효과로 매우 안정합니다(Ca²⁺ log K_f = 10.7).', eq: 'M²⁺ + Y⁴⁻ ⇌ MY²⁻,  K_f = [MY²⁻] / ([M²⁺][Y⁴⁻])' },
      { id: 'ise', name: '이온선택전극 (선택)', at: [198, 55], role: '지시약 대신 자유 금속 이온 농도(pM)를 직접 전위로 읽어 적정 곡선을 그립니다.', how: '특정 이온만 통과하거나 결합하는 막이 그 이온의 활동도에 따라 전위를 만듭니다. 2가 이온은 pM 1당 29.6 mV 변합니다.', eq: 'E = K + (0.05916 / 2) log a(Ca²⁺)' },
    ],
    steps: [
      '완충 용액으로 pH를 맞추고 지시약을 넣으면 일부 금속이 지시약과 붙어 포도주색이 됩니다.',
      'EDTA를 넣으면 먼저 자유 금속 이온과 1 : 1로 결합합니다 (pM이 천천히 증가).',
      '자유 금속이 다 없어지는 당량점에서 pM이 급히 뜁니다.',
      'EDTA가 지시약의 금속까지 빼앗으면 파란색이 되고, 그때 부피로 금속 양을 계산합니다.',
    ],
  },

  '2A': {
    name: '단일 빔 UV-Vis 분광광도계',
    h: 230,
    draw(p) {
      const col = wlColor(p.lam);
      const gap = clamp(p.slit * 2.2, 4, 22);
      const trans = Math.pow(10, -clamp(p.c * 1.2, 0, 3));
      const fan = ['#7C3AED', '#2563EB', '#16A34A', '#EAB308', '#DC2626'];
      return `
      ${part('lamp', `<circle cx="62" cy="110" r="22" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6"/><circle cx="62" cy="110" r="8" fill="#F59E0B"/>
        ${T(62, 152, 'D₂ / W 램프', { size: 9 })}${T(62, 165, '연속 광원', { size: 8.5, c: '#64748B' })}
        <line x1="84" y1="110" x2="128" y2="110" stroke="#FBBF24" stroke-width="5" opacity="0.8"/>`)}
      ${part('entrance', `<rect x="128" y="80" width="6" height="25" fill="#0F172A"/><rect x="128" y="115" width="6" height="25" fill="#0F172A"/>${T(131, 72, '입구 슬릿', { size: 8.5 })}
        <line x1="134" y1="110" x2="200" y2="110" stroke="#FBBF24" stroke-width="3" opacity="0.8"/>`)}
      ${part('grating', `<rect x="200" y="82" width="12" height="56" rx="2" fill="#334155" transform="rotate(-15 206 110)"/>
        ${[0, 1, 2, 3, 4].map((i) => `<line x1="210" y1="110" x2="282" y2="${86 + i * 12}" stroke="${fan[i]}" stroke-width="${fan[i] === col ? 3.5 : 1.6}" opacity="${fan[i] === col ? 1 : 0.55}"/>`).join('')}
        ${T(206, 160, '회절격자', { size: 9 })}${T(206, 173, '(단색화장치)', { size: 8.5, c: '#64748B' })}`)}
      ${part('slit', `<rect x="282" y="${70}" width="7" height="${40 - gap / 2}" fill="#0F172A"/><rect x="282" y="${110 + gap / 2}" width="7" height="${40 - gap / 2}" fill="#0F172A"/>
        ${T(285, 62, `출구 슬릿 (${p.slit} nm)`, { size: 8.5 })}
        <line x1="289" y1="110" x2="378" y2="110" stroke="${col}" stroke-width="${(1.5 + gap * 0.25).toFixed(1)}"/>`)}
      ${part('cuvette', `<rect x="378" y="78" width="44" height="64" rx="3" fill="#F8FAFC" stroke="#0F766E" stroke-width="1.6"/>
        <rect x="380" y="90" width="40" height="50" fill="${col}" opacity="${clamp(0.08 + p.c * 0.35, 0.08, 0.7).toFixed(2)}"/>
        ${T(400, 160, '큐벳 (b = 1 cm)', { size: 9 })}${T(400, 173, '석영 · UV 투과', { size: 8.5, c: '#64748B' })}
        <line x1="422" y1="110" x2="500" y2="110" stroke="${col}" stroke-width="${(1 + 5 * trans).toFixed(1)}"/>`)}
      ${part('detector', `<rect x="500" y="84" width="52" height="52" rx="6" fill="#1E293B"/>
        <path d="M508 96 L520 104 L508 112 L520 120 L508 128" fill="none" stroke="#94A3B8" stroke-width="1.4"/>${T(536, 114, 'PMT', { size: 9, c: '#E2E8F0', w: 700 })}
        ${T(526, 154, '광검출기', { size: 9 })}`)}
      ${part('readout', `<rect x="566" y="88" width="62" height="44" rx="6" fill="#0F172A"/>${T(597, 106, `${p.lam} nm`, { size: 8.5, c: '#94A3B8' })}${T(597, 123, `%T ${(trans * 100).toFixed(0)}`, { size: 10, c: '#34D399', w: 700 })}`)}
      ${part('stray', `<path d="M240 60 Q330 30 470 82" fill="none" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="4 3"/>${T(360, 36, `떠돌이 빛 ${p.stray}%`, { size: 8.5, c: '#64748B' })}`)}
      ${T(320, 210, `빛 → 파장 고르기 → 시료 흡수 → 세기 측정 (선 굵기 = 빛의 세기)`, { size: 9, c: '#475569' })}
      `;
    },
    parts: [
      { id: 'lamp', name: '광원 (중수소 · 텅스텐 램프)', at: [40, 88], role: '측정에 쓸 모든 파장의 빛(연속 스펙트럼)을 냅니다.', how: '중수소 램프는 D₂ 분자의 방전으로 190~380 nm 자외선을, 텅스텐–할로젠 램프는 뜨거운 필라멘트의 흑체 복사로 350~2500 nm 가시·근적외선을 냅니다. 보통 350 nm 근처에서 자동으로 바꿉니다.', eq: 'E = hν = hc / λ', tip: '램프 세기가 시간에 따라 변하므로 측정 직전에 바탕 용액(블랭크)으로 P₀를 다시 잽니다.' },
      { id: 'entrance', name: '입구 슬릿', at: [131, 92], role: '빛을 가는 띠로 만들어 단색화장치에 넣습니다.', how: '슬릿이 광원의 상을 좁게 만들어야 회절격자에서 파장별로 잘 갈라진 상이 출구에 맺힙니다.' },
      { id: 'grating', name: '회절격자 (단색화장치)', at: [224, 74], role: '섞여 있는 빛을 파장별로 다른 각도로 펼쳐, 원하는 파장 하나만 출구로 보냅니다.', how: '1 mm에 수백~수천 개의 홈이 새겨진 거울입니다. 홈마다 반사된 빛이 간섭해 파장마다 보강되는 각도가 달라집니다. 격자를 돌리면 출구 슬릿에 닿는 파장이 바뀝니다.', eq: 'nλ = d (sin i + sin r)', tip: '같은 각도에 2차 회절(λ/2)도 오므로 차단 필터로 걸러야 합니다.' },
      { id: 'slit', name: '출구 슬릿 (띠너비)', at: [298, 92], role: '격자가 펼친 빛 중 얼마나 넓은 파장 범위를 통과시킬지 정합니다.', how: '슬릿이 넓으면 빛이 많아 잡음이 줄지만 여러 파장이 섞입니다. 흡수 봉우리가 띠너비보다 좁으면 흡광도가 낮게 나와 Beer 법칙에서 아래로 휘어집니다(음의 편차).', eq: '유효 띠너비 Δλ = 선분산의 역수 × 슬릿 폭', tip: '띠너비를 봉우리 반치폭의 1/10 이하로 두면 편차가 거의 없습니다.' },
      { id: 'cuvette', name: '큐벳 (시료 칸)', at: [400, 70], role: '시료 용액을 일정한 길이(b = 1 cm)만큼 빛이 지나가게 담습니다.', how: '분자가 그 파장의 광자를 흡수하면 전자가 들뜨고, 빛의 세기는 지나간 거리와 농도에 따라 지수적으로 줄어듭니다.', eq: 'A = −log(P/P₀) = ε b c', tip: '유리·플라스틱은 300 nm 아래를 흡수하므로 UV에서는 석영 큐벳을 씁니다. 지문과 기포도 빛을 흩어 흡광도를 높입니다.' },
      { id: 'detector', name: '광검출기 (광전자증배관)', at: [500, 78], role: '시료를 지난 빛의 세기 P를 전기 신호로 바꿉니다.', how: '광음극에 부딪친 광자가 전자를 튀어나오게 하고, 다이노드 여러 단을 거치며 전자가 10⁶배 이상 불어납니다. 다이오드 배열 검출기는 모든 파장을 한 번에 잽니다.', eq: '%T = P / P₀ × 100' },
      { id: 'readout', name: '표시 장치', at: [628, 84], role: '바탕 세기 P₀와 시료 세기 P에서 투과율과 흡광도를 계산해 보여 줍니다.', how: '흡광도는 투과율의 로그라 A = 2 − log(%T)입니다. A가 0.2~0.8일 때 상대 오차가 가장 작습니다.' },
      { id: 'stray', name: '떠돌이 빛 (Stray light)', at: [430, 44], role: '측정 파장이 아닌 빛이 검출기에 새어 들어오는 것으로, 장비의 한계입니다.', how: '격자 표면의 흠집이나 내부 반사로 생깁니다. 시료가 진해 P가 작아지면 떠돌이 빛이 상대적으로 커져 흡광도가 더 이상 오르지 않습니다(높은 A에서 휘어짐).', eq: 'A_측정 = −log[(P + P_s) / (P₀ + P_s)]' },
    ],
    steps: [
      '램프가 모든 파장의 빛을 냅니다.',
      '회절격자가 빛을 펼치고 출구 슬릿이 원하는 파장 띠만 통과시킵니다.',
      '시료 분자가 그 파장의 빛을 흡수해 세기가 P₀에서 P로 줄어듭니다.',
      '검출기가 P를 재고, 바탕 P₀와 비교해 A = log(P₀/P)를 계산합니다.',
    ],
  },

  '2B': {
    name: '푸리에 변환 적외선 분광기 (FT-IR)',
    h: 250,
    draw(p) {
      const mx = 400 + p.delta * 0.9;
      return `
      ${part('source', `<rect x="40" y="112" width="40" height="26" rx="6" fill="#FECACA" stroke="#DC2626" stroke-width="1.5"/><rect x="48" y="121" width="24" height="8" rx="3" fill="#DC2626"/>
        ${T(60, 155, '글로바 광원', { size: 9 })}${T(60, 168, 'SiC 1200 °C', { size: 8.5, c: '#64748B' })}
        <line x1="80" y1="125" x2="230" y2="125" stroke="#F87171" stroke-width="4" opacity="0.8"/>`)}
      ${part('splitter', `<rect x="225" y="95" width="10" height="60" fill="#BFDBFE" stroke="#2563EB" stroke-width="1.4" transform="rotate(45 230 125)"/>
        ${T(230, 180, '빔 분할기 (KBr)', { size: 9 })}`)}
      ${part('fixed', `<line x1="230" y1="125" x2="230" y2="50" stroke="#F87171" stroke-width="3" opacity="0.7"/><rect x="205" y="40" width="50" height="8" rx="2" fill="#475569"/>
        ${T(268, 47, '고정 거울', { size: 9, a: 'start' })}`)}
      ${part('moving', `<line x1="235" y1="125" x2="${mx}" y2="125" stroke="#F87171" stroke-width="3" opacity="0.7"/><rect x="${mx}" y="100" width="8" height="50" rx="2" fill="#475569"/>
        ${arrow(mx + 14, 90, mx + 38, 90, '#0F766E')}${arrow(mx + 14, 90, mx - 10, 90, '#0F766E')}${T(mx + 4, 80, `움직이는 거울 (δ = ${p.delta} μm)`, { size: 9 })}`)}
      ${part('laser', `<rect x="330" y="200" width="56" height="18" rx="4" fill="#FCE7F3" stroke="#DB2777"/>${T(358, 213, 'He-Ne 레이저', { size: 8.5 })}
        <line x1="330" y1="209" x2="290" y2="209" stroke="#DB2777" stroke-width="1.2" stroke-dasharray="3 2"/>${T(358, 234, '거울 위치 자', { size: 8, c: '#64748B' })}`)}
      ${part('sample', `<line x1="230" y1="130" x2="230" y2="200" stroke="#F87171" stroke-width="3" opacity="0.7"/>
        <rect x="140" y="196" width="40" height="24" rx="3" fill="#FEF9C3" stroke="#CA8A04"/>${T(160, 236, '시료 (ATR/KBr)', { size: 8.5 })}
        <line x1="230" y1="208" x2="180" y2="208" stroke="#F87171" stroke-width="2.5" opacity="0.7"/><line x1="140" y1="208" x2="110" y2="208" stroke="#F87171" stroke-width="2" opacity="0.6"/>`)}
      ${part('detector', `<rect x="70" y="194" width="40" height="28" rx="5" fill="#1E293B"/>${T(90, 212, 'DTGS', { size: 8.5, c: '#E2E8F0', w: 700 })}${T(60, 240, '검출기', { size: 9 })}`)}
      ${part('fft', `<rect x="470" y="150" width="150" height="80" rx="8" fill="#fff" stroke="#CBD5E1"/>${T(545, 166, '인터페로그램 → FFT', { size: 9 })}
        <path d="M480 195 ${Array.from({ length: 34 }, (_, i) => { const x = 480 + i * 2; const d = (i - 17) / 3; return `L${x} ${(195 - 22 * Math.exp(-d * d / 2) * Math.cos(i * 1.7)).toFixed(1)}`; }).join(' ')} L548 195" fill="none" stroke="#4F46E5" stroke-width="1.3"/>
        ${arrow(552, 192, 566, 192)}
        <path d="M570 180 L580 180 L583 212 L586 180 L598 180 L601 200 L604 180 L614 180" fill="none" stroke="#0F766E" stroke-width="1.3"/>${T(545, 224, 'I(δ)  ⟶  %T(ν̃)', { size: 8.5, c: '#475569' })}`)}
      `;
    },
    parts: [
      { id: 'source', name: '적외선 광원 (글로바)', at: [36, 104], role: '4000~400 cm⁻¹ 중적외선 전체를 한꺼번에 냅니다.', how: '탄화규소 막대에 전류를 흘려 약 1200 °C로 달구면 흑체 복사로 적외선이 나옵니다. 분광기처럼 파장을 하나씩 고르지 않고 모든 파장을 동시에 씁니다(다중 장점).' },
      { id: 'splitter', name: '빔 분할기 (KBr)', at: [264, 152], role: '빛을 절반은 통과, 절반은 반사시켜 두 길로 나눈 뒤 다시 합칩니다.', how: 'KBr 판에 Ge 박막을 입혀 적외선의 약 50 %를 반사합니다. 두 거울에서 돌아온 빛이 다시 만나 간섭합니다.', tip: 'KBr은 물에 녹으므로 장비 안을 건조하게 유지(건조제·질소 퍼지)해야 합니다.' },
      { id: 'fixed', name: '고정 거울', at: [196, 36], role: '한쪽 빛의 길이를 일정하게 유지하는 기준 거울입니다.', how: '움직이는 거울 쪽과의 길이 차이(광로차)만이 간섭 결과를 정합니다.' },
      { id: 'moving', name: '움직이는 거울 (광로차 δ)', at: [420, 108], role: '거울을 앞뒤로 움직여 두 빛의 길이 차이 δ를 바꿉니다. 이 장치 전체를 마이컬슨 간섭계라 합니다.', how: '거울이 x만큼 움직이면 광로차는 2x입니다. δ가 파장의 정수배면 그 파장이 보강, 반정수배면 상쇄됩니다. δ = 0에서는 모든 파장이 보강되어 큰 봉우리(센터버스트)가 생깁니다.', eq: 'I(δ) = ∫ B(ν̃) [1 + cos(2πν̃δ)] dν̃,   분해능 Δν̃ ≈ 1 / δ_max', tip: '거울이 더 멀리 움직일수록(δ_max 증가) 분해능이 좋아지지만 측정 시간이 길어집니다.' },
      { id: 'laser', name: 'He-Ne 레이저 (거울 위치 자)', at: [330, 194], role: '움직이는 거울의 위치를 아주 정확하게 재는 “자” 역할입니다.', how: '632.8 nm 레이저도 같은 간섭계를 지나며 사인파 무늬를 만듭니다. 그 무늬의 0점마다 신호를 찍어 거울 위치를 0.3 μm 간격으로 정확히 알 수 있습니다(파수 정확도의 근원, 콘 장점).' },
      { id: 'sample', name: '시료 (ATR · KBr 펠릿)', at: [140, 190], role: '분자가 진동 에너지에 맞는 적외선을 흡수하는 곳입니다.', how: '결합이 진동할 때 쌍극자 모멘트가 변해야 IR을 흡수합니다. ATR은 다이아몬드 결정 표면에 시료를 눌러 스며 나온 빛(소멸파)이 흡수되게 해 전처리가 거의 필요 없습니다.', eq: 'ν̃ = (1/2πc) √(k/μ)', tip: 'KBr 펠릿은 습기를 흡수해 3400 cm⁻¹에 넓은 O–H 봉우리가 생길 수 있습니다.' },
      { id: 'detector', name: '검출기 (DTGS · MCT)', at: [62, 188], role: '시간에 따라 변하는 적외선 세기(인터페로그램)를 기록합니다.', how: 'DTGS는 적외선을 받으면 온도가 변하고 그에 따라 전하가 생기는 초전성 결정입니다. MCT는 액체 질소로 식힌 반도체로 더 빠르고 감도가 높습니다.' },
      { id: 'fft', name: '컴퓨터 (푸리에 변환)', at: [478, 144], role: '광로차에 따른 세기 그래프(인터페로그램)를 파수에 따른 스펙트럼으로 바꿉니다.', how: '인터페로그램은 모든 파수의 코사인 파동이 더해진 것입니다. 푸리에 변환은 이것을 파수별 세기로 풀어냅니다. 바탕(시료 없음)과 나누면 %T 스펙트럼이 됩니다.', eq: 'B(ν̃) = ∫ I(δ) cos(2πν̃δ) dδ,   %T = B_시료 / B_바탕 × 100' },
    ],
    steps: [
      '광원의 모든 적외선이 빔 분할기에서 두 길로 나뉩니다.',
      '움직이는 거울이 광로차 δ를 바꾸며 두 빛이 다시 만나 간섭합니다.',
      '합쳐진 빛이 시료를 지나며 특정 파수가 흡수되고, 검출기가 δ에 따른 세기를 기록합니다.',
      '컴퓨터가 푸리에 변환으로 인터페로그램을 스펙트럼으로 바꾸고 바탕으로 나눕니다.',
    ],
  },

  '3A': {
    name: '고성능 액체 크로마토그래피 (HPLC)',
    h: 240,
    draw(p) {
      const P = (22 * p.u * p.L) / (p.dp * p.dp);
      const colW = 70 + (p.L / 250) * 140;
      return `
      ${part('solvent', `<rect x="24" y="40" width="40" height="56" rx="5" fill="#EFF6FF" stroke="#2563EB"/><rect x="26" y="${96 - 52 * (1 - p.phi)}" width="36" height="${52 * (1 - p.phi)}" fill="#93C5FD" opacity="0.7"/>${T(44, 110, 'A: 물', { size: 8.5 })}
        <rect x="74" y="40" width="40" height="56" rx="5" fill="#F5F3FF" stroke="#7C3AED"/><rect x="76" y="${96 - 52 * p.phi}" width="36" height="${52 * p.phi}" fill="#C4B5FD" opacity="0.8"/>${T(94, 110, 'B: ACN', { size: 8.5 })}
        ${T(69, 30, `이동상 (ACN ${(p.phi * 100).toFixed(0)}%)`, { size: 9 })}
        <path d="M44 96 L44 130 L120 130 M94 96 L94 130" fill="none" stroke="#64748B" stroke-width="1.5"/>`)}
      ${part('pump', `<rect x="120" y="116" width="58" height="34" rx="6" fill="#334155"/>${T(149, 137, '펌프', { size: 9.5, c: '#E2E8F0', w: 700 })}
        ${T(149, 166, `${P.toFixed(0)} bar`, { size: 9, c: P > 400 ? '#DC2626' : '#0F766E', w: 700 })}${T(149, 178, '탈기·혼합', { size: 8, c: '#64748B' })}
        <line x1="178" y1="133" x2="206" y2="133" stroke="#64748B" stroke-width="1.5"/>`)}
      ${part('injector', `<circle cx="226" cy="133" r="20" fill="#F1F5F9" stroke="#475569" stroke-width="1.4"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${226 + 13 * Math.cos(i * Math.PI / 3)}" cy="${133 + 13 * Math.sin(i * Math.PI / 3)}" r="2.4" fill="#475569"/>`).join('')}
        <path d="M216 113 C200 90 252 90 236 113" fill="none" stroke="#F59E0B" stroke-width="2"/>${T(226, 86, '시료 루프', { size: 8.5, c: '#B45309' })}
        ${T(226, 170, '6방 주입 밸브', { size: 9 })}<line x1="246" y1="133" x2="262" y2="133" stroke="#64748B" stroke-width="1.5"/>`)}
      ${part('column', `<rect x="262" y="120" width="${colW}" height="26" rx="5" fill="#F0FDFA" stroke="#0F766E" stroke-width="1.6"/>
        ${Array.from({ length: Math.floor(colW / 7) }, (_, i) => `<circle cx="${266 + i * 7}" cy="${127 + (i % 3) * 6}" r="2.2" fill="#99F6E4"/>`).join('')}
        <rect x="${262 + colW * 0.3}" y="122" width="7" height="22" fill="#F59E0B" opacity="0.7"/><rect x="${262 + colW * 0.55}" y="122" width="9" height="22" fill="#6366F1" opacity="0.6"/>
        ${T(262 + colW / 2, 112, `C18 컬럼 ${p.L} mm · 입자 ${p.dp} μm`, { size: 9 })}
        <rect x="256" y="108" width="${colW + 12}" height="48" rx="8" fill="none" stroke="#CBD5E1" stroke-dasharray="4 3"/>${T(262 + colW / 2, 170, '컬럼 오븐', { size: 8, c: '#64748B' })}`)}
      ${part('detector', `<line x1="${262 + colW}" y1="133" x2="${492}" y2="133" stroke="#64748B" stroke-width="1.5"/>
        <rect x="492" y="112" width="50" height="42" rx="6" fill="#1E293B"/>${T(517, 131, 'UV', { size: 9.5, c: '#E2E8F0', w: 700 })}${T(517, 145, '254 nm', { size: 8, c: '#94A3B8' })}
        ${T(517, 170, '흐름 셀 검출기', { size: 9 })}<line x1="542" y1="148" x2="560" y2="200" stroke="#94A3B8" stroke-width="1.3"/>${T(574, 212, '폐액', { size: 8.5, c: '#64748B' })}`)}
      ${part('data', `<rect x="500" y="30" width="122" height="64" rx="6" fill="#fff" stroke="#CBD5E1"/>
        <path d="M508 84 L530 84 Q536 46 542 84 L560 84 Q567 56 574 84 L614 84" fill="none" stroke="#4F46E5" stroke-width="1.6"/>${T(561, 44, '크로마토그램', { size: 8.5 })}
        ${arrow(517, 112, 530, 96)}`)}
      `;
    },
    parts: [
      { id: 'solvent', name: '이동상 저장 병 (물 · 아세토나이트릴)', at: [18, 36], role: '시료를 컬럼으로 밀어 보내는 액체(이동상)이며, 두 용매의 비율로 머무름을 조절합니다.', how: '역상 HPLC에서는 유기 용매(ACN) 비율 φ가 높을수록 이동상이 덜 극성이 되어 소수성 분자가 고정상에서 빨리 떨어져 나옵니다.', eq: 'log k = log k_w − S·φ', tip: '용매는 HPLC 등급을 쓰고 0.45 μm 필터로 거르며, 녹아 있는 기체를 빼야(탈기) 펌프와 검출기에 기포가 안 생깁니다.' },
      { id: 'pump', name: '고압 펌프', at: [120, 108], role: '작은 입자로 꽉 찬 컬럼에 일정한 유량으로 이동상을 밀어 넣습니다.', how: '두 개의 피스톤이 번갈아 움직여 맥동 없이 흐르게 합니다. 기울기 용리(gradient)에서는 두 용매의 비율을 시간에 따라 바꿉니다.', eq: 'ΔP ≈ η · u · L / d_p²  (입자가 작을수록 압력이 제곱으로 커짐)', tip: '보통 HPLC는 400 bar, UHPLC는 1000 bar 이상까지 견딥니다. 압력이 갑자기 오르면 컬럼 입구 막힘을 의심합니다.' },
      { id: 'injector', name: '6방 주입 밸브 · 시료 루프', at: [226, 186], role: '정해진 부피(예: 20 μL)의 시료를 압력을 떨어뜨리지 않고 흐름 속에 넣습니다.', how: '“채움” 위치에서는 시료를 루프에 채우고, 밸브를 돌려 “주입” 위치가 되면 이동상이 루프를 지나며 시료를 컬럼으로 밀어 넣습니다.', tip: '시료 용매가 이동상보다 강하면 봉우리가 갈라지거나 넓어지므로, 가능하면 이동상에 녹입니다.' },
      { id: 'column', name: 'C18 역상 컬럼 (고정상)', at: [262, 104], role: '성분마다 고정상과 이동상 사이 분배 정도가 달라 서로 다른 속도로 이동하게 하는 분리의 핵심입니다.', how: '실리카 입자 표면에 C18 사슬이 붙어 있습니다. 소수성이 큰 분자일수록 C18에 오래 머물러 늦게 나옵니다. 입자가 작고 고를수록 띠 넓어짐이 적어 이론단수가 커집니다.', eq: 'H = A + B/u + C·u  (Van Deemter),   N = L / H', tip: '컬럼 온도를 일정하게 유지해야(컬럼 오븐) 머무름 시간이 재현됩니다.' },
      { id: 'detector', name: 'UV 흐름 셀 검출기', at: [486, 162], role: '컬럼에서 나오는 용액을 연속으로 지나게 하며 흡광도를 잽니다.', how: '작은 흐름 셀(약 10 μL)에 빛을 통과시켜 Beer 법칙으로 농도에 비례하는 신호를 얻습니다. 다이오드 배열 검출기(DAD)는 봉우리마다 스펙트럼도 얻어 순도를 확인합니다.', eq: 'A = ε b c', tip: 'ACN은 190 nm까지 투명하지만 메탄올은 205 nm 아래에서 흡수하므로 낮은 파장에서는 용매를 가려 씁니다.' },
      { id: 'data', name: '데이터 처리 (크로마토그램)', at: [494, 26], role: '시간에 따른 신호를 그려 봉우리 위치(정성)와 넓이(정량)를 얻습니다.', how: '봉우리 넓이는 성분 양에 비례하므로 검량선으로 농도를 구합니다. 머무름 시간과 봉우리 폭으로 분리도와 이론단수를 계산합니다.', eq: 'Rs = 2(t₂ − t₁) / (w₁ + w₂),   N = 16 (t_R / w)²' },
    ],
    steps: [
      '펌프가 물과 ACN을 정한 비율로 섞어 일정한 유량으로 보냅니다.',
      '주입 밸브가 시료를 흐름에 넣으면 컬럼 입구에 좁은 띠가 생깁니다.',
      '성분마다 C18 고정상에 머무는 정도가 달라 컬럼을 지나며 띠가 서로 떨어집니다.',
      'UV 검출기가 차례로 나오는 띠를 봉우리로 기록하고, 넓이로 양을 구합니다.',
    ],
  },

  '3B': {
    name: '기체 크로마토그래피 (GC-FID)',
    h: 240,
    draw(p) {
      return `
      ${part('gas', `<rect x="26" y="60" width="34" height="110" rx="14" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/><rect x="34" y="46" width="18" height="16" rx="3" fill="#475569"/>
        ${T(43, 120, 'He', { size: 12, w: 800, c: '#0369A1' })}${T(43, 188, '운반 기체', { size: 9 })}${T(43, 200, `${p.flow} mL/min`, { size: 8.5, c: '#64748B' })}
        <path d="M43 46 L43 30 L140 30 L140 70" fill="none" stroke="#64748B" stroke-width="1.5"/>`)}
      ${part('injector', `<rect x="124" y="70" width="32" height="44" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4"/><rect x="130" y="64" width="20" height="6" fill="#0F172A"/>
        <line x1="140" y1="40" x2="140" y2="96" stroke="#475569" stroke-width="1.5"/><rect x="136" y="36" width="8" height="10" fill="#94A3B8"/>
        ${T(140, 128, '주입구 250 °C', { size: 8.5 })}${T(108, 92, '셉텀', { size: 8, c: '#64748B', a: 'end' })}
        <path d="M156 92 L176 92" stroke="#64748B" stroke-width="1.2"/>${T(196, 84, '분할 배출', { size: 8, c: '#64748B' })}`)}
      ${part('oven', `<rect x="200" y="96" width="210" height="120" rx="8" fill="#FFF7ED" stroke="#EA580C" stroke-width="1.4"/>
        ${T(305, 112, `오븐 ${p.T0} °C → ${p.ramp ? `${p.ramp} °C/min → ${p.Tf} °C` : '등온'}`, { size: 9, c: '#9A3412' })}`)}
      ${part('column', `${[0, 1, 2, 3].map((i) => `<ellipse cx="305" cy="164" rx="${80 - i * 14}" ry="${36 - i * 6}" fill="none" stroke="#0F766E" stroke-width="1.6"/>`).join('')}
        <path d="M140 114 L140 150 L225 164" fill="none" stroke="#0F766E" stroke-width="1.6"/><path d="M385 164 L450 164 L450 120" fill="none" stroke="#0F766E" stroke-width="1.6"/>
        ${T(305, 168, '모세관 컬럼 30 m', { size: 8.5, c: '#115E59' })}`)}
      ${part('fid', `<rect x="430" y="58" width="44" height="62" rx="5" fill="#F1F5F9" stroke="#475569" stroke-width="1.4"/>
        <path d="M444 104 Q452 70 460 104Z" fill="#38BDF8" opacity="0.8"/><path d="M448 104 Q452 84 456 104Z" fill="#FDE047"/>
        <rect x="440" y="62" width="24" height="5" fill="#B45309"/>${T(452, 50, 'FID (H₂ + 공기 불꽃)', { size: 9 })}
        ${T(488, 80, '수집 전극', { size: 8, c: '#B45309', a: 'start' })}${T(488, 108, 'H₂ · 공기', { size: 8, c: '#64748B', a: 'start' })}`)}
      ${part('data', `<rect x="500" y="130" width="120" height="80" rx="6" fill="#fff" stroke="#CBD5E1"/>
        <path d="M508 198 L522 198 Q525 168 528 198 L544 198 Q547 160 550 198 L568 198 Q571 170 574 198 L612 198" fill="none" stroke="#4F46E5" stroke-width="1.5"/>${T(560, 146, '전류 → 크로마토그램', { size: 8.5 })}
        ${arrow(474, 90, 520, 128)}`)}
      `;
    },
    parts: [
      { id: 'gas', name: '운반 기체 (He · H₂ · N₂)', at: [20, 52], role: '기화한 시료를 컬럼을 따라 밀어 보내는 이동상입니다. 시료와 반응하지 않습니다.', how: 'GC에서 이동상은 분리에 거의 관여하지 않고 운반만 합니다. 성분 사이의 차이는 끓는점(증기압)과 고정상과의 친화력에서 나옵니다. H₂는 확산이 빨라 높은 유속에서도 효율이 좋습니다.', eq: 'u_opt: H₂ > He > N₂  (Van Deemter 최저점)', tip: '산소와 수분이 들어가면 고온에서 고정상이 분해되므로 기체 정제 필터를 씁니다.' },
      { id: 'injector', name: '가열 주입구 (분할/비분할)', at: [158, 66], role: '마이크로 주사기로 넣은 액체 시료를 순간 기화시켜 컬럼에 좁은 띠로 넣습니다.', how: '고무 셉텀을 뚫고 1 μL를 넣으면 250 °C 라이너 안에서 바로 기화합니다. 분할 모드는 대부분(예: 50 : 1)을 밖으로 버려 진한 시료가 넘치지 않게 하고, 비분할 모드는 미량 분석에 씁니다.', tip: '주입구 온도가 낮으면 고비점 성분이 늦게 기화해 봉우리가 꼬리를 끕니다.' },
      { id: 'oven', name: '온도 프로그램 오븐', at: [404, 212], role: '컬럼 온도를 정밀하게 조절해 성분이 나오는 속도를 정합니다.', how: '온도가 높을수록 증기압이 커져 빨리 나옵니다. 처음엔 낮은 온도로 휘발성 성분을 잘 나누고, 온도를 올려 고비점 성분도 적당한 시간에 나오게 합니다.', eq: 'ln k ≈ ΔH_sol / (RT) + 상수 (약 30 °C 오르면 k가 절반)' },
      { id: 'column', name: '모세관 컬럼', at: [228, 140], role: '안쪽 벽에 얇은 고정상 막을 입힌 가늘고 긴 관(내경 0.25 mm, 길이 15~60 m)으로, 실제 분리가 일어나는 곳입니다.', how: '비극성 고정상(폴리다이메틸실록산)에서는 거의 끓는점 순서로 나옵니다. 길이가 길어 이론단수가 10만 단에 이를 정도로 분리 능력이 큽니다.', eq: 'Rs = (√N / 4) · (α − 1)/α · k/(1 + k)', tip: '최고 사용 온도를 넘기면 고정상이 새어 나와(bleed) 바탕선이 올라갑니다.' },
      { id: 'fid', name: '불꽃 이온화 검출기 (FID)', at: [420, 92], role: '컬럼에서 나온 유기물을 태워 생기는 이온 전류로 양을 잽니다.', how: '수소–공기 불꽃 속에서 C–H를 가진 분자가 타며 CHO⁺ 이온과 전자가 생깁니다. 불꽃 위 전극에 전압을 걸어 이 전하를 모으면 탄소 원자 수에 거의 비례하는 전류가 흐릅니다.', eq: 'i ∝ 탄소 질량 흐름 (선형 범위 약 10⁷)', tip: '물, CO₂, He, N₂에는 거의 반응하지 않아 바탕이 매우 조용합니다. 대신 구조 정보는 없어 GC-MS와 함께 씁니다.' },
      { id: 'data', name: '크로마토그램', at: [618, 126], role: '시간에 따른 전류를 그려 성분별 봉우리를 얻습니다.', how: '머무름 시간으로 성분을 확인(표준과 비교)하고, 넓이로 양을 구합니다. 내부 표준을 함께 넣어 주입량 오차를 보정합니다.', eq: '머무름 지수 I = 100[n + (log t′_x − log t′_n)/(log t′_n+1 − log t′_n)]' },
    ],
    steps: [
      '시료를 주입구에 넣으면 순간 기화하고, 운반 기체가 컬럼으로 밀어 넣습니다.',
      '성분마다 고정상에 녹아드는 정도(증기압)가 달라 컬럼을 지나며 띠가 갈라집니다.',
      '오븐 온도를 올려 고비점 성분도 적당한 시간에 나오게 합니다.',
      'FID 불꽃에서 유기물이 타며 생긴 이온 전류가 봉우리로 기록됩니다.',
    ],
  },

  '4A': {
    name: '사중극자 질량분석기 (GC-MS)',
    h: 240,
    draw(p) {
      const wave = Array.from({ length: 41 }, (_, i) => `L${250 + i * 6} ${(120 + 7 * Math.sin(i * 0.9)).toFixed(1)}`).join(' ');
      const crash = Array.from({ length: 16 }, (_, i) => `L${250 + i * 6} ${(120 + (2 + i * 1.5) * Math.sin(i * 0.9)).toFixed(1)}`).join(' ');
      return `
      ${part('inlet', `<rect x="20" y="112" width="60" height="14" rx="4" fill="#E0F2FE" stroke="#0284C7"/>${T(50, 104, 'GC 연결관', { size: 8.5 })}${T(50, 142, '기체 시료', { size: 8, c: '#64748B' })}`)}
      ${part('source', `<rect x="90" y="88" width="72" height="64" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4"/>
        <path d="M100 80 L104 72 L108 80 L112 72 L116 80" fill="none" stroke="#DC2626" stroke-width="1.5"/>${T(108, 66, '필라멘트', { size: 8, c: '#B91C1C' })}
        ${Array.from({ length: 5 }, (_, i) => `<circle cx="${108}" cy="${96 + i * 10}" r="1.8" fill="#DC2626"/>`).join('')}
        ${T(126, 104, 'e⁻ 70 eV', { size: 8, c: '#B91C1C', a: 'start' })}${T(126, 140, 'M → M⁺•', { size: 8.5, w: 700, a: 'start' })}${T(126, 168, '전자 이온화원', { size: 9 })}`)}
      ${part('lens', `${[0, 1, 2].map((i) => `<rect x="${172 + i * 14}" y="96" width="5" height="18" fill="#475569"/><rect x="${172 + i * 14}" y="126" width="5" height="18" fill="#475569"/>`).join('')}${T(192, 160, '이온 렌즈', { size: 8.5 })}`)}
      ${part('quad', `<rect x="244" y="90" width="250" height="10" rx="5" fill="#94A3B8"/><rect x="244" y="140" width="250" height="10" rx="5" fill="#94A3B8"/>
        <rect x="244" y="104" width="250" height="8" rx="4" fill="#CBD5E1" opacity="0.8"/><rect x="244" y="128" width="250" height="8" rx="4" fill="#CBD5E1" opacity="0.8"/>
        ${T(369, 82, `사중극자 막대 4개 · U/V = ${(p.uv * 100).toFixed(1)}% 꼭짓점`, { size: 9 })}
        ${T(238, 98, '+', { size: 11, w: 800, c: '#DC2626', a: 'end' })}${T(238, 152, '−', { size: 12, w: 800, c: '#2563EB', a: 'end' })}
        <path d="M250 120 ${wave}" fill="none" stroke="#16A34A" stroke-width="1.8"/>
        <path d="M250 120 ${crash}" fill="none" stroke="#DC2626" stroke-width="1.4" stroke-dasharray="3 2"/>
        ${T(369, 176, `m/z ${p.target}만 안정한 궤도로 통과 · 다른 이온은 막대에 부딪힘`, { size: 8.5, c: '#475569' })}`)}
      ${part('detector', `<rect x="510" y="96" width="50" height="48" rx="6" fill="#1E293B"/>
        <path d="M518 104 L530 112 L518 120 L530 128 L518 136" fill="none" stroke="#FBBF24" stroke-width="1.4"/>${T(544, 124, 'EM', { size: 9.5, c: '#E2E8F0', w: 700 })}
        ${T(535, 160, '전자 증배관', { size: 9 })}`)}
      ${part('vacuum', `<rect x="84" y="196" width="490" height="26" rx="13" fill="#F1F5F9" stroke="#94A3B8" stroke-dasharray="4 3"/>
        ${T(329, 213, '진공 10⁻⁵ ~ 10⁻⁶ torr (터보 분자 펌프) · 이온이 공기와 부딪히지 않게', { size: 9, c: '#475569' })}`)}
      ${part('data', `<rect x="576" y="92" width="50" height="56" rx="6" fill="#fff" stroke="#CBD5E1"/>
        ${[[584, 20], [592, 44], [600, 14], [608, 30], [616, 8]].map(([x, hh]) => `<line x1="${x}" y1="140" x2="${x}" y2="${140 - hh}" stroke="#4F46E5" stroke-width="2.5"/>`).join('')}${T(601, 162, '스펙트럼', { size: 8.5 })}`)}
      `;
    },
    parts: [
      { id: 'inlet', name: 'GC 연결관 (시료 도입)', at: [20, 98], role: 'GC 컬럼에서 분리된 성분을 차례로 진공 속 이온화원으로 보냅니다.', how: '가열된 관이 컬럼 끝을 이온화원까지 이어 줍니다. 모세관의 운반 기체 유량(1 mL/min)이 작아 진공 펌프가 감당할 수 있습니다.' },
      { id: 'source', name: '전자 이온화원 (EI, 70 eV)', at: [84, 84], role: '중성 분자를 이온으로 바꿔 전기장으로 움직일 수 있게 합니다.', how: '뜨거운 필라멘트에서 나온 전자를 70 eV로 가속해 분자에 부딪히면 전자 하나가 튀어나가 분자 이온 M⁺•이 됩니다. 남은 에너지로 결합이 끊어져 조각 이온이 생기고, 그 패턴이 분자의 지문이 됩니다.', eq: 'M + e⁻ (70 eV) → M⁺• + 2e⁻ → 조각 이온 + 중성 조각', tip: '70 eV로 통일해 두었기 때문에 NIST 라이브러리의 스펙트럼과 바로 비교할 수 있습니다. 분자 이온이 약하면 CI 같은 부드러운 이온화를 씁니다.' },
      { id: 'lens', name: '이온 렌즈', at: [192, 88], role: '이온화원에서 나온 이온을 모아 가늘게 만들어 사중극자 가운데로 보냅니다.', how: '전압을 건 고리 전극들이 전기장으로 이온 빔을 렌즈처럼 초점 맞춥니다. 반발 전극(리펠러)이 양이온을 앞으로 밀어냅니다.' },
      { id: 'quad', name: '사중극자 질량 필터', at: [250, 82], role: '네 개의 평행한 막대 사이로 특정 m/z 이온만 통과시키는 “질량 거름망”입니다.', how: '마주 보는 막대끼리 같은 전압(+U + V cos ωt 와 −U − V cos ωt)을 겁니다. 이온은 그 사이에서 진동하는데, 진동이 커지지 않는(안정한) 이온만 끝까지 갑니다. U와 V를 비율을 유지하며 함께 올리면 통과하는 m/z가 차례로 바뀌어 스펙트럼을 훑습니다.', eq: 'a = 8zeU / (m r₀² ω²),  q = 4zeV / (m r₀² ω²)', tip: 'U/V 비를 꼭짓점에 가깝게 할수록 통과 창이 좁아져 분해능은 오르지만 통과하는 이온 수(감도)가 줄어듭니다.' },
      { id: 'detector', name: '전자 증배관 (EM)', at: [512, 90], role: '통과한 이온 하나하나를 셀 수 있을 만큼 큰 전류로 키웁니다.', how: '이온이 첫 다이노드에 부딪히면 2차 전자가 여러 개 나오고, 다음 단에서 또 불어나는 것을 반복해 10⁵~10⁷배 증폭합니다.', eq: '이득 ≈ δⁿ  (δ: 단마다 늘어나는 배수, n: 단 수)' },
      { id: 'vacuum', name: '진공 장치', at: [84, 190], role: '이온이 공기 분자와 부딪히지 않고 검출기까지 가게 합니다.', how: '이온이 다른 분자와 충돌하지 않고 가는 평균 거리(평균 자유 행로)가 장치 길이보다 훨씬 길어야 합니다. 10⁻⁵ torr에서 약 5 m입니다.', eq: '평균 자유 행로 λ ≈ 5 × 10⁻³ / P(torr)  cm', tip: '진공이 나쁘면 필라멘트가 산화되어 끊어지고 바탕 잡음(m/z 18, 28, 32)이 커집니다.' },
      { id: 'data', name: '질량 스펙트럼', at: [576, 86], role: 'm/z에 따른 이온 수를 막대그래프로 그립니다.', how: '가장 큰 봉우리(기준 봉우리)를 100 %로 놓고 상대 세기로 나타냅니다. 분자 이온으로 분자량을, 조각 패턴과 동위원소 봉우리로 구조를 추리합니다.', eq: 'M+1 / M ≈ 1.1 % × 탄소 수,  Cl: M+2 ≈ 32 %,  Br: M+2 ≈ 97 %' },
    ],
    steps: [
      'GC에서 분리된 분자가 진공 속 이온화원으로 들어옵니다.',
      '70 eV 전자가 부딪혀 분자 이온과 조각 이온이 생깁니다.',
      '사중극자의 U와 V를 함께 훑으면, 그 순간 안정한 m/z 이온만 막대 사이를 통과합니다.',
      '전자 증배관이 이온 수를 증폭해 세고, m/z별로 모아 스펙트럼을 그립니다.',
    ],
  },

  '4B': {
    name: '3전극 전기화학 셀과 퍼텐쇼스탯',
    h: 240,
    draw(p) {
      return `
      ${part('potentiostat', `<rect x="24" y="30" width="150" height="80" rx="8" fill="#0F172A"/>${T(99, 50, '퍼텐쇼스탯', { size: 10, c: '#E2E8F0', w: 700 })}
        <path d="M40 92 L70 64 L100 92 L130 64 L160 92" fill="none" stroke="#34D399" stroke-width="1.6"/>${T(99, 104, `삼각파 E(t) · ${p.v} mV/s`, { size: 8, c: '#94A3B8' })}`)}
      ${part('cell', `<path d="M230 100 L230 210 Q230 220 240 220 L410 220 Q420 220 420 210 L420 100" fill="none" stroke="#475569" stroke-width="1.6"/>
        <rect x="232" y="130" width="186" height="88" fill="#E0F2FE" opacity="0.6"/>${T(325, 236, `전해질 + 분석 물질 ${p.C} mM`, { size: 9 })}`)}
      ${part('we', `<rect x="262" y="60" width="14" height="130" rx="5" fill="#F1F5F9" stroke="#475569" stroke-width="1.4"/><rect x="262" y="184" width="14" height="6" fill="#0F172A"/>
        ${T(269, 50, 'WE', { size: 10, w: 800, c: '#0F766E' })}${T(269, 205, '유리질 탄소', { size: 8, c: '#475569' })}
        <path d="M174 60 L269 60" stroke="#0F766E" stroke-width="1.6"/>`)}
      ${part('re', `<rect x="318" y="60" width="14" height="120" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.3"/><rect x="321" y="140" width="8" height="30" fill="#A8A29E"/>
        ${T(325, 50, 'RE', { size: 10, w: 800, c: '#B45309' })}${T(346, 176, 'Ag/AgCl', { size: 8, c: '#475569', a: 'start' })}
        <path d="M174 76 L325 76" stroke="#B45309" stroke-width="1.6"/>`)}
      ${part('ce', `<line x1="382" y1="60" x2="382" y2="150" stroke="#64748B" stroke-width="2"/><path d="M382 150 l-6 6 l12 6 l-12 6 l12 6 l-6 6" fill="none" stroke="#64748B" stroke-width="2"/>
        ${T(382, 50, 'CE', { size: 10, w: 800, c: '#475569' })}${T(398, 196, 'Pt 선', { size: 8, c: '#475569', a: 'start' })}
        <path d="M174 92 L382 92" stroke="#64748B" stroke-width="1.6"/>`)}
      ${part('purge', `<path d="M244 30 L244 150" stroke="#38BDF8" stroke-width="1.5"/>${[0, 1, 2].map((i) => `<circle cx="${246 + i * 4}" cy="${158 + i * 10}" r="2.6" fill="none" stroke="#0284C7"/>`).join('')}${T(214, 24, 'N₂ 퍼지', { size: 8.5, c: '#0369A1' })}`)}
      ${part('layer', `<g transform="translate(450 60)"><rect width="170" height="130" rx="8" fill="#fff" stroke="#CBD5E1"/>
        ${T(85, 16, '전극 표면 확산층', { size: 9.5 })}
        <rect x="12" y="26" width="10" height="90" fill="#475569"/>${T(17, 126, 'WE', { size: 8, w: 700 })}
        <path d="M22 106 C50 100 60 50 160 36" fill="none" stroke="#2563EB" stroke-width="1.8"/>${T(150, 52, '[O] 벌크', { size: 8, c: '#2563EB', a: 'end' })}
        <path d="M22 40 C50 46 60 96 160 108" fill="none" stroke="#DC2626" stroke-width="1.8"/>${T(150, 102, '[R]', { size: 8, c: '#DC2626', a: 'end' })}
        <line x1="70" y1="28" x2="70" y2="114" stroke="#94A3B8" stroke-dasharray="3 2"/>${T(76, 120, 'δ ≈ √(πDt)', { size: 8, c: '#64748B', a: 'start' })}</g>`)}
      `;
    },
    parts: [
      { id: 'potentiostat', name: '퍼텐쇼스탯', at: [20, 26], role: '작업 전극의 전위를 기준 전극에 대해 원하는 값으로 정확히 맞추고, 그때 흐르는 전류를 잽니다.', how: '되먹임 회로(연산 증폭기)가 RE에 대한 WE 전위를 계속 비교하며, 필요한 만큼의 전류를 CE를 통해 흘립니다. CV에서는 전위를 일정한 속도로 올렸다 내리는 삼각파를 줍니다.', eq: 'E(t) = E_i + v·t  (되돌아올 때 E_λ − v·t)', tip: '용액 저항(iR 강하) 때문에 실제 전위가 설정값과 달라질 수 있어, 지지 전해질(0.1 M)을 넣고 RE를 WE 가까이 둡니다.' },
      { id: 'cell', name: '전기화학 셀 · 지지 전해질', at: [226, 116], role: '분석 물질과 전기를 잘 통하게 하는 지지 전해질(예: 0.1 M KCl)이 들어 있는 용기입니다.', how: '지지 전해질 이온이 전류의 대부분을 날라 주어 용액 저항을 줄이고, 분석 물질이 전기장(이동)이 아닌 확산으로만 전극에 오게 합니다.' },
      { id: 'we', name: '작업 전극 (WE)', at: [290, 46], role: '분석 물질이 실제로 전자를 주고받는(산화·환원) 곳입니다. 측정 신호가 여기서 나옵니다.', how: '전위가 E°′보다 낮아지면 표면의 O가 R로 환원되며 전류가 흐릅니다. 표면 근처 O가 소모되면 벌크에서 확산해 오는 속도가 전류를 제한해 봉우리가 생깁니다.', eq: 'i_p = 2.69×10⁵ n^(3/2) A D^(1/2) C v^(1/2)  (Randles–Ševčík, 25 °C)', tip: '측정 사이마다 알루미나로 연마해 표면을 새로 만들어야 재현성이 좋습니다.' },
      { id: 're', name: '기준 전극 (RE)', at: [346, 46], role: '전위의 “0점”을 제공합니다. 전류가 거의 흐르지 않아 전위가 변하지 않습니다.', how: 'Ag/AgCl/포화 KCl 전극은 AgCl + e⁻ ⇌ Ag + Cl⁻ 평형으로 일정한 전위(+0.197 V vs SHE)를 유지합니다. 유리 다공성 마개로 용액과 이어집니다.', eq: 'E = E° − 0.05916 log a(Cl⁻)' },
      { id: 'ce', name: '보조 전극 (CE)', at: [400, 46], role: 'WE에 흐르는 전류와 같은 크기의 반대 전류를 흘려 회로를 완성합니다.', how: 'WE에서 환원이 일어나면 CE에서는 산화(주로 용매 분해)가 일어납니다. 면적이 WE보다 커야 CE 반응이 전류를 제한하지 않습니다.', tip: 'CE에서 생긴 물질이 WE로 가지 않도록 유리 프릿으로 분리하기도 합니다.' },
      { id: 'purge', name: 'N₂ 퍼지', at: [196, 30], role: '용액에 녹은 산소를 빼냅니다.', how: 'O₂는 약 −0.3 V 근처에서 환원되어 큰 배경 전류를 만듭니다. 측정 전 10분쯤 질소를 불어넣고, 측정 중에는 용액 위로만 흘립니다.' },
      { id: 'layer', name: '확산층 (전극 표면)', at: [458, 54], role: '전극 표면 근처에서 O와 R의 농도가 벌크와 달라지는 얇은 층입니다. 전류의 크기를 정합니다.', how: '반응이 빠르면 표면 농도는 네른스트 식이 정하고, 그 차이만큼 확산이 일어납니다. 주사 속도가 빠를수록 확산층이 얇아 농도 기울기가 가팔라져 봉우리 전류가 커집니다(√v 비례).', eq: '표면: E = E°′ − (0.05916/n) log([R]₀/[O]₀),  Fick: J = −D ∂C/∂x' },
    ],
    steps: [
      '퍼텐쇼스탯이 RE 대비 WE 전위를 일정한 속도로 바꿉니다.',
      '전위가 E°′ 근처에 오면 WE 표면에서 O + ne⁻ → R 반응이 일어나 전류가 흐릅니다.',
      '표면의 O가 다 쓰이면 확산이 전류를 제한해 봉우리가 생기고 줄어듭니다.',
      '전위를 되돌리면 표면에 쌓인 R이 다시 산화되어 반대 방향 봉우리가 생깁니다.',
    ],
  },
};

export { INSTRUMENTS };
