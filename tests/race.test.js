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

// Motor do Umalator (raceengine.js)
global.window = global.window || {};
require("../raceengine.js");
const R = global.window.CMRace;
const base0 = {
  ground: 0,
  mood: 2,
  distApt: "A",
  surfApt: "A",
  styleApt: "A",
};
const run = (over = {}) =>
  R.simulate({
    courseId: 10506,
    ground: 0,
    mood: 2,
    style: "Pace Chaser",
    st: [1150, 700, 1000, 450, 900],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    skills: [],
    samples: 60,
    ...over,
  });

test("motor: mesma entrada, mesmo resultado", () => {
  const a = run(),
    b = run();
  assert.strictEqual(a.balance.median, b.balance.median);
  assert.strictEqual(a.time.median, b.time.median);
});

test("motor: HP máximo e recuperação", () => {
  const a = run();
  // 0.8 × 0.89 × (700 × 1.04) + 2500 m
  assert.ok(Math.abs(a.maxHp - (0.8 * 0.89 * 700 * 1.04 + 2500)) < 0.01);
  const b = run({ skills: ["200351"] }); // Breath of Fresh Air (gold, 5,5%)
  assert.ok(b.balance.median > a.balance.median);
  assert.ok(b.skills["200351"].rate > 0.8);
});

test("motor: skill de outro estilo nunca ativa", () => {
  const r = run({ skills: ["200642"] }); // Straightaway Spurt (End Closer)
  assert.strictEqual(r.skills["200642"].rate, 0);
});

test("motor: Fully Charged só com Power acima de 1200", () => {
  assert.strictEqual(run().charged, 0);
  assert.ok(run({ st: [1150, 700, 1300, 450, 900] }).charged > 0);
});

test("motor: stamina necessária fecha o spurt", () => {
  const a = run();
  const b = run({ st: [1150, a.staminaFor[100] + 50, 1000, 450, 900] });
  assert.ok(b.fullSpurt > 0.95);
});

test("motor: troca de faixa acaba no tempo da skill, não na chegada", () => {
  const r = run({ skills: ["200452"] }); // Prudent Positioning (3s × 2,5)
  const s = r.skills["200452"];
  assert.ok(s.rate > 0.5);
  assert.ok(s.end - s.at > 50 && s.end - s.at < 250, `${s.at}–${s.end}`);
});

test("motor: troca de faixa dá velocidade só mudando de faixa (ou no teto)", () => {
  const front = {
    courseId: 10604,
    style: "Front Runner",
    st: [1200, 900, 1000, 600, 1100],
    samples: 150,
  };
  // sozinha, sem Dodging Danger, a Uma não muda de faixa: nada muda
  const pp = R.skillGain(
    { ...base0, ...front, skills: ["200531", "200452"] },
    "200452",
    150,
  );
  assert.ok(Math.abs(pp.mean) < 0.01, `${pp.mean}`);
  // no teto (sempre mudando de faixa), ganha
  const max = R.skillGain(
    { ...base0, ...front, skills: ["200531", "200452"], assumeLane: true },
    "200452",
    150,
  );
  assert.ok(max.mean > 0.3, `${max.mean}`);
  // com Dodging Danger (vai para fora e volta), ganha
  const combo = R.skillGain(
    { ...base0, ...front, skills: ["200531", "201262", "200452"] },
    "200452",
    150,
  );
  assert.ok(combo.mean > 0.1, `${combo.mean}`);
});

test("motor: debuff recebido gasta HP e aparece como d:id", () => {
  const a = run();
  // Subdued Front Runners: só atinge Fronts; esta Uma é Pace Chaser
  const no = run({ debuffs: ["200831"] });
  assert.strictEqual(no.skills["d:200831"].rate, 0);
  // Subdued Pace Chasers (−HP de Pace Chasers)
  const b = run({ debuffs: ["200861"] });
  assert.ok(b.skills["d:200861"].rate > 0.5);
  assert.ok(b.balance.median < a.balance.median);
  assert.ok(R.debuffList().includes("200861"));
});

test("motor: semente nova muda as corridas sorteadas", () => {
  const a = run(),
    b = run({ seed: 12345 });
  assert.notStrictEqual(a.time.median, b.time.median);
});

