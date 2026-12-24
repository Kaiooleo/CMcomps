/* ---------- replays das corridas do CM (JSON exportado do jogo) ---------- */
const REPLAYS_KEY = "cmcomps:replays";
/** { idDoCM: [corridas resumidas (L.replaySummary)] } — fica no navegador e entra no backup. */
let replayStore = {};
try {
  replayStore = JSON.parse(localStorage.getItem(REPLAYS_KEY) || "{}") || {};
} catch {
  replayStore = {};
}
function saveReplays() {
  try {
    localStorage.setItem(REPLAYS_KEY, JSON.stringify(replayStore));
  } catch {
    status(
      "This browser ran out of space for the replays. Clear the replays of an old PvP.",
      true,
    );
  }
}
const replaysOf = (id) => replayStore[id] || [];
/** Personagem (4 dígitos) de cada Uma do site. */
const CHAR_ID = new Map(
  CAT.chars
    .map((c) => {
      const m = /_(\d{4})_\d{6}/.exec(c.s || c.i || "");
      return m ? [c.n, +m[1]] : null;
    })
    .filter(Boolean),
);
/** Carta que o site ainda não tem: o nome da Uma (versão original). */
const BASE_BY_CHAR = new Map();
for (const [n, ch] of CHAR_ID)
  if (!BASE_BY_CHAR.has(ch) || n.length < BASE_BY_CHAR.get(ch).length)
    BASE_BY_CHAR.set(ch, n);
const cardName = (c) =>
  CARD_NAME[c] || BASE_BY_CHAR.get(Math.floor(c / 100)) || `Card ${c}`;

async function gunzip(bytes) {
  const ds = new DecompressionStream("gzip");
  const out = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(out).arrayBuffer());
}
/**
 * Lê um arquivo de replay. A hora vem da data do arquivo (quando foi salvo); se ela não cair
 * em nenhum CM (arquivo copiado), vale a data do nome, marcada como aproximada (f).
 */
async function readReplay(file, debuffs) {
  const j = JSON.parse(await file.text());
  if (!j || !Array.isArray(j.raceHorse) || !j.simDataBase64) return null;
  const bin = Uint8Array.from(atob(j.simDataBase64), (ch) => ch.charCodeAt(0));
  let sim = null;
  try {
    sim = L.readSimData(await gunzip(bin));
  } catch {
    sim = null;
  }
  const r = L.replaySummary(j, sim, file.lastModified || 0, debuffs);
  const m = /(\d{4})(\d{2})(\d{2})\.json$/i.exec(file.name);
  if (m) r.nd = `${m[1]}-${m[2]}-${m[3]}`;
  return r;
}
/** CM em que a corrida foi jogada: { id, day } ou null. */
function replayCm(r) {
  const cms = CAT.cms.filter((c) => SCHED_FULL[c.id]);
  for (const c of cms) {
    const day = L.replayDay(r.t, SCHED_FULL[c.id].end);
    if (day >= 0) return { id: c.id, day };
  }
  if (!r.nd) return null;
  // pela data do nome do arquivo: meio-dia no fuso de quem importa
  const t = new Date(`${r.nd}T12:00:00`).getTime();
  for (const c of cms) {
    const day = L.replayDay(t, SCHED_FULL[c.id].end);
    if (day >= 0) {
      r.t = t;
      r.f = 1;
      return { id: c.id, day };
    }
  }
  return null;
}

/** Uma do time do PvP que correu com a veterana `tid` do jogo (pela veterana ligada ou pelo nome). */
function teamIndexFor(d, u) {
  const byVet = d.team.findIndex((t) => {
    if (!t || !t.vet) return false;
    const v = VETS.find((x) => x.id === t.vet);
    return v && v.ext && v.ext.startsWith(`${u.tid}@`);
  });
  if (byVet >= 0) return byVet;
  const name = cardName(u.c);
  const exact = d.team.findIndex((t) => t && t.n === name);
  if (exact >= 0) return exact;
  // outra versão da mesma Uma (o jogo e o site podem chamar a carta de jeitos diferentes)
  const ch = Math.floor(u.c / 100);
  const same = d.team
    .map((t, i) => [t, i])
    .filter(([t]) => t && t.n && CHAR_ID.get(t.n) === ch);
  return same.length === 1 ? same[0][1] : -1;
}
/**
 * Preenche os rounds e as vitórias de cada Uma com o que os replays mostram. Dia com as 20
 * corridas substitui o que estava; dia incompleto só entra se o campo estava vazio.
 * Devolve quantos campos mudaram.
 */
