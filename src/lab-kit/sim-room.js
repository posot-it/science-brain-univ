// ---------------------------------------------------------
// 단원 모듈(sims/*.js) 여러 개를 한 자리(container)에 띄우는 실험 방
// 프리셋 · 컨트롤 · 그림 · 지표 4개 · 핵심 원리 3줄 · 스스로 확인 퀴즈 3문항을 한 번에 그립니다.
// 물리화학(React), 유기화학, 무기화학 페이지가 함께 씁니다.
//
// 단원 모듈 모양 (고교 K-science와 같음):
//   { id, code, title, defaults, animated?,
//     meta: { subtitle, tags, presets[{label, values}], summary[3], quizzes[3]{q, options, answer, exp},
//             guide?: 그래프·식 읽는 법 (guide.js 참고),
//             instrument?: 장비 구조와 작동 원리 (instrument.js 참고) },
//     controls(p) → HTML,  render(p, t) → { cond, svg, metrics[4] } }
// ---------------------------------------------------------
import { metricCards } from './ui.js';
import { guideCard } from './guide.js';
import { instrumentCard, applyPartFocus } from './instrument.js';

const TAB_ON = 'bg-teal-700 text-white border-teal-700 shadow-sm';
const TAB_OFF = 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50';
const BLUR = ['blur-sm', 'select-none'];

/**
 * @param {HTMLElement} root
 * @param {object} cfg
 * @param {Array} cfg.modules   단원 모듈 목록
 * @param {boolean} [cfg.tabs]  모듈이 여럿일 때 위에 고르기 탭을 둘지
 * @param {boolean} [cfg.predict] 처음 예측 모드(수치 가리기) 상태
 */
