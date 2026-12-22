// 유기화학 제9실 단원 모듈 (공통 실험 키트 src/lab-kit/sim-room.js로 그립니다)
import control9a from './control-9a.js';
import hammett9b from './hammett-9b.js';
import tautomer9c from './tautomer-9c.js';
import conjugation9d from './conjugation-9d.js';

export const LAB9_MODULES = [control9a, hammett9b, tautomer9c, conjugation9d];

// 제10실 · 물리유기·고분자 정량 랩
import sn10a from './sn-10a.js';
import radical10b from './radical-10b.js';
import kie10c from './kie-10c.js';
import polymer10d from './polymer-10d.js';

export const LAB10_MODULES = [sn10a, radical10b, kie10c, polymer10d];

// 제11실 · 반응 이론 (BEP · 마커스 · 해먼드 · HSAB)
import bep11a from './bep-11a.js';
import marcus11b from './marcus-11b.js';
import hammond11c from './hammond-11c.js';
import hsab11d from './hsab-11d.js';

export const LAB11_MODULES = [bep11a, marcus11b, hammond11c, hsab11d];

// 「그래프·식 읽는 법」 카드
import { MODULE_GUIDES } from '../data/guides.js';

[...LAB9_MODULES, ...LAB10_MODULES, ...LAB11_MODULES].forEach((m) => {
  if (!m.meta.guide && MODULE_GUIDES[m.id]) m.meta.guide = MODULE_GUIDES[m.id];
});
