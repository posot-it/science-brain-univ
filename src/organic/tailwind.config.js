/** @type {import('tailwindcss').Config} */
export default {
  // 원래 페이지의 tailwind.config 내용을 그대로 옮기고 content만 더했습니다.
  content: {
    relative: true,
    files: ['../../pages/Organic-chemical/index.html', './**/*.js', '../lab-kit/**/*.js'],
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Pretendard', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        teal: {
          750: '#0d655e',
        }
      }
    },
  },
};
