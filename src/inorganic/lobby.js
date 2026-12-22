import { LABS_META } from './data/lobby.js';
import { renderLab1, resetFlowQuiz } from './labs/symmetry.js';
import { updateLab2, renderCft3dOrbital } from './labs/crystalField.js';
import { renderLab3 } from './labs/ligandField.js';
import { renderLab4Isomer, renderLab4E18Presets, recalcCustomE18 } from './labs/isomers.js';
import { renderLab5 } from './labs/molecularOrbital.js';
import { renderPtSvg, renderOctSvg, renderEtSvg } from './labs/reactionMechanism.js';
import { renderLab7 } from './labs/catalysis.js';
import { renderLab8Lattice, updateLab8Band } from './labs/solidState.js';

/* ==========================================================================
   공통 내비게이션 & 8대 실험실 메타데이터
========================================================================== */

let currentLabId = null;

function renderLobby(filter = 'all') {
  const grid = document.getElementById('lobbyGrid');
  const items = filter === 'all' ? LABS_META : LABS_META.filter(l => l.cat === filter);
  grid.innerHTML = items.map(lab => `
        <div onclick="openLab(${lab.id})" class="card-hairline p-5 flex flex-col justify-between hover:border-teal-600 hover:shadow-md transition cursor-pointer group">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 font-mono-num text-xs font-bold">
                ${lab.code}
              </span>
              <span class="font-mono-num text-[11px] text-slate-400 font-medium">${lab.isNew ? '<span class="mr-1.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-bold">NEW</span>' : ''}${lab.ch}</span>
            </div>
            <div>
              <h3 class="text-base font-bold text-slate-900 group-hover:text-teal-700 transition leading-snug">
                ${lab.title}
              </h3>
              <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">
                ${lab.subtitle}
              </p>
            </div>
          </div>
          <div class="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700">
            <span>실험실 입장하기</span>
            <span class="group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </div>
      `).join('');
}

function filterLobby(cat) {
  document.querySelectorAll('.lobby-filter-btn').forEach(btn => {
    btn.className = btn.dataset.filter === cat
      ? 'lobby-filter-btn px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-700 text-white transition'
      : 'lobby-filter-btn px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
  });
  renderLobby(cat);
}

function renderQuickTabs() {
  const wrap = document.getElementById('quickLabTabs');
  wrap.innerHTML = LABS_META.map(lab => `
        <button onclick="openLab(${lab.id})" data-quick-lab="${lab.id}" class="quick-lab-btn px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shrink-0 transition">
          ${lab.code} · ${lab.title.split(' ')[0]}
        </button>
      `).join('');
}

function goLobby() {
  currentLabId = null;
  document.getElementById('lobbyView').classList.remove('hidden');
  document.getElementById('workspaceView').classList.add('hidden');
  document.getElementById('lobbyNavBtn').classList.add('hidden');
}

function openLab(id) {
  currentLabId = id;
  const meta = LABS_META.find(l => l.id === id);
  document.getElementById('lobbyView').classList.add('hidden');
  document.getElementById('workspaceView').classList.remove('hidden');
  document.getElementById('lobbyNavBtn').classList.remove('hidden');

  document.getElementById('labBadge').textContent = `${meta.code} (${meta.ch})`;
  document.getElementById('labHeaderTitle').textContent = meta.title;
  document.getElementById('step1Text').textContent = meta.steps[0];
  document.getElementById('step2Text').textContent = meta.steps[1];
  document.getElementById('step3Text').textContent = meta.steps[2];

  document.querySelectorAll('.quick-lab-btn').forEach(btn => {
    btn.className = Number(btn.dataset.quickLab) === id
      ? 'quick-lab-btn px-3 py-2 rounded-xl text-xs font-semibold bg-teal-700 text-white shrink-0 transition'
      : 'quick-lab-btn px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shrink-0 transition';
  });

  document.querySelectorAll('.lab-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(`lab-${id}`).classList.remove('hidden');

  if (id === 1) { renderLab1(); resetFlowQuiz(); }
  if (id === 2) { updateLab2(); renderCft3dOrbital(); }
  if (id === 3) renderLab3();
  if (id === 4) { renderLab4Isomer(); renderLab4E18Presets(); recalcCustomE18(); }
  if (id === 5) renderLab5();
  if (id === 6) { renderPtSvg(); renderOctSvg(); renderEtSvg(); }
  if (id === 7) renderLab7();
  if (id === 8) { renderLab8Lattice(); updateLab8Band(); }
}

function togglePredictMode(checked) {
  const root = document.getElementById('appRoot');
  if (checked) root.classList.add('predict-hidden');
  else root.classList.remove('predict-hidden');
}

export {
  currentLabId,
  renderLobby,
  renderQuickTabs,
  goLobby,
  togglePredictMode,
  filterLobby,
  openLab,
};
