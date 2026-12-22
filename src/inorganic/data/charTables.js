// 제1실 점군 지표표 (전체) + 분자별 안 움직이는 원자 수
// classes: { label, g(조작 수), proper(고유 회전이면 true), theta(회전각, 도) }
//   한 원자의 x, y, z가 내는 지표 = (고유 ±1) + 2cosθ,  회전 Γrot = 고유: 1 + 2cosθ, 비고유: 1 − 2cosθ
// irreps: { name, chars[], lin: 일차 함수·회전, quad: 이차 함수 }

const c72 = 2 * Math.cos((72 * Math.PI) / 180); // 0.618
const c144 = 2 * Math.cos((144 * Math.PI) / 180); // −1.618

const CHAR_TABLES = {
  'C₂ᵥ': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: 'C₂', g: 1, proper: true, theta: 180 },
      { label: 'σᵥ(xz)', g: 1, proper: false, theta: 0 },
      { label: "σᵥ'(yz)", g: 1, proper: false, theta: 0 },
    ],
    irreps: [
      { name: 'A₁', chars: [1, 1, 1, 1], lin: 'z', quad: 'x², y², z²' },
      { name: 'A₂', chars: [1, 1, -1, -1], lin: 'R_z', quad: 'xy' },
      { name: 'B₁', chars: [1, -1, 1, -1], lin: 'x, R_y', quad: 'xz' },
      { name: 'B₂', chars: [1, -1, -1, 1], lin: 'y, R_x', quad: 'yz' },
    ],
  },
  'C₃ᵥ': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: '2C₃', g: 2, proper: true, theta: 120 },
      { label: '3σᵥ', g: 3, proper: false, theta: 0 },
    ],
    irreps: [
      { name: 'A₁', chars: [1, 1, 1], lin: 'z', quad: 'x²+y², z²' },
      { name: 'A₂', chars: [1, 1, -1], lin: 'R_z', quad: '' },
      { name: 'E', chars: [2, -1, 0], lin: '(x, y), (R_x, R_y)', quad: '(x²−y², xy), (xz, yz)' },
    ],
  },
  'D₃ₕ': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: '2C₃', g: 2, proper: true, theta: 120 },
      { label: '3C₂', g: 3, proper: true, theta: 180 },
      { label: 'σₕ', g: 1, proper: false, theta: 0 },
      { label: '2S₃', g: 2, proper: false, theta: 120 },
      { label: '3σᵥ', g: 3, proper: false, theta: 0 },
    ],
    irreps: [
      { name: "A₁'", chars: [1, 1, 1, 1, 1, 1], lin: '', quad: 'x²+y², z²' },
      { name: "A₂'", chars: [1, 1, -1, 1, 1, -1], lin: 'R_z', quad: '' },
      { name: "E'", chars: [2, -1, 0, 2, -1, 0], lin: '(x, y)', quad: '(x²−y², xy)' },
      { name: "A₁''", chars: [1, 1, 1, -1, -1, -1], lin: '', quad: '' },
      { name: "A₂''", chars: [1, 1, -1, -1, -1, 1], lin: 'z', quad: '' },
      { name: "E''", chars: [2, -1, 0, -2, 1, 0], lin: '(R_x, R_y)', quad: '(xz, yz)' },
    ],
  },
  'D₄ₕ': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: '2C₄', g: 2, proper: true, theta: 90 },
      { label: 'C₂', g: 1, proper: true, theta: 180 },
      { label: "2C₂'", g: 2, proper: true, theta: 180 },
      { label: "2C₂''", g: 2, proper: true, theta: 180 },
      { label: 'i', g: 1, proper: false, theta: 180 },
      { label: '2S₄', g: 2, proper: false, theta: 90 },
      { label: 'σₕ', g: 1, proper: false, theta: 0 },
      { label: '2σᵥ', g: 2, proper: false, theta: 0 },
      { label: '2σ_d', g: 2, proper: false, theta: 0 },
    ],
    irreps: [
      { name: 'A₁g', chars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], lin: '', quad: 'x²+y², z²' },
      { name: 'A₂g', chars: [1, 1, 1, -1, -1, 1, 1, 1, -1, -1], lin: 'R_z', quad: '' },
      { name: 'B₁g', chars: [1, -1, 1, 1, -1, 1, -1, 1, 1, -1], lin: '', quad: 'x²−y²' },
      { name: 'B₂g', chars: [1, -1, 1, -1, 1, 1, -1, 1, -1, 1], lin: '', quad: 'xy' },
      { name: 'Eg', chars: [2, 0, -2, 0, 0, 2, 0, -2, 0, 0], lin: '(R_x, R_y)', quad: '(xz, yz)' },
      { name: 'A₁u', chars: [1, 1, 1, 1, 1, -1, -1, -1, -1, -1], lin: '', quad: '' },
      { name: 'A₂u', chars: [1, 1, 1, -1, -1, -1, -1, -1, 1, 1], lin: 'z', quad: '' },
      { name: 'B₁u', chars: [1, -1, 1, 1, -1, -1, 1, -1, -1, 1], lin: '', quad: '' },
      { name: 'B₂u', chars: [1, -1, 1, -1, 1, -1, 1, -1, 1, -1], lin: '', quad: '' },
      { name: 'Eu', chars: [2, 0, -2, 0, 0, -2, 0, 2, 0, 0], lin: '(x, y)', quad: '' },
    ],
  },
  'C₂': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: 'C₂', g: 1, proper: true, theta: 180 },
    ],
    irreps: [
      { name: 'A', chars: [1, 1], lin: 'z, R_z', quad: 'x², y², z², xy' },
      { name: 'B', chars: [1, -1], lin: 'x, y, R_x, R_y', quad: 'xz, yz' },
    ],
  },
  'D₅d': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: '2C₅', g: 2, proper: true, theta: 72 },
      { label: '2C₅²', g: 2, proper: true, theta: 144 },
      { label: '5C₂', g: 5, proper: true, theta: 180 },
      { label: 'i', g: 1, proper: false, theta: 180 },
      { label: '2S₁₀³', g: 2, proper: false, theta: 108 },
      { label: '2S₁₀', g: 2, proper: false, theta: 36 },
      { label: '5σ_d', g: 5, proper: false, theta: 0 },
    ],
    irreps: [
      { name: 'A₁g', chars: [1, 1, 1, 1, 1, 1, 1, 1], lin: '', quad: 'x²+y², z²' },
      { name: 'A₂g', chars: [1, 1, 1, -1, 1, 1, 1, -1], lin: 'R_z', quad: '' },
      { name: 'E₁g', chars: [2, c72, c144, 0, 2, c72, c144, 0], lin: '(R_x, R_y)', quad: '(xz, yz)' },
      { name: 'E₂g', chars: [2, c144, c72, 0, 2, c144, c72, 0], lin: '', quad: '(x²−y², xy)' },
      { name: 'A₁u', chars: [1, 1, 1, 1, -1, -1, -1, -1], lin: '', quad: '' },
      { name: 'A₂u', chars: [1, 1, 1, -1, -1, -1, -1, 1], lin: 'z', quad: '' },
      { name: 'E₁u', chars: [2, c72, c144, 0, -2, -c72, -c144, 0], lin: '(x, y)', quad: '' },
      { name: 'E₂u', chars: [2, c144, c72, 0, -2, -c144, -c72, 0], lin: '', quad: '' },
    ],
  },
  'T_d': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: '8C₃', g: 8, proper: true, theta: 120 },
      { label: '3C₂', g: 3, proper: true, theta: 180 },
      { label: '6S₄', g: 6, proper: false, theta: 90 },
      { label: '6σ_d', g: 6, proper: false, theta: 0 },
    ],
    irreps: [
      { name: 'A₁', chars: [1, 1, 1, 1, 1], lin: '', quad: 'x²+y²+z²' },
      { name: 'A₂', chars: [1, 1, 1, -1, -1], lin: '', quad: '' },
      { name: 'E', chars: [2, -1, 2, 0, 0], lin: '', quad: '(2z²−x²−y², x²−y²)' },
      { name: 'T₁', chars: [3, 0, -1, 1, -1], lin: '(R_x, R_y, R_z)', quad: '' },
      { name: 'T₂', chars: [3, 0, -1, -1, 1], lin: '(x, y, z)', quad: '(xy, xz, yz)' },
    ],
  },
  'Oₕ': {
    classes: [
      { label: 'E', g: 1, proper: true, theta: 0 },
      { label: '8C₃', g: 8, proper: true, theta: 120 },
      { label: '6C₂', g: 6, proper: true, theta: 180 },
      { label: '6C₄', g: 6, proper: true, theta: 90 },
      { label: '3C₂(=C₄²)', g: 3, proper: true, theta: 180 },
      { label: 'i', g: 1, proper: false, theta: 180 },
      { label: '6S₄', g: 6, proper: false, theta: 90 },
      { label: '8S₆', g: 8, proper: false, theta: 60 },
      { label: '3σₕ', g: 3, proper: false, theta: 0 },
      { label: '6σ_d', g: 6, proper: false, theta: 0 },
    ],
    irreps: [
      { name: 'A₁g', chars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], lin: '', quad: 'x²+y²+z²' },
      { name: 'A₂g', chars: [1, 1, -1, -1, 1, 1, -1, 1, 1, -1], lin: '', quad: '' },
      { name: 'Eg', chars: [2, -1, 0, 0, 2, 2, 0, -1, 2, 0], lin: '', quad: '(2z²−x²−y², x²−y²)' },
      { name: 'T₁g', chars: [3, 0, -1, 1, -1, 3, 1, 0, -1, -1], lin: '(R_x, R_y, R_z)', quad: '' },
      { name: 'T₂g', chars: [3, 0, 1, -1, -1, 3, -1, 0, -1, 1], lin: '', quad: '(xz, yz, xy)' },
      { name: 'A₁u', chars: [1, 1, 1, 1, 1, -1, -1, -1, -1, -1], lin: '', quad: '' },
      { name: 'A₂u', chars: [1, 1, -1, -1, 1, -1, 1, -1, -1, 1], lin: '', quad: '' },
      { name: 'Eu', chars: [2, -1, 0, 0, 2, -2, 0, 1, -2, 0], lin: '', quad: '' },
      { name: 'T₁u', chars: [3, 0, -1, 1, -1, -3, -1, 0, 1, 1], lin: '(x, y, z)', quad: '' },
      { name: 'T₂u', chars: [3, 0, 1, -1, -1, -3, 1, 0, 1, -1], lin: '', quad: '' },
    ],
  },
};

