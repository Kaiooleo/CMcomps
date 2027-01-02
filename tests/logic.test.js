// Testes das regras e cálculos (logic.js). Rodar: npm run test:unit
const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

const CMS = [{ id: "CM1" }, { id: "CM2" }, { id: "LOH1" }, { id: "CM3" }];
const day = (s) => new Date(s + "T12:00:00");

test("distância segue as faixas da planilha", () => {
  assert.equal(L.dist(1200), "Sprint");
  assert.equal(L.dist(1400), "Sprint");
  assert.equal(L.dist(1401), "Mile");
  assert.equal(L.dist(1999), "Mile");
  assert.equal(L.dist(2000), "Medium");
  assert.equal(L.dist(2400), "Medium");
  assert.equal(L.dist(2401), "Long");
  assert.equal(L.dist(null), "");
});

test("WR das rodadas: soma ÷ (rodadas preenchidas × 20)", () => {
  assert.equal(L.ratingScore(["4-5-4-4", "", "", ""]), 17 / 20);
  assert.equal(L.ratingScore(["5-5-5-5", "5-5-5-5"]), 1);
  // mesmos números do CM20 da planilha
  assert.equal(
    L.ratingScore(["4-4-5-4", "5-5-5-5", "4-5-4-5", "2-3-1-4"]),
    65 / 80,
  );
  assert.equal(L.ratingScore(["", "", "", ""]), 0);
  assert.equal(L.ratingScore(undefined), 0);
});

test("dia de round válido: tentativas (5-4-3-5) ou total do dia (17)", () => {
  for (const ok of [
    "",
    "4",
    "17",
    "20",
    "0",
    "4-5",
    "4-5-4-4",
    "0-0-0-0",
    "12/15",
    "0/5",
    "20/20",
  ])
    assert.ok(L.isValidRound(ok), ok);
  for (const bad of [
    "21",
    "6-5-4-4",
    "4-5-4-4-4",
    "4--5",
    "abc",
    "-3",
    "16/15",
    "5/0",
    "21/21",
  ])
    assert.ok(!L.isValidRound(bad), bad);
});

test("total do dia e tentativas dão o mesmo WR", () => {
  assert.equal(L.ratingScore(["17"]), L.ratingScore(["4-5-4-4"]));
  assert.equal(L.ratingScore(["17", "", "20", ""]), 37 / 40);
});

test("sem Current CM, todos os PvPs contam", () => {
  const conf = { cur: null, date: null };
  for (const c of CMS) assert.ok(L.counted(CMS, conf, c.id));
});

test("Current CM: anteriores contam, ele só depois da final, seguintes nunca", () => {
  const conf = { cur: "CM2", date: "2026-11-06" };
  const before = day("2026-11-05");
  const after = day("2026-11-06");
  assert.equal(L.phase(CMS, conf, "CM1"), "past");
  assert.equal(L.phase(CMS, conf, "CM2"), "current");
  assert.equal(L.phase(CMS, conf, "LOH1"), "future");

  assert.ok(L.counted(CMS, conf, "CM1", before));
  assert.ok(!L.counted(CMS, conf, "CM2", before), "atual antes da final");
  assert.ok(L.counted(CMS, conf, "CM2", after), "atual depois da final");
  assert.ok(!L.counted(CMS, conf, "LOH1", after), "seguinte nunca conta");
  assert.ok(!L.counted(CMS, conf, "CM3", after));
});

test("data inválida (ex.: ano 0002) nunca conta como final concluída", () => {
  const conf = { cur: "CM2", date: "0002-11-06" };
  assert.ok(!L.finalPassed(conf, day("2026-12-01")));
  assert.equal(L.daysToFinal(conf), null);
  assert.equal(
    L.daysToFinal({ cur: "CM2", date: "2026-11-06" }, day("2026-11-04")),
    3,
  );
});

function rec(over) {
  return { ...L.blankRecord(), ...over };
}
function uma(n, ro, st, deck) {
  return {
    n,
    ro,
    st,
    w: null,
    p: Array(6).fill(null),
    d: deck || Array(6).fill(null),
  };
}

test("estatísticas: colocações, WR, Aces e cartas (Debuffers ficam de fora)", () => {
  const data = {
    CM1: rec({
      pl: "1st",
      rat: ["5-5-5-5", "", "", ""],
      team: [
        uma("Oguri Cap", "Ace", "Pace Chaser", ["A", "B", "C", "D", "E", "X"]),
        uma("Nice Nature", "Debuffer", "Late Surger", [
          "A",
          "A",
          "A",
          "A",
          "A",
          "Y",
        ]),
        uma(null, "Ace", null),
      ],
    }),
    CM2: rec({
      pl: "2nd",
      rat: ["2-2-2-2", "", "", ""],
      team: [
        uma("Oguri Cap", "Ace", "Pace Chaser", [
          "A",
          "B",
          null,
          null,
          null,
          "X",
        ]),
        uma("Gold Ship", "Ace", "End Closer"),
        uma(null, "Ace", null),
      ],
    }),
  };
  const s = L.computeStats(CMS, data);
  assert.equal(s.tot, 2);
  assert.equal(s.wr, 0.5);
  assert.deepEqual(s.pl, { "1st": 1, "2nd": 1, "3rd": 0, "B 1st": 0 });
  assert.deepEqual(s.aces, [
    ["Oguri Cap", 2],
    ["Gold Ship", 1],
  ]);
  assert.deepEqual(s.styles, { "Pace Chaser": 2, "End Closer": 1 });
  assert.deepEqual(s.cards.slice(0, 2), [
    ["A", 2],
    ["B", 2],
  ]);
  assert.deepEqual(s.borrow, [["X", 2]], "só o 6º slot conta como emprestada");
  assert.equal(s.best.id, "CM1");
  assert.equal(s.worst.id, "CM2");
  assert.equal(s.avg, (1 + 0.4) / 2);
});

test("lista de Aces mostra todas, não só as 10 mais usadas", () => {
  const data = {};
  for (let i = 0; i < 15; i++)
    data["CM" + i] = rec({
      team: [
        uma("Uma " + i, "Ace", null),
        uma(null, "Ace", null),
        uma(null, "Ace", null),
      ],
    });
  const cms = Object.keys(data).map((id) => ({ id }));
  assert.equal(L.computeStats(cms, data).aces.length, 15);
});

test("estatísticas respeitam o que não conta", () => {
  const data = { CM1: rec({ pl: "1st" }), CM2: rec({ pl: "1st" }) };
  const s = L.computeStats(CMS, data, (id) => id !== "CM2");
  assert.equal(s.tot, 1);
});