test("skill que o motor não roda sai da corrida em vez de derrubá-la", () => {
  // Premium Helping of Gratitude: escala sem valores conhecidos
  const o = {
    courseId: 10506,
    ground: 0,
    mood: 2,
    style: "Pace Chaser",
    st: [1200, 1000, 1000, 600, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    skills: ["200331", "210391"],
    samples: 5,
  };
  assert.strictEqual(R.supported("210391", 10506), false);
  assert.strictEqual(R.supported("200801", 10506), true);
  assert.strictEqual(R.supported("200331", 10506), true);
  const r = R.simulate(o);
  assert.ok(r.time.median > 0);
  assert.ok(r.skills["200331"]);
});

test("spot struggle desligável e Frenzied como debuff", () => {
  const o = {
    courseId: 10506,
    ground: 0,
    mood: 0,
    style: "Front Runner",
    st: [1200, 700, 1000, 600, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    skills: [],
    samples: 20,
  };
  assert.ok(
    R.simulate({ ...o, spotStruggle: false }).time.median <
      R.simulate(o).time.median,
  );
  // Frenzied Pace Chasers: só pesa numa Pace Chaser rushed
  assert.ok(R.debuffList().includes("200801"));
  assert.strictEqual(
    R.skill("x200801").alternatives[0].condition,
    "running_style==2&is_temptation==1",
  );
});

test("condições novas: skill usada antes, subida e reta", () => {
  const b = {
    courseId: 10606,
    ground: 0,
    mood: 2,
    style: "Late Surger",
    st: [1200, 1000, 1000, 600, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    samples: 30,
    witChecks: false,
  };
  const alts = (skills, id) => R.simulate({ ...b, skills }).skills[id].alts;
  // Unbroken: versão forte com 3+ uniques herdadas
  assert.ok(alts(["204622"], "204622")[1]);
  assert.ok(alts(["204622", "900011", "900161", "900271"], "204622")[0]);
  // Unmatched Tactics: largada boa = sem late start
  assert.ok(R.supported("101451", 10606));
  // Saintess Awakened: versão forte se Saintess's Trial ativou antes
  assert.ok(alts(["113601111"], "113601111")[1]);
  assert.ok(alts(["204452", "113601111"], "113601111")[0]);
  for (const id of ["103003111", "104202111"])
    assert.ok(R.supported(id, 10606), id);
});

test("dueling: ligado, ela duela na reta final e chega antes", () => {
  const o = {
    courseId: 10611,
    ground: 0,
    mood: 2,
    style: "Pace Chaser",
    st: [1200, 800, 1000, 600, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    skills: [],
    samples: 20,
  };
  const off = R.simulate(o);
  const on = R.simulate({ ...o, dueling: true });
  assert.strictEqual(off.dueling, 0);
  assert.ok(on.dueling > 0.9);
  assert.ok(on.time.median < off.time.median);
});

test("escalas 35 e 36 (GameTora): Ashen Trail e Peerless Heroine", () => {
  const b = {
    ground: 0,
    mood: 2,
    style: "Pace Chaser",
    st: [1200, 1000, 1000, 600, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    witChecks: false,
  };
  for (const c of [10611, 10506, 10606]) {
    assert.ok(R.supported("120061", c));
    assert.ok(R.supported("101291", c));
  }
  const g = R.skillGain(
    { ...b, courseId: 10606, skills: ["101291"] },
    "101291",
    30,
  );
  assert.ok(g.mean > 0 && g.mean < 10, String(g.mean));
});

test("rival rushed: ativa no Simulator, chance estimada no Finder", () => {
  const o = {
    courseId: 10606,
    ground: 0,
    mood: 2,
    style: "Pace Chaser",
    st: [1200, 1000, 1000, 600, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    skills: [],
    samples: 40,
  };
  assert.ok(R.supported("100502111", 10606));
  const c = R.rivalChance(o, "100502111");
  assert.ok(c > 0.1 && c < 0.9, String(c));
  assert.strictEqual(R.rivalChance(o, "200331"), null);
  const g = R.skillGainVs(
    { ...o, skills: ["100502111"] },
    "100502111",
    R.baseRuns(o, 40),
  );
  // com a base do Hakuraku para a skill, vale o peso dela; sem, a estimativa
  if (R.situationalWeight("100502111", o.style) == null)
    assert.strictEqual(g.chance, c);
  else assert.strictEqual(g.chance, undefined);
});

test("skills fora do motor não derrubam a corrida", () => {
  const o = {
    courseId: 10606,
    ground: 0,
    mood: 2,
    style: "Late Surger",
    st: [1200, 1000, 1000, 800, 1000],
    distApt: "A",
    surfApt: "A",
    styleApt: "A",
    skills: ["200331", "210391", "101321"],
    samples: 10,
  };
  const r = R.simulate(o);
  assert.ok(r.time.median > 0);
  assert.ok(r.skills["200331"]);
});

test("peso do Finder (base Hakuraku): só para skills que dependem das outras Umas", () => {
  const { compute } = require("../tools/update-situational.js");
  const raw = require("./fixtures/hakuraku-sample.json");
  const vmx = require("vm");
  const fs = require("fs");
  const load = (f, n) => {
    const ctx = { window: {} };
    vmx.createContext(ctx);
    vmx.runInContext(
      fs.readFileSync(require("path").join(__dirname, "..", f), "utf8"),
      ctx,
    );
    return ctx.window[n];
  };
  const sd = JSON.parse(
    fs.readFileSync(
      require("path").join(
        __dirname,
        "..",
        "engine",
        "data",
        "skill_data.json",
      ),
      "utf8",
    ),
  );
  const f = compute(
    raw,
    R,
    load("data.js", "CM_CATALOG"),
    load("courses.js", "CM_COURSES"),
    sd,
  );
  // Barcarole numa End Closer: bem abaixo de "sempre"; Professor of Curvature não entra
  assert.ok(f["110151"]["End Closer"] > 0.1 && f["110151"]["End Closer"] < 0.9);
  assert.strictEqual(f["910151"], f["110151"]);
  assert.strictEqual(f["200331"], undefined);
});

test("peso de colocação no Finder: Barcarole (1º–4º na reta final) por estilo", () => {
  const E = R;
  const o = (style) => ({
    courseId: 10606,
    style,
    st: [1200, 1400, 1200, 1000, 1100],
    ground: 1,
    weather: 1,
    season: 1,
    mood: 2,
    distApt: "S",
    surfApt: "A",
    styleApt: "A",
    skills: [],
    debuffs: [],
  });
  assert.equal(E.positionWeight(o("Front Runner"), "110151"), 1);
  assert.equal(E.positionWeight(o("Pace Chaser"), "110151"), 1);
  assert.equal(E.positionWeight(o("Late Surger"), "110151"), 0.75);
  assert.equal(E.positionWeight(o("End Closer"), "110151"), 0.4);
  assert.equal(E.positionWeight(o("End Closer"), "200331"), null);
});

test("peso de colocação no Finder: posições reais dos replays no lugar da tabela", () => {
  const o = {
    courseId: 10606,
    style: "End Closer",
    st: [1200, 1400, 1200, 1000, 1100],
    ground: 1,
    weather: 1,
    season: 1,
    mood: 2,
    distApt: "S",
    surfApt: "A",
    styleApt: "A",
    skills: [],
    debuffs: [],
  };
  // Barcarole pede 1º–4º na reta final: em 30 de 40 corridas a End Closer estava lá
  const posObs = [
    ...Array(30).fill([8, 8, 6, 3]),
    ...Array(10).fill([9, 9, 8, 7]),
  ];
  assert.equal(R.positionWeight({ ...o, posObs }, "110151"), 0.75);
  // poucas corridas: fica a tabela
  assert.equal(
    R.positionWeight({ ...o, posObs: posObs.slice(0, 10) }, "110151"),
    0.4,
  );
});

test("LoH: sala de 12 (order_rate e tabela de posições próprias)", () => {
  const o = (style, numUmas) => ({
    courseId: 10606,
    style,
    st: [1200, 1400, 1200, 1000, 1100],
    ground: 1,
    weather: 1,
    season: 1,
    mood: 2,
    distApt: "S",
    surfApt: "A",
    styleApt: "A",
    skills: ["110151"],
    debuffs: [],
    numUmas,
    samples: 30,
  });
  assert.equal(R.positionWeight(o("End Closer", 12), "110151"), 1);
  assert.equal(R.positionWeight(o("End Closer"), "110151"), 0.4);
  const s = R.simulate(o("End Closer", 12));
  assert.ok(s.skills["110151"].rate > 0);
});
