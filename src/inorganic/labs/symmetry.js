import { SYM_MOLECULES } from '../data/symmetry.js';
import { currentLabId } from '../lobby.js';
import { syncReduction, initReduction } from './reduction.js';

/* ==========================================================================
   제1실: 분자 대칭과 점군 · 지표표 · 플로우차트 (Ch. 4)
========================================================================== */

let symState = { molIdx: 0, rotY: 0.25, rotX: 0.18, op: 'identity' };

function setLab1SubTab(tab) {
  document.getElementById('lab1TablePanel').classList.toggle('hidden', tab !== 'table');
  document.getElementById('lab1GroupsPanel').classList.toggle('hidden', tab !== 'groups');
  document.getElementById('lab1QuizPanel').classList.toggle('hidden', tab !== 'quiz');
  document.getElementById('lab1ReducePanel').classList.toggle('hidden', tab !== 'reduce');

  const activeCls = 'px-2 py-1 rounded-lg text-xs font-semibold btn-teal';
  const normalCls = 'px-2 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700';
  document.getElementById('lab1TabTable').className = tab === 'table' ? activeCls : normalCls;
  document.getElementById('lab1TabGroups').className = tab === 'groups' ? activeCls : normalCls;
  document.getElementById('lab1TabQuiz').className = tab === 'quiz' ? activeCls : normalCls;
  document.getElementById('lab1TabReduce').className = tab === 'reduce' ? activeCls : normalCls;

  if (tab === 'quiz') resetFlowQuiz();
}

