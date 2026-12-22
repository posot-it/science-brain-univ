import { slider, toggle, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 1B. 표준물 첨가법 & 매트릭스 방해 보정
// 시료 Vx = 10.0 mL + 표준(Cs = 10.0 ppm) Vs mL → 50.0 mL로 묽힘
const VX = 10, CS = 10, VT = 50, K0 = 0.080; // 순수 용매에서 감도 (신호/ppm)
const VS = [0, 1, 2, 3, 4];
const Z = [0.6, -0.9, 0.3, 1.1, -0.5];

function fit(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0;
  xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); });
  const m = sxy / sxx;
  return { m, b: my - m * mx };
}

export default {
  id: '1B',
  code: '1B',
  title: '표준물 첨가법 & 매트릭스 방해 보정',
  defaults: { cx: 2.0, matrix: 0.6, noise: 0.004, ext: true },
  meta: {
    subtitle: '같은 시료 10.0 mL가 든 플라스크 5개에 표준 용액을 0~4 mL씩 넣고 50 mL로 묽힌 뒤, 직선을 왼쪽으로 늘려 x절편에서 미지 농도를 구합니다.',
    tags: ['표준물 첨가', '매트릭스 효과', 'x절편 외삽', '외부 검량선 비교'],
    presets: [
      { label: '매트릭스 방해 큼 (감도 40%)', values: { matrix: 0.4 } },
      { label: '방해 없음 (감도 100%)', values: { matrix: 1.0 } },
      { label: '시료 진함', values: { cx: 3.6 } },
      { label: '잡음 큼', values: { noise: 0.015 } },
    ],
    summary: [
      '혈액·바닷물·폐수처럼 다른 성분(매트릭스)이 많으면 같은 농도라도 신호가 작아지거나 커져, 순수 용매로 만든 외부 검량선을 쓰면 큰 오차가 납니다.',
      '표준물 첨가법은 시료 자체에 표준을 더해 모든 플라스크가 같은 매트릭스를 갖게 합니다. 그래서 기울기에 매트릭스 효과가 이미 들어 있고, 절편/기울기 비에서 서로 지워집니다.',
      '직선 S = m·Vs + b를 왼쪽으로 늘려 S = 0이 되는 x절편(−b/m)의 크기 Vs,0을 읽으면 C_x = C_s·Vs,0 / V_x 입니다.',
    ],
    quizzes: [
      {
        q: '매트릭스 때문에 감도가 60%로 줄었을 때 외부 검량선(순수 용매)으로 구한 농도는?',
        options: ['참값과 같다', '참값의 약 60%로 낮게 나온다', '참값보다 높게 나온다'],
        answer: 1,
        exp: '시료 신호가 60%만 나오는데 100% 감도 직선으로 환산하므로 농도도 60% 수준으로 작게 나옵니다.',
      },
      {
        q: '표준물 첨가 직선의 x절편이 −2.0 mL라면 시료 농도는? (C_s = 10.0 ppm, V_x = 10.0 mL)',
        options: ['0.2 ppm', '2.0 ppm', '20 ppm'],
        answer: 1,
        exp: 'C_x = C_s × Vs,0 / V_x = 10.0 × 2.0 / 10.0 = 2.0 ppm 입니다.',
      },
      {
        q: '표준물 첨가법이 바로잡지 못하는 오차는?',
        options: ['매트릭스가 감도(기울기)를 바꾸는 오차', '분석물과 상관없이 신호를 더하는 바탕 신호(가산 방해)', '두 가지 다 바로잡는다'],
        answer: 1,
        exp: '기울기를 곱으로 바꾸는 방해는 지워지지만, 일정한 신호를 더하는 방해는 절편을 키워 x절편을 그대로 틀리게 만듭니다. 바탕 시료로 따로 빼 줘야 합니다.',
      },
    ],
    guide: {
      axes: ['가로축 · 넣은 표준 용액 부피 Vs (mL), 0보다 왼쪽은 외삽 영역', '세로축 · 검출기 신호 S'],
      points: [
        { n: 1, title: 'y절편 (Vs = 0)', see: '표준을 하나도 안 넣은 1번 플라스크의 신호.', means: '시료에 원래 들어 있던 분석물만 내는 신호입니다. 하지만 매트릭스 때문에 감도를 모르니 이것만으로는 농도를 못 구해요.' },
        { n: 2, title: '음의 x절편 (−Vs,0)', see: '실선을 왼쪽으로 늘려 신호 0과 만나는 점.', means: '“표준 몇 mL를 빼야 신호가 0이 되나?”입니다. 그만큼의 표준 속 분석물 양이 시료 속 양과 같으므로 C_x = C_s·Vs,0/V_x.' },
        { n: 3, title: '두 직선의 기울기 차이', see: '점선(순수 용매 검량선)보다 실선(시료 속)이 눕는 정도.', means: '기울기 비 = 매트릭스가 남긴 감도 비율입니다. 차이가 클수록 외부 검량선 결과가 더 크게 틀립니다.' },
      ],
      eqs: [
        { f: 'S = k′·(C_x·V_x + C_s·V_s) / V_t', terms: [['k′', '매트릭스 속 감도 (모름)'], ['V_t', '묽힌 뒤 전체 부피 50 mL']], read: 'Vs에 대해 직선이고, 기울기 m = k′C_s/V_t, 절편 b = k′C_xV_x/V_t. 둘 다 k′를 가지고 있어요.' },
        { f: 'b / m = C_x·V_x / C_s  →  C_x = C_s·(b/m) / V_x', terms: [['b/m', 'x절편의 크기 Vs,0']], read: '나누는 순간 k′가 약분됩니다. 그래서 감도를 몰라도 농도를 구할 수 있어요.' },
      ],
      theory: '외부 검량선은 “시료와 표준의 감도가 같다”는 가정에 기대는데, 매트릭스가 이 가정을 깹니다. 표준물 첨가법은 시료를 플라스크마다 같은 양 넣어 매트릭스를 고정하고, 직선 하나로 감도와 농도를 함께 풀어 냅니다. 대신 시료가 많이 들고, 직선이 0 근처까지 곧다는 가정이 필요합니다.',
    },
  },

  controls(p) {
    return `
      ${slider('cx', '시료 속 참 농도 C_x', { min: 0.5, max: 4, step: 0.1, value: p.cx, unit: 'ppm', fmt: (v) => v.toFixed(1) })}
      ${slider('matrix', '매트릭스가 남긴 감도', { min: 0.3, max: 1.2, step: 0.05, value: p.matrix, fmt: (v) => `${Math.round(v * 100)} %` })}
      ${slider('noise', '측정 잡음', { min: 0, max: 0.02, step: 0.001, value: p.noise, fmt: (v) => v.toFixed(3) })}
      ${toggle('ext', '순수 용매 검량선(점선) 함께 보기', p.ext)}
      ${note('플라스크 5개 모두 시료 10.0 mL + 표준(10.0 ppm) Vs mL → 50.0 mL. 감도 100%보다 크면 매트릭스가 신호를 키우는 경우예요.', 'teal')}
    `;
  },

  render(p) {
    const k = K0 * p.matrix;
    const ys = VS.map((v, i) => (k * (p.cx * VX + CS * v)) / VT + Z[i] * p.noise);
    const F = fit(VS, ys);
    const vs0 = F.b / F.m;
    const cxSA = (CS * vs0) / VX;
    const cxExt = (ys[0] * VT) / (K0 * VX); // 순수 용매 감도로 환산
    const errExt = ((cxExt - p.cx) / p.cx) * 100;

    // 플라스크 그림 (위)
    let flasks = '';
    VS.forEach((v, i) => {
      const x = 70 + i * 62;
      const shade = 0.15 + (ys[i] / 0.2) * 0.5;
      flasks += `
        <path d="M${x - 5} 30 L${x - 5} 46 L${x - 18} 72 Q${x - 20} 78 ${x - 14} 78 L${x + 14} 78 Q${x + 20} 78 ${x + 18} 72 L${x + 5} 46 L${x + 5} 30 Z" fill="#fff" stroke="#334155" stroke-width="1.4"/>
        <path d="M${x - 13} 62 L${x - 18} 72 Q${x - 20} 78 ${x - 14} 78 L${x + 14} 78 Q${x + 20} 78 ${x + 18} 72 L${x + 13} 62 Z" fill="#7C3AED" fill-opacity="${Math.min(0.8, shade).toFixed(2)}"/>
        ${text(x, 92, `+${v} mL`, { size: 9.5, anchor: 'middle', weight: 700 })}`;
    });

    // 그래프
    const X0 = 70, Y0 = 118, W = 380, H = 176;
    const xmin = -5, xmax = 5;
    const gx = (v) => X0 + ((v - xmin) / (xmax - xmin)) * W;
    const yMax = Math.max(...ys, (K0 * (p.cx * VX + CS * 4)) / VT) * 1.15;
    const gy = (s) => Y0 + H - (s / yMax) * H;
    let ticks = '';
    for (let v = xmin; v <= xmax; v += 1) ticks += text(gx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 });
    const ext = p.ext ? polyline([[gx(0), gy((K0 * p.cx * VX) / VT)], [gx(xmax), gy((K0 * (p.cx * VX + CS * xmax)) / VT)]], '#94A3B8', 1.8, '5 4') + text(gx(1.6), gy((K0 * (p.cx * VX + CS * 1.6)) / VT) - 8, '순수 용매 (점선)', { size: 9, color: '#64748B', anchor: 'end' }) : '';
    const xL = Math.max(xmin, -vs0 - 0.6);
    const svg = stageSvg(`
      ${text(20, 18, '플라스크 5개 (같은 시료 + 표준 첨가)', { size: 11.5, weight: 800 })}
      ${flasks}
      <defs><clipPath id="sa1b"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>
      <rect x="${X0}" y="${Y0}" width="${gx(0) - X0}" height="${H}" fill="#F1F5F9"/>
      ${text(X0 + 6, Y0 + 14, '외삽 영역', { size: 9.5, opacity: 0.6 })}
      <g clip-path="url(#sa1b)">
        ${ext}
        ${polyline([[gx(xL), gy(F.m * xL + F.b)], [gx(0), gy(F.b)]], '#7C3AED', 2, '5 3')}
        ${polyline([[gx(0), gy(F.b)], [gx(xmax), gy(F.m * xmax + F.b)]], '#7C3AED', 2.4)}
      </g>
      <line x1="${gx(0)}" y1="${Y0}" x2="${gx(0)}" y2="${Y0 + H}" stroke="currentColor" stroke-opacity="0.4"/>
      ${VS.map((v, i) => `<circle cx="${gx(v)}" cy="${gy(ys[i])}" r="5" fill="#fff" stroke="#7C3AED" stroke-width="2"/>`).join('')}
      <circle cx="${gx(-vs0)}" cy="${gy(0)}" r="5.5" fill="#DC2626" stroke="#fff" stroke-width="2"/>
      ${text(gx(-vs0), Y0 + H - 10, `−${vs0.toFixed(2)} mL`, { size: 10, anchor: 'middle', weight: 700, color: '#DC2626' })}
      ${axes(X0, Y0, W, H, '첨가 표준 부피 Vs (mL)', '신호 S')}${ticks}
      ${pin(gx(0), gy(F.b), 1, { dx: -20, dy: -16 })}
      ${pin(gx(-vs0), gy(0), 2, { dx: -16, dy: -24 })}
      ${p.ext ? pin(gx(3.2), gy((K0 * (p.cx * VX + CS * 3.2)) / VT), 3, { dx: -14, dy: -18 }) : ''}

      <rect x="476" y="118" width="148" height="176" rx="10" fill="#fff" stroke="#CBD5E1"/>
      ${text(488, 138, '두 방법 비교', { size: 11, weight: 800 })}
      ${text(488, 160, '표준물 첨가', { size: 10, weight: 700, color: '#6D28D9' })}
      ${text(488, 178, `C_x = ${cxSA.toFixed(2)} ppm`, { size: 10.5, mono: true })}
      ${text(488, 204, '외부 검량선', { size: 10, weight: 700, color: '#64748B' })}
      ${text(488, 222, `C_x = ${cxExt.toFixed(2)} ppm`, { size: 10.5, mono: true })}
      ${text(488, 240, `오차 ${errExt >= 0 ? '+' : ''}${errExt.toFixed(0)} %`, { size: 10.5, mono: true, weight: 700, color: Math.abs(errExt) > 5 ? '#DC2626' : '#0F766E' })}
      ${text(488, 264, `참값 ${p.cx.toFixed(2)} ppm`, { size: 10, opacity: 0.65 })}
      ${text(488, 282, `기울기 비 ${(p.matrix * 100).toFixed(0)} %`, { size: 10, opacity: 0.65 })}
    `, 322);

    return {
      cond: `시료 10.0 mL · 표준 10.0 ppm · 50.0 mL로 묽힘 · 감도 ${Math.round(p.matrix * 100)} %`,
      svg,
      metrics: [
        { label: '표준물 첨가 결과', value: `${cxSA.toFixed(2)} ppm`, color: 'indigo' },
        { label: '외부 검량선 결과', value: `${cxExt.toFixed(2)} ppm`, color: 'rose' },
        { label: 'x절편 크기 Vs,0', value: `${vs0.toFixed(2)} mL`, color: 'amber' },
        { label: '기울기 m', value: F.m.toFixed(4), color: 'teal' },
      ],
    };
  },
};