test("migração: mapa antigo sem versão vira o formato atual, completo", () => {
  const old = {
    CM1: { pl: "1st", rat: ["4-5-4-4"], team: [{ n: "Oguri Cap", d: ["A"] }] },
  };
  const out = L.migrate(old);
  assert.equal(out.CM1.pl, "1st");
  assert.equal(out.CM1.rat.length, 4);
  assert.equal(out.CM1.team.length, 3);
  assert.equal(out.CM1.team[0].d.length, 6);
  assert.equal(out.CM1.team[0].d[0], "A");
  assert.equal(out.CM1.team[0].ro, "Ace");
  assert.equal(out.CM1.team[1].n, null);
});

test("migração: corrige valores estranhos em vez de quebrar", () => {
  const out = L.migrate({
    v: 1,
    data: { CM1: { pl: "1º lugar", rat: "x", team: "x" }, "../ruim": {} },
  });
  assert.equal(out.CM1.pl, "");
  assert.equal(out.CM1.team.length, 3);
  assert.ok(!("../ruim" in out), "ids estranhos são ignorados");
});

test("migração recusa dados de uma versão mais nova", () => {
  assert.throws(
    () => L.migrate({ v: L.SCHEMA + 1, data: {} }),
    /newer version/,
  );
});

test("backup: ida e volta preserva os dados e ignora PvPs vazios", () => {
  const data = {
    CM1: rec({ pl: "1st", rat: ["4-5-4-4", "", "", ""] }),
    CM2: L.blankRecord(),
  };
  const backup = L.makeBackup(data, new Date("2026-10-27T12:00:00Z"));
  assert.equal(backup.app, "cmcomps");
  assert.equal(backup.v, L.SCHEMA);
  assert.deepEqual(Object.keys(backup.data), ["CM1"]);
  const back = L.parseBackup(JSON.stringify(backup));
  assert.deepEqual(back.CM1, data.CM1);
});

test("backup: arquivo que não é do CM Comps é recusado", () => {
  assert.throws(() => L.parseBackup("não é json"), /not a Comps backup/);
  assert.throws(
    () => L.parseBackup('{"app":"outro","data":{}}'),
    /not a Comps backup/,
  );
});

/* ---------- Current PvP automático pelas datas ---------- */
const SCHED_CMS = [
  { id: "CM20" },
  { id: "CM21" },
  { id: "CM22" },
  { id: "LOH1" },
];
const SCHED = {
  CM20: { end: "2026-10-16" },
  CM21: { end: "2026-11-06", est: true },
};

test("datas: soma de dias atravessa mês e ano", () => {
  assert.equal(L.addDays("2026-10-16", 21), "2026-11-06");
  assert.equal(L.addDays("2026-12-25", 10), "2027-01-04");
});

test("PvPs sem data são estimados a partir da final anterior + 21 dias", () => {
  const full = L.fillSchedule(SCHED_CMS, SCHED);
  assert.deepEqual(full.CM22, { end: "2026-11-27", est: true, auto: true });
  assert.deepEqual(full.LOH1, { end: "2026-12-18", est: true, auto: true });
  assert.equal(full.CM20.est, false);
});

test("Current PvP é o primeiro cuja final ainda não passou", () => {
  const cur = L.resolveCurrent(SCHED_CMS, SCHED, {}, day("2026-10-27"));
  assert.equal(cur.cur, "CM21");
  assert.equal(cur.date, "2026-11-06");
  assert.equal(cur.est, true);
  // no dia seguinte à final do CM20, ele já não é mais o atual
  assert.equal(
    L.resolveCurrent(SCHED_CMS, SCHED, {}, day("2026-10-17")).cur,
    "CM21",
  );
  assert.equal(
    L.resolveCurrent(SCHED_CMS, SCHED, {}, day("2026-10-16")).cur,
    "CM20",
  );
});

test("opção A: com final estimada, o PvP só conta 3 dias depois", () => {
  const est = { date: "2026-11-06", est: true };
  assert.ok(!L.finalPassed(est, day("2026-11-07")));
  assert.ok(!L.finalPassed(est, day("2026-11-09")));
  assert.ok(L.finalPassed(est, day("2026-11-10")));
  // com data oficial, conta logo após a final
  assert.ok(L.finalPassed({ date: "2026-11-06" }, day("2026-11-07")));
  // e o Current PvP só troca depois da folga
  assert.equal(
    L.resolveCurrent(SCHED_CMS, SCHED, {}, day("2026-11-09")).cur,
    "CM21",
  );
  assert.equal(
    L.resolveCurrent(SCHED_CMS, SCHED, {}, day("2026-11-10")).cur,
    "CM22",
  );
});

test("Current PvP pode ser forçado manualmente", () => {
  const cur = L.resolveCurrent(
    SCHED_CMS,
    SCHED,
    { cur: "CM22", date: "2026-11-30" },
    day("2026-10-27"),
  );
  assert.deepEqual(cur, {
    cur: "CM22",
    date: "2026-11-30",
    est: false,
    manual: true,
  });
  // config inválida é ignorada
  assert.equal(
    L.resolveCurrent(SCHED_CMS, SCHED, { cur: "XYZ" }, day("2026-10-27")).cur,
    "CM21",
  );
});

test("limit break: 0 a 4 (MLB); dados antigos sem LB continuam válidos", () => {
  assert.equal(L.lbValue("0"), 0);
  assert.equal(L.lbValue("4"), 4);
  assert.equal(L.lbValue(""), null);
  assert.equal(L.lbValue("5"), null);
  assert.equal(L.LB_LABELS[4], "MLB");
  const old = L.migrate({ CM1: { team: [{ n: "Oguri Cap", d: ["A"] }] } });
  assert.deepEqual(old.CM1.team[0].lb, [null, null, null, null, null, null]);
  const rec = L.blankRecord();
  rec.team[0].lb[2] = 3;
  assert.ok(!L.isEmptyRecord(rec), "LB preenchido conta como dado salvo");
});

/* ---------- Affinity ---------- */
global.window = global.window || {};
require("../affinity.js");
const AFF = global.window.CM_AFFINITY;

test("id do personagem sai do nome do ícone", () => {
  assert.equal(L.charaId("chr_icon_1006_100646_01.webp"), "1006");
  assert.equal(L.charaId(""), null);
});

