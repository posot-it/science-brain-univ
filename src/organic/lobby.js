import { LAB_DIRECTORY } from './data/lobby.js';

// -------------------------------------------------------------------------
// 0. 실험실 화면 전환과 예측 모드 (목차·머리글은 공통 틀 src/lab-shell)
// -------------------------------------------------------------------------

const predictListeners = [];
// 제9실처럼 화면을 다시 그리는 실험이 예측 모드 변화를 알 수 있게 합니다.
function onPredictChange(fn) {
  predictListeners.push(fn);
}

// 공통 틀(src/lab-shell)이 단원을 열 때 부릅니다: 해당 실험실 화면만 보이게 합니다.
function enterLab(labNum) {
  const meta = LAB_DIRECTORY.find((l) => l.num === labNum) || LAB_DIRECTORY[0];
  document.getElementById('guideStep1').textContent = meta.g1;
  document.getElementById('guideStep2').textContent = meta.g2;
  document.getElementById('guideStep3').textContent = meta.g3;

  document.querySelectorAll('.lab-section').forEach((sec) => sec.classList.add('hidden'));
  const target = document.getElementById(`lab-${labNum}`);
  if (target) target.classList.remove('hidden');

}

// 공통 틀의 '스스로 예측 모드' 스위치가 부릅니다.
function setPredictMode(on) {
  document.querySelectorAll('.predict-target').forEach((el) => {
    el.classList.toggle('predict-blur', on);
  });
  predictListeners.forEach((fn) => fn(on));
}

function switchSubTab(labNum, code) {
  document.querySelectorAll(`.sub${labNum}-panel`).forEach((p) => {
    p.classList.add('hidden');
    p.classList.remove('grid');
  });
  const target = document.getElementById(`lab${labNum}-panel-${code}`);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('grid');
  }

  document.querySelectorAll(`.sub${labNum}-btn`).forEach((btn) => {
    const isTarget = btn.id === `sub${labNum}-${code}`;
    btn.className = isTarget
      ? `sub${labNum}-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white`
      : `sub${labNum}-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600`;
  });
}

export {
  enterLab,
  setPredictMode,
  switchSubTab,
  onPredictChange,
};
