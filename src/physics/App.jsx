import { useState } from 'react';
import { ALL_MODULES, CURRICULUM } from './data/curriculum.js';
import { CORE_PRINCIPLES } from './data/presets.js';
import { QUIZ_DATA } from './data/quiz.js';
import { Icon } from './components/Icon.jsx';
import { ModuleLab } from './components/ModuleLab.jsx';
import { SimLab } from './components/SimLab.jsx';
import { SIM_BY_ID } from './sims/index.js';

/* ---------------- 메인 애플리케이션 (로비 + 집중 실험실) ---------------- */
function PhysicalChemistryLab() {
  const [activeModuleId, setActiveModuleId] = useState(null); // null = 로비
  const [hideResults, setHideResults] = useState(false);
  const [quizChoice, setQuizChoice] = useState({});

  const currentIdx = ALL_MODULES.findIndex((m) => m.id === activeModuleId);
  const currentModule = currentIdx >= 0 ? ALL_MODULES[currentIdx] : null;
  const prevModule = currentIdx > 0 ? ALL_MODULES[currentIdx - 1] : null;
  const nextModule = currentIdx >= 0 && currentIdx < ALL_MODULES.length - 1 ? ALL_MODULES[currentIdx + 1] : null;

  // 1. 실험실 로비 화면
  if (!currentModule) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 text-xs font-semibold">
                <Icon name="activity" className="w-3.5 h-3.5" />
                INTERACTIVE PHYSICAL CHEMISTRY LAB
              </div>
              <a
                href="../index.html"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition shrink-0"
              >
                ← 전공 통합 허브
              </a>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              물리화학 전공 실험실
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
              열역학, 분자운동론, 양자화학, 전기화학, 상평형·화학 평형, 통계역학·분광학의 핵심 지배 방정식과 그래프를
              실시간 물리 모션·수치 대입 계산기와 함께 직관적으로 복습하는 가상 실험실입니다.
            </p>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
          {CURRICULUM.map((section) => (
            <section key={section.part} className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between border-b border-slate-200 pb-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">{section.part}</span>
                  <h2 className="text-lg font-bold text-slate-900">{section.title}</h2>
                </div>
                <p className="text-xs text-slate-500 mt-1 sm:mt-0">{section.desc}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.modules.map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => setActiveModuleId(mod.id)}
                    className="group text-left bg-white border border-slate-200 hover:border-teal-600/60 hover:shadow-sm rounded-xl p-5 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-slate-100 group-hover:bg-teal-50 text-slate-700 group-hover:text-teal-800 font-mono-num text-xs font-bold">
                          실험 {mod.code}
                        </span>
                        {mod.isNew && (
                          <span className="ml-1.5 mr-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">NEW</span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 opacity-80 group-hover:opacity-100">
                          실험실 입장 <Icon name="arrowRight" className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{mod.subtitle}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                      <div className="font-mono-num text-xs bg-slate-50 text-slate-800 px-2.5 py-1.5 rounded border border-slate-200/70">
                        {mod.formula}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {mod.keywords.map((kw) => (
                          <span key={kw} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>
    );
  }

  // 2. 집중 실험실 화면
  const quiz = QUIZ_DATA[currentModule.id];
  const chosen = quizChoice[currentModule.id];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-16">
      {/* 상단 고정 네비게이션 */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setActiveModuleId(null)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 shrink-0"
            >
              <Icon name="arrowLeft" className="w-3.5 h-3.5" /> 실험실 목차
            </button>
            <div className="truncate">
              <span className="text-xs font-bold text-teal-700 mr-2">{currentModule.part} · {currentModule.code}</span>
              <span className="text-sm font-bold text-slate-900">{currentModule.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setHideResults(!hideResults)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    hideResults
                      ? "bg-amber-50 border-amber-300 text-amber-800"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
            >
              <Icon name={hideResults ? "eyeOff" : "eye"} className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hideResults ? "예측 모드 켜짐" : "예측 모드 (결과 가리기)"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 본문 실험 워크스페이스 */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* 상단 단원 퀵 스위처 */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ALL_MODULES.map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveModuleId(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
                    m.id === currentModule.id
                      ? "bg-teal-700 text-white border-teal-700"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
            >
              {m.code}. {m.title}
            </button>
          ))}
        </div>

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

        {/* 하단 이전/다음 단원 이동 */}
        <div className="flex items-center justify-between pt-2">
          {prevModule ? (
            <button
              onClick={() => setActiveModuleId(prevModule.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700"
            >
              <Icon name="arrowLeft" className="w-3.5 h-3.5" /> 이전: {prevModule.code} {prevModule.title}
            </button>
          ) : <div />}

          {nextModule ? (
            <button
              onClick={() => setActiveModuleId(nextModule.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-semibold text-white"
            >
              다음: {nextModule.code} {nextModule.title} <Icon name="arrowRight" className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setActiveModuleId(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white"
            >
              전체 목차로 돌아가기
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export { PhysicalChemistryLab };
