// ---------------------------------------------------------
// 「장비 구조와 작동 원리」 카드
// 실제 장비의 단면 그림에서 부품을 누르면 그 부품의 역할 · 작동 원리 · 식 · 실전 주의점을 보여 줍니다.
//
// 모듈 meta.instrument 모양:
//   { name: '장비 이름', h?: 그림 높이(기본 240),
//     draw(p) → SVG 내용 (부품은 <g data-part="id">로 감쌈, viewBox 640 × h),
//     parts: [{ id, name, at: [x, y] (번호 위치), role, how, eq?, tip? }],
//     steps: ['신호가 만들어지는 순서', ...] }
// ---------------------------------------------------------

function badge(x, y, n, on) {
  return `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="8.5" fill="${on ? '#F59E0B' : '#0F766E'}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${n}</text></g>`;
}

function instrumentCard(inst, p, sel) {
  if (!inst) return '';
  const h = inst.h || 240;
  const cur = inst.parts.find((pt) => pt.id === sel) || inst.parts[0];
  const badges = inst.parts.map((pt, i) => badge(pt.at[0], pt.at[1], i + 1, pt.id === cur.id)).join('');
  const chips = inst.parts.map((pt, i) => `
    <button type="button" data-part="${pt.id}" class="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold border transition ${pt.id === cur.id ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}">
      <span class="inline-flex items-center justify-center w-4 h-4 rounded-full ${pt.id === cur.id ? 'bg-amber-500' : 'bg-teal-700'} text-white text-[9.5px] font-extrabold">${i + 1}</span>${pt.name}
    </button>`).join('');
  const steps = (inst.steps || []).map((s, i) => `
    <li class="flex items-start gap-2"><span class="font-mono-num text-[10.5px] font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5 shrink-0">${i + 1}</span><span>${s}</span></li>`).join('');
  return `
  <section class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm" data-role="instrument-card">
    <div class="flex flex-wrap items-baseline justify-between gap-2 mb-3">
      <div class="flex items-center gap-2 text-sm font-bold text-slate-900">
        <span class="w-2 h-2 rounded-full bg-indigo-600 inline-block"></span> 장비 구조와 작동 원리
        <span class="text-[11px] font-medium text-slate-500">${inst.name} · 그림의 부품이나 번호를 눌러 보세요</span>
      </div>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 min-w-0 space-y-2">
        <div class="rounded-xl border border-slate-200 bg-slate-50/60 p-2" data-role="inst-stage">
          <svg viewBox="0 0 640 ${h}" class="w-full h-auto" font-family="Pretendard, 'Noto Sans KR', sans-serif">${inst.draw(p)}${badges}</svg>
        </div>
        <div class="flex flex-wrap gap-1.5">${chips}</div>
      </div>
      <div class="lg:col-span-5 min-w-0 space-y-2.5">
        <div class="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
          <div class="text-[13px] font-bold text-slate-900 leading-snug">${cur.name}</div>
          <div class="mt-2 text-[12px] text-slate-700 leading-relaxed"><span class="font-semibold text-indigo-700">역할 ·</span> ${cur.role}</div>
          <div class="mt-1.5 text-[12px] text-slate-700 leading-relaxed"><span class="font-semibold text-teal-700">작동 원리 ·</span> ${cur.how}</div>
          ${cur.eq ? `<div class="mt-2 px-3 py-2 rounded-lg bg-slate-900 text-teal-100 font-mono-num text-[11.5px] leading-relaxed overflow-x-auto whitespace-nowrap">${cur.eq}</div>` : ''}
          ${cur.tip ? `<div class="mt-2 text-[11.5px] text-amber-900 leading-relaxed"><span class="font-semibold">실전 주의 ·</span> ${cur.tip}</div>` : ''}
        </div>
        ${steps ? `<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[12px] font-bold text-slate-800 mb-2">신호가 만들어지는 순서</div>
          <ol class="space-y-1.5 text-[11.5px] text-slate-700 leading-relaxed">${steps}</ol>
        </div>` : ''}
      </div>
    </div>
  </section>`;
}

// 고른 부품만 또렷하게, 나머지는 살짝 흐리게
function applyPartFocus(host, sel) {
  host.querySelectorAll('[data-role="inst-stage"] g[data-part]').forEach((g) => {
    const on = g.dataset.part === sel;
    g.style.cursor = 'pointer';
    g.style.opacity = on ? '1' : '0.72';
    g.style.filter = on ? 'drop-shadow(0 0 3px rgba(245,158,11,0.9))' : '';
  });
}

export { instrumentCard, applyPartFocus };
