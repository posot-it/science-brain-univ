import { slider, note, stageSvg, axes, polyline, text } from '../../lab-kit/ui.js';
import { pin } from '../../lab-kit/guide.js';

// 11B. 마커스 이론 (전자 전달 반응)
// 두 상태를 같은 곡률의 포물선으로 보면 교차점 = 전이 상태
// ΔG‡ = (λ + ΔG°)² / 4λ,   k = A·exp(−ΔG‡/RT)
// −ΔG° = λ에서 장벽 0 (최대 속도), −ΔG° > λ이면 다시 느려짐 = 역전 영역
const R = 8.314;

export default {
  id: '11B',
  code: '11B',
  title: '마커스 이론과 역전 영역',
  defaults: { dG: -40, lam: 100, T: 25 },
  meta: {
    subtitle: '반응물·생성물 상태를 두 포물선으로 그리고 구동력 ΔG°와 재배열 에너지 λ를 바꾸며, 너무 발열이면 오히려 느려지는 마커스 역전 영역 확인',
    tags: ['ΔG‡ = (λ+ΔG°)²/4λ', '재배열 에너지 λ', '역전 영역', '전자 전달'],
    presets: [
      { label: '보통 영역 (−ΔG° < λ)', values: { dG: -40, lam: 100 } },
      { label: '장벽 없음 (−ΔG° = λ)', values: { dG: -100, lam: 100 } },
      { label: '역전 영역 (−ΔG° > λ)', values: { dG: -180, lam: 100 } },
      { label: '자기 교환 (ΔG° = 0)', values: { dG: 0, lam: 100 } },
    ],
    summary: [
      '마커스 이론은 전자 전달에서 반응물 상태와 생성물 상태의 에너지를 핵 좌표에 대한 포물선으로 보고, 두 포물선이 만나는 점을 전이 상태로 봅니다. 그러면 ΔG‡ = (λ + ΔG°)²/4λ가 됩니다.',
      'λ(재배열 에너지)는 전자가 옮겨 가기 전에 결합 길이(내부권)와 주변 용매(외부권)가 생성물 모양으로 바뀌는 데 드는 에너지입니다. ΔG° = 0인 자기 교환 반응에서는 장벽이 λ/4예요.',
      '구동력이 커질수록(ΔG°가 음으로) 장벽이 줄다가, −ΔG° = λ에서 0이 되고, 그보다 더 발열이면 교차점이 다시 올라가 속도가 줄어듭니다. 이 역전 영역은 1980년대에 실험으로 확인되어 1992년 노벨상으로 이어졌어요.',
    ],
    quizzes: [
      {
        q: 'λ = 100 kJ/mol, ΔG° = 0일 때 ΔG‡는?',
        options: ['0', '25 kJ/mol', '100 kJ/mol'],
        answer: 1,
        exp: '(λ + 0)²/4λ = λ/4 = 25 kJ/mol입니다.',
      },
      {
        q: '마커스 역전 영역이란?',
        options: ['반응이 흡열일수록 빨라지는 영역', '−ΔG° > λ에서 더 발열일수록 오히려 느려지는 영역', '온도가 오르면 느려지는 영역'],
        answer: 1,
        exp: '생성물 포물선이 반응물 포물선의 왼쪽 벽과 만나게 되어 교차점이 다시 올라갑니다.',
      },
      {
        q: '극성 용매에서 외부권 재배열 에너지가 커지면 자기 교환 속도는?',
        options: ['빨라진다', '느려진다', '변하지 않는다'],
        answer: 1,
        exp: 'ΔG‡ = λ/4라 λ가 커지면 장벽이 높아져 느려집니다.',
      },
    ],
  },

  controls(p) {
    return `
      ${slider('dG', 'ΔG° (구동력)', { min: -250, max: 60, step: 5, value: p.dG, unit: 'kJ/mol' })}
      ${slider('lam', '재배열 에너지 λ', { min: 30, max: 200, step: 5, value: p.lam, unit: 'kJ/mol' })}
      ${slider('T', '온도', { min: -50, max: 150, step: 5, value: p.T, unit: '°C' })}
      ${note(-p.dG < p.lam - 2 ? '보통 영역: 더 발열일수록 빨라져요.' : -p.dG > p.lam + 2 ? '역전 영역: 더 발열인데 오히려 느려져요!' : '−ΔG° ≈ λ: 장벽이 거의 없어요 (최대 속도).', -p.dG > p.lam + 2 ? 'rose' : 'teal')}
    `;
  },

  render(p) {
    const lam = p.lam, dG = p.dG, T = p.T + 273.15;
    const barrier = (g) => (lam + g) ** 2 / (4 * lam);
    const dGs = barrier(dG);
    const k = 1e11 * Math.exp((-dGs * 1000) / (R * T));
    const a = 0.5 * (1 + dG / lam); // 브뢴스테드 기울기 dΔG‡/dΔG°

    // 왼쪽: 포물선 (x: 0 = 반응물, 1 = 생성물 평형 위치), G_R = λx², G_P = λ(x−1)² + ΔG°
    const X0 = 30, Y0 = 30, W = 290, H = 220;
    const xs = [-0.9, 1.9], gmin = Math.min(-40, dG - 20), gmax = Math.max(160, lam * 0.9 + 40);
    const gx = (x) => X0 + ((x - xs[0]) / (xs[1] - xs[0])) * W;
    const gy = (g) => Y0 + H - ((g - gmin) / (gmax - gmin)) * H;
    const pr = [], pp = [];
    for (let x = xs[0]; x <= xs[1]; x += 0.02) {
      const gr = lam * x * x, gpv = lam * (x - 1) ** 2 + dG;
      if (gr < gmax) pr.push([gx(x), gy(gr)]);
      if (gpv < gmax) pp.push([gx(x), gy(gpv)]);
    }
    const xt = (lam + dG) / (2 * lam);
    const left = `
      ${text(X0, 16, '반응물·생성물 포물선', { size: 11, weight: 800 })}
      ${polyline(pr, '#0F766E', 2.6)}
      ${polyline(pp, '#DB2777', 2.6)}
      <line x1="${gx(0)}" y1="${gy(0)}" x2="${gx(0)}" y2="${gy(lam)}" stroke="#7C3AED" stroke-dasharray="3 3"/>
      ${text(gx(0) + 4, gy(lam / 2), 'λ', { size: 12, weight: 800, color: '#7C3AED' })}
      <circle cx="${gx(xt)}" cy="${gy(dGs)}" r="6" fill="#F59E0B" stroke="#fff" stroke-width="2"/>
      <line x1="${gx(0) - 20}" y1="${gy(dGs)}" x2="${gx(xt)}" y2="${gy(dGs)}" stroke="#F59E0B" stroke-dasharray="3 3"/>
      ${text(gx(0) - 22, gy(dGs) + 3, 'ΔG‡', { size: 10, weight: 800, anchor: 'end', color: '#B45309' })}
      ${text(gx(0), gy(gmin) - 4, 'D + A', { size: 9.5, anchor: 'middle', color: '#0F766E', weight: 700 })}
      ${text(gx(1), gy(gmin) - 4, 'D⁺ + A⁻', { size: 9.5, anchor: 'middle', color: '#BE185D', weight: 700 })}
      ${axes(X0, Y0, W, H, '핵 좌표', 'G')}
      ${pin(gx(xt), gy(dGs), 1, { dx: 18, dy: -16 })}
    `;

    // 오른쪽: log k vs −ΔG°
    const RX = 380, RW = 230;
    const lk = (g) => Math.log10(1e11 * Math.exp((-barrier(g) * 1000) / (R * T)));
    const hmax = 11, hmin = -10;
    const rx = (v) => RX + (v / 250) * RW; // v = −ΔG°, 0..250
    const ry = (l) => Y0 + H - ((Math.max(hmin, l) - hmin) / (hmax - hmin)) * H;
    const curve = [];
    for (let v = -60; v <= 250; v += 2) if (v >= 0) curve.push([rx(v), ry(lk(-v))]);
    const right = `
      ${text(RX - 20, 16, 'log k – 구동력 (−ΔG°)', { size: 11, weight: 800 })}
      <rect x="${rx(Math.min(250, lam))}" y="${Y0}" width="${Math.max(0, rx(250) - rx(Math.min(250, lam)))}" height="${H}" fill="#FFE4E6" fill-opacity="0.6"/>
      ${lam < 240 ? text(rx(250) - 4, Y0 + 14, '역전 영역', { size: 9.5, weight: 800, anchor: 'end', color: '#BE123C' }) : ''}
      ${polyline(curve, '#7C3AED', 2.6)}
      ${axes(RX, Y0, RW, H, '−ΔG° (kJ/mol)', 'log k')}
      ${[0, 100, 200].map((v) => text(rx(v), Y0 + H + 14, v, { size: 9.5, anchor: 'middle', opacity: 0.7 })).join('')}
      ${[-10, 0, 10].map((l) => text(RX - 5, ry(l) + 3, l, { size: 9.5, anchor: 'end', opacity: 0.7 })).join('')}
      ${-dG >= 0 ? `<circle cx="${rx(-dG)}" cy="${ry(lk(dG))}" r="6.5" fill="#7C3AED" stroke="#fff" stroke-width="2"/>` : ''}
      ${lam <= 250 ? pin(rx(lam), ry(lk(-lam)), 2, { dy: 20 }) : ''}
    `;

    return {
      cond: `ΔG° = ${dG} kJ/mol · λ = ${lam} kJ/mol · ${p.T} °C`,
      svg: stageSvg(`${left}${right}`, 290),
      metrics: [
        { label: 'ΔG‡', value: `${dGs.toFixed(1)} kJ/mol`, color: 'amber' },
        { label: 'k (A = 10¹¹ s⁻¹)', value: k > 1e4 || k < 1e-2 ? k.toExponential(1) : k.toFixed(2), color: 'indigo', small: true },
        { label: 'TS 위치 α = ½(1+ΔG°/λ)', value: a.toFixed(2), color: 'teal' },
        { label: '영역', value: -dG < lam - 2 ? '보통' : -dG > lam + 2 ? '역전' : '장벽 없음', color: -dG > lam + 2 ? 'rose' : 'sky' },
      ],
    };
  },
};
