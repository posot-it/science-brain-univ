/** @type {import('tailwindcss').Config} */
// 분석화학 페이지: 13단원 모두 공통 실험 키트(src/lab-kit)로 그립니다.
export default {
  content: {
    relative: true,
    files: ['../../pages/Analysis-chemical/index.html', './**/*.js', '../lab-kit/**/*.js'],
  },
};
