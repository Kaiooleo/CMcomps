/* ---------- Veterans: Umas treinadas (importadas do jogo) ---------- */
// nomes das skills: chegam com skillnames.js logo depois da página abrir (loadSkillNames)
const SKILLS = {};
const FACTORS = window.CM_FACTORS || {};
const UNIQUE_BY_CARD = window.CM_UNIQUE_BY_CARD || {};
const CARD_NAME = window.CM_CARD_NAME || {};
/** Growth rate de cada Uma do site pelo nome: [Speed, Stamina, Power, Guts, Wit] em %. */
const GROWTH_BY_NAME = new Map(
  Object.entries(window.CM_GROWTH || {})
    .filter(([id]) => CARD_NAME[id])
    .map(([id, g]) => [CARD_NAME[id], g]),
);
const GROWTH_ICONS = ["speed", "stamina", "power", "guts", "wit"];
/** Growth rate embaixo da foto da Uma (só os stats com bônus). */
function growthHtml(name) {
  const g = GROWTH_BY_NAME.get(name);
  if (!g || !g.some((x) => x)) return "";
  return `<div class="growth" title="Growth rate">${g
    .map((x, i) =>
      x
        ? `<span><img src="icons/ui/${GROWTH_ICONS[i]}.webp" alt="${["Speed", "Stamina", "Power", "Guts", "Wit"][i]}" width="18" height="18"><b class="num">+${x}%</b></span>`
        : "",
    )
    .join("")}</div>`;
}
const CARD_OF_NAME = new Map(
  Object.entries(CARD_NAME).map(([id, n]) => [n, +id]),
);
const STAT_NAMES = ["Speed", "Stamina", "Power", "Guts", "Wit"];
const APT_GROUPS = [
  ["Track", [0, 1], ["Turf", "Dirt"]],
  ["Distance", [2, 3, 4, 5], ["Sprint", "Mile", "Medium", "Long"]],
  ["Style", [6, 7, 8, 9], ["Front", "Pace", "Late", "End"]],
];
// ids 9xxxxx são as únicas herdadas (a versão que outra Uma aprende pelos pais)
const skillName = (id) =>
  (SKILLS[id] ? SKILLS[id][0] : `Skill #${id}`) +
  (id >= 900000 && id < 1000000 ? " (inherited)" : "");
const skillRarity = (id) => (SKILLS[id] ? SKILLS[id][1] : 1);
/** Ordem das skills como no jogo (a dourada vem logo antes da branca dela). */
const skillOrder = (id) =>
  (window.CM_SKILL_ORDER || {})[id] ?? 90000 + (id % 100000);
const byGameOrder = (a, b) => skillOrder(a) - skillOrder(b) || a - b;
/** Ícone da skill (img/skillicons.webp: 15 colunas × 9 linhas). */
const SKILL_ICON_IDX = new Map();
let skillNamesP = null;
/** Carrega skillnames.js (uma vez) e monta os índices que dependem dele. */
const loadSkillNames = () =>
  (skillNamesP ||= new Promise((res) => {
    const done = () => {
      Object.assign(SKILLS, window.CM_SKILLS || {});
      (window.CM_SKILL_ICONS || []).forEach((ic, i) =>
        SKILL_ICON_IDX.set(ic, i),
      );
      indexSkills();
      res();
    };
    if (window.CM_SKILLS) return done();
    const sc = document.createElement("script");
    sc.src = "skillnames.js";
    sc.onload = sc.onerror = done;
    document.head.append(sc);
  }));
function skillIcon(id) {
  const s = SKILLS[id] || SKILLS[id - 800000];
  const i = s ? SKILL_ICON_IDX.get(s[2]) : undefined;
  if (i == null) return "";
  return `<i class="skico" style="background-position:${((i % 15) * 100) / 14}% ${(Math.floor(i / 15) * 100) / 8}%" aria-hidden="true"></i>${inhFace(id)}`;
}
// única herdada (9xxxxx) → a carta dona dela: 900041 é a única 100041 (Maruzensky)
const UNIQUE_CARD = new Map();
for (const [card, u] of Object.entries(window.CM_UNIQUE_SKILL || {})) {
  UNIQUE_CARD.set(u, +card);
  // carta de 1–2★: a herdada sai da versão de 3★ (id + 90000)
  if (u < 100000 && !UNIQUE_CARD.has(u + 90000))
    UNIQUE_CARD.set(u + 90000, +card);
}
/** Carta de onde vem uma única herdada (null nas outras skills). */
const inhCard = (id) =>
  id >= 900000 && id < 1000000 ? UNIQUE_CARD.get(id - 800000) || null : null;
