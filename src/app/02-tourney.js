/* ---------- Campeonatos (o Road To Digital vem do tourney.js; os outros, de quem cria) ---------- */
const TOURS_KEY = "cmcomps:tourneys";
const TOUR_BUILTIN = window.CM_TOURNEY
  ? L.normalizeTourney({ ...window.CM_TOURNEY, builtin: true })
  : null;
function loadTours() {
  try {
    const a = JSON.parse(localStorage.getItem(TOURS_KEY) || "[]");
    return Array.isArray(a) ? a.map(L.normalizeTourney) : [];
  } catch {
    return [];
  }
}
let tourStore = loadTours();
/** Todos os campeonatos: os deste navegador e o que vem com o site (se não foi editado). */
function allTours() {
  // o do site vale sobre uma cópia deste navegador mais antiga que ele
  const list = tourStore.filter(
    (t) =>
      !(TOUR_BUILTIN && t.id === TOUR_BUILTIN.id && t.rev < TOUR_BUILTIN.rev),
  );
  if (TOUR_BUILTIN && !list.some((t) => t.id === TOUR_BUILTIN.id))
    list.push(TOUR_BUILTIN);
  return list;
}
const tourById = (id) => allTours().find((t) => t.id === id) || null;
let TOUR = null; // campeonato aberto
const RACE_BY_ID = new Map();
const RACE_TOUR = new Map(); // corrida → campeonato
function buildRaceIndex() {
  RACE_BY_ID.clear();
  RACE_TOUR.clear();
  for (const t of allTours())
    for (const r of t.races) {
      RACE_BY_ID.set(r.id, { ...r, tour: true });
      RACE_TOUR.set(r.id, t.id);
    }
}
buildRaceIndex();
function saveTours() {
  try {
    localStorage.setItem(TOURS_KEY, JSON.stringify(tourStore));
  } catch {
    status("Could not save in this browser.", true);
  }
  buildRaceIndex();
}
/** Grava (cria ou troca) um campeonato. */
function putTour(t) {
  const n = L.normalizeTourney(t);
  const i = tourStore.findIndex((x) => x.id === n.id);
  if (i >= 0) tourStore[i] = n;
  else tourStore.push(n);
  saveTours();
  return n;
}
const useTour = (id) => (TOUR = tourById(id));
/** Nome que conta para ban e repetição neste campeonato. */
const tourKey = (n) =>
  TOUR && TOUR.versions === false ? String(n) : L.baseName(n);
let runnerBlocked = null; // personagens bloqueadas na corrida aberta
{
  const nav = $("#nav-cms");
  if (nav && !$("#nav-tour"))
    nav.insertAdjacentHTML(
      "afterend",
      `<a href="#tours" id="nav-tour" class="tournav">Tournaments</a>`,
    );
}
const ordinal = (n) =>
  n +
  (n % 10 === 1 && n !== 11
    ? "st"
    : n % 10 === 2 && n !== 12
      ? "nd"
      : n % 10 === 3 && n !== 13
        ? "rd"
        : "th");
const raceLine = (r) =>
  [r.tr, `${r.m}m`, r.su, distOf(r), r.dir].filter(Boolean).join(" · ");
const raceCond = (r) =>
  [r.se, r.we, r.gr, TOUR ? TOUR.mood : ""].filter(Boolean).join(" · ");

/** O que a colocação significa em cada fase. */
function raceOutcome(r, pos) {
  if (!pos) return "";
  const ph = L.tourneyPhase(TOUR, r);
  if (ph.kind === "points") return `${L.tourneyPoints(TOUR, r, pos)} pts`;
  if (r.adv) return pos <= r.adv ? "Advanced" : "Out";
  return pos === 1 ? "Champion" : `${ordinal(pos)} place`;
}
/** Resultado do time (várias Umas por jogador): colocações e o que valem. */
function teamOutcome(r, d) {
  const picks = L.tourneyPicks(TOUR, d);
  const tps = picks.map((u) => u.tp).filter(Boolean);
  if (!tps.length) return raceRule(r);
  const ph = L.tourneyPhase(TOUR, r);
  const best = Math.min(...tps);
  if (ph.kind === "points") {
    const pts =
      ph.score === "sum"
        ? tps.reduce((a, p) => a + L.tourneyPoints(TOUR, r, p), 0)
        : L.tourneyPoints(TOUR, r, best);
    return `${tps.map(ordinal).join(" · ")} → ${pts} pts`;
  }
  return `Best: ${ordinal(best)} · ${raceOutcome(r, best)}`;
}
/** Card de uma das escolhidas (várias por jogador), com a colocação dela. */
function slotHtml(id, o, k, clashes) {
  const places = Array.from({ length: TOUR.size }, (_, n) => n + 1);
  return `<div class="tslot">${tourCardHtml(id, o, k, clashes)}${
    o.n
      ? `<label class="tpl">Place <select data-tp="${k}"><option value="">—</option>${places.map((n) => `<option value="${n}" ${o.tp === n ? "selected" : ""}>${ordinal(n)}</option>`).join("")}</select></label>`
      : ""
  }</div>`;
}

