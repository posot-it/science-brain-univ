// -------------------------------------------------------------------------
// 제3실 보강 그림: 3-A 메커니즘 3컷 · 3-B σ-착물 공명 · 3-C 사면체 중간체 흐름
// -------------------------------------------------------------------------
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 11}" font-weight="${o.w || 700}" fill="${o.c || '#0F172A'}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const L = (x1, y1, x2, y2, c = '#0F172A', w = 2.4, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`;
const ARROW = (x1, x2, y, label, c = '#D97706') => `${L(x1, y, x2 - 6, y, c, 2.4)}<polygon points="${x2},${y} ${x2 - 10},${y - 6} ${x2 - 10},${y + 6}" fill="${c}"/>${T((x1 + x2) / 2, y - 8, label, { size: 9.5, c: '#B45309' })}`;

// 정육각형 꼭짓점 (C1 = 오른쪽 위, C2 = 오른쪽 아래, 시계 방향)
function hexPts(cx, cy, r) {
  return [-30, 30, 90, 150, 210, 270].map((d) => [cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)]);
}
function ring(cx, cy, r, { dbl = null } = {}) {
  const p = hexPts(cx, cy, r);
  let s = `<polygon points="${p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#0F172A" stroke-width="2.4"/>`;
  if (dbl) {
    const [a, b] = dbl;
    const k = 0.78;
    const A = [cx + (p[a][0] - cx) * k, cy + (p[a][1] - cy) * k], B = [cx + (p[b][0] - cx) * k, cy + (p[b][1] - cy) * k];
    s += L(A[0], A[1], B[0], B[1], '#0F766E', 2.4);
  }
  return { svg: s, p };
}
// 꼭짓점 v에서 바깥으로 치환기 (kind: plain | wedge | dash)
function subst(p, cx, cy, v, label, { kind = 'plain', angle = 0, len = 30, color = '#0F172A' } = {}) {
  const [x, y] = p[v];
  const base = Math.atan2(y - cy, x - cx) + (angle * Math.PI) / 180;
  const x2 = x + len * Math.cos(base), y2 = y + len * Math.sin(base);
  let bond;
  if (kind === 'wedge') {
    const nx = -Math.sin(base) * 4.5, ny = Math.cos(base) * 4.5;
    bond = `<polygon points="${x},${y} ${x2 + nx},${y2 + ny} ${x2 - nx},${y2 - ny}" fill="${color}"/>`;
  } else if (kind === 'dash') {
    bond = '';
    for (let i = 1; i <= 5; i++) {
      const t = i / 5.4, w = 1 + t * 4;
      const mx = x + (x2 - x) * t, my = y + (y2 - y) * t;
      const nx = -Math.sin(base) * w, ny = Math.cos(base) * w;
      bond += L(mx + nx, my + ny, mx - nx, my - ny, color, 1.6);
    }
  } else bond = L(x, y, x2, y2, color, 2.2);
  const tx = x + (len + 13) * Math.cos(base), ty = y + (len + 13) * Math.sin(base) + 4;
  return bond + T(tx, ty, label, { size: 11.5, w: 800, c: color });
}

// 3-A: 시약마다 중간체와 생성물 그리기 정보
const ALKENE_VIZ = {
  hbr: { inter: 'carbocation', interName: '3° 탄소양이온 (더 안정)', p1: [['Br', 'plain', -32]], p2: [] },
  h3o: { inter: 'carbocation', interName: '3° 탄소양이온 → H₂O 공격', p1: [['OH', 'plain', -32]], p2: [] },
  hbr_roor: { inter: 'radical', interName: 'Br·가 C2에 → 3° 라디칼', p1: [], p2: [['Br', 'plain', 0]] },
  bh3: { inter: 'fourcenter', interName: '4중심 협동 TS (H는 C1, B는 C2)', p1: [['H', 'dash', -32]], p2: [['OH', 'dash', 20]], note: 'H와 OH가 같은 쪽(syn) → CH₃과는 trans' },
  hg: { inter: 'bridged', bridge: 'Hg(OAc)', interName: '머큐리늄 고리 → H₂O가 C1(더 치환된 쪽) 공격', p1: [['OH', 'plain', -32]], p2: [] },
  br2: { inter: 'bridged', bridge: 'Br⁺', interName: '브로모늄 고리 → Br⁻가 뒤쪽에서 공격', p1: [['Br', 'dash', -32]], p2: [['Br', 'wedge', 20]], note: '두 Br이 반대쪽(anti)' },
  oso4: { inter: 'osmate', interName: '고리형 오스메이트 에스터 (한쪽 면)', p1: [['OH', 'wedge', -32]], p2: [['OH', 'wedge', 20]], note: '두 OH가 같은 쪽(syn) → cis-다이올' },
  mcpba: { inter: 'epoxide', interName: '나비 모양 협동 TS (O 한 개 전달)', p1: [], p2: [], epox: true },
  o3: { inter: 'ozonide', interName: '몰오조나이드 → 오조나이드 (C=C 끊어짐)', cleave: true },
  h2: { inter: 'surface', interName: '금속 표면에서 H 두 개가 같은 면으로', p1: [['H', 'wedge', -32]], p2: [['H', 'wedge', 20]], note: '같은 면(syn) 첨가' },
};

function drawAlkeneMechanism(key, reagent) {
  const v = ALKENE_VIZ[key];
  let s = '';
  // 1컷: 출발 알켄
  const a = ring(80, 112, 38, { dbl: [0, 1] });
  s += a.svg + subst(a.p, 80, 112, 0, 'CH₃', { angle: -30 }) + T(80, 182, '1-메틸사이클로헥센', { size: 10, c: '#64748B' });
  s += T(a.p[0][0] + 12, a.p[0][1] + 14, 'C1', { size: 9, c: '#0F766E', a: 'start' }) + T(a.p[1][0] + 8, a.p[1][1] + 4, 'C2', { size: 9, c: '#0F766E', a: 'start' });
  s += ARROW(150, 222, 112, reagent.length > 16 ? reagent.slice(0, 16) + '…' : reagent);
  // 2컷: 중간체 / 전이상태
  const b = ring(300, 112, 38);
  s += b.svg + subst(b.p, 300, 112, 0, 'CH₃', { angle: -30 });
  const [c1, c2] = [b.p[0], b.p[1]];
  if (v.inter === 'carbocation') s += `<circle cx="${c1[0] + 8}" cy="${c1[1] + 14}" r="8" fill="#FEF3C7" stroke="#D97706"/>` + T(c1[0] + 8, c1[1] + 18, '+', { size: 13, w: 900, c: '#B45309' }) + subst(b.p, 300, 112, 1, 'H', { angle: 20, len: 22, color: '#64748B' });
  else if (v.inter === 'radical') s += `<circle cx="${c1[0] + 9}" cy="${c1[1] + 13}" r="3.2" fill="#B45309"/>` + subst(b.p, 300, 112, 1, 'Br', { angle: 20, len: 24, color: '#BE123C' });
  else if (v.inter === 'bridged') {
    const bx = c1[0] + 34, by = (c1[1] + c2[1]) / 2;
    s += L(c1[0], c1[1], bx, by, '#BE123C', 2) + L(c2[0], c2[1], bx, by, '#BE123C', 2) + T(bx + 18, by + 4, v.bridge, { size: 11, w: 800, c: '#BE123C' });
    s += `<path d="M${bx + 30} ${by + 26} Q${c1[0] + 18} ${c1[1] - 30} ${c1[0] + 4} ${c1[1] - 4}" fill="none" stroke="#2563EB" stroke-width="1.8"/>` + T(bx + 34, by + 40, key === 'br2' ? 'Br⁻ (뒤에서)' : 'H₂O', { size: 9.5, c: '#2563EB' });
  } else if (v.inter === 'fourcenter') {
    s += L(c1[0], c1[1], c1[0] + 28, c1[1], '#64748B', 1.8, '3 3') + L(c2[0], c2[1], c2[0] + 28, c2[1], '#64748B', 1.8, '3 3') + L(c1[0] + 28, c1[1], c2[0] + 28, c2[1], '#64748B', 1.8, '3 3');
    s += T(c1[0] + 36, c1[1] + 4, 'H', { size: 11, w: 800, c: '#0F766E', a: 'start' }) + T(c2[0] + 36, c2[1] + 4, 'BH₂', { size: 11, w: 800, c: '#7C3AED', a: 'start' });
  } else if (v.inter === 'osmate') {
    const ox = c1[0] + 26;
    s += L(c1[0], c1[1], ox, c1[1] - 2, '#BE123C', 2) + L(c2[0], c2[1], ox, c2[1] + 2, '#BE123C', 2) + L(ox, c1[1] - 2, ox + 22, (c1[1] + c2[1]) / 2, '#BE123C', 2) + L(ox, c2[1] + 2, ox + 22, (c1[1] + c2[1]) / 2, '#BE123C', 2);
    s += T(ox, c1[1] - 8, 'O', { size: 10.5, c: '#BE123C' }) + T(ox, c2[1] + 16, 'O', { size: 10.5, c: '#BE123C' }) + T(ox + 34, (c1[1] + c2[1]) / 2 + 4, 'Os', { size: 11, w: 800, c: '#7C3AED' });
  } else if (v.inter === 'epoxide') {
    const ox = c1[0] + 24, oy = (c1[1] + c2[1]) / 2;
    s += L(c1[0], c1[1], ox, oy, '#BE123C', 2) + L(c2[0], c2[1], ox, oy, '#BE123C', 2) + T(ox + 10, oy + 4, 'O', { size: 11.5, w: 800, c: '#BE123C', a: 'start' }) + T(ox + 40, oy - 14, '← mCPBA의 O', { size: 9, c: '#64748B', a: 'start' });
  } else if (v.inter === 'ozonide') {
    const ox = c1[0] + 22;
    s += L(c1[0], c1[1], ox, c1[1] - 4, '#BE123C', 2) + L(c2[0], c2[1], ox, c2[1] + 4, '#BE123C', 2) + L(ox, c1[1] - 4, ox + 18, (c1[1] + c2[1]) / 2, '#BE123C', 2) + L(ox, c2[1] + 4, ox + 18, (c1[1] + c2[1]) / 2, '#BE123C', 2);
    s += T(ox + 4, c1[1] - 10, 'O', { size: 10 }) + T(ox + 4, c2[1] + 18, 'O', { size: 10 }) + T(ox + 28, (c1[1] + c2[1]) / 2 + 4, 'O', { size: 10 });
  } else if (v.inter === 'surface') {
    s += `<rect x="${c1[0] - 10}" y="${c2[1] + 18}" width="80" height="10" rx="2" fill="#94A3B8"/>` + T(c1[0] + 30, c2[1] + 44, 'Pd 표면', { size: 9, c: '#475569' }) + T(c1[0] + 12, c2[1] + 12, 'H', { size: 10, c: '#0F766E' }) + T(c1[0] + 42, c2[1] + 12, 'H', { size: 10, c: '#0F766E' });
  }
  s += T(300, 186, v.interName, { size: 9.5, c: '#B45309' });
  s += ARROW(372, 440, 112, '');
  // 3컷: 생성물
  if (v.cleave) {
    s += T(540, 96, 'OHC–(CH₂)₄–CO–CH₃', { size: 12, w: 800 }) + T(540, 118, '6-옥소헵탄알', { size: 10, c: '#64748B' }) + T(540, 140, 'C=C가 끊겨 고리가 열린 사슬', { size: 9.5, c: '#0F766E' });
    return s;
  }
  const c = ring(530, 112, 38);
  s += c.svg;
  s += subst(c.p, 530, 112, 0, 'CH₃', { angle: v.p1 && v.p1.length ? 10 : -30, kind: v.p1 && v.p1.length && v.p1[0][1] !== 'plain' ? (v.p1[0][1] === 'wedge' ? 'dash' : 'wedge') : 'plain' });
  (v.p1 || []).forEach(([lab, kind, ang]) => { s += subst(c.p, 530, 112, 0, lab, { kind, angle: ang, color: '#BE123C' }); });
  (v.p2 || []).forEach(([lab, kind, ang]) => { s += subst(c.p, 530, 112, 1, lab, { kind, angle: ang, color: '#BE123C' }); });
  if (v.epox) {
    const [d1, d2] = [c.p[0], c.p[1]];
    s += L(d1[0], d1[1], d1[0] + 22, (d1[1] + d2[1]) / 2, '#BE123C', 2) + L(d2[0], d2[1], d1[0] + 22, (d1[1] + d2[1]) / 2, '#BE123C', 2) + T(d1[0] + 32, (d1[1] + d2[1]) / 2 + 4, 'O', { size: 11.5, w: 800, c: '#BE123C' });
  }
  if (v.note) s += T(530, 186, v.note, { size: 9.5, c: '#0369A1' });
  return s;
}

// 3-B: σ-착물(아레늄 이온) 공명 구조 — 치환기는 1번(위) 자리
const DONOR = { oh: 'O', nh2: 'N', och3: 'O', cl: 'Cl', br: 'Br' };
const SUB_LABEL = { oh: 'OH', nh2: 'NH₂', och3: 'OCH₃', ch3: 'CH₃', cl: 'Cl', br: 'Br', coch3: 'COCH₃', cn: 'CN', so3h: 'SO₃H', no2: 'NO₂' };

function miniArenium(cx, cy, r, sp3, plus, subLabel, tone) {
  // 꼭짓점 0 = 위(치환기 자리), 시계 방향
  const pts = [0, 1, 2, 3, 4, 5].map((i) => [cx + r * Math.sin((i * Math.PI) / 3), cy - r * Math.cos((i * Math.PI) / 3)]);
  let s = `<polygon points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${tone === 'good' ? '#ECFDF5' : tone === 'bad' ? '#FFF1F2' : '#FFFFFF'}" stroke="#0F172A" stroke-width="1.6"/>`;
  const rest = [1, 2, 3, 4, 5].map((k) => (sp3 + k) % 6).filter((k) => k !== plus);
  // 남은 네 탄소를 이웃끼리 두 쌍으로 묶어 이중결합
  const pairs = [];
  const seq = [1, 2, 3, 4, 5].map((k) => (sp3 + k) % 6);
  const idx = seq.indexOf(plus);
  const left = seq.slice(0, idx), right = seq.slice(idx + 1);
  [left, right].forEach((arr) => { for (let i = 0; i + 1 < arr.length; i += 2) pairs.push([arr[i], arr[i + 1]]); });
  pairs.forEach(([a, b]) => {
    const k = 0.72;
    s += L(cx + (pts[a][0] - cx) * k, cy + (pts[a][1] - cy) * k, cx + (pts[b][0] - cx) * k, cy + (pts[b][1] - cy) * k, '#0F172A', 1.5);
  });
  void rest;
  s += L(pts[0][0], pts[0][1], pts[0][0], pts[0][1] - 12, '#0F172A', 1.5) + T(pts[0][0], pts[0][1] - 15, subLabel, { size: 8.5, w: 800 });
  const [sx, sy] = pts[sp3];
  s += T(sx + (sx - cx) * 0.55, sy + (sy - cy) * 0.55 + 3, 'H,E', { size: 7.5, c: '#64748B' });
  const [px, py] = pts[plus];
  s += `<circle cx="${px}" cy="${py}" r="5.5" fill="${plus === 0 ? (tone === 'good' ? '#059669' : '#E11D48') : '#F59E0B'}"/>` + T(px, py + 3.5, '+', { size: 9, w: 900, c: '#fff' });
  return s;
}

