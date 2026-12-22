import './styles.css';
import { mountLabViews } from './views/index.js';
import {
  enterLab,
  setPredictMode,
  switchSubTab,
  onPredictChange,
} from './lobby.js';
import { LAB_DIRECTORY } from './data/lobby.js';
import { mountLabShell } from '../lab-shell/shell.js';
import { ICONS, LOGO, HERO_FLASK } from '../lab-shell/icons.js';
import { createSimRoom } from '../lab-kit/sim-room.js';
import { mountGuide } from '../lab-kit/guide.js';
import { LAB_GUIDES } from './data/guides.js';
import { LAB9_MODULES, LAB10_MODULES, LAB11_MODULES } from './sims/index.js';
import { mountRecap } from '../lab-kit/recap.js';
import { RECAPS } from './data/recaps.js';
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
  enterLab,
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
// 1~8실 아래에 「그래프·식 읽는 법」 카드를 붙입니다.
Object.entries(LAB_GUIDES).forEach(([n, g]) => mountGuide(document.getElementById(`lab-${n}`), g));
// 모든 실험실 머리글 바로 아래에 「기억 되살리기」 카드를 붙입니다.
Object.entries(RECAPS).forEach(([n, r]) => {
  const sec = document.getElementById(`lab-${n}`);
  if (sec) mountRecap(sec, r, sec.children[1] || null);
});

// 머리글 · 목차 · 이전/다음은 공통 틀(src/lab-shell)이 맡습니다.
const GROUPS = {
  stereo: { label: '입체·메커니즘', color: 'teal', icon: ICONS.stereo },
  synth: { label: '합성·분광', color: 'indigo', icon: ICONS.nmr },
  orbital: { label: '오비탈·산염기·방향족', color: 'amber', icon: ICONS.orbital },
  energy: { label: '반응 에너지·정량', color: 'rose', icon: ICONS.kinetics },
};
const LAB_GROUP = { 1: 'stereo', 2: 'stereo', 3: 'synth', 4: 'synth', 5: 'synth', 6: 'orbital', 7: 'orbital', 8: 'orbital', 9: 'energy', 10: 'energy', 11: 'energy' };
mountLabShell({
  key: 'sbu_organic',
  brand: { name: '유기화학 실험실', badge: 'Science Brain', sub: '입체화학 · 메커니즘 · 분광학 · 역합성 · FMO · 산-염기 · 방향족성', logo: LOGO },
  hero: {
    chip: '대학 전공 · 유기화학',
    note: `${LAB_DIRECTORY.length}개 집중 실험실`,
    title: '분자를 돌리고 반응을 재생하며 익히는 유기화학 실험실',
    desc: '교과서 평면 그림으로만 보던 입체형태, 반응 메커니즘, 분광학, 프론티어 오비탈, 산-염기 ARIO 원리, 방향족성과 TLC, 하멧·호변이성까지 <strong>변수를 직접 조작</strong>하며 눈으로 확인합니다.',
    feature: { svg: HERO_FLASK, title: '조작형 분자 실험', items: ['무한 랜덤 R/S · 분광 출제', '스스로 예측 가림막 모드', '실험실별 셀프 체크 퀴즈'] },
  },
  groups: GROUPS,
  units: LAB_DIRECTORY.map((l) => ({
    id: String(l.num),
    code: `제${l.num}실`,
    group: LAB_GROUP[l.num],
    title: l.title.replace(/^제\d+실\.\s*/, ''),
    goal: l.summary,
    tags: l.tags,
    preview: l.code.replace(/\s*\[[A-Z]+\]/, ''),
    isNew: /\[NEW\]/.test(l.code),
  })),
  workspace: document.getElementById('workspaceView'),
  onOpen: (id) => enterLab(Number(id)),
  onPredict: (on) => setPredictMode(on),
  footer: { left: '유기화학 전공 실험실', right: 'Stereo · Mechanism · Spectroscopy · FMO · Acidity · Aromaticity' },
});

window.onload = function () {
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
  // 제10실
  const lab10 = createSimRoom(document.getElementById('lab10Room'), { modules: LAB10_MODULES });
  onPredictChange((on) => lab10.setPredict(on));
  // 제11실 · 반응 이론
  const lab11 = createSimRoom(document.getElementById('lab11Room'), { modules: LAB11_MODULES });
  onPredictChange((on) => lab11.setPredict(on));
};