/** Regra da corrida antes do resultado. */
function raceRule(r) {
  const ph = L.tourneyPhase(TOUR, r);
  if (ph.kind === "points")
    return (
      "Points: " + ph.points.map((p, j) => `${ordinal(j + 1)} ${p}`).join(" · ")
    );
  if (r.adv) return `Top ${r.adv} advance.`;
  return "1st place is the champion.";
}
/** Regras do campeonato em uma linha. */
function tourRules(t) {
  return [
    `${t.size} Umas per room`,
    t.umas > 1 ? `${t.umas} Umas per player` : "",
    t.repeat === "all"
      ? "An Uma runs once in the tournament"
      : t.repeat === "phase"
        ? "An Uma runs once per phase"
        : "Umas can repeat",
    t.repeat !== "free" && t.versions ? "other versions count as the same" : "",
    `Mood ${t.mood}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/* ---------- página do campeonato: Overview (todos) e My run (você) ---------- */
const TOUR_TAB_KEY = "cmcomps:tourtab";
const TOUR_ME_KEY = "cmcomps:tourme";
const readJson = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "{}") || {};
  } catch {
    return {};
  }
};
const writeJson = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* sem localStorage */
  }
};
/** Jogadores do campeonato (grupos, salas e resultados), já com os apelidos. */
function tourPlayers(t) {
  const out = new Set(Object.values(t.groups).flat());
  for (const rs of Object.values(t.rooms)) rs.flat().forEach((n) => out.add(n));
  for (const r of t.races)
    for (const room of t.results[r.id] || [])
      for (const x of room.h) {
        const w = L.tourneyNick(t, r.id, x);
        if (w) out.add(w);
      }
  return [...out].sort((a, b) => a.localeCompare(b));
}
/** Quem você é neste campeonato: escolhido aqui ou pelo nome do perfil (nick do jogo). */
function tourMe(t) {
  const saved = readJson(TOUR_ME_KEY)[t.id];
  if (saved) return saved;
  const nm = (typeof getName === "function" && getName()) || "";
  if (!nm) return "";
  const players = tourPlayers(t);
  return (
    t.nicks[nm] ||
    players.find((p) => p.toLowerCase() === nm.toLowerCase()) ||
    ""
  );
}
/** Nome da Uma com a versão (pela carta do replay); sem carta conhecida, o nome do replay. */
const umaName = (c, n) =>
  (c && (CARD_NAME[c] || BASE_BY_CHAR.get(Math.floor(c / 100)))) || n || "";
const raceBanner = (r, cls = "rbn") =>
  r.bn
    ? `<img class="${cls}" src="img/races/${r.bn}.webp" alt="" width="64" height="32" loading="lazy">`
    : "";

function viewTour() {
  setNav("tour");
  const tabs = readJson(TOUR_TAB_KEY);
  const tab = tabs[TOUR.id] === "ov" ? "ov" : "me";
  const dates = TOUR.races
    .map((r) => r.date)
    .filter(Boolean)
    .sort();
  $("#app").innerHTML = `
<section class="cmhead tourhead">
  <div class="ttl"><div class="label">Tournament</div><h1>${esc(TOUR.name)}</h1></div>
  <div class="meta">${dates.length ? `<span class="chip">${esc(fmtDate(dates[0]))} – ${esc(fmtDate(dates.at(-1)))}</span>` : ""}${TOUR.time ? `<span class="chip">${esc(TOUR.time)}</span>` : ""}${TOUR.note ? `<span class="chip">${esc(TOUR.note)}</span>` : ""}<span class="chip">${esc(tourRules(TOUR))}</span></div>
  <div class="nav2"><a class="btn" href="#tedit-${esc(TOUR.id)}">Edit</a><button type="button" class="btn" id="t-share">Share</button></div>
</section>
<nav class="tourtabs" role="tablist" aria-label="Tournament">
  <button type="button" role="tab" data-ttab="ov" aria-selected="${tab === "ov"}">Overview</button>
  <button type="button" role="tab" data-ttab="me" aria-selected="${tab === "me"}">My run</button>
</nav>
${tab === "ov" ? overviewHtml() : myRunHtml()}`;
  $("#t-share").addEventListener("click", () => shareTour(TOUR));
  document.querySelectorAll("[data-ttab]").forEach((b) =>
    b.addEventListener("click", () => {
      const t2 = readJson(TOUR_TAB_KEY);
      t2[TOUR.id] = b.dataset.ttab;
      writeJson(TOUR_TAB_KEY, t2);
      viewTour();
    }),
  );
  document.querySelectorAll("[data-stall]").forEach((b) =>
    b.addEventListener("click", () => {
      const k = `tst-${TOUR.id}-${b.dataset.stall}`;
      FOLDS[k] = !FOLDS[k];
      writeJson(FOLD_KEY, FOLDS);
      viewTour();
    }),
  );
  document.querySelectorAll("[data-rimp]").forEach((inp) =>
    inp.addEventListener("change", async () => {
      const files = [...inp.files];
      inp.value = "";
      if (!files.length) return;
      await importRooms(inp.dataset.rimp, files);
      viewTour();
    }),
  );
  const who = $("#t-me");
  if (who)
    who.addEventListener("change", () => {
      const m = readJson(TOUR_ME_KEY);
      if (who.value) m[TOUR.id] = who.value;
      else delete m[TOUR.id];
      writeJson(TOUR_ME_KEY, m);
      viewTour();
    });
}

/* ----- Overview ----- */
function overviewHtml() {
  const bans = TOUR.bans
    .map((b) => {
      const c = CAT.chars.find((x) => x.n === b);
      return `<span class="tban"><span class="av">${c ? charImg(c.n, true) : ""}</span><s>${esc(b)}</s></span>`;
    })
    .join("");
  const fmt = TOUR.phases
    .map((ph) => {
      const rs = TOUR.races.filter((r) => r.ph === ph.id);
      if (ph.kind === "points")
        return `<div class="tfmt"><b>${esc(ph.name)}</b><small>${rs.length} races · points per place${ph.adv ? ` · top ${ph.adv} of each group go on` : ""}</small></div>`;
      return rs
        .map(
          (r) =>
            `<div class="tfmt"><b>${esc(r.label || r.nm)}</b><small>${(TOUR.rooms[r.id] || []).length > 1 ? `${TOUR.rooms[r.id].length} rooms · ` : ""}${r.adv ? `top ${r.adv} go on` : "1st is the champion"}</small></div>`,
        )
        .join("");
    })
    .join("");
  const ptsPh = TOUR.phases.find((p) => p.kind === "points");
  const today = new Date().toISOString().slice(0, 10);
  const next = TOUR.races.find((r) => r.date >= today);
  const rows = TOUR.races
    .map((r) => {
      const rooms = (TOUR.results[r.id] || []).length;
      return `<a class="trace ov ${next && next.id === r.id ? "next" : ""}" href="#race-${esc(r.id)}">
      <span class="tdate">${r.date ? `<b class="num">${esc(r.date.slice(8))}</b><small>${esc(fmtShort(r.date).split(" ")[0])}</small>` : "<small>—</small>"}</span>
      ${raceBanner(r)}
      <span class="tinfo"><small class="label">${esc(r.label)}</small><b>${esc(r.nm)}</b><small>${esc(raceLine(r))}</small></span>
      <span class="tres"><small class="${rooms ? "ok" : "muted"}">${rooms ? `Done · ${rooms} room${rooms > 1 ? "s" : ""}` : next && next.id === r.id ? "Next" : ""}</small></span>
    </a>`;
    })
    .join("");
  const racesOpen = foldOpen(`tr-${TOUR.id}`, true);
  return `
<section class="row2">
  <div class="panel"><div class="label">Format</div><div class="tfmts">${fmt}</div>
    ${ptsPh ? `<p class="note">Points: ${ptsPh.points.map((p, i) => `${ordinal(i + 1)} ${p}`).join(" · ")}${ptsPh.tb === "manual" ? ". Ties at the cut: roulette." : ""}</p>` : ""}</div>
  ${bans ? `<div class="panel"><div class="label">Ban list</div><div class="tbans">${bans}</div>${TOUR.versions ? '<p class="note">Other versions of these characters are banned too.</p>' : ""}</div>` : ""}
</section>
<section class="panel ${foldCls(racesOpen)}">
  ${foldHead(`tr-${TOUR.id}`, "Races", next ? `Next: ${esc(next.label || next.nm)}${next.date ? `, ${esc(fmtShort(next.date))}` : ""}` : `${TOUR.races.length} races`, racesOpen)}
  <div class="foldb"><div class="traces">${rows || '<p class="empty">No races yet.</p>'}</div></div>
</section>
${TOUR.phases.map((ph) => (ph.kind === "points" ? pointsHtml(ph) : raceRoomsHtml(ph))).join("")}`;
}

/** Classificação de uma fase de pontos: um quadro por grupo; o detalhe fica na tela do grupo. */
function pointsHtml(ph) {
  const st = L.tourneyStandings(TOUR, ph.id);
  if (!st.groups.length) return "";
  const me = tourMe(TOUR);
  const all = !!FOLDS[`tst-${TOUR.id}-${ph.id}`];
  const top = (ph.adv || 4) + 1;
  const tables = st.groups
    .map(
      (
        g,
      ) => `<div class="tgroup"><a class="tgh tglink" href="#${groupHash(ph.id, g.name)}"><b>Group ${esc(g.name)}</b><small class="muted">Rounds ›</small></a>
      <table class="tstand"><thead><tr><th>#</th><th>Player</th><th class="num">Pts</th></tr></thead><tbody>${g
        .filter((row, i) => all || i < top)
        .map(
          (row, i) =>
            `<tr class="${row.adv ? "adv" : ""} ${ph.adv && i === ph.adv - 1 ? "cut" : ""} ${row.who === me ? "mine" : ""}"><td class="num">${i + 1}</td><th>${esc(row.who)}${row.tie ? ` <span class="ttie ${row.tie}">${row.tie === "roulette" ? "roulette" : "tie"}</span>` : ""}</th><td class="num"><b>${row.pts}</b></td></tr>`,
        )
        .join("")}</tbody></table></div>`,
    )
    .join("");
  const key = `tp-${TOUR.id}-${ph.id}`;
  const open = foldOpen(key, true);
  const leaders = st.groups.map((g) => g[0].who).join(", ");
  return `<section class="panel tstands ${foldCls(open)}">
  <div class="tfh">${foldHead(key, `Standings · ${esc(ph.name)}`, `Leaders: ${esc(leaders)}`, open)}<button type="button" class="btn tall" data-stall="${esc(ph.id)}" aria-pressed="${!all}">${all ? "All" : `Top ${top}`}</button></div>
  <div class="foldb"><div class="tgroups">${tables}</div>
  <p class="note">▍ goes on · - - - cut line${ph.tb === "manual" ? " · roulette: tie decided by roulette" : ""}</p></div>
</section>`;
}

/* ----- Tela de um grupo ----- */
const groupHash = (phId, g) =>
  `tgrp-${encodeURIComponent(TOUR.id)}~${encodeURIComponent(phId)}~${encodeURIComponent(g)}`;
const TGRP_KEY = "cmcomps:tgrpround";

/** Posição de cada jogador depois de cada rodada (pontos somados até ali). */
function groupEvolution(g, races) {
  const fin = new Map(g.map((row, i) => [row.who, i]));
  const acc = new Map(g.map((row) => [row.who, 0]));
  return races.map((r) => {
    g.forEach((row) =>
      acc.set(row.who, acc.get(row.who) + (row.got[r.id] || 0)),
    );
    const order = [...g].sort(
      (a, b) =>
        acc.get(b.who) - acc.get(a.who) ||
        // empate em pontos: a ordem final do grupo (roleta, média)
        fin.get(a.who) - fin.get(b.who),
    );
    return new Map(
      order.map((row, i) => [row.who, { rank: i + 1, pts: acc.get(row.who) }]),
    );
  });
}

/**
 * Gráfico de posições: uma coluna por momento (rodada, trecho da corrida) e uma linha por
 * jogador, com o nome nas duas pontas. rows: [{ who, ranks, tips, cls }]; cut: última vaga.
 */
function bumpChart(cols, rows, cut, label) {
  const n = Math.max(...rows.flatMap((r) => r.ranks), rows.length);
  const W = 640,
    padL = 96,
    padR = 96,
    top = 26,
    rowH = 30,
    H = top + (n - 1) * rowH + 24;
  const x = (k) =>
    padL + (cols.length > 1 ? (k * (W - padL - padR)) / (cols.length - 1) : 0);
  const y = (rank) => top + (rank - 1) * rowH;
  const grid = cols
    .map(
      (c, k) =>
        `<line x1="${x(k)}" x2="${x(k)}" y1="${top - 8}" y2="${H - 16}" class="gx"/><text x="${x(k)}" y="${top - 12}" class="gl" text-anchor="middle">${esc(c)}</text>`,
    )
    .join("");
  const cutLine =
    cut && cut < n
      ? `<line x1="${padL - 90}" x2="${W - padR + 90}" y1="${y(cut) + rowH / 2}" y2="${y(cut) + rowH / 2}" class="gcut"/>`
      : "";
  const lines = rows
    .map((row) => {
      const pts = row.ranks.map((rk, k) => `${x(k)},${y(rk)}`).join(" ");
      const dots = row.ranks
        .map(
          (rk, k) =>
            `<circle cx="${x(k)}" cy="${y(rk)}" r="5"><title>${esc(row.tips[k])}</title></circle>`,
        )
        .join("");
      return `<g class="gline ${row.cls || ""}" data-who="${esc(row.who)}" tabindex="0">
        <polyline class="ghit" points="${pts}"/><polyline points="${pts}"/>${dots}
        <text x="${padL - 10}" y="${y(row.ranks[0]) + 4}" text-anchor="end">${esc(row.who)}</text>
        <text x="${W - padR + 10}" y="${y(row.ranks.at(-1)) + 4}">${esc(row.who)}</text></g>`;
    })
    .join("");
  return `<svg class="gchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${grid}${cutLine}${lines}</svg>`;
}
/** Clique numa linha do gráfico: destaca o jogador. */
function bindBump() {
  document.querySelectorAll(".gline").forEach((l) => {
    const pick = () => {
      const on = !l.classList.contains("sel");
      l.parentNode
        .querySelectorAll(".gline")
        .forEach((x) => x.classList.remove("sel"));
      l.classList.toggle("sel", on);
      l.parentNode.classList.toggle("hassel", on);
      if (on) l.parentNode.appendChild(l);
    };
    l.addEventListener("click", pick);
    l.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    });
  });
}

function groupChart(g, races, ph, me) {
  const evo = groupEvolution(g, races);
  const rows = g.map((row) => ({
    who: row.who,
    cls: `${row.adv ? "adv" : ""} ${row.who === me ? "on" : ""}`,
    ranks: evo.map((m) => m.get(row.who).rank),
    tips: evo.map((m, k) => {
      const v = m.get(row.who);
      const r = races[k];
      const place = row.res[r.id];
      return `${row.who} · ${shortLabel(r)}: ${place ? ordinal(place) : "—"}${row.wo[r.id] ? " (WO)" : ""} (+${row.got[r.id] || 0}) · ${v.pts} pts, ${ordinal(v.rank)} in the group`;
    }),
  }));
  return bumpChart(
    races.map(shortLabel),
    rows,
    ph.adv,
    "Place in the group after each round",
  );
}