function drawSigmaComplexes(grp) {
  const lab = SUB_LABEL[grp];
  const donor = !!DONOR[grp];
  const ewg = ['coch3', 'cn', 'so3h', 'no2'].includes(grp);
  const rows = [['오르토 공격', 1], ['메타 공격', 2], ['파라 공격', 3]];
  let s = '';
  rows.forEach(([name, sp3], ri) => {
    const y = 64 + ri * 86;
    s += T(44, y + 4, name, { size: 10.5, w: 800, c: ['#0F766E', '#D97706', '#0369A1'][ri] });
    const pluses = [1, 3, 5].map((k) => (sp3 + k) % 6);
    let special = false;
    pluses.forEach((pl, i) => {
      const tone = pl === 0 ? (ewg ? 'bad' : 'good') : '';
      if (pl === 0) special = true;
      s += miniArenium(130 + i * 82, y, 24, sp3, pl, lab, tone);
      if (i < 2) s += T(130 + i * 82 + 41, y + 4, '↔', { size: 12, c: '#94A3B8' });
    });
    if (special && donor) {
      s += T(130 + 3 * 82 - 30, y + 4, '↔', { size: 12, c: '#94A3B8' });
      s += `<rect x="${130 + 3 * 82 - 18}" y="${y - 22}" width="96" height="44" rx="8" fill="#ECFDF5" stroke="#059669"/>` + T(130 + 3 * 82 + 30, y - 4, `${DONOR[grp]}⁺= 구조 추가`, { size: 9.5, w: 800, c: '#047857' }) + T(130 + 3 * 82 + 30, y + 11, '모든 원자 옥텟 만족', { size: 8.5, c: '#047857' });
    }
    const verdict = !special ? ['양전하가 치환기 탄소에 안 옴', '#64748B'] : ewg ? ['+가 전자 끄는 기 옆 → 불안정', '#BE123C'] : donor ? ['비공유 전자쌍이 + 를 나눠 가짐 → 안정', '#047857'] : ['+가 3° 탄소 → 안정 (초공액)', '#047857'];
    s += T(470, y + 30, verdict[0], { size: 9.5, w: 700, c: verdict[1], a: 'start' });
  });
  s += T(20, 16, `σ-착물(아레늄 이온) 공명 구조 · 치환기 ${lab} (맨 위 꼭짓점)`, { size: 11, w: 800, a: 'start' });
  s += T(20, 318, ewg ? '→ 오르토·파라 공격 중간체가 불안정해 메타가 상대적으로 덜 나쁨: 메타 지향' : donor ? '→ 오르토·파라 공격에만 특별히 안정한 구조가 하나 더 있음: 오르토·파라 지향' : '→ 오르토·파라 공격에서 3° 양이온이 생겨 더 안정: 오르토·파라 지향', { size: 10, w: 800, c: '#0F766E', a: 'start' });
  return s;
}

