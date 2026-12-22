// -------------------------------------------------------------------------
// 2-A. SN2 / E2 / SN1 / E1 경쟁 & 에너지 도표
// -------------------------------------------------------------------------
let currentRxnData = { major: 'E2', isStepwise: false, steps: [] };

function updateReactionLab() {
  const sub = document.getElementById('rxnSubstrate').value;
  const reag = document.getElementById('rxnReagent').value;
  const solv = document.getElementById('rxnSolvent').value;

  let sn2 = 0, e2 = 0, sn1 = 0, e1 = 0, rationale = '';
  if (sub === 'methyl') {
    if (reag === 'solvolysis') { sn2 = 10; rationale = '메틸 할라이드는 β-수소가 없어 제거 반응이 불가능하며 SN1 양이온도 불안정합니다.'; }
    else { sn2 = 100; rationale = '입체 장애가 없는 메틸 기질이므로 100% SN2 배면 공격으로 진행됩니다.'; }
  } else if (sub === 'primary') {
    if (reag === 'kotbu') { e2 = 92; sn2 = 8; rationale = '부피가 큰 염기(KOtBu)는 입체 장애로 탄소 공격이 어려워 E2 제거(Hofmann 알켄)가 우세합니다.'; }
    else if (reag === 'solvolysis') { sn2 = 60; sn1 = 20; e1 = 20; rationale = '1차 탄소양이온이 불안정하므로 가용매 분해 시 느린 SN2가 주로 일어납니다.'; }
    else { sn2 = 95; e2 = 5; rationale = '1차 기질 + 비입체장애 강친핵체 조합은 전형적인 SN2 우세 조건입니다.'; }
  } else if (sub === 'secondary') {
    if (reag === 'kotbu' || reag === 'naoh' || reag === 'naoet') {
      e2 = solv === 'protic' ? 85 : 75; sn2 = 100 - e2;
      rationale = '2차 기질에 강한 염기(RO⁻, OH⁻)를 쓰면 SN2보다 E2 제거(Zaitsev 알켄)가 우세해집니다.';
    } else if (reag === 'nacn' || reag === 'nash') {
      sn2 = solv === 'aprotic' ? 95 : 80; e2 = 100 - sn2;
      rationale = '약염기이면서 우수한 친핵체(CN⁻, RS⁻)는 극성 비양성자성 용매에서 SN2 입체 반전을 일으킵니다.';
    } else {
      sn1 = 65; e1 = 35;
      rationale = '약염기·극성 양성자성 용매 가열 조건에서는 이온화를 거쳐 SN1/E1 경쟁 반응이 일어납니다.';
    }
  } else if (sub === 'tertiary') {
    if (reag === 'solvolysis') { sn1 = 70; e1 = 30; rationale = '안정한 3차 탄소양이온이 쉽게 생성되므로 가용매 분해(SN1 + E1)가 진행됩니다.'; }
    else { e2 = 100; rationale = '3차 기질은 입체 장애로 SN2가 불가능하며 염기 존재 시 즉각 E2 제거 반응만 일어납니다.'; }
  } else {
    if (reag === 'solvolysis') { sn1 = 80; e1 = 20; rationale = '공명 안정화된 벤질릭 탄소양이온 덕분에 SN1 라세미화 치환이 빠르게 진행됩니다.'; }
    else if (reag === 'kotbu' || reag === 'naoet') { e2 = 85; sn2 = 15; rationale = '강염기 조건에서는 공액 스티렌 유도체를 형성하는 E2가 우세합니다.'; }
    else { sn2 = 90; sn1 = 10; rationale = '우수한 친핵체 + 비양성자성 용매에서 벤질릭 위치의 빠른 SN2 치환이 일어납니다.'; }
  }

  const scores = { SN2: sn2, E2: e2, SN1: sn1, E1: e1 };
  const major = Object.keys(scores).reduce((a, b) => (scores[a] > scores[b] ? a : b));
  const isStepwise = major === 'SN1' || major === 'E1';

  document.getElementById('rxnMajorBadge').textContent = `주반응: ${major}`;
  ['SN2', 'E2', 'SN1', 'E1'].forEach((k) => {
    document.getElementById(`pct${k}`).textContent = `${scores[k]}%`;
    document.getElementById(`bar${k}`).style.width = `${scores[k]}%`;
  });
  document.getElementById('rxnRationale').textContent = rationale;
  document.getElementById('energyDiagramType').textContent = isStepwise
    ? '2단계 다단계 반응 (2 TS + R⁺ 중간체)'
    : '1단계 협동 반응 (Concerted · 1 TS)';

  const stepMap = {
    SN2: ['Step 1 (협동 배면 공격): 친핵체(Nu⁻)가 C–Br 결합의 180° 반대편(σ*)을 공격하며 동시에 Br⁻가 이탈합니다.', 'Step 2 (입체 반전 완료): 입체 배열이 우산처럼 뒤집힌(Walden 반전) 치환 생성물이 완성됩니다.'],
    E2: ['Step 1 (안티-동평면 제거): 염기(B⁻)가 이탈기와 180° 안티 관계인 β-수소를 떼어내며 C=C 결합이 형성됩니다.', 'Step 2 (알켄 생성 완료): 더 많이 치환된 Zaitsev 알켄과 H–B, Br⁻가 생성됩니다.'],
    SN1: ['Step 1 (속도 결정 단계 · 이온화): C–Br 결합이 자발적으로 끊어져 평면 sp² 탄소양이온(R⁺)이 형성됩니다.', 'Step 2 (양면 친핵성 공격): 친핵체가 평면 R⁺ 양쪽 면을 동일 확률로 공격해 라세미 혼합물을 만듭니다.'],
    E1: ['Step 1 (속도 결정 단계 · 이온화): 이탈기가 먼저 떨어져 나가 탄소양이온 중간체를 형성합니다.', 'Step 2 (β-탈양성자화): 약염기가 인접 β-수소를 제거해 알켄 이중결합을 완성합니다.']
  };

  currentRxnData = { major, isStepwise, steps: stepMap[major], scores, sub, reag, solv };
  setMechStep(0);
  renderRxnEnergySvg();
  renderRxnFlowSvg();
}

