import { CHAR_TABLES, UNMOVED } from '../data/charTables.js';

/* ==========================================================================
   제1실 보강: 전체 지표표 · 빈칸 채우기 · 가약 표현 → 기약 표현 연습
   (그림을 돌릴 때마다 다시 그리지 않도록 분자가 바뀔 때만 새로 그립니다)
========================================================================== */

const fmtNum = (v) => {
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v)).replace('-', '−');
  return v.toFixed(3).replace('-', '−');
};
const parseNum = (s) => Number(String(s).trim().replace('−', '-').replace(/\s/g, ''));
const close = (a, b) => Number.isFinite(a) && Math.abs(a - b) < 0.01;
const cos2 = (c) => 2 * Math.cos((c.theta * Math.PI) / 180);

function analyse(molId, pg) {
  const t = CHAR_TABLES[pg];
  const u = UNMOVED[molId];
  const h = t.classes.reduce((s, c) => s + c.g, 0);
  const contrib = t.classes.map((c) => (c.proper ? 1 : -1) + cos2(c));
  const rot = t.classes.map((c) => (c.proper ? 1 + cos2(c) : 1 - cos2(c)));
  const g3n = u.counts.map((n, i) => n * contrib[i]);
  const reduce = (chi) => t.irreps.map((ir) => Math.round(t.classes.reduce((s, c, i) => s + c.g * chi[i] * ir.chars[i], 0) / h));
  const n3 = reduce(g3n), nt = reduce(contrib), nr = reduce(rot);
  const vib = n3.map((n, i) => n - nt[i] - nr[i]);
  return { t, u, h, contrib, g3n, n3, nt, nr, vib };
}

const sumText = (t, arr) => arr.map((n, i) => (n ? `${n > 1 ? n : ''}${t.irreps[i].name}` : '')).filter(Boolean).join(' + ') || '0';
const isIR = (ir) => /(^|[(,\s])[xyz]([,)\s]|$)/.test(ir.lin);
const isRaman = (ir) => !!ir.quad;

// ---------- 상태 ----------
const st = { molId: null, pg: null, blank: false, blankAns: {}, blankChecked: false, unm: {}, unmState: null, nIn: {}, nState: null };

const TH = 'px-2 py-1.5 bg-slate-100 text-slate-700 font-mono-num font-bold text-[10px] border-b border-slate-200 whitespace-nowrap';
const TD = 'px-2 py-1 text-[10px] font-mono-num text-slate-700 whitespace-nowrap';
const INP = 'w-12 px-1 py-0.5 rounded border text-[10.5px] font-mono-num text-center';

