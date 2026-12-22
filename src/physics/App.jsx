import { useSyncExternalStore } from 'react';
import { SimLab } from './components/SimLab.jsx';
import { SIM_BY_ID } from './sims/index.js';
import { labStore } from './store.js';

/* ---------------- 실험실 본문 (목차·머리글·이전/다음은 공통 틀 src/lab-shell 이 그립니다) ---------------- */
function PhysicalChemistryLab() {
  const { id, predict } = useSyncExternalStore(labStore.subscribe, labStore.get);
  const module = SIM_BY_ID[id];
  if (!module) return null;
  return (
    <div className="text-slate-900 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SimLab key={module.id} module={module} hideResults={predict} />
    </div>
  );
}

export { PhysicalChemistryLab };
