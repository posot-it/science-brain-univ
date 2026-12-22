/** @type {import('tailwindcss').Config} */
// 분석화학 페이지는 원래 순수 CSS라서, 공통 실험 키트(제5실)에 필요한 유틸리티만 만듭니다.
// preflight(초기화)를 끄고 utilities만 넣어 기존 화면에는 영향을 주지 않습니다.
export default {
  content: {
    relative: true,
    files: ['./sims/**/*.js', '../lab-kit/**/*.js'],
  },
  corePlugins: { preflight: false },
};