function viewGroup(phId, gName) {
  setNav("tour");
  const ph = TOUR.phases.find((p) => p.id === phId);
  const st = ph && L.tourneyStandings(TOUR, ph.id);
  const g = st && st.groups.find((x) => x.name === gName);
  if (!g) {
    location.hash = `#tour-${TOUR.id}`;
    return;
  }
  const me = tourMe(TOUR);
  const races = st.races.filter((r) => g.some((row) => row.res[r.id]));
  const rk = readJson(TGRP_KEY);
  const sel = races.find((r) => r.id === rk[TOUR.id]) || races.at(-1);
  const tie = (row) =>
    row.tie
      ? ` <span class="ttie ${row.tie}">${row.tie === "roulette" ? "roulette" : "tie"}</span>`
      : "";
  const cell = (row, r) => {
    const p = row.res[r.id];
    if (!p) return '<td class="num muted">–</td>';
    return `<td class="num tcell ${p === 1 ? "win" : ""}"><b>${ordinal(p)}</b><small>+${row.got[r.id] || 0}</small></td>`;
  };
  const full = `<div class="tplanwrap"><table class="tstand tfull"><thead><tr><th>#</th><th>Player</th>${races.map((r) => `<th class="num" title="${esc(r.nm)}">${esc(shortLabel(r))}</th>`).join("")}<th class="num">Pts</th></tr></thead><tbody>${g
    .map(
      (row, i) =>
        `<tr class="${row.adv ? "adv" : ""} ${ph.adv && i === ph.adv - 1 ? "cut" : ""} ${row.who === me ? "mine" : ""}"><td class="num">${i + 1}</td><th>${esc(row.who)}${tie(row)}</th>${races.map((r) => cell(row, r)).join("")}<td class="num"><b>${row.pts}</b></td></tr>`,
    )
    .join("")}</tbody></table></div>`;
  const round = sel
    ? (() => {
        const rows = g
          .filter((row) => row.res[sel.id])
          .sort((a, b) => a.res[sel.id] - b.res[sel.id]);
        // sala do grupo nessa rodada (para abrir os detalhes já nela)
        const room = (TOUR.results[sel.id] || []).find((rm) =>
          rm.h.some((x) =>
            g.some((row) => row.who === L.tourneyNick(TOUR, sel.id, x)),
          ),
        );
        return `<div class="sfrace">${raceBanner(sel, "rbn sm")}<small class="muted">${esc(sel.nm)} · ${esc(raceLine(sel))}${sel.date ? ` · ${esc(fmtShort(sel.date))}` : ""}</small>${hasDetails(room) ? `<button type="button" class="btn tall rdet" data-rdet="${esc(sel.id)}" data-k="${esc(room.k)}">Race details ›</button>` : ""}</div>
        <table class="tstand troomt tround"><thead><tr><th class="num">Place</th><th>Player</th><th>Uma</th><th class="num">Pts</th></tr></thead><tbody>${rows
          .map(
            (row) =>
              `<tr class="${row.who === me ? "mine" : ""}"><td class="num ${row.res[sel.id] === 1 ? "win" : ""}">${ordinal(row.res[sel.id])}</td><th>${esc(row.who)}${row.wo[sel.id] ? ` <span class="tnpc" title="Didn't race: counted as last">WO</span>` : ""}</th><td><span class="tuma">${charImg(umaName(row.card[sel.id], row.uma[sel.id]))}<span>${esc(umaName(row.card[sel.id], row.uma[sel.id]) || "—")}</span></span></td><td class="num">+${row.got[sel.id] || 0}</td></tr>`,
          )
          .join("")}</tbody></table>`;
      })()
    : "";
  const umas = g
    .map(
      (row) =>
        `<div class="tumarow ${row.who === me ? "mine" : ""}"><b>${esc(row.who)}</b><div>${races
          .map((r) =>
            row.uma[r.id]
              ? `<span class="tumac" title="${esc(shortLabel(r))} · ${esc(umaName(row.card[r.id], row.uma[r.id]))}">${charImg(umaName(row.card[r.id], row.uma[r.id]))}<small>${esc(shortLabel(r))}</small></span>`
              : `<span class="tumac none" ${row.wo[r.id] ? 'title="Didn\'t race: counted as last"' : ""}><i>${row.wo[r.id] ? "WO" : "–"}</i><small>${esc(shortLabel(r))}</small></span>`,
          )
          .join("")}</div></div>`,
    )
    .join("");
  const panel = (k, title, sum, body, def = true) => {
    const key = `tg${k}-${TOUR.id}`;
    const open = foldOpen(key, def);
    return `<section class="panel ${foldCls(open)}">${foldHead(key, title, sum, open)}<div class="foldb">${body}</div></section>`;
  };
  const adv = g.filter((row) => row.adv).map((row) => row.who);
  $("#app").innerHTML = `
<section class="cmhead tourhead">
  <div class="ttl"><div class="label">${esc(TOUR.name)} · ${esc(ph.name)}</div><h1>Group ${esc(g.name)}</h1></div>
  <div class="meta"><span class="chip">${g.length} players</span><span class="chip">${races.length} rounds</span>${ph.adv ? `<span class="chip">Top ${ph.adv} go on</span>` : ""}</div>
</section>
<nav class="tourtabs tgtabs" aria-label="Groups">${st.groups.map((x) => `<a href="#${groupHash(ph.id, x.name)}" ${x === g ? 'aria-current="page"' : ""}>Group ${esc(x.name)}</a>`).join("")}</nav>
${panel("s", "Standings", adv.length ? `Going on: ${esc(adv.join(", "))}` : `${esc(g[0].who)} leads`, full + `<p class="note">Place and points in each round · ▍ goes on · - - - cut line</p>`)}
${races.length > 1 ? panel("e", "Evolution", "Place in the group after each round", `<div class="gwrap">${groupChart(g, races, ph, me)}</div><p class="note">Tap a player to highlight. Dashed line: the cut.</p>`) : ""}
${panel("r", "Rounds", sel ? `${esc(sel.label || sel.nm)}: ${esc(g.find((row) => row.res[sel.id] === Math.min(...g.map((x) => x.res[sel.id] || 99)))?.who || "")} won` : "", `<div class="tfmts tgrounds" role="tablist">${races.map((r) => `<button type="button" role="tab" class="tfmt" data-gr="${esc(r.id)}" aria-selected="${r === sel}">${raceBanner(r, "rbn sm")}<b>${esc(shortLabel(r))}</b></button>`).join("")}</div>${round}`)}
${panel("u", "Umas used", "Each player's Uma in each round", `<div class="tumas">${umas}</div>`)}`;
  bindRaceDetails();
  document.querySelectorAll("[data-gr]").forEach((b) =>
    b.addEventListener("click", () => {
      const m = readJson(TGRP_KEY);
      m[TOUR.id] = b.dataset.gr;
      writeJson(TGRP_KEY, m);
      viewGroup(phId, gName);
    }),
  );
  bindBump();
}

/**
 * Corridas de uma fase de colocação (semifinal, final): resultado de cada sala; antes da
 * corrida, as salas montadas ou as vagas vindas da corrida anterior; na última, o pódio.
 */
function raceRoomsHtml(ph) {
  const me = tourMe(TOUR);
  const rs = TOUR.races.filter((r) => r.ph === ph.id);
  return rs
    .map((r, ri) => {
      const res = L.tourneyStandings(TOUR, ph.id).races.find(
        (x) => x.race.id === r.id,
      );
      // salas na ordem das montadas antes da corrida (sala 1, sala 2…)
      const preset = TOUR.rooms[r.id] || [];
      const roomIdx = (room) => {
        let best = 99,
          hit = 0;
        preset.forEach((ns, i) => {
          const n = room.filter((x) => ns.includes(x.who)).length;
          if (n > hit) [best, hit] = [i, n];
        });
        return best;
      };
      if (res && preset.length)
        res.rooms.sort((a, b) => roomIdx(a) - roomIdx(b));
      const done = res && res.rooms.length;
      const last = !r.adv && ri === rs.length - 1;
      const roomTable = (
        rows,
        i,
        n,
      ) => `<div class="tgroup"><div class="tgh"><b>${n > 1 ? `Room ${i + 1}` : last ? "Finalists" : "Players"}</b>${done ? "" : '<span class="twait">Waiting for the race</span>'}</div>
        <div class="sfrace">${raceBanner(r, "rbn sm")}<small class="muted">${esc(r.nm)} · ${esc(raceLine(r))}</small></div>
        <table class="tstand troomt"><thead><tr><th class="num">Place</th><th>Player</th><th>${done ? "Uma" : ""}</th></tr></thead><tbody>${rows
          .map(
            (x, k) =>
              `<tr class="${r.adv && k === r.adv - 1 ? "cut" : ""} ${x.adv ? "adv" : ""} ${x.who === me ? "mine" : ""}"><td class="num">${x.rank ? ordinal(x.rank) : "–"}</td><td class="${x.slot ? "muted" : ""}">${esc(x.who)}${x.wo ? ' <span class="tnpc" title="Didn\'t race: counted as last">WO</span>' : ""}</td><td class="muted">${esc(umaName(x.c, x.n))}</td></tr>`,
          )
          .join("")}</tbody></table></div>`;
      let body;
      if (done)
        body = res.rooms
          .map((room, i) => roomTable(room, i, res.rooms.length))
          .join("");
      else if ((TOUR.rooms[r.id] || []).length)
        body = TOUR.rooms[r.id]
          .map((ns, i, a) =>
            roomTable(
              ns.map((who) => ({ who })),
              i,
              a.length,
            ),
          )
          .join("");
      else {
        // vagas: as primeiras colocações de cada sala da corrida anterior da fase
        const prev = rs[ri - 1];
        const nr = prev
          ? (TOUR.rooms[prev.id] || TOUR.results[prev.id] || []).length || 1
          : 0;
        const prevRes =
          prev &&
          L.tourneyStandings(TOUR, ph.id).races.find(
            (x) => x.race.id === prev.id,
          );
        const prevRooms =
          prevRes && prevRes.rooms.length ? prevRes.rooms : null;
        if (prevRooms && (TOUR.rooms[prev.id] || []).length) {
          const pre = TOUR.rooms[prev.id];
          const idx = (room) =>
            pre.findIndex((ns) => room.some((x) => ns.includes(x.who)));
          prevRooms.sort((a, b) => idx(a) - idx(b));
        }
        const slots =
          prev && prev.adv
            ? Array.from({ length: prev.adv }, (_, k) =>
                Array.from({ length: nr }, (_, g) => {
                  // com o replay da corrida anterior, a vaga já tem nome
                  const got = prevRooms && prevRooms[g] && prevRooms[g][k];
                  return got
                    ? { who: got.who }
                    : {
                        who: `${ordinal(k + 1)}${nr > 1 ? ` of room ${g + 1}` : ""} · ${prev.label || prev.nm}`,
                        slot: true,
                      };
                }),
              ).flat()
            : [];
        body = slots.length ? roomTable(slots, 0, 1) : "";
      }
      let podium = "";
      if (last) {
        const top3 = done ? res.rooms[0].slice(0, 3) : [];
        const nm = (i) => (top3[i] ? esc(top3[i].who) : "?");
        podium = `<div class="tgroup"><div class="tgh"><b>Podium</b>${r.date ? `<span class="twait">${esc(fmtShort(r.date))}</span>` : ""}</div><div class="tpod"><div class="p2"><small>2nd</small><b>${nm(1)}</b></div><div class="p1"><small>Champion</small><b>${nm(0)}</b></div><div class="p3"><small>3rd</small><b>${nm(2)}</b></div></div></div>`;
      }
      if (!body && !podium) return "";
      const key = `trr-${TOUR.id}-${r.id}`;
      const open = foldOpen(key, true);
      const title = `${esc(r.label || r.nm)}${r.date ? ` · ${esc(fmtShort(r.date))}` : ""} · ${r.adv ? `top ${r.adv}${(TOUR.rooms[r.id] || []).length > 1 ? " of each room" : ""} go on` : "1st is the champion"}`;
      const sum = done
        ? `Winner${res.rooms.length > 1 ? "s" : ""}: ${res.rooms.map((x) => esc(x[0].who)).join(", ")}`
        : me && (TOUR.rooms[r.id] || []).some((ns) => ns.includes(me))
          ? `You are in room ${TOUR.rooms[r.id].findIndex((ns) => ns.includes(me)) + 1}`
          : "Waiting for the race";
      return `<section class="panel ${foldCls(open)}"><div class="tfh">${foldHead(key, title, sum, open)}${done ? `<a class="btn tall" href="#tres-${esc(r.id)}">Details</a>` : ""}<label class="btn tall">${done ? "Update replays" : "Import replays"}<input type="file" data-rimp="${esc(r.id)}" accept=".json,application/json" multiple hidden></label></div><div class="foldb"><div class="tgroups ${last ? "tfinal" : ""}">${podium}${body}</div></div></section>`;
    })
    .join("");
}

