/* ---------- página de um PvP ---------- */
const ROUND_LABELS = [
  "Round 1 · Day 1",
  "Round 1 · Day 2",
  "Round 2 · Day 1",
  "Round 2 · Day 2",
];
/** " · 52 / 65 wins" com o que já foi preenchido nos rounds. */
const raceCount = (rat) => {
  const { wins, races } = L.roundTotals(rat);
  return races ? ` · ${wins} / ${races} wins` : "";
};
const umaWr = (t, total) =>
  t.w != null && (t.r || total) ? pct(t.w / (t.r || total)) : "–";
/** Rótulo da Uma k: 1–3 principais, depois "Extra 1", "Extra 2"… */
const umaLabel = (k) =>
  pickerPvp && pickerPvp.tour
    ? k
      ? "Option"
      : "Uma"
    : k < L.TEAM_SIZE
      ? `Uma ${k + 1}`
      : `Extra ${k - L.TEAM_SIZE + 1}`;

function currentNote(id) {
  if (phase(id) !== "current") return "";
  return `<div class="banner sched"><p><b>Current PvP.</b> ${statsOpen() ? "The final is over and this PvP now counts in the stats." : `It counts in the stats from the day after the final${FINAL_DAY ? ` (${fmtDate(FINAL_DAY)})` : ""}${CONF.est ? ` (estimated date, plus ${L.MARGIN_DAYS} days of margin)` : ""}.`}</p></div>`;
}

function pvpHead(cm, sub = "") {
  const prev = CAT.cms[cm.i - 1];
  const next = CAT.cms[cm.i + 1];
  const meta = [
    cm.tr,
    cm.m ? `${cm.m}m` : "",
    cm.su,
    distOf(cm),
    cm.dir,
    cm.se,
    cm.we,
    cm.gr,
  ]
    .filter(Boolean)
    .map(condChip)
    .join("");
  const nav = sub
    ? ""
    : `<div class="nav2 arrs">${prev ? `<a class="back arr" href="#cm-${esc(prev.id)}" title="${esc(prev.id)}" aria-label="Previous: ${esc(prev.id)}">←</a>` : ""}${next ? `<a class="back arr" href="#cm-${esc(next.id)}" title="${esc(next.id)}" aria-label="Next: ${esc(next.id)}">→</a>` : ""}</div>`;
  const share = sub
    ? ""
    : `<button class="btn primary sharebtn" id="share" type="button" title="Make an image of this team to share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg><span>Share image</span></button>`;
  return `<section class="cmhead">
  <div class="ttl"><div class="label">${esc(cm.sc)}${cm.nm ? " · " + esc(cm.nm) : ""}</div><h1><a class="cmid ${isLoh(cm.id) ? "loh" : ""}" href="#cm-${esc(cm.id)}">${esc(cm.id)}</a>${sub}</h1></div>
  ${share}
  <div class="meta">${meta}</div>
  ${nav}
</section>`;
}

/**
 * Resumo dos parents como no jogo: cada parent maior, com os dois avós
 * menores ao lado, ligados a ele por uma linha.
 * Ordem em `p`: P1, GP1.1, GP1.2, P2, GP2.1, GP2.2.
 */
function parentsSummary(p) {
  const face = (name, cls, label) =>
    `<span class="${cls} ${name ? "" : "off"}" title="${esc(label + (name ? ": " + name : ""))}">${name ? charImg(name) : ""}</span>`;
  const group = (i, n) =>
    `<span class="pg pg${n}">${face(p[i], "p", "P" + n)}<span class="gps">${face(p[i + 1], "g", `GP${n}.1`)}${face(p[i + 2], "g", `GP${n}.2`)}</span></span>`;
  return `<span class="pgroups">${group(0, 1)}${group(3, 2)}</span>`;
}

