import './styles.css';
import ReactDOM from 'react-dom/client';
import { PhysicalChemistryLab } from './App.jsx';
import { CURRICULUM, ALL_MODULES } from './data/curriculum.js';
import { labStore } from './store.js';
import { mountLabShell } from '../lab-shell/shell.js';
import { ICONS, LOGO, HERO_FLASK } from '../lab-shell/icons.js';

// 부마다 분야 탭 하나 (색·미리보기 그림)
const PART_STYLE = [
  { color: 'rose', icon: ICONS.thermo },
  { color: 'amber', icon: ICONS.kinetics },
  { color: 'indigo', icon: ICONS.quantum },
  { color: 'sky', icon: ICONS.electro },
  { color: 'teal', icon: ICONS.equilibrium },
  { color: 'emerald', icon: ICONS.spectro },
];
const groups = Object.fromEntries(CURRICULUM.map((c, i) => [c.part, { label: c.title, ...PART_STYLE[i % PART_STYLE.length] }]));

const workspace = document.getElementById('root');
mountLabShell({
  key: 'sbu_physchem',
  brand: { name: '물리화학 실험실', badge: 'Science Brain', sub: '열역학 · 반응속도 · 양자화학 · 전기화학 · 상평형 · 통계역학', logo: LOGO },
  hero: {
    chip: '대학 전공 · 물리화학',
    note: `${CURRICULUM.length}부 ${ALL_MODULES.length}단원 가상 실험실`,
    title: '식을 직접 움직여 보며 익히는 물리화학 실험실',
    desc: '카르노 순환, 반데르발스 기체, 맥스웰-볼츠만 분포, 상자 속 입자, 네른스트 식부터 상평형과 분광학까지. 값을 바꾸면 그래프와 계산이 바로 따라 움직입니다. <strong>예측 모드</strong>로 결과를 먼저 추론해 보세요.',
    feature: { svg: HERO_FLASK, title: '실시간 그래프 & 계산', items: ['단계별 수치 대입 계산', '스스로 예측 가림막 모드', '핵심 원리 3줄 · 확인 퀴즈'] },
  },
  groups,
  units: ALL_MODULES.map((m) => ({ id: m.id, code: m.code, group: m.part, title: m.title, goal: m.subtitle, tags: m.keywords, preview: m.formula, isNew: m.isNew })),
  workspace,
  onOpen: (id) => labStore.set({ id }),
  onHub: () => labStore.set({ id: null }),
  onPredict: (on) => labStore.set({ predict: on }),
  footer: { left: '물리화학 전공 실험실', right: 'Thermodynamics · Kinetics · Quantum · Electrochemistry · Statistical Mechanics' },
});

const root = ReactDOM.createRoot(workspace);
root.render(<PhysicalChemistryLab />);
