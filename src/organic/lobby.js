import { LAB_DIRECTORY } from './data/lobby.js';

// -------------------------------------------------------------------------
// 0. 에디토리얼 2뷰 아키텍처 (실험실 로비 ↔ 집중 실험실) 및 예측 모드
// -------------------------------------------------------------------------

let globalPredictMode = false;
const predictListeners = [];
// 제9실처럼 화면을 다시 그리는 실험이 예측 모드 변화를 알 수 있게 합니다.
function onPredictChange(fn) {
  predictListeners.push(fn);
}

function initLobby() {
  const grid = document.getElementById('lobbyCardsGrid');
  grid.innerHTML = LAB_DIRECTORY.map((lab) => `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-teal-700 hover:shadow-md transition flex flex-col justify-between space-y-4">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                ${lab.code}
              </span>
            </div>
            <h3 class="text-base font-extrabold text-slate-900">${lab.title}</h3>
            <p class="text-xs text-slate-600 leading-relaxed">${lab.summary}</p>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11.5px] text-slate-700 leading-relaxed">
              ${lab.solves}
            </div>
          </div>
          <button onclick="enterLab(${lab.num})" class="w-full py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5">
            <span>실험실 입장하기</span>
            <span>→</span>
          </button>
        </div>
      `).join('');
}

function enterLab(labNum) {
  document.getElementById('lobbyView').classList.add('hidden');
  document.getElementById('workspaceView').classList.remove('hidden');

  const meta = LAB_DIRECTORY.find((l) => l.num === labNum) || LAB_DIRECTORY[0];
  document.getElementById('wsLabCode').textContent = meta.code;
  document.getElementById('wsLabTitle').textContent = meta.title;
  document.getElementById('guideStep1').textContent = meta.g1;
  document.getElementById('guideStep2').textContent = meta.g2;
  document.getElementById('guideStep3').textContent = meta.g3;

  document.querySelectorAll('.lab-section').forEach((sec) => sec.classList.add('hidden'));
  const target = document.getElementById(`lab-${labNum}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.qlab-btn').forEach((btn) => {
    const active = parseInt(btn.dataset.lab) === labNum;
    btn.className = active
      ? 'qlab-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-700 text-white shadow-sm'
      : 'qlab-btn px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900';
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToLobby() {
  document.getElementById('workspaceView').classList.add('hidden');
  document.getElementById('lobbyView').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleGlobalPredictMode() {
  globalPredictMode = !globalPredictMode;
  const btn = document.getElementById('globalPredictBtn');
  btn.textContent = globalPredictMode ? '👁️ 정답·수치 모두 공개' : '🙈 수치·정답 가리기 (스스로 예측)';
  btn.className = globalPredictMode
    ? 'px-3.5 py-2 rounded-xl border border-amber-500 bg-amber-50 text-amber-900 text-xs font-extrabold transition'
    : 'px-3.5 py-2 rounded-xl border border-teal-700/30 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold transition';

  document.querySelectorAll('.predict-target').forEach((el) => {
    if (globalPredictMode) el.classList.add('predict-blur');
    else el.classList.remove('predict-blur');
  });
  predictListeners.forEach((fn) => fn(globalPredictMode));
}

function switchSubTab(labNum, code) {
  document.querySelectorAll(`.sub${labNum}-panel`).forEach((p) => {
    p.classList.add('hidden');
    p.classList.remove('grid');
  });
  const target = document.getElementById(`lab${labNum}-panel-${code}`);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('grid');
  }

  document.querySelectorAll(`.sub${labNum}-btn`).forEach((btn) => {
    const isTarget = btn.id === `sub${labNum}-${code}`;
    btn.className = isTarget
      ? `sub${labNum}-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white`
      : `sub${labNum}-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600`;
  });
}

export {
  initLobby,
  backToLobby,
  enterLab,
  toggleGlobalPredictMode,
  switchSubTab,
  onPredictChange,
};