test("affinity base bate com a calculadora da GameTora (120)", () => {
  // Uma: Oguri Cap · P1: Biwa Hayahide (Fuji Kiseki, Taiki Shuttle)
  // P2: TM Opera O (Smart Falcon, Sakura Bakushin O)
  const a = L.affinity(
    "1006",
    ["1023", "1005", "1010", "1015", "1046", "1041"],
    AFF,
  );
  assert.deepEqual(
    a.parts.map((p) => p.value),
    [20, 22, 40, 10, 9, 10, 9],
  );
  assert.equal(a.total, 120);
  assert.equal(a.mark, "○");
});

test("affinity: segmentos com alguém faltando ficam vazios e não somam", () => {
  const a = L.affinity("1006", ["1023", null, null, null, null, null], AFF);
  assert.equal(a.parts[0].value, 20);
  assert.ok(a.parts.slice(1).every((p) => p.value === null));
  assert.equal(a.total, 20);
  assert.equal(a.mark, "△");
  assert.equal(L.affinityMark(151), "◎");
  assert.equal(L.affinityOf(["1006", "1006"], AFF), 0, "mesma personagem");
});

test("affinity: Umas ainda incompletas no global usam os números do JP", () => {
  // conta pelos grupos de uma das bases
  const by = (db, ids) => {
    const sets = ids.map((c) => new Set(db.g[c] || []));
    let s = 0;
    for (const t of sets[0]) if (sets.every((x) => x.has(t))) s += db.p[t] || 1;
    return s;
  };
  // Umas que já saíram no global: números do global (Satono Diamond × Kitasan Black)
  assert.equal(
    L.affinityOf(["1067", "1068"], AFF),
    by(AFF.gl, ["1067", "1068"]),
  );
  // a que ainda não saiu (jpOnly) puxa o par inteiro para os números do JP
  const j = (AFF.jpOnly || [])[0];
  if (j) assert.equal(L.affinityOf(["1005", j], AFF), by(AFF.jp, ["1005", j]));
});

test("rounds: WR usa as corridas realmente feitas", () => {
  assert.deepEqual(L.parseRound("5-4-3"), { wins: 12, races: 15 });
  assert.deepEqual(L.parseRound("12/15"), { wins: 12, races: 15 });
  assert.deepEqual(L.parseRound("17"), { wins: 17, races: 20 });
  assert.equal(L.ratingScore(["5-4-3"]), 12 / 15);
  assert.equal(L.ratingScore(["12/15", "17", "", ""]), 29 / 35);
  assert.equal(L.ratingScore(["17/20"]), L.ratingScore(["4-5-4-4"]));
});

test("Wins da Uma: total = corridas dos rounds preenchidos, ou 80", () => {
  assert.equal(L.winsTotal(["", "", "", ""]), 80);
  assert.equal(L.winsTotal(undefined), 80);
  assert.equal(L.winsTotal(["5-4-3", "12/15", "17", "x"]), 50);
});

test("estatísticas novas: wins por distância e por cenário; parents e avós", () => {
  const cms = [
    { id: "A", sc: "URA Finale", su: "Turf", m: 1200 },
    { id: "B", sc: "URA Finale", su: "Dirt", m: 1600 },
    { id: "C", sc: "Unity Cup", su: "Turf", m: 2500 },
  ];
  const u = (n, ro, st, w, p, d) => ({
    n,
    ro,
    st,
    w,
    p: p || Array(6).fill(null),
    d: d || Array(6).fill(null),
    lb: Array(6).fill(null),
  });
  const data = {
    A: rec({
      pl: "1st",
      rat: ["17", "", "", ""], // 20 corridas
      team: [
        u(
          "Oguri Cap",
          "Ace",
          "Pace Chaser",
          15,
          ["Gold Ship", "Vodka", null, "Gold Ship", null, null],
          ["X", "Y", null, null, null, "Z"],
        ),
        u(
          "Nice Nature",
          "Debuffer",
          "Late Surger",
          2,
          ["Gold Ship", null, null, null, null, null],
          ["W"],
        ),
        u(null, "Ace", null, null),
      ],
    }),
    B: rec({
      pl: "2nd",
      rat: ["10/20", "", "", ""],
      team: [
        u("Oguri Cap", "Ace", "Pace Chaser", 10, null, ["X"]),
        u(null, "Ace", null, null),
        u(null, "Ace", null, null),
      ],
    }),
    C: rec({
      pl: "3rd",
      rat: ["5-5-5-5"],
      team: [
        u(null, "Ace", null, null),
        u(null, "Ace", null, null),
        u(null, "Ace", null, null),
      ],
    }),
  };
  const s = L.computeStats(cms, data);
  // wins = finais em 1st; finals = finais com colocação marcada
  assert.deepEqual(s.byDist["Turf Sprint"], { wins: 1, finals: 1 });
  assert.deepEqual(s.byDist["Dirt Mile"], { wins: 0, finals: 1 });
  assert.deepEqual(s.byDist["Turf Long"], { wins: 0, finals: 1 });
  assert.deepEqual(
    s.byScenario.map((r) => [r.sc, r.wins, r.finals]),
    [
      ["URA Finale", 1, 2],
      ["Unity Cup", 0, 1],
    ],
  );
  assert.deepEqual(s.parents, [["Gold Ship", 3]]);
  assert.deepEqual(s.grandparents, [["Vodka", 1]]);
});

test("releasedBy: Uma/carta lançada até a véspera da final", () => {
  const pvp = { id: "CM5", jp: "2021-09-27" };
  // com data Global dos dois lados, compara no Global (último dia − 2)
  assert.equal(
    L.releasedBy({ rj: "2021-10-01", re: "2025-11-24" }, pvp, "2025-11-26"),
    true,
  );
  assert.equal(
    L.releasedBy({ rj: "2021-09-01", re: "2025-11-25" }, pvp, "2025-11-26"),
    false,
  );
  // sem data Global, compara no JP
  assert.equal(L.releasedBy({ rj: "2021-09-25" }, pvp, "2025-11-26"), true);
  assert.equal(L.releasedBy({ rj: "2021-09-26" }, pvp, null), false);
  // PvP sem data: mostra tudo
  assert.equal(L.releasedBy({ rj: "2030-01-01" }, { id: "CM53" }, null), true);
});

