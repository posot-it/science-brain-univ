// 카드 미리보기와 로고에 쓰는 작은 그림 (viewBox 56×56)
const s = (inner) => `<svg viewBox="0 0 56 56" fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const ICONS = {
  // 열역학: 피스톤과 PV 곡선
  thermo: s('<path d="M10 44C14 22 24 14 46 12" stroke="#BE185D" stroke-width="2.4"/><path d="M12 46C20 30 30 24 46 22" stroke="#0369A1" stroke-width="2.4"/><path d="M8 8V48H50" stroke="#64748B" stroke-width="1.6"/>'),
  // 속도론: 감소·증가 곡선
  kinetics: s('<path d="M8 8V48H50" stroke="#64748B" stroke-width="1.6"/><path d="M10 12C18 30 30 40 48 44" stroke="#0F766E" stroke-width="2.4"/><path d="M10 46C18 20 26 18 48 34" stroke="#D97706" stroke-width="2.4"/>'),
  // 양자: 상자 속 파동
  quantum: s('<path d="M10 10V46M46 10V46" stroke="#64748B" stroke-width="2"/><path d="M10 28C16 12 22 12 28 28S40 44 46 28" stroke="#7C3AED" stroke-width="2.4"/><path d="M10 46H46" stroke="#64748B" stroke-width="1.2" stroke-dasharray="3 3"/>'),
  // 전기화학: 전지
  electro: s('<rect x="8" y="22" width="16" height="22" rx="3" stroke="#0369A1" stroke-width="2"/><rect x="32" y="22" width="16" height="22" rx="3" stroke="#BE185D" stroke-width="2"/><path d="M16 22V12H40V22" stroke="#64748B" stroke-width="2"/><circle cx="28" cy="12" r="4" fill="#F59E0B"/>'),
  // 평형: 시소
  equilibrium: s('<path d="M8 36L48 24" stroke="#0F766E" stroke-width="2.6"/><path d="M28 30L22 46H34Z" fill="#94A3B8"/><circle cx="14" cy="28" r="5" fill="#0369A1"/><circle cx="42" cy="18" r="5" fill="#B45309"/>'),
  // 분광: 스펙트럼 막대
  spectro: s('<path d="M8 46H50" stroke="#64748B" stroke-width="1.6"/><path d="M14 46V30M20 46V18M26 46V10M32 46V22M38 46V14M44 46V34" stroke="#0F766E" stroke-width="2.6"/>'),
  // 적정: 뷰렛과 플라스크
  titration: s('<path d="M26 4H30V24H26Z" stroke="#64748B" stroke-width="1.8"/><path d="M28 24V28" stroke="#0EA5E9" stroke-width="2"/><path d="M22 30H34L42 48H14Z" stroke="#0F766E" stroke-width="2"/><path d="M18 42H38" stroke="#EC4899" stroke-width="3"/>'),
  // 크로마토그래피: 피크
  chroma: s('<path d="M6 46H50" stroke="#64748B" stroke-width="1.6"/><path d="M6 46C12 46 13 18 16 18S20 46 24 46C30 46 31 26 34 26S38 46 42 46C45 46 46 36 47 36" stroke="#0369A1" stroke-width="2.2"/>'),
  // 질량·전기: 사중극자
  mass: s('<circle cx="20" cy="20" r="6" stroke="#0369A1" stroke-width="2"/><circle cx="36" cy="20" r="6" stroke="#BE185D" stroke-width="2"/><circle cx="20" cy="36" r="6" stroke="#BE185D" stroke-width="2"/><circle cx="36" cy="36" r="6" stroke="#0369A1" stroke-width="2"/><path d="M6 28C16 22 40 34 50 28" stroke="#F59E0B" stroke-width="2"/>'),
  // 입체·형태: 의자형 고리
  stereo: s('<path d="M8 32L18 24L30 30L40 22L48 26L38 34L26 28L16 36Z" stroke="#0F766E" stroke-width="2.2"/><path d="M18 24V12M38 34V46" stroke="#BE185D" stroke-width="2"/>'),
  // 메커니즘: 굽은 화살표
  mechanism: s('<path d="M10 40C10 18 30 12 40 22" stroke="#BE185D" stroke-width="2.4"/><path d="M40 22L34 22M40 22L40 16" stroke="#BE185D" stroke-width="2.4"/><circle cx="12" cy="44" r="4" fill="#0F766E"/><circle cx="44" cy="30" r="5" stroke="#64748B" stroke-width="2"/>'),
  // 분광 분석 (NMR)
  nmr: s('<path d="M6 46H50" stroke="#64748B" stroke-width="1.6"/><path d="M12 46V36M14 46V28M16 46V36M30 46V14M34 46V20M38 46V14M44 46V32" stroke="#7C3AED" stroke-width="2"/>'),
  // 오비탈: 로브
  orbital: s('<ellipse cx="28" cy="16" rx="8" ry="11" stroke="#0369A1" stroke-width="2" fill="#E0F2FE"/><ellipse cx="28" cy="40" rx="8" ry="11" stroke="#BE185D" stroke-width="2" fill="#FCE7F3"/><circle cx="28" cy="28" r="2.5" fill="#0F172A"/>'),
  // 산-염기: pH 곡선
  acid: s('<path d="M8 8V48H50" stroke="#64748B" stroke-width="1.6"/><path d="M10 42C24 40 24 14 38 14H48" stroke="#0F766E" stroke-width="2.4"/><circle cx="25" cy="28" r="3" fill="#F59E0B"/>'),
  // 방향족: 벤젠
  aromatic: s('<path d="M28 8L45 18V38L28 48L11 38V18Z" stroke="#0F766E" stroke-width="2.2"/><circle cx="28" cy="28" r="10" stroke="#0F766E" stroke-width="1.8"/>'),
  // 대칭: 거울면
  symmetry: s('<path d="M28 6V50" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="28" cy="28" r="6" fill="#0F766E"/><circle cx="14" cy="38" r="4" fill="#0369A1"/><circle cx="42" cy="38" r="4" fill="#0369A1"/><path d="M28 28L14 38M28 28L42 38" stroke="#334155" stroke-width="2"/>'),
  // 착물: 팔면체
  complex: s('<circle cx="28" cy="28" r="5" fill="#0F766E"/><path d="M28 8V48M8 28H48M15 41L41 15" stroke="#334155" stroke-width="1.8"/><circle cx="28" cy="8" r="3.5" fill="#BE185D"/><circle cx="28" cy="48" r="3.5" fill="#BE185D"/><circle cx="8" cy="28" r="3.5" fill="#BE185D"/><circle cx="48" cy="28" r="3.5" fill="#BE185D"/>'),
  // 촉매 순환
  cycle: s('<circle cx="28" cy="28" r="16" stroke="#0F766E" stroke-width="2.2" stroke-dasharray="20 6"/><path d="M44 28L40 22M44 28L48 22" stroke="#0F766E" stroke-width="2.2"/><circle cx="28" cy="28" r="4" fill="#F59E0B"/>'),
  // 고체: 격자
  solid: s('<rect x="12" y="12" width="32" height="32" stroke="#64748B" stroke-width="1.6"/><circle cx="12" cy="12" r="4" fill="#0369A1"/><circle cx="44" cy="12" r="4" fill="#0369A1"/><circle cx="12" cy="44" r="4" fill="#0369A1"/><circle cx="44" cy="44" r="4" fill="#0369A1"/><circle cx="28" cy="28" r="5" fill="#BE185D"/>'),
  // 열화학: 에너지 사다리
  ladder: s('<path d="M10 46H30M18 34H38M26 20H46M14 10H34" stroke="#334155" stroke-width="2"/><path d="M20 46V36" stroke="#BE185D" stroke-width="2.4"/><path d="M40 20V44" stroke="#F59E0B" stroke-width="2.4"/>'),
  // 생화학: 육각 고리 + 사슬
  bio: s('<path d="M12 20L22 14L32 20V32L22 38L12 32Z" stroke="#0F766E" stroke-width="2.2"/><path d="M32 26H40L46 34" stroke="#BE185D" stroke-width="2.2"/><circle cx="22" cy="14" r="2.5" fill="#BE185D"/>'),
};

// 헤더 로고
export const LOGO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>';

// 허브 배너 오른쪽에서 움직이는 작은 그림 (플라스크 거품)
export const HERO_FLASK = `<svg viewBox="0 0 110 95" fill="none">
  <path d="M46 8h18M49 8v24L28 74a8 8 0 0 0 7 12h40a8 8 0 0 0 7-12L61 32V8" stroke="#475569" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M36 62h38l8 14a6 6 0 0 1-5 8H33a6 6 0 0 1-5-8z" fill="#14B8A6" fill-opacity="0.35"/>
  <circle cx="48" cy="72" r="3" fill="#0F766E"><animate attributeName="cy" values="74;50;74" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="2.6s" repeatCount="indefinite"/></circle>
  <circle cx="60" cy="70" r="2.2" fill="#0891B2"><animate attributeName="cy" values="76;46;76" dur="3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="3.2s" repeatCount="indefinite"/></circle>
  <circle cx="54" cy="66" r="1.8" fill="#F59E0B"><animate attributeName="cy" values="72;44;72" dur="2.1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="2.1s" repeatCount="indefinite"/></circle>
</svg>`;
