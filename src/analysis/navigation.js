import { INSPECTORS } from './data/inspectors.js';
import { MODULE_CONTENT } from './data/moduleContent.js';
import { EXTRA_QUIZZES } from './data/extraQuizzes.js';
import { state, MODULE_ROOM_MAP, ROOMS } from './state.js';
import { buildControls } from './controls.js';
import { renderModule } from './render.js';

// =========================================================================
// NAVIGATION & UI CONTROL FUNCTIONS
// =========================================================================
// 공통 틀이 목차로 돌아갈 때 부릅니다 (애니메이션 멈춤용).
function goHome() {
  state.view = 'lobby';
}

function openModule(modId) {
  state.view = 'lab';
  state.moduleId = modId;
  state.showGuide = false;
  state.quizOpen = true;
  state.quizAnswered = null;
  state.inspector = null;

  // Ensure 3A and 3B start mid-run and playing immediately
  if (modId === '3A') {
    state.m3A.time = 4.2;
    state.m3A.isPlaying = true;
  } else if (modId === '3B') {
    state.m3B.time = 4.5;
    state.m3B.isPlaying = true;
  }

  const roomKey = MODULE_ROOM_MAP[modId];

  const room = ROOMS[roomKey];
  document.getElementById('lab-room-badge').textContent = room.badge;

  const content = MODULE_CONTENT[modId];
  document.getElementById('module-heading').textContent = content.title;
  document.getElementById('chart-title').textContent = content.chartTitle;

  // Guide button reset
  const gBtn = document.getElementById('guide-toggle-btn');
  gBtn.classList.remove('active');
  gBtn.textContent = '[해석 가이드 표시]';
  document.getElementById('guide-summary-strip').classList.add('hidden');

  // Reading Guide card
  document.getElementById('reading-axes').innerHTML = content.axes.map(ax => `<span class="axis-pill">${ax}</span>`).join('');
  document.getElementById('reading-points').innerHTML = content.points.map(pt => `<li>${pt}</li>`).join('');

  // Equation & Theory
  document.getElementById('core-equation').textContent = content.eq;
  document.getElementById('core-theory-text').textContent = content.theory;

  // Reset Inspector
  document.getElementById('inspector-title').textContent = '부품 정밀 진단 · 장치 부위를 클릭하세요';
  document.getElementById('inspector-desc').textContent = '위 실험 장치 도식에서 각 부품(광원, 컬럼, 전극, 검출기 등)을 클릭하면 물리·화학적 작동 원리와 수식이 표시됩니다.';
  document.getElementById('inspector-eq').textContent = 'Click any apparatus part';

  // Render Quiz
  renderQuiz();

  // Build Controls & Render Module
  buildControls(modId);
  renderModule();
}

function inspectPart(partKey) {
  const info = INSPECTORS[state.moduleId]?.[partKey];
  if (!info) return;
  state.inspector = partKey;
  document.getElementById('inspector-title').textContent = '부품 정밀 진단 · ' + info.title;
  document.getElementById('inspector-desc').textContent = info.desc;
  document.getElementById('inspector-eq').textContent = info.eq;
}

function toggleChartGuide() {
  state.showGuide = !state.showGuide;
  const btn = document.getElementById('guide-toggle-btn');
  btn.classList.toggle('active', state.showGuide);
  btn.textContent = state.showGuide ? '[해석 가이드 숨기기]' : '[해석 가이드 표시]';
  renderModule();
}

function toggleQuiz() {
  state.quizOpen = !state.quizOpen;
  document.getElementById('quiz-body').classList.toggle('hidden', !state.quizOpen);
  document.getElementById('quiz-toggle-btn').textContent = state.quizOpen ? '문항 접기' : '문항 펼치기';
}

// 단원 문항 3개 (첫 문항 + 더한 2문항)
const quizList = () => [MODULE_CONTENT[state.moduleId].quiz, ...(EXTRA_QUIZZES[state.moduleId] || [])];

function renderQuiz() {
  document.getElementById('quiz-body').classList.toggle('hidden', !state.quizOpen);
  document.getElementById('quiz-toggle-btn').textContent = state.quizOpen ? '문항 접기' : '문항 펼치기';
  document.getElementById('quiz-body').innerHTML = quizList().map((qData, qi) => `
      <div class="quiz-item">
        <div class="quiz-q">Q${qi + 1}. ${qData.q}</div>
        <div>${qData.opts.map((opt, idx) => `
          <button class="quiz-opt" id="qopt-${qi}-${idx}" onclick="answerQuiz(${qi}, ${idx})">${idx + 1}) ${opt}</button>`).join('')}
        </div>
        <div class="quiz-feedback" id="quiz-feedback-${qi}"></div>
      </div>`).join('');
}

function answerQuiz(qi, idx) {
  const qData = quizList()[qi];
  qData.opts.forEach((_, i) => {
    const el = document.getElementById(`qopt-${qi}-${i}`);
    el.classList.remove('correct', 'wrong');
    if (i === qData.ans) el.classList.add('correct');
    else if (i === idx) el.classList.add('wrong');
  });
  document.getElementById(`quiz-feedback-${qi}`).textContent = (idx === qData.ans ? '정답입니다! ' : '다시 확인해 보세요. ') + qData.exp;
}

export {
  goHome,
  openModule,
  toggleChartGuide,
  toggleQuiz,
  answerQuiz,
  inspectPart,
};
