// 공통 틀(lab-shell)과 React 화면이 함께 보는 작은 상태 저장소
let snapshot = { id: null, predict: false };
const listeners = new Set();

export const labStore = {
  get: () => snapshot,
  set(patch) {
    snapshot = { ...snapshot, ...patch };
    listeners.forEach((fn) => fn());
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
