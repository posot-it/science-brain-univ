// 물리화학 실험실에 새로 더한 단원 모듈 (공통 실험 키트 src/lab-kit/sim-room.js로 그립니다)
import phase5a from './phase-5a.js';
import equilibrium5b from './equilibrium-5b.js';
import boltzmann6a from './boltzmann-6a.js';
import rovib6b from './rovib-6b.js';

const SIM_MODULES = [phase5a, equilibrium5b, boltzmann6a, rovib6b];
const SIM_BY_ID = Object.fromEntries(SIM_MODULES.map((m) => [m.id, m]));

export { SIM_MODULES, SIM_BY_ID };