test("Umas extras: guardadas com corridas, vazias descartadas, rankings só com 20+ corridas", () => {
  const raw = {
    team: [
      { n: "A" },
      { n: "B" },
      { n: "C" },
      { n: "X", w: 3, r: "10" },
      {},
      { n: "Y", w: 6, r: 20 },
    ],
  };
  const r = L.normalizeRecord(raw);
  assert.equal(r.team.length, 5);
  assert.equal(r.team[3].r, 10);
  assert.equal(L.umaRaces(r.team[3], r.rat), 10);
  assert.equal(L.umaRaces(r.team[0], r.rat), L.WINS_TOTAL);
  const s = L.computeStats([{ id: "CM1" }], { CM1: r });
  const names = s.aces.map(([n]) => n);
  assert.deepEqual(names.sort(), ["A", "B", "C", "Y"]);
  assert.equal(
    L.normalizeRecord({ team: Array(20).fill({ n: "Z" }) }).team.length,
    L.MAX_TEAM,
  );
});

test("estrutura de deck estimada pelo uso das cartas soma 6", () => {
  const ty = { a: "Speed", b: "Speed", c: "Wit", d: "Power", e: "Stamina" };
  const cards = [
    { id: "a", use: 100 },
    { id: "b", use: 90 },
    { id: "c", use: 100 },
    { id: "d", use: 80 },
    { id: "e", use: 50 },
  ];
  const s = L.estimateStruct(cards, (id) => ty[id]);
  assert.equal(
    s.reduce((a, [, k]) => a + k, 0),
    6,
  );
  assert.deepEqual(s[0].slice(0, 2), ["Speed", 3]);
  assert.deepEqual(
    L.estimateStruct([], () => null),
    [],
  );
});

test("estatísticas contam no dia seguinte à final; Current só troca após o fim do evento", () => {
  // fim do evento 2026-11-06 → final 2026-11-05
  const conf = { cur: "CM2", date: "2026-11-06" };
  assert.ok(!L.counted(CMS, conf, "CM2", day("2026-11-05")), "dia da final");
  assert.ok(
    L.counted(CMS, conf, "CM2", day("2026-11-06")),
    "dia seguinte à final",
  );
  assert.ok(
    !L.finalPassed(conf, day("2026-11-06")),
    "evento ainda não terminou",
  );
  assert.ok(L.finalPassed(conf, day("2026-11-07")));
  // final estimada: 3 dias de folga contados da final
  const est = { cur: "CM2", date: "2026-11-06", est: true };
  assert.ok(!L.statsOpen(est, day("2026-11-08")));
  assert.ok(L.statsOpen(est, day("2026-11-09")));
});

test("Uma que venceu a final: só com 1st e se estiver no time; entra no Summary", () => {
  const r = L.normalizeRecord({
    team: [{ n: "A", st: "Front Runner" }, { n: "B" }, { n: "C" }],
    pl: "1st",
    fw: "A",
  });
  assert.equal(L.finalWinner(r).n, "A");
  assert.equal(L.finalWinner({ ...r, pl: "2nd" }), null);
  assert.equal(L.finalWinner({ ...r, fw: "Z" }), null);
  const s = L.computeStats([{ id: "CM1" }], { CM1: r });
  assert.deepEqual(s.winners, [["A", 1]]);
  assert.equal(s.winStyles["Front Runner"], 1);
  assert.equal(s.winsTagged, 1);
  assert.equal(L.finalWinner(r, "LOH3"), null, "LoH não tem vencedora");
  const s2 = L.computeStats([{ id: "LOH3" }], { LOH3: r });
  assert.deepEqual(s2.winners, []);
});

test("LoH: rank pelo League Score, WR pelas vitórias das Umas e fora das finais dos CMs", () => {
  assert.equal(L.lohRank(null), null);
  assert.equal(L.lohRank(0), "Bronze I");
  assert.equal(L.lohRank(19999), "Gold IV");
  assert.equal(L.lohRank(20000), "Platinum I");
  assert.equal(L.lohRank(45000), "Platinum IV");
  const r = L.normalizeRecord({
    team: [
      { n: "A", w: 30 },
      { n: "B", w: 20 },
      { n: "C", w: 10 },
    ],
    ls: "31240",
    rc: 150,
    ex: true,
    ti: "A",
    pl: "1st",
  });
  assert.equal(L.teamWins(r), 60);
  assert.equal(L.lohWr(r), 0.4);
  assert.equal(L.pvpRaces(r, "LOH1"), 150);
  const s = L.computeStats([{ id: "LOH1" }], { LOH1: r });
  assert.equal(s.tot, 0, "LoH não conta como final");
  assert.equal(s.loh[0].rank, "Platinum IV");
  assert.deepEqual(s.titles, [["A", 1]]);
});