function applyReplays(id) {
  const e = SCHED_FULL[id];
  if (!e) return 0;
  const d = record(id);
  const list = replaysOf(id).filter((r) => !r.f);
  const rr = L.replayRounds(list, e.end);
  let changed = 0;
  // final: sua colocação entre os treinadores (a da sua melhor Uma). Grupo B fica como está
  if (rr.final && d.pl !== "B 1st") {
    const rank = L.replayTeams(rr.final).findIndex((t) => t.own) + 1;
    const pl = ["1st", "2nd", "3rd"][rank - 1];
    if (pl && d.pl !== pl) {
      d.pl = pl;
      changed++;
    }
    // quem ganhou a final, se foi uma das suas
    const win = rr.final.h.find((x) => x.o && x.p === 1);
    if (pl === "1st" && win && !d.fw) {
      const k = teamIndexFor(d, win);
      if (k >= 0) {
        d.fw = d.team[k].n;
        changed++;
      }
    }
  }
  rr.rat.forEach((v, k) => {
    if (!v) return;
    const full = L.parseRound(v).races === L.RACES_PER_DAY;
    if ((full || !d.rat[k]) && d.rat[k] !== v) {
      d.rat[k] = v;
      changed++;
    }
  });
  // as vitórias de cada Uma só vêm dos replays quando eles cobrem todas as corridas
  // anotadas nos rounds (senão faltariam as dos dias sem replay)
  const covered = d.rat.every((v, k) => {
    const have = (L.parseRound(v) || {}).races || 0;
    const got = (L.parseRound(rr.rat[k]) || {}).races || 0;
    return got === have;
  });
  if (!covered) {
    if (changed) save();
    return changed;
  }
  const total = L.roundTotals(d.rat).races;
  for (const u of rr.umas) {
    const k = teamIndexFor(d, u);
    if (k < 0) continue;
    const t = d.team[k];
    const r = u.n === total ? null : u.n;
    if (t.w !== u.w || t.r !== r) {
      t.w = u.w;
      t.r = r;
      changed++;
    }
  }
  if (changed) save();
  return changed;
}

async function importReplays(files, here) {
  // lista de debuffs do motor, para marcar as rivais que levam debuff
  const debuffs = new Set(await debuffPool());
  const got = new Map();
  let bad = 0;
  let other = 0;
  for (const f of files) {
    let r = null;
    try {
      r = await readReplay(f, debuffs);
    } catch {
      r = null;
    }
    if (!r) {
      bad++;
      continue;
    }
    // só as corridas do CM (Room match, Practice room etc. ficam de fora)
    const at = r.ty === "Champions" ? replayCm(r) : null;
    if (!at) {
      other++;
      continue;
    }
    if (!got.has(at.id)) got.set(at.id, []);
    got.get(at.id).push(r);
  }
  let added = 0;
  const filled = [];
  for (const [id, list] of got) {
    const before = replaysOf(id).length;
    replayStore[id] = L.mergeReplays(replaysOf(id), list);
    added += replayStore[id].length - before;
    if (applyReplays(id)) filled.push(id);
  }
  saveReplays();
  const where = [...got.keys()].filter((id) => id !== here);
  status(
    [
      `${added} new race${added === 1 ? "" : "s"}`,
      where.length ? `also in ${where.join(", ")}` : "",
      filled.length ? `rounds and wins filled` : "",
      other ? `${other} skipped (not from a CM)` : "",
      bad ? `${bad} not a replay` : "",
    ]
      .filter(Boolean)
      .join(" · "),
    !added && !got.size,
  );
}

/** Colocações reais do estilo nas salas desse CM (para o Finder); null se não há replays. */
function posObsFor(id, style) {
  const list = replaysOf(id);
  if (!list.length) return null;
  const p = L.replayMeta(list).pos[style];
  return p && p.length ? p : null;
}

let rivalSort = "rooms"; // "rooms" | "wins"
const pctR = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : "–");
const median = (xs) => {
  const s = xs.filter((x) => x > 0).sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : 0;
};
const CHECK_LABELS = ["Early", "Mid", "Late", "Final straight"];
/** Colocação típica (mediana) e faixa de metade das corridas, em cada ponto. */
function posLine(qs) {
  return CHECK_LABELS.map((lab, c) => {
    const col = qs
      .map((q) => q[c])
      .filter((x) => x > 0)
      .sort((a, b) => a - b);
    if (!col.length) return "";
    const lo = col[Math.floor(col.length * 0.25)];
    const hi = col[Math.floor((col.length - 1) * 0.75)];
    return `<span><small>${lab}</small><b class="num">${median(col)}</b><small class="num">${lo === hi ? "" : `${lo}–${hi}`}</small></span>`;
  }).join("");
}

