// ---------------------------------------------------------
// Science Brain 대학 실험실 공통 틀 (K-science 과목 홈 형식)
//  - 상단 헤더: 메인 허브 버튼 · 로고 · 학습 이수율 · 검색( / 단축키 )
//  - 허브: 소개 배너 · 분야 탭 · 카드 목차(이해 완료 체크) · 검색 결과 없음 안내
//  - 실험실: 상단 바(목록으로 · 분야 · 제목 · 예측 모드 · 이해 완료 · 이전/다음) + 아래 이전/다음
// 실험실 본문(workspace)은 페이지마다 그대로 쓰고, 틀이 보이기/숨기기만 맡습니다.
// 주소 뒤 #단원id 로 그 단원을 바로 엽니다.
// ---------------------------------------------------------
import './shell.css';

const HOME_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>';
const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function write(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* 저장 불가 환경 무시 */ }
}

/**
 * @param {object} cfg
 * @param {string} cfg.key            localStorage 키 앞부분 (페이지마다 다르게)
 * @param {object} cfg.brand          { name, badge, sub, logo(svg) }
 * @param {object} cfg.hero           { chip, note, title, desc(html), feature: { svg, title, items[] } }
 * @param {object} cfg.groups         { [key]: { label, color, icon(svg) } }  color: teal|indigo|amber|rose|sky|emerald
 * @param {Array}  cfg.units          [{ id, code, group, title, goal, tags[], preview, isNew }]
 * @param {HTMLElement} cfg.workspace 페이지의 실험실 본문
 * @param {Function} cfg.onOpen       (id) => 본문을 그 단원으로 바꾸기
 * @param {Function} [cfg.onHub]      허브로 돌아갈 때
 * @param {Function} [cfg.onPredict]  (on) => 예측 모드 켜고 끄기. 없으면 스위치를 숨깁니다.
 * @param {object} cfg.footer         { left, right }
 */
