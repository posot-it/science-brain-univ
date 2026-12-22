// 제3실 화면 마크업입니다. main.js가 페이지의 <main id="labMain">에 넣습니다.
export default `
<!-- =================================================================== -->
<!-- LAB 3: 작용기 변환 & 합성 로드맵 시뮬레이터                         -->
<!-- =================================================================== -->
<section id="lab-3" class="lab-section hidden space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
    <div>
      <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700">Lab 03 · Functional Group Transformations</span>
      <h2 class="text-base sm:text-lg font-extrabold text-slate-900">작용기 변환 &amp; 합성 로드맵 시뮬레이터</h2>
    </div>
    <div class="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
      <button onclick="switchSubTab(3, 'A')" id="sub3-A" class="sub3-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white">3-A. 알켄 친전자성 첨가</button>
      <button onclick="switchSubTab(3, 'B')" id="sub3-B" class="sub3-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600">3-B. 벤젠 EAS 지향성</button>
      <button onclick="switchSubTab(3, 'C')" id="sub3-C" class="sub3-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600">3-C. 카보닐 변환 &amp; 축합</button>
    </div>
  </div>

  <!-- TAB 3-A -->
  <div id="lab3-panel-A" class="sub3-panel grid grid-cols-1 lg:grid-cols-12 gap-6">
    <div class="lg:col-span-4 space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">기준 기질 (Alkene Substrate)</label>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800">
          1-메틸사이클로헥센 (1-Methylcyclohexene)
        </div>
      </div>

      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">첨가 시약 선택 (10종 핵심 반응)</label>
        <select id="alkeneReagent" onchange="updateAlkene()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="hbr">1. HBr (할로젠화 수소 첨가)</option>
          <option value="hbr_roor">2. HBr + ROOR (과산화물 라디칼 첨가)</option>
          <option value="h3o">3. H₃O⁺ / H₂O, H₂SO₄ (산 촉매 수화)</option>
          <option value="bh3">4. ① BH₃·THF  ② H₂O₂, OH⁻ (수소화붕소 첨가-산화)</option>
          <option value="hg">5. ① Hg(OAc)₂, H₂O  ② NaBH₄ (옥시수은화-탈수은화)</option>
          <option value="br2">6. Br₂ / CCl₄ (할로젠 첨가)</option>
          <option value="oso4">7. ① OsO₄  ② NMO / NaHSO₃ (Syn 다이하이드록시화)</option>
          <option value="mcpba">8. mCPBA (에폭시화 반응)</option>
          <option value="o3">9. ① O₃  ② DMS (가오존 분해 · Ozonolysis)</option>
          <option value="h2">10. H₂ / Pd-C (촉매 수소화 반응)</option>
        </select>
      </div>

      <div class="predict-target p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 transition-all">
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-500">위치선택성</span>
          <span id="alkeneRegio" class="font-bold text-teal-800">Markovnikov</span>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-500">입체선택성</span>
          <span id="alkeneStereo" class="font-bold text-sky-800">Syn + Anti 혼합</span>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-500">거울상 이성질체</span>
          <span id="alkeneEnant" class="font-bold text-amber-800">비키랄 단일 생성물</span>
        </div>
        <p id="alkeneMechNote" class="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200"></p>
      </div>
    </div>

    <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm sm:text-base font-extrabold text-slate-900">반응 도식 및 입체화학적 생성물</h3>
        <span id="alkeneProductName" class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">1-Bromo-1-methylcyclohexane</span>
      </div>
      <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4 my-auto">
        <svg id="alkeneSvg" viewBox="0 0 640 200" class="w-full h-auto chem-svg"></svg>
      </div>
      <div id="alkeneSummaryBox" class="mt-3 p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900"></div>
    </div>
  </div>

  <!-- TAB 3-B -->
  <div id="lab3-panel-B" class="sub3-panel hidden grid-cols-1 lg:grid-cols-12 gap-6">
    <div class="lg:col-span-4 space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">1. 기존 치환기 (Substituent, -Y)</label>
        <select id="easGroup" onchange="updateEAS()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="oh">-OH (페놀 · 강한 활성화)</option>
          <option value="nh2">-NH₂ (아닐린 · 강한 활성화)</option>
          <option value="och3">-OCH₃ (아니솔 · 강한 활성화)</option>
          <option value="ch3" selected>-CH₃ (톨루엔 · 약한 활성화)</option>
          <option value="cl">-Cl (클로로벤젠 · 약한 비활성화)</option>
          <option value="br">-Br (브로모벤젠 · 약한 비활성화)</option>
          <option value="coch3">-COCH₃ (아세토페논 · 중간 비활성화)</option>
          <option value="cn">-CN (벤조나이트릴 · 강한 비활성화)</option>
          <option value="so3h">-SO₃H (벤젠설폰산 · 강한 비활성화)</option>
          <option value="no2">-NO₂ (나이트로벤젠 · 강한 비활성화)</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">2. 친전자체 시약 (Electrophile, E⁺)</label>
        <select id="easReagent" onchange="updateEAS()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="nitration">HNO₃ / H₂SO₄ (나이트로화 · -NO₂)</option>
          <option value="bromination">Br₂ / FeBr₃ (브로민화 · -Br)</option>
          <option value="alkylation">CH₃Cl / AlCl₃ (Friedel-Crafts 알킬화)</option>
          <option value="acylation">CH₃COCl / AlCl₃ (Friedel-Crafts 아실화)</option>
        </select>
      </div>

      <div id="easWarning" class="hidden p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed"></div>

      <div class="predict-target p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 transition-all">
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-500">반응성 등급</span>
          <span id="easActivity" class="font-bold text-teal-800">약한 활성화기</span>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-500">지향성 (Orientation)</span>
          <span id="easDirecting" class="font-bold text-sky-800">Ortho / Para 지향성</span>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-500">전자 효과 우세</span>
          <span id="easElectronic" class="font-mono text-amber-800 font-bold">유발(+I) &amp; 초공액</span>
        </div>
        <p id="easExplanation" class="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200"></p>
      </div>
    </div>

    <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm sm:text-base font-extrabold text-slate-900">Ortho / Meta / Para 이성질체 생성 분포 (%)</h3>
        <span class="text-xs font-mono text-slate-500">Arenium Ion (σ-Complex) 안정성</span>
      </div>

      <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4">
        <svg id="easSvg" viewBox="0 0 640 220" class="w-full h-auto chem-svg"></svg>
      </div>

      <div class="grid grid-cols-3 gap-3 mt-4">
        <div class="p-3 rounded-xl bg-teal-50 border border-teal-200 text-center">
          <div class="text-xs font-bold text-teal-800">Ortho (1,2-)</div>
          <div id="easPctO" class="font-mono text-lg font-extrabold text-teal-900 mt-0.5">63%</div>
        </div>
        <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
          <div class="text-xs font-bold text-amber-800">Meta (1,3-)</div>
          <div id="easPctM" class="font-mono text-lg font-extrabold text-amber-900 mt-0.5">3%</div>
        </div>
        <div class="p-3 rounded-xl bg-sky-50 border border-sky-200 text-center">
          <div class="text-xs font-bold text-sky-800">Para (1,4-)</div>
          <div id="easPctP" class="font-mono text-lg font-extrabold text-sky-900 mt-0.5">34%</div>
        </div>
      </div>
        <div class="mt-4 bg-slate-50 rounded-xl border border-slate-200 p-3">
          <svg id="easSigmaSvg" viewBox="0 0 640 330" class="w-full h-auto chem-svg"></svg>
        </div>
        <p class="mt-2 text-[11px] text-slate-500 leading-relaxed">친전자체 E가 붙은 탄소(sp³)를 뺀 다섯 탄소에 양전하가 퍼지는데, 그 위치는 항상 E 자리에서 오르토·파라입니다. 양전하가 치환기 탄소(맨 위)에 오는 공명 구조가 있는지, 그 구조가 안정한지(초록) 불안정한지(빨강)를 보면 지향성이 풀립니다.</p>
    </div>
  </div>

  <!-- TAB 3-C -->
  <div id="lab3-panel-C" class="sub3-panel hidden grid-cols-1 lg:grid-cols-12 gap-6">
    <div class="lg:col-span-4 space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">1. 카보닐 출발 물질 (Substrate)</label>
        <select id="carbSubstrate" onchange="updateCarbonyl()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="aldehyde">알데하이드 (Propanal, R-CHO)</option>
          <option value="ketone">케톤 (Acetone, R₂C=O)</option>
          <option value="acid">카복실산 (Propanoic acid, R-COOH)</option>
          <option value="ester">에스터 (Ethyl acetate, R-COOR')</option>
          <option value="acyl">산염화물 (Acetyl chloride, R-COCl)</option>
        </select>
      </div>

      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase mb-1.5">2. 반응 시약 (Reagent)</label>
        <select id="carbReagent" onchange="updateCarbonyl()" class="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-semibold">
          <option value="nabh4">NaBH₄ / MeOH (온화한 수소화물 환원)</option>
          <option value="lialh4">① LiAlH₄  ② H₃O⁺ (강력한 환원)</option>
          <option value="dibal">① DIBAL-H (-78°C)  ② H₂O (부분 환원)</option>
          <option value="grignard">① CH₃MgBr (과량)  ② H₃O⁺ (Grignard 첨가)</option>
          <option value="pcc">PCC / CH₂Cl₂ (무수 산화)</option>
          <option value="jones">Jones 시약 (CrO₃, H₂SO₄, H₂O)</option>
          <option value="aldol">NaOH / H₂O 또는 LDA (Aldol 축합)</option>
          <option value="claisen">① NaOEt / EtOH  ② H₃O⁺ (Claisen 축합)</option>
        </select>
      </div>

      <div class="predict-target p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 transition-all">
        <div class="text-xs text-slate-500">반응 유형 (Reaction Type)</div>
        <div id="carbType" class="text-sm font-extrabold text-teal-800">친핵성 첨가</div>
        <p id="carbDesc" class="text-xs text-slate-600 leading-relaxed pt-1"></p>
      </div>
    </div>

    <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm sm:text-base font-extrabold text-slate-900">카보닐 반응 경로 &amp; 핵심 중간체 도식</h3>
        <span id="carbProductTag" class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">1° 알코올 생성</span>
      </div>
      <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4 my-auto">
        <svg id="carbSvg" viewBox="0 0 640 220" class="w-full h-auto chem-svg"></svg>
      </div>
      <div id="carbMechTip" class="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"></div>
    </div>
  </div>
</section>
`;