function replayUmaHtml(u, d) {
  const name = cardName(u.c);
  const st = L.REPLAY_STYLES[u.y] || "";
  const k = teamIndexFor(d, u);
  const skills = Object.entries(u.sk)
    .map(([id, [a, n]]) => ({ id: +id, a, n }))
    .sort((x, y) => x.a / x.n - y.a / y.n || byGameOrder(x.id, y.id));
  const sk = skills
    .map((s) => {
      const p = s.n ? s.a / s.n : 0;
      return `<li><span class="rsn">${skillIcon(s.id)}${esc(SKILLS[s.id] ? SKILLS[s.id][0] : String(s.id))}</span><span class="t"><i style="width:${Math.round(p * 100)}%"></i></span><b class="num">${pctR(s.a, s.n)}</b></li>`;
    })
    .join("");
  const front = u.y === 1 || u.y === 5;
  return `<div class="rpuma">
  <div class="rphead"><span class="av">${charImg(name)}</span><span><b>${esc(name)}</b>${st ? ` <small class="${stClass(st)}">${esc(st)}</small>` : ""}${k < 0 ? ' <small class="muted">not in this team</small>' : ""}</span></div>
  <div class="rpnums">
    <span><small>Races</small><b class="num">${u.n}</b></span>
    <span><small>Wins</small><b class="num">${u.w} · ${pctR(u.w, u.n)}</b></span>
    <span><small>Avg place</small><b class="num">${u.pl.toFixed(1)}</b></span>
    <span><small>Rushed</small><b class="num">${pctR(u.r, u.n)}</b></span>
    ${front ? `<span><small>Spot struggle</small><b class="num">${pctR(u.ss, u.n)}</b></span>` : ""}
    <span><small>Dueling</small><b class="num">${pctR(u.du, u.n)}</b></span>
  </div>
  <small class="muted">Position · median and middle half of the races</small>
  <div class="rppos">${posLine(u.q)}</div>
  <details class="rpsk"><summary>Skill activation · ${skills.length} skills</summary><ul>${sk}</ul></details>
</div>`;
}

let replaySub = "mine"; // sub-aba dos replays: "mine" | "rivals"
let rivalAll = false; // mostrar todas as rivais (não só as 15 primeiras)
const RIVAL_SORTS = [
  ["rooms", "Most faced"],
  ["wins", "Beat you most"],
];
let rivalAces = false; // esconde os debuffers da lista
/** Rivais da mesma Uma (cartas que o site não tem caem no nome dela) juntas. */
function rivalList(meta) {
  const faced = new Map();
  for (const [c, x] of Object.entries(meta.cards)) {
    const nm = cardName(+c);
    const f = faced.get(nm) || {
      nm,
      rooms: 0,
      n: 0,
      w: 0,
      pl: 0,
      st: {},
      q: [],
      dn: 0,
      gd: 0,
      dk: {},
      da: {},
    };
    f.rooms += x.rooms;
    f.n += x.n;
    f.w += x.w;
    f.pl += x.pl;
    f.dn += x.dn || 0;
    f.gd += x.gd || 0;
    f.q.push(...x.q);
    for (const k of ["st", "dk", "da"])
      for (const [id, v] of Object.entries(x[k] || {}))
        f[k][id] = (f[k][id] || 0) + v;
    faced.set(nm, f);
  }
  return [...faced.values()].map((f) => {
    const dsum = Object.values(f.dk).reduce((a, b) => a + b, 0);
    return {
      ...f,
      style: Object.entries(f.st).sort((a, b) => b[1] - a[1])[0][0],
      avg: f.pl / f.n,
      late: median(f.q.map((q) => q[2])),
      // debuffer: 5 debuffs ou mais por corrida (a única herdada da Gold Ship (Summer) conta
      // como um), ou a única herdada com 3 debuffs ou mais na maioria das corridas
      debuffer: dsum / f.n >= 5 || f.gd / f.n >= 0.5,
      dsum,
    };
  });
}
/** Faixa fina com os estilos da rival, nas cores de cada estilo. */
const styleStrip = (f) =>
  `<span class="rvstrip" title="${esc(
    Object.entries(f.st)
      .sort((a, b) => b[1] - a[1])
      .map(([st, k]) => `${st} ${pctR(k, f.n)}`)
      .join(" · "),
  )}">${Object.entries(f.st)
    .sort((a, b) => b[1] - a[1])
    .map(([st, k]) => `<i class="${stClass(st)}" style="flex:${k}"></i>`)
    .join("")}</span>`;