/** Card resumido de uma Uma na página do PvP; clicar abre a página dela. */
function umaCardHtml(cmId, t, k) {
  const total = L.pvpRaces(DATA[cmId], cmId);
  const href = `#uma-${esc(cmId)}-${k + 1}`;
  if (!t.n)
    return `<a class="panel umacard empty" href="${href}"><span class="plus">+</span><span>Choose ${umaLabel(k)}</span></a>`;
  const mini = (items, img, borrowedAt = -1) =>
    items
      .map(
        (x, j) =>
          `<span class="m ${j === borrowedAt ? "borrow" : ""} ${x ? "" : "off"}">${x ? img(x) : ""}</span>`,
      )
      .join("");
  const won = L.finalWinner(DATA[cmId], cmId) === t;
  return `<a class="panel umacard ${t.ro === "Debuffer" ? "debuff" : ""} ${won ? "won" : ""}" href="${href}" title="Open ${esc(t.n)}">
  <span class="art">${charImg(t.n, true)}${won ? '<span class="crown" title="Won the final">🏆</span>' : ""}</span>
  <span class="info">
    <b class="nm">${esc(t.n)}</b>
    <span class="tags"><span class="chip ${t.ro === "Debuffer" ? "deb" : "ace"}">${esc(t.ro)}</span>${t.st ? `<span class="chip ${stClass(t.st)}">${esc(t.st)}</span>` : ""}</span>
    <span class="wrbox"><span class="label">WR</span><b class="num">${umaWr(t, total)}</b><small>${t.w != null ? `${t.w} / ${t.r || total || "?"} wins` : t.r ? `${t.r} races` : "no wins"}</small></span>
    ${cardRatingHtml(t)}
  </span>
  <span class="minis">
    ${miniBuildHtml(t, CM_BY_ID.get(cmId))}<span class="label">Parents</span>${parentsSummary(t.p)}
    <span class="label">Deck</span><span class="mrow deckrow">${mini(t.d, cardImg, L.BORROWED_SLOT)}</span>
  </span>
</a>`;
}

/** Resultado do LoH: League Score (dá o rank), corridas, Extra Stage e título. */
function lohResultHtml(d) {
  const rank = L.lohRank(d.ls);
  const next = L.LOH_RANKS.find(([, min]) => d.ls != null && min > d.ls);
  const team = d.team.filter((t) => t.n);
  const wins = L.teamWins(d);
  return `<section class="result loh">
  <div class="panel"><div class="label">League</div>
    <div class="lohrow">
      <label class="lsbox">League Score<input id="ls" type="number" min="0" step="10" inputmode="numeric" value="${d.ls ?? ""}" placeholder="e.g. 31240"></label>
      <div class="rankbox"><span class="label">Rank</span><b id="lrank" class="chip lr ${rank ? tierClass(rank) : "none"}">${rank ? esc(rank) : "–"}</b><small id="lnext">${next ? `${(next[1] - d.ls).toLocaleString("en-US")} to ${next[0]}` : rank ? "Top rank" : "Rank comes from the score"}</small></div>
    </div>
    <button type="button" class="extog" id="ex" aria-pressed="${d.ex}"><span class="dot"></span>Reached the Extra Stage <small>(top 96)</small></button>
    ${
      team.length
        ? `<div class="wonby"><div class="label">Character title</div>
    <div class="wonpick" role="group" aria-label="Uma that got the character title">${team
      .map(
        (t) =>
          `<button type="button" data-ti="${esc(t.n)}" aria-pressed="${d.ti === t.n}" title="${esc(t.n)}"><span class="av">${charImg(t.n, true)}</span><span class="nm">${esc(t.n)}</span></button>`,
      )
      .join("")}</div></div>`
        : ""
    }
  </div>
  <div class="panel"><div class="label">Races</div>
    <label class="rcbox">Races in the Main Stage<input id="rc" type="number" min="1" max="${L.LOH_MAX_RACES}" inputmode="numeric" value="${d.rc ?? ""}" placeholder="up to ${L.LOH_MAX_RACES}"></label>
    <div class="score"><b class="num" id="lwr">${d.rc ? pct(L.lohWr(d)) : "–"}</b><span style="color:var(--muted)">WR total<span id="lwr-n">${d.rc ? ` · ${wins} / ${d.rc} wins` : wins ? ` · ${wins} wins` : ""}</span></span></div>
  </div>
</section>`;
}