export function createSimRoom(root, { modules, tabs = modules.length > 1, predict = false }) {
  const MOD = Object.fromEntries(modules.map((m) => [m.id, m]));
  const params = Object.fromEntries(modules.map((m) => [m.id, { ...m.defaults }]));
  const quiz = {};
  let active = modules[0].id;
  let predictOn = predict;
  let pinsOn = true;
  const instSel = {};
  let raf = null;

  root.innerHTML = `
    ${tabs ? `<div data-role="tabs" class="flex items-center gap-1.5 overflow-x-auto pb-1 mb-4"></div>` : ''}
    <section class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div class="min-w-0">
          <div data-role="code" class="text-[11px] font-mono-num font-bold text-teal-700 uppercase tracking-wide"></div>
          <h3 data-role="title" class="text-base sm:text-lg font-bold text-slate-900 leading-snug"></h3>
          <p data-role="subtitle" class="text-xs text-slate-600 mt-1 leading-relaxed"></p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 lg:justify-end shrink-0 lg:max-w-[50%]">
          <div data-role="presets" class="flex flex-wrap gap-1.5"></div>
          <button type="button" data-role="reset" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">↺ 처음 값</button>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div data-role="controls" class="lg:col-span-4 space-y-2.5"></div>
        <div class="lg:col-span-8 space-y-3 min-w-0">
          <div class="rounded-xl border border-slate-200 bg-slate-50/60 p-2 sm:p-3">
            <div data-role="cond" class="text-[11px] font-mono-num text-slate-500 mb-1 px-1"></div>
            <div data-role="stage" class="w-full"></div>
          </div>
          <div data-role="metrics" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>
          <p data-role="predict-hint" class="hidden text-[11px] text-amber-700">예측 모드: 가려진 수치를 눌러 하나씩 확인해 보세요.</p>
        </div>
      </div>
    </section>
    <div data-role="instrument" class="mt-4"></div>
    <div data-role="guide" class="mt-4"></div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
      <section class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div class="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
          <span class="w-2 h-2 rounded-full bg-teal-700 inline-block"></span> 핵심 원리 3줄 정리
        </div>
        <ol data-role="summary" class="space-y-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed"></ol>
      </section>
      <section class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div class="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
          <span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span> 스스로 확인하기 (3문항)
        </div>
        <div data-role="quizzes" class="space-y-3"></div>
      </section>
    </div>`;

  const $ = (role) => root.querySelector(`[data-role="${role}"]`);

  function stopAnim() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function renderTabs() {
    if (!tabs) return;
    $('tabs').innerHTML = modules.map((m) => `
      <button type="button" data-tab="${m.id}" class="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition ${m.id === active ? TAB_ON : TAB_OFF}">${m.code}. ${m.title}</button>`).join('');
  }

  function renderFrame(withControls) {
    const mod = MOD[active];
    const p = params[active];
    if (withControls) $('controls').innerHTML = mod.controls(p);
    renderInstrument();
    stopAnim();
    const out = mod.render(p, 0);
    $('cond').textContent = out.cond;
    $('stage').innerHTML = out.svg;
    applyPins();
    $('metrics').innerHTML = metricCards(out.metrics);
    applyPredict();
    if (mod.animated) {
      let last = performance.now();
      let time = 0;
      let acc = 0;
      const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += dt;
        acc += dt;
        if (acc >= 0.04 && root.isConnected) {
          acc = 0;
          const o = mod.render(p, time);
          $('stage').innerHTML = o.svg;
          applyPins();
          const vals = $('metrics').querySelectorAll('.metric-val');
          o.metrics.forEach((m, i) => { if (vals[i] && vals[i].textContent !== String(m.value)) vals[i].textContent = m.value; });
        }
        if (root.isConnected) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
  }

  function renderQuizzes() {
    const mod = MOD[active];
    $('quizzes').innerHTML = mod.meta.quizzes.map((qz, qi) => {
      const picked = quiz[`${active}-${qi}`];
      const answered = picked !== undefined;
      const correct = picked === qz.answer;
      return `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <p class="text-xs font-semibold text-slate-800 mb-2 leading-relaxed">Q${qi + 1}. ${qz.q}</p>
          <div class="space-y-1.5">
            ${qz.options.map((opt, oi) => {
              let cls = 'bg-white border-slate-200 text-slate-700 hover:border-slate-400';
              if (answered && oi === qz.answer) cls = 'bg-teal-50 border-teal-700 text-teal-900 font-semibold';
              else if (answered && oi === picked) cls = 'bg-rose-50 border-rose-500 text-rose-800';
              return `<button type="button" data-quiz="${qi}" data-opt="${oi}" class="w-full text-left px-3 py-1.5 text-xs rounded-lg border transition ${cls}"><span class="font-mono-num mr-1.5">${oi + 1})</span>${opt}</button>`;
            }).join('')}
          </div>
          ${answered ? `
            <div class="mt-2 p-2.5 rounded-lg text-[11px] leading-relaxed ${correct ? 'bg-teal-50/90 text-teal-900 border border-teal-200' : 'bg-amber-50 text-amber-900 border border-amber-200'}">
              <strong>${correct ? '정답입니다!' : '오답 확인:'}</strong> ${qz.exp}
            </div>` : ''}
        </div>`;
    }).join('');
  }

  function show(id) {
    if (!MOD[id]) return;
    active = id;
    const mod = MOD[id];
    renderTabs();
    $('code').textContent = `실험 ${mod.code}`;
    $('title').textContent = mod.title;
    $('subtitle').textContent = mod.meta.subtitle;
    $('presets').innerHTML = mod.meta.presets.map((pr, i) => `
      <button type="button" data-preset="${i}" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border bg-teal-50/80 text-teal-800 border-teal-200/80 hover:bg-teal-100 transition">⚡ ${pr.label}</button>`).join('');
    $('summary').innerHTML = mod.meta.summary.map((line, i) => `
      <li class="flex items-start gap-2.5">
        <span class="font-mono-num text-[11px] font-bold border text-teal-700 bg-teal-50 border-teal-200 rounded px-1.5 py-0.5 mt-0.5 shrink-0">0${i + 1}</span>
        <span>${line}</span>
      </li>`).join('');
    renderGuide();
    renderQuizzes();
    renderFrame(true);
  }

  function applyPins() {
    root.querySelectorAll('[data-role="stage"] .guide-pin').forEach((g) => { g.style.display = pinsOn ? '' : 'none'; });
  }

  function renderInstrument() {
    const inst = MOD[active].meta.instrument;
    $('instrument').classList.toggle('hidden', !inst);
    if (!inst) { $('instrument').innerHTML = ''; return; }
    const sel = instSel[active] || inst.parts[0].id;
    $('instrument').innerHTML = instrumentCard(inst, params[active], sel);
    applyPartFocus($('instrument'), sel);
  }

  function renderGuide() {
    const mod = MOD[active];
    const g = mod.meta.guide;
    $('guide').innerHTML = guideCard(g, { pins: !!(g && g.points && g.points.some((pt) => pt.n)), pinsOn });
    $('guide').classList.toggle('hidden', !g);
  }

  function applyPredict() {
    $('predict-hint').classList.toggle('hidden', !predictOn);
    root.querySelectorAll('.metric-val').forEach((el) => {
      BLUR.forEach((c) => el.classList.toggle(c, predictOn));
      el.style.cursor = predictOn ? 'pointer' : '';
    });
  }

  function setParam(key, val, fromSlider) {
    params[active][key] = val;
    if (fromSlider) {
      // 끄는 동안 컨트롤 전체를 다시 그리면 손잡이를 놓치므로 그림과 숫자만 바꿉니다.
      renderFrame(false);
      const tmp = document.createElement('div');
      tmp.innerHTML = MOD[active].controls(params[active]);
      const fresh = tmp.querySelector(`[data-shown="${key}"]`);
      const shown = root.querySelector(`[data-role="controls"] [data-shown="${key}"]`);
      if (fresh && shown) shown.textContent = fresh.textContent;
      return;
    }
    renderFrame(true);
  }

  // ---------- 이벤트 (한 곳에서 받기) ----------
  root.addEventListener('click', (e) => {
    const part = e.target.closest('[data-part]');
    if (part && root.contains(part)) { instSel[active] = part.dataset.part; renderInstrument(); return; }
    const t = e.target.closest('button, .metric-val');
    if (!t || !root.contains(t)) return;
    if (t.classList.contains('metric-val')) {
      if (predictOn) BLUR.forEach((c) => t.classList.toggle(c));
      return;
    }
    if (t.dataset.tab) { show(t.dataset.tab); return; }
    if (t.dataset.role === 'pins') { pinsOn = !pinsOn; renderGuide(); applyPins(); return; }
    if (t.dataset.preset !== undefined) {
      Object.assign(params[active], MOD[active].meta.presets[Number(t.dataset.preset)].values);
      renderFrame(true);
      return;
    }
    if (t.dataset.role === 'reset') { params[active] = { ...MOD[active].defaults }; renderFrame(true); return; }
    if (t.dataset.quiz !== undefined) {
      quiz[`${active}-${t.dataset.quiz}`] = Number(t.dataset.opt);
      renderQuizzes();
      return;
    }
    if (t.dataset.k && t.dataset.v !== undefined) setParam(t.dataset.k, JSON.parse(decodeURIComponent(t.dataset.v)));
  });
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.type === 'range' && t.dataset.k) setParam(t.dataset.k, Number(t.value), true);
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.type === 'range' && t.dataset.k) renderFrame(true);
  });

  show(active);

  return {
    show,
    setPredict(on) { predictOn = on; applyPredict(); },
    destroy() { stopAnim(); root.innerHTML = ''; },
  };
}
