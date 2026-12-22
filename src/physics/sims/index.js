// 물리화학 실험실의 모든 단원 모듈 (공통 실험 키트 src/lab-kit/sim-room.js로 그립니다)
import carnot1a from './carnot-1a.js';
import vdw1b from './vdw-1b.js';
import mb2a from './mb-2a.js';
import consecutive2b from './consecutive-2b.js';
import pib3a from './pib-3a.js';
import qho3b from './qho-3b.js';
import nernst4a from './nernst-4a.js';
import bv4b from './bv-4b.js';
import phase5a from './phase-5a.js';
import equilibrium5b from './equilibrium-5b.js';
import boltzmann6a from './boltzmann-6a.js';
import rovib6b from './rovib-6b.js';
import { GUIDES } from './guides.js';

const SIM_MODULES = [carnot1a, vdw1b, mb2a, consecutive2b, pib3a, qho3b, nernst4a, bv4b, phase5a, equilibrium5b, boltzmann6a, rovib6b];
SIM_MODULES.forEach((m) => { if (!m.meta.guide && GUIDES[m.id]) m.meta.guide = GUIDES[m.id]; });
const SIM_BY_ID = Object.fromEntries(SIM_MODULES.map((m) => [m.id, m]));

export { SIM_MODULES, SIM_BY_ID };
