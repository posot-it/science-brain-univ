// 제2실 화면 마크업입니다. main.js가 페이지의 <main id="labMain">에 넣습니다.
export default `
<!-- =================================================================== -->
<!-- LAB 2: 반응 메커니즘 & 인명 반응 마스터 도감                        -->
<!-- =================================================================== -->
<section id="lab-2" class="lab-section hidden space-y-5">
  <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
    <div>
      <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700">Lab 02 · Substitution/Elimination &amp; Named Reactions</span>
      <h2 class="text-base sm:text-lg font-extrabold text-slate-900">치환·제거 경쟁 반응 &amp; 핵심 인명 반응 도감</h2>
    </div>
    <div class="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
      <button onclick="switchSubTab(2, 'A')" id="sub2-A" class="sub2-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white">2-A. S<sub>N</sub>2 / E2 / S<sub>N</sub>1 / E1 경쟁</button>
      <button onclick="switchSubTab(2, 'B')" id="sub2-B" class="sub2-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600">2-B. 인명 반응 마스터 도감 (14종)</button>
    </div>
  </div>

  <!-- TAB 2-A -->
  <div id="lab2-panel-A" class="sub2-panel grid grid-cols-1 lg:grid-cols-12 gap-6">
    <div class="lg:col-span-4 space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">1. 할로젠화 알킬 기질 (Substrate)</label>
        <select id="rxnSubstrate" onchange="updateReactionLab()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="methyl">메틸 할라이드 (CH₃Br · 0°)</option>
          <option value="primary">1차 (1° · 1-Bromopropane)</option>
          <option value="secondary" selected>2차 (2° · 2-Bromobutane)</option>
          <option value="tertiary">3차 (3° · tert-Butyl bromide)</option>
          <option value="benzylic">벤질릭 2차 (1-Bromo-1-phenylethane)</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">2. 시약 · 친핵체 / 염기 (Nu⁻ / Base)</label>
        <select id="rxnReagent" onchange="updateReactionLab()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="naoh">NaOH (강한 염기 / 강한 친핵체)</option>
          <option value="naoet" selected>NaOEt (강한 염기 / 비입체장애 친핵체)</option>
          <option value="kotbu">KOtBu (입체장애 강염기 · Bulky Base)</option>
          <option value="nacn">NaCN / NaN₃ (약염기 / 우수한 친핵체)</option>
          <option value="nash">NaSH / NaSR (약염기 / 매우 강한 친핵체)</option>
          <option value="solvolysis">H₂O / EtOH, 가열 (약염기 · 약한 친핵체)</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">3. 용매 조건 (Solvent Effect)</label>
        <select id="rxnSolvent" onchange="updateReactionLab()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="aprotic" selected>극성 비양성자성 (DMSO, Acetone, DMF)</option>
          <option value="protic">극성 양성자성 (EtOH, MeOH, H₂O)</option>
        </select>
      </div>

      <div class="predict-target p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500">경로 경쟁 예측 분포</span>
          <span id="rxnMajorBadge" class="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-teal-700 text-white">주반응: E2</span>
        </div>

        <div class="space-y-2 text-xs">
          <div>
            <div class="flex justify-between mb-0.5"><span class="font-bold text-teal-800">S<sub>N</sub>2 (이분자 친핵성 치환)</span><span id="pctSN2" class="font-mono font-bold">0%</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div id="barSN2" class="h-full bg-teal-700 transition-all duration-300" style="width:0%"></div></div>
          </div>
          <div>
            <div class="flex justify-between mb-0.5"><span class="font-bold text-sky-800">E2 (이분자 제거)</span><span id="pctE2" class="font-mono font-bold">0%</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div id="barE2" class="h-full bg-sky-600 transition-all duration-300" style="width:0%"></div></div>
          </div>
          <div>
            <div class="flex justify-between mb-0.5"><span class="font-bold text-amber-800">S<sub>N</sub>1 (일분자 친핵성 치환)</span><span id="pctSN1" class="font-mono font-bold">0%</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div id="barSN1" class="h-full bg-amber-500 transition-all duration-300" style="width:0%"></div></div>
          </div>
          <div>
            <div class="flex justify-between mb-0.5"><span class="font-bold text-rose-800">E1 (일분자 제거)</span><span id="pctE1" class="font-mono font-bold">0%</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div id="barE1" class="h-full bg-rose-500 transition-all duration-300" style="width:0%"></div></div>
          </div>
        </div>

        <p id="rxnRationale" class="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200"></p>
      </div>
    </div>

    <div class="lg:col-span-8 space-y-5">
      <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">굽은 화살표 메커니즘 (Curved-Arrow Electron Flow)</h3>
            <p class="text-xs text-slate-500">전자쌍 이동 단계와 입체/위치 선택성을 확인하세요.</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button onclick="setMechStep(0)" id="stepBtn0" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white">Step 1</button>
            <button onclick="setMechStep(1)" id="stepBtn1" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-600">Step 2</button>
            <button onclick="playMechSteps()" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white">▶ 단계 재생</button>
          </div>
        </div>

        <div class="bg-slate-50 rounded-xl border border-slate-200 p-3">
          <svg id="mechSvg" viewBox="0 0 640 190" class="w-full h-auto chem-svg"></svg>
        </div>
        <div id="mechStepDesc" class="mt-3 p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 font-medium"></div>
      </div>

      <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-extrabold text-slate-900">반응 좌표 에너지 도표 (Reaction Coordinate Diagram)</h3>
          <span id="energyDiagramType" class="text-xs font-mono text-teal-700 font-bold">1단계 협동 반응 (1 TS)</span>
        </div>
        <svg id="rxnEnergySvg" viewBox="0 0 640 210" class="w-full h-auto chem-svg"></svg>
        <p class="mt-2 text-[11px] text-slate-500 leading-relaxed">진한 실선이 주반응, 점선이 경쟁 경로입니다. 생성물 비율은 장벽(ΔG‡) 차이로 정해져요: 비율 = e^(ΔΔG‡/RT). 상온에서 장벽이 약 5.7 kJ/mol 낮으면 10배 더 빨라집니다.</p>
      </div>

      <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-extrabold text-slate-900">판단 흐름도: 기질 → 시약 → 용매 → 주반응</h3>
          <span class="text-[11px] text-slate-500">지금 고른 길이 진하게 표시돼요</span>
        </div>
        <svg id="rxnFlowSvg" viewBox="0 0 640 200" class="w-full h-auto chem-svg"></svg>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 text-xs leading-relaxed">
          <div class="p-3 rounded-xl bg-teal-50/70 border border-teal-200"><strong class="text-teal-800">① 기질:</strong> 탄소 둘레가 붐빌수록(메틸 → 3차) 뒤쪽 공격(SN2)이 막히고, 대신 탄소양이온이 안정해져(3차·벤질릭) SN1/E1이 쉬워집니다.</div>
          <div class="p-3 rounded-xl bg-sky-50/70 border border-sky-200"><strong class="text-sky-800">② 시약:</strong> 염기성은 H⁺를 뺏는 힘(제거), 친핵성은 탄소를 공격하는 힘(치환)입니다. CN⁻·RS⁻는 약염기지만 친핵성이 커서 SN2, tBuO⁻는 너무 커서 탄소에 못 가고 H만 떼어 E2.</div>
          <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200"><strong class="text-amber-800">③ 용매:</strong> 양성자성 용매(물·알코올)는 음이온을 수소결합으로 감싸 친핵성을 줄이고, 이탈기와 양이온은 안정화해 SN1/E1을 돕습니다. 비양성자성(DMSO, 아세톤)은 음이온을 “벌거벗겨” SN2를 빠르게 해요.</div>
          <div class="p-3 rounded-xl bg-rose-50/70 border border-rose-200"><strong class="text-rose-800">④ 온도·이탈기:</strong> 제거는 분자 수가 늘어 엔트로피가 유리하므로 가열할수록 E가 늘어납니다. 이탈기는 짝염기가 약할수록 좋아요: I⁻ > Br⁻ > Cl⁻ ≫ F⁻, OH⁻는 그대로는 안 떨어집니다.</div>
        </div>
      </div>
    </div>
  </div>

  <!-- TAB 2-B: 인명 반응 도감 -->
  <div id="lab2-panel-B" class="sub2-panel hidden grid-cols-1 lg:grid-cols-12 gap-6">
    <div class="lg:col-span-4 space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">인명 반응 검색</label>
        <input type="text" id="namedSearchInput" oninput="filterNamedReactions()" placeholder="예: 알돌, 스즈키, 미쓰노부, Pd, Diels..."
          class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-xs font-semibold focus:outline-none focus:border-teal-700" />
      </div>

      <div class="flex flex-wrap gap-1.5" id="namedCategoryFilters">
        <button onclick="setNamedCategory('all')" data-cat="all" class="named-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-700 text-white">전체 (14)</button>
        <button onclick="setNamedCategory('cc')" data-cat="cc" class="named-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">C–C 결합</button>
        <button onclick="setNamedCategory('pd')" data-cat="pd" class="named-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">Pd 짝지음</button>
        <button onclick="setNamedCategory('fg')" data-cat="fg" class="named-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">작용기 변환</button>
        <button onclick="setNamedCategory('cyc')" data-cat="cyc" class="named-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">고리화</button>
      </div>

      <div id="namedReactionList" class="space-y-2 max-h-[500px] overflow-y-auto pr-1"></div>
    </div>

    <div class="lg:col-span-8 space-y-5">
      <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span id="nrCategoryBadge" class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">C–C 결합 형성</span>
              <span id="nrInventorBadge" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">발명자 · 연도</span>
            </div>
            <h3 id="nrTitle" class="text-lg font-extrabold text-slate-900">반응명</h3>
            <p id="nrSubtitle" class="text-xs text-slate-500 mt-0.5">핵심 변환 요약</p>
          </div>
          <div class="text-right">
            <span class="text-[11px] text-slate-400 block">핵심 시약 · 촉매</span>
            <span id="nrReagentTag" class="font-mono text-xs font-bold text-teal-700">시약 표기</span>
          </div>
        </div>

        <div class="bg-slate-50 rounded-2xl border border-slate-200 p-3">
          <svg id="nrSvg" viewBox="0 0 680 200" class="w-full h-auto chem-svg"></svg>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200">
            <div class="text-[11px] font-bold text-teal-800 uppercase mb-1">위치선택성 (Regioselectivity)</div>
            <p id="nrRegio" class="text-xs text-slate-700 leading-relaxed"></p>
          </div>
          <div class="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
            <div class="text-[11px] font-bold text-sky-800 uppercase mb-1">입체선택성 (Stereoselectivity)</div>
            <p id="nrStereo" class="text-xs text-slate-700 leading-relaxed"></p>
          </div>
        </div>
      </div>

      <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900 mb-2.5">단계별 핵심 메커니즘</h4>
          <div id="nrStepsList" class="space-y-2"></div>
        </div>
        <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
          <strong>🧪 실험실 실전 팁 &amp; 부반응 주의사항:</strong>
          <span id="nrLabTip"></span>
        </div>
      </div>
    </div>
  </div>
</section>
`;
