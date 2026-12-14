/* ---------- Resumo ---------- */
function currentHero() {
  const cm = CONF.cur && CM_BY_ID.get(CONF.cur);
  if (!cm) return "";
  const d = DATA[cm.id];
  const passed = statsOpen();
  const days = L.daysToFinal({ date: FINAL_DAY });
  // dias de calendário até a data (no fuso de quem vê)
  const calDays = (dt) => {
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
    return Math.round((day(dt) - day(new Date())) / 864e5);
  };
  const left = (n) =>
    n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
  // CM: começa de verdade no Round 1 (a League Selection é só a escolha da liga); antes
  // dele, quando começa; durante, a fase aberta; LoH: a final, como antes
  const ph = !isLoh(cm.id) && !CONF.manual ? pvpPhases(cm.id) : null;
  const now = ph && L.phaseNow(ph.phases);
  const start = ph && L.phaseOpen(ph.phases[1].from);
  const est = ph && ph.est ? " (estimated)" : "";
  const when = passed
    ? `Final on ${finalLabel()} · done`
    : ph && new Date() < start
      ? `Round 1 starts ${phaseWhen(ph.phases[1].from)}${est} · ${left(calDays(start))}`
      : now && now.k !== "Final"
        ? `${now.k} now · final ${phaseWhen(ph.phases[4].from)}${est}`
        : days != null
          ? `Final on ${finalLabel()} · ${days <= 0 ? "today" : days === 1 ? "tomorrow" : `${days} days left`}`
          : "Final date not set";
  const team = d
    ? L.finalTeam(d)
        .map((k) => d.team[k])
        .filter((t) => t.n)
    : [];
  const teamHtml = team.length
    ? team
        .map(
          (t) =>
            `<a class="ct ${t.ro === "Debuffer" ? "debuff" : ""}" href="#cm-${esc(cm.id)}"><span class="av">${charImg(t.n, true)}</span><b>${esc(t.n)}</b><small>${esc(t.ro)}${t.st ? ` · <span class="${stClass(t.st)}">${esc(t.st)}</span>` : ""}</small></a>`,
        )
        .join("")
    : `<a class="btn primary" href="#cm-${esc(cm.id)}" style="align-self:center;justify-self:start">Build team</a>`;
  return `<section class="curhero">
  <a class="ch-main" href="#cm-${esc(cm.id)}">
    <div class="label" style="color:var(--accent)">Current PvP</div>
    <h1><span class="cmid ${isLoh(cm.id) ? "loh" : ""}">${esc(cm.id)}</span> <span class="sc">·&nbsp;${esc(cm.sc)}</span></h1>
    <div class="ln num">${courseLine(cm)}</div>
    ${cond(cm) ? `<div class="ln">${cond(cm)}</div>` : ""}
    <div class="when"><span class="chip cur">${when}</span>${d ? resultChip(cm.id, d, " ") : ""}</div>
  </a>
  <div class="ch-team">${teamHtml}</div>
</section>`;
}

/** Chip do resultado: colocação da final (CM) ou rank da liga (LoH). */
function resultChip(id, d, before = "") {
  if (isLoh(id)) {
    const r = L.lohRank(d.ls);
    return r
      ? `${before}<span class="chip lr ${tierClass(r)}">${esc(r)}</span>`
      : "";
  }
  return d.pl
    ? `${before}<span class="chip ${plClass(d.pl)}">${esc(d.pl)}</span>`
    : "";
}
const tierClass = (rank) => "t-" + rank.split(" ")[0].toLowerCase();

/* ---------- rankings (top 5 no Resumo, lista completa em página própria) ---------- */
const TOP = 5;
const RANKINGS = {
  "rank-aces": { title: "Umas (Ace)", key: "aces" },
  "rank-cards": { title: "Most Used Cards", key: "cards" },
  "rank-borrowed": {
    title: "Most Borrowed Cards",
    key: "borrow",
    pink: true,
  },
  "rank-parents": { title: "Most Used Parents", key: "parents" },
  "rank-grandparents": {
    title: "Most Used Grandparents",
    key: "grandparents",
  },
  "rank-winners": { title: "Final Winners", key: "winners" },
  "rank-titles": { title: "Character Titles", key: "titles" },
};
/** Estatísticas de um tipo de PvP: "cm" ou "loh". */
const statsFor = (mode) =>
  L.computeStats(
    CAT.cms,
    DATA,
    (id) => counted(id) && isLoh(id) === (mode === "loh"),
  );