/* ----- Detalhes de uma corrida (semifinal, final e qualquer sala com replay) ----- */
const RES_COLS = ["Early", "Middle", "Late", "Spurt", "Finish"];
const STAT_VARS = ["speed", "stamina", "power", "guts", "wit"];
const resRoomK = {}; // sala aberta em cada corrida (semente do replay)
/** Abre os detalhes de uma corrida já na sala `k`. */
let resGroup = ""; // grupo aberto nos detalhes (continua nele ao trocar de corrida)
let resFrom = null; // tela de onde os detalhes foram abertos (a seta ← volta para ela)
function openRaceDetails(id, k) {
  if (k) resRoomK[id] = k;
  resFrom = { id, hash: location.hash.slice(1) };
  location.hash = `#tres-${id}`;
}
/** Tem replay com os detalhes (skills, posições…)? */
const hasDetails = (room) => room && room.h.some((x) => x.d);
/** Salas de uma corrida com os replays, na ordem das montadas antes (sala 1, sala 2…). */
function raceResultRooms(r) {
  const preset = TOUR.rooms[r.id] || [];
  const ph = TOUR.phases.find((p) => p.id === r.ph);
  const st = ph ? L.tourneyStandings(TOUR, ph.id) : null;
  const rooms = (TOUR.results[r.id] || []).map((room) => {
    // NPC não aparece: quem faltou entra embaixo, como WO
    const rows = room.h
      .filter((x) => !x.npc)
      .map((x) => ({ ...x, who: L.tourneyNick(TOUR, r.id, x) || x.tn }))
      .sort((a, b) => a.p - b.p);
    // quem faltou nessa sala (WO): do grupo (fase de pontos) ou da sala montada
    const here = new Set(rows.map((x) => x.who));
    let wo = [];
    if (st && st.kind === "points") {
      const g = st.groups.find((gr) => gr.some((row) => here.has(row.who)));
      wo = g
        ? g
            .filter((row) => row.wo[r.id])
            .map((row) => ({ who: row.who, p: row.res[r.id] }))
        : [];
      // a sala é do grupo de quem correu nela
      if (g) rows.group = g.name;
    } else if (st) {
      const rr = st.races.find((x) => x.race.id === r.id);
      const mine = rr && rr.rooms.find((rm) => rm.some((x) => here.has(x.who)));
      wo = mine
        ? mine.filter((x) => x.wo).map((x) => ({ who: x.who, p: x.p }))
        : [];
    }
    wo.sort((a, b) => a.p - b.p);
    for (const x of wo) rows.push({ who: x.who, p: x.p, n: "", wo: true });
    const t1 = rows[0] && rows[0].d ? rows[0].d.t : 0;
    rows.forEach((x) => {
      x.adv = r.adv ? x.p <= r.adv : ph && ph.kind === "races" && x.p === 1;
      if (x.wo) x.adv = false;
      x.gap = x.d && t1 && x.d.t ? x.d.t - t1 : null;
    });
    rows.k = room.k;
    return rows;
  });
  const idx = (rows) => {
    let best = 99,
      hit = 0;
    preset.forEach((ns, i) => {
      const n = rows.filter((x) => ns.includes(x.who)).length;
      if (n > hit) [best, hit] = [i, n];
    });
    return best;
  };
  if (rooms.some((x) => x.group))
    return rooms.sort((a, b) => (a.group || "~").localeCompare(b.group || "~"));
  return preset.length ? rooms.sort((a, b) => idx(a) - idx(b)) : rooms;
}
/** Nome de uma sala: o grupo (classificatória) ou Room 1, 2… */
const roomLabel = (rows, i) =>
  rows.group ? `Group ${rows.group}` : `Room ${i + 1}`;

function raceRunnerHtml(x, me) {
  // quem faltou: só a posição, o nome e W.O (nada do NPC que correu no lugar)
  if (x.wo)
    return `<div class="rrun wo ${x.who === me ? "mine" : ""}"><div class="rrh"><b class="rrp num">${ordinal(x.p)}</b><span class="rrn"><b>${esc(x.who)}</b><small>W.O</small></span></div></div>`;
  const d = x.d;
  const name = umaName(d && d.c, x.n);
  const st = d ? L.REPLAY_STYLES[d.y] || "" : "";
  const stats =
    d && d.s.length === 5
      ? `<div class="rstats">${d.s.map((v, i) => `<span style="--c:var(--t-${STAT_VARS[i]})"><small>${STAT_NAMES[i]}</small><b class="num">${v}</b><i style="width:${Math.min(100, Math.round((v / 1600) * 100))}%"></i></span>`).join("")}</div>`
      : "";
  const act = new Set(d && d.a ? d.a : []);
  const skills = d
    ? [...d.k].sort(
        (a, b) =>
          (act.has(b) ? 1 : 0) - (act.has(a) ? 1 : 0) || byGameOrder(a, b),
      )
    : [];
  const sk = skills.length
    ? `<details class="rskills"><summary>Skills${d.a ? ` · ${skills.filter((id) => act.has(id)).length} of ${skills.length} activated` : ` · ${skills.length}`}</summary><ul>${skills.map((id) => `<li class="${!d.a || act.has(id) ? "" : "off"}">${skillIcon(id)}<span>${esc(skillName(id))}</span></li>`).join("")}</ul></details>`
    : "";
  const tags = [
    // como no Hakuraku: atraso acima de um quadro (o jogo só avisa acima de 80 ms)
    d && d.sd > L.LATE_START
      ? `<span class="rtag warn" title="Start delay ${(d.sd * 1000).toFixed(1)} ms">Late start</span>`
      : "",
    d && d.r ? '<span class="rtag warn">Rushed</span>' : "",
    d && d.hp != null ? `<span class="rtag">HP left ${d.hp}</span>` : "",
  ].join("");
  return `<div class="rrun ${x.adv ? "adv" : ""} ${x.who === me ? "mine" : ""}">
    <div class="rrh"><span class="rrpos"><b class="rrp num">${ordinal(x.p)}</b></span><span class="av">${charImg(name) || charImg(x.n)}${d && d.g ? `<i class="rbib num" title="No. ${d.g} (the Uma's number in the race)">${d.g}</i>` : ""}</span><span class="rrn"><b>${esc(x.who)}</b><small>${esc(name)}${st ? ` · <span class="${stClass(st)}">${esc(st)}</span>` : ""}</small></span>${x.gap ? `<small class="rgap num">+${x.gap.toFixed(2)}s</small>` : ""}</div>
    ${stats}${tags ? `<div class="rtags">${tags}</div>` : ""}${sk}
  </div>`;
}