function bindLohResult(id, d) {
  const ls = $("#ls");
  ls.addEventListener("input", () => {
    const v = parseInt(ls.value, 10);
    d.ls = v >= 0 ? v : null;
    save();
    const r = L.lohRank(d.ls);
    const next = L.LOH_RANKS.find(([, min]) => d.ls != null && min > d.ls);
    const b = $("#lrank");
    b.className = `chip lr ${r ? tierClass(r) : "none"}`;
    b.textContent = r || "–";
    $("#lnext").textContent = next
      ? `${(next[1] - d.ls).toLocaleString("en-US")} to ${next[0]}`
      : r
        ? "Top rank"
        : "Rank comes from the score";
  });
  const rc = $("#rc");
  rc.addEventListener("input", () => {
    const v = parseInt(rc.value, 10);
    d.rc = v > 0 ? v : null;
    save();
    const wins = L.teamWins(d);
    $("#lwr").textContent = d.rc ? pct(L.lohWr(d)) : "–";
    $("#lwr-n").textContent = d.rc
      ? ` · ${wins} / ${d.rc} wins`
      : wins
        ? ` · ${wins} wins`
        : "";
  });
  $("#ex").addEventListener("click", () => {
    d.ex = !d.ex;
    save();
    $("#ex").setAttribute("aria-pressed", d.ex);
    // o título do time em destaque muda com a Extra Stage
    const fl = document.querySelector(".fthead .label");
    if (fl) fl.textContent = d.ex ? "Extra Stage team" : "Main team";
  });
  document.querySelectorAll("[data-ti]").forEach((b) =>
    b.addEventListener("click", () => {
      d.ti = d.ti === b.dataset.ti ? null : b.dataset.ti;
      save();
      viewCM(id);
    }),
  );
}

/** Com 1st marcado: escolher qual Uma do time venceu a final. */
function winnerPicker(d, id) {
  if (d.pl !== "1st" || isLoh(id)) return "";
  // com o time da final escolhido, só ele; senão, todas as Umas do PvP
  const team = (d.ft ? L.finalTeam(d).map((k) => d.team[k]) : d.team).filter(
    (t) => t.n,
  );
  if (!team.length)
    return '<p class="wonby-hint">Build your team to pick the Uma that won the final.</p>';
  const cur = L.finalWinner(d, id);
  return `<div class="wonby"><div class="label">Won by</div>
    <div class="wonpick" role="group" aria-label="Uma that won the final">${team
      .map(
        (t) =>
          `<button type="button" data-fw="${esc(t.n)}" aria-pressed="${cur === t}" title="${esc(t.n)}"><span class="av">${charImg(t.n, true)}</span><span class="nm">${esc(t.n)}</span></button>`,
      )
      .join("")}</div></div>`;
}

/** Umas trocadas durante o PvP: cards menores, abaixo das 3 principais. */
/** Nome do time em destaque: a final no CM; no LoH, o da Extra Stage ou o principal. */
const finalTitle = (id, d) =>
  !isLoh(id) ? "Final team" : d.ex ? "Extra Stage team" : "Main team";
/** Time em destaque: as 3 Umas dos cards principais e da imagem (só com mais de 3 Umas). */
function finalHeadHtml(id, d) {
  if (d.team.filter((t) => t.n).length <= L.TEAM_SIZE) return "";
  return `<div class="fthead"><div class="label">${finalTitle(id, d)}</div><button type="button" class="btn" id="ft-edit">Choose</button></div>`;
}
function finalTeamPicker(id, d) {
  let dlg = $("#ftpick");
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "ftpick";
    dlg.setAttribute("aria-labelledby", "ftpick-title");
    document.body.append(dlg);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  }
  let sel = L.finalTeam(d).slice();
  const draw = () => {
    dlg.innerHTML = `<div class="vpvhead"><div><h2 id="ftpick-title">${finalTitle(id, d)}</h2><small class="muted">${!isLoh(id) ? "Pick the 3 Umas that ran the final." : d.ex ? "Pick the 3 Umas that ran the Extra Stage." : "Pick the 3 Umas to show first."}</small></div><button type="button" class="btn" data-ft="close" aria-label="Close">×</button></div>
    <div class="ftlist">${d.team
      .map((t, k) =>
        t.n
          ? `<button type="button" class="ftuma" data-k="${k}" aria-pressed="${sel.includes(k)}"><span class="av">${charImg(t.n, true)}</span><b>${esc(t.n)}</b><small>${esc(t.ro)}${t.st ? ` · <span class="${stClass(t.st)}">${esc(t.st)}</span>` : ""}</small>${sel.includes(k) ? `<span class="ftn">${sel.indexOf(k) + 1}</span>` : ""}</button>`
          : "",
      )
      .join("")}</div>
    <div class="vpvact"><button type="button" class="btn" data-ft="reset">Main 3</button><button type="button" class="btn primary" data-ft="save" ${sel.length === L.TEAM_SIZE ? "" : "disabled"}>Save</button></div>`;
    dlg.querySelectorAll("[data-k]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = +b.dataset.k;
        if (sel.includes(k)) sel = sel.filter((x) => x !== k);
        else if (sel.length < L.TEAM_SIZE) sel.push(k);
        draw();
      }),
    );
    dlg.querySelectorAll("[data-ft]").forEach((b) =>
      b.addEventListener("click", () => {
        const a = b.dataset.ft;
        if (a === "close") return dlg.close();
        d.ft = a === "reset" ? null : sel.slice();
        dlg.close();
        save();
        viewCM(id);
      }),
    );
  };
  draw();
  dlg.showModal();
}
function extrasHtml(id, d) {
  const others = L.otherUmas(d);
  const room = d.team.length < L.MAX_TEAM;
  return `<section class="extras">
  <div class="exhead">${d.ft ? `<div class="label">Other Umas</div><small>Not in the ${isLoh(id) && d.ex ? "Extra Stage team" : finalTitle(id, d).toLowerCase()}.</small>` : `<div class="label">Extra Umas</div><small>Umas you swapped in during this PvP. They count in the rankings with ${L.EXTRA_MIN_RACES}+ races.</small>`}</div>
  ${others.length ? `<div class="umacards">${others.map((k) => umaCardHtml(id, d.team[k], k)).join("")}</div>` : ""}
  ${room ? `<button type="button" class="btn" id="add-uma">+ Add Uma</button>` : ""}
</section>`;
}

