const LABS_META = [
  {
    id: 1,
    code: '제1실',
    ch: 'Ch. 4',
    cat: 'structure',
    title: '분자 대칭과 점군 · 지표표',
    subtitle: '3D 회전·반사·반사회전 대칭 조작, 지표표 IR/Raman 선택률 및 점군 플로우차트',
    steps: ['분자 선택', 'Cₙ·σ·i·Sₙ 조작 및 회전', '지표표·플로우차트 검증']
  },
  {
    id: 2,
    code: '제2실',
    ch: 'Ch. 10',
    cat: 'coordination',
    title: '결정장 이론과 얀-텔러 효과',
    subtitle: 'Oₕ · T_d · D₄ₕ 갈라짐, JT 신장/압축, 3D d-오비탈 로브 반발 뷰어',
    steps: ['착물 프리셋·기하구조 선택', 'd전자·스핀·오비탈 로브 조작', 'CFSE·ΔE_JT·자기모멘트 진단']
  },
  {
    id: 3,
    code: '제3실',
    ch: 'Ch. 10–11',
    cat: 'coordination',
    title: '리간드장 π-상호작용과 전자 스펙트럼',
    subtitle: 'π-주개 vs π-받개 t₂g 이동, 바닥 항기호·스핀 선택률 및 UV-Vis 보색 관측',
    steps: ['리간드·중심금속 이온 선택', 'π-상호작용 및 Δₒ 비교', 'UV-Vis 피크·보색 용액 확인']
  },
  {
    id: 4,
    code: '제4실',
    ch: 'Ch. 9 & 13',
    cat: 'coordination',
    title: '배위 입체이성질체 & 18전자 조립기',
    subtitle: '3D 회전 cis/trans · fac/mer · Δ/Λ 비교 및 중성법·이온법 실시간 착물 조립기',
    steps: ['이성질체 또는 금속·리간드 조립', '3D 회전·두 계수법 비교', '18전자 규칙 안정성 판별']
  },
  {
    id: 5,
    code: '제5실',
    ch: 'Ch. 5',
    cat: 'structure',
    title: '이원자 분자 오비탈(MO) & s-p 섞임',
    subtitle: '동핵·이종핵 MO 에너지 준위, σ₂p–π₂p 교차 역전, 결합 차수 및 자기성',
    steps: ['동핵·이종핵 분자 선택', 'ΔE(s–p) 섞임 세기 조절', '결합 차수·자기성·로브 확인']
  },
  {
    id: 6,
    code: '제6실',
    ch: 'Ch. 12',
    cat: 'coordination',
    title: '배위화합물 반응 메커니즘 & 트랜스 효과',
    subtitle: 'Pt(II) 시스플라틴 합성 퍼즐 및 팔면체 치환(D/A)·전자 전달(내/외부권)',
    steps: ['목표 이성질체·출발 착물 선택', 'NH₃ / Cl⁻ 단계별 투입', '트랜스 지향 생성물 검증']
  },
  {
    id: 7,
    code: '제7실',
    ch: 'Ch. 14',
    cat: 'coordination',
    title: '유기금속 촉매 순환(Catalytic Cycle)',
    subtitle: '윌킨슨 수소화 · 몬산토 아세트산 · 하이드로포밀화 산화수 & 16e⁻/18e⁻ 추적',
    steps: ['촉매 공정 선택', '순환 단계 이전/다음 이동', '산화수·전자수 게이지 검증']
  },
  {
    id: 8,
    code: '제8실',
    ch: 'Ch. 7',
    cat: 'structure',
    title: '고체 결정 격자 & 띠 이론 탐색기',
    subtitle: 'SC·BCC·FCC·HCP 층 쌓기와 스피넬 구멍 점유, 반도체 도핑 및 페르미 준위',
    steps: ['격자 또는 도핑 유형 선택', '구멍 표시·온도/E_g 조절', '충전율·전도도 원리 확인']
  },
  {
    id: 9,
    code: '제9실',
    ch: 'Ch. 6·7·8·10',
    cat: 'thermo',
    title: '열화학 · 산화환원 · 착물 안정도',
    subtitle: '보른-하버 순환과 격자 에너지, 프로스트 도표 불균등화, 반지름 비 규칙, 킬레이트 효과와 어빙-윌리엄스 계열',
    steps: ['위 탭에서 실험·프리셋 선택', '화합물·반지름·농도 슬라이더 조작', '지표 예측 후 3줄 정리·퀴즈로 확인'],
    isNew: true
  },
  {
    id: 10,
    code: '제10실',
    ch: 'Ch. 8·10·20',
    cat: 'thermo',
    title: '푸르베·엘링엄 도표 · 스핀 교차 · 이중 봉우리',
    subtitle: '철의 E–pH 부식 지도, 산화물 제련 온도, 온도에 따른 고스핀↔저스핀 전환과 자기 모멘트, 3d 금속 수화 엔탈피의 CFSE 효과',
    steps: ['위 탭에서 실험·프리셋 선택', 'pH·전위·온도 슬라이더 조작', '지표 예측 후 3줄 정리·퀴즈로 확인'],
    isNew: true
  },
  {
    id: 11,
    code: '제11실',
    ch: 'Ch. 10·13·15',
    cat: 'coordination',
    title: '리간드와 전자 세기 심화',
    subtitle: 'π-역결합과 CO 진동수(톨먼 변수), 합토수·다리 리간드·직선/굽은 NO·아고스틱 전자 세기, 금속–금속 사중 결합, 역전된 리간드장과 형식 산화수',
    steps: ['위 탭에서 실험·프리셋 선택', '착물·세는 방법·에너지 슬라이더 조작', '지표 예측 후 3줄 정리·퀴즈로 확인'],
    isNew: true
  }
];

export {
  LABS_META,
};