/** Aba aberta no Resumo: começa no tipo do Current PvP. */
let sumTab = CONF.cur && isLoh(CONF.cur) ? "loh" : "cm";

/** Vitórias (finais em 1st) por distância, com quantas finais foram registradas. */
/** Barras de vitórias (finais em 1st): [[nome, { wins, finals }]], com quantas finais houve. */
function winBars(rows) {
  if (!rows.some(([, b]) => b))
    return '<p class="empty">Nothing recorded yet.</p>';
  const max = Math.max(1, ...rows.map(([, b]) => (b ? b.wins : 0)));
  return `<div class="bars wrbars">${rows
    .map(
      ([k, b]) =>
        `<div class="bar"><span>${esc(k)}</span><span class="t"><i style="width:${b ? (b.wins / max) * 100 : 0}%"></i></span><b class="num">${b ? b.wins : "–"}</b><small>${b ? `of ${b.finals} final${b.finals > 1 ? "s" : ""}` : ""}</small></div>`,
    )
    .join("")}</div>`;
}
const DIST_KEYS = [
  "Turf Sprint",
  "Turf Mile",
  "Turf Medium",
  "Turf Long",
  "Dirt Mile",
  "Dirt Medium",
];

function panelHead(id, total, mode = "cm") {
  const r = RANKINGS[id];
  const more =
    total > TOP
      ? `<a class="more" href="#${id}${mode === "loh" ? "~loh" : ""}">See all (${total}) →</a>`
      : "";
  return `<div class="phead"><div class="label"${r.pink ? ' style="color:var(--pink)"' : ""}>${r.title}</div>${more}</div>`;
}

function aceGrid(entries, start = 0) {
  return `<div class="aces">${entries
    .map(
      ([k, n], i) =>
        `<div class="ace"><span class="av">${charImg(k, true)}<b class="num">${n}</b>${start ? `<i class="rk">${start + i}</i>` : ""}</span><span>${esc(k)}</span></div>`,
    )
    .join("")}</div>`;
}

function viewRanking(id, mode = "cm") {
  setNav("resumo");
  sumTab = mode;
  const r = RANKINGS[id];
  const list = statsFor(mode)[r.key];
  const body = !list.length
    ? '<p class="empty">Nothing recorded yet.</p>'
    : ["aces", "parents", "grandparents", "winners", "titles"].includes(r.key)
      ? aceGrid(list, 1)
      : podium(list, r.key === "borrow", true);
  $("#app").innerHTML = `
<section class="lhead"><h1${r.pink ? ' style="color:var(--pink)"' : ""}>${r.title}</h1><span class="chip">${list.length}</span><span class="chip ${mode === "loh" ? "lohk" : ""}">${mode === "loh" ? "LoH" : "CM"}</span></section>
<section class="panel">${body}</section>`;
}

function podium(entries, borrowed, wrap = false) {
  if (!entries.length) return '<p class="empty">Nothing recorded yet.</p>';
  return `<div class="podium${wrap ? " wrap" : ""}">${entries
    .map(([k, n], i) => {
      const c = CARD.get(k);
      // posição só na lista completa (como as Umas); no Summary, sem número
      return `<div class="pc ${borrowed ? "borrow" : ""}"><div class="art">${cardImg(k)}${wrap ? `<span class="rk">${i + 1}</span>` : ""}<span class="ct num">${n}×</span></div><div class="nm">${esc(c ? c.n : k.split("\n")[0])}${c ? `<small>${esc(c.t)}</small>` : ""}</div></div>`;
    })
    .join("")}</div>`;
}