/**
 * Cartas mais usadas no top do JP (meta.js) para o estilo da Uma, para
 * aparecerem primeiro no seletor como "Rec". Uma sem estilo vê as de todos.
 */
const recCardIds = (id, style) => {
  const ids = [];
  const decks = (META[id] && META[id].decks) || {};
  for (const [st, d] of Object.entries(decks))
    if (!style || st === style)
      ids.push(
        ...d.cards.filter((c) => c.use >= META_CARD_MIN).map((c) => c.id),
      );
  return new Set(ids);
};

/** Painel "JP meta": o que o top do ranking do JP usou neste LoH (meta.js). */
function metaHtml(id) {
  const m = META[id];
  if (!m) return "";
  const p = (x) => `${Math.round(x)}%`;
  const stName = (st) => `<span class="${stClass(st)}">${esc(st)}</span>`;
  const base = (n) => n.replace(/\s*\(.*\)$/, "");
  const umaArt = (u) =>
    charImg(u.site ? u.n : CHAR.has(base(u.n)) ? base(u.n) : u.n, true);
  const date = m.date.split("-").reverse().join("/");
  // fonte: BWIKI (top 300 completo) ou nota de 集計 do note.com (só as Umas mais usadas
  // têm cartas e skills, então decks e skills são das Umas mais usadas)
  const src =
    m.src === "note"
      ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">note.com (shiny_broom942)</a>`
      : `<a href="https://wiki.biligame.com/umamusume/LOH-${esc(m.date.replace(/-/g, "."))}" target="_blank" rel="noopener">BWIKI</a>`;
  const styles = m.styles
    .map(
      (s) =>
        `<div class="bar ${stClass(s.st)}"><span>${esc(s.st)}</span><span class="t"><i style="width:${s.use}%"></i></span><b class="num">${p(s.use)}</b><small>1st ${p(s.win)}</small></div>`,
    )
    .join("");
  const combos = m.combos
    .map(
      (c) =>
        `<li><span>${c.st.map(stName).join(" · ")}</span><b class="num">${p(c.use)}</b></li>`,
    )
    .join("");
  const umas = m.umas
    .map(
      (u) =>
        `<div class="mu ${u.site ? "" : "jp"}" title="${esc(u.n)}${u.site ? "" : " — not on the site yet (JP only)"}"><span class="av">${umaArt(u)}${u.site ? "" : '<i class="jpb">JP</i>'}</span><b>${esc(u.n)}</b><small>${stName(u.st)}</small><small class="num">${p(u.use)} · 1st ${p(u.win)}</small></div>`,
    )
    .join("");
  const typeIcon = (t) =>
    `<img src="icons/ui/${esc(t.toLowerCase())}.webp" alt="${esc(t)}" title="${esc(t)}">`;
  const decks = Object.entries(m.decks)
    .map(([st, d]) => {
      const icons = (t) =>
        t.map(([ty, k]) => Array(k).fill(typeIcon(ty)).join("")).join("");
      // fonte sem o deck de cada time (note.com): estrutura estimada pelo uso das cartas
      const est = d.structs.length
        ? []
        : L.estimateStruct(d.cards, (cid) => {
            const c = CARD_BY_ID.get(String(cid));
            return c && c.ty;
          });
      const structs = est.length
        ? `<li class="estli" title="Estimated from card usage: this source has the % of each card, not each team's deck"><span class="ico">${icons(est)}</span><small class="est">typical deck (est.) · avg per deck: ${est.map(([ty, , a]) => `${esc(ty)} ${a}`).join(" · ")}</small></li>`
        : d.structs
            .map(
              (x) =>
                `<li><span class="ico">${icons(x.t)}</span><b class="num">${p(x.use)}</b></li>`,
            )
            .join("");
      const cards = d.cards
        .map((c) => {
          const card = CARD_BY_ID.get(String(c.id));
          return card
            ? `<span class="rcard" title="${esc(card.n + " – " + card.t)}">${cardImg(card.k)}<small class="num">${p(c.use)}</small></span>`
            : "";
        })
        .join("");
      const s = d.stats;
      const avg = s
        ? ` · avg ${s.spd} / ${s.sta} / ${s.pow} / ${s.gut} / ${s.wiz}`
        : "";
      return `<div class="md"><div class="rhead"><b class="${stClass(st)}">${esc(st)}</b><span>${d.n} Umas${avg}</span></div>
      <ul class="mstructs">${structs}</ul>
      <div class="mcards">${cards}</div></div>`;
    })
    .join("");
  const skills = m.skills
    .map(
      (k) => `<li><span>${esc(k.n)}</span><b class="num">${p(k.use)}</b></li>`,
    )
    .join("");
  return `<section class="panel jpmeta">
  <div class="phead"><div class="label">JP meta · top ${m.teams} teams</div><small class="msrc">LoH JP ${esc(date)} · data: ${src}</small></div>
  <div class="mgrid">
    <div><div class="sublabel">Styles · 1st rate</div><div class="bars wrbars">${styles}</div></div>
    <div><div class="sublabel">Team comps</div><ul class="mlist">${combos}</ul></div>
  </div>
  <div class="sublabel">Most used Umas</div>
  <div class="mumas">${umas}</div>
  <div class="sublabel">Decks by style · stats avg Spd / Sta / Pow / Guts / Wit</div>
  <div class="mdecks">${decks}</div>
  <div class="sublabel">Most common skills</div>
  <ul class="mlist mskills">${skills}</ul>
  <p class="mnote">${m.partial ? "Decks and skills come from the most used Umas only. " : ""}Data from the JP server, years before the global. Some Umas and cards may not be out on global yet (marked JP).</p>
</section>`;
}

