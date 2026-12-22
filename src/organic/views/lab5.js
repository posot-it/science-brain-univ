// 제5실 화면 마크업입니다. main.js가 페이지의 <main id="labMain">에 넣습니다.
export default `
<!-- =================================================================== -->
<!-- LAB 5: 다단계 역합성 퍼즐 (Retrosynthesis & Multi-Step Synthesis)    -->
<!-- =================================================================== -->
<section id="lab-5" class="lab-section hidden space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
    <div>
      <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700">Lab 05 · Retrosynthetic Analysis &amp; Synthesis</span>
      <h2 class="text-base sm:text-lg font-extrabold text-slate-900">다단계 역합성(Retrosynthesis) 단절 분석 &amp; 시약 조립 퍼즐</h2>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <select id="retroTargetSelect" onchange="loadRetroPuzzle(parseInt(this.value))" class="rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-xs font-bold"></select>
      <button onclick="toggleRetroHint()" class="px-3 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold hover:bg-amber-100">
        💡 합성 등가체(Synthon) 힌트
      </button>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
    <div class="lg:col-span-5 space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-mono text-teal-700 font-bold">TARGET MOLECULE (TM)</span>
          <span id="retroStepBadge" class="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-bold">2단계 합성</span>
        </div>
        <h3 id="retroTitle" class="text-base font-extrabold text-slate-900">목표 분자</h3>
        <p id="retroDesc" class="text-xs text-slate-600 leading-relaxed"></p>
      </div>

      <div id="retroHintBox" class="hidden p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5"></div>

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase">순방향 시약 조립 (출발 물질 → TM)</span>
          <button onclick="resetRetroSteps()" class="text-[11px] font-bold text-rose-600 hover:underline">↺ 초기화</button>
        </div>
        <div id="retroReagentPool" class="grid grid-cols-1 gap-2"></div>
      </div>

      <div id="retroResultBox" class="hidden p-4 rounded-xl border text-xs leading-relaxed"></div>
    </div>

    <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-extrabold text-slate-900">역합성 단절(⇒) 및 순방향 합성 로드맵</h3>
        <span class="text-[11px] font-mono text-slate-500">⇒ : Retrosynthetic Arrow</span>
      </div>

      <div class="bg-slate-50 rounded-2xl border border-slate-200 p-3">
        <svg id="retroSvg" viewBox="0 0 640 266" class="w-full h-auto chem-svg"></svg>
      </div>

      <div class="space-y-2">
        <div class="text-xs font-bold text-slate-500">현재 조립된 합성 경로 (클릭 시 해당 단계 이후 취소)</div>
        <div id="retroTimeline" class="flex flex-wrap items-center gap-2 min-h-[48px] p-3 rounded-xl bg-slate-50 border border-slate-200"></div>
      </div>
    </div>
  </div>

  <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
    <h3 class="text-sm font-extrabold text-slate-900 mb-3">역합성 생각 순서 (모든 퍼즐에 공통)</h3>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs leading-relaxed">
      <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200"><strong class="text-amber-800">1. 목표 분자의 작용기 찾기</strong><br/>OH, C=O, 치환 벤젠처럼 “어떤 반응으로 만들 수 있나”가 정해진 부분을 표시합니다. 탄소 골격(C–C)과 작용기(FG)를 나눠 봐요.</div>
      <div class="p-3 rounded-xl bg-sky-50/70 border border-sky-200"><strong class="text-sky-800">2. 단절(⇒)하기</strong><br/>작용기 바로 옆 결합을 끊어 두 조각(합성 등가체, synthon)으로 나눕니다. 한쪽은 친핵체(δ⁻), 다른 쪽은 친전자체(δ⁺)가 되도록 끊어야 실제 시약이 있어요.</div>
      <div class="p-3 rounded-xl bg-teal-50/70 border border-teal-200"><strong class="text-teal-800">3. 작용기 변환(FGI)으로 다리 놓기</strong><br/>바로 끊기 어려우면 작용기를 바꿔 봅니다. 알코올 ⇐ 케톤(환원), 다이올 ⇐ 알켄(산화), 아민 ⇐ 나이트로(환원)처럼 거꾸로 한 단계씩 갑니다.</div>
      <div class="p-3 rounded-xl bg-rose-50/70 border border-rose-200"><strong class="text-rose-800">4. 순서와 부반응 점검</strong><br/>방향족은 지향성(o/p vs m) 때문에 도입 순서가 결과를 바꿉니다. FC 알킬화 자리옮김, 산성 H가 그리냐르를 망가뜨리는 문제처럼 부반응이 있으면 보호기나 다른 경로를 씁니다.</div>
    </div>
  </div>
</section>
`;