// 3-C: 출발 카보닐 → 사면체 중간체 → 생성물
const CARB_START = { aldehyde: ['CH₃CH₂', 'H'], ketone: ['CH₃', 'CH₃'], acid: ['CH₃CH₂', 'OH'], ester: ['CH₃', 'OEt'], acyl: ['CH₃', 'Cl'] };
const NUC = { nabh4: 'H', lialh4: 'H', dibal: 'H', grignard: 'CH₃', aldol: '엔올레이트', claisen: '에스터 엔올레이트' };
const PRODUCT = {
  nabh4: { aldehyde: 'CH₃CH₂CH₂OH', ketone: '(CH₃)₂CHOH', acyl: 'CH₃CH₂OH', acid: '반응 없음', ester: '반응 없음' },
  lialh4: { aldehyde: 'CH₃CH₂CH₂OH', ketone: '(CH₃)₂CHOH', acid: 'CH₃CH₂CH₂OH', ester: 'CH₃CH₂OH (+ EtOH)', acyl: 'CH₃CH₂OH' },
  dibal: { aldehyde: 'CH₃CH₂CH₂OH', ketone: '(CH₃)₂CHOH', acid: 'CH₃CH₂COO⁻ (염)', ester: 'CH₃CHO (+ EtOH)', acyl: 'CH₃CHO' },
  grignard: { aldehyde: 'CH₃CH₂CH(OH)CH₃', ketone: '(CH₃)₃COH', acid: 'CH₃CH₂COO⁻ + CH₄↑', ester: '(CH₃)₃COH (+ EtOH)', acyl: '(CH₃)₃COH' },
  pcc: { aldehyde: '변화 없음', ketone: '변화 없음', acid: '변화 없음', ester: '변화 없음', acyl: '변화 없음' },
  jones: { aldehyde: 'CH₃CH₂COOH', ketone: '변화 없음', acid: '변화 없음', ester: '변화 없음', acyl: '변화 없음' },
  aldol: { aldehyde: 'CH₃CH₂CH(OH)CH(CH₃)CHO', ketone: '(CH₃)₂C(OH)CH₂COCH₃', acid: '산-염기 반응만', ester: '—', acyl: '—' },
  claisen: { ester: 'CH₃COCH₂COOEt', aldehyde: '—', ketone: '—', acid: '—', acyl: '—' },
};