/**
 * Única herdada da própria versão da Uma: ela já tem essa única, então não pode herdar.
 * As de outras versões da mesma personagem podem vir de uma avó (a Pearl de Halloween pode
 * herdar a única da Pearl original).
 */
const ownInherited = (id, myCard) => {
  const c = inhCard(id);
  return !!(c && myCard && c === myCard);
};
/** Rostinho da Uma dona da única herdada, ao lado do ícone da skill. */
function inhFace(id) {
  const c = inhCard(id);
  const n = c && CARD_NAME[c];
  return n
    ? `<span class="inhface" title="From ${esc(n)}">${charImg(n)}</span>`
    : "";
}
const skillClass = (id) => {
  const r = skillRarity(id);
  return r === 6
    ? "sk-evo"
    : r >= 3
      ? "sk-uniq"
      : r === 2
        ? "sk-gold"
        : "sk-white";
};
function factorName(key) {
  if (key >= 100000) {
    const u = UNIQUE_BY_CARD[key];
    return u || `Unique (${CARD_NAME[key] || "Uma"})`;
  }
  return FACTORS[key] || `Spark #${key}`;
}
const stars = (n) => "★".repeat(n);
function sparkChip(id) {
  const { key, stars: st } = L.splitFactor(id);
  const kind = L.factorKind(key);
  return `<span class="spark sp-${kind}" title="${esc(factorName(key))} ${st}★">${esc(factorName(key))} <b>${stars(st)}</b></span>`;
}
const vetTitle = (v) => v.n || (v.card && CARD_NAME[v.card]) || "No Uma";
const vetDate = (v) => (v.date ? fmtDate(v.date.slice(0, 10)) : "");
function sparkTotals(v) {
  // soma de estrelas por fator na linhagem (a própria Uma + pais + avós)
  const all = [v.fac, ...v.par.map((p) => p.fac)].flat();
  const by = new Map();
  for (const id of all) {
    const { key, stars: st } = L.splitFactor(id);
    const k = L.factorKind(key);
    if (k !== "blue" && k !== "pink") continue;
    by.set(key, (by.get(key) || 0) + st);
  }
  return [...by.entries()].sort((a, b) => a[0] - b[0]);
}

