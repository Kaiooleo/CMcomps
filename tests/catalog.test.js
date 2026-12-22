// Catálogo do GameTora (tools/update-catalog.js): o que entra e como fica o nome, com uma
// amostra salva dos dados (tests/fixtures/gametora-catalog.json).
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { plan, versionName, themeColor } = require("../tools/update-catalog.js");

const src = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "fixtures/gametora-catalog.json"),
    "utf8",
  ),
);
const site = () => ({
  catalog: {
    chars: [
      { n: "Daiwa Scarlet (Shuntaisai)", rj: "2026-10-26" },
      { n: "Symboli Kris S", rj: "2023-03-20", re: "2026-12-20", est: true },
      { n: "Kitasan Black (New Year)", rj: "2022-12-29" },
    ],
    cards: [
      { id: "30323", rj: "2026-10-26" },
      { id: "20001", rj: "2021-02-24" },
    ],
  },
  cardName: {
    100903: "Daiwa Scarlet (Shuntaisai)",
    108301: "Symboli Kris S",
    106802: "Kitasan Black (New Year)",
  },
  baseApt: {},
  uniqueSkill: {},
  uniqueName: {},
  themes: { 1009: "4f64d8" },
});

test("catálogo: Umas e cartas novas do JP, com nome da roupa, aptidões e única", () => {
  const s = site();
  const out = plan(src, s);
  assert.deepEqual(out.chars, [
    "Special Week",
    "Yukino Bijin (Shuntaisai)",
    "Daring Tact",
    "Air Messiah (Christmas)",
    "Durandal (Christmas)",
  ]);
  const at = s.catalog.chars.find((c) => c.n === "Air Messiah (Christmas)");
  assert.equal(at.s, "chara_stand_1111_111102.webp");
  assert.equal(at.rj, "2026-11-30");
  assert.equal(at.re, undefined);
  assert.deepEqual(s.baseApt[107501], [7, 1, 2, 7, 7, 2, 1, 4, 7, 2]);
  assert.equal(s.uniqueName[111102], "A Ribbon to Bind the Night Sky");
  assert.equal(s.themes[1075], "79c6db");
  // R não entra; SR e SSR sim, com o título sem colchetes
  assert.equal(out.cards.length, 6);
  const c = s.catalog.cards.find((x) => x.id === "30326");
  assert.deepEqual(
    [c.n, c.t, c.ty, c.r],
    ["Air Shakur", "silent_night.log", "Speed", "SSR"],
  );
  assert.equal(s.catalog.cards.find((x) => x.id === "20102").r, "SR");
  // data do Global: a do GameTora substitui a nossa; sem ela, a estimativa fica
  assert.equal(
    s.catalog.chars.find((x) => x.n === "Kitasan Black (New Year)").re,
    "2026-10-20",
  );
  assert.equal(s.catalog.chars.find((x) => x.n === "Symboli Kris S").est, true);
  // pose e carta das novas; ícone (uma.guide) e chibis (GameTora) de quem ainda não tem
  assert.equal(out.images.filter((x) => x.file && !x.urls).length, 11);
  assert.equal(out.images.filter((x) => x.chibi).length, 8);
  // as novas vão para o começo, da mais nova para a mais antiga
  assert.deepEqual(
    s.catalog.chars.slice(0, 2).map((c) => c.n),
    ["Air Messiah (Christmas)", "Durandal (Christmas)"],
  );
  assert.equal(s.catalog.cards[0].id, "30325");
});

test("catálogo: nome da roupa e cor do tema", () => {
  assert.equal(versionName("anime_collab"), "Anime Collab");
  assert.equal(versionName("new_costume_line"), "New Costume Line");
  assert.equal(
    themeColor({ color_main: "79c6db", color_sub: "6c5953" }),
    "79c6db",
  );
  // principal cinza: fica a secundária
  assert.equal(
    themeColor({ color_main: "5a6065", color_sub: "fc6d31" }),
    "fc6d31",
  );
});

test("catálogo: ícone e chibi que apontam para um arquivo que não existe são baixados de novo", () => {
  const s = site();
  s.root = path.join(__dirname, "..");
  s.atlas = { "chr_icon_1009_100903_01.webp": "img/i/nao-existe.webp" };
  s.chibi = { "Daiwa Scarlet (Shuntaisai)": "999999" };
  const out = plan(src, s);
  assert.ok(
    out.images.some((x) => x.key === "icon" && /1009_100903/.test(x.urls[0])),
  );
  assert.ok(out.images.some((x) => x.chibi && /100903_0010/.test(x.urls[0])));
});

test("growth rate da carta: stat_bonus ou outro campo de 5 números", () => {
  const { growthOf } = require("../tools/update-catalog.js");
  assert.deepEqual(
    growthOf({ stat_bonus: [10, 0, 13, 0, 7] }),
    [10, 0, 13, 0, 7],
  );
  assert.deepEqual(
    growthOf({ talent_bonus: ["0", "20", "0", "0", "10"] }),
    [0, 20, 0, 0, 10],
  );
  assert.equal(growthOf({ aptitude: ["A", "G"] }), null);
});
