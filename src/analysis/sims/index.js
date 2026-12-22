// 분석화학 13단원 (공통 실험 키트 src/lab-kit/sim-room.js로 그립니다)
import titration1a from './titration-1a.js';
import stdadd1b from './stdadd-1b.js';
import edta1c from './edta-1c.js';
import uvvis2a from './uvvis-2a.js';
import ftir2b from './ftir-2b.js';
import hplc3a from './hplc-3a.js';
import gc3b from './gc-3b.js';
import quad4a from './quad-4a.js';
import cv4b from './cv-4b.js';
import calib5a from './calib-5a.js';
import ttest5b from './ttest-5b.js';
import extract5c from './extract-5c.js';
import quench5d from './quench-5d.js';

const ANALYSIS_MODULES = [titration1a, stdadd1b, edta1c, uvvis2a, ftir2b, hplc3a, gc3b, quad4a, cv4b, calib5a, ttest5b, extract5c, quench5d];

export { ANALYSIS_MODULES };

// 장비 구조와 작동 원리 카드
import { INSTRUMENTS } from './instruments.js';

ANALYSIS_MODULES.forEach((m) => {
  if (!m.meta.instrument && INSTRUMENTS[m.id]) m.meta.instrument = INSTRUMENTS[m.id];
});
