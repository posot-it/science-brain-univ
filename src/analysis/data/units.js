// 공통 틀(목차 카드)에 보이는 분석화학 단원 목록
const GROUPS = {
  room1: { label: '제1실 · 기초·평형', color: 'teal', icon: 'titration' },
  room2: { label: '제2실 · 분광분석', color: 'indigo', icon: 'spectro' },
  room3: { label: '제3실 · 분리분석', color: 'amber', icon: 'chroma' },
  room4: { label: '제4실 · 질량·전기화학', color: 'rose', icon: 'mass' },
  room5: { label: '제5실 · 정량 데이터·시료 처리', color: 'sky', icon: 'equilibrium' },
};

const UNITS = [
  { id: '1A', code: '1A', group: 'room1', title: '다양성자 산-염기 적정 & 분율 조성(α)', goal: 'pH 적정 곡선과 화학종 분율 다이어그램을 실시간으로 함께 봅니다.', tags: ['당량점', '완충 구간', '분율 α'], preview: 'pH = pKa + log([A⁻]/[HA])' },
  { id: '1B', code: '1B', group: 'room1', title: '표준물 첨가법 & 매트릭스 방해 보정', goal: '부피 플라스크 5개 분석과 x축 음의 절편 외삽으로 미지 농도를 구합니다.', tags: ['표준물 첨가', '매트릭스 효과', '외삽'], preview: 'C_x = −(x 절편) × 희석 배율' },
  { id: '1C', code: '1C', group: 'room1', title: 'EDTA 착물 적정 & 조건부 형성상수', goal: '완충 pH에 따른 α_Y⁴⁻ 변화와 종말점 급변 구간을 비교합니다.', tags: ['EDTA', "K'f = α·Kf", '금속 지시약'], preview: "K'f = α_Y⁴⁻ · Kf" },
  { id: '2A', code: '2A', group: 'room2', title: 'UV-Vis 분광광도계 광학 경로 & 편차', goal: '출구 슬릿 폭과 미광·다색광이 검정곡선을 휘게 만드는 이유를 봅니다.', tags: ['Beer-Lambert', '미광', '슬릿 폭'], preview: 'A = εbc' },
  { id: '2B', code: '2B', group: 'room2', title: 'FT-IR 마이컬슨 간섭계 & 스펙트럼', goal: '광로차 δ에 따른 인터페로그램 Centerburst와 푸리에 변환 스펙트럼을 연결합니다.', tags: ['간섭계', '푸리에 변환', '파수'], preview: 'I(δ) = ∫ B(ν̃) cos(2πν̃δ) dν̃' },
  { id: '3A', code: '3A', group: 'room3', title: '역상 HPLC & Van Deemter 확산', goal: '등용매·기울기 용리와 유속별 이론단 높이 H = A + B/u + Cu를 비교합니다.', tags: ['역상 HPLC', 'Van Deemter', '분리능'], preview: 'H = A + B/u + C·u' },
  { id: '3B', code: '3B', group: 'room3', title: '기체 크로마토그래피 (GC) 승온 분석', goal: '오븐 온도 프로그램으로 탄소수별 알케인 피크 간격을 맞춥니다.', tags: ['승온 분석', '머무름 시간', '일반 용리 문제'], preview: 't_R ∝ e^(ΔH/RT)' },
  { id: '4A', code: '4A', group: 'room4', title: '사중극자(Quadrupole) 질량분석기', goal: 'DC/RF 전압 비율로 특정 m/z 이온의 궤적만 안정하게 통과시킵니다.', tags: ['m/z', '안정 영역', '질량 필터'], preview: 'U/V 비 → 통과 m/z 선택' },
  { id: '4B', code: '4B', group: 'room4', title: '순환전압전류법 (Cyclic Voltammetry)', goal: '전극 확산층 농도 기울기와 오리 모양 전류-전위 곡선을 함께 봅니다.', tags: ['CV', '확산층', 'Randles–Ševčík'], preview: 'i_p ∝ n^(3/2) A D^(1/2) C v^(1/2)' },
  { id: '5A', code: '5A', group: 'room5', isNew: true, title: '검량선 · 최소제곱 회귀 · 검출 한계', goal: '표준 수와 잡음을 바꾸며 R², 시료 농도 불확도, LOD·LOQ를 계산합니다.', tags: ['검량선', 'LOD/LOQ', '불확도'], preview: 'LOD = 3.3 s_y / m' },
  { id: '5B', code: '5B', group: 'room5', isNew: true, title: '반복 측정의 신뢰 구간과 t-검정', goal: '인증 표준물질과 내 측정값의 차이가 우연인지 계통 오차인지 판정합니다.', tags: ['신뢰 구간', 't-검정', '계통 오차'], preview: 'x̄ ± t·s/√n' },
  { id: '5C', code: '5C', group: 'room5', isNew: true, title: '용매 추출과 분배 계수', goal: 'pH와 추출 횟수에 따라 약산이 유기층으로 옮겨 가는 비율을 봅니다.', tags: ['K_D', '분배비 D', '분액 깔때기'], preview: 'D = K_D[H⁺]/([H⁺]+K_a)' },
  { id: '5D', code: '5D', group: 'room5', isNew: true, title: '형광 분광법과 Stern-Volmer 소광', goal: '소광제 농도·온도·수명으로 동적 소광과 정적 소광을 구별합니다.', tags: ['형광', 'Stern-Volmer', '형광 수명'], preview: 'F₀/F = 1 + K_SV[Q]' },
];

export { UNITS, GROUPS };
