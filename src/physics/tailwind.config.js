/** @type {import('tailwindcss').Config} */
export default {
  // 원래 페이지는 Tailwind 기본 설정을 썼습니다.
  content: {
    relative: true,
    files: ['../../pages/Physics-chemical/index.html', './**/*.{js,jsx}', '../lab-kit/**/*.js'],
  },
};
