"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const zlib = require("node:zlib");
const L = require("../logic.js");
const J = require("./fixtures/cm-replay.json");

const sim = () =>
  L.readSimData(zlib.gunzipSync(Buffer.from(J.simDataBase64, "base64")));

test("replay: lê quadros e eventos do simDataBase64", () => {
  const s = sim();
  assert.equal(s.hn, 9);
  assert.ok(s.frames.length > 100);
  assert.ok(s.events.some(([t]) => t === 3));
});

test("replay: resumo marca as Umas do jogador, colocação e skills", () => {
  const r = L.replaySummary(J, sim(), 1000);
  assert.equal(r.h.length, 9);
  const own = r.h.filter((x) => x.o);
  assert.equal(own.length, 3);
  const win = r.h.find((x) => x.p === 1);
  assert.equal(win.o, 1);
  assert.equal(win.c, 100602);
  assert.deepEqual(win.q, [1, 1, 1, 1]);
  assert.ok(win.hp >= 0 && win.hp < 3000);
  // toda skill que ativou é uma skill que ela tinha
  for (const x of own) assert.ok(x.a.every((id) => x.k.includes(id)));
});

test("replay: dia do CM pelas 22:00 UTC", () => {
  const end = "2026-11-27";
  const at = (s) => Date.parse(s);
  assert.equal(L.replayDay(at("2026-11-21T22:30:00Z"), end), 0);
  assert.equal(L.replayDay(at("2026-11-22T21:59:00Z"), end), 0);
  assert.equal(L.replayDay(at("2026-11-22T22:01:00Z"), end), 1);
  assert.equal(L.replayDay(at("2026-11-25T23:00:00Z"), end), -1); // inscrição da final
  assert.equal(L.replayDay(at("2026-11-26T23:00:00Z"), end), 5);
  assert.equal(L.replayDay(at("2026-11-20T23:00:00Z"), end), -1);
});

test("replay: rounds e vitórias por Uma; sem repetir corridas", () => {
  const end = "2026-11-27";
  const base = Date.parse("2026-11-21T23:00:00Z");
  const race = (i, day, winner) => ({
    s: i,
    t: base + day * 864e5 + i * 1000,
    h: [
      { c: 100602, y: 1, m: 1, p: winner ? 1 : 2, o: 1, tid: 7 },
      {
        c: 101401,
        y: 2,
        m: 2,
        p: winner ? 2 : 1,
        dk: [201081],
        da: i % 2 ? [201081] : [],
      },
    ],
  });
  const list = [];
  for (let i = 0; i < 20; i++) list.push(race(i, 0, i < 13));
  for (let i = 20; i < 25; i++) list.push(race(i, 1, true));
  const m = L.mergeReplays(list, [list[0], list[3]]);
  assert.equal(m.length, 25);
  const rr = L.replayRounds(m, end);
  assert.deepEqual(rr.rat, ["13/20", "5/5", "", ""]);
  assert.deepEqual(rr.umas, [{ c: 100602, tids: [7], n: 25, w: 18 }]);
  const meta = L.replayMeta(m);
  assert.deepEqual(meta.styles, { "Pace Chaser": 25 });
  const rv = meta.cards[101401];
  assert.equal(rv.rooms, 25);
  assert.equal(rv.w, 7);
  assert.equal(rv.pl, 18 * 2 + 7);
  assert.equal(rv.dn, 25);
  assert.deepEqual(meta.debuffs[201081], {
    held: 25,
    fired: 12,
    by: { 101401: 25 },
  });
});