const vetFilter = { q: "", style: 0 };
function viewVets() {
  setNav("vets");
  pickerPvp = null;
  pickerPvpId = null;
  // as apagadas que nenhuma Uma usa mais saem de vez
  if (VETS.some((v) => v.gone && !vetInUse(v.id))) {
    VETS = VETS.filter((v) => !v.gone || vetInUse(v.id));
    saveVets();
  }
  const q = vetFilter.q.toLowerCase();
  const list = listedVets()
    .filter(
      (v) =>
        (!vetFilter.style || v.style === vetFilter.style) &&
        (!q ||
          vetTitle(v).toLowerCase().includes(q) ||
          v.nick.toLowerCase().includes(q) ||
          (v.by || "").toLowerCase().includes(q)),
    )
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const card = (v) => {
    const style = L.VET_STYLES[v.style];
    return `<a class="panel vcard" href="#vet-${esc(v.id)}">
    <span class="art">${charImg(vetTitle(v), true)}</span>
    <span class="vinfo">
      <b class="nm">${esc(vetTitle(v))}</b>
      ${v.nick ? `<span class="nick">${esc(v.nick)}</span>` : ""}
      ${v.by ? `<span class="nick muted">Rival · ${esc(v.by)}</span>` : ""}
      <span class="tags">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}${vetRateChip(v)}</span>
      <span class="vstats">${v.st.map((x, i) => `<span title="${STAT_NAMES[i]}"><small>${STAT_NAMES[i].slice(0, 3)}</small><b class="num">${x || "–"}</b></span>`).join("")}</span>
      <small class="muted">${esc(vetDate(v))}${v.sk.length ? ` · ${v.sk.filter(([id]) => id >= 200000).length + (v.sk.some(([id]) => id < 200000) ? 1 : 0)} skills · ${L.effectiveSp(v, SKILLS).toLocaleString("en")} SP` : ""}</small>
    </span>
  </a>`;
  };
  const styles = ["All", ...L.VET_STYLES.slice(1)]
    .map(
      (t, i) =>
        `<button type="button" class="tog" data-vs="${i}" aria-pressed="${vetFilter.style === i}">${esc(t)}</button>`,
    )
    .join("");
  $("#app").innerHTML = `
<section class="cmhead">
  <div class="ttl"><div class="label">Trained Umas</div><h1>Veterans</h1></div>
  <div class="meta"><span class="chip">${listedVets().length} saved</span></div>
  <div class="nav2">
    <label class="btn">Import JSON<input type="file" id="vet-file" accept=".json,application/json" multiple hidden></label>
  </div>
</section>
<p class="note">Import the veterans JSON from HorseACT, or race replays to save any Uma in them.</p>
<div class="vfilters">
  <input type="search" id="vet-q" placeholder="Search by name, nickname or trainer" aria-label="Search veterans by name, nickname or trainer" value="${esc(vetFilter.q)}">
  <div class="seg">${styles}</div>
</div>
<section class="vgrid">${list.map(card).join("") || `<p class="note">${listedVets().length ? "No veteran matches the filter." : "No veterans yet."}</p>`}</section>`;
  $("#vet-q").addEventListener("input", (e) => {
    vetFilter.q = e.target.value;
    const pos = e.target.selectionStart;
    viewVets();
    const inp = $("#vet-q");
    inp.focus();
    inp.setSelectionRange(pos, pos);
  });
  document.querySelectorAll("[data-vs]").forEach((b) =>
    b.addEventListener("click", () => {
      vetFilter.style = +b.dataset.vs;
      viewVets();
    }),
  );
  $("#vet-file").addEventListener("change", async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    const fromReplays = new Map();
    let imported = null;
    try {
      for (const file of files) {
        const raw = JSON.parse(await file.text());
        // replay do HorseACT: as Umas dele vão para a escolha
        if (raw && Array.isArray(raw.raceHorse)) {
          for (const v of L.vetsFromReplay(raw, (c) => CARD_NAME[c] || null))
            if (v.ext && !fromReplays.has(v.ext)) fromReplays.set(v.ext, v);
          continue;
        }
        const list = Array.isArray(raw)
          ? raw
          : raw && Array.isArray(raw.data)
            ? raw.data
            : null;
        if (!list || !list.length || !("trained_chara_id" in list[0]))
          throw new Error(
            `${file.name} is not a veterans JSON or a race replay.`,
          );
        const incoming = list
          .filter(L.isOwnVet)
          .map((x) => L.vetFromGame(x, (c) => CARD_NAME[c] || null));
        const drop = new Set(list.filter((x) => !L.isOwnVet(x)).map(L.vetExt));
        const r = L.mergeVets(VETS, incoming, newVetId, drop);
        VETS = r.vets;
        imported = r;
      }
    } catch (err) {
      status(err.message || "Could not read this file.", true);
    }
    if (imported) {
      saveVets();
      status(`Imported: ${imported.added} new, ${imported.updated} updated`);
      viewVets();
    }
    if (fromReplays.size) replayVetPick([...fromReplays.values()]);
    else if (!imported && files.length) status("No Umas found.", true);
  });
}

