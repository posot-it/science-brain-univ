import { useState, useSyncExternalStore } from 'react';
import { ALL_MODULES } from './data/curriculum.js';
import { CORE_PRINCIPLES } from './data/presets.js';
import { QUIZ_DATA } from './data/quiz.js';
import { Icon } from './components/Icon.jsx';
import { ModuleLab } from './components/ModuleLab.jsx';
import { SimLab } from './components/SimLab.jsx';
import { SIM_BY_ID } from './sims/index.js';
import { labStore } from './store.js';

/* ---------------- 실험실 본문 (목차·머리글·이전/다음은 공통 틀 src/lab-shell 이 그립니다) ---------------- */
function PhysicalChemistryLab() {
  const { id: activeModuleId, predict: hideResults } = useSyncExternalStore(labStore.subscribe, labStore.get);
  const [quizChoice, setQuizChoice] = useState({});
  const currentModule = ALL_MODULES.find((m) => m.id === activeModuleId);
  if (!currentModule) return null;

  // 2. 집중 실험실 화면
  const quiz = QUIZ_DATA[currentModule.id];
  const chosen = quizChoice[currentModule.id];

  return (
    <div className="text-slate-900">
      {/* 본문 실험 워크스페이스 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* 시뮬레이션 본체 */}
        {SIM_BY_ID[currentModule.id] ? (
          <SimLab key={currentModule.id} module={SIM_BY_ID[currentModule.id]} hideResults={hideResults} />
        ) : (
          <ModuleLab moduleId={currentModule.id} hideResults={hideResults} />
        )}

        {/* 핵심 원리 3줄 요약 */}
        {CORE_PRINCIPLES[currentModule.id] && (
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <span className="w-2 h-2 rounded-full bg-teal-700 inline-block"></span>
              핵심 원리 3줄 요약
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {CORE_PRINCIPLES[currentModule.id].map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </section>
        )}

        {/* 스스로 확인하기 (개념 확인 문항) */}
        {quiz && (
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="help" className="w-4 h-4 text-teal-700" /> 스스로 확인하기
            </div>
            <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">{quiz.q}</p>
            <div className="space-y-2">
              {quiz.options.map((opt, idx) => {
                const isSelected = chosen === idx;
                const isCorrect = idx === quiz.ans;
                let btnClass = "border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-700";
                if (chosen !== undefined) {
                  if (isCorrect) btnClass = "border-teal-600 bg-teal-50 text-teal-900 font-semibold";
                  else if (isSelected) btnClass = "border-rose-400 bg-rose-50 text-rose-900";
                }
                return (
                  <button
                    key={idx}
                    onClick={() => setQuizChoice((prev) => ({ ...prev, [currentModule.id]: idx }))}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between ${btnClass}`}
                  >
                    <span>{idx + 1}. {opt}</span>
                    {chosen !== undefined && isCorrect && <Icon name="check" className="w-4 h-4 text-teal-700 shrink-0" />}
                  </button>
                );
              })}
            </div>
            {chosen !== undefined && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <strong className="text-teal-800">해설:</strong> {quiz.exp}
              </div>
            )}
          </section>
        )}

      </main>
    </div>
  );
}

export { PhysicalChemistryLab };