function setMechStep(idx) {
  document.getElementById('stepBtn0').className = idx === 0 ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white' : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-600';
  document.getElementById('stepBtn1').className = idx === 1 ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white' : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-600';
  document.getElementById('mechStepDesc').textContent = currentRxnData.steps[idx] || '';

  const svg = document.getElementById('mechSvg');
  const m = currentRxnData.major;
  let molSvg = '';

  if (m === 'SN2') {
    molSvg = idx === 0
      ? `
            <text x="320" y="22" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F766E">SN2 Step 1: 180° 배면 공격(Backside Attack) &amp; 동시 이탈</text>
            <!-- 친핵체 및 비공유 전자쌍 -->
            <text x="125" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#0369A1">:Nu⁻</text>
            <!-- 중심 탄소 & 입체 결합 -->
            <text x="275" y="106" text-anchor="middle" font-size="16" font-weight="800" fill="#0F172A">C</text>
            <line x1="275" y1="86" x2="275" y2="44" stroke="#0F172A" stroke-width="2.5" />
            <text x="275" y="37" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">R₁</text>
            <polygon points="266,114 238,148 250,154" fill="#0F172A" />
            <text x="234" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">R₂</text>
            <line x1="283" y1="115" x2="305" y2="148" stroke="#64748B" stroke-width="3" stroke-dasharray="3,3" />
            <text x="312" y="165" text-anchor="middle" font-size="11.5" font-weight="700" fill="#64748B">R₃</text>
            <!-- 이탈기 Br -->
            <line x1="292" y1="100" x2="375" y2="100" stroke="#0F172A" stroke-width="3" />
            <text x="395" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#E11D48">Br</text>
            <!-- 굽은 화살표 1: Nu -> C -->
            <path d="M 148 94 Q 205 55 256 92" fill="none" stroke="#E11D48" stroke-width="2.5" />
            <polygon points="261,95 250,94 256,86" fill="#E11D48" />
            <!-- 굽은 화살표 2: C-Br -> Br -->
            <path d="M 332 98 Q 360 66 390 88" fill="none" stroke="#E11D48" stroke-width="2.5" />
            <polygon points="394,91 383,90 389,82" fill="#E11D48" />
            <text x="515" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#B45309">[δ⁻Nu ··· C ··· Brδ⁻]‡</text>
            <text x="515" y="114" text-anchor="middle" font-size="10" fill="#64748B">삼각쌍뿔형 전이상태</text>
          `
      : `
            <text x="320" y="22" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F766E">SN2 Step 2: Walden 입체 배열 반전(Inversion) 완료</text>
            <text x="195" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#0369A1">Nu</text>
            <line x1="214" y1="100" x2="290" y2="100" stroke="#0369A1" stroke-width="3" />
            <text x="308" y="106" text-anchor="middle" font-size="16" font-weight="800" fill="#0F172A">C</text>
            <line x1="308" y1="86" x2="308" y2="44" stroke="#0F172A" stroke-width="2.5" />
            <text x="308" y="37" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">R₁</text>
            <polygon points="318,114 348,148 336,154" fill="#0F172A" />
            <text x="352" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">R₂</text>
            <line x1="302" y1="115" x2="280" y2="148" stroke="#64748B" stroke-width="3" stroke-dasharray="3,3" />
            <text x="274" y="165" text-anchor="middle" font-size="11.5" font-weight="700" fill="#64748B">R₃</text>
            <text x="455" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#E11D48">+  :Br:⁻</text>
          `;
  } else if (m === 'E2') {
    molSvg = idx === 0
      ? `
            <text x="320" y="22" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0369A1">E2 Step 1: 안티-동평면(Anti-Periplanar) 동시 제거</text>
            <text x="130" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#0369A1">:B⁻</text>
            <text x="235" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#0F766E">H</text>
            <line x1="235" y1="60" x2="235" y2="96" stroke="#0F766E" stroke-width="2.5" />
            <text x="235" y="114" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">Cβ</text>
            <line x1="252" y1="108" x2="348" y2="108" stroke="#0F172A" stroke-width="3" />
            <text x="365" y="114" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">Cα</text>
            <line x1="365" y1="122" x2="365" y2="158" stroke="#E11D48" stroke-width="2.5" />
            <text x="365" y="175" text-anchor="middle" font-size="15" font-weight="800" fill="#E11D48">Br</text>
            <!-- 굽은 화살표 3개 -->
            <path d="M 148 54 Q 185 32 222 48" fill="none" stroke="#E11D48" stroke-width="2.3" />
            <polygon points="226,50 216,50 220,42" fill="#E11D48" />
            <path d="M 238 80 Q 272 78 296 102" fill="none" stroke="#E11D48" stroke-width="2.3" />
            <polygon points="300,105 290,102 296,96" fill="#E11D48" />
            <path d="M 368 136 Q 395 152 380 168" fill="none" stroke="#E11D48" stroke-width="2.3" />
            <polygon points="377,171 380,161 387,167" fill="#E11D48" />
            <text x="515" y="106" text-anchor="middle" font-size="11" font-weight="700" fill="#0369A1">H와 Br이 180° 반대편(Anti)</text>
          `
      : `
            <text x="320" y="22" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0369A1">E2 Step 2: Zaitsev 알켄 이중결합 완성</text>
            <text x="235" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#0F172A">R₂C</text>
            <line x1="258" y1="101" x2="322" y2="101" stroke="#0F766E" stroke-width="3" />
            <line x1="258" y1="109" x2="322" y2="109" stroke="#0F766E" stroke-width="3" />
            <text x="345" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#0F172A">CR₂</text>
            <text x="465" y="110" text-anchor="middle" font-size="14" font-weight="800" fill="#475569">+  H–B  +  :Br:⁻</text>
          `;
  } else {
    molSvg = idx === 0
      ? `
            <text x="320" y="22" text-anchor="middle" font-size="11.5" font-weight="800" fill="#B45309">${m} Step 1 (RDS): 자발적 이온화 → 평면 sp² 탄소양이온</text>
            <text x="180" y="110" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">R₃C—Br</text>
            <path d="M 192 98 Q 212 72 226 94" fill="none" stroke="#E11D48" stroke-width="2.4" />
            <polygon points="228,98 219,93 226,88" fill="#E11D48" />
            <line x1="255" y1="105" x2="335" y2="105" stroke="#B45309" stroke-width="2.5" />
            <polygon points="341,105 329,99 329,111" fill="#B45309" />
            <text x="445" y="110" text-anchor="middle" font-size="15" font-weight="800" fill="#B45309">R₃C⁺ (평면)  +  :Br:⁻</text>
          `
      : `
            <text x="320" y="22" text-anchor="middle" font-size="11.5" font-weight="800" fill="#B45309">${m} Step 2: ${m === 'SN1' ? '양면 친핵 공격 (라세미화)' : 'β-수소 탈양성자화 (알켄)'}</text>
            <text x="195" y="110" text-anchor="middle" font-size="15" font-weight="800" fill="#B45309">${m === 'SN1' ? 'R₃C⁺  +  :Nu–H' : 'R₂C⁺–CH₂–H  +  :Solv'}</text>
            <path d="M 248 96 Q 215 70 185 94" fill="none" stroke="#E11D48" stroke-width="2.4" />
            <polygon points="181,97 185,87 191,94" fill="#E11D48" />
            <line x1="295" y1="105" x2="365" y2="105" stroke="#0F766E" stroke-width="2.5" />
            <polygon points="371,105 359,99 359,111" fill="#0F766E" />
            <text x="485" y="110" text-anchor="middle" font-size="14" font-weight="800" fill="#0F766E">${m === 'SN1' ? '(R) + (S) 라세미체' : 'R₂C=CH₂ + H–Solv⁺'}</text>
          `;
  }
  svg.innerHTML = molSvg;
}