test("replay: debuffer pela única herdada da Gold Ship (Summer) e salas por debuffers", () => {
  const gs = L.replayMeta([
    {
      s: 1,
      t: 1,
      h: [
        { c: 1, y: 1, m: 1, p: 1, o: 1, hp: 300 },
        // a sua debuffer não entra no HP
        {
          c: 2,
          y: 4,
          m: 1,
          p: 7,
          o: 1,
          hp: 0,
          dk: [910071, 201151, 201081, 201082],
        },
        { c: 101701, y: 1, m: 2, p: 9, dk: [910071, 201151, 201081, 201082] },
        { c: 101801, y: 1, m: 3, p: 8, dk: [910071, 201151, 201081] },
      ],
    },
    {
      s: 2,
      t: 2,
      h: [
        { c: 1, y: 1, m: 1, p: 2, o: 1, hp: 100 },
        { c: 101801, y: 1, m: 3, p: 1, dk: [201081] },
      ],
    },
  ]);
  // só a de 4 debuffs com a única herdada conta
  assert.equal(gs.cards[101701].gd, 1);
  assert.equal(gs.cards[101801].gd, 0);
  assert.deepEqual(gs.rooms[1], { n: 1, w: 1, hp: 300, hn: 1 });
  assert.deepEqual(gs.rooms[0], { n: 1, w: 0, hp: 100, hn: 1 });
});

test("final: colocação dos treinadores pela melhor Uma de cada time", () => {
  const r = {
    h: [
      { m: 2, tn: "Kaioo", p: 1, o: 1 },
      { m: 1, tn: "Shroom", p: 2 },
      { m: 2, tn: "Kaioo", p: 3, o: 1 },
      { m: 3, tn: "Unchained", p: 4 },
      { m: 1, tn: "Shroom", p: 5 },
      { m: 3, tn: "Unchained", p: 6 },
    ],
  };
  const t = L.replayTeams(r);
  assert.deepEqual(
    t.map((x) => [x.tn, x.best, x.own]),
    [
      ["Kaioo", 1, true],
      ["Shroom", 2, false],
      ["Unchained", 4, false],
    ],
  );
  assert.deepEqual(
    t[0].h.map((x) => x.p),
    [1, 3],
  );
});

test("replay: tickets do dia e a mesma versão somada", () => {
  const end = "2026-11-27";
  const base = Date.parse("2026-11-21T23:00:00Z");
  const wins = [4, 3, 5, 2];
  const list = [];
  for (let i = 0; i < 20; i++) {
    const t = Math.floor(i / 5);
    const won = i % 5 < wins[t];
    list.push({
      s: i,
      t: base + i * 1000,
      h: [
        { c: 100646, y: 3, m: 1, p: won ? 1 : 2, o: 1, tid: 1 + (t % 3) },
        { c: 101401, tn: `rival ${t}`, y: 2, m: 2, p: won ? 2 : 1 },
      ],
    });
  }
  // a ordem dos arquivos não importa: o ticket vem do horário da corrida
  const rr = L.replayRounds([...list].reverse(), end);
  assert.equal(rr.tickets[0], "4-3-5-2");
  // a mesma rival em tickets diferentes não atrapalha
  for (const r of list) r.h[1].tn = "rival";
  assert.equal(L.replayRounds(list, end).tickets[0], "4-3-5-2");
  // faltando um replay, não dá para separar
  assert.equal(L.replayRounds(list.slice(1), end).tickets[0], "");
  assert.deepEqual(L.replayRounds(list, end).umas, [
    { c: 100646, tids: [1, 2, 3], n: 20, w: 14 },
  ]);
  const [u, ...rest] = L.replayStats(list);
  assert.equal(rest.length, 0);
  assert.deepEqual([u.n, u.w, u.y], [20, 14, 3]);
});

test("replay: preencher o round sem trocar o estilo", () => {
  const m = L.mergeRound;
  assert.equal(m("", "14/20", "4-3-5-2"), "4-3-5-2");
  assert.equal(m("", "14/20", ""), "14/20");
  assert.equal(m("5-2-4-3", "14/20", "4-3-5-2"), "5-2-4-3");
  assert.equal(m("14", "14/20", "4-3-5-2"), "14");
  assert.equal(m("14/20", "14/20", "4-3-5-2"), "4-3-5-2");
  assert.equal(m("13", "14/20", "4-3-5-2"), "14");
  assert.equal(m("4-3", "3/5", ""), "4-3");
});