const mainStyle = (f) =>
  `<span class="${stClass(f.style)}">${esc(f.style)}</span>${Object.keys(f.st).length > 1 ? ` <small class="muted">+${Object.keys(f.st).length - 1}</small>` : ""}`;
const dbTag = (f) => (f.debuffer ? '<i class="rptag">Debuffer</i>' : "");
function rivalCard(f, meta) {
  return `<div class="rvcard">
  <div class="rvtop"><span class="av">${charImg(f.nm)}</span><span class="rvname"><b>${esc(f.nm)}</b><small>${mainStyle(f)} ${dbTag(f)}</small></span></div>
  ${styleStrip(f)}
  <div class="rvnums">
    <span><small>Seen</small><b class="num">${pctR(f.rooms, meta.races)}</b></span>
    <span class="${f.w ? "rvbad" : ""}"><small>Beat you</small><b class="num">${f.w}×</b></span>
    <span><small>Avg place</small><b class="num">${f.avg.toFixed(1)}</b></span>
    <span><small>Late pos</small><b class="num">${f.late || "–"}</b></span>
  </div>
</div>`;
}
function rivalsHtml(meta, old) {
  const all = rivalList(meta);
  const key = {
    rooms: (a, b) => b.rooms - a.rooms || b.w - a.w,
    wins: (a, b) => b.w - a.w || b.rooms - a.rooms,
  }[rivalSort];
  const list = all
    .filter(
      (f) => (rivalSort === "wins" ? f.w : true) && !(rivalAces && f.debuffer),
    )
    .sort(key);
  const LIMIT = 12;
  const shown = rivalAll ? list : list.slice(0, LIMIT);
  const seg =
    RIVAL_SORTS.map(
      ([k, lab]) =>
        `<button type="button" class="tog" data-rsort="${k}" aria-pressed="${rivalSort === k}">${lab}</button>`,
    ).join("") +
    `<button type="button" class="tog rvaces" id="rp-aces" aria-pressed="${rivalAces}">Show only aces</button>`;
  const more =
    list.length > LIMIT
      ? `<button type="button" class="btn sm" id="rp-all">${rivalAll ? "Show less" : `Show all ${list.length}`}</button>`
      : "";
  const note = old
    ? `<p class="mnote">Import this PvP's replays again to update the debuffer data.</p>`
    : "";
  const headSeg = (lab) =>
    `<div class="rpsubh"><div class="sublabel">${lab}</div><nav class="seg" aria-label="Sort rivals">${seg}</nav></div>`;
  // destaque: as que mais te venceram
  const threats = all
    .filter((f) => f.w)
    .sort((a, b) => b.w - a.w || b.rooms - a.rooms)
    .slice(0, 4);
  const losses = all.reduce((a, f) => a + f.w, 0);
  const podium = threats
    .map(
      (f) =>
        `<div class="rvthreat"><span class="av">${charImg(f.nm)}</span><div><b>${esc(f.nm)}</b><small>${mainStyle(f)}</small></div><span class="rvbig num">${f.w}<small>of your ${losses} losses</small></span></div>`,
    )
    .join("");
  return `${threats.length ? `<div class="sublabel">Losses</div><div class="rvthreats">${podium}</div>` : ""}
  ${headSeg(`Rival Umas · ${all.length}`)}
  <div class="rvgrid">${shown.map((f) => rivalCard(f, meta)).join("") || '<p class="muted">None.</p>'}</div>${note}${more}`;
}
/** Debuffers rivais por sala: quantas salas com 0, 1, 2, 3+, seu WR e o HP que sobrou nas suas Umas. */
function debufferRoomsHtml(meta) {
  const rooms = meta.rooms || [];
  const total = rooms.reduce((a, r) => a + r.n, 0);
  if (!total) return "";
  const withDb = rooms.slice(1).reduce((a, r) => a + r.n, 0);
  const avg = rooms.reduce((a, r, k) => a + r.n * k, 0) / total;
  const bars = rooms
    .map(
      (r, k) =>
        `<div class="bar rvdbbar"><span>${k === 3 ? "3+" : k} debuffer${k === 1 ? "" : "s"}</span><span class="t"><i style="width:${Math.round((r.n / total) * 100)}%"></i></span><b class="num">${pctR(r.n, total)}</b><small>${r.n ? `won ${pctR(r.w, r.n)}${r.hn ? ` · HP ${Math.round(r.hp / r.hn)}` : ""}` : ""}</small></div>`,
    )
    .join("");
  return `<div class="rvdbrooms"><div class="sublabel">Debuffers per room · ${avg.toFixed(1)} on average, in ${pctR(withDb, total)} of rooms · your wins and HP left</div><div class="bars wrbars">${bars}</div></div>`;
}
const ORD = ["1st", "2nd", "3rd"];
let finalOpen = false; // resumo da final aberto (abre pela setinha ao lado dos rounds)
/** Resumo da final: os três times em ordem, com a colocação de cada Uma e as suas estatísticas. */
function finalHtml(r, d) {
  const teams = L.replayTeams(r);
  const col = (t, i) => {
    const umas = t.h
      .map((x) => {
        const nm = cardName(x.c);
        const st = L.REPLAY_STYLES[x.y] || "";
        const stats = x.o
          ? `<small class="rffacts">${[
              x.r ? "Rushed" : "",
              x.ss ? "Spot struggle" : "",
              x.du ? "Dueling" : "",
              x.k ? `${(x.a || []).length}/${x.k.length} skills` : "",
            ]
              .filter(Boolean)
              .join(" · ")}</small>`
          : "";
        return `<div class="rfuma ${x.p === 1 ? "win" : ""}"><b class="rfp num">${x.p}</b><span class="av">${charImg(nm)}</span><span class="rvname"><b>${esc(nm)}</b><small class="${stClass(st)}">${esc(st)}</small>${stats}</span></div>`;
      })
      .join("");
    return `<div class="rfteam ${t.own ? "own" : ""} rf${i + 1}"><div class="rfhead"><b>${ORD[i] || ""}</b><span>${t.tn ? `${esc(t.tn)}${t.own ? " · you" : ""}` : t.own ? "You" : "Rival"}</span></div>${umas}</div>`;
  };
  return `<div class="rpfinal" id="rp-final" ${finalOpen ? "" : "hidden"}><div class="rfteams">${teams.map(col).join("")}</div></div>`;
}