/** Painel do League of Heroes no Resumo (separado das finais dos CMs). */
function lohSummaryHtml(s) {
  const L2 = s.loh;
  if (!L2.length) return "";
  const scored = L2.filter((x) => x.ls != null);
  const best = scored.reduce((a, x) => (!a || x.ls > a.ls ? x : a), null);
  const avg = scored.length
    ? Math.round(scored.reduce((a, x) => a + x.ls, 0) / scored.length)
    : null;
  const wrs = L2.filter((x) => x.wr != null);
  const avgWr = wrs.length
    ? wrs.reduce((a, x) => a + x.wr, 0) / wrs.length
    : null;
  const ex = L2.filter((x) => x.ex).length;
  const n = (v) => v.toLocaleString("en-US");
  return `<section class="panel lohsum">
  <div class="label" style="color:var(--loh)">League of Heroes</div>
  <div class="facts">
    <div><span class="label">Best rank</span><b class="num">${best ? `<span class="chip lr ${tierClass(best.rank)}">${esc(best.rank)}</span>` : "–"}</b>${best ? `<a href="#cm-${esc(best.id)}">${esc(best.id)} · ${n(best.ls)}</a>` : ""}</div>
    <div><span class="label">Average score</span><b class="num">${avg != null ? n(avg) : "–"}</b><small>${scored.length} LoH${scored.length === 1 ? "" : "s"}</small></div>
    <div><span class="label">Average WR</span><b class="num">${avgWr != null ? pct(avgWr) : "–"}</b></div>
    <div><span class="label">Extra Stage</span><b class="num">${ex}</b><small>of ${L2.length}</small></div>
  </div>
  <div class="lohlist">${L2.map(
    (x) =>
      `<a href="#cm-${esc(x.id)}"><b>${esc(x.id)}</b>${x.rank ? `<span class="chip lr ${tierClass(x.rank)}">${esc(x.rank)}</span>` : ""}${x.ls != null ? `<span class="num">${n(x.ls)}</span>` : ""}${x.ex ? '<span class="chip exs">Extra Stage</span>' : ""}</a>`,
  ).join("")}</div>
</section>`;
}

/** Barras de estilo (Ace ou vencedoras). */
function styleBars(map) {
  const max = Math.max(1, ...Object.values(map));
  return `<div class="bars">${STYLES.map((st) => {
    const n = map[st] || 0;
    return `<div class="bar ${stClass(st)}"><span>${st}</span><span class="t"><i style="width:${(n / max) * 100}%"></i></span><b class="num">${n}</b></div>`;
  }).join("")}</div>`;
}

/** Rankings comuns às duas abas: Umas, estilo, cartas, emprestadas, pais e avós. */
function sharedRankings(s, mode) {
  const none = '<p class="empty">Nothing recorded yet.</p>';
  return `<section class="row2">
  <div class="panel">${panelHead("rank-aces", s.aces.length, mode)}
    ${s.aces.length ? aceGrid(s.aces.slice(0, TOP)) : none}
  </div>
  <div class="panel"><div class="label">Style (Ace)</div>${styleBars(s.styles)}</div>
</section>
${compareStatsHtml(mode)}
${mode === "cm" ? cmWinnersHtml(s) : lohTitlesHtml(s)}
${mode === "cm" ? `<section class="panel"><div class="label">Wins by scenario</div>${winBars(s.byScenario.map((r) => [r.sc, r]))}</section>` : ""}
<section class="panel">${panelHead("rank-cards", s.cards.length, mode)}${podium(s.cards.slice(0, TOP), false)}</section>
<section class="panel">${panelHead("rank-borrowed", s.borrow.length, mode)}${podium(s.borrow.slice(0, TOP), true)}</section>
<section class="row2 even">
  <div class="panel">${panelHead("rank-parents", s.parents.length, mode)}
    ${s.parents.length ? aceGrid(s.parents.slice(0, TOP)) : none}
  </div>
  <div class="panel">${panelHead("rank-grandparents", s.grandparents.length, mode)}
    ${s.grandparents.length ? aceGrid(s.grandparents.slice(0, TOP)) : none}
  </div>
</section>`;
}

function cmWinnersHtml(s) {
  return `<section class="row2">
  <div class="panel">${panelHead("rank-winners", s.winners.length)}
    ${s.winners.length ? aceGrid(s.winners.slice(0, TOP)) : `<p class="empty">${s.pl["1st"] ? "Mark which Uma won the final on your 1st place PvPs." : "Nothing recorded yet."}</p>`}
    ${s.winners.length && s.winsTagged < s.pl["1st"] ? `<p class="note">${s.winsTagged} of ${s.pl["1st"]} wins with the winning Uma marked.</p>` : ""}
  </div>
  <div class="panel"><div class="label">Winning style</div>${styleBars(s.winStyles)}</div>
</section>`;
}

function lohTitlesHtml(s) {
  return `<section class="panel">${panelHead("rank-titles", s.titles.length, "loh")}
    ${s.titles.length ? aceGrid(s.titles.slice(0, TOP)) : '<p class="empty">Pick the Uma that got the character title on each LoH.</p>'}
  </section>`;
}

