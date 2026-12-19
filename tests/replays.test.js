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
  assert.deepEqual(rr.umas, [{ tid: 7, c: 100602, n: 25, w: 18 }]);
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
