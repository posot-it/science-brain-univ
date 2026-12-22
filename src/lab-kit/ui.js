// ---------------------------------------------------------
// 대학 실험실 공통 조각 (고교 K-science lab-kit과 같은 모양)
// 단원 모듈의 controls(p)가 이 함수들로 HTML을 만들고,
// sim-room.js가 data-k / data-v 속성을 읽어 값을 바꿉니다. (전역 onclick 없음)
// Tailwind 기본 색만 써서 물리화학·유기화학·무기화학 어디서나 같은 모양이 나옵니다.
// ---------------------------------------------------------

const ON = 'border-teal-700 bg-teal-50 text-teal-800';
const OFF = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
const COLS = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

const enc = (v) => encodeURIComponent(JSON.stringify(v));

// 버튼 여러 개 중 하나를 고르는 컨트롤
function choice(key, label, options, current, cols = 3) {
  return `
    <div>
      <label class="block text-xs font-semibold text-slate-700 mb-1.5">${label}</label>
      <div class="grid ${COLS[cols]} gap-1.5">
        ${options.map((o) => `
          <button type="button" data-k="${key}" data-v="${enc(o.value)}" class="py-1.5 px-1.5 rounded-xl border text-[11px] font-semibold leading-snug transition ${current === o.value ? ON : OFF}">${o.label}</button>
        `).join('')}
      </div>
    </div>`;
}

// 슬라이더
function slider(key, label, { min, max, step, value, unit = '', fmt }) {
  const shown = fmt ? fmt(value) : value;
  return `
    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
      <div class="flex justify-between gap-2 text-xs">
        <span class="font-semibold text-slate-700">${label}</span>
        <span data-shown="${key}" class="font-mono-num font-bold text-teal-700 whitespace-nowrap">${shown}${unit ? ` ${unit}` : ''}</span>
      </div>
      <input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${value}" class="w-full accent-teal-700 cursor-pointer" />
    </div>`;
}

// 켜고 끄는 스위치
function toggle(key, label, current) {
  return `
    <button type="button" data-k="${key}" data-v="${enc(!current)}" class="w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition ${current ? ON : OFF}">
      <span>${label}</span><span class="font-mono-num">${current ? 'ON' : 'OFF'}</span>
    </button>`;
}

function note(html, tone = 'slate') {
  const tones = {
    slate: 'bg-slate-50 border-slate-200 text-slate-700',
    teal: 'bg-teal-50/80 border-teal-200 text-teal-900',
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    rose: 'bg-rose-50 border-rose-200 text-rose-900',
  };
  return `<div class="p-3 rounded-xl border text-[11.5px] leading-relaxed ${tones[tone]}">${html}</div>`;
}

const METRIC_COLORS = {
  teal: 'text-teal-700',
  indigo: 'text-indigo-700',
  rose: 'text-pink-700',
  dark: 'text-slate-900',
  amber: 'text-amber-700',
  sky: 'text-sky-700',
};

// 지표 카드 (metric-val은 예측 모드에서 가려집니다)
function metricCards(list) {
  return list.map((m) => `
    <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 min-w-0">
      <div class="text-[11px] text-slate-500 truncate">${m.label}</div>
      <div class="metric-val ${m.small ? 'text-xs' : 'text-sm'} font-bold font-mono-num ${METRIC_COLORS[m.color || 'dark']} transition">${m.value}</div>
    </div>`).join('');
}

// SVG 무대 (viewBox 640×h 기준)
function stageSvg(inner, h = 340) {
  return `<svg viewBox="0 0 640 ${h}" class="w-full h-auto text-slate-700" font-family="Pretendard, 'Noto Sans KR', Inter, sans-serif">${inner}</svg>`;
}

// 선 그래프 축
function axes(x, y, w, h, xLabel, yLabel) {
  return `
    <line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>
    <text x="${x + w}" y="${y + h + 28}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.75">${xLabel}</text>
    <text x="${x - 6}" y="${y - 8}" font-size="11" fill="currentColor" fill-opacity="0.75">${yLabel}</text>`;
}

function polyline(points, color, width = 2.2, dash = '') {
  return `<polyline points="${points.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
}

function text(x, y, s, { size = 11, color = 'currentColor', anchor = 'start', weight = 500, opacity = 1, mono = false } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" fill="${color}" ${opacity < 1 ? `fill-opacity="${opacity}"` : ''} ${mono ? 'font-family="JetBrains Mono, monospace"' : ''}>${s}</text>`;
}

// 화살표 (x1,y1 → x2,y2)
function arrow(x1, y1, x2, y2, color = 'currentColor', width = 1.6) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  const p1 = [x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)];
  const p2 = [x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)];
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/><path d="M${x2} ${y2}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z" fill="${color}"/>`;
}

// 숫자 보기 좋게: 1.23×10⁻⁴
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function sci(v, digits = 2) {
  if (v === 0 || !Number.isFinite(v)) return String(v);
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e < 4) return v.toFixed(Math.max(0, digits - 1 - Math.max(0, e)));
  const m = v / 10 ** e;
  return `${m.toFixed(digits - 1)}×10${String(e).split('').map((c) => SUP[c]).join('')}`;
}

export { choice, slider, toggle, note, metricCards, stageSvg, axes, polyline, text, arrow, sci };