function cmTabHtml(s) {
  const empty = s.tot === 0 && !s.aces.length && !s.scores.length;
  // sem nada registrado: só o aviso, sem os painéis vazios
  if (empty)
    return `<div class="banner"><p>No CM results recorded yet. Open a CM, build your team and set your placement to see stats here.</p><a class="btn primary" href="#cms">See PvPs</a></div>`;
  return `<section class="hero">
  <div class="panel perf">
    <div class="label">Placed · Win rate</div>
    <div class="wr"><b class="num">${pct(s.wr)}</b><span>${s.pl["1st"]} 1st / ${s.tot} finals</span></div>
    <div class="medals">${PLACES.map((p) => `<div class="medal"><b class="num">${s.pl[p]}</b><span class="chip ${plClass(p)}">${p}</span></div>`).join("")}</div>
    <div class="facts">
      <div><span class="label">Average WR</span><b class="num">${s.scores.length ? pct(s.avg) : "–"}</b></div>
      <div><span class="label">Best WR</span><b class="num">${s.best ? pct(s.best.sc) : "–"}</b>${s.best ? `<a href="#cm-${esc(s.best.id)}">${esc(s.best.id)}</a>` : ""}</div>
      <div><span class="label">Worst WR</span><b class="num">${s.worst ? pct(s.worst.sc) : "–"}</b>${s.worst ? `<a href="#cm-${esc(s.worst.id)}">${esc(s.worst.id)}</a>` : ""}</div>
    </div>
  </div>
  <div class="panel"><div class="label">Wins by distance</div>
    ${winBars(DIST_KEYS.map((k) => [k, s.byDist[k]]))}
  </div>
</section>
${sharedRankings(s, "cm")}`;
}

/**
 * Comparações do histórico, no meio dos rankings: com e sem debuffer e a combinação de
 * estilos das Aces. Linhas com menos de 3 PvPs ficam apagadas (pouco dado para comparar).
 */
function compareStatsHtml(mode) {
  const ins = L.insights(
    CAT.cms,
    DATA,
    (id) => counted(id) && isLoh(id) === (mode === "loh"),
  );
  if (ins.n < 2) return "";
  const loh = mode === "loh";
  const table = (title, rows) =>
    `<div class="panel mstat"><div class="label">${title}</div><table><thead><tr><th></th><th>PvPs</th><th>WR</th><th>${loh ? "Score" : "Won"}</th></tr></thead><tbody>${rows
      .map(
        (r) =>
          `<tr class="${r.n < 3 ? "few" : ""}" ${r.n < 3 ? 'title="Few PvPs: not enough to compare"' : ""}><th>${esc(r.k)}</th><td class="num">${r.n}</td><td class="num">${pct(r.wr)}</td><td class="num">${loh ? (r.ls != null ? Math.round(r.ls).toLocaleString("en") : "–") : r.won != null ? pct(r.won) : "–"}</td></tr>`,
      )
      .join("")}</tbody></table></div>`;
  return `<section class="row2 even">
  ${table("Debuffer", ins.debuffer)}
  ${table("Ace styles", ins.mix)}
</section>`;
}

function lohTabHtml(s) {
  const empty = !s.loh.length && !s.aces.length;
  if (empty)
    return `<div class="banner"><p>No LoH recorded yet. Open a League of Heroes, build your team and enter your League Score to see stats here.</p><a class="btn primary" href="#cms">See PvPs</a></div>`;
  return `${lohSummaryHtml(s)}
${sharedRankings(s, "loh")}`;
}

function viewResumo() {
  setNav("resumo");
  const s = statsFor(sumTab);
  const tabs = `<nav class="seg sumtabs" aria-label="Summary sections"><button type="button" class="tog" data-sum="cm" aria-pressed="${sumTab === "cm"}">Champions Meeting</button><button type="button" class="tog" data-sum="loh" aria-pressed="${sumTab === "loh"}">League of Heroes</button></nav>`;
  $("#app").innerHTML = `
${currentHero()}
${tabs}
${sumTab === "loh" ? lohTabHtml(s) : cmTabHtml(s)}`;
  document.querySelectorAll("[data-sum]").forEach((b) =>
    b.addEventListener("click", () => {
      sumTab = b.dataset.sum;
      viewResumo();
    }),
  );
}
