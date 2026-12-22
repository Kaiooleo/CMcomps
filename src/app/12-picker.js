/* ---------- seletor de Uma / carta ---------- */
let picker = null;
// PvP da página aberta: o seletor só mostra Umas e cartas lançadas até ele
let pickerPvp = null;
const glEndOf = (id) => {
  const e = (window.CM_SCHEDULE || {})[id];
  return e && !e.est && L.validDate(e.end) ? e.end : null;
};
// PvPs antes do Current usam o limite do Current (dá para registrar com o que
// se tem hoje); o Current e os seguintes usam o próprio limite
const inPvp = (item) => {
  if (!pickerPvp || (picker && picker.anyPvp)) return true;
  // campeonato: Umas e cartas só se saíram no Global até a véspera da corrida
  // (pelo menos 1 dia para treinar)
  if (pickerPvp.tour) return !!item.re && item.re < pickerPvp.date;
  const cur = CM_BY_ID.get(CONF.cur);
  const ref = cur && pickerPvp.i < cur.i ? cur : pickerPvp;
  return L.releasedBy(item, ref, glEndOf(ref.id));
};
let pickerRecs = new Set(); // cartas recomendadas (PvP e estilo da Uma aberta)
let pickerPvpId = null; // id do PvP da página de Uma aberta
let pickerUmas = new Map(); // Umas recomendadas (nome → % de uso no JP)
let pickerBlocked = null; // campeonato: personagens que não podem correr (nome → motivo)
const pickerState = {
  q: "",
  rarity: new Set(),
  type: new Set(),
  mode: "chars", // "chars" ou "vets" (lista de veterans)
  sameOnly: false,
  srv: "g", // Simulator livre: "g" só as do Global; "" todas (JP)
};

function openPicker(
  kind,
  current,
  title,
  onPick,
  score = null,
  off = null,
  vets = null, // { onPick(veteran), base } → aba "My veterans" (ou kind "vet")
) {
  picker = {
    kind,
    onPick,
    score,
    umas: pickerUmas,
    blocked: pickerBlocked,
    off, // personagens visíveis mas não selecionáveis (nome base → motivo)
    vets,
  };
  pickerState.mode = kind === "vet" ? "vets" : "chars";
  pickerState.sameOnly = !!(vets && vets.base);
  pickerState.q = "";
  $("#pk-q").value = "";
  $("#pk-title").textContent = title;
  $("#pk-remove").hidden = !current;
  const fil = $("#pk-fil");
  fil.hidden = kind !== "card" && !vets;
  fil.innerHTML =
    kind === "card"
      ? ["SSR", "SR"]
          .map(
            (r) =>
              `<button type="button" class="tog ico rar" data-rar="${r}" aria-pressed="${pickerState.rarity.has(r)}" title="${r}" aria-label="${r}"><img src="icons/ui/${r.toLowerCase()}.webp" alt=""></button>`,
          )
          .join("") +
        '<span style="width:8px"></span>' +
        TYPES.map(
          (t) =>
            `<button type="button" class="tog ico" data-ty="${t}" aria-pressed="${pickerState.type.has(t)}" title="${t}" aria-label="${t}"><img src="icons/ui/${t.toLowerCase()}.webp" alt=""></button>`,
        ).join("")
      : "";
  if (vets) {
    fil.innerHTML =
      (kind === "char"
        ? `<button type="button" class="tog" data-mode="chars" aria-pressed="true">Characters</button><button type="button" class="tog" data-mode="vets" aria-pressed="false">My veterans (${listedVets().filter((v) => v.fac.length || v.par.length).length})</button>`
        : "") +
      (vets.base
        ? `<button type="button" class="tog" data-same aria-pressed="true">Only ${esc(L.baseName(vets.base))}</button>`
        : "");
    fil.querySelectorAll("[data-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        pickerState.mode = b.dataset.mode;
        fil
          .querySelectorAll("[data-mode]")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        renderPicker();
      }),
    );
    const same = fil.querySelector("[data-same]");
    if (same)
      same.addEventListener("click", () => {
        pickerState.sameOnly = !pickerState.sameOnly;
        same.setAttribute("aria-pressed", pickerState.sameOnly);
        renderPicker();
      });
  }
  fil.querySelectorAll(".tog[data-rar], .tog[data-ty]").forEach((b) =>
    b.addEventListener("click", () => {
      const set = b.dataset.rar ? pickerState.rarity : pickerState.type;
      const v = b.dataset.rar || b.dataset.ty;
      set.has(v) ? set.delete(v) : set.add(v);
      b.setAttribute("aria-pressed", set.has(v));
      renderPicker();
    }),
  );
  renderPicker();
  $("#picker").showModal();
  $("#pk-q").focus();
}