// ---------- 전체 지표표 ----------
function charTableHtml() {
  const { t } = analyse(st.molId, st.pg);
  const blankRow = t.irreps.length - 1;
  const head = `<tr><th class="${TH}">${st.pg}</th>${t.classes.map((c) => `<th class="${TH}">${c.label}</th>`).join('')}<th class="${TH}">일차·회전</th><th class="${TH}">이차</th><th class="${TH}">IR / R</th></tr>`;
  const rows = t.irreps.map((ir, ri) => {
    const cells = ir.chars.map((v, ci) => {
      if (st.blank && ri === blankRow && ci > 0) {
        const key = `${ri}-${ci}`;
        const val = st.blankAns[key] ?? '';
        const good = st.blankChecked && close(parseNum(val), v);
        const bad = st.blankChecked && !good;
        return `<td class="${TD}"><input data-blank="${key}" value="${val}" class="${INP} ${good ? 'border-teal-500 bg-teal-50' : bad ? 'border-rose-400 bg-rose-50' : 'border-slate-300'}"/></td>`;
      }
      return `<td class="${TD}">${fmtNum(v)}</td>`;
    }).join('');
    const sel = [isIR(ir) ? 'IR' : '', isRaman(ir) ? 'R' : ''].filter(Boolean).join(' · ') || '—';
    return `<tr class="border-b border-slate-100 last:border-0"><td class="${TD} font-bold text-teal-800 bg-teal-50/40">${ir.name}</td>${cells}<td class="${TD}">${ir.lin || ''}</td><td class="${TD}">${ir.quad || ''}</td><td class="${TD} ${sel === '—' ? 'text-slate-400' : 'text-indigo-700 font-semibold'}">${sel}</td></tr>`;
  }).join('');
  const h = t.classes.reduce((s, c) => s + c.g, 0);
  const sq = t.irreps.map((ir) => ir.chars[0] ** 2).join(' + ');
  return `
    <div class="overflow-x-auto"><table class="w-full text-left border-collapse">${head}${rows}</table></div>
    <div class="flex flex-wrap items-center gap-1.5 px-2 py-2 border-t border-slate-100 bg-slate-50/60">
      <button type="button" data-red="blank" class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border ${st.blank ? 'bg-amber-500 text-white border-amber-500' : 'bg-white border-slate-200 text-slate-700'}">${st.blank ? '빈칸 연습 끝내기' : '✎ 마지막 행 빈칸 채우기'}</button>
      ${st.blank ? `<button type="button" data-red="blank-check" class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border bg-teal-700 text-white border-teal-700">확인</button>
        <button type="button" data-red="blank-show" class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border bg-white border-slate-200 text-slate-600">답 보기</button>` : ''}
      <span class="text-[10px] text-slate-500 font-mono-num">차수 h = ${h} = ${sq} (차원² 합)</span>
    </div>
    ${st.blank ? `<div class="px-2 pb-2 text-[10.5px] text-slate-600 leading-relaxed">힌트 · ① 모든 행은 서로 직교: Σ g·χᵢ(R)·χⱼ(R) = 0 ② 자기 자신과는 Σ g·χᵢ(R)² = h ③ 맨 앞 E 열 = 그 표현의 차원. 위의 행들과 직교하도록 값을 정해 보세요.</div>` : ''}`;
}

// ---------- 가약 → 기약 연습 ----------
function reduceHtml() {
  const a = analyse(st.molId, st.pg);
  const { t, u, h, contrib, g3n, n3, nt, nr, vib } = a;
  const unmSolved = st.unmState === 'ok' || st.unmState === 'shown';
  const nSolved = st.nState === 'ok' || st.nState === 'shown';
  const hdr = `<tr><th class="${TH}"></th>${t.classes.map((c) => `<th class="${TH}">${c.label}</th>`).join('')}</tr>`;
  const unmRow = `<tr><td class="${TD} font-semibold">제자리 원자 수</td>${t.classes.map((c, i) => {
    const v = st.unm[i] ?? '';
    const good = st.unmState && close(parseNum(v), u.counts[i]);
    const cls = !st.unmState ? 'border-slate-300' : good ? 'border-teal-500 bg-teal-50' : 'border-rose-400 bg-rose-50';
    return `<td class="${TD}"><input data-unm="${i}" value="${v}" class="${INP} ${cls}" inputmode="numeric"/></td>`;
  }).join('')}</tr>`;
  const conRow = `<tr><td class="${TD} font-semibold">원자 1개 지표</td>${contrib.map((v) => `<td class="${TD}">${fmtNum(v)}</td>`).join('')}</tr>`;
  const gRow = `<tr class="bg-indigo-50/50"><td class="${TD} font-bold text-indigo-800">Γ₃N = 곱</td>${g3n.map((v) => `<td class="${TD} font-bold text-indigo-800">${unmSolved ? fmtNum(v) : '?'}</td>`).join('')}</tr>`;

  const first = t.irreps[0];
  const worked = unmSolved
    ? `n(${first.name}) = (1/${h}) [ ${t.classes.map((c, i) => `${c.g}·(${fmtNum(g3n[i])})·(${fmtNum(first.chars[i])})`).join(' + ')} ] = ${n3[0]}`
    : 'n(Γᵢ) = (1/h) Σ g · χ_Γ(R) · χᵢ(R)';
  const nInputs = t.irreps.map((ir, i) => {
    const v = st.nIn[i] ?? '';
    const good = st.nState && close(parseNum(v), n3[i]);
    const cls = !st.nState ? 'border-slate-300' : good ? 'border-teal-500 bg-teal-50' : 'border-rose-400 bg-rose-50';
    return `<label class="flex items-center gap-1 text-[10.5px] font-mono-num"><input data-nin="${i}" value="${v}" class="${INP} ${cls}" ${unmSolved ? '' : 'disabled'} inputmode="numeric"/><span class="font-bold text-teal-800">${ir.name}</span></label>`;
  }).join('');

  const irList = t.irreps.filter((ir, i) => vib[i] && isIR(ir));
  const raList = t.irreps.filter((ir, i) => vib[i] && isRaman(ir));
  const idx = (ir) => t.irreps.indexOf(ir);
  const nIR = irList.reduce((s, ir) => s + vib[idx(ir)], 0);
  const nRa = raList.reduce((s, ir) => s + vib[idx(ir)], 0);
  const hasI = t.classes.some((c) => c.label === 'i');

  return `
    <div class="space-y-3">
      <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 leading-relaxed">
        <strong class="text-slate-900">가약 표현이란?</strong> 원자 ${u.atoms}개가 x, y, z로 움직이는 ${3 * u.atoms}가지 운동을 한 묶음으로 본 표현(Γ₃N)입니다.
        지표표의 기약 표현들(더 쪼갤 수 없는 대칭 종류)의 합으로 쪼개면, 각 진동이 어떤 대칭인지와 IR·라만에 보이는지 알 수 있어요.
      </div>

      <div class="space-y-1.5">
        <div class="text-[11.5px] font-bold text-slate-900">1단계 · 조작마다 제자리에 남는 원자 세기</div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table class="w-full text-left border-collapse">${hdr}${unmRow}${conRow}${gRow}</table></div>
        <div class="text-[10.5px] text-slate-500 leading-relaxed">원자 1개 지표 = (고유 회전 +1, 비고유 −1) + 2cos θ. 예: E → 3, C₂ → −1, σ → 1, i → −3. 움직이는 원자는 지표에 0을 보태요.</div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-red="unm-check" class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border bg-teal-700 text-white border-teal-700">확인</button>
          <button type="button" data-red="unm-show" class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border bg-white border-slate-200 text-slate-600">답 보기</button>
        </div>
        ${st.unmState ? `<div class="text-[10.5px] leading-relaxed ${st.unmState === 'bad' ? 'text-rose-700' : 'text-teal-800'}">${{ bad: '빨간 칸을 다시 세어 보세요. 왼쪽 그림에서 그 조작을 눌러 잔상과 겹치는 원자를 찾으면 쉬워요.', ok: '맞아요!', shown: '정답을 채웠어요.' }[st.unmState]} ${u.note}</div>` : ''}
      </div>

      <div class="space-y-1.5 ${unmSolved ? '' : 'opacity-50'}">
        <div class="text-[11.5px] font-bold text-slate-900">2단계 · 기약 표현으로 쪼개기 (환원 공식)</div>
        <div class="px-2.5 py-2 rounded-lg bg-slate-900 text-teal-100 font-mono-num text-[10.5px] leading-relaxed overflow-x-auto whitespace-nowrap">${worked}</div>
        <div class="flex flex-wrap gap-x-3 gap-y-1.5">${nInputs}</div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-red="n-check" ${unmSolved ? '' : 'disabled'} class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border bg-teal-700 text-white border-teal-700">확인</button>
          <button type="button" data-red="n-show" ${unmSolved ? '' : 'disabled'} class="px-2 py-1 rounded-lg text-[10.5px] font-semibold border bg-white border-slate-200 text-slate-600">답 보기</button>
        </div>
        ${st.nState === 'bad' ? '<div class="text-[10.5px] text-rose-700">빨간 칸을 다시 계산해 보세요. 검산: Σ nᵢ × (E 열 차원) = 3N 이어야 해요.</div>' : ''}
      </div>

      ${nSolved ? `
      <div class="space-y-1.5">
        <div class="text-[11.5px] font-bold text-slate-900">3단계 · 병진·회전 빼고 진동만 남기기</div>
        <div class="p-2.5 rounded-xl bg-white border border-slate-200 font-mono-num text-[10.5px] leading-relaxed space-y-0.5">
          <div>Γ₃N = ${sumText(t, n3)}</div>
          <div class="text-slate-500">− Γ병진 (x, y, z 표현) = ${sumText(t, nt)}</div>
          <div class="text-slate-500">− Γ회전 (R_x, R_y, R_z 표현) = ${sumText(t, nr)}</div>
          <div class="font-bold text-indigo-800">Γ진동 = ${sumText(t, vib)}  (${3 * u.atoms - 6}개 = 3N − 6)</div>
        </div>
        <div class="grid grid-cols-2 gap-2 text-[10.5px]">
          <div class="p-2 rounded-lg bg-indigo-50 border border-indigo-200"><div class="font-bold text-indigo-800">IR 활성 · 봉우리 ${irList.length}개</div><div class="font-mono-num">${irList.map((ir) => ir.name).join(', ') || '없음'} (모드 ${nIR}개)</div><div class="text-slate-500">x, y, z와 같은 대칭 → 쌍극자 변화</div></div>
          <div class="p-2 rounded-lg bg-amber-50 border border-amber-200"><div class="font-bold text-amber-800">라만 활성 · 봉우리 ${raList.length}개</div><div class="font-mono-num">${raList.map((ir) => ir.name).join(', ') || '없음'} (모드 ${nRa}개)</div><div class="text-slate-500">이차 함수와 같은 대칭 → 편극률 변화</div></div>
        </div>
        ${hasI ? '<div class="text-[10.5px] text-teal-800">반전 중심이 있어서 IR(u)과 라만(g)에 함께 나오는 진동이 없어요 (상호 배제 규칙).</div>' : '<div class="text-[10.5px] text-slate-600">반전 중심이 없어서 IR과 라만에 모두 보이는 진동이 있을 수 있어요.</div>'}
        <div class="text-[10.5px] text-slate-500">E는 2개, T는 3개 진동이 같은 에너지를 가져(축퇴) 봉우리 하나로 보입니다.</div>
      </div>` : ''}
    </div>`;
}

function draw() {
  const tw = document.getElementById('symCharTableWrap');
  if (tw) tw.innerHTML = charTableHtml();
  const rp = document.getElementById('lab1ReducePanel');
  if (rp) rp.innerHTML = reduceHtml();
}

// 분자가 바뀌었을 때만 새로 그림
function syncReduction(molId, pg) {
  if (st.molId === molId) return;
  Object.assign(st, { molId, pg, blank: false, blankAns: {}, blankChecked: false, unm: {}, unmState: null, nIn: {}, nState: null });
  draw();
}

function initReduction() {
  const lab = document.getElementById('lab-1');
  if (!lab) return;
  lab.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.blank) st.blankAns[el.dataset.blank] = el.value;
    if (el.dataset.unm !== undefined) st.unm[el.dataset.unm] = el.value;
    if (el.dataset.nin !== undefined) st.nIn[el.dataset.nin] = el.value;
  });
  lab.addEventListener('click', (e) => {
    const b = e.target.closest('[data-red]');
    if (!b) return;
    const a = analyse(st.molId, st.pg);
    const last = a.t.irreps.length - 1;
    switch (b.dataset.red) {
      case 'blank': st.blank = !st.blank; st.blankAns = {}; st.blankChecked = false; break;
      case 'blank-check': st.blankChecked = true; break;
      case 'blank-show': a.t.irreps[last].chars.forEach((v, ci) => { if (ci > 0) st.blankAns[`${last}-${ci}`] = fmtNum(v).replace('−', '-'); }); st.blankChecked = true; break;
      case 'unm-check': st.unmState = a.u.counts.every((n, i) => close(parseNum(st.unm[i]), n)) ? 'ok' : 'bad'; break;
      case 'unm-show': a.u.counts.forEach((n, i) => { st.unm[i] = String(n); }); st.unmState = 'shown'; break;
      case 'n-check': st.nState = a.n3.every((n, i) => close(parseNum(st.nIn[i] === '' || st.nIn[i] === undefined ? 0 : st.nIn[i]), n)) ? 'ok' : 'bad'; break;
      case 'n-show': a.n3.forEach((n, i) => { st.nIn[i] = String(n); }); st.nState = 'shown'; break;
      default: return;
    }
    draw();
  });
}

export { syncReduction, initReduction };
