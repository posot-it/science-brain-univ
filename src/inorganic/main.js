import './styles.css';
import { togglePredictMode, openLab } from './lobby.js';
import { LABS_META } from './data/lobby.js';
import { mountLabShell } from '../lab-shell/shell.js';
import { ICONS, LOGO, HERO_FLASK } from '../lab-shell/icons.js';
import {
  initLab1Buttons,
  renderLab1,
  triggerSymOp,
  resetSymView,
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
import { mountGuide } from '../lab-kit/guide.js';
import { LAB_GUIDES } from './data/guides.js';
import { mountRecap } from '../lab-kit/recap.js';
import { RECAPS } from './data/recaps.js';
import { LAB9_MODULES, LAB10_MODULES, LAB11_MODULES, LAB12_MODULES } from './sims/index.js';

// HTML의 onclick 등 속성에서 부르는 함수는 전역(window)에 있어야 해서 따로 연결합니다.
Object.assign(window, {
  renderLab1,
  triggerSymOp,
  resetSymView,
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
  initLab1Buttons();
  initLab2Drag();
  initLab4Drag();
  initLab5Buttons();
  // 1~8실 아래에 「그래프·식 읽는 법」 카드를 붙입니다.
  Object.entries(LAB_GUIDES).forEach(([n, g]) => mountGuide(document.getElementById(`lab-${n}`), g));
  // 1~8실 맨 위에 「기억 되살리기」 카드 (9실부터는 mountRoom이 붙입니다)
  for (let n = 1; n <= 8; n++) mountRecap(document.getElementById(`lab-${n}`), RECAPS[n]);
  const lab9 = mountLab9();
  const lab10 = mountLab10();
  const lab11 = mountLab11();
  const lab12 = mountLab12();
  mountShell([lab9, lab10, lab11, lab12]);
});

/* ==========================================================================
   머리글 · 목차 · 이전/다음: 공통 틀(src/lab-shell)
========================================================================== */
const LAB_ICON = { 1: 'symmetry', 2: 'orbital', 3: 'spectro', 4: 'complex', 5: 'orbital', 6: 'mechanism', 7: 'cycle', 8: 'solid', 9: 'ladder', 10: 'electro', 11: 'complex', 12: 'cycle' };
const LAB_TAGS = {
  1: ['점군', '지표표', 'IR/Raman 선택률'],
  2: ['CFSE', '얀-텔러', '고스핀/저스핀'],
  3: ['π-주개/받개', '항기호', 'UV-Vis 보색'],
  4: ['cis/trans · fac/mer', 'Δ/Λ', '18전자 규칙'],
  5: ['MO 도표', 's-p 섞임', '결합 차수·자기성'],
  6: ['트랜스 효과', 'D/A 메커니즘', '내/외부권 전자 전달'],
  7: ['윌킨슨', '몬산토', '산화적 첨가/환원적 제거'],
  8: ['SC·BCC·FCC·HCP', '스피넬', '띠 이론·도핑'],
  9: ['보른-하버', '프로스트 도표', '반지름 비', '킬레이트 효과'],
  10: ['푸르베 도표', '엘링엄 도표', '스핀 교차', 'CFSE 이중 봉우리'],
  11: ['π-역결합 ν(CO)', '합토수·NO 전자 세기', '사중 결합', '역전된 리간드장'],
  12: ['산화적 첨가/환원적 제거', 'β-수소 제거', 'TON · TOF', '스즈키 순환'],
};
function mountShell(rooms) {
  mountLabShell({
    key: 'sbu_inorganic',
    brand: { name: '무기화학 실험실', badge: 'Science Brain', sub: '대칭·군론 · 결정장/리간드장 · 배위 화학 · 분자 오비탈 · 유기금속 · 고체 · 열화학', logo: LOGO },
    hero: {
      chip: '대학 전공 · 무기화학',
      note: `Miessler 《Inorganic Chemistry》 기반 ${LABS_META.length}개 실험실`,
      title: '구조와 오비탈을 직접 돌려 보며 익히는 무기화학 실험실',
      desc: '분자 대칭 조작, d-오비탈 갈라짐, 배위 이성질체, MO 에너지 준위, 촉매 순환, 결정 격자와 띠 이론, 보른-하버 순환까지 <strong>대상 선택 → 변수 조작 → 원리 확인</strong> 순서로 탐구합니다.',
      feature: { svg: HERO_FLASK, title: '3D 구조 & 에너지 도표', items: ['드래그 회전 3D 뷰어', '수치·정답 가리기 모드', '실험실별 진단 지표'] },
    },
    groups: {
      structure: { label: '대칭·오비탈·고체', color: 'indigo', icon: ICONS.symmetry },
      coordination: { label: '착물·스펙트럼·촉매', color: 'teal', icon: ICONS.complex },
      thermo: { label: '열화학·산화환원', color: 'amber', icon: ICONS.ladder },
    },
    units: LABS_META.map((l) => ({
      id: String(l.id), code: l.code, group: l.cat, title: l.title, goal: l.subtitle,
      tags: LAB_TAGS[l.id], preview: `${l.ch} · ${l.steps.join(' → ')}`, isNew: l.isNew,
    })).map((u) => ({ ...u, icon: ICONS[LAB_ICON[u.id]] })),
    workspace: document.getElementById('appRoot'),
    onOpen: (id) => openLab(Number(id)),
    onPredict: (on) => { togglePredictMode(on); rooms.forEach((r) => r.setPredict(on)); },
    footer: { left: '무기화학 전공 실험실', right: 'Symmetry · Ligand Field · Coordination · MO · Organometallics · Solid State' },
  });
}

/* ==========================================================================
   제9실: 공통 실험 키트로 실험 4개(보른-하버 · 프로스트 · 반지름 비 · 킬레이트)
========================================================================== */
function mountLab9() {
  return mountRoom(9, LAB9_MODULES);
}

/* ==========================================================================
   제10실: 공통 실험 키트로 실험 4개(푸르베 · 엘링엄 · 스핀 교차 · 이중 봉우리)
========================================================================== */
function mountLab10() {
  return mountRoom(10, LAB10_MODULES);
}

/* ==========================================================================
   제11실: 리간드와 전자 세기 심화 (π-역결합 · 합토수/NO · M–M 결합 · 역전된 리간드장)
========================================================================== */
function mountLab11() {
  return mountRoom(11, LAB11_MODULES);
}

/* ==========================================================================
   제12실: 유기금속 기본 반응과 촉매 (반응 판별기 · Ar–X 산화적 첨가 · β-수소 제거 · TON/TOF)
========================================================================== */
function mountLab12() {
  return mountRoom(12, LAB12_MODULES);
}

/* ==========================================================================
   9실부터: 패널 = 「기억 되살리기」 카드 + 공통 실험 키트 방
========================================================================== */
function mountRoom(n, modules) {
  const panel = document.createElement('div');
  panel.id = `lab-${n}`;
  panel.className = 'lab-panel hidden';
  document.getElementById(`lab-${n - 1}`).after(panel);
  const room = document.createElement('div');
  panel.appendChild(room);
  mountRecap(panel, RECAPS[n]);
  return createSimRoom(room, { modules });
}
