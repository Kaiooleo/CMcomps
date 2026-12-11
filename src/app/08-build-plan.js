/* ---------- Build planejada (sem veteran): stats, aptidões e skills com o custo em SP ---------- */
// skills compráveis: com custo, sem as negativas (×)
const SKILL_LIST = [];
const UNIQUE_ID = new Map();
/** Lista de skills compráveis e a única de cada versão (quando skillnames.js chega). */
function indexSkills() {
  SKILL_LIST.length = 0;
  UNIQUE_ID.clear();
  for (const [id, x] of Object.entries(SKILLS)) {
    if (x[1] >= 3 && x[1] <= 5 && +id < 900000) UNIQUE_ID.set(x[0], +id);
  }
  SKILL_LIST.push(...SKILL_LIST_OF());
}
const SKILL_LIST_OF = () =>
  Object.entries(SKILLS)
    .map(([id, x]) => [+id, x])
    .filter(
      ([id, x]) =>
        (x[3] > 0 && !/×$/.test(x[0]) && id < 1000000) ||
        // evoluções de cenário (4xxxxx): valem para qualquer Uma
        (x[1] === 6 && id >= 400000 && id < 500000),
    );
function newPlan(t) {
  const card = CARD_OF_NAME.get(t.n);
  const base = (card && (window.CM_BASE_APT || {})[card]) || Array(10).fill(0);
  return L.normalizePlan({
    st: [0, 0, 0, 0, 0],
    apt: base,
    sk: [],
    fast: false,
  });
}
/** Trocou a Uma: a build fica (status e skills), mas as aptidões passam a ser as dela. */
function rebaseApt(plan, n) {
  const card = CARD_OF_NAME.get(n);
  const base = card && (window.CM_BASE_APT || {})[card];
  if (plan && base && base.some(Boolean)) plan.apt = base.slice();
  return plan;
}
/* ---------- calculadora de HP (stamina) da build, na pista do PvP ---------- */
const MOOD_KEY = "cmcomps:mood";
let hpMood = 0; // índice em L.MOODS (0 = Great)
try {
  hpMood = Math.max(0, +localStorage.getItem(MOOD_KEY) || 0);
} catch {
  /* sem localStorage */
}
function refreshHp(card, t) {
  const w = card.querySelector('.ctab[data-tab="race"]');
  if (!w) return;
  if (!window.CM_SKILL_INFO) {
    loadSkillInfo().then(() => refreshHp(card, t));
    return;
  }
  setRaceHtml(w, raceTabHtml(t));
}
/** Troca a aba Race sem a página pular: enquanto calcula, ela guarda a altura de antes. */
function setRaceHtml(w, html) {
  const y = window.scrollY;
  if (html.includes('class="muted rwait"'))
    w.style.minHeight = `${Math.max(w.offsetHeight, parseFloat(w.style.minHeight) || 0)}px`;
  else w.style.minHeight = "";
  w.innerHTML = html;
  if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
}