export function mountLabShell(cfg) {
  const { key, brand, hero, groups, units, workspace } = cfg;
  const KEY_DONE = `${key}_done`;
  const state = { done: read(KEY_DONE, []), group: 'all', query: '', active: null, predict: false };
  const byId = Object.fromEntries(units.map((u) => [u.id, u]));
  const groupClass = (g) => `sb-g-${groups[g]?.color || 'teal'}`;

  // ---------- 헤더 ----------
  const header = document.createElement('header');
  header.className = 'sb sb-header';
  header.innerHTML = `
    <div class="sb-wrap">
      <div class="sb-left">
        <a class="sb-home" href="../" title="Science Brain 허브로" aria-label="Science Brain 허브로 돌아가기">${HOME_ICON}<span class="sb-only-sm">Science Brain 허브</span></a>
        <span class="sb-divider sb-only-sm"></span>
        <button type="button" class="sb-brand" data-sb="hub">
          <span class="sb-logo">${brand.logo}</span>
          <span style="min-width:0">
            <span class="sb-name-row"><span class="sb-name">${brand.name}</span><span class="sb-badge sb-only-sm">${brand.badge}</span></span>
            <span class="sb-sub sb-only-md">${brand.sub}</span>
          </span>
        </button>
      </div>
      <div class="sb-right">
        <div class="sb-progress">
          <div>
            <div class="sb-progress-label">학습 이수율</div>
            <div class="sb-progress-val sb-mono"><b data-sb="pct">0%</b> <span data-sb="cnt">(0/0)</span></div>
          </div>
          <div class="sb-progress-bar sb-only-sm"><div data-sb="bar" style="width:0%"></div></div>
        </div>
        <div class="sb-search sb-only-lg">
          ${SEARCH_ICON}
          <input type="text" data-sb="search" placeholder="단원, 개념 검색 ( / )" />
          <kbd>/</kbd>
        </div>
      </div>
    </div>`;
  document.body.prepend(header);

  // ---------- 허브 ----------
  const hub = document.createElement('main');
  hub.className = 'sb sb-hub';
  const f = hero.feature;
  hub.innerHTML = `
    <div class="sb-wrap">
      <section class="sb-card sb-hero">
        <div class="sb-hero-grid">
          <div>
            <div class="sb-chip-row"><span class="sb-chip">${hero.chip}</span><span class="sb-chip-note">${hero.note}</span></div>
            <h1>${hero.title}</h1>
            <p>${hero.desc}</p>
          </div>
          <div class="sb-feature">
            ${f.svg}
            <div><div class="sb-feature-title">${f.title}</div><div class="sb-feature-list">${f.items.map((t) => `• ${t}`).join('<br/>')}</div></div>
          </div>
        </div>
        <div class="sb-filter">
          <div class="sb-tabs" data-sb="tabs"></div>
          <label class="sb-check"><input type="checkbox" data-sb="undone" /><span>아직 안 끝낸 단원만</span></label>
        </div>
        <input type="text" class="sb-search-m sb-hide-lg" data-sb="search-m" placeholder="단원명, 개념 검색..." />
      </section>
      <section class="sb-grid" data-sb="grid"></section>
      <div class="sb-card sb-empty sb-hidden" data-sb="empty">
        <p>일치하는 단원이 없습니다.</p>
        <small>검색어를 지우거나 전체 단원 탭을 선택해 주세요.</small>
        <button type="button" class="sb-btn-soft" data-sb="reset">필터 초기화</button>
      </div>
    </div>`;
  header.after(hub);

  // ---------- 실험실 상단 바 · 아래 이동 ----------
  const top = document.createElement('div');
  top.className = 'sb sb-labbar-wrap sb-hidden';
  top.innerHTML = `
    <div class="sb-wrap">
      <div class="sb-card sb-labbar">
        <div class="sb-labbar-l">
          <button type="button" class="sb-back" data-sb="hub">← 전체 목록</button>
          <span class="sb-group" data-sb="lab-group"></span>
          <h2 class="sb-lab-title" data-sb="lab-title"></h2>
        </div>
        <div class="sb-labbar-r">
          ${cfg.onPredict ? `<label class="sb-predict"><input type="checkbox" data-sb="predict" /><span class="sb-switch"></span><span class="sb-predict-label">스스로 예측 모드 (결과 가림막)</span></label>` : ''}
          <label class="sb-done-pill"><input type="checkbox" data-sb="lab-done" /><span>이해 완료</span></label>
          <div class="sb-step"><button type="button" data-sb="prev">← 이전</button><button type="button" data-sb="next">다음 →</button></div>
        </div>
      </div>
    </div>`;
  workspace.before(top);
  const bottom = document.createElement('div');
  bottom.className = 'sb sb-hidden';
  bottom.innerHTML = '<div class="sb-wrap"><div class="sb-bottomnav" data-sb="bottomnav"></div></div>';
  workspace.after(bottom);

  const footer = document.createElement('footer');
  footer.className = 'sb sb-footer';
  footer.innerHTML = `<div class="sb-wrap"><div>${cfg.footer.left} · <a href="../">Science Brain 허브</a></div><div class="sb-mono">${cfg.footer.right}</div></div>`;
  document.body.append(footer);

  const $ = (name, root = document) => root.querySelector(`[data-sb="${name}"]`);

  // ---------- 진도 ----------
  function updateProgress() {
    const done = state.done.filter((id) => byId[id]).length;
    const pct = units.length ? Math.round((done / units.length) * 100) : 0;
    $('pct').textContent = `${pct}%`;
    $('cnt').textContent = `(${done}/${units.length})`;
    $('bar').style.width = `${pct}%`;
  }
  function toggleDone(id) {
    state.done = state.done.includes(id) ? state.done.filter((x) => x !== id) : [...state.done, id];
    write(KEY_DONE, state.done);
    updateProgress();
    renderGrid();
    if (state.active === id) $('lab-done').checked = state.done.includes(id);
  }

  // ---------- 허브 그리기 ----------
  function renderTabs() {
    const counts = { all: units.length };
    units.forEach((u) => { counts[u.group] = (counts[u.group] || 0) + 1; });
    const tabs = [['all', '전체 단원'], ...Object.entries(groups).map(([k, g]) => [k, g.label])];
    $('tabs').innerHTML = tabs.map(([k, label]) => `<button type="button" class="sb-tab${state.group === k ? ' on' : ''}" data-group="${k}">${label} (${counts[k] || 0})</button>`).join('');
  }
  function card(u) {
    const done = state.done.includes(u.id);
    const g = groups[u.group];
    return `
      <article class="sb-card sb-unit">
        <div>
          <div class="sb-unit-top">
            <div class="sb-unit-tags-l"><span class="sb-code sb-mono">${u.code}</span>${u.isNew ? '<span class="sb-new">NEW</span>' : ''}</div>
            <span class="sb-group ${groupClass(u.group)}">${g.label}</span>
          </div>
          <div class="sb-preview" data-open="${u.id}">${u.icon || g.icon || ''}<div class="sb-preview-text">${u.preview || ''}</div></div>
          <h2 data-open="${u.id}">${u.title}</h2>
          <p class="sb-goal">${u.goal}</p>
          <div class="sb-tags">${(u.tags || []).map((t) => `<span>${t}</span>`).join('')}</div>
        </div>
        <div class="sb-unit-foot">
          <label class="sb-done${done ? ' is-done' : ''}"><input type="checkbox" data-done="${u.id}" ${done ? 'checked' : ''} /><span>${done ? '이해 완료됨' : '이해 완료'}</span></label>
          <button type="button" class="sb-open" data-open="${u.id}"><span>실험실 열기</span><span>→</span></button>
        </div>
      </article>`;
  }
  function renderGrid() {
    const q = state.query;
    const undone = $('undone').checked;
    const list = units.filter((u) => {
      if (state.group !== 'all' && u.group !== state.group) return false;
      if (undone && state.done.includes(u.id)) return false;
      if (!q) return true;
      return [u.title, u.code, u.goal, u.preview || '', groups[u.group].label, ...(u.tags || [])].some((s) => s.toLowerCase().includes(q));
    });
    $('grid').innerHTML = list.map(card).join('');
    $('empty').classList.toggle('sb-hidden', list.length > 0);
  }

  // ---------- 화면 전환 ----------
  function show(view) {
    hub.classList.toggle('sb-hidden', view !== 'hub');
    top.classList.toggle('sb-hidden', view !== 'lab');
    bottom.classList.toggle('sb-hidden', view !== 'lab');
    workspace.classList.toggle('sb-hidden', view !== 'lab');
  }
  function goHub() {
    state.active = null;
    show('hub');
    cfg.onHub?.();
    history.replaceState(null, '', location.pathname + location.search);
    renderGrid();
    window.scrollTo({ top: 0 });
  }
  function open(id) {
    const u = byId[id];
    if (!u) return;
    state.active = id;
    show('lab');
    const idx = units.indexOf(u);
    const g = $('lab-group');
    g.textContent = groups[u.group].label;
    g.className = `sb-group ${groupClass(u.group)}`;
    $('lab-title').textContent = `[${u.code}] ${u.title}`;
    $('lab-done').checked = state.done.includes(id);
    $('prev').disabled = idx === 0;
    $('next').disabled = idx === units.length - 1;
    const prev = units[idx - 1], next = units[idx + 1];
    $('bottomnav').innerHTML = `
      ${prev ? `<button type="button" data-open="${prev.id}">← 이전: ${prev.code} ${prev.title}</button>` : '<span></span>'}
      ${next ? `<button type="button" class="sb-next" data-open="${next.id}">다음: ${next.code} ${next.title} →</button>` : '<button type="button" class="sb-next" data-sb="hub">전체 목록으로 →</button>'}`;
    history.replaceState(null, '', `#${encodeURIComponent(id)}`);
    cfg.onOpen(id);
    window.scrollTo({ top: 0 });
  }
  function step(d) {
    const idx = units.findIndex((u) => u.id === state.active);
    if (units[idx + d]) open(units[idx + d].id);
  }

  // ---------- 이벤트 ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open], [data-sb="hub"], [data-sb="prev"], [data-sb="next"], [data-group], [data-sb="reset"]');
    if (!t || !t.closest('.sb')) return;
    if (t.dataset.open) open(t.dataset.open);
    else if (t.dataset.group) { state.group = t.dataset.group; renderTabs(); renderGrid(); }
    else if (t.dataset.sb === 'hub') goHub();
    else if (t.dataset.sb === 'prev') step(-1);
    else if (t.dataset.sb === 'next') step(1);
    else if (t.dataset.sb === 'reset') {
      state.group = 'all'; state.query = '';
      $('undone').checked = false;
      $('search').value = ''; $('search-m').value = '';
      renderTabs(); renderGrid();
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.closest?.('.sb')) return;
    if (t.dataset.done) toggleDone(t.dataset.done);
    else if (t.dataset.sb === 'lab-done' && state.active) toggleDone(state.active);
    else if (t.dataset.sb === 'undone') renderGrid();
    else if (t.dataset.sb === 'predict') { state.predict = t.checked; cfg.onPredict?.(t.checked); }
  });
  const searches = [$('search'), $('search-m')];
  searches.forEach((inp) => inp.addEventListener('input', () => {
    state.query = inp.value.trim().toLowerCase();
    searches.forEach((o) => { if (o !== inp) o.value = inp.value; });
    if (state.active) goHub();
    renderGrid();
  }));
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
      e.preventDefault();
      if (state.active) goHub();
      (window.innerWidth >= 1024 ? $('search') : $('search-m')).focus();
    }
  });

  // ---------- 시작 ----------
  updateProgress();
  renderTabs();
  renderGrid();
  const fromHash = decodeURIComponent(location.hash.slice(1));
  if (byId[fromHash]) open(fromHash);
  else show('hub');

  return { open, goHub };
}
