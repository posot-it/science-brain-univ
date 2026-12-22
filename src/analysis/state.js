// =========================================================================
// GLOBAL APPLICATION STATE & MODULE METADATA
// =========================================================================
const ROOMS = {
  room1: {
    badge: 'ROOM 01 · 제1실 기초·평형 분석실',
    modules: [
      { id: '1A', label: '1A. 다양성자 산-염기 적정 & α' },
      { id: '1B', label: '1B. 표준물 첨가법 & 매트릭스 보정' },
      { id: '1C', label: '1C. EDTA 착물 적정 & K\'f' }
    ]
  },
  room2: {
    badge: 'ROOM 02 · 제2실 분광분석실',
    modules: [
      { id: '2A', label: '2A. UV-Vis 광학 경로 & Beer-Lambert 편차' },
      { id: '2B', label: '2B. FT-IR 마이컬슨 간섭계' }
    ]
  },
  room3: {
    badge: 'ROOM 03 · 제3실 분리분석실',
    modules: [
      { id: '3A', label: '3A. 역상 HPLC & Van Deemter 확산' },
      { id: '3B', label: '3B. 기체 크로마토그래피 (GC) 승온 분석' }
    ]
  },
  room4: {
    badge: 'ROOM 04 · 제4실 질량·전기화학실',
    modules: [
      { id: '4A', label: '4A. 사중극자 질량분석기 이온 필터' },
      { id: '4B', label: '4B. 순환전압전류법 (CV)' }
    ]
  }
};

const MODULE_ROOM_MAP = {
  '1A': 'room1', '1B': 'room1', '1C': 'room1',
  '2A': 'room2', '2B': 'room2',
  '3A': 'room3', '3B': 'room3',
  '4A': 'room4', '4B': 'room4'
};

const state = {
  view: 'lobby',
  moduleId: '1A',
  showGuide: false,
  quizOpen: true,
  quizAnswered: null,
  inspector: null,
  // 1A: Polyprotic Acid Titration
  m1A: { acid: 'H3PO4', volNaOH: 12.5 },
  // 1B: Standard Addition
  m1B: { matrixFactor: 0.62, selectedFlask: 2 },
  // 1C: EDTA Complexation
  m1C: { metal: 'Ca2+', bufferPH: 10.0, volEDTA: 18.0 },
  // 2A: UV-Vis
  m2A: { wavelength: 510, slitWidth: 1.5, conc: 0.45, eps: 2.2 },
  // 2B: FT-IR
  m2B: { sample: 'OH', delta: 0.0, oscillating: false },
  // 3A: HPLC (Initialized at mid-run t=4.2 min, isPlaying=true!)
  m3A: { mode: 'isocratic', acn: 55, gradSlope: 6.0, flowRate: 1.0, colLength: 150, particleSize: 5.0, time: 4.2, isPlaying: true },
  // 3B: GC (Initialized at mid-run t=4.5 min, isPlaying=true!)
  m3B: { initTemp: 60, finalTemp: 240, rampRate: 15, flowGas: 1.5, time: 4.5, isPlaying: true },
  // 4A: Quadrupole MS
  m4A: { targetMZ: 91, uvRatio: 0.85, compound: 'toluene' },
  // 4B: Cyclic Voltammetry
  m4B: { scanRate: 100, e0: 0.25, k0Mode: 'reversible', progress: 0.58, isPlaying: false }
};

export { state, MODULE_ROOM_MAP, ROOMS };
