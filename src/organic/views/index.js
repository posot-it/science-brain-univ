import lab1 from './lab1.js';
import lab2 from './lab2.js';
import lab3 from './lab3.js';
import lab4 from './lab4.js';
import lab5 from './lab5.js';
import lab6 from './lab6.js';
import lab7 from './lab7.js';
import lab8 from './lab8.js';
import lab9 from './lab9.js';
import lab10 from './lab10.js';
import lab11 from './lab11.js';

const LAB_VIEWS = [lab1, lab2, lab3, lab4, lab5, lab6, lab7, lab8, lab9, lab10, lab11];

// 실험실 화면 마크업을 <main id="labMain"> 끝에 차례로 넣습니다.
function mountLabViews() {
  document.getElementById('labMain').insertAdjacentHTML('beforeend', LAB_VIEWS.join('\n'));
}

export { mountLabViews };