// 분자별 · 조작 묶음별로 제자리에 남는 원자 수 (그림의 모형 기준)
const UNMOVED = {
  H2O: { atoms: 3, counts: [3, 1, 1, 3], note: '분자가 yz 평면에 있다고 둡니다. C₂ 위에는 O만, yz 거울면에는 세 원자가 모두 놓여요.' },
  NH3: { atoms: 4, counts: [4, 1, 2], note: 'C₃ 축 위에는 N만 있고, 거울면 하나에는 N과 H 하나가 놓여요.' },
  BF3: { atoms: 4, counts: [4, 1, 2, 4, 1, 2], note: 'C₂ 축과 σᵥ는 B–F 결합 하나를 지나고, σₕ(분자 평면)에는 네 원자가 모두 있어요.' },
  PtCl4: { atoms: 5, counts: [5, 1, 1, 3, 1, 1, 1, 5, 3, 1], note: "C₂'와 σᵥ는 Cl–Pt–Cl을 지나고, C₂''와 σ_d는 Cl 사이를 지나 Pt만 남겨요." },
  H2O2: { atoms: 4, counts: [4, 0], note: 'C₂ 축이 O–O 결합 가운데를 지나므로 그 위에 원자가 하나도 없어요.' },
  Ferrocene: { atoms: 11, counts: [11, 1, 1, 1, 1, 1, 1, 3], note: '그림처럼 H를 뺀 Fe(C₅)₂ 골격(11원자) 기준입니다. σ_d에는 Fe와 위·아래 고리의 C가 하나씩 놓여요.' },
  CH4: { atoms: 5, counts: [5, 2, 1, 1, 3], note: 'C₃ 축은 C와 H 하나를 지나고, σ_d에는 C와 H 두 개가 놓여요.' },
  SF6: { atoms: 7, counts: [7, 1, 1, 3, 3, 1, 1, 1, 5, 3], note: 'C₄ 축 위에는 S와 F 두 개, σₕ에는 S와 F 네 개, σ_d에는 S와 F 두 개가 놓여요.' },
};

export { CHAR_TABLES, UNMOVED };
