import { RETRO_PUZZLES } from '../data/retrosynthesis.js';

// -------------------------------------------------------------------------
// 5. 다단계 역합성 퍼즐 (Retrosynthesis Puzzle Engine)
// -------------------------------------------------------------------------

let currentRetroIdx = 0;
let chosenRetroSteps = [];

function initRetroLab() {
  const sel = document.getElementById('retroTargetSelect');
  sel.innerHTML = RETRO_PUZZLES.map((p, i) => `<option value="${i}">퍼즐 ${i + 1}: ${p.title}</option>`).join('');
  loadRetroPuzzle(0);
}

function loadRetroPuzzle(idx) {
  currentRetroIdx = idx;
  chosenRetroSteps = [];
  const puz = RETRO_PUZZLES[idx];
  document.getElementById('retroTitle').textContent = puz.title;
  document.getElementById('retroStepBadge').textContent = `${puz.solutionSteps.length}단계 합성`;
  document.getElementById('retroDesc').textContent = puz.desc;
  document.getElementById('retroHintBox').classList.add('hidden');
  document.getElementById('retroHintBox').innerHTML = `<strong>💡 역합성 전략:</strong> ${puz.synthonHint}`;
  document.getElementById('retroResultBox').classList.add('hidden');
  renderRetroPool();
  renderRetroTimeline();
  renderRetroSvg();
}

function toggleRetroHint() { document.getElementById('retroHintBox').classList.toggle('hidden'); }
function resetRetroSteps() { chosenRetroSteps = []; document.getElementById('retroResultBox').classList.add('hidden'); renderRetroTimeline(); renderRetroSvg(); }

function addRetroStep(reagId) {
  const puz = RETRO_PUZZLES[currentRetroIdx];
  if (chosenRetroSteps.length >= puz.solutionSteps.length) return;
  chosenRetroSteps.push(reagId);
  renderRetroTimeline();
  renderRetroSvg();
  evaluateRetroProgress();
}

function trimRetroSteps(idx) {
  chosenRetroSteps = chosenRetroSteps.slice(0, idx);
  document.getElementById('retroResultBox').classList.add('hidden');
  renderRetroTimeline();
  renderRetroSvg();
}

function renderRetroPool() {
  const puz = RETRO_PUZZLES[currentRetroIdx];
  document.getElementById('retroReagentPool').innerHTML = puz.reagents.map((r) => `
        <button onclick="addRetroStep('${r.id}')"
          class="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-teal-700 text-xs font-semibold transition flex items-center justify-between">
          <span class="text-slate-800">+ ${r.label}</span>
          <span class="text-[11px] text-teal-700 font-bold">추가</span>
        </button>
      `).join('');
}

function renderRetroTimeline() {
  const puz = RETRO_PUZZLES[currentRetroIdx];
  const tl = document.getElementById('retroTimeline');
  if (chosenRetroSteps.length === 0) {
    tl.innerHTML = `<span class="text-xs text-slate-400">왼쪽 시약 버튼을 순서대로 클릭해 합성 경로를 조립하세요.</span>`;
    return;
  }
  tl.innerHTML = chosenRetroSteps.map((rid, idx) => {
    const r = puz.reagents.find((item) => item.id === rid);
    return `
          <button onclick="trimRetroSteps(${idx})" title="클릭하여 이 단계 이후 취소"
            class="px-2.5 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-xs font-bold text-teal-900">
            ${idx + 1}단계: ${r ? r.label.split('(')[0].trim() : rid} ✕
          </button>
        `;
  }).join(' <span class="text-slate-400">→</span> ');
}

function evaluateRetroProgress() {
  const puz = RETRO_PUZZLES[currentRetroIdx];
  const box = document.getElementById('retroResultBox');
  if (chosenRetroSteps.length < puz.solutionSteps.length) return;
  box.classList.remove('hidden');
  const isCorrect = puz.solutionSteps.every((val, i) => val === chosenRetroSteps[i]);
  if (isCorrect) {
    box.className = 'p-4 rounded-xl border border-teal-300 bg-teal-50 text-teal-950 text-xs leading-relaxed';
    box.innerHTML = `<strong>🎉 합성 경로 완성! 정답입니다.</strong><br/>${puz.explanation}`;
  } else {
    const lastReag = puz.reagents.find((r) => r.id === chosenRetroSteps[chosenRetroSteps.length - 1]);
    box.className = 'p-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-950 text-xs leading-relaxed';
    box.innerHTML = `<strong>⚠️ 합성 경로 오류 또는 부반응 발생!</strong><br/>선택하신 시약으로 인해 <em>"${lastReag ? lastReag.inter : '부생성물'}"</em>이 생성되었습니다.`;
  }
}

