// 무기화학 제9실 단원 모듈 (공통 실험 키트 src/lab-kit/sim-room.js로 그립니다)
import bornHaber9a from './bornhaber-9a.js';
import frost9b from './frost-9b.js';
import radius9c from './radius-9c.js';
import chelate9d from './chelate-9d.js';

export const LAB9_MODULES = [bornHaber9a, frost9b, radius9c, chelate9d];

// 제10실 · 전기화학·제련·자성·결정장 열역학
import pourbaix10a from './pourbaix-10a.js';
import ellingham10b from './ellingham-10b.js';
import spin10c from './spin-10c.js';
import hump10d from './hump-10d.js';

export const LAB10_MODULES = [pourbaix10a, ellingham10b, spin10c, hump10d];

// 제11실 · 리간드와 전자 세기 심화 (π-역결합 · 합토수/NO · 금속–금속 결합 · 역전된 리간드장)
import backbond11a from './backbond-11a.js';
import count11b from './count-11b.js';
import mmbond11c from './mmbond-11c.js';
import inverted11d from './inverted-11d.js';

export const LAB11_MODULES = [backbond11a, count11b, mmbond11c, inverted11d];

// 제12실 · 유기금속 기본 반응과 촉매 (반응 판별기 · Ar–X 산화적 첨가 · β-수소 제거 · TON/TOF)
import steps12a from './steps-12a.js';
import oxadd12b from './oxadd-12b.js';
import betah12c from './betah-12c.js';
import turnover12d from './turnover-12d.js';

export const LAB12_MODULES = [steps12a, oxadd12b, betah12c, turnover12d];

// 「그래프·식 읽는 법」 카드
import { MODULE_GUIDES } from '../data/guides.js';

[...LAB9_MODULES, ...LAB10_MODULES, ...LAB11_MODULES, ...LAB12_MODULES].forEach((m) => {
  if (!m.meta.guide && MODULE_GUIDES[m.id]) m.meta.guide = MODULE_GUIDES[m.id];
});