function initLab1Buttons() {
  const wrap = document.getElementById('symMolButtons');
  wrap.innerHTML = SYM_MOLECULES.map((m, idx) => `
        <button onclick="selectSymMol(${idx})" data-sym-mol="${idx}" class="sym-mol-btn px-2.5 py-2 rounded-xl text-xs font-semibold text-left border transition ${idx === 0 ? 'btn-teal border-teal-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}">
          ${m.name}
        </button>
      `).join('');

  initReduction();

  const svg = document.getElementById('symSvg');
  let dragging = false, lastX = 0, lastY = 0;
  svg.addEventListener('mousedown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => dragging = false);
  window.addEventListener('mousemove', e => {
    if (!dragging || currentLabId !== 1) return;
    symState.rotY += (e.clientX - lastX) * 0.01;
    symState.rotX += (e.clientY - lastY) * 0.01;
    lastX = e.clientX; lastY = e.clientY;
    renderLab1();
  });
}

function selectSymMol(idx) {
  symState.molIdx = idx;
  symState.op = 'identity';
  document.querySelectorAll('.sym-mol-btn').forEach((b, i) => {
    b.className = i === idx
      ? 'sym-mol-btn px-2.5 py-2 rounded-xl text-xs font-semibold text-left border btn-teal border-teal-700 transition'
      : 'sym-mol-btn px-2.5 py-2 rounded-xl text-xs font-semibold text-left border bg-white border-slate-200 text-slate-700 hover:bg-slate-50 transition';
  });
  renderLab1();
  resetFlowQuiz();
}

function triggerSymOp(op) {
  symState.op = op;
  const labels = {
    identity: '기준 배치 (E)',
    rotate: '주축 회전 적용 (Cₙ)',
    reflect: '거울면 반사 적용 (σ: x → -x)',
    invert: '반전 중심 적용 (i: (x,y,z) → (-x,-y,-z))',
    improper: '반사회전 적용 (Sₙ = σₕ · Cₙ)'
  };
  document.getElementById('symOpStatus').textContent = `현재 상태: ${labels[op]}`;
  renderLab1();
}

// 돌리거나 조작한 분자를 처음 보던 방향 · 기준 배치로 되돌립니다.
function resetSymView() {
  symState.rotY = 0.25;
  symState.rotX = 0.18;
  triggerSymOp('identity');
}

function project3D(x, y, z, rx, ry) {
  const cosY = Math.cos(ry), sinY = Math.sin(ry);
  let x1 = x * cosY - z * sinY;
  let z1 = x * sinY + z * cosY;
  const cosX = Math.cos(rx), sinX = Math.sin(rx);
  let y2 = y * cosX - z1 * sinX;
  let z2 = y * sinX + z1 * cosX;
  const scale = 290 / (290 - z2);
  return { px: 260 + x1 * scale, py: 175 + y2 * scale, depth: z2, scale };
}

function renderLab1() {
  const mol = SYM_MOLECULES[symState.molIdx];
  document.getElementById('symPointGroupBadge').textContent = mol.pg;
  document.getElementById('symElementsList').innerHTML = mol.elements.map(el =>
    `<span class="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 font-mono-num text-xs font-semibold">${el}</span>`
  ).join('');
  document.getElementById('symStepsBox').innerHTML = mol.steps.map(s => `<div>${s}</div>`).join('');
  document.getElementById('symIrRamanNote').textContent = mol.irRaman;

  // 전체 지표표와 가약→기약 연습 (분자가 바뀔 때만 새로 그림)
  syncReduction(mol.id, mol.pg);

  const showGhost = document.getElementById('symGhostToggle').checked;
  const showOverlay = document.getElementById('symOverlayToggle') ? document.getElementById('symOverlayToggle').checked : true;

  // 분자별 실제 3D 주축 방향 (BF3, PtCl4, H2O2는 Z축이 주축 / 나머지는 Y축이 주축)
  const isZAxis = ['BF3', 'PtCl4', 'H2O2'].includes(mol.id);

  const transformed = mol.atoms.map(a => {
    let { x, y, z } = a;
    const ang = mol.pg.includes('5') ? (2 * Math.PI) / 5 : (mol.pg.includes('4') ? Math.PI / 2 : (mol.pg.includes('3') ? (2 * Math.PI) / 3 : Math.PI));

    if (symState.op === 'rotate') {
      if (isZAxis) {
        const nx = x * Math.cos(ang) - y * Math.sin(ang);
        const ny = x * Math.sin(ang) + y * Math.cos(ang);
        x = nx; y = ny;
      } else {
        const nx = x * Math.cos(ang) - z * Math.sin(ang);
        const nz = x * Math.sin(ang) + z * Math.cos(ang);
        x = nx; z = nz;
      }
    } else if (symState.op === 'reflect') {
      x = -x;
    } else if (symState.op === 'invert') {
      x = -x; y = -y; z = -z;
    } else if (symState.op === 'improper') {
      if (isZAxis) {
        const nx = x * Math.cos(ang) - y * Math.sin(ang);
        const ny = x * Math.sin(ang) + y * Math.cos(ang);
        x = nx; y = ny; z = -z;
      } else {
        const nx = x * Math.cos(ang) - z * Math.sin(ang);
        const nz = x * Math.sin(ang) + z * Math.cos(ang);
        x = nx; z = nz; y = -y;
      }
    }
    return { ...a, ...project3D(x, y, z, symState.rotX, symState.rotY) };
  });

  const origProj = mol.atoms.map(a => ({ ...a, ...project3D(a.x, a.y, a.z, symState.rotX, symState.rotY) }));

  let svgContent = `
        <defs>
          <radialGradient id="atomShade" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#000000" stop-opacity="0.18" />
          </radialGradient>
        </defs>
      `;

  // ★ 3D 좌표를 통과하는 대칭 요소 (분자와 함께 회전!)
  if (showOverlay || symState.op !== 'identity') {
    // 1) 주축 (Cn) 3D 선분 & 주축 둘레 3D 회전 궤도 화살표
    const axTop = isZAxis ? project3D(0, 0, 128, symState.rotX, symState.rotY) : project3D(0, -128, 0, symState.rotX, symState.rotY);
    const axBot = isZAxis ? project3D(0, 0, -128, symState.rotX, symState.rotY) : project3D(0, 128, 0, symState.rotX, symState.rotY);

    const ringPts = [];
    for (let k = 0; k <= 16; k++) {
      const t = (k / 16) * (Math.PI * 1.55);
      const r = 24;
      const p3 = isZAxis
        ? project3D(r * Math.cos(t), r * Math.sin(t), 102, symState.rotX, symState.rotY)
        : project3D(r * Math.cos(t), -102, r * Math.sin(t), symState.rotX, symState.rotY);
      ringPts.push(`${p3.px.toFixed(1)},${p3.py.toFixed(1)}`);
    }
    const tip = ringPts[ringPts.length - 1].split(',');

    svgContent += `
          <line x1="${axBot.px}" y1="${axBot.py}" x2="${axTop.px}" y2="${axTop.py}" stroke="#0F766E" stroke-width="2.2" stroke-dasharray="6,4" />
          <polyline points="${ringPts.join(' ')}" fill="none" stroke="#0F766E" stroke-width="2" />
          <circle cx="${tip[0]}" cy="${tip[1]}" r="3.2" fill="#0F766E" />
          <text x="${axTop.px + 10}" y="${axTop.py - 4}" fill="#0F766E" font-size="11" font-weight="700">주축 (Cₙ)</text>
        `;

    // 2) 수직/이면각 거울면 (σv 또는 σd) — x = 0 평면 (주축을 포함하며 분자와 함께 회전)
    if (mol.flow.sigmav || symState.op === 'reflect') {
      const isRefOp = symState.op === 'reflect';
      const corners = [
        project3D(0, -105, -105, symState.rotX, symState.rotY),
        project3D(0, -105, 105, symState.rotX, symState.rotY),
        project3D(0, 105, 105, symState.rotX, symState.rotY),
        project3D(0, 105, -105, symState.rotX, symState.rotY)
      ];
      const polyStr = corners.map(c => `${c.px.toFixed(1)},${c.py.toFixed(1)}`).join(' ');
      svgContent += `
            <polygon points="${polyStr}"
              fill="#0284C7" fill-opacity="${isRefOp ? '0.24' : '0.10'}"
              stroke="#0284C7" stroke-width="${isRefOp ? '2' : '1.3'}" stroke-dasharray="4,3" />
            <text x="${corners[1].px + 6}" y="${corners[1].py}" fill="#0284C7" font-size="11" font-weight="700">거울면 (σ)</text>
          `;
    }

    // 3) 수평 거울면 (σh) 또는 반사회전(Sn) 기준면 — 주축에 수직인 3D 평면
    if (mol.flow.sigmah || symState.op === 'improper') {
      const isImp = symState.op === 'improper';
      const hCorners = isZAxis
        ? [
            project3D(-105, -105, 0, symState.rotX, symState.rotY),
            project3D(105, -105, 0, symState.rotX, symState.rotY),
            project3D(105, 105, 0, symState.rotX, symState.rotY),
            project3D(-105, 105, 0, symState.rotX, symState.rotY)
          ]
        : [
            project3D(-105, 0, -105, symState.rotX, symState.rotY),
            project3D(105, 0, -105, symState.rotX, symState.rotY),
            project3D(105, 0, 105, symState.rotX, symState.rotY),
            project3D(-105, 0, 105, symState.rotX, symState.rotY)
          ];
      const hPoly = hCorners.map(c => `${c.px.toFixed(1)},${c.py.toFixed(1)}`).join(' ');
      svgContent += `
            <polygon points="${hPoly}"
              fill="${isImp ? '#7C3AED' : '#0D9488'}" fill-opacity="${isImp ? '0.20' : '0.09'}"
              stroke="${isImp ? '#7C3AED' : '#0D9488'}" stroke-width="1.5" stroke-dasharray="5,3" />
            <text x="${hCorners[1].px + 6}" y="${hCorners[1].py}" fill="${isImp ? '#7C3AED' : '#0D9488'}" font-size="11" font-weight="700">${isImp ? 'Sₙ = σₕ·Cₙ' : '수평면 (σₕ)'}</text>
          `;
    }

    // 4) 반전 중심 (i) — 3D 원점 (0,0,0) 및 대칭 연결선
    const hasInv = mol.elements.some(e => e.includes('i')) || symState.op === 'invert';
    if (hasInv) {
      const center3D = project3D(0, 0, 0, symState.rotX, symState.rotY);
      svgContent += `
            <circle cx="${center3D.px}" cy="${center3D.py}" r="13" fill="#F59E0B" fill-opacity="0.25" stroke="#D97706" stroke-width="2" stroke-dasharray="3,2" />
            <text x="${center3D.px + 15}" y="${center3D.py - 10}" fill="#B45309" font-size="11" font-weight="700">반전 중심 (i)</text>
          `;
    }
  }

  // 결합선 + 원자를 깊이(depth) 순으로 통합 정렬 (앞뒤 구분)
  const renderQueue = [];
  mol.bonds.forEach(([i, j]) => {
    const a = transformed[i], b = transformed[j];
    renderQueue.push({ type: 'bond', depth: (a.depth + b.depth) / 2, a, b });
  });
  transformed.forEach(at => renderQueue.push({ type: 'atom', depth: at.depth, at }));
  renderQueue.sort((u, v) => u.depth - v.depth);

  if (showGhost && symState.op !== 'identity') {
    origProj.forEach(g => {
      svgContent += `<circle cx="${g.px}" cy="${g.py}" r="${g.r * g.scale}" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3,3" />`;
    });
  }

  renderQueue.forEach(item => {
    if (item.type === 'bond') {
      const { a, b, depth } = item;
      const isBack = depth < -8;
      svgContent += `<line x1="${a.px}" y1="${a.py}" x2="${b.px}" y2="${b.py}"
            stroke="${isBack ? '#CBD5E1' : '#64748B'}"
            stroke-width="${isBack ? 2.8 : 4.6}"
            stroke-opacity="${isBack ? 0.72 : 0.95}"
            stroke-linecap="round" />`;
    } else {
      const { at } = item;
      const isBack = at.depth < -10;
      const isFront = at.depth > 10;
      const rScaled = at.r * at.scale;
      svgContent += `
            <g opacity="${isBack ? '0.62' : '1'}">
              <circle cx="${at.px}" cy="${at.py}" r="${rScaled}" fill="${at.color}"
                stroke="${isFront ? '#0F172A' : '#FFFFFF'}" stroke-width="${isFront ? '2.2' : '1.5'}" />
              <circle cx="${at.px}" cy="${at.py}" r="${rScaled}" fill="url(#atomShade)" />
              <text x="${at.px}" y="${at.py + 3.5}" text-anchor="middle" fill="#FFFFFF" font-size="${Math.max(8.5, 10 * at.scale)}" font-weight="700">${at.el}</text>
              ${isFront ? `<text x="${at.px}" y="${at.py - rScaled - 4}" text-anchor="middle" fill="#0F766E" font-size="8.5" font-weight="700">앞</text>` : ''}
              ${isBack ? `<text x="${at.px}" y="${at.py + rScaled + 9}" text-anchor="middle" fill="#94A3B8" font-size="8" font-weight="600">뒤</text>` : ''}
            </g>
          `;
    }
  });

  document.getElementById('symSvg').innerHTML = svgContent;
}

// 점군 판별 플로우차트 퀴즈 로직
let flowStep = 1;
function resetFlowQuiz() {
  flowStep = 1;
  renderFlowQuizStep();
}
function renderFlowQuizStep() {
  const mol = SYM_MOLECULES[symState.molIdx];
  const qMap = {
    1: `1단계: 현재 보고 있는 ${mol.name} 분자는 일직선형(C∞v/D∞h) 또는 정사면체·정팔면체 같은 고대칭 다면체(Td, Oh)인가요?`,
    2: `2단계: 주회전축(Cₙ)에 수직인 n개의 C₂ 축(n C₂ ⊥ Cₙ)이 존재하나요? (D 군 vs C/S 군 판별)`,
    3: `3단계: 주축(Cₙ)에 수직인 수평 거울면(σₕ)이 존재하나요?`,
    4: `4단계: 주축을 포함하는 수직/이면각 거울면(σᵥ 또는 σ_d)이 존재하나요?`
  };
  document.getElementById('flowStepLabel').textContent = `Miessler 점군 판별 트리 · Step ${flowStep}`;
  document.getElementById('flowQuestionText').textContent = qMap[flowStep];
  document.getElementById('flowBtnWrap').innerHTML = `
        <button onclick="answerFlowQuiz(true)" class="px-3.5 py-1.5 rounded-lg text-xs font-bold btn-teal">예 (Yes)</button>
        <button onclick="answerFlowQuiz(false)" class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50">아니오 (No)</button>
      `;
}
function answerFlowQuiz(ans) {
  const mol = SYM_MOLECULES[symState.molIdx];
  const f = mol.flow;
  const fb = document.getElementById('flowFeedbackBox');

  if (flowStep === 1) {
    if (ans !== f.highSym) {
      fb.innerHTML = `<strong class="text-rose-700">다시 관찰해 보세요!</strong> ${f.highSym ? '정사면체·정팔면체는 C₃ 축이 여러 개인 고대칭 군입니다.' : '이 분자는 단일 주축을 갖는 일반 대칭 분자입니다.'}`;
      return;
    }
    if (f.highSym) {
      fb.innerHTML = `<strong class="text-teal-800">정답입니다!</strong> 고대칭 다면체 분자로 최종 점군은 <strong>${mol.pg}</strong> 입니다.`;
      document.getElementById('flowBtnWrap').innerHTML = '';
      return;
    }
    flowStep = 2; renderFlowQuizStep();
  } else if (flowStep === 2) {
    if (ans !== f.perpC2) {
      fb.innerHTML = `<strong class="text-rose-700">다시 확인해 보세요!</strong> 주축에 수직인 n개의 C₂ 축이 ${f.perpC2 ? '존재하므로 D 계열 군입니다.' : '없으므로 C 또는 S 계열 군입니다.'}`;
      return;
    }
    flowStep = 3; renderFlowQuizStep();
  } else if (flowStep === 3) {
    if (ans !== f.sigmah) {
      fb.innerHTML = `<strong class="text-rose-700">거울면을 다시 찾아보세요!</strong> 주축에 수직인 수평 거울면 σₕ가 ${f.sigmah ? '존재합니다.' : '존재하지 않습니다.'}`;
      return;
    }
    if (f.sigmah) {
      fb.innerHTML = `<strong class="text-teal-800">완벽합니다!</strong> σₕ 존재로 최종 점군은 <strong>${mol.pg}</strong> 로 확정됩니다.`;
      document.getElementById('flowBtnWrap').innerHTML = '';
      return;
    }
    flowStep = 4; renderFlowQuizStep();
  } else if (flowStep === 4) {
    if (ans !== f.sigmav) {
      fb.innerHTML = `<strong class="text-rose-700">거울면 유무를 다시 살펴보세요!</strong> 주축을 포함하는 거울면이 ${f.sigmav ? '있습니다.' : '없습니다.'}`;
      return;
    }
    fb.innerHTML = `<strong class="text-teal-800">점군 판별 완료!</strong> 단계별 트리를 따라 <strong>${mol.pg}</strong> 점군을 정확히 도출했습니다.`;
    document.getElementById('flowBtnWrap').innerHTML = '';
  }
}

export {
  renderLab1,
  resetFlowQuiz,
  initLab1Buttons,
  triggerSymOp,
  resetSymView,
  setLab1SubTab,
  selectSymMol,
  answerFlowQuiz,
};