test("campeonato: banidas, sem repetir personagem (semi e final podem repetir) e pontos", () => {
  const T = {
    bans: ["Oguri Cap"],
    points: [15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
    races: [
      { id: "Q1", ph: "qual", label: "Qualifier 1" },
      { id: "Q2", ph: "qual", label: "Qualifier 2" },
      { id: "SF", ph: "final", label: "Semifinal" },
      { id: "F", ph: "final", label: "Grand Final" },
    ],
  };
  const rec = (n, pos) => L.normalizeRecord({ team: [{ n }], pos });
  const data = {
    Q1: rec("Daiwa Scarlet (Christmas)", 2),
    Q2: rec("Gold Ship", 11),
    SF: rec("Seiun Sky", 3),
  };
  assert.equal(L.baseName("Daiwa Scarlet (Christmas)"), "Daiwa Scarlet");
  const b2 = L.tourneyBlocked(T, data, "Q2");
  assert.equal(b2.get("Oguri Cap"), "Banned");
  assert.equal(b2.get("Daiwa Scarlet"), "Used in Qualifier 1");
  assert.ok(
    b2.has("Seiun Sky"),
    "a Uma da fase final não pode ser usada nas classificatórias",
  );
  const bf = L.tourneyBlocked(T, data, "F");
  assert.ok(!bf.has("Seiun Sky"), "semi e final podem repetir");
  assert.ok(bf.has("Gold Ship"));
  const s = L.tourneySummary(T, data);
  assert.equal(s.pts, 12, "2º = 12, 11º = 0");
  assert.equal(s.done, 2);
  assert.deepEqual(s.used, ["Daiwa Scarlet", "Gold Ship", "Seiun Sky"]);
});

test("race bonus do deck: soma por LB, carta sem LB conta como MLB, cartas sem dado", () => {
  const rb = { A: [5, 6, 7, 8, 10], B: 5, C: [1, 2, 3, 5, 5] };
  const d = ["A", "B", "C", null, "X", "A"];
  const lb = [0, 2, null, null, 4, 4];
  assert.deepEqual(
    L.deckRaceBonus(d, lb, (k) => rb[k]),
    { total: 5 + 5 + 5 + 10, unknown: 1 },
  );
  assert.equal(
    L.deckRaceBonus(Array(6).fill(null), Array(6).fill(null), () => 0),
    null,
  );
});

test("carta renomeada: chave antiga no deck vira a nova", () => {
  const r = L.normalizeRecord({
    team: [{ n: "X", d: ["Ancestors and Guides\n[Chasing Eternal Glory]"] }],
  });
  assert.equal(
    r.team[0].d[0],
    "Progenitors and Guides\n[Chasing Eternal Glory]",
  );
});

test("veterans: importa do JSON do jogo, normaliza e junta sem duplicar", () => {
  const x = {
    trained_chara_id: 7,
    create_time: "2026-12-07 05:26:04",
    card_id: 103001,
    speed: 1491,
    stamina: 961,
    power: 1350,
    guts: 1008,
    wiz: 3000,
    proper_ground_turf: 7,
    proper_ground_dirt: 2,
    proper_distance_short: 1,
    proper_distance_mile: 5,
    proper_distance_middle: 8,
    proper_distance_long: 7,
    proper_running_style_nige: 1,
    proper_running_style_senko: 7,
    proper_running_style_sashi: 7,
    proper_running_style_oikomi: 2,
    running_style: 3,
    skill_array: [{ skill_id: 100301, level: 3 }],
    factor_info_array: [{ factor_id: 502 }, { factor_id: 10300102 }],
    succession_chara_array: [
      {
        position_id: 10,
        card_id: 100602,
        factor_info_array: [{ factor_id: 3302 }],
      },
    ],
    support_card_list: [
      { position: 2, support_card_id: 30107, limit_break_count: 3 },
      { position: 1, support_card_id: 30078, limit_break_count: 4 },
    ],
    rank_score: 26911,
    scenario_id: 5,
  };
  const v = L.vetFromGame(x, (c) => (c === 103001 ? "Rice Shower" : null));
  assert.equal(v.n, "Rice Shower");
  assert.deepEqual(v.st, [1491, 961, 1350, 1008, 2000]); // limite de 2000
  assert.equal(v.apt[4], 8); // medium S
  assert.equal(v.style, 3);
  assert.deepEqual(v.deck, [
    [30078, 4],
    [30107, 3],
  ]); // na ordem das posições
  assert.deepEqual(L.splitFactor(10300102), { key: 103001, stars: 2 });
  assert.equal(L.factorKind(103001), "green");
  assert.equal(L.factorKind(33), "pink");
  let n = 0;
  const first = L.mergeVets([], [v], () => "v" + ++n);
  assert.equal(first.added, 1);
  const kept = { ...first.vets[0], nick: "CM23 ace" };
  const again = L.mergeVets([kept], [v], () => "v" + ++n);
  assert.deepEqual([again.added, again.updated, again.vets.length], [0, 1, 1]);
  assert.equal(again.vets[0].nick, "CM23 ace");
  assert.equal(again.vets[0].id, "v1");
});

test("veterans: a Uma emprestada de outro jogador (use_type 1) não entra e sai se já tinha entrado", () => {
  const own = { trained_chara_id: 1, create_time: "a", use_type: 0 };
  const rent = {
    trained_chara_id: 8750,
    owner_trained_chara_id: 2039,
    create_time: "b",
    use_type: 1,
  };
  assert.equal(L.isOwnVet(own), true);
  assert.equal(L.isOwnVet({ trained_chara_id: 2 }), true);
  assert.equal(L.isOwnVet(rent), false);
  const saved = [
    { id: "v1", ext: L.vetExt(rent) },
    { id: "v2", ext: L.vetExt(own) },
  ];
  const r = L.mergeVets(saved, [], () => "x", new Set([L.vetExt(rent)]));
  assert.deepEqual(
    r.vets.map((v) => v.id),
    ["v2"],
  );
});

test("affinity: bônus de G1 em comum (3 por G1, pelo grupo da corrida)", () => {
  // 10 e 31 são G1; 158 é outra sela da mesma G1 que 31 (mesmo grupo 43); 42 não é G1
  const g1 = new Map([
    [10, 10],
    [11, 11],
    [31, 43],
    [158, 43],
  ]);
  const wins = [[10, 11, 31, 42], [10, 158, 42], [99], [10, 158], null, [10]];
  const a = L.affinity(1, [2, 3, 4, 5, 6, 7], null, wins, g1);
  const race = a.parts.filter((p) => p.race);
  assert.deepEqual(
    race.map((p) => [p.label, p.value]),
    [
      ["G1s · P1 · GP1.1", 6], // 10 e a JBC (31 ≡ 158)
      ["G1s · P1 · GP1.2", 0],
      ["G1s · P2 · GP2.2", 3],
      ["G1s · P1 · P2", 6],
    ],
  );
  assert.equal(a.total, 15);
});

test("custo de skills: dica, Fast Learner, pré-requisito e total da build", () => {
  assert.equal(L.skillCost(180, 0), 180);
  assert.equal(L.skillCost(180, 3), 126); // −30%
  assert.equal(L.skillCost(170, 5, true), 85); // −40% −10%
  const skills = {
    200331: ["Professor of Curvature", 2, 0, 180, 20033],
    200332: ["Corner Adept ○", 1, 0, 180, 20033],
    200333: ["Corner Adept ×", 1, 0, 50, 20033],
    100301: ["Blue Rose Closer", 5, 0, 0, 10030],
  };
  assert.equal(L.skillPrereq(200331, skills), 200332);
  assert.equal(L.skillPrereq(200332, skills), null); // a seguinte é a negativa
  const plan = L.normalizePlan({
    sk: [
      [100301, 0],
      [200331, 2],
      [200332, 1],
    ],
  });
  assert.equal(L.planSp(plan, skills), 144 + 162);
  // dourada sem a branca na lista: o custo da branca vem junto (com a dica dela)
  const gold = L.normalizePlan({ sk: [[200331, 2, 1]] });
  assert.equal(L.planSp(gold, skills), 144 + 162);
  assert.equal(L.statRank(0), "");
  assert.equal(L.statRank(599), "C+");
  assert.equal(L.statRank(600), "B");
  assert.equal(L.statRank(1100), "SS");
  assert.equal(L.statRank(1200), "SS+");
  assert.equal(L.statRank(1210), "UG");
  assert.equal(L.statRank(1211), "UG1");
  assert.equal(L.statRank(1301), "UF");
  assert.equal(L.statRank(2000), "US9");
  // conferidos em telas do jogo
  assert.equal(L.statRank(1486), "UE8");
  assert.equal(L.statRank(1299), "UG9");
  assert.equal(L.statRank(1871), "UA7");
  assert.equal(L.statRank(1695), "UC9");
  assert.equal(L.statRank(1066), "S+");
  assert.equal(L.statRank(2227), "");
});

test("SP efetivo como no Hakuraku (Narita Brian: 30 skills, 4.990)", () => {
  global.window = global.window || {};
  require("../skillnames.js");
  const S = global.window.CM_SKILLS;
  // as evoluções (Decisive Strike, In the Wolf's Maw) ficam como a dourada de origem
  const ids = [
    200032, 200042, 200232, 200432, 200462, 200492, 200582, 200682, 201102,
    201112, 201571, 201591, 201641, 201662, 201702, 202032, 202082, 202092,
    202102, 202152, 202282, 202312, 202551, 210072, 210091, 210101, 210111,
    200361, 200511,
  ];
  assert.equal(L.effectiveSp({ sk: ids.map((i) => [i, 0, 0, 0]) }, S), 4990);
});

test("SP efetivo: dourada sobre ○/◎ conta as duas (Oguri Cap: 4.620)", () => {
  const S = global.window.CM_SKILLS;
  const ids = [
    200042, 200132, 200152, 200182, 200192, 200222, 200292, 200352, 200362,
    200492, 200512, 200722, 201113, 201322, 201532, 201591, 201662, 201702,
    201902, 202092, 202152, 202372, 202551, 210101, 210111, 210141, 210261,
  ];
  assert.equal(L.effectiveSp({ sk: ids.map((i) => [i, 0, 0, 0]) }, S), 4620);
});

test("Rating: status, skills com aptidão, única e rank como no jogo", () => {
  global.window = global.window || {};
  require("../grades.js");
  const G = global.window.CM_GRADES;
  // valores de status conferidos com as tabelas do GameWith/BWIKI
  const pts = {
    50: 25,
    100: 66,
    228: 226,
    392: 558,
    629: 1233,
    1029: 2786,
    1192: 3787,
    1200: 3841,
    1500: 6773,
    2000: 14280,
    2500: 23905,
  };
  for (const [s, v] of Object.entries(pts))
    assert.equal(L.statRating(+s), v, `stat ${s}`);
  // uma veterana real (rank_score do jogo: 17121)
  const b = {
    st: [1075, 814, 801, 571, 753],
    apt: [7, 8, 2, 7, 7, 6, 3, 7, 7, 5],
  };
  const sk = [
    200042, 200132, 200172, 200292, 200352, 200461, 200491, 200592, 200732,
    201112, 201392, 201591, 201611, 201662, 201702, 201902, 202022, 202152,
    202452, 202472, 210011, 210042, 210052, 210072, 210101, 210111,
  ];
  assert.equal(L.rating(b, sk, [100141, 6], G).total, 17121);
  // ranks: limites do jogo
  assert.equal(L.rankOf(17121).rank, "S+");
  assert.equal(L.rankOf(19599).rank, "SS+");
  assert.equal(L.rankOf(23400).rank, "UG9");
  assert.deepEqual(L.rankOf(23899), { rank: "UG9", next: "UF", toNext: 1 });
});

test("Time da final: escolha, extras vazias saindo e Uma removida", () => {
  const r = L.blankRecord();
  for (const [i, n] of ["A", "B", "C"].entries()) r.team[i].n = n;
  r.team.push({ ...L.blankUma() }, { ...L.blankUma(), n: "E" }); // extra vazia no meio
  r.ft = [0, 2, 4];
  const n = L.normalizeRecord(r);
  assert.deepEqual(n.ft, [0, 2, 3]); // a vazia saiu: E agora é a 3
  assert.deepEqual(L.finalTeam(n), [0, 2, 3]);
  assert.deepEqual(L.otherUmas(n), [1]);
  L.removeUma(n, 1); // tira B: os índices descem
  assert.deepEqual(n.ft, [0, 1, 2]);
  L.removeUma(n, 2); // tira uma do time da final: volta às 3 principais
  assert.equal(n.ft, null);
  assert.deepEqual(L.finalTeam(L.blankRecord()), [0, 1, 2]);
});

test("Summary: debuffer e combinação de estilos", () => {
  const mk = (rat, pl, roles) => {
    const r = L.blankRecord();
    r.rat = rat;
    r.pl = pl;
    roles.forEach(([n, ro, st], i) => Object.assign(r.team[i], { n, ro, st }));
    return r;
  };
  const cms = [
    { id: "CM1", su: "Turf", dir: "Right" },
    { id: "CM2", su: "Dirt", dir: "Left" },
    { id: "CM3", su: "Turf", dir: "Left" },
  ];
  const data = {
    CM1: mk(["10/20"], "1st", [
      ["A", "Ace", "Pace Chaser"],
      ["B", "Ace", "Pace Chaser"],
      ["C", "Debuffer", "Late Surger"],
    ]),
    CM2: mk(["5/20"], "3rd", [
      ["A", "Ace", "Front Runner"],
      ["B", "Ace", "Pace Chaser"],
      ["C", "Ace", "Late Surger"],
    ]),
    CM3: mk(["0/20"], "2nd", [
      ["A", "Ace", "Front Runner"],
      ["B", "Ace", "Pace Chaser"],
      ["C", "Ace", "Late Surger"],
    ]),
  };
  const ins = L.insights(cms, data);
  assert.equal(ins.n, 3); // 0% de WR também conta
  const deb = Object.fromEntries(ins.debuffer.map((g) => [g.k, g]));
  assert.equal(deb["With debuffer"].n, 1);
  assert.equal(deb["With debuffer"].won, 1);
  assert.equal(deb["Aces only"].wr, 0.125);
  assert.deepEqual(
    ins.mix.map((g) => g.k),
    ["Front · Pace · Late", "2 Pace"],
  );
});

test("Fases do CM batem com o calendário oficial (CM22 e CM23)", () => {
  const cm22 = L.cmPhases("2026-11-27");
  assert.deepEqual(
    cm22.map((p) => [p.k, p.from]),
    [
      ["League Selection", "2026-11-17"],
      ["Round 1", "2026-11-21"],
      ["Round 2", "2026-11-23"],
      ["Final entry", "2026-11-25"],
      ["Final", "2026-11-26"],
    ],
  );
  const cm23 = L.cmPhases("2026-12-24");
  assert.equal(cm23[0].from, "2026-12-14");
  assert.equal(L.phaseNow(cm23, new Date("2026-12-19T12:00:00Z")).k, "Round 1");
  assert.equal(L.phaseNow(cm23, new Date("2026-12-24T21:30:00Z")).k, "Final");
  assert.equal(L.phaseNow(cm23, new Date("2026-12-24T22:00:00Z")), null);
  assert.equal(L.phaseNow(cm23, new Date("2026-12-14T21:59:00Z")), null);
});

test("backup leva as Umas B (e lê backups antigos, sem elas)", () => {
  const u = { sim: { a: null, n: "Special Week", st: "Late Surger" } };
  const b = L.makeBackup({}, new Date(0), [], u);
  assert.deepEqual(L.backupUmab(JSON.stringify(b)), u);
  assert.equal(
    L.backupUmab(JSON.stringify({ app: "cmcomps", data: {} })),
    null,
  );
});

test("veterans: a apagada que ainda é usada fica guardada (gone) e continua assim ao importar de novo", () => {
  const [v] = L.parseVets([
    { id: "v1", ext: "1@a", n: "Special Week", gone: true },
  ]);
  assert.equal(v.gone, true);
  const r = L.mergeVets(
    [v],
    [{ ...v, gone: undefined, st: [1, 2, 3, 4, 5] }],
    () => "x",
  );
  assert.equal(r.vets[0].gone, true);
  assert.equal(L.parseVets([{ id: "v2" }])[0].gone, undefined);
});

test("campeonato: formato antigo vira fases e o novo segue as regras de repetição", () => {
  const old = L.normalizeTourney({
    points: [15, 12],
    advance: { qual: 4, semi: 5 },
    races: [
      { id: "R-Q1", ph: "qual", label: "Q1" },
      { id: "R-SF", ph: "final", label: "SF" },
      { id: "R-F", ph: "final", label: "F" },
    ],
  });
  assert.deepEqual(
    old.phases.map((p) => [p.id, p.kind, p.adv, p.share]),
    [
      ["qual", "points", 4, false],
      ["final", "races", null, true],
    ],
  );
  assert.equal(old.races[1].adv, 5, "a semi do formato antigo: 5 avançam");
  assert.equal(old.races[2].adv, undefined);
  const rec = (n) => L.normalizeRecord({ team: [{ n }] });
  const T = L.normalizeTourney({
    repeat: "phase",
    versions: false,
    bans: ["Oguri Cap"],
    phases: [
      { id: "a", kind: "points", points: [3, 2, 1] },
      { id: "b", kind: "races" },
    ],
    races: [
      { id: "A1", ph: "a", label: "A1" },
      { id: "A2", ph: "a", label: "A2" },
      { id: "B1", ph: "b", label: "B1" },
    ],
  });
  const data = { A1: rec("Gold Ship (Summer)") };
  const bA2 = L.tourneyBlocked(T, data, "A2");
  assert.equal(bA2.get("Gold Ship (Summer)"), "Used in A1");
  assert.ok(
    !bA2.has("Gold Ship"),
    "versões diferentes não contam como a mesma",
  );
  assert.ok(bA2.has("Oguri Cap") && !bA2.has("Oguri Cap (Christmas)"));
  assert.ok(
    !L.tourneyBlocked(T, data, "B1").has("Gold Ship (Summer)"),
    "por fase: na fase seguinte pode repetir",
  );
});

test("campeonato: classificação de todos pelos replays (grupos, pontos e quem avança)", () => {
  const room = (...tns) => ({
    h: tns.map((tn, i) => ({ tn, p: i + 1, n: "X" })),
  });
  const T = L.normalizeTourney({
    nicks: { Kaioo: "Kaio" },
    phases: [
      { id: "q", kind: "points", points: [3, 2, 1], adv: 1 },
      { id: "f", kind: "races" },
    ],
    races: [
      { id: "Q1", ph: "q" },
      { id: "Q2", ph: "q" },
      { id: "F", ph: "f", adv: 2 },
    ],
    results: {
      Q1: [room("Kaioo", "Ana", "Bia"), room("Caio", "Duda")],
      Q2: [room("Ana", "Kaioo", "Bia"), room("Duda", "Caio")],
      F: [room("Ana", "Duda", "Kaio")],
    },
  });
  const st = L.tourneyStandings(T, "q");
  assert.equal(st.groups.length, 2, "quem correu junto forma um grupo");
  const [g1, g2] = st.groups;
  assert.deepEqual(
    g1.map((r) => [r.who, r.pts, r.adv]),
    [
      ["Ana", 5, true],
      ["Kaio", 5, false],
      ["Bia", 2, false],
    ],
    "empate em pontos: desempate pela média de colocação (iguais: ordem do nome)",
  );
  assert.deepEqual(
    g1[1].res,
    { Q1: 1, Q2: 2 },
    "o apelido junta o nick do jogo",
  );
  assert.deepEqual(
    g2.map((r) => [r.who, r.pts]),
    [
      ["Caio", 5],
      ["Duda", 5],
    ],
  );
  const fin = L.tourneyStandings(T, "f");
  assert.deepEqual(
    fin.races[0].rooms[0].map((h) => [h.who, h.adv]),
    [
      ["Ana", true],
      ["Duda", true],
      ["Kaio", false],
    ],
  );
  assert.equal(L.tourneyPoints(T, T.races[0], 2), 2);
  assert.equal(
    L.tourneyPoints(T, T.races[2], 1),
    0,
    "fase de corridas não dá pontos",
  );
});

test("campeonato: sala de um replay (NPC fora, colocação do jogo)", () => {
  const room = L.tourneyRoom({
    randomSeed: 42,
    raceHorse: [
      { trainerName: "B", finishOrder: 1, charaName: "Gold Ship" },
      { trainerName: "", finishOrder: 0, charaName: "NPC" },
      { trainerName: "A", finishOrder: 2, charaName: "Vodka", mobId: 0 },
    ],
  });
  assert.equal(room.k, "42");
  assert.deepEqual(
    room.h.map((h) => [h.tn, h.p]),
    [
      ["B", 2],
      ["A", 3],
    ],
  );
});

test("campeonato: detalhes de cada Uma no replay e na normalização", () => {
  const j = {
    randomSeed: 7,
    raceCourseSet: { distance: 1000 },
    raceHorse: [
      {
        horseIndex: 0,
        trainerName: "A",
        finishOrder: 0,
        charaName: "Vodka",
        finishTimeRaw: 60.12345,
        runningStyleEx: "None",
        responseHorseData: {
          card_id: 100801,
          running_style: 2,
          speed: 1200,
          stamina: 800,
          pow: 1000,
          guts: 400,
          wiz: 900,
          skill_array: [{ skill_id: 11 }, { skill_id: 12 }],
        },
      },
      {
        horseIndex: 1,
        trainerName: "B",
        finishOrder: 1,
        charaName: "Gold Ship",
        runningStyleEx: "Oonige",
        responseHorseData: { card_id: 100701, running_style: 1 },
      },
    ],
  };
  const sim = {
    frames: [
      [
        0,
        [
          [0, 500, 0],
          [0, 500, 0],
        ],
      ],
      [
        1,
        [
          [600, 300, 0],
          [700, 200, 1],
        ],
      ],
      [
        2,
        [
          [1000, 100, 0],
          [950, 0, 0],
        ],
      ],
    ],
    events: [
      [3, [0, 12]],
      [3, [1, 99]],
    ],
    delay: [0.05, 0.09],
  };
  const room = L.tourneyRoom(j, sim);
  const a = room.h[0].d;
  assert.deepEqual(
    [a.c, a.y, a.s, a.t, a.k, a.a, a.r, a.hp],
    [100801, 2, [1200, 800, 1000, 400, 900], 60.123, [11, 12], [12], 0, 100],
  );
  assert.equal(a.q.length, L.REPLAY_CHECKS.length);
  assert.equal(room.h[1].d.y, 5, "estilo especial = Runaway");
  assert.equal(room.h[1].d.r, 1);
  assert.deepEqual([a.g, room.h[1].d.g], [1, 2], "número do portão");
  assert.deepEqual([a.sd, room.h[1].d.sd > L.LATE_START], [0.05, true]);
  const T = L.normalizeTourney({
    phases: [{ id: "f", kind: "races" }],
    races: [{ id: "F", ph: "f" }],
    results: { F: [room] },
  });
  assert.deepEqual(T.results.F[0].h[0].d, a);
});

test("campeonato com 3 Umas por jogador: as 3 escolhidas contam e a soma de pontos", () => {
  const T = L.normalizeTourney({
    umas: 3,
    phases: [
      { id: "q", kind: "points", points: [5, 4, 3, 2, 1], score: "sum" },
    ],
    races: [
      { id: "A", ph: "q", label: "A" },
      { id: "B", ph: "q", label: "B" },
    ],
    results: {
      A: [
        {
          h: [
            { tn: "X", p: 1 },
            { tn: "Y", p: 2 },
            { tn: "X", p: 3 },
            { tn: "Y", p: 4 },
          ],
        },
      ],
    },
  });
  const data = {
    A: L.normalizeRecord({
      team: [
        { n: "Gold Ship" },
        { n: "Vodka" },
        { n: "Oguri Cap" },
        { n: "Seiun Sky" },
      ],
    }),
  };
  const b = L.tourneyBlocked(T, data, "B");
  assert.ok(b.has("Gold Ship") && b.has("Vodka") && b.has("Oguri Cap"));
  assert.ok(!b.has("Seiun Sky"), "a 4ª é só opção");
  const g = L.tourneyStandings(T, "q").groups[0];
  assert.deepEqual(
    g.map((r) => [r.who, r.pts, r.res.A]),
    [
      ["X", 8, 1],
      ["Y", 6, 2],
    ],
    "soma: X = 5 + 3, Y = 4 + 2; a coluna mostra a melhor colocação",
  );
});

test("campeonato com 3 Umas: colocação de cada Uma (tp) nos seus pontos", () => {
  const mk = (score) =>
    L.normalizeTourney({
      umas: 3,
      phases: [{ id: "q", kind: "points", points: [5, 4, 3, 2, 1], score }],
      races: [{ id: "A", ph: "q" }],
    });
  const data = {
    A: L.normalizeRecord({
      team: [
        { n: "Gold Ship", tp: 2 },
        { n: "Vodka", tp: 4 },
        { n: "Oguri Cap" },
      ],
    }),
  };
  assert.equal(data.A.team[0].tp, 2, "tp fica salvo na Uma");
  assert.equal(L.tourneySummary(mk("best"), data).pts, 4);
  assert.equal(L.tourneySummary(mk("sum"), data).pts, 6);
  assert.equal(L.tourneySummary(mk("sum"), data).max, 15);
});

test("campeonato: quem faltou fica em último (WO), nomes dos grupos e desempate na roleta", () => {
  const room = (...h) => ({
    h: h.map(([tn, p, npc]) => ({ tn, p, ...(npc ? { npc: true } : {}) })),
  });
  const T = L.normalizeTourney({
    phases: [
      { id: "q", kind: "points", points: [3, 2, 1], adv: 1, tb: "manual" },
    ],
    races: [
      { id: "Q1", ph: "q" },
      { id: "Q2", ph: "q" },
    ],
    groups: { X: ["Ana", "Bia", "Cai"] },
    order: { q: [["Bia", "Ana"]] },
    results: {
      Q1: [room(["Ana", 1], ["Bia", 2], ["Cai", 3])],
      Q2: [room(["Bia", 1], ["Ana", 2], ["NPC Foo", 3, 1], ["NPC Bar", 4, 1])],
    },
  });
  const [g] = L.tourneyStandings(T, "q").groups;
  assert.equal(g.name, "X");
  assert.deepEqual(
    g.map((r) => [r.who, r.pts, r.adv, r.tie || ""]),
    [
      ["Bia", 5, true, "roulette"],
      ["Ana", 5, false, "roulette"],
      ["Cai", 1, false, ""],
    ],
    "a Cai faltou na Q2: fica em último da sala (4º, 0 pontos); os NPCs não contam",
  );
  assert.deepEqual([g[2].res.Q2, g[2].wo.Q2], [4, true]);
  // dois WO na mesma sala: na ordem dos NPCs ligados a cada um
  const T2 = L.normalizeTourney({
    phases: [{ id: "q", kind: "points", points: [4, 3, 2, 1] }],
    races: [
      { id: "Q1", ph: "q" },
      { id: "Q2", ph: "q" },
    ],
    nicks: { "Q2:NPC Foo": "Cai", "Q2:NPC Bar": "Duda" },
    results: {
      Q1: [room(["Ana", 1], ["Bia", 2], ["Cai", 3], ["Duda", 4])],
      Q2: [room(["Bia", 1], ["Ana", 2], ["NPC Bar", 3, 1], ["NPC Foo", 4, 1])],
    },
  });
  const [g2] = L.tourneyStandings(T2, "q").groups;
  const at = (n) => g2.find((r) => r.who === n).res.Q2;
  assert.deepEqual([at("Duda"), at("Cai")], [3, 4]);
  assert.equal(L.tourneyNick(T, "Q1", { tn: "NPC Foo", npc: true }), null);
});