function playMechSteps() {
  setMechStep(0);
  setTimeout(() => setMechStep(1), 900);
}

const PATH_COL = { SN2: '#0F766E', E2: '#0284C7', SN1: '#D97706', E1: '#E11D48' };

// 반응 좌표 에너지 도표: 경로마다 장벽을 그리고, 비율에서 장벽 차이 ΔΔG‡ = RT ln(주/부)를 계산해 보여 줍니다.
function renderRxnEnergySvg() {
  const svg = document.getElementById('rxnEnergySvg');
  const { scores, major } = currentRxnData;
  const RT = 2.479; // kJ/mol (298 K)
  const PX = 5.5; // 1 kJ/mol 당 픽셀
  const yR = 150, base = 80; // 반응물 높이, 주경로 장벽 픽셀
  const live = Object.keys(scores).filter((k) => scores[k] > 0);
  const pMaj = scores[major];
  const dd = (k) => RT * Math.log(pMaj / Math.max(1, scores[k]));
  const tsY = (k) => yR - base - Math.min(36, dd(k) * PX);
  const prodY = { SN2: 176, SN1: 176, E2: 160, E1: 160 };
  const path = (k) => {
    const ty = tsY(k), py = prodY[k];
    if (k === 'SN2' || k === 'E2') return `M70 ${yR} L110 ${yR} C190 ${yR} 230 ${ty} 300 ${ty} C370 ${ty} 420 ${py} 500 ${py} L580 ${py}`;
    const iy = ty + 52, t2 = iy - 26;
    return `M70 ${yR} L110 ${yR} C160 ${yR} 180 ${ty} 220 ${ty} C260 ${ty} 280 ${iy} 320 ${iy} C350 ${iy} 370 ${t2} 395 ${t2} C425 ${t2} 450 ${py} 500 ${py} L580 ${py}`;
  };
  const order = live.sort((a, b) => (a === major ? 1 : b === major ? -1 : 0));
  const curves = order.map((k) => `<path d="${path(k)}" fill="none" stroke="${PATH_COL[k]}" stroke-width="${k === major ? 3.2 : 1.8}" ${k === major ? '' : 'stroke-dasharray="5 4" stroke-opacity="0.8"'}/>`).join('');
  const tags = order.map((k, i) => {
    const x = k === 'SN2' || k === 'E2' ? 300 : 220;
    return `<text x="${x + (i % 2 ? 26 : -26)}" y="${tsY(k) - 8}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${PATH_COL[k]}">${k}‡ ${scores[k]}%</text>`;
  }).join('');
  const mx = major === 'SN2' || major === 'E2' ? 300 : 220;
  const ty = tsY(major);
  const minors = live.filter((k) => k !== major);
  const runner = minors.sort((a, b) => scores[b] - scores[a])[0];
  const ddTxt = runner ? `ΔΔG‡(${major} vs ${runner}) = RT ln(${pMaj}/${scores[runner]}) ≈ ${dd(runner).toFixed(1)} kJ/mol` : '경쟁 경로 없음 (한 경로만 가능)';
  const inter = (major === 'SN1' || major === 'E1') ? `<text x="320" y="${ty + 70}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#B45309">R⁺ 중간체 (골짜기)</text>` : '';
  svg.innerHTML = `
    <line x1="50" y1="14" x2="50" y2="190" stroke="#94A3B8" stroke-width="1.4"/>
    <line x1="50" y1="190" x2="600" y2="190" stroke="#94A3B8" stroke-width="1.4"/>
        <text x="56" y="22" font-size="10.5" font-weight="700" fill="#475569">G (자유 에너지)</text>
    <text x="320" y="204" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">반응 좌표 →</text>
    <line x1="60" y1="${yR}" x2="600" y2="${yR}" stroke="#CBD5E1" stroke-dasharray="2 4"/>
    ${curves}
    ${tags}${inter}
    <line x1="${mx - 62}" y1="${yR}" x2="${mx - 62}" y2="${ty}" stroke="#0F172A" stroke-width="1.3"/>
    <polygon points="${mx - 62},${ty} ${mx - 66},${ty + 8} ${mx - 58},${ty + 8}" fill="#0F172A"/>
    <polygon points="${mx - 62},${yR} ${mx - 66},${yR - 8} ${mx - 58},${yR - 8}" fill="#0F172A"/>
    <text x="${mx - 68}" y="${(yR + ty) / 2 + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#0F172A">ΔG‡</text>
    <text x="82" y="${yR - 6}" font-size="10.5" font-weight="700" fill="#475569">반응물</text>
    <text x="590" y="154" text-anchor="end" font-size="10" font-weight="700" fill="#0284C7">제거 생성물</text>
    <text x="590" y="187" text-anchor="end" font-size="10" font-weight="700" fill="#0F766E">치환 생성물</text>
    <rect x="330" y="10" width="270" height="22" rx="6" fill="#F8FAFC" stroke="#E2E8F0"/>
    <text x="465" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${ddTxt}</text>`;
}

