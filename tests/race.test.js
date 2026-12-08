// Contas da aba Race conferidas com as fórmulas do jogo (umamusu.wiki / uma-skill-tools).
const test = require("node:test");
const assert = require("node:assert");
const L = require("../logic.js");

const base = {
  dist: 2400,
  surface: "Turf",
  ground: "Firm",
  style: "Pace Chaser",
  st: [1200, 800, 1000, 600, 1000],
  distApt: 7,
  surfApt: 7,
  styleApt: 7,
  mood: 1,
  slopes: [],
  speedBonusStats: [],
};

test("HP máximo, Guts, spurt, skill e rushed", () => {
  const r = L.raceSim(base);
  assert.strictEqual(r.maxHp, Math.round(2400 + 0.8 * 0.89 * 800));
  assert.strictEqual(r.gutsCoef, 1.333);
  const v0 = 19.6,
    sp = Math.sqrt(500 * 1200) * 0.002;
  const spurt =
    (v0 * 0.975 + sp + 0.01 * v0) * 1.05 + sp + (450 * 600) ** 0.597 * 1e-4;
  assert.strictEqual(r.spurt, Math.round(spurt * 100) / 100);
  assert.strictEqual(r.skillChance, 91);
  assert.strictEqual(r.kakari, 10.5);
});

test("terreno pesa no HP e status acima de 1200 vale metade", () => {
  const firm = L.raceSim(base);
  const soft = L.raceSim({ ...base, ground: "Soft" });
  assert.ok(soft.diff < firm.diff);
  const a = L.raceSim({ ...base, st: [1400, 800, 1000, 600, 1000] });
  const b = L.raceSim({ ...base, st: [1300, 800, 1000, 600, 1000] });
  assert.ok(a.spurt > b.spurt);
});

test("recuperação ajuda e stamina mínima fecha o spurt", () => {
  const r = L.raceSim(base);
  const h = L.raceSim(base, [[1200, 0.055]]);
  assert.ok(h.diff > r.diff);
  const ok = L.raceSim({ ...base, st: [1200, r.staNeeded, 1000, 600, 1000] });
  assert.ok(ok.ok);
});
