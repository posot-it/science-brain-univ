import './styles.css';
import { mountLabShell } from '../lab-shell/shell.js';
import { ICONS, LOGO, HERO_FLASK } from '../lab-shell/icons.js';
import { UNITS, GROUPS } from './data/units.js';
import { createSimRoom } from '../lab-kit/sim-room.js';
import { ANALYSIS_MODULES } from './sims/index.js';

// 13단원을 한 실험 방에 올려 두고, 목차에서 고른 단원을 보여 줍니다.
const room = createSimRoom(document.getElementById('sim-room'), { modules: ANALYSIS_MODULES, tabs: false });

// 머리글 · 목차 · 이전/다음은 공통 틀(src/lab-shell)이 맡습니다.
mountLabShell({
  key: 'sbu_analysis',
  brand: { name: '분석화학 실험실', badge: 'Science Brain', sub: '습식 평형 · 분광광학 · 크로마토그래피 · 질량·전기화학 · 정량 데이터', logo: LOGO },
  hero: {
    chip: '대학 전공 · 분석화학',
    note: `5실 ${UNITS.length}단원 가상 실험실`,
    title: '분석 장비 속 원리를 직접 조작하며 이해하는 분석화학 실험실',
    desc: '적정 곡선, 검량선 외삽, 광학 경로 감쇠, 간섭계 푸리에 변환, 컬럼 속 밴드 넓어짐, 전극 확산층을 <strong>장치 그림과 그래프</strong>로 함께 봅니다. 단원마다 <strong>그래프·식 읽는 법</strong>이 번호 핀으로 볼 곳을 짚어 줍니다.',
    feature: { svg: HERO_FLASK, title: '장치 그림 & 실시간 그래프', items: ['그래프 해석 번호 핀', '식 기호 풀이 · 이론 배경', '단원별 확인 문항 3개'] },
  },
  groups: Object.fromEntries(Object.entries(GROUPS).map(([k, g]) => [k, { ...g, icon: ICONS[g.icon] }])),
  units: UNITS,
  workspace: document.getElementById('lab-workspace'),
  onOpen: (id) => room.show(id),
  onPredict: (on) => room.setPredict(on),
  footer: { left: '분석화학 전공 실험실', right: 'Titration · Spectroscopy · Chromatography · Mass Spec · Voltammetry · Statistics' },
});
