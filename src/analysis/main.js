import './styles.css';
import { state } from './state.js';
import {
  goHome,
  openModule,
  toggleChartGuide,
  toggleQuiz,
  answerQuiz,
  inspectPart,
} from './navigation.js';
import {
  set1AAcid,
  set1BFlask,
  set1CMetal,
  set2BSample,
  buildControls,
  set3AMode,
  set4ACompound,
  set4BMode,
} from './controls.js';
import { renderModule } from './render.js';
import { animationLoop } from './animation.js';
import { mountLabShell } from '../lab-shell/shell.js';
import { ICONS, LOGO, HERO_FLASK } from '../lab-shell/icons.js';
import { UNITS, GROUPS } from './data/units.js';

// HTML의 onclick 등 속성에서 부르는 함수는 전역(window)에 있어야 해서 따로 연결합니다.
Object.assign(window, {
  goHome,
  openModule,
  toggleChartGuide,
  toggleQuiz,
  answerQuiz,
  set1AAcid,
  state,
  renderModule,
  set1BFlask,
  set1CMetal,
  set2BSample,
  buildControls,
  set3AMode,
  set4ACompound,
  set4BMode,
  inspectPart,
});

// 머리글 · 목차 · 이전/다음은 공통 틀(src/lab-shell)이 맡습니다.
mountLabShell({
  key: 'sbu_analysis',
  brand: { name: '분석화학 실험실', badge: 'Science Brain', sub: '습식 평형 · 분광광학 · 크로마토그래피 · 질량·전기화학', logo: LOGO },
  hero: {
    chip: '대학 전공 · 분석화학',
    note: `4실 ${UNITS.length}단원 가상 실험실`,
    title: '분석 장비 속 원리를 직접 조작하며 이해하는 분석화학 실험실',
    desc: '적정 곡선, 검정곡선 외삽, 광학 경로 감쇠, 간섭계 푸리에 변환, 컬럼 속 밴드 넓어짐, 전극 확산층을 <strong>실시간 장치 도식</strong>과 그래프로 함께 봅니다. 도식의 부품을 누르면 작동 원리와 식이 열립니다.',
    feature: { svg: HERO_FLASK, title: '장치 도식 & 실시간 그래프', items: ['부품 클릭 정밀 진단', '그래프 해석 가이드 핀', '단원별 확인 문항'] },
  },
  groups: Object.fromEntries(Object.entries(GROUPS).map(([k, g]) => [k, { ...g, icon: ICONS[g.icon] }])),
  units: UNITS,
  workspace: document.getElementById('lab-workspace'),
  onOpen: (id) => openModule(id),
  onHub: () => goHome(),
  footer: { left: '분석화학 전공 실험실', right: 'Titration · Spectroscopy · Chromatography · Mass Spec · Voltammetry' },
});

window.onload = function () {
  requestAnimationFrame(animationLoop);
};