/** Escolher quais Umas dos replays viram veteranas (as suas e as dos rivais). */
function replayVetPick(found) {
  let dlg = $("#rpvets");
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "rpvets";
    dlg.setAttribute("aria-labelledby", "rpvets-title");
    document.body.append(dlg);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  }
  const saved = new Set(VETS.filter((v) => !v.gone).map((v) => v.ext));
  const mine = found.filter((v) => !v.by);
  const rivals = found
    .filter((v) => v.by)
    .sort(
      (a, b) =>
        a.by.localeCompare(b.by) || vetTitle(a).localeCompare(vetTitle(b)),
    );
  const pick = new Set();
  let q = "";
  const row = (v) => {
    const style = L.VET_STYLES[v.style];
    const has = saved.has(v.ext);
    return `<label class="rpvrow" data-q="${esc(`${vetTitle(v)} ${v.by || ""}`.toLowerCase())}">
      <input type="checkbox" value="${esc(v.ext)}"${pick.has(v.ext) ? " checked" : ""}>
      <span class="av">${charImg(vetTitle(v), true)}</span>
      <span class="rpvinfo"><b>${esc(vetTitle(v))}</b>${v.by ? ` <small class="muted">${esc(v.by)}</small>` : ""}
        <span class="tags">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}${vetRateChip({ ...v, id: v.ext })}${has ? '<span class="chip">Saved</span>' : ""}</span>
        <span class="vstats">${v.st.map((x, i) => `<span title="${STAT_NAMES[i]}"><small>${STAT_NAMES[i].slice(0, 3)}</small><b class="num">${x || "–"}</b></span>`).join("")}</span>
      </span>
    </label>`;
  };
  const draw = () => {
    dlg.innerHTML = `<div class="vpvhead"><div><h2 id="rpvets-title">Umas in the replays</h2>
      <div class="meta muted">${found.length} Umas</div></div>
      <button type="button" class="btn" data-rp="close" aria-label="Close">×</button></div>
      ${rivals.length > 6 ? `<input type="search" class="rpvq" placeholder="Search by Uma or trainer" aria-label="Search by Uma or trainer" value="${esc(q)}">` : ""}
      <div class="vpvscroll rpvlist">
        ${mine.length ? `<div class="label sub">Yours</div>${mine.map(row).join("")}` : ""}
        ${rivals.length ? `<div class="label sub">Rivals</div>${rivals.map(row).join("")}` : ""}
      </div>
      <div class="vpvact"><button type="button" class="btn" data-rp="close">Cancel</button><button type="button" class="btn primary" data-rp="save"${pick.size ? "" : " disabled"}>Save ${pick.size || ""}</button></div>`;
    const filter = () =>
      dlg.querySelectorAll(".rpvrow").forEach((r) => {
        r.hidden = !!q && !r.dataset.q.includes(q);
      });
    filter();
    const qi = dlg.querySelector(".rpvq");
    if (qi)
      qi.addEventListener("input", () => {
        q = qi.value.trim().toLowerCase();
        filter();
      });
    dlg.querySelectorAll(".rpvrow input").forEach((c) =>
      c.addEventListener("change", () => {
        if (c.checked) pick.add(c.value);
        else pick.delete(c.value);
        const b = dlg.querySelector('[data-rp="save"]');
        b.disabled = !pick.size;
        b.textContent = `Save ${pick.size || ""}`;
      }),
    );
    dlg.querySelectorAll("[data-rp]").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.rp === "save") {
          const r = L.mergeVets(
            VETS,
            found.filter((v) => pick.has(v.ext)),
            newVetId,
          );
          VETS = r.vets;
          saveVets();
          status(`Saved: ${r.added} new, ${r.updated} updated`);
          viewVets();
        }
        dlg.close();
      }),
    );
  };
  draw();
  dlg.showModal();
}

/** Classe de cor de um rank ou aptidão (SS e S+ usam a cor do S). */
/* Ícones de rank e aptidão do jogo (img/ranks.webp: grade 10×10, G … SS+ e UG … US9). */
const BASE_RANKS = [
  "G",
  "G+",
  "F",
  "F+",
  "E",
  "E+",
  "D",
  "D+",
  "C",
  "C+",
  "B",
  "B+",
  "A",
  "A+",
  "S",
  "S+",
  "SS",
  "SS+",
];
/** Posição do ícone de um rank (G … US9) em img/ranks.webp (grade 10×10); -1 se não tiver. */
function rankIdx(r) {
  if (!r) return -1;
  if (r[0] === "U")
    return 18 + "GFEDCBAS".indexOf(r[1]) * 10 + (+r.slice(2) || 0);
  return BASE_RANKS.indexOf(r);
}
function rankIcon(r) {
  const i = rankIdx(r);
  if (i < 0) return "";
  return `<i class="rkimg" style="background-position:${((i % 10) * 100) / 9}% ${(Math.floor(i / 10) * 100) / 9}%" role="img" aria-label="${r}" title="${r}"></i>`;
}
/** Rank do status (ícone do jogo). */
const rankHtml = (n) => rankIcon(L.statRank(n));
/** Aptidão (G … S) com o ícone do jogo. */
const aptIcon = (v) => (v ? rankIcon(L.APT_LETTERS[v]) : "");
/** Resumo de uma build: stats, aptidões e skills (veteran ou build planejada). */
function buildSummaryHtml(st, apt, sk) {
  // aptidões em linhas, como na tela do jogo: Track / Distance / Style
  const apts = APT_GROUPS.map(
    ([g, idx, names]) =>
      `<div class="papt"><small>${g}</small>${idx.map((i, n) => `<span class="aptv"><small>${names[n]}</small>${aptIcon(apt[i]) || '<span class="muted">–</span>'}</span>`).join("")}</div>`,
  ).join("");
  const skills = sk
    .slice()
    .sort((a, b) => byGameOrder(a[0], b[0]))
    .map(
      ([sid, lv]) =>
        `<span class="skill ${skillClass(sid)}">${skillIcon(sid)}${esc(skillName(sid))}${skillRarity(sid) >= 3 && skillRarity(sid) <= 5 && lv > 1 ? ` <small>Lv ${lv}</small>` : ""}</span>`,
    )
    .join("");
  return `<div class="vstats">${st.map((x, i) => `<span title="${STAT_NAMES[i]}"><small>${STAT_NAMES[i].slice(0, 3)}</small><span class="vsv"><b class="rk">${rankHtml(x)}</b><b class="num">${x || "–"}</b></span></span>`).join("")}</div>
    <div class="papts">${apts}</div>
    <div class="skills">${skills || '<span class="muted">No skills.</span>'}</div>`;
}

