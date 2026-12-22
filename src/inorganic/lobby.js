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
   실험실 패널 전환 & 예측 모드 (목차·머리글은 공통 틀)
========================================================================== */

let currentLabId = null;

// 공통 틀(src/lab-shell)이 단원을 열 때 부릅니다: 해당 실험실 패널만 보이게 하고 그립니다.
function openLab(id) {
  currentLabId = id;
  const meta = LABS_META.find(l => l.id === id);
  document.getElementById('step1Text').textContent = meta.steps[0];
  document.getElementById('step2Text').textContent = meta.steps[1];
  document.getElementById('step3Text').textContent = meta.steps[2];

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
  togglePredictMode,
  openLab,
};
