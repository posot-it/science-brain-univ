import './styles.css';
import { switchBioTab } from './tabs.js';
import { updateSugarLab, setSugarAnomer } from './sugar.js';
import { updateAminoAcid } from './aminoAcid.js';
import { mountLabShell } from '../lab-shell/shell.js';
import { ICONS, LOGO, HERO_FLASK } from '../lab-shell/icons.js';

// HTML의 onclick 등 속성에서 부르는 함수는 전역(window)에 있어야 해서 따로 연결합니다.
Object.assign(window, {
  switchBioTab,
  updateSugarLab,
  setSugarAnomer,
  updateAminoAcid,
});

// 페이지 로드 시 초기화
window.addEventListener('DOMContentLoaded', () => {
  updateSugarLab();
  updateAminoAcid();
  // 머리글 · 목차 · 이전/다음은 공통 틀(src/lab-shell)이 맡습니다.
  mountLabShell({
    key: 'sbu_bio',
    brand: { name: '생화학 실험실', badge: 'Science Brain', sub: '탄수화물 입체화학 · 아미노산 이온화 · 펩타이드 결합', logo: LOGO },
    hero: {
      chip: '대학 전공 · 생유기·생화학',
      note: '입체 뷰어 2단원',
      title: '생체 분자의 입체 구조와 이온화를 직접 바꿔 보는 생화학 실험실',
      desc: '피셔 투영식이 하워스 고리로 닫히는 과정과 α/β 아노머의 변선광, 아미노산의 pH별 전하와 등전점, 펩타이드 결합의 평면성을 <strong>슬라이더와 버튼</strong>으로 확인합니다.',
      feature: { svg: HERO_FLASK, title: '입체 뷰어 & 적정', items: ['피셔 ↔ 하워스 변환', 'pH 슬라이더 순전하 추적', '전기영동 이동 방향'] },
    },
    groups: {
      carb: { label: '탄수화물', color: 'emerald', icon: ICONS.bio },
      protein: { label: '아미노산·펩타이드', color: 'rose', icon: ICONS.acid },
    },
    units: [
      { id: 'A', code: 'A', group: 'carb', title: '단당류 피셔 ↔ 하워스 고리화 & 아노머', goal: 'D-글루코스·갈락토스·만노스가 C5–OH의 분자 내 헤미아세탈로 피라노스 고리를 만드는 과정과 α/β 평형(변선광)을 봅니다.', tags: ['피셔 투영식', '하워스', 'α/β 아노머', '변선광'], preview: 'C5–OH + C1=O → 헤미아세탈 고리' },
      { id: 'B', code: 'B', group: 'protein', title: '아미노산 pI 적정 & 펩타이드 결합 평면성', goal: '측쇄 pK에 따라 pH별 순전하와 등전점이 어떻게 바뀌는지, 펩타이드 C–N 결합이 왜 평면인지 확인합니다.', tags: ['등전점 pI', '쌍성이온', '전기영동', '아미드 공명'], preview: 'pI = (pK₁ + pK₂) / 2' },
    ],
    workspace: document.getElementById('bioorganic-module'),
    onOpen: (id) => switchBioTab(id),
    footer: { left: '생유기·생화학 실험실', right: 'Carbohydrates · Amino Acids · Peptides' },
  });
});