async function viewRaceResult(id) {
  setNav("tour");
  const r = RACE_BY_ID.get(id);
  const ph = TOUR.phases.find((p) => p.id === r.ph);
  const rooms = raceResultRooms(r);
  if (!rooms.length) {
    location.hash = `#tour-${TOUR.id}`;
    return;
  }
  await loadSkillNames();
  const me = tourMe(TOUR);
  let byK = rooms.findIndex((x) => x.k && x.k === resRoomK[id]);
  if (byK < 0 && resGroup)
    byK = rooms.findIndex((x) => x.group && x.group === resGroup);
  const ri = Math.min(
    byK >= 0
      ? byK
      : Math.max(
          0,
          rooms.findIndex((rows) => rows.some((x) => x.who === me)),
        ),
    rooms.length - 1,
  );
  const rows = rooms[ri];
  resGroup = rows.group || resGroup;
  // corrida anterior e a próxima com resultado, para trocar sem voltar
  const done = TOUR.races.filter((x) => (TOUR.results[x.id] || []).length);
  const at = done.findIndex((x) => x.id === id);
  const prevR = done[at - 1],
    nextR = done[at + 1];
  const arrow = (x, dir) =>
    x
      ? `<button type="button" class="back arr" data-rnav="${esc(x.id)}" title="${esc(x.label || x.nm)}" aria-label="${dir === "←" ? "Previous" : "Next"} race: ${esc(x.label || x.nm)}">${dir}</button>`
      : "";
  const rs = TOUR.races.filter((x) => x.ph === r.ph);
  const last = ph && ph.kind === "races" && !r.adv && rs.at(-1).id === r.id;
  const hasQ = rows.some((x) => x.d && x.d.q && x.d.q.length);
  const panel = (k, title, sum, body, def = true, extra = "") => {
    const key = `tr${k}-${TOUR.id}`;
    const open = foldOpen(key, def);
    const head = foldHead(key, title, sum, open);
    return `<section class="panel ${foldCls(open)}">${extra ? `<div class="tfh">${head}${extra}</div>` : head}<div class="foldb">${body}</div></section>`;
  };
  const table = `<table class="tstand troomt tresult"><thead><tr><th class="num">Place</th><th>Player</th><th>Uma</th><th>Style</th><th class="num">Gap</th></tr></thead><tbody>${rows
    .map((x) => {
      const d = x.d;
      const name = umaName(d && d.c, x.n);
      const st = d ? L.REPLAY_STYLES[d.y] || "" : "";
      return `<tr class="${x.adv ? "adv" : ""} ${r.adv && x.p === r.adv ? "cut" : ""} ${x.who === me ? "mine" : ""}"><td class="num ${x.p === 1 && !x.wo ? "win" : ""}">${x.wo ? "WO" : ordinal(x.p)}</td><th>${esc(x.who)}${x.wo ? ' <span class="tnpc" title="Didn\'t race: counted as last">WO</span>' : ""}</th><td><span class="tuma">${charImg(name) || charImg(x.n)}<span>${esc(name)}</span></span></td><td class="${stClass(st)}">${esc(st)}</td><td class="num muted">${x.gap ? `+${x.gap.toFixed(2)}s` : x.gap === 0 ? "—" : ""}</td></tr>`;
    })
    .join("")}</tbody></table>`;
  const chart = hasQ
    ? bumpChart(
        RES_COLS,
        rows
          .filter((x) => x.d && x.d.q && x.d.q.length)
          .map((x) => {
            const ranks = [...x.d.q, x.p];
            return {
              who: x.who,
              cls: `${x.adv ? "adv" : ""} ${x.who === me ? "on" : ""}`,
              ranks,
              tips: ranks.map(
                (rk, k) => `${x.who}: ${ordinal(rk)} · ${RES_COLS[k]}`,
              ),
            };
          }),
        r.adv || (last ? 1 : 0),
        "Place at each part of the race",
      )
    : "";
  const top3 = rows.slice(0, 3);
  const nm = (i) => (top3[i] ? esc(top3[i].who) : "?");
  const podium = last
    ? `<section class="panel"><div class="tpod big"><div class="p2"><small>2nd</small><b>${nm(1)}</b></div><div class="p1"><small>Champion</small><b>${nm(0)}</b></div><div class="p3"><small>3rd</small><b>${nm(2)}</b></div></div></section>`
    : "";
  const going = rows.filter((x) => x.adv).map((x) => x.who);
  $("#app").innerHTML = `
<section class="cmhead tourhead">
  <div class="ttl"><div class="label">${esc(TOUR.name)}${ph ? ` · ${esc(ph.name)}` : ""}</div><h1>${esc(r.label || r.nm)}</h1></div>
  <div class="nav2 arrs">${arrow(prevR, "←")}${arrow(nextR, "→")}</div>
  <div class="meta">${r.date ? `<span class="chip">${esc(fmtDate(r.date))}</span>` : ""}<span class="chip">${esc(r.nm)}</span><span class="chip">${esc(raceLine(r))}</span>${r.adv ? `<span class="chip">Top ${r.adv}${rooms.length > 1 ? " of each room" : ""} go on</span>` : last ? '<span class="chip">1st is the champion</span>' : ""}</div>
</section>
${rooms.length > 1 ? `<nav class="tourtabs tgtabs" aria-label="Rooms">${rooms.map((x, i) => `<button type="button" data-rroom="${i}" ${i === ri ? 'aria-current="page"' : ""}>${esc(roomLabel(x, i))}</button>`).join("")}</nav>` : ""}
${podium}
${panel("t", "Result", going.length && r.adv ? `Going on: ${esc(going.join(", "))}` : `Winner: ${esc(rows[0].who)}`, `<div class="sfrace">${raceBanner(r, "rbn sm")}<small class="muted">${esc(r.nm)} · ${esc(raceLine(r))}</small></div><div class="tplanwrap">${table}</div><p class="note">Gap: seconds behind the winner${r.adv ? " · ▍ goes on · - - - cut line" : ""}</p>`)}
${chart ? panel("p", "Race positions", "Place at each part of the race", `<div class="gwrap">${chart}</div><p class="note">Tap a player to highlight.${r.adv ? " Dashed line: the cut." : ""}</p>`) : ""}
${
  rows.some((x) => x.d)
    ? panel(
        "b",
        "Builds",
        "Stats and skills of each Uma",
        `<div class="rruns">${rows
          .map((x) => raceRunnerHtml(x, me))
          .join("")}</div>`,
        true,
        // abre ou fecha as skills de todos os cards de uma vez
        '<span class="rskall"><button type="button" class="btn tall" id="rsk-show">Show all skills</button><button type="button" class="btn tall" id="rsk-hide" hidden>Hide all skills</button></span>',
      )
    : ""
}`;
  // Show all aparece enquanto algum card está fechado; Hide all, enquanto algum está aberto
  const showAll = $("#rsk-show"),
    hideAll = $("#rsk-hide");
  if (showAll) {
    const boxes = [...document.querySelectorAll(".rskills")];
    const sync = () => {
      showAll.hidden = boxes.every((d) => d.open);
      hideAll.hidden = !boxes.some((d) => d.open);
    };
    const setAll = (open) => {
      boxes.forEach((d) => (d.open = open));
      sync();
    };
    showAll.addEventListener("click", () => setAll(true));
    hideAll.addEventListener("click", () => setAll(false));
    boxes.forEach((d) => d.addEventListener("toggle", sync));
  }
  document.querySelectorAll("[data-rnav]").forEach((b) =>
    b.addEventListener("click", () => {
      // a seta ← do cabeçalho continua voltando para onde os detalhes foram abertos
      if (resFrom && resFrom.id === id) resFrom.id = b.dataset.rnav;
      delete resRoomK[b.dataset.rnav];
      location.hash = `#tres-${b.dataset.rnav}`;
    }),
  );
  document.querySelectorAll("[data-rroom]").forEach((b) =>
    b.addEventListener("click", () => {
      resRoomK[id] = rooms[+b.dataset.rroom].k;
      viewRaceResult(id);
    }),
  );
  bindBump();
}

