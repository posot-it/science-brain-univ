// ---------------------------------------------------------
// 「기억 되살리기」 카드 (실험실 맨 위)
// 배운 지 오래되어 까먹은 사람도 실험을 시작하기 전에 핵심을 다시 떠올리게 하는 쉬운 요약입니다.
//
// recap 모양:
//   { big: '한 줄 요약',
//     ideas: ['핵심 1', '핵심 2', ...],        // 쉬운 말 3~4문장
//     picture: '비유 한 문단',                  // 일상 비유 (없어도 됨)
//     terms: [['용어', '쉬운 뜻'], ...],         // 꼭 알아야 할 낱말
//     trap: '자주 헷갈리는 점',                 // (없어도 됨)
//     check: [{ q, a }, ...] }                  // 눌러서 답을 보는 셀프 체크
// Tailwind 기본 클래스만 써서 어느 페이지에서나 같은 모양입니다.
// ---------------------------------------------------------

function recapCard(r) {
  if (!r) return '';
  const ideas = (r.ideas || []).map((s, i) => `
    <li class="flex items-start gap-2.5">
      <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-sky-600 text-white text-[10.5px] font-extrabold shrink-0 mt-0.5">${i + 1}</span>
      <span class="text-[12.5px] text-slate-700 leading-relaxed">${s}</span>
    </li>`).join('');
  const terms = (r.terms || []).map(([t, m]) => `
    <div class="flex gap-2 min-w-0 py-1.5 border-b border-slate-100 last:border-0">
      <span class="text-[12px] font-bold text-sky-800 shrink-0 w-28">${t}</span>
      <span class="text-[11.5px] text-slate-600 leading-relaxed">${m}</span>
    </div>`).join('');
  const checks = (r.check || []).map((c) => `
    <details class="group rounded-xl border border-slate-200 bg-white px-3 py-2">
      <summary class="cursor-pointer list-none flex items-start gap-2 text-[12px] font-semibold text-slate-800">
        <span class="text-sky-600 shrink-0">Q.</span><span class="flex-1">${c.q}</span>
        <span class="text-[10.5px] text-slate-400 shrink-0 group-open:hidden">눌러서 답 보기</span>
      </summary>
      <div class="mt-1.5 pl-5 text-[11.5px] text-teal-900 leading-relaxed">${c.a}</div>
    </details>`).join('');
  return `
    <details open class="sb-recap group/recap bg-gradient-to-br from-sky-50 to-white border border-sky-200 rounded-2xl p-4 sm:p-5 shadow-sm">
      <summary class="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2">
        <span class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-sky-500 inline-block"></span>
          <span class="text-sm font-bold text-slate-900">기억 되살리기</span>
          <span class="text-[11px] text-slate-500">실험 전에 1분 복습</span>
        </span>
        <span class="text-[11px] font-semibold text-sky-700 group-open/recap:hidden">펼치기 ▾</span>
        <span class="text-[11px] font-semibold text-sky-700 hidden group-open/recap:inline">접기 ▴</span>
      </summary>
      <div class="mt-3 space-y-3">
        ${r.big ? `<p class="text-[13.5px] font-bold text-slate-900 leading-relaxed">${r.big}</p>` : ''}
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="space-y-3">
            <ul class="space-y-2">${ideas}</ul>
            ${r.picture ? `<div class="p-3 rounded-xl bg-amber-50 border border-amber-100 text-[11.5px] text-amber-900 leading-relaxed"><span class="font-bold">이렇게 떠올려요 ·</span> ${r.picture}</div>` : ''}
            ${r.trap ? `<div class="p-3 rounded-xl bg-rose-50 border border-rose-100 text-[11.5px] text-rose-900 leading-relaxed"><span class="font-bold">자주 헷갈려요 ·</span> ${r.trap}</div>` : ''}
          </div>
          <div class="space-y-3">
            ${terms ? `<div class="rounded-xl bg-white border border-slate-200 px-3 py-1">${terms}</div>` : ''}
            ${checks ? `<div class="space-y-1.5"><div class="text-[11px] font-bold text-sky-700 uppercase tracking-wide">스스로 확인</div>${checks}</div>` : ''}
          </div>
        </div>
      </div>
    </details>`;
}

// host 안에서 before 요소 앞(없으면 맨 앞)에 카드를 넣습니다.
function mountRecap(host, r, before = null) {
  if (!host || !r) return;
  const box = document.createElement('div');
  box.className = 'mb-4';
  box.innerHTML = recapCard(r);
  host.insertBefore(box, before || host.firstChild);
}

export { recapCard, mountRecap };
