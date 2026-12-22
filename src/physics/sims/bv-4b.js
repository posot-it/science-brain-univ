import { choice, slider, note, stageSvg, axes, polyline, text, arrow, sci } from '../../lab-kit/ui.js';

// 4B. 버틀러-볼머 식과 타펠 도시 (n = 1)
const R = 8.314, F = 96485;
const f = (T) => F / (R * T);

export default {
  id: '4B',
  code: '4B',
  title: '버틀러-볼머 식과 타펠 도시',
  defaults: { eta: 80, lj0: -3, alpha: 0.5, T: 298, view: 'j' },
  meta: {
    subtitle: '과전압·교환 전류 밀도·전이 계수를 바꾸며 산화·환원 전류가 지수적으로 갈라지는 모습과 타펠 기울기 확인',
    tags: ['교환 전류 밀도 j₀', '과전압 η', '전이 계수 α', '타펠 기울기'],
    presets: [
      { label: '기본 (j₀ = 1 mA/cm²)', values: { eta: 80, lj0: -3, alpha: 0.5, view: 'j' } },
      { label: '좋은 촉매 (j₀ = 10⁻² A/cm²)', values: { lj0: -2, eta: 40 } },
      { label: '느린 전극 (j₀ = 10⁻⁷)', values: { lj0: -7, eta: 200 } },
      { label: '타펠 도시로 보기', values: { view: 'tafel', eta: 180 } },
      { label: '비대칭 α = 0.3', values: { alpha: 0.3 } },
    ],
    summary: [
      '평형 전위(η = 0)에서도 전극에서는 산화와 환원이 같은 크기 j₀로 일어나 알짜 전류만 0입니다. j₀가 클수록 반응이 빠른 전극(좋은 촉매)입니다.',
      '과전압 η를 걸면 활성화 장벽이 비대칭으로 기울어 j = j₀[e^{(1−α)fη} − e^{−αfη}] (f = F/RT)가 됩니다. α는 η의 몇 분의 몇이 장벽을 낮추는 데 쓰이는지를 나타냅니다.',
      '|η|가 크면(약 100 mV 이상) 한쪽 항만 남아 log|j|가 η에 직선이 됩니다 (타펠 식). 기울기 2.303RT/(αF) ≈ 118 mV/decade(α = 0.5)로 α를, 절편으로 j₀를 구합니다. η가 아주 작으면 j ≈ j₀fη로 저항처럼 행동합니다.',
    ],
    quizzes: [
      {
        q: 'η = 0일 때 옳은 설명은?',
        options: ['산화·환원 전류가 모두 0이다', '산화·환원 전류가 j₀로 같아 알짜 전류만 0이다', '산화 전류만 흐른다'],
        answer: 1,
        exp: '평형에서도 양방향 반응은 계속되며 크기가 j₀로 같습니다. 동적 평형이에요.',
      },
      {
        q: 'α = 0.5, 25 °C에서 음극(환원) 타펠 기울기는 약?',
        options: ['59 mV/decade', '118 mV/decade', '236 mV/decade'],
        answer: 1,
        exp: '2.303RT/(αF) = 59.2/0.5 ≈ 118 mV/decade입니다.',
      },
      {
        q: '같은 전류를 얻는 데 필요한 과전압을 줄이려면?',
        options: ['j₀가 큰 전극(촉매)을 쓴다', 'j₀가 작은 전극을 쓴다', '온도를 낮춘다'],
        answer: 0,
        exp: 'η ≈ (타펠 기울기) × log(j/j₀)라 j₀가 크면 같은 j에 필요한 η가 작습니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${choice('view', '그래프', [{ value: 'j', label: '전류–과전압 (j–η)' }, { value: 'tafel', label: '타펠 도시 (log|j|–η)' }], p.view, 2)}
      ${slider('eta', '과전압 η', { min: -300, max: 300, step: 5, value: p.eta, unit: 'mV' })}
      ${slider('lj0', '교환 전류 밀도 j₀', { min: -7, max: -1, step: 0.1, value: p.lj0, fmt: (v) => `${sci(10 ** v, 2)} A/cm²` })}
      ${slider('alpha', '전이 계수 α', { min: 0.2, max: 0.8, step: 0.05, value: p.alpha, fmt: (v) => v.toFixed(2) })}
      ${slider('T', '온도 T', { min: 273, max: 353, step: 1, value: p.T, unit: 'K' })}
      ${note('η > 0: 산화(양극) 전류, η < 0: 환원(음극) 전류. 오른쪽 그림은 η만큼 생성물 쪽 에너지가 움직일 때 장벽이 α만큼만 낮아지는 모습이에요.', 'teal')}
    `;
  },

  render(p) {
    const ff = f(p.T);
    const j0 = 10 ** p.lj0;
    const a = p.alpha;
    const ja = (eta) => j0 * Math.exp((1 - a) * ff * eta / 1000);
    const jc = (eta) => -j0 * Math.exp(-a * ff * eta / 1000);
    const j = (eta) => ja(eta) + jc(eta);
    const jNow = j(p.eta);
    const bA = (2.303 / ((1 - a) * ff)) * 1000, bC = (2.303 / (a * ff)) * 1000;
    const Rct = 1 / (ff * j0);

    const X0 = 60, Y0 = 26, W = 340, H = 262;
    const gx = (eta) => X0 + ((eta + 300) / 600) * W;
    let graph;
    if (p.view === 'j') {
      const jMax = Math.max(Math.abs(j(200)), Math.abs(j(-200)));
      const unitK = jMax * 1000 >= 1 ? 1000 : 1e6;
      const nice = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(1) : v.toPrecision(2));
      const gy = (v) => Y0 + H / 2 - (v / jMax) * (H / 2);
      const clip = (y) => Math.max(Y0 - 4, Math.min(Y0 + H + 4, y));
      const ser = (fn) => { const o = []; for (let i = 0; i <= 240; i++) { const e = -300 + (600 * i) / 240; o.push([gx(e), clip(gy(fn(e)))]); } return o; };
      graph = `
        <defs><clipPath id="bv4b"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
        <g clip-path="url(#bv4b)">
          <line x1="${X0}" y1="${gy(0)}" x2="${X0 + W}" y2="${gy(0)}" stroke="#94A3B8"/>
          <line x1="${gx(0)}" y1="${Y0}" x2="${gx(0)}" y2="${Y0 + H}" stroke="#94A3B8"/>
          ${polyline(ser(j), '#0F766E', 2.8)}
          ${polyline(ser(ja), '#DC2626', 1.6, '5 4')}${polyline(ser(jc), '#2563EB', 1.6, '5 4')}
          <circle cx="${gx(p.eta)}" cy="${clip(gy(jNow))}" r="6.5" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
        </g>
        ${axes(X0, Y0, W, H, '과전압 η (mV)', `전류 밀도 j (${unitK === 1000 ? 'mA/cm²' : 'μA/cm²'})`)}
        ${[-300, -150, 0, 150, 300].map((e) => text(gx(e), Y0 + H + 14, e, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
        ${[-1, 1].map((s) => text(X0 - 6, gy(s * jMax * 0.9) + 3, nice(s * jMax * 0.9 * unitK), { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
        ${text(X0 + W - 6, Y0 + 16, '빨강 점선: 산화 j_a', { size: 9.5, anchor: 'end', color: '#DC2626' })}
        ${text(X0 + 6, Y0 + H - 8, '파랑 점선: 환원 j_c', { size: 9.5, color: '#2563EB' })}
      `;
    } else {
      const lMin = Math.min(p.lj0 - 0.5, -7.5), lMax = 0.5;
      const gy = (l) => Y0 + H - ((l - lMin) / (lMax - lMin)) * H;
      const clip = (y) => Math.max(Y0 - 4, Math.min(Y0 + H + 4, y));
      const net = []; for (let i = 0; i <= 300; i++) { const e = -300 + (600 * i) / 300; const v = Math.abs(j(e)); if (v > 0) net.push([gx(e), clip(gy(Math.log10(v)))]); }
      const asA = [[gx(0), gy(p.lj0)], [gx(300), clip(gy(p.lj0 + 300 / bA))]];
      const asC = [[gx(0), gy(p.lj0)], [gx(-300), clip(gy(p.lj0 + 300 / bC))]];
      graph = `
        <defs><clipPath id="bv4b"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
        <g clip-path="url(#bv4b)">
          <line x1="${gx(0)}" y1="${Y0}" x2="${gx(0)}" y2="${Y0 + H}" stroke="#94A3B8"/>
          ${polyline(asA, '#DC2626', 1.5, '5 4')}${polyline(asC, '#2563EB', 1.5, '5 4')}
          ${polyline(net, '#0F766E', 2.8)}
          <circle cx="${gx(p.eta)}" cy="${clip(gy(Math.log10(Math.max(1e-12, Math.abs(jNow)))))}" r="6.5" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
          <circle cx="${gx(0)}" cy="${gy(p.lj0)}" r="4" fill="#0F172A"/>
        </g>
        ${text(gx(0) + 6, gy(p.lj0) + 14, `절편 log j₀ = ${p.lj0.toFixed(1)}`, { size: 10, weight: 700 })}
        ${axes(X0, Y0, W, H, '과전압 η (mV)', 'log |j| (A/cm²)')}
        ${[-300, -150, 0, 150, 300].map((e) => text(gx(e), Y0 + H + 14, e, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
        ${[-6, -4, -2, 0].filter((l) => l >= lMin).map((l) => text(X0 - 6, gy(l) + 3, l, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
        ${text(gx(160), clip(gy(p.lj0 + 160 / bA)) - 10, `${bA.toFixed(0)} mV/dec`, { size: 10, weight: 700, color: '#DC2626' })}
        ${text(gx(-160), clip(gy(p.lj0 + 160 / bC)) - 10, `${bC.toFixed(0)} mV/dec`, { size: 10, weight: 700, color: '#2563EB', anchor: 'end' })}
      `;
    }

    // 오른쪽: 자유 에너지 곡선 (반응 좌표)
    const PX = 430, PY = 50, PW = 190, PH = 200;
    const shift = Math.max(-1, Math.min(1, p.eta / 300)) * 50; // 생성물(산화 상태) 쪽 이동 px
    const curve = (sh) => {
      const o = [];
      for (let i = 0; i <= 100; i++) {
        const x = i / 100;
        const left = 120 * (x - 0.25) ** 2 * 16;
        const right = 120 * (x - 0.75) ** 2 * 16 - sh;
        o.push([PX + x * PW, PY + PH - 30 - Math.min(left, right) * 0.6 + 0]);
      }
      return o;
    };
    const base = curve(0), now = curve(shift);
    const peak = (pts) => pts.slice(30, 71).reduce((m, q) => (q[1] < m[1] ? q : m), [0, 1e9]);
    const pk0 = peak(base), pk = peak(now);
    const right = `
      ${text(PX, 30, '활성화 장벽 (산화 방향 →)', { size: 11, weight: 800 })}
      ${polyline(base, '#94A3B8', 1.5, '4 3')}
      ${polyline(now, '#0F766E', 2.6)}
      <circle cx="${pk[0]}" cy="${pk[1]}" r="4" fill="#F59E0B"/>
      ${Math.abs(shift) > 4 ? arrow(PX + PW * 0.75 + 30, PY + PH - 30 - 0, PX + PW * 0.75 + 30, PY + PH - 30 + shift * 0.6, '#7C3AED', 1.6) + text(PX + PW * 0.75 + 36, PY + PH - 30 + shift * 0.3, 'Fη', { size: 10, weight: 700, color: '#7C3AED' }) : ''}
      ${Math.abs(pk[1] - pk0[1]) > 3 ? arrow(pk[0] - 14, pk0[1], pk[0] - 14, pk[1], '#F59E0B', 1.4) + text(pk[0] - 18, (pk[1] + pk0[1]) / 2 + 3, `(1−α)Fη`, { size: 9.5, weight: 700, color: '#B45309', anchor: 'end' }) : ''}
      ${text(PX + PW * 0.2, PY + PH + 2, '환원 상태', { size: 10, anchor: 'middle', opacity: 0.8 })}
      ${text(PX + PW * 0.8, PY + PH + 2, '산화 상태 + e⁻', { size: 10, anchor: 'middle', opacity: 0.8 })}
      ${text(PX, PY + PH + 30, `R_ct = RT/(Fj₀) = ${Rct >= 1000 ? sci(Rct, 2) : Rct.toFixed(1)} Ω·cm²`, { size: 10, mono: true })}
    `;

    const svg = stageSvg(`${graph}<line x1="418" y1="14" x2="418" y2="328" stroke="#E2E8F0"/>${right}`, 340);
    const fmtJ = (v) => (Math.abs(v) >= 1e-3 ? `${(v * 1000).toFixed(2)} mA/cm²` : `${(v * 1e6).toFixed(2)} μA/cm²`);
    return {
      cond: `η = ${p.eta} mV · j₀ = ${sci(j0, 2)} A/cm² · α = ${a.toFixed(2)} · T = ${p.T} K`,
      svg,
      metrics: [
        { label: '알짜 전류 j', value: fmtJ(jNow), color: 'teal', small: true },
        { label: '|j_a / j_c|', value: sci(Math.abs(ja(p.eta) / jc(p.eta)), 3), color: 'amber' },
        { label: '타펠 기울기 (환원)', value: `${bC.toFixed(0)} mV/dec`, color: 'sky' },
        { label: '타펠 기울기 (산화)', value: `${bA.toFixed(0)} mV/dec`, color: 'rose' },
      ],
    };
  },
};