// com affinity: da maior para a menor, com as versões da mesma personagem
// sempre juntas (a original primeiro); empates mantêm a ordem do jogo.
// Sem affinity: Umas do meta do JP primeiro, da mais para a menos usada
function withGroups(rows) {
  const groups = new Map();
  for (const r of rows) {
    const g = groups.get(r.base);
    if (g) g.max = Math.max(g.max, r.sc ?? 0);
    else groups.set(r.base, { max: r.sc ?? 0, first: r.i });
  }
  for (const r of rows) r.group = groups.get(r.base);
  return rows;
}
function byAffinityGrouped(a, b) {
  const ga = a.group,
    gb = b.group;
  return (
    gb.max - ga.max ||
    ga.first - gb.first ||
    (b.sc ?? 0) - (a.sc ?? 0) ||
    (a.c.n === a.base ? 0 : 1) - (b.c.n === b.base ? 0 : 1) ||
    a.i - b.i
  );
}

/**
 * Simulator livre: todas as Umas, com o filtro Global (as que já saíram no Global) ou
 * All (JP). Chamar logo depois de openPicker.
 */
function pickerAllUmas() {
  picker.anyPvp = true;
  picker.srv = true;
  const fil = $("#pk-fil");
  fil.hidden = false;
  fil.insertAdjacentHTML(
    "afterbegin",
    `<span class="pksrv">${[
      ["g", "Global"],
      ["", "All (JP)"],
    ]
      .map(
        ([v, l]) =>
          `<button type="button" class="tog" data-srv="${v}" aria-pressed="${pickerState.srv === v}">${l}</button>`,
      )
      .join("")}</span>`,
  );
  fil.querySelectorAll("[data-srv]").forEach((b) =>
    b.addEventListener("click", () => {
      pickerState.srv = b.dataset.srv;
      fil
        .querySelectorAll("[data-srv]")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderPicker();
    }),
  );
  renderPicker();
}
/** Já saiu no Global (data oficial ou estimada até hoje). */
const outInGlobal = (item) => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return !!item.re && item.re <= today;
};

function renderPicker() {
  const q = pickerState.q.toLowerCase();
  const list = $("#pk-list");
  list.classList.toggle("cards", picker.kind === "card");
  list.classList.toggle("vlist", pickerState.mode === "vets");
  if (pickerState.mode === "vets") return renderVetPicker(q, list);
  const items =
    picker.kind === "char"
      ? withGroups(
          CAT.chars
            .filter(
              (c) =>
                inPvp(c) &&
                (!picker.srv || !pickerState.srv || outInGlobal(c)) &&
                !(picker.blocked && picker.blocked.has(L.baseName(c.n))) &&
                (!q || c.n.toLowerCase().includes(q)),
            )
            .map((c, i) => ({
              c,
              i,
              base: L.baseName(c.n),
              sc: picker.score ? picker.score(c.n) : null,
              use: picker.umas.get(c.n),
            })),
        )
          .sort(
            picker.score
              ? byAffinityGrouped
              : (a, b) => (b.use || 0) - (a.use || 0),
          )
          .map(({ c, sc, use, base }) => {
            const off = picker.off && picker.off.get(base);
            return `<button type="button" data-v="${esc(c.n)}" class="${use ? "rec" : ""} ${off ? "off" : ""}" ${off ? `disabled title="${esc(off)}"` : ""}><span class="im">${charImg(c.n)}${sc != null && !off ? `<b class="aff num" title="Affinity">${sc}</b>` : ""}${use ? `<b class="recb" title="Used by ${use}% of the JP top">Rec ${Math.round(use)}%</b>` : ""}</span><span>${esc(c.n)}</span></button>`;
          })
      : CAT.cards
          .filter(
            (c) =>
              inPvp(c) &&
              (!q || (c.n + " " + c.t).toLowerCase().includes(q)) &&
              (!pickerState.rarity.size || pickerState.rarity.has(c.r)) &&
              (!pickerState.type.size || pickerState.type.has(c.ty)),
          )
          // recomendadas deste PvP primeiro, com o selo "Rec"
          .map((c) => ({ c, rec: pickerRecs.has(String(c.id)) }))
          .sort((a, b) => b.rec - a.rec)
          .map(({ c, rec }) => {
            // cartas que não podem entrar (ex.: da mesma personagem que a Uma)
            const off = picker.off && picker.off.get(L.baseName(c.n));
            return `<button type="button" data-v="${esc(c.k)}" class="${rec ? "rec" : ""} ${off ? "off" : ""}" ${off ? `disabled title="${esc(off)}"` : ""}><span class="im">${cardImg(c.k)}${rec ? '<b class="recb">Rec</b>' : ""}</span><span><b>${esc(c.n)}</b><br><small>${esc(c.t)}</small></span></button>`;
          });
  list.innerHTML = items.length
    ? items.join("")
    : '<p class="empty">Nothing found with this filter.</p>';
  list
    .querySelectorAll("button")
    .forEach((b) => b.addEventListener("click", () => pick(b.dataset.v)));
}