// 시약 이름으로 반응 종류 꼬리표 붙이기
const RXN_TYPES = [
  [/아실화|알킬화|메틸화|나이트로화|브로민화|설폰화|EAS|FeBr|AlCl/, '방향족 친전자성 치환', '#0369A1'],
  [/NaBH|LiAlH|DIBAL|환원|H₂|Pd|Clemmensen|Wolff/, '환원', '#7C3AED'],
  [/KMnO|PCC|Jones|CrO|산화|O₃|mCPBA|OsO/, '산화 · 산소 도입', '#BE123C'],
  [/Grignard|MgBr|Li\b|알돌|Claisen|Wittig|CN⁻|NaCN/, 'C–C 결합 만들기', '#B45309'],
  [/탈수|E1|E2|KOtBu|제거/, '제거 (알켄 만들기)', '#0284C7'],
  [/보호|TBS|TMS|아세탈|탈보호/, '보호기', '#475569'],
  [/에터|Williamson|NaH|치환|SN2|SOCl|PBr|HBr|H₃O|고리 열림/, '치환 · 작용기 변환', '#0F766E'],
];
function rxnType(label) {
  const hit = RXN_TYPES.find(([re]) => re.test(label));
  return hit ? { name: hit[1], col: hit[2] } : { name: '작용기 변환', col: '#0F766E' };
}
const short = (s, n = 22) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function renderRetroSvg() {
  const puz = RETRO_PUZZLES[currentRetroIdx];
  const n = puz.solutionSteps.length;
  const W = 640, nodeW = Math.min(150, (W - 40 - n * 40) / (n + 1));
  const gapX = (W - 40 - nodeW * (n + 1)) / n;
  const X = (i) => 20 + i * (nodeW + gapX);
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.size || 10}" font-weight="${o.w || 700}" fill="${o.c || '#0F172A'}">${t}</text>`;
  const box = (x, y, title, body, st) => {
    const col = { start: '#64748B', ok: '#0F766E', bad: '#E11D48', empty: '#CBD5E1', goal: '#D97706' }[st];
    const bg = { start: '#FFFFFF', ok: '#F0FDFA', bad: '#FFF1F2', empty: '#F8FAFC', goal: '#FFFBEB' }[st];
    return `<rect x="${x}" y="${y}" width="${nodeW}" height="58" rx="10" fill="${bg}" stroke="${col}" stroke-width="${st === 'empty' ? 1.5 : 2.2}" ${st === 'empty' ? 'stroke-dasharray="4 3"' : ''}/>${T(x + nodeW / 2, y + 18, title, { size: 9, c: col })}${T(x + nodeW / 2, y + 38, short(body, Math.floor(nodeW / 6.3)), { size: 10, w: 800, c: st === 'empty' ? '#94A3B8' : '#0F172A' })}`;
  };
  let s = T(20, 18, '① 역합성 단절 (목표 분자에서 거꾸로 ⇒)', { a: 'start', size: 11, w: 800, c: '#B45309' });
  // 윗줄: 목표 ⇒ … ⇒ 출발 (정답을 다 맞히면 중간 물질이 드러남)
  const solved = chosenRetroSteps.length === n && puz.solutionSteps.every((v, i) => v === chosenRetroSteps[i]);
  const chain = [puz.targetMat, ...puz.solutionSteps.slice(0, -1).map((id) => puz.reagents.find((r) => r.id === id)?.inter || '?').reverse(), puz.startMat];
  chain.forEach((name, i) => {
    const st = i === 0 ? 'goal' : i === chain.length - 1 ? 'start' : solved ? 'ok' : 'empty';
    s += box(X(i), 30, i === 0 ? '목표 분자 (TM)' : i === chain.length - 1 ? '출발 물질' : `중간 ${n - i}`, st === 'empty' ? '? (완성하면 공개)' : i === 0 ? name : name.split(' (')[0].trim(), st);
    if (i < chain.length - 1) s += T(X(i) + nodeW + gapX / 2, 66, '⇒', { size: 20, w: 800, c: '#D97706' });
  });
  s += `<line x1="20" y1="104" x2="620" y2="104" stroke="#CBD5E1" stroke-dasharray="4 4"/>`;
  s += T(20, 124, `② 순방향 합성 (${chosenRetroSteps.length} / ${n} 단계)`, { a: 'start', size: 11, w: 800, c: '#0F766E' });
  // 아랫줄: 출발 → 단계별 시약 → 생성물
  s += box(X(0), 176, '출발 물질', puz.startMat.split(' (')[0].trim(), 'start');
  let wrong = false;
  for (let i = 0; i < n; i++) {
    const rid = chosenRetroSteps[i];
    const r = rid ? puz.reagents.find((it) => it.id === rid) : null;
    const ok = r && rid === puz.solutionSteps[i] && !wrong;
    if (r && !ok) wrong = true;
    const x0 = X(i) + nodeW, x1 = X(i + 1);
    const col = r ? (ok ? '#0F766E' : '#E11D48') : '#CBD5E1';
    s += `<line x1="${x0 + 4}" y1="205" x2="${x1 - 8}" y2="205" stroke="${col}" stroke-width="2.4" ${r ? '' : 'stroke-dasharray="4 3"'}/><polygon points="${x1 - 2},205 ${x1 - 11},200 ${x1 - 11},210" fill="${col}"/>`;
    if (r) {
      const ty = rxnType(r.label);
      const lw = Math.max(gapX + nodeW * 0.6, 90);
      s += `<rect x="${(x0 + x1) / 2 - lw / 2}" y="138" width="${lw}" height="18" rx="9" fill="${ty.col}" fill-opacity="0.12"/>` + T((x0 + x1) / 2, 151, ty.name, { size: 9, c: ty.col });
      s += T((x0 + x1) / 2, 170, short(r.label.split('(')[0].trim(), 24), { size: 9.5, c: '#B45309' });
    }
    s += box(X(i + 1), 176, i === n - 1 ? '최종 생성물' : `${i + 1}단계 생성물`, r ? r.inter.split(' (')[0].trim() : '?', r ? (ok ? 'ok' : 'bad') : 'empty');
  }
  s += T(320, 256, wrong ? '빨간 단계에서 원하지 않는 물질이 생겼어요. 그 단계를 눌러 취소하고 다른 시약을 골라 보세요.' : solved ? '모든 단계가 맞았어요! 윗줄에 역합성 단절 순서가 공개됐습니다.' : '시약을 고르면 반응 종류 꼬리표와 생성물이 차례로 채워져요.', { size: 9.5, c: wrong ? '#BE123C' : '#475569' });
  document.getElementById('retroSvg').innerHTML = s;
}

export {
  initRetroLab,
  loadRetroPuzzle,
  toggleRetroHint,
  resetRetroSteps,
  addRetroStep,
  trimRetroSteps,
};