function replaysHtml(id) {
  const list = replaysOf(id);
  const d = record(id);
  const head = `<div class="phead"><div class="label">Replays${list.length ? ` · ${list.length} races` : ""}</div>
  <span class="rpbtns"><label class="btn sm primary"><input type="file" id="rp-file" accept=".json,application/json" multiple hidden>Import replays</label>${list.length ? '<button type="button" class="btn sm" id="rp-clear">Clear</button>' : ""}</span></div>`;
  if (!list.length)
    return `<section class="panel rpanel">${head}<p class="muted">Pick the race JSON files of this Champions Meeting (you can select a whole folder's files at once). Rounds and each Uma's wins are filled from them.</p></section>`;
  const e = SCHED_FULL[id];
  const rr = e
    ? L.replayRounds(
        list.filter((r) => !r.f),
        e.end,
      )
    : null;
  const rounds = rr
    ? `<div class="rprounds">${rr.rat
        .map(
          (v, k) =>
            `<span><small>${ROUND_LABELS[k]}</small><b class="num">${v || "–"}</b></span>`,
        )
        .join("")}${
        rr.final
          ? (() => {
              const rank = L.replayTeams(rr.final).findIndex((t) => t.own);
              return `<button type="button" class="rpfinbtn" id="rp-fin" aria-expanded="${finalOpen}"><small>Final${d.pl === "B 1st" ? " · B" : ""}</small><b class="num">${ORD[rank] || "–"} <i class="chev" aria-hidden="true"></i></b></button>`;
            })()
          : ""
      }</div>`
    : "";
  // rounds com mais corridas do que os replays: as vitórias de cada Uma ficam como estão
  const inRounds = L.roundTotals(d.rat).races;
  const inReplays = rr ? L.roundTotals(rr.rat).races : 0;
  const gap =
    rr && inRounds !== inReplays
      ? `<p class="mnote">Your rounds have ${inRounds} races and the replays ${inReplays}, so each Uma's wins were not updated. Import the missing days' replays.</p>`
      : "";
  const umas = L.replayStats(list)
    .sort((a, b) => b.n - a.n)
    .map((u) => replayUmaHtml(u, d))
    .join("");
  const meta = L.replayMeta(list);
  const rivals = Object.values(meta.styles).reduce((a, b) => a + b, 0);
  const styles = L.REPLAY_STYLES.filter((s) => meta.styles[s])
    .map((s) => {
      const p = meta.styles[s] / rivals;
      return `<div class="bar ${stClass(s)}"><span>${esc(s)}</span><span class="t"><i style="width:${Math.round(p * 100)}%"></i></span><b class="num">${Math.round(p * 100)}%</b><small>${(meta.styles[s] / meta.races).toFixed(1)} per room</small></div>`;
    })
    .join("");
  const rivalTable = rivalsHtml(
    meta,
    list.some((r) => (r.v || 1) < 5),
  );
  const pos = L.REPLAY_STYLES.filter(
    (s) => meta.pos[s] && meta.pos[s].length >= 5,
  )
    .map(
      (s) =>
        `<div class="rpposrow"><b class="${stClass(s)}">${esc(s)}</b><small class="num">${meta.pos[s].length}</small><div class="rppos">${posLine(meta.pos[s])}</div></div>`,
    )
    .join("");
  const mine = replaySub === "mine";
  return `<section class="panel rpanel">${head}
  ${rounds}${gap}
  ${rr && rr.final ? finalHtml(rr.final, d) : ""}
  <nav class="seg rpsub" aria-label="Replay sections"><button type="button" class="tog" data-rsub="mine" aria-pressed="${mine}">My Umas</button><button type="button" class="tog" data-rsub="rivals" aria-pressed="${!mine}">Rivals</button></nav>
</section>
<section class="panel rpanel" data-rpane="mine" ${mine ? "" : "hidden"}>
  <div class="rpumas">${umas}</div>
</section>
<section class="panel rpanel" data-rpane="rivals" ${mine ? "hidden" : ""}>
  <div class="phead"><div class="label">Rivals</div><small class="msrc">in ${meta.races} rooms</small></div>
  <div class="mgrid">
    <div><div class="sublabel">Rival styles</div><div class="bars wrbars">${styles}</div></div>
    <div><div class="sublabel">Position by style · every Uma in the room</div>${pos}</div>
  </div>
  ${debufferRoomsHtml(meta)}
  ${rivalTable}
  <p class="mnote">The Finder uses these positions for this PvP's position skills when a style has 20 or more races.</p>
</section>`;
}

