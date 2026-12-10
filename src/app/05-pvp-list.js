/* ---------- lista de PvPs ---------- */
let listQuery = "";
let listFilter = "all";

function tileHtml(c) {
  const d = DATA[c.id];
  const team = d
    ? L.finalTeam(d)
        .map((k) => d.team[k])
        .filter((t) => t.n)
    : [];
  const nExtra = d ? L.otherUmas(d).filter((k) => d.team[k].n).length : 0;
  const ph = phase(c.id);
  // LoH não tem nome próprio: o bloco mostra só o número (ex.: LOH3)
  const title = isLoh(c.id) ? "" : c.nm || c.sc;
  let chips = "";
  if (ph === "current")
    chips += `<span class="chip cur">Current PvP${CONF.date ? " · final " + fmtShort(FINAL_DAY) + (CONF.est ? " (est.)" : "") : ""}</span>`;
  if (ph === "future") chips += '<span class="chip none">Not counted</span>';
  if (d) chips += resultChip(c.id, d);
  else if (ph !== "future")
    chips += `<span class="chip none">${team.length ? "No result" : "Empty"}</span>`;
  return `<a class="tile ${ph === "future" ? "future" : ""} ${ph === "current" ? "current" : ""}" href="#cm-${esc(c.id)}">
    <div class="top"><h2><span class="cmid ${isLoh(c.id) ? "loh" : ""}">${esc(c.id)}</span>${title ? ` <span class="sc">· ${esc(title)}</span>` : ""}</h2>${chips}</div>
    <div class="ln num">${courseLine(c)}</div>
    <div class="cond"><b>${esc(c.sc)}</b>${cond(c) ? " · " + cond(c) : ""}</div>
    <div class="faces">${team.map((t) => `<span class="face ${t.ro === "Debuffer" ? "debuff" : ""}" title="${esc(t.n)} · ${esc(t.ro)}">${charImg(t.n, true)}</span>`).join("")}${nExtra ? `<span class="more" title="${nExtra} extra Uma${nExtra > 1 ? "s" : ""}">+${nExtra}</span>` : ""}</div>
  </a>`;
}

function viewList() {
  setNav("cms");
  const q = listQuery.toLowerCase();
  // o PvP atual primeiro, depois do mais novo para o mais antigo; os que ainda não valem por último, do mais próximo ao mais distante
  const rank = { current: 0, past: 1, future: 2 };
  const rows = CAT.cms
    .map((c, i) => [c, i])
    .sort(
      ([a, i], [z, j]) =>
        (rank[phase(a.id)] ?? 1) - (rank[phase(z.id)] ?? 1) ||
        // passados: do mais novo ao mais antigo; futuros: do mais próximo ao mais distante
        (phase(a.id) === "future" ? i - j : j - i),
    )
    .map(([c]) => c)
    .filter(
      (c) =>
        (listFilter === "all" || (listFilter === "loh") === isLoh(c.id)) &&
        (!q ||
          [c.id, c.nm, c.sc, c.ab, c.tr, c.su, distOf(c), c.m]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
  const filters = [
    ["all", "All"],
    ["cm", "CM"],
    ["loh", "LOH"],
  ]
    .map(
      ([k, t]) =>
        `<button type="button" class="tog" data-f="${k}" aria-pressed="${listFilter === k}">${t}</button>`,
    )
    .join("");
  $("#app").innerHTML = `
<section class="lhead"><h1>PvP</h1>
  <div class="seg" role="group" aria-label="Type">${filters}</div>
  <input class="search" id="lq" type="search" placeholder="Search PvPs" aria-label="Search by CM, scenario, track or distance" value="${esc(listQuery)}"></section>
<section class="tiles">${rows.length ? rows.map(tileHtml).join("") : '<p class="empty">No PvP found.</p>'}</section>`;

  const input = $("#lq");
  input.addEventListener("input", () => {
    listQuery = input.value;
    const pos = input.selectionStart;
    viewList();
    const again = $("#lq");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  document.querySelectorAll("[data-f]").forEach((b) =>
    b.addEventListener("click", () => {
      listFilter = b.dataset.f;
      viewList();
    }),
  );
}