/* ----- My run ----- */
function myRunHtml() {
  const s = L.tourneySummary(TOUR, DATA);
  const today = new Date().toISOString().slice(0, 10);
  const next = TOUR.races.find((r) => r.date >= today);
  const me = tourMe(TOUR);
  const players = tourPlayers(TOUR);
  const row = (r) => {
    const d = DATA[r.id];
    const t = d && d.team[0];
    const picks = L.tourneyPicks(TOUR, d);
    const pos = (d && d.pos) || myPlace(r, me);
    return `<a class="trace ${L.tourneyPhase(TOUR, r).kind === "points" ? "qual" : "final"} ${next && next.id === r.id ? "next" : ""}" href="#race-${esc(r.id)}">
      <span class="tdate">${r.date ? `<b class="num">${esc(r.date.slice(8))}</b><small>${esc(fmtShort(r.date).split(" ")[0])}</small>` : "<small>—</small>"}</span>
      <span class="tinfo"><small class="label">${esc(r.label)}</small><b>${esc(r.nm)}</b><small>${esc(raceLine(r))}</small><small class="tcond">${esc(raceCond(r))}</small></span>
      <span class="tuma">${NPICK() > 1 ? (picks.length ? `<span class="avs">${picks.map((u) => `<span class="av" title="${esc(u.n)}">${charImg(u.n, true)}</span>`).join("")}</span><span class="tname"><small>${picks.length} / ${NPICK()}</small>${optsMini(d)}</span>` : '<span class="pick">Choose Umas</span>') : t && t.n ? `<span class="av">${charImg(t.n, true)}</span><span class="tname"><span>${esc(t.n)}</span>${t.st ? `<small class="${stClass(t.st)}">${esc(t.st)}</small>` : '<small class="muted">No style</small>'}${optsMini(d)}</span>` : '<span class="pick">Choose Uma</span>'}</span>
      <span class="tres">${NPICK() > 1 && picks.some((u) => u.tp) ? `<b class="num">${ordinal(Math.min(...picks.filter((u) => u.tp).map((u) => u.tp)))}</b><small>${esc(teamOutcome(r, d).split(" → ").pop())}</small>` : pos ? `<b class="num">${ordinal(pos)}</b><small>${esc(raceOutcome(r, pos))}</small>` : '<small class="muted">No result</small>'}</span>
    </a>`;
  };
  const phases = TOUR.phases
    .map((ph) => {
      const rs = TOUR.races.filter((r) => r.ph === ph.id);
      if (!rs.length) return "";
      return `${TOUR.phases.length > 1 ? `<div class="label sub">${esc(ph.name)}</div>` : ""}${rs.map(row).join("")}`;
    })
    .join("");
  // você na classificação (fase de pontos com replays)
  const ptsPh = TOUR.phases.find((p) => p.kind === "points");
  const st = ptsPh && L.tourneyStandings(TOUR, ptsPh.id);
  const grp = st && me && st.groups.find((g) => g.some((x) => x.who === me));
  let cards = "";
  let bars = "";
  if (grp) {
    const i = grp.findIndex((x) => x.who === me);
    const mine = grp[i];
    const adv = ptsPh.adv || 0;
    const rivals = adv ? grp[mine.adv ? adv : adv - 1] : null;
    const gap = rivals ? mine.pts - rivals.pts : null;
    const max = st.races.length * (ptsPh.points[0] || 0);
    cards = `<section class="tcards4">
      <div class="panel tstat ac"><div class="label">Group ${esc(grp.name)}</div><b>${ordinal(i + 1)}</b><small>of ${grp.length}${adv ? (mine.adv ? " · goes on" : " · below the cut") : ""}</small></div>
      <div class="panel tstat"><div class="label">Points</div><b class="num">${mine.pts}</b><small>${mine.races} of ${st.races.length} races · max ${max}</small></div>
      ${rivals ? `<div class="panel tstat"><div class="label">${mine.adv ? "Over the cut" : "To the cut"}</div><b class="num">${gap > 0 ? "+" : ""}${gap}</b><small>${mine.adv ? "over" : "behind"} ${ordinal(grp.indexOf(rivals) + 1)} (${esc(rivals.who)}, ${rivals.pts})</small></div>` : ""}
      ${next ? `<div class="panel tstat"><div class="label">Next</div><b>${next.date ? esc(fmtShort(next.date)) : "—"}</b><small>${esc(next.label || next.nm)}${(TOUR.rooms[next.id] || []).some((ns) => ns.includes(me)) ? ` · room ${TOUR.rooms[next.id].findIndex((ns) => ns.includes(me)) + 1}` : ""}</small></div>` : ""}
    </section>`;
    const top = grp[0].pts || 1;
    const key = `tb-${TOUR.id}`;
    const open = foldOpen(key, true);
    bars = `<section class="panel ${foldCls(open)}">${foldHead(key, `Group ${esc(grp.name)} · points`, `${ordinal(i + 1)} with ${mine.pts}`, open)}<div class="foldb"><div class="tbars">${grp
      .map(
        (x, k) =>
          `${adv && k === adv ? '<div class="tbcut"><small>cut</small></div>' : ""}<div class="tbrow ${x.adv ? "adv" : ""} ${x.who === me ? "mine" : ""}"><span>${esc(x.who)}</span><i style="width:${((x.pts / top) * 100).toFixed(1)}%"></i><b class="num">${x.pts}</b></div>`,
      )
      .join("")}</div></div></section>`;
  }
  return `
${players.length ? `<div class="toptbar tme"><label>You are <select id="t-me"><option value="">—</option>${players.map((p) => `<option ${p === me ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></label></div>` : ""}
${
  cards ||
  (ptsPh
    ? `<section class="row2"><div class="panel tsum"><div class="label">${esc(ptsPh.name)}</div><div class="wr"><b class="num">${s.pts}</b><span>points · ${s.done} / ${s.quals} races</span></div></div></section>`
    : "")
}
${bars}
<section class="panel">
  <div class="label">Your races</div>
  <div class="traces">${phases || '<p class="empty">No races yet.</p>'}</div>
</section>
${plannerHtml()}
<section class="panel">
  <div class="label">Characters used (${s.used.length})</div>
  <p class="tused">${s.used.length ? s.used.map(esc).join(" · ") : "None yet."}</p>
</section>`;
}
/** Sua colocação numa corrida pelos replays (quando você não marcou na página da corrida). */
function myPlace(r, me) {
  if (!me) return null;
  let best = null;
  for (const room of TOUR.results[r.id] || [])
    for (const x of room.h)
      if (L.tourneyNick(TOUR, r.id, x) === me && (!best || x.p < best))
        best = x.p;
  return best;
}

const shortLabel = (r) =>
  (r.label || r.nm || "")
    .replace(/^Qualifier\s*/i, "Q")
    .replace(/^Semifinal$/i, "SF")
    .replace(/^(Grand )?Final$/i, "F")
    .slice(0, 6);

/** A Uma escolhida na corrida a impede de correr na corrida b? */
function tourClash(a, b) {
  if (TOUR.repeat === "free") return false;
  const same = a.ph === b.ph;
  if (TOUR.repeat === "phase" && !same) return false;
  return !(same && L.tourneyPhase(TOUR, a).share);
}

/* ---------- Campeonato: opções por corrida ---------- */
// as `umas` primeiras do time são as escolhidas (contam como usadas); as de depois, opções
const NPICK = () => (TOUR && TOUR.umas) || 1;
const raceOpts = (d) =>
  d
    ? d.team.map((o, k) => ({ o, k })).filter(({ o, k }) => k >= NPICK() && o.n)
    : [];
// opções vazias no meio não ficam: as de depois sobem (o time tem sempre 3 posições)
function compactOpts(d) {
  const n = NPICK();
  while (d.team.length < n) d.team.push(L.blankUma());
  const rest2 = d.team.slice(n).filter((x) => !L.isEmptyUma(x));
  d.team = [...d.team.slice(0, n), ...rest2];
  while (d.team.length < L.TEAM_SIZE) d.team.push(L.blankUma());
}
function optsMini(d) {
  const opts = raceOpts(d);
  if (!opts.length) return "";
  return `<span class="topts" title="Other options: ${esc(opts.map(({ o }) => o.n).join(", "))}"><span class="avs">${opts
    .slice(0, 3)
    .map(({ o }) => `<span class="av">${charImg(o.n, true)}</span>`)
    .join(
      "",
    )}</span><small>${opts.length} option${opts.length > 1 ? "s" : ""}</small></span>`;
}
// quadro: em quais corridas cada personagem foi escolhida (●) ou é opção (○)
function plannerHtml() {
  const rows = new Map();
  TOUR.races.forEach((r, ri) => {
    const d = DATA[r.id];
    if (!d) return;
    d.team.forEach((o, k) => {
      if (!o.n) return;
      const b = tourKey(o.n);
      if (!rows.has(b)) rows.set(b, { n: o.n, cells: [] });
      const row = rows.get(b);
      row.cells[ri] = k < NPICK() ? "pick" : row.cells[ri] || "opt";
    });
  });
  if (![...rows.values()].some((r) => r.cells.includes("opt"))) return "";
  const list = [...rows.entries()].sort(
    (a, b) =>
      a[1].cells.findIndex(Boolean) - b[1].cells.findIndex(Boolean) ||
      a[0].localeCompare(b[0]),
  );
  const head = TOUR.races
    .map((r) => `<th title="${esc(r.nm)}">${esc(shortLabel(r))}</th>`)
    .join("");
  const body = list
    .map(([b, row]) => {
      const picks = TOUR.races.filter((r, i) => row.cells[i] === "pick");
      // conflito: cogitada numa corrida, mas já escolhida em outra que não deixa repetir
      const clashAt = (r) =>
        picks.some((p) => p.id !== r.id && tourClash(p, r));
      const clash = TOUR.races.some(
        (r, i) => row.cells[i] === "opt" && clashAt(r),
      );
      const cells = TOUR.races
        .map((r, i) => {
          const c = row.cells[i];
          return `<td>${c === "pick" ? '<span class="pp" title="Chosen">●</span>' : c === "opt" ? `<span class="po ${clashAt(r) ? "bad" : ""}" title="Option">○</span>` : ""}</td>`;
        })
        .join("");
      return `<tr class="${clash ? "clash" : ""}"><th><span class="av">${charImg(row.n, true)}</span>${esc(b)}${clash ? ' <small title="Chosen in one race and still an option in another">conflict</small>' : ""}</th>${cells}</tr>`;
    })
    .join("");
  return `<section class="panel">
  <div class="label">Planner</div>
  <div class="tplanwrap"><table class="tplan"><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table></div>
  <p class="note">● chosen · ○ option. An option where the character can't run again is a conflict.</p>
</section>`;
}

/** Cabeçalho da página de uma corrida do campeonato (pista, condições, navegação). */
function raceHead(r, sub = "") {
  const i = TOUR.races.findIndex((x) => x.id === r.id);
  const prev = TOUR.races[i - 1];
  const nextR = TOUR.races[i + 1];
  const meta = [
    r.tr,
    `${r.m}m`,
    r.su,
    distOf(r),
    r.dir,
    r.se,
    r.we,
    r.gr,
    `Mood: ${TOUR.mood}`,
  ]
    .map(condChip)
    .join("");
  return `<section class="cmhead">
  <div class="ttl"><div class="label">${esc(TOUR.name)} · ${esc(r.label)}${r.date ? ` · ${esc(fmtDate(r.date))}` : ""}${TOUR.time ? `, ${esc(TOUR.time)}` : ""}</div><h1>${esc(r.nm)}${sub}</h1>${r.sub ? `<div class="label">${esc(r.sub)}</div>` : ""}</div>
  <div class="meta">${meta}</div>
  <div class="nav2 arrs">${prev ? `<a class="back arr" href="#race-${esc(prev.id)}" title="${esc(prev.label)}" aria-label="Previous race: ${esc(prev.label)}">←</a>` : ""}${nextR ? `<a class="back arr" href="#race-${esc(nextR.id)}" title="${esc(nextR.label)}" aria-label="Next race: ${esc(nextR.label)}">→</a>` : ""}</div>
</section>`;
}

/** Personagens escolhidas em outras corridas (nome base → "Chosen in …"). */
const chosenElsewhere = (id) =>
  new Map(
    [...L.tourneyBlocked(TOUR, DATA, id)]
      .filter(([, why]) => why !== "Banned")
      .map(([n, why]) => [n, why.replace("Used in", "Chosen in")]),
  );

/**
 * Linha "build" do card resumido (veteran ligada ou build planejada): status com rank,
 * as aptidões que contam na pista (terreno, distância, estilo) e o número de skills.
 */
const STYLE_APT = {
  Runaway: 6,
  "Front Runner": 6,
  "Pace Chaser": 7,
  "Late Surger": 8,
  "End Closer": 9,
};
const APT_NAMES = "Turf Dirt Sprint Mile Medium Long Front Pace Late End".split(
  " ",
);
/** Rating da build no topo do card resumido: o do jogo (veteran importada) ou o calculado. */
function cardRatingHtml(t) {
  const v = t.vet && vetById(t.vet);
  const b = v || t.plan;
  if (!b || !(b.st.some(Boolean) || b.sk.length)) return "";
  const rt = ratingTotal(t, b);
  return rt
    ? `<span class="crate"><span class="label">Rating</span>${rankIcon(L.rankOf(rt).rank)}<b class="num">${rt.toLocaleString("en")}</b></span>`
    : "";
}
function miniBuildHtml(t, course) {
  const v = t.vet && vetById(t.vet);
  const b = v ? v : t.plan;
  // só aparece com algum status ou skill (o plano recém-criado já vem com as aptidões base)
  if (!b || !(b.st.some(Boolean) || b.sk.length)) return "";
  const ai = [];
  if (course) {
    const su = ["Turf", "Dirt"].indexOf(course.su);
    const di = ["Sprint", "Mile", "Medium", "Long"].indexOf(distOf(course));
    if (su >= 0) ai.push(su);
    if (di >= 0) ai.push(di + 2);
  }
  if (STYLE_APT[t.st] != null) ai.push(STYLE_APT[t.st]);
  const apts = ai
    .map(
      (i) =>
        `<span class="mapt"><small>${APT_NAMES[i]}</small>${aptIcon(b.apt[i]) || "–"}</span>`,
    )
    .join("");
  return `<span class="label">Build</span><span class="mbuild"><span class="mstats">${b.st.map((x) => `<span>${rankHtml(x)}<b class="num">${x || "–"}</b></span>`).join("")}</span><span class="mapts">${apts}<small class="muted">${b.sk.length} skills</small></span></span>`;
}

/** Card resumido de uma opção, no estilo da página do CM; clicar abre a build. */
function tourCardHtml(id, t, k, clashes) {
  const href = `#opt-${esc(id)}-${k}`;
  if (!t.n)
    return `<a class="panel umacard empty" href="${href}"><span class="plus">+</span><span>${k < NPICK() ? "Choose Uma" : "New option"}</span></a>`;
  const mini = (items, img, borrowedAt = -1) =>
    items
      .map(
        (x, j) =>
          `<span class="m ${j === borrowedAt ? "borrow" : ""} ${x ? "" : "off"}">${x ? img(x) : ""}</span>`,
      )
      .join("");
  const clash = clashes.get(tourKey(t.n));
  const rb = deckRb(t);
  const chosen = k < NPICK();
  return `<a class="panel umacard tcard ${chosen ? "chosen" : ""}" href="${href}" title="Open ${esc(t.n)}">
  <span class="art">${charImg(t.n, true)}</span>
  <span class="info">
    <b class="nm">${esc(t.n)}</b>
    <span class="tags"><span class="chip ${chosen ? "tpick" : "topt"}">${chosen ? "Chosen" : "Option"}</span>${t.st ? `<span class="chip ${stClass(t.st)}">${esc(t.st)}</span>` : ""}${clash ? `<span class="chip tclash">${esc(clash)}</span>` : ""}</span>
    <span class="wrbox"><span class="label">Race Bonus</span><b class="num">${rb ? rb.total + "%" : "–"}</b></span>
    ${cardRatingHtml(t)}
  </span>
  <span class="minis">
    ${miniBuildHtml(t, RACE_BY_ID.get(id))}<span class="label">Parents</span>${parentsSummary(t.p)}
    <span class="label">Deck</span><span class="mrow deckrow">${mini(t.d, cardImg, L.BORROWED_SLOT)}</span>
  </span>
</a>`;
}

/** Página da build de uma opção (ou da escolhida), com abas entre elas. */
function viewOpt(id, k) {
  setNav("tour");
  const r = RACE_BY_ID.get(id);
  const d = record(id);
  const t = d.team[k];
  if (
    !t ||
    (k >= NPICK() && !raceOpts(d).some((x) => x.k === k) && !L.isEmptyUma(t))
  ) {
    location.replace("#race-" + id);
    return;
  }
  pickerPvpId = null;
  pickerPvp = r;
  runnerBlocked = L.tourneyBlocked(TOUR, DATA, id);
  // as outras escolhidas desta corrida também não entram de novo no time
  d.team.slice(0, NPICK()).forEach((u, j) => {
    if (j !== k && u.n && !runnerBlocked.has(tourKey(u.n)))
      runnerBlocked.set(tourKey(u.n), "Already in this team");
  });
  const clash =
    t.n &&
    (chosenElsewhere(id).get(tourKey(t.n)) ||
      (k >= NPICK() &&
        d.team
          .slice(0, NPICK())
          .some((u) => u.n && tourKey(u.n) === tourKey(t.n)) &&
        "Already in this team"));
  const tabs = d.team
    .map((u, j) => ({ u, j }))
    .filter(({ u, j }) => j < NPICK() || u.n || j === k)
    .map(
      ({ u, j }) =>
        `<a class="tog ${j < NPICK() ? "tpicktab" : ""}" href="#opt-${esc(id)}-${j}" aria-pressed="${j === k}">${j < NPICK() ? "★ " : ""}${u.n ? esc(u.n) : j < NPICK() ? "Choose Uma" : "New option"}</a>`,
    )
    .join("");
  $("#app").innerHTML = `
${raceHead(r, ` <span class="sub">· ${k >= NPICK() ? "Option" : "Chosen"}</span>`)}
<nav class="seg umatabs" aria-label="Options for this race">${tabs}</nav>
${
  k >= NPICK()
    ? `<div class="toptbar">${
        NPICK() > 1
          ? d.team
              .slice(0, NPICK())
              .map(
                (u, j) =>
                  `<button type="button" class="btn ${u.n ? "" : "primary"}" data-use="${j}" ${t.n && !clash ? "" : "disabled"}>${u.n ? `Use instead of ${esc(u.n)}` : `Use in slot ${j + 1}`}</button>`,
              )
              .join("")
          : `<button type="button" class="btn primary" data-use="0" ${t.n && !clash ? "" : "disabled"}>Use this one</button>`
      }<button type="button" class="btn danger" id="rm-opt">Remove option</button>${clash ? `<span class="chip tclash">${esc(clash)}</span>` : "<small>Makes this Uma the one for this race. The current one becomes an option.</small>"}</div>`
    : ""
}
<section class="tourrun">${runnerHtml(t, k, true, 0)}</section>`;
  bindRunner(document.querySelector(".runner"), t, k, () => viewOpt(id, k), 0);
  document.querySelectorAll("[data-use]").forEach((use) =>
    use.addEventListener("click", () => {
      const j = +use.dataset.use;
      [d.team[j], d.team[k]] = [d.team[k], d.team[j]];
      compactOpts(d);
      save();
      location.replace("#opt-" + id + "-" + j);
    }),
  );
  const rm = $("#rm-opt");
  if (rm)
    rm.addEventListener("click", () => {
      if (t.n && !confirm(`Remove ${t.n} from the options?`)) return;
      d.team[k] = L.blankUma();
      compactOpts(d);
      save();
      location.replace("#race-" + id);
    });
  document.querySelectorAll(".umatabs a").forEach((tab) =>
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      location.replace(tab.getAttribute("href"));
    }),
  );
}