function bindReplays(id) {
  const fin = $("#rp-fin");
  if (fin)
    fin.addEventListener("click", () => {
      finalOpen = !finalOpen;
      fin.setAttribute("aria-expanded", finalOpen);
      $("#rp-final").hidden = !finalOpen;
    });
  document.querySelectorAll("[data-rsub]").forEach((b) =>
    b.addEventListener("click", () => {
      replaySub = b.dataset.rsub;
      document
        .querySelectorAll("[data-rsub]")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      document
        .querySelectorAll("[data-rpane]")
        .forEach((x) => (x.hidden = x.dataset.rpane !== replaySub));
    }),
  );
  const aces = $("#rp-aces");
  if (aces)
    aces.addEventListener("click", () => {
      rivalAces = !rivalAces;
      viewCM(id);
    });
  const all = $("#rp-all");
  if (all)
    all.addEventListener("click", () => {
      rivalAll = !rivalAll;
      viewCM(id);
    });
  document.querySelectorAll("[data-rsort]").forEach((b) =>
    b.addEventListener("click", () => {
      rivalSort = b.dataset.rsort;
      viewCM(id);
    }),
  );
  // nomes das skills chegam depois da página abrir
  if (replaysOf(id).length && !window.CM_SKILLS)
    loadSkillNames().then(() => {
      if (pvpTab.id === id && location.hash === `#cm-${id}`) viewCM(id);
    });
  const inp = $("#rp-file");
  if (inp)
    inp.addEventListener("change", async () => {
      const files = [...inp.files];
      if (!files.length) return;
      status(`Reading ${files.length} files…`);
      await loadSkillNames();
      await importReplays(files, id);
      viewCM(id);
    });
  const clr = $("#rp-clear");
  if (clr)
    clr.addEventListener("click", () => {
      if (
        !confirm(
          "Clear the replays of this PvP? Rounds and wins stay as they are.",
        )
      )
        return;
      delete replayStore[id];
      saveReplays();
      viewCM(id);
    });
}