let pvpTab = { id: null, tab: "course" }; // aba aberta na página do PvP
// última aba aberta em cada PvP (fica no navegador)
const pvpTabOf = new Map(
  (() => {
    try {
      return Object.entries(
        JSON.parse(localStorage.getItem("cmcomps:pvptab") || "{}"),
      );
    } catch {
      return [];
    }
  })(),
);
function viewCM(id) {
  setNav("cms");
  const cm = CM_BY_ID.get(id);
  const d = record(id);
  const total = L.ratingScore(d.rat);
  // abas: "Course" (página inicial) | "My team" | "JP meta" (quando houver)
  const extra = metaHtml(id);
  // abre no Overview; volta em outra aba só se ela foi a última aberta neste PvP
  if (pvpTab.id !== id) pvpTab = { id, tab: pvpTabOf.get(id) || "course" };
  // replays: só nos CMs (LoH tem outro formato de sala)
  const rp = !isLoh(id);
  const tab =
    (pvpTab.tab === "meta" && !extra) || (pvpTab.tab === "replays" && !rp)
      ? "team"
      : pvpTab.tab;
  const resOpen = foldOpen("pvp-result");
  const tabs = `<nav class="seg pvptabs" aria-label="PvP sections"><button type="button" class="tog" data-tab="course" aria-pressed="${tab === "course"}">Overview</button><button type="button" class="tog" data-tab="team" aria-pressed="${tab === "team"}">My team</button>${extra ? `<button type="button" class="tog" data-tab="meta" aria-pressed="${tab === "meta"}">JP meta</button>` : ""}${rp ? `<button type="button" class="tog" data-tab="replays" aria-pressed="${tab === "replays"}">Replays</button>` : ""}</nav>`;
  $("#app").innerHTML = `
${pvpHead(cm)}
${currentNote(id)}
${tabs}
<div data-pane="course" ${tab === "course" ? "" : "hidden"}>${courseOverviewHtml(cm)}</div>
<div data-pane="team" ${tab === "team" ? "" : "hidden"}>
${finalHeadHtml(id, d)}
<section class="umacards">${L.finalTeam(d)
    .map((k) => umaCardHtml(id, d.team[k], k))
    .join("")}</section>
${extrasHtml(id, d)}
${
  isLoh(id)
    ? lohResultHtml(d)
    : `<section class="${foldCls(resOpen)} resfold">${foldHead(
        "pvp-result",
        "Result",
        [d.pl, total ? `${pct(total)} WR` : ""].filter(Boolean).join(" · ") ||
          "Not set",
        resOpen,
      )}<div class="foldb result">
  <div class="panel"><div class="label">Final</div>
    <div class="places" role="group" aria-label="Final">${[...PLACES, ""].map((p) => `<button type="button" class="p-${p ? p.replace(" ", "") : "none"}" data-pl="${p}" aria-pressed="${d.pl === p}">${p || "No result"}</button>`).join("")}</div>
    ${winnerPicker(d, id)}
  </div>
  <div class="panel"><div class="label">Rounds</div>
    <div class="rounds">${d.rat
      .map(
        (
          r,
          k,
        ) => `<label class="day"><span class="label">${ROUND_LABELS[k]}</span>
        <input id="rat-${k}" autocomplete="off" value="${esc(r)}" class="${L.isValidRound(r) ? "" : "bad"}">
        <span class="num dwr" id="dwr-${k}">${r && L.isValidRound(r) ? pct(L.ratingScore([r])) : ""}</span></label>`,
      )
      .join("")}</div>
    <div class="score"><b class="num" id="score">${total ? pct(total) : "–"}</b><span style="color:var(--muted)">WR total<span id="score-n">${raceCount(d.rat)}</span></span></div>
  </div>
</div></section>`
}
</div>
${extra ? `<div data-pane="meta" ${tab === "meta" ? "" : "hidden"}>${extra}</div>` : ""}
${rp ? `<div data-pane="replays" ${tab === "replays" ? "" : "hidden"}>${replaysHtml(id)}</div>` : ""}`;
  document.querySelectorAll(".pvptabs [data-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      const v = b.dataset.tab;
      pvpTab.tab = v;
      pvpTabOf.set(id, v);
      try {
        localStorage.setItem(
          "cmcomps:pvptab",
          JSON.stringify(Object.fromEntries(pvpTabOf)),
        );
      } catch {
        /* sem armazenamento: vale só nesta sessão */
      }
      document
        .querySelectorAll(".pvptabs [data-tab]")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      document
        .querySelectorAll("[data-pane]")
        .forEach((x) => (x.hidden = x.dataset.pane !== v));
    }),
  );

  if (rp) bindReplays(id);
  $("#share").addEventListener("click", () => openShare(id));
  const fte = $("#ft-edit");
  if (fte) fte.addEventListener("click", () => finalTeamPicker(id, d));
  const add = $("#add-uma");
  if (add)
    add.addEventListener("click", () => {
      d.team.push(L.blankUma());
      location.hash = `uma-${id}-${d.team.length}`;
    });
  document.querySelectorAll("[data-pl]").forEach((b) =>
    b.addEventListener("click", () => {
      d.pl = b.dataset.pl;
      save();
      viewCM(id);
    }),
  );
  document.querySelectorAll("[data-fw]").forEach((b) =>
    b.addEventListener("click", () => {
      // clicar de novo na mesma Uma desmarca
      d.fw = d.fw === b.dataset.fw ? null : b.dataset.fw;
      save();
      viewCM(id);
    }),
  );
  if (isLoh(id)) bindLohResult(id, d);
  else
    d.rat.forEach((_, k) => {
      const input = $("#rat-" + k);
      input.addEventListener("input", () => {
        const v = input.value.trim();
        const ok = L.isValidRound(v);
        input.classList.toggle("bad", !ok);
        d.rat[k] = v;
        save();
        $("#dwr-" + k).textContent = v && ok ? pct(L.ratingScore([v])) : "";
        const s = L.ratingScore(d.rat);
        $("#score").textContent = s ? pct(s) : "–";
        $("#score-n").textContent = raceCount(d.rat);
      });
    });
}
