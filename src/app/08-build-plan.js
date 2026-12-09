/* ---------- Build planejada (sem veteran): stats, aptidões e skills com o custo em SP ---------- */
const HINT_LABELS = [
  "No hint",
  "Hint 1",
  "Hint 2",
  "Hint 3",
  "Hint 4",
  "Hint 5",
];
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
const hintSel = (attr, id, hint) =>
  `<select ${attr}="${id}" aria-label="Hint level">${HINT_LABELS.map((h, i) => `<option value="${i}" ${hint === i ? "selected" : ""}>${h}</option>`).join("")}</select>`;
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
  w.innerHTML = raceTabHtml(t);
}