function viewRace(id) {
  setNav("tour");
  const r = RACE_BY_ID.get(id);
  const d = record(id);
  const t = d.team[0];
  pickerPvpId = null;
  pickerPvp = r;
  runnerBlocked = L.tourneyBlocked(TOUR, DATA, id);
  compactOpts(d);
  const opts = raceOpts(d);
  const clashes = chosenElsewhere(id);
  const places = Array.from({ length: TOUR.size }, (_, n) => n + 1);
  const blockedList = [...runnerBlocked].filter(([, why]) => why !== "Banned");
  $("#app").innerHTML = `
${raceHead(r)}
${
  opts.length || NPICK() > 1
    ? `<section class="umacards tcards">${[...d.team.slice(0, NPICK()).map((o, k) => ({ o, k })), ...opts].map(({ o, k }) => (NPICK() > 1 && k < NPICK() ? slotHtml(id, o, k, clashes) : tourCardHtml(id, o, k, clashes))).join("")}</section>
<div class="toptbar"><button type="button" class="btn" id="add-opt" ${d.team.length >= L.MAX_TEAM ? "disabled" : ""}>+ Add option</button><small>Click an Uma to edit its build. Only the chosen ${NPICK() > 1 ? "ones count" : "one counts"} as used.</small></div>`
    : `<section class="tourrun">${runnerHtml(t, 0, true, 0)}</section>
<div class="toptbar"><button type="button" class="btn" id="add-opt">+ Add option</button><small>Undecided? Add other Umas you are considering for this race, each with its own build.</small></div>`
}
${opts.length ? tourCmpHtml(id) : ""}
<section class="row2">
  <div class="panel"><div class="label">Result</div>
    ${
      NPICK() > 1
        ? `<p class="note" id="tout">${esc(teamOutcome(r, d))}</p>`
        : `<div class="places tplaces" role="group" aria-label="Place in this race">${places.map((n) => `<button type="button" class="${n <= 3 ? `p-${ordinal(n)}` : "p-n"}" data-pos="${n}" aria-pressed="${d.pos === n}">${ordinal(n)}</button>`).join("")}<button type="button" class="p-none" data-pos="" aria-pressed="${!d.pos}">No result</button></div>
    <p class="note" id="tout">${esc(d.pos ? raceOutcome(r, d.pos) : raceRule(r))}</p>`
    }
  </div>
  ${
    TOUR.bans.length || blockedList.length
      ? `<div class="panel"><div class="label">Not available in this race</div>
    ${TOUR.bans.length ? `<p class="note">Banned: ${TOUR.bans.map(esc).join(", ")}.</p>` : ""}
    ${blockedList.length ? `<p class="note">${blockedList.map(([n, why]) => `${esc(n)} <small>(${esc(why)})</small>`).join(" · ")}</p>` : ""}
  </div>`
      : ""
  }
</section>
${roomsHtml(id)}`;
  bindRooms(id);
  const one = document.querySelector(".tourrun .runner");
  if (one) bindRunner(one, t, 0, () => viewRace(id), 0);

  $("#add-opt").addEventListener("click", () => {
    let k = d.team.findIndex((o, i) => i >= NPICK() && L.isEmptyUma(o));
    if (k < 0) {
      d.team.push(L.blankUma());
      k = d.team.length - 1;
    }
    location.hash = `opt-${id}-${k}`;
  });
  document.querySelectorAll("[data-tp]").forEach((sel) =>
    sel.addEventListener("change", () => {
      const u = d.team[+sel.dataset.tp];
      const v = parseInt(sel.value, 10);
      if (v) u.tp = v;
      else delete u.tp;
      save();
      viewRace(id);
    }),
  );
  document.querySelectorAll("[data-pos]").forEach((b) =>
    b.addEventListener("click", () => {
      const v = parseInt(b.dataset.pos, 10);
      d.pos = v || null;
      save();
      viewRace(id);
    }),
  );
}

