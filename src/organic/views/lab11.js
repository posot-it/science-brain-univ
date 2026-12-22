// 제11실 화면 마크업입니다. 실험 4개는 src/organic/sims/ 모듈이고, main.js가 #lab11Room에 공통 실험 키트로 그립니다.
export default `
<!-- =================================================================== -->
<!-- LAB 11: 반응 이론 (공통 실험 키트)                                 -->
<!-- =================================================================== -->
<section id="lab-11" class="lab-section hidden space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
    <div>
      <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700">Lab 11 · Reaction Theory</span>
      <h2 class="text-base sm:text-lg font-extrabold text-slate-900">반응 이론: 열역학으로 속도 읽기</h2>
    </div>
    <span class="text-[11px] text-slate-500">위 탭에서 실험 4개 중 하나를 고르세요 · 프리셋 버튼으로 대표 조건을 바로 불러올 수 있어요</span>
  </div>
  <div id="lab11Room"></div>
</section>
`;
