// ---------------------------------------------------------
// 그래프·식 읽는 법 카드 (모든 실험실 공통)
// "어느 포인트를 봐야 하고, 그게 무엇을 뜻하는지"를 한 카드에 정리합니다.
//
// guide 모양:
//   { axes: ['가로축 …', '세로축 …'],
//     points: [{ n?, title, see, means }],      // n이 있으면 그림 속 같은 번호 핀과 짝
//     eqs: [{ f, terms: [[기호, 뜻], …], read }], // 식과 기호 풀이, 읽는 법
//     theory: '이론 배경 문단' }
// 여러 화면(탭)이 있는 실험실은 guideTabs([{ tab, ...guide }])를 씁니다.
// Tailwind 기본 클래스만 써서 어느 페이지에서나 같은 모양입니다.
// ---------------------------------------------------------

const PIN_FILL = '#F59E0B';

// SVG 속 번호 핀 (그래프 위 볼 곳 표시)
function pin(x, y, n, { dx = 0, dy = 0 } = {}) {
  const cx = x + dx, cy = y + dy;
  const lead = dx || dy ? `<line x1="${x}" y1="${y}" x2="${cx}" y2="${cy}" stroke="${PIN_FILL}" stroke-width="1.3"/>` : '';
  return `<g class="guide-pin">${lead}<circle cx="${cx}" cy="${cy}" r="8.5" fill="${PIN_FILL}" stroke="#fff" stroke-width="2"/><text x="${cx}" y="${cy + 3.6}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${n}</text></g>`;
}

function pinBadge(n) {
  return `<span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-white text-[10.5px] font-extrabold shrink-0 mt-0.5">${n}</span>`;
}

function guideBody(g) {
  const axes = (g.axes || []).map((a) => `<span class="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700">${a}</span>`).join('');
  const points = (g.points || []).map((p, i) => `
    <li class="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/50 border border-amber-100">
      ${p.n ? pinBadge(p.n) : `<span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-700 text-white text-[10.5px] font-extrabold shrink-0 mt-0.5">${i + 1}</span>`}
      <div class="min-w-0 space-y-1">
        <div class="text-[12.5px] font-bold text-slate-900 leading-snug">${p.title}</div>
        ${p.see ? `<div class="text-[11.5px] text-slate-600 leading-relaxed"><span class="font-semibold text-slate-500">보이는 것 ·</span> ${p.see}</div>` : ''}
        ${p.means ? `<div class="text-[11.5px] text-teal-900 leading-relaxed"><span class="font-semibold text-teal-700">뜻 ·</span> ${p.means}</div>` : ''}
      </div>
    </li>`).join('');
  const eqs = (g.eqs || []).map((e) => `
    <div class="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div class="px-3 py-2.5 bg-slate-900 text-teal-100 font-mono-num text-[12px] leading-relaxed overflow-x-auto whitespace-nowrap">${e.f}</div>
      ${e.terms && e.terms.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 px-3 py-2 text-[11px] text-slate-700">${e.terms.map(([s, m]) => `<div class="flex gap-1.5 min-w-0"><span class="font-mono-num font-bold text-teal-800 shrink-0">${s}</span><span class="text-slate-600">${m}</span></div>`).join('')}</div>` : ''}
      ${e.read ? `<div class="px-3 py-2 border-t border-slate-100 text-[11.5px] text-slate-700 leading-relaxed"><span class="font-semibold text-indigo-700">이렇게 읽어요 ·</span> ${e.read}</div>` : ''}
    </div>`).join('');
  return `
    ${axes ? `<div class="flex flex-wrap gap-1.5 mb-3">${axes}</div>` : ''}
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div>
        <div class="text-[11px] font-bold text-amber-700 uppercase tracking-wide mb-2">여기를 보세요</div>
        <ul class="space-y-2">${points}</ul>
      </div>
      <div class="space-y-2.5">
        ${eqs ? `<div class="text-[11px] font-bold text-indigo-700 uppercase tracking-wide">식 읽기</div>${eqs}` : ''}
        ${g.theory ? `<div class="p-3 rounded-xl bg-teal-50/60 border border-teal-100 text-[11.5px] text-slate-700 leading-relaxed"><span class="font-bold text-teal-800">이론 배경 ·</span> ${g.theory}</div>` : ''}
      </div>
    </div>`;
}

const HEAD = (extra = '') => `
  <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
    <div class="flex items-center gap-2">
      <span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
      <span class="text-sm font-bold text-slate-900">그래프·식 읽는 법</span>
      <span class="text-[11px] text-slate-500">어디를 보고, 그게 무슨 뜻인지</span>
    </div>
    ${extra}
  </div>`;

// lab-kit 방 안에서 쓰는 한 장짜리 카드 (핀 숨기기 버튼 포함)
function guideCard(g, { pins = false, pinsOn = true } = {}) {
  if (!g) return '';
  const btn = pins ? `<button type="button" data-role="pins" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${pinsOn ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-white border-slate-200 text-slate-600'}">📍 그림 속 번호 핀 ${pinsOn ? '숨기기' : '보기'}</button>` : '';
  return `<section class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">${HEAD(btn)}${guideBody(g)}</section>`;
}

// 기존 실험실(유기·무기 1~8실)에 붙이는 카드. 화면이 여럿이면 카드 안에서 탭으로 고릅니다.
function mountGuide(host, guides) {
  if (!host || !guides || !guides.length) return;
  const el = document.createElement('section');
  el.className = 'bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm mt-4 sb-guide';
  let cur = 0;
  const draw = () => {
    const tabs = guides.length > 1 ? `<div class="flex flex-wrap gap-1.5">${guides.map((g, i) => `<button type="button" data-gtab="${i}" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${i === cur ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">${g.tab}</button>`).join('')}</div>` : '';
    el.innerHTML = HEAD(tabs) + guideBody(guides[cur]);
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gtab]');
    if (!b) return;
    cur = Number(b.dataset.gtab);
    draw();
  });
  draw();
  host.appendChild(el);
}

export { pin, guideCard, mountGuide };
