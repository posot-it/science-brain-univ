/* ---------------- 커리큘럼 메타데이터 (6부 12단원) ---------------- */
const CURRICULUM = [
  {
    part: "제1부",
    title: "열역학 법칙과 실제 기체",
    desc: "열기관의 최대 효율 한계와 분자간 상호작용이 만드는 비이상 거동",
    modules: [
      {
        id: "1A",
        code: "1A",
        title: "카르노 순환과 열기관 효율",
        subtitle: "등온·단열 4단계 가역 순환과 PV 폐곡선 면적",
        formula: "η = 1 - T_C / T_H = |W_net| / Q_H",
        keywords: ["등온 팽창", "단열 팽창", "카르노 효율", "PV 순환 적분"]
      },
      {
        id: "1B",
        code: "1B",
        title: "반데르발스 상태방정식과 상전이",
        subtitle: "분자 부피(b)와 인력(a) 보정, 임계점 및 압축인자(Z)",
        formula: "(P + a/V_m²)(V_m - b) = RT",
        keywords: ["반데르발스 등온선", "임계 온도 Tc", "압축인자 Z", "기액 공존"]
      }
    ]
  },
  {
    part: "제2부",
    title: "분자운동론과 반응속도론",
    desc: "기체 분자의 통계적 속력 분포와 다단계 반응의 시간별 농도 진화",
    modules: [
      {
        id: "2A",
        code: "2A",
        title: "맥스웰-볼츠만 속력 분포",
        subtitle: "온도·몰질량에 따른 분포 변화와 특성 속력(vp, vavg, vrms)",
        formula: "f(v) = 4π(M / 2πRT)^(3/2) v² exp(-Mv² / 2RT)",
        keywords: ["최빈 속력 vp", "제곱평균제곱근 vrms", "활성화 장벽", "분포 꼬리"]
      },
      {
        id: "2B",
        code: "2B",
        title: "연속 반응 속도론 (A → B → C)",
        subtitle: "중간체 B의 최대 농도 도달 시간과 정류 상태 근사(SSA)",
        formula: "[B](t) = (k₁ / (k₂ - k₁))[A]₀ (e^(-k₁t) - e^(-k₂t))",
        keywords: ["연속 1차 반응", "중간체 극대점", "정류 상태 근사", "율속 단계"]
      }
    ]
  },
  {
    part: "제3부",
    title: "양자화학과 분자 진동",
    desc: "경계 조건이 만드는 에너지 양자화와 고전 역학을 벗어나는 터널링",
    modules: [
      {
        id: "3A",
        code: "3A",
        title: "1차원 상자 속 입자 모델",
        subtitle: "정상파 파동함수 ψ_n(x), 확률밀도 |ψ_n|², 에너지 양자화",
        formula: "E_n = n²h² / (8mL²),   ψ_n(x) = √(2/L) sin(nπx/L)",
        keywords: ["양자수 n", "마디(Node)", "영점 에너지", "확률 밀도"]
      },
      {
        id: "3B",
        code: "3B",
        title: "양자 조화 진동자와 터널링",
        subtitle: "등간격 진동 준위와 고전적 전환점 바깥 투과 확률",
        formula: "E_v = (v + 1/2)hν,   V(x) = (1/2)k_f x²",
        keywords: ["영점 진동", "에르미트 다항식", "고전적 전환점", "양자 터널링"]
      }
    ]
  },
  {
    part: "제4부",
    title: "평형 전기화학과 전극 동역학",
    desc: "전지 기전력의 열역학적 구동력과 과전압에 따른 전극 반응 속도",
    modules: [
      {
        id: "4A",
        code: "4A",
        title: "네른스트 식과 전지 기전력",
        subtitle: "반응 지수(Q)에 따른 전지 전위 변화와 깁스 자유에너지(ΔrG)",
        formula: "E_cell = E°_cell - (RT / nF) ln Q,   Δ_rG = -nFE_cell",
        keywords: ["다니엘 전지", "반응 지수 Q", "평형 상수 K", "깁스 자유에너지"]
      },
      {
        id: "4B",
        code: "4B",
        title: "버틀러-볼머 식과 타펠 도시",
        subtitle: "과전압(η)에 따른 순전류 밀도와 고과전압 타펠 기울기 해석",
        formula: "j = j₀ [exp((1-α)nFη/RT) - exp(-αnFη/RT)]",
        keywords: ["교환전류밀도 j₀", "과전압 η", "전이계수 α", "타펠 기울기"]
      }
    ]
  },
  {
    part: "제5부",
    title: "상평형과 화학 평형",
    desc: "화학 퍼텐셜이 같아지는 조건: 상 경계 곡선과 깁스 에너지 최소",
    modules: [
      {
        id: "5A",
        code: "5A",
        title: "상평형 그림과 클라우지우스-클라페이롱 식",
        subtitle: "삼중점·임계점, 증기압 곡선과 물의 음의 융해 곡선 기울기",
        formula: "dP/dT = ΔH / (TΔV),   ln P = -ΔvapH/(RT) + C",
        keywords: ["P-T 상평형 그림", "삼중점", "초임계 유체", "끓는점과 압력"],
        isNew: true
      },
      {
        id: "5B",
        code: "5B",
        title: "반응 진행도와 깁스 에너지 최소",
        subtitle: "N₂O₄ ⇌ 2NO₂의 G(ξ) 곡선, 평형 상수와 반트호프 식",
        formula: "Δ_rG = Δ_rG° + RT ln Q,   d ln K / d(1/T) = -Δ_rH°/R",
        keywords: ["반응 진행도 ξ", "혼합 엔트로피", "르샤틀리에", "반트호프 도시"],
        isNew: true
      }
    ]
  },
  {
    part: "제6부",
    title: "통계역학과 분자 분광학",
    desc: "볼츠만 분포가 정하는 준위 점유와, 그것이 스펙트럼 세기로 나타나는 모습",
    modules: [
      {
        id: "6A",
        code: "6A",
        title: "볼츠만 분포와 분자 분배함수",
        subtitle: "준위 간격 대 kT, 축퇴도와 분배함수 q, 평균 에너지",
        formula: "p_i = g_i e^(-ε_i/kT) / q,   q = Σ g_i e^(-ε_i/kT)",
        keywords: ["볼츠만 인자", "분배함수", "회전 축퇴도", "두 준위 계"],
        isNew: true
      },
      {
        id: "6B",
        code: "6B",
        title: "진동-회전 스펙트럼과 결합 길이",
        subtitle: "HCl·DCl·CO의 P·R 가지, 선 간격 2B로 결합 길이 구하기",
        formula: "B = h / (8π²cμr²),   R(J): ν̃₀ + 2B(J+1)",
        keywords: ["ΔJ = ±1", "P·R 가지", "동위원소 효과", "B₁ < B₀"],
        isNew: true
      }
    ]
  }
];

const ALL_MODULES = CURRICULUM.flatMap((c) => c.modules.map((m) => ({ ...m, part: c.part, partTitle: c.title })));

export {
  CURRICULUM,
  ALL_MODULES,
};