// 판단 흐름도: 기질 → 시약 → 용매 → 주반응, 지금 고른 길만 진하게
const FLOW = {
  sub: [['methyl', '메틸'], ['primary', '1차'], ['secondary', '2차'], ['tertiary', '3차'], ['benzylic', '벤질릭']],
  reag: [['strong', '강염기 + 강친핵체 (OH⁻, RO⁻)'], ['bulky', '부피 큰 강염기 (tBuO⁻)'], ['nuc', '약염기 · 좋은 친핵체 (CN⁻, RS⁻)'], ['weak', '약염기 · 약친핵체 (H₂O, ROH)']],
  solv: [['aprotic', '극성 비양성자성'], ['protic', '극성 양성자성']],
  out: [['SN2', 'SN2'], ['E2', 'E2'], ['SN1', 'SN1'], ['E1', 'E1']],
};
const REAG_CLASS = { naoh: 'strong', naoet: 'strong', kotbu: 'bulky', nacn: 'nuc', nash: 'nuc', solvolysis: 'weak' };

function renderRxnFlowSvg() {
  const svg = document.getElementById('rxnFlowSvg');
  if (!svg) return;
  const { sub, reag, solv, major, scores } = currentRxnData;
  const cur = { sub, reag: REAG_CLASS[reag], solv, out: major };
  const cols = [['sub', 20, 92, '① 기질'], ['reag', 136, 200, '② 시약 (염기성 vs 친핵성)'], ['solv', 360, 118, '③ 용매'], ['out', 500, 120, '④ 결과 (비율)']];
  const pos = {};
  let html = '';
  cols.forEach(([key, x, w, title]) => {
    const items = FLOW[key];
    html += `<text x="${x}" y="16" font-size="10" font-weight="800" fill="#475569">${title}</text>`;
    const gap = 168 / items.length;
    items.forEach(([v, label], i) => {
      const y = 28 + i * gap;
      const on = cur[key] === v;
      const outPct = key === 'out' ? ` ${scores[v]}%` : '';
      const hot = key === 'out' && scores[v] > 0;
      const fill = on ? '#0F766E' : hot ? '#F0FDFA' : '#FFFFFF';
      html += `<rect x="${x}" y="${y}" width="${w}" height="${Math.min(30, gap - 6)}" rx="8" fill="${fill}" stroke="${on ? '#0F766E' : '#CBD5E1'}"/>
        <text x="${x + w / 2}" y="${y + Math.min(30, gap - 6) / 2 + 4}" text-anchor="middle" font-size="${key === 'reag' ? 9.5 : 10.5}" font-weight="700" fill="${on ? '#FFFFFF' : '#334155'}">${label}${outPct}</text>`;
      pos[`${key}-${v}`] = { x, y: y + Math.min(30, gap - 6) / 2, w };
    });
  });
  const chain = ['sub', 'reag', 'solv', 'out'].map((k) => pos[`${k}-${cur[k]}`]);
  let links = '';
  for (let i = 0; i < 3; i++) {
    const a = chain[i], b = chain[i + 1];
    links += `<path d="M${a.x + a.w} ${a.y} C${a.x + a.w + 20} ${a.y} ${b.x - 20} ${b.y} ${b.x} ${b.y}" fill="none" stroke="#0F766E" stroke-width="2.4"/>`;
  }
  svg.innerHTML = links + html;
}

export { updateReactionLab, setMechStep, playMechSteps };
