import './styles.css';
import { mountLabViews } from './views/index.js';
import {
  initLobby,
  backToLobby,
  enterLab,
  toggleGlobalPredictMode,
  switchSubTab,
  onPredictChange,
} from './lobby.js';
import { createSimRoom } from '../lab-kit/sim-room.js';
import { LAB9_MODULES } from './sims/index.js';
import { updateNewman, setDihedral } from './labs/newman.js';
import { updateChair, triggerRingFlip, setChairDir } from './labs/chair.js';
import {
  initRSProblems,
  randomRSProblem,
  loadRSProblem,
  toggleRSPriority,
  checkRSAnswer,
} from './labs/chirality.js';
import { updateReactionLab, setMechStep, playMechSteps } from './labs/reactions.js';
import {
  initNamedReactions,
  filterNamedReactions,
  setNamedCategory,
  selectNamedReaction,
} from './labs/namedReactions.js';
import { updateAlkene, updateEAS, updateCarbonyl } from './labs/synthesis.js';
import {
  initSpectraLab,
  loadSpectrumSample,
  randomUnknownSample,
  setC13Mode,
  checkSpectrumGuess,
} from './labs/spectroscopy.js';
import {
  initRetroLab,
  loadRetroPuzzle,
  toggleRetroHint,
  resetRetroSteps,
  addRetroStep,
  trimRetroSteps,
} from './labs/retrosynthesis.js';
import {
  updateFMO,
  updateCycloaddition,
  updateSigmatropic,
  toggleLab6Guide,
  setFMOCondition,
  animateFMORotation,
  checkLab6Quiz,
  setCycloApproach,
  inspectFmoOrbital,
} from './labs/pericyclic.js';
import {
  initPkaLab,
  initResonanceLab,
  toggleLab7Guide,
  updatePkaLab,
  inspectArioFactor,
  checkLab7Quiz,
  updateResonanceLab,
  toggleResArrows,
  inspectResSite,
} from './labs/acidity.js';
import {
  initAromaticityLab,
  selectAromatic,
  randomAromatic,
  guessAromatic,
} from './labs/aromaticity.js';
import { initTLCLab, updateTLC, playTLC } from './labs/tlc.js';
import { initLabQuizzes, answerLabQuiz, resetLabQuiz } from './labs/quiz.js';

// HTML의 onclick 등 속성에서 부르는 함수는 전역(window)에 있어야 해서 따로 연결합니다.
Object.assign(window, {
  backToLobby,
  enterLab,
  toggleGlobalPredictMode,
  switchSubTab,
  updateNewman,
  setDihedral,
  triggerRingFlip,
  setChairDir,
  updateChair,
  randomRSProblem,
  loadRSProblem,
  toggleRSPriority,
  checkRSAnswer,
  updateReactionLab,
  setMechStep,
  playMechSteps,
  filterNamedReactions,
  setNamedCategory,
  updateAlkene,
  updateEAS,
  updateCarbonyl,
  loadSpectrumSample,
  randomUnknownSample,
  setC13Mode,
  loadRetroPuzzle,
  toggleRetroHint,
  resetRetroSteps,
  toggleLab6Guide,
  updateFMO,
  setFMOCondition,
  animateFMORotation,
  checkLab6Quiz,
  updateCycloaddition,
  setCycloApproach,
  updateSigmatropic,
  toggleLab7Guide,
  updatePkaLab,
  inspectArioFactor,
  checkLab7Quiz,
  updateResonanceLab,
  toggleResArrows,
  selectNamedReaction,
  checkSpectrumGuess,
  addRetroStep,
  trimRetroSteps,
  inspectFmoOrbital,
  inspectResSite,
  selectAromatic,
  randomAromatic,
  guessAromatic,
  updateTLC,
  playTLC,
  answerLabQuiz,
  resetLabQuiz,
});

// -------------------------------------------------------------------------
// 페이지 로드 시 전체 모듈 초기화
// -------------------------------------------------------------------------
// 실험실 화면 마크업을 먼저 넣어야 아래 초기화 함수들이 요소를 찾을 수 있습니다.
mountLabViews();

window.onload = function () {
  initLobby();
  updateNewman();
  updateChair();
  initRSProblems();
  updateReactionLab();
  initNamedReactions();
  updateAlkene();
  updateEAS();
  updateCarbonyl();
  initSpectraLab();
  initRetroLab();
  updateFMO();
  updateCycloaddition();
  updateSigmatropic();
  initPkaLab();
  initResonanceLab();
  initAromaticityLab();
  initTLCLab();
  initLabQuizzes();
  // 제9실: 공통 실험 키트로 실험 4개를 띄웁니다.
  const lab9 = createSimRoom(document.getElementById('lab9Room'), { modules: LAB9_MODULES });
  onPredictChange((on) => lab9.setPredict(on));
};
