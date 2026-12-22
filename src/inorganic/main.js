import './styles.css';
import {
  renderLobby,
  renderQuickTabs,
  goLobby,
  togglePredictMode,
  filterLobby,
  openLab,
} from './lobby.js';
import {
  initLab1Buttons,
  renderLab1,
  triggerSymOp,
  setLab1SubTab,
  resetFlowQuiz,
  selectSymMol,
  answerFlowQuiz,
} from './labs/symmetry.js';
import {
  initLab2Drag,
  selectCftOrbital,
  applyCftPreset,
  setCftGeom,
  updateLab2,
  setCftSpin,
} from './labs/crystalField.js';
import { selectLftMetal, selectLft } from './labs/ligandField.js';
import {
  initLab4Drag,
  setIsomerPair,
  recalcCustomE18,
  clearE18Ligands,
  addE18Ligand,
  applyE18Preset,
  removeE18Ligand,
} from './labs/isomers.js';
import { initLab5Buttons, updateLab5FromSlider, selectMoSpecies } from './labs/molecularOrbital.js';
import {
  setLab6Mode,
  setPtGoal,
  resetPtStart,
  applyPtReagent,
  setOctMech,
  setEtMech,
} from './labs/reactionMechanism.js';
import { stepCatCycle, selectCatProcess, setCatStep } from './labs/catalysis.js';
import {
  setLab8Mode,
  renderLab8Lattice,
  setLatticeType,
  setBandPreset,
  updateLab8Band,
} from './labs/solidState.js';
import { createSimRoom } from '../lab-kit/sim-room.js';
import { LAB9_MODULES } from './sims/index.js';

// HTML의 onclick 등 속성에서 부르는 함수는 전역(window)에 있어야 해서 따로 연결합니다.
Object.assign(window, {
  goLobby,
  togglePredictMode,
  filterLobby,
  renderLab1,
  triggerSymOp,
  setLab1SubTab,
  resetFlowQuiz,
  selectCftOrbital,
  applyCftPreset,
  setCftGeom,
  updateLab2,
  setCftSpin,
  selectLftMetal,
  setIsomerPair,
  recalcCustomE18,
  clearE18Ligands,
  addE18Ligand,
  updateLab5FromSlider,
  setLab6Mode,
  setPtGoal,
  resetPtStart,
  applyPtReagent,
  setOctMech,
  setEtMech,
  stepCatCycle,
  selectCatProcess,
  setLab8Mode,
  renderLab8Lattice,
  setLatticeType,
  setBandPreset,
  updateLab8Band,
  openLab,
  selectSymMol,
  answerFlowQuiz,
  selectLft,
  applyE18Preset,
  removeE18Ligand,
  selectMoSpecies,
  setCatStep,
});

/* ==========================================================================
   초기화 실행
========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  renderLobby('all');
  renderQuickTabs();
  initLab1Buttons();
  initLab2Drag();
  initLab4Drag();
  initLab5Buttons();
  mountLab9();
});

/* ==========================================================================
   제9실: 공통 실험 키트로 실험 4개(보른-하버 · 프로스트 · 반지름 비 · 킬레이트)
========================================================================== */
function mountLab9() {
  const panel = document.createElement('div');
  panel.id = 'lab-9';
  panel.className = 'lab-panel hidden';
  document.getElementById('lab-8').after(panel);
  const room = createSimRoom(panel, { modules: LAB9_MODULES });
  const toggle = document.getElementById('predictToggle');
  room.setPredict(toggle.checked);
  toggle.addEventListener('change', () => room.setPredict(toggle.checked));
}