/** Lista de veterans no seletor (ligar à Uma do PvP ou usar como parent). */
function renderVetPicker(q, list) {
  const base = picker.vets.base ? L.baseName(picker.vets.base) : null;
  // como parent só servem as importadas (têm sparks e os próprios pais)
  const asParent = picker.kind === "char";
  const rows = listedVets()
    .filter(
      (v) =>
        (!asParent || v.fac.length || v.par.length) &&
        (!pickerState.sameOnly || !base || L.baseName(vetTitle(v)) === base) &&
        (!q ||
          vetTitle(v).toLowerCase().includes(q) ||
          v.nick.toLowerCase().includes(q)),
    )
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .map((v) => {
      const b = L.baseName(vetTitle(v));
      const off =
        (picker.off && picker.off.get(b)) ||
        (picker.blocked && picker.blocked.get(b));
      const style = L.VET_STYLES[v.style];
      const own = v.fac
        .map((f) => L.splitFactor(f))
        .filter(({ key }) => ["blue", "pink"].includes(L.factorKind(key)))
        .map(
          ({ key, stars: st }) =>
            `<span class="spark sp-${L.factorKind(key)}">${esc(factorName(key))} <b>${stars(st)}</b></span>`,
        )
        .join("");
      return `<button type="button" data-vid="${esc(v.id)}" class="${off ? "off" : ""}" ${off ? `disabled title="${esc(off)}"` : ""}>
        <span class="im">${charImg(vetTitle(v))}</span>
        <span class="vrow"><b>${esc(vetTitle(v))}</b>${v.nick ? ` <span class="nick">${esc(v.nick)}</span>` : ""}
          <small>${style ? `<span class="${stClass(style)}">${esc(style)}</span> · ` : ""}${v.st.join(" / ")} · ${esc(vetDate(v))}</small>
          ${own ? `<span class="sparks">${own}</span>` : ""}</span></button>`;
    });
  list.innerHTML = rows.length
    ? rows.join("")
    : `<p class="empty">${listedVets().length ? "No veteran matches." : "No veterans yet. Add them in the Veterans tab."}${asParent ? " Only veterans imported from the game JSON can be parents." : ""}</p>`;
  list.querySelectorAll("[data-vid]").forEach((b) =>
    b.addEventListener("click", () => {
      const v = vetById(b.dataset.vid);
      const done = picker.vets.onPick;
      $("#picker").close();
      if (v) done(v);
    }),
  );
}

function pick(value) {
  const done = picker.onPick;
  $("#picker").close();
  done(value);
}

$("#pk-q").addEventListener("input", (e) => {
  pickerState.q = e.target.value;
  renderPicker();
});
$("#pk-close").addEventListener("click", () => $("#picker").close());
$("#pk-remove").addEventListener("click", () => pick(null));
$("#picker").addEventListener("click", (e) => {
  if (e.target === $("#picker")) $("#picker").close();
});