/** Ficha de uma veteran importada (só leitura; apelido e nota são seus). */
function viewVet(id) {
  setNav("vets");
  pickerPvp = null;
  pickerPvpId = null;
  runnerBlocked = null;
  const v = vetById(id);
  if (!v) {
    location.replace("#vets");
    return;
  }
  const style = L.VET_STYLES[v.style];
  const posName = { 10: "Parent 1", 20: "Parent 2" };
  const parents = [10, 20]
    .map((root) => {
      const grp = v.par.filter((p) => Math.floor(p.pos / 10) === root / 10);
      return `<div class="vpar">${grp
        .map(
          (p) => `<div class="vp ${p.pos === root ? "main" : ""}">
              <span class="av">${charImg(p.n, true)}</span>
              <div><b>${esc(p.n || "Unknown")}</b><small class="muted">${p.pos === root ? posName[root] : "Grandparent"}</small>
              <div class="sparks">${p.fac.map(sparkChip).join("")}</div></div></div>`,
        )
        .join("")}</div>`;
    })
    .join("");
  const totals = sparkTotals(v);
  const deck = `<div class="deck vdeck">${v.deck
    .map(([cid, lb]) => {
      const c = CARD_BY_ID.get(String(cid));
      return `<div class="slot">${c ? cardImg(c.k) : `<span class="ph">#${cid}</span>`}<small class="lbtag">${L.LB_LABELS[lb]}</small></div>`;
    })
    .join("")}</div>`;
  $("#app").innerHTML = `
<section class="cmhead vhead">
  <span class="vart">${charImg(vetTitle(v), true)}</span>
  <div class="ttl"><div class="label">${v.by ? `Rival · ${esc(v.by)}` : "Veteran"} · ${esc(vetDate(v))}</div><h1>${esc(vetTitle(v))}</h1>
    <div class="meta">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}${vetRateChip(v)}</div>
  </div>
</section>
<section class="panel vform">
  <label>Nickname<input id="vet-nick" maxlength="40" value="${esc(v.nick)}" placeholder="e.g. CM23 ace"></label>
  <label class="wide">Note<input id="vet-note" maxlength="500" value="${esc(v.note)}" placeholder="Where it was used, what worked…"></label>
</section>
<section class="panel rvet">
  <div class="label">Build</div>
  ${buildSummaryHtml(v.st, v.apt, v.sk)}
  ${vetSpHtml(v)}
</section>
${
  v.fac.length
    ? `<section class="panel">
  <div class="label">Sparks</div>
  <div class="sparks own">${v.fac.map(sparkChip).join("")}</div>
  ${totals.length ? `<div class="label sub">Blue and pink in the lineage</div><div class="sparks">${totals.map(([k, n]) => `<span class="spark sp-${L.factorKind(k)}">${esc(factorName(k))} <b>${n}★</b></span>`).join("")}</div>` : ""}
</section>`
    : ""
}
${v.par.length ? `<section class="panel"><div class="label">Parents</div>${parents}</section>` : ""}
${v.deck.length ? `<section class="panel"><div class="label">Deck used in training</div>${deck}</section>` : ""}
<div class="toptbar">${v.gone ? '<span class="muted">Deleted from your list, kept for the Umas that use it.</span><button type="button" class="btn" id="vet-back">Put back in the list</button>' : '<button type="button" class="btn danger" id="vet-del">Delete veteran</button>'}</div>`;
  $("#vet-nick").addEventListener("input", (e) => {
    v.nick = e.target.value.slice(0, 40);
    saveVets();
  });
  $("#vet-note").addEventListener("input", (e) => {
    v.note = e.target.value.slice(0, 500);
    saveVets();
  });
  // apagar: se alguma Uma de PvP usa essa veteran, ela sai só da lista e o vínculo fica
  if (v.gone)
    $("#vet-back").addEventListener("click", () => {
      delete v.gone;
      saveVets();
      route();
    });
  else
    $("#vet-del").addEventListener("click", () => {
      const used = vetInUse(v.id);
      if (
        !confirm(
          `Delete this veteran (${vetTitle(v)})?${used ? "\n\nIt stays linked to the Umas that use it in your PvPs." : ""}`,
        )
      )
        return;
      if (used) v.gone = true;
      else VETS = VETS.filter((x) => x.id !== v.id);
      saveVets();
      location.replace("#vets");
    });
}