/* ---------- Resultados de todos numa corrida (replays do HorseACT) ---------- */
/** Botões "Details ›": abrem os detalhes da corrida na sala do botão. */
function bindRaceDetails() {
  document
    .querySelectorAll("[data-rdet]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        openRaceDetails(b.dataset.rdet, b.dataset.k),
      ),
    );
}
function roomsHtml(id) {
  const rooms = TOUR.results[id] || [];
  // quem faltou em cada sala (WO), pela semente do replay
  // na ordem dos grupos (ou das salas montadas), com o nome de cada uma
  const ordered = raceResultRooms(RACE_BY_ID.get(id));
  const woOf = new Map(
    ordered.map((rows) => [rows.k, rows.filter((x) => x.wo).map((x) => x.who)]),
  );
  const pos = new Map(ordered.map((rows, i) => [rows.k, i]));
  const label = new Map(ordered.map((rows, i) => [rows.k, roomLabel(rows, i)]));
  const nick = (tn) => TOUR.nicks[tn] || tn;
  const list = rooms
    .map((room, i) => ({ room, i }))
    .sort((a, b) => (pos.get(a.room.k) ?? 99) - (pos.get(b.room.k) ?? 99))
    .map(
      ({
        room,
        i,
      }) => `<div class="tgroup"><div class="trhead"><b>${esc(label.get(room.k) || `Room ${i + 1}`)}</b>${hasDetails(room) ? `<button type="button" class="btn tall rdet" data-rdet="${esc(id)}" data-k="${esc(room.k)}">Details ›</button>` : ""}<button type="button" class="btn" data-rm-room="${i}" aria-label="Remove ${esc(label.get(room.k) || `room ${i + 1}`)}">×</button></div>
      <ol class="troom">${room.h
        .filter((h) => !h.npc)
        .map(
          (h) =>
            `<li value="${h.p}"><span>${esc(nick(h.tn))}</span>${nick(h.tn) !== h.tn ? ` <small class="muted">${esc(h.tn)}</small>` : ""} <small class="muted">${esc(umaName(h.d && h.d.c, h.n))}</small></li>`,
        )
        .join(
          "",
        )}</ol>${(woOf.get(room.k) || []).length ? `<small class="muted">WO (didn't race, counted as last): ${esc(woOf.get(room.k).join(", "))}</small>` : ""}</div>`,
    )
    .join("");
  return `<section class="panel"><div class="label">Everyone's results</div>
  <div class="toptbar"><label class="btn">Import replays<input type="file" id="t-rooms" accept=".json,application/json" multiple hidden></label></div>
  ${list ? `<div class="trooms">${list}</div>` : ""}
</section>`;
}
/** Lê replays de uma corrida (uma sala por replay) e guarda no campeonato. */
async function importRooms(id, files) {
  {
    const t = structuredClone(TOUR);
    const rooms = t.results[id] || (t.results[id] = []);
    let added = 0;
    for (const f of files) {
      try {
        const j = JSON.parse(await f.text());
        if (!j || !Array.isArray(j.raceHorse)) throw new Error();
        // a simulação traz as skills que ativaram e as posições durante a corrida
        let sim = null;
        try {
          const bin = Uint8Array.from(atob(j.simDataBase64 || ""), (ch) =>
            ch.charCodeAt(0),
          );
          if (bin.length) sim = L.readSimData(await gunzip(bin));
        } catch {
          sim = null;
        }
        const room = L.tourneyRoom(j, sim);
        if (!room.h.length) continue;
        // o mesmo replay (mesma semente) não entra duas vezes
        const at = rooms.findIndex((x) => x.k && x.k === room.k);
        if (at >= 0) rooms[at] = room;
        else {
          rooms.push(room);
          added++;
        }
      } catch {
        status(`${f.name} is not a race replay.`, true);
      }
    }
    t.rev = Date.now();
    TOUR = putTour(t);
    status(`Rooms added: ${added}`);
  }
}
function bindRooms(id) {
  bindRaceDetails();
  $("#t-rooms").addEventListener("change", async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    await importRooms(id, files);
    viewRace(id);
  });
  document.querySelectorAll("[data-rm-room]").forEach((b) =>
    b.addEventListener("click", () => {
      if (!confirm("Remove this room from the results?")) return;
      const t = structuredClone(TOUR);
      t.results[id].splice(+b.dataset.rmRoom, 1);
      t.rev = Date.now();
      TOUR = putTour(t);
      viewRace(id);
    }),
  );
}

/* ---------- Campeonato: comparar as opções de uma corrida (2 a 4) ---------- */
// mesma pista e condições, as mesmas 200 corridas sorteadas para todas
let tourCmp = { id: null, sel: new Set(), seen: new Set() };
const CMP_MAX = 4;
function tourCmpHtml(id) {
  const r = RACE_BY_ID.get(id);
  const d = record(id);
  const cands = d.team
    .map((o, k) => ({ o, k, b: o.n && buildOfT(o) }))
    .filter(({ b }) => b);
  if (cands.length < 2 || !r || !r.m) return "";
  if (tourCmp.id !== id) tourCmp = { id, sel: new Set(), seen: new Set() };
  // opções novas entram marcadas enquanto houver lugar
  for (const { k } of cands)
    if (!tourCmp.seen.has(k)) {
      tourCmp.seen.add(k);
      if (tourCmp.sel.size < CMP_MAX) tourCmp.sel.add(k);
    }
  const sel = cands.filter(({ k }) => tourCmp.sel.has(k));
  const open = foldOpen("tour-cmp");
  const picks = cands
    .map(
      ({ o, k }) =>
        `<label class="tcpick"><input type="checkbox" data-tcmp="${k}" ${tourCmp.sel.has(k) ? "checked" : ""} ${!tourCmp.sel.has(k) && sel.length >= CMP_MAX ? "disabled" : ""}><span class="av">${charImg(o.n, true)}</span>${esc(o.n)}${k < NPICK() ? " <small>★</small>" : ""}</label>`,
    )
    .join("");
  let body = `<p class="muted">Pick 2 to ${CMP_MAX} to compare.</p>`;
  if (sel.length >= 2) {
    const redraw = () => {
      const el = document.querySelector("#tcmp");
      if (el && tourCmp.id === id) el.outerHTML = tourCmpHtml(id);
    };
    const runs = sel.map((x) => {
      const inp = engineInput(x.o, x.b, r);
      return {
        ...x,
        f: L.raceSim(raceInput(x.o, x.b, r)),
        res: inp && engineRun(inp, redraw),
      };
    });
    if (runs.some((x) => !x.res))
      body = `<p class="muted rwait">Running ${raceRuns} races for each…</p>`;
    else if (runs.some((x) => x.res.error))
      body =
        '<p class="muted">The race engine could not run one of these builds.</p>';
    else {
      // vantagem em corpos sobre a mais lenta, nas mesmas corridas
      const lenVs = (a, z) => {
        const n = Math.min(a.res.finish.length, z.res.finish.length);
        let s = 0;
        for (let i = 0; i < n; i++)
          s +=
            ((z.res.finish[i][0] - a.res.finish[i][0]) * a.res.finish[i][1]) /
            2.5;
        return s / n;
      };
      const order = runs
        .slice()
        .sort((a, z) => a.res.time.median - z.res.time.median);
      const last = order[order.length - 1];
      const col = (x) => `c${sel.findIndex(({ k }) => k === x.k)}`;
      const head = order
        .map(
          (x, i) =>
            `<th><span class="lg ${col(x)}"></span>${i + 1}. ${esc(x.o.n)}</th>`,
        )
        .join("");
      const row = (label, fn) =>
        `<tr><th>${label}</th>${order.map((x) => `<td class="num">${fn(x)}</td>`).join("")}</tr>`;
      const cd = courseData(r);
      body = `<div class="tcrank">${order
        .map((x, i) => {
          const L0 = x === last ? 0 : lenVs(x, last);
          return `<div class="tcr ${i ? "" : "best"}"><b>${i + 1}</b><span class="av">${charImg(x.o.n, true)}</span><span>${esc(x.o.n)}<small class="muted">${x === last ? "last" : `+${L0.toFixed(2)} lengths`}</small></span></div>`;
        })
        .join("")}</div>
      <div class="tcscroll"><table class="tctab"><thead><tr><th></th>${head}</tr></thead><tbody>
        ${row("Time", (x) => fmtTime(x.res.time.median, 2))}
        ${row("Full spurt", (x) => `${Math.round(x.res.fullSpurt * 100)}%`)}
        ${row("HP left", (x) => Math.round(x.res.balance.median))}
        ${row("Spurt speed", (x) => `${x.f.spurt} m/s`)}
        ${row("Skill activation", (x) => `${x.f.skillChance}%`)}
        ${row("Rushed", (x) => `${Math.round(x.res.rushed * 100)}%`)}
      </tbody></table></div>
      ${
        cd
          ? courseChartHtml(r, cd, {
              speed: runs.map((x) => ({
                pts: x.res.races.typical.curve.map(([m, , v]) => [m, v]),
                cls: `cc-${col(x)}`,
              })),
              hp: runs.map((x) => ({
                pts: x.res.races.typical.curve.map(([m, h]) => [m, h]),
                cls: `cc-${col(x)}h`,
                max: x.res.maxHp,
              })),
            })
          : ""
      }`;
    }
  }
  return `<section class="panel tcmp ${foldCls(open)}" id="tcmp">${foldHead("tour-cmp", "Compare options", `${sel.length} selected`, open)}<div class="foldb"><div class="tcpicks">${picks}</div>${body}</div></section>`;
}
document.addEventListener("change", (e) => {
  const cb = e.target.closest("[data-tcmp]");
  if (!cb || !tourCmp.id) return;
  const k = +cb.dataset.tcmp;
  if (cb.checked) tourCmp.sel.add(k);
  else tourCmp.sel.delete(k);
  const el = $("#tcmp");
  if (el) el.outerHTML = tourCmpHtml(tourCmp.id);
});