function carbonylCenter(x, y, left, right, { o = 'O', double = true, top = null } = {}) {
  let s = L(x, y, x, y - 34, '#BE123C', 2.2);
  if (double) s += L(x + 5, y, x + 5, y - 34, '#BE123C', 2.2);
  s += T(x + 2, y - 40, o, { size: 12, w: 800, c: '#BE123C' });
  s += L(x, y, x - 36, y + 20) + T(x - 44, y + 30, left, { size: 11, w: 800, a: 'end' });
  s += L(x, y, x + 36, y + 20) + T(x + 44, y + 30, right, { size: 11, w: 800, a: 'start' });
  if (top) s += L(x, y, x, y + 34, '#2563EB', 2.2) + T(x, y + 48, top, { size: 11, w: 800, c: '#2563EB' });
  s += T(x, y + 5, 'C', { size: 12, w: 800 });
  return s;
}

function drawCarbonylFlow(sub, reag) {
  const [l, r] = CARB_START[sub];
  const prod = (PRODUCT[reag] || {})[sub] || '—';
  const nuc = NUC[reag];
  let s = carbonylCenter(110, 112, l, r) + T(110, 186, '출발 카보닐 (C δ⁺)', { size: 9.5, c: '#64748B' });
  const ox = reag === 'pcc' || reag === 'jones';
  if (ox) {
    s += ARROW(190, 270, 112, reag === 'jones' ? 'CrO₃, H₃O⁺' : 'PCC');
    s += T(330, 100, sub === 'aldehyde' && reag === 'jones' ? '수화물 R–CH(OH)₂' : '산화할 C–H 없음', { size: 11, w: 800, c: '#7C3AED' });
    s += T(330, 120, sub === 'aldehyde' && reag === 'jones' ? '→ 다시 산화' : '(이미 산화된 상태)', { size: 9.5, c: '#64748B' });
  } else if (nuc) {
    s += ARROW(190, 262, 112, `${nuc}⁻ 공격`);
    s += carbonylCenter(340, 104, l, r, { o: 'O⁻', double: false, top: nuc.length > 3 ? 'Nu' : nuc });
    s += T(340, 186, (sub === 'ester' || sub === 'acyl') && reag !== 'claisen' ? `사면체 중간체 → ${r}⁻ 이탈` : '사면체 중간체 (sp³)', { size: 9.5, c: '#B45309' });
  }
  s += ARROW(420, 470, 112, reag === 'aldol' || reag === 'claisen' ? '양성자화' : 'H₃O⁺');
  const bad = /없음|—|변화/.test(prod);
  s += `<rect x="478" y="80" width="150" height="62" rx="12" fill="${bad ? '#F8FAFC' : '#F0FDFA'}" stroke="${bad ? '#CBD5E1' : '#0F766E'}" stroke-width="2"/>`;
  s += T(553, 104, '생성물', { size: 9.5, c: bad ? '#64748B' : '#0F766E' }) + T(553, 126, prod, { size: prod.length > 16 ? 10 : 11.5, w: 800 });
  return s;
}

export { drawAlkeneMechanism, drawSigmaComplexes, drawCarbonylFlow };
