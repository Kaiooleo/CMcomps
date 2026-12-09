/* ---------- Simulator: qualquer build em qualquer pista ---------- */
// O que fica guardado: a última simulação montada (pista, condições e a build).
const SIM_KEY = "cmcomps:sim";
const TURN = { 1: "Right", 2: "Left", 4: "Straight" };
const LAYOUT = { 2: "inner", 3: "outer", 4: "outer → inner" };
const WEATHERS = ["Sunny", "Cloudy", "Rain", "Snow"];
const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const GROUNDS = ["Firm", "Good", "Soft", "Heavy"];
let sim = null;
/** Uma do Simulator: mesmo formato de uma Uma do time, com uma build planejada. */
/** Clima e estação com o ícone do jogo (img/weather.webp, img/seasons.webp: 4 ícones em coluna). */
const condIcon = (sprite, i, label) =>
  `<span class="condi"><i class="cimg" style="background-image:url(img/${sprite}.webp);background-position:0 ${(i * 100) / 3}%" aria-hidden="true"></i>${esc(label)}</span>`;
function simUma(n, st, plan, extra = {}) {
  return Object.assign(L.blankUma(), {
    n: n || null,
    st: st || "Pace Chaser",
    plan: L.normalizePlan(plan) || (n ? newPlan({ n }) : null),
    ...extra,
  });
}
function loadSim() {
  if (sim) return sim;
  let sv = null;
  try {
    // "cmcomps:lab": onde ficava antes de virar Simulator
    sv = JSON.parse(
      localStorage.getItem(SIM_KEY) ||
        localStorage.getItem("cmcomps:lab") ||
        "null",
    );
  } catch {
    /* sem localStorage */
  }
  const cur = CM_BY_ID.get(CONF.cur);
  const cd0 = cur && courseData(cur);
  sim = {
    cid: (sv && sv.cid) || (cd0 && cd0[8]) || (COURSES[0] && COURSES[0][8]),
    gr: (sv && sv.gr) || (cur && cur.gr) || "Firm",
    we: (sv && sv.we) || (cur && cur.we) || "Sunny",
    se: (sv && sv.se) || (cur && cur.se) || "Spring",
    t: simUma(
      sv && sv.t && sv.t.n,
      sv && sv.t && sv.t.st,
      sv && sv.t && sv.t.plan,
      {
        ulv: (sv && sv.t && sv.t.ulv) || null,
        p: (sv && sv.t && sv.t.p) || Array(6).fill(null),
        d: (sv && sv.t && sv.t.d) || Array(6).fill(null),
      },
    ),
  };
  return sim;
}
function saveSim() {
  try {
    localStorage.setItem(
      SIM_KEY,
      JSON.stringify({
        cid: sim.cid,
        gr: sim.gr,
        we: sim.we,
        se: sim.se,
        t: {
          n: sim.t.n,
          st: sim.t.st,
          ulv: sim.t.ulv,
          plan: sim.t.plan,
          p: sim.t.p,
          d: sim.t.d,
        },
      }),
    );
  } catch {
    /* sem localStorage */
  }
}
/** A pista do Simulator no formato de um PvP (o resto do site lê os mesmos campos). */
function simCourse() {
  const c = COURSES.find((x) => x[8] === sim.cid) || COURSES[0];
  return {
    sim: true,
    // as Umas e cartas do Global (como num campeonato sem data-limite)
    tour: true,
    date: "9999-12-31",
    cid: c[8],
    tr: c[0],
    m: c[1],
    su: c[2] === 2 ? "Dirt" : "Turf",
    dir: TURN[c[4]] || "",
    gr: sim.gr,
    we: sim.we,
    se: sim.se,
  };
}
/** Leva a build de uma Uma (PvP ou campeonato) e a pista dela para o Simulator. */
function openInSim(t, b, cm) {
  loadSim();
  const cd = cm && courseData(cm);
  if (cd) sim.cid = cd[8];
  if (cm) {
    sim.gr = groundOf(cm) || sim.gr;
    sim.we = cm.we || sim.we;
    sim.se = cm.se || sim.se;
  }
  sim.t = simUma(
    t.n,
    t.st,
    b && { st: b.st, apt: b.apt, sk: b.sk, fast: b.fast },
    { ulv: t.ulv, p: t.p.slice(), d: t.d.slice() },
  );
  saveSim();
  raceCopy = null;
  raceCmp = "";
  location.hash = "#sim";
}
/** Builds que dá para trazer: veteranas e Umas com build nos PvPs e campeonatos. */
function simSources() {
  const vets = VETS.filter((v) => v.st && v.st.some(Boolean))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .map((v) => [`v:${v.id}`, `${vetTitle(v)} · ${vetDate(v)}`]);
  const pvps = [];
  for (const c of CAT.cms.slice().reverse()) {
    const d = DATA[c.id];
    if (!d) continue;
    d.team.forEach((t, k) => {
      if (t.n && buildOfT(t)) pvps.push([`k:${c.id}:${k}`, `${c.id} · ${t.n}`]);
    });
  }
  return { vets, pvps };
}
let simTab = "race"; // aba aberta no Simulator: build (Skills & Stats) ou race
function viewSim() {
  setNav("sim");
  loadSim();
  pickerPvpId = null;
  runnerBlocked = null;
  pickerPvp = simCourse();
  const cm = pickerPvp;
  const t = sim.t;
  const cd = courseData(cm);
  const tracks = [...new Set(COURSES.map((c) => c[0]))].sort();
  const ofTrack = COURSES.filter((c) => c[0] === cm.tr).sort(
    (a, b) => a[2] - b[2] || a[1] - b[1] || a[3] - b[3],
  );
  const opt = (v, label, sel) =>
    `<option value="${esc(String(v))}" ${sel ? "selected" : ""}>${esc(label)}</option>`;
  const fromPvp = CAT.cms
    .filter((c) => c.m && courseData(c))
    .slice()
    .reverse()
    .map((c) => opt(c.id, `${c.id} · ${courseLine(c)}`, false))
    .join("");
  const { vets, pvps } = simSources();
  // no celular, pista e build já montadas começam fechadas (o resultado sobe na tela)
  const filled = !!(t.n && t.plan && t.plan.st.some(Boolean));
  const courseOpen = foldOpen("sim-course", !(narrow() && filled));
  const group = (label, items) =>
    items.length
      ? `<optgroup label="${esc(label)}">${items.map(([v, l]) => opt(v, l, false)).join("")}</optgroup>`
      : "";
  $("#app").innerHTML = `
  <section class="lhead"><h1>Simulator</h1></section>
  <div class="simroot">
  <section class="panel simpanel ${foldCls(courseOpen)}">
    ${foldHead("sim-course", "Course", `${esc(courseLine(cm))} · ${cond(cm)}`, courseOpen)}
    <div class="foldb">
    <div class="simrow">
      <label>Track <select data-sim="tr">${tracks.map((x) => opt(x, x, x === cm.tr)).join("")}</select></label>
      <label>Course <select data-sim="cid">${(() => {
        // a mesma distância e piso duas vezes (Santa Anita 2000m): numera
        const seen = {};
        return ofTrack
          .map((c) => {
            const l = `${c[1]}m · ${c[2] === 2 ? "Dirt" : "Turf"}${LAYOUT[c[3]] ? ` (${LAYOUT[c[3]]})` : ""}`;
            seen[l] = (seen[l] || 0) + 1;
            return opt(
              c[8],
              seen[l] > 1 ? `${l} #${seen[l]}` : l,
              c[8] === cm.cid,
            );
          })
          .join("");
      })()}</select></label>
      <label>Ground <select data-sim="gr">${GROUNDS.map((g) => opt(g, g, g === cm.gr)).join("")}</select></label>
      <label>Weather ${gameSelect(
        'data-sim="we"',
        WEATHERS.map((g, i) => ({ v: g, html: condIcon("weather", i, g) })),
        cm.we,
        "Weather",
      )}</label>
      <label>Season ${gameSelect(
        'data-sim="se"',
        SEASONS.map((g, i) => ({ v: g, html: condIcon("seasons", i, g) })),
        cm.se,
        "Season",
      )}</label>
      <label>Use a PvP <select data-sim="from"><option value="">—</option>${fromPvp}</select></label>
    </div>
    <div class="meta simchips">${[
      cm.tr,
      `${cm.m}m`,
      cm.su,
      distOf(cm),
      cm.dir,
      cm.se,
      cm.we,
      cm.gr,
    ]
      .filter(Boolean)
      .map((x) => `<span class="chip">${esc(x)}</span>`)
      .join("")}</div>
    </div>
  </section>
  <section class="panel simpanel simtabs">
    <div class="ctabs" role="tablist" aria-label="Simulator sections">${[
      ["build", "Skills & Stats"],
      ["race", "Simulator"],
    ]
      .map(
        ([id, l]) =>
          `<button type="button" role="tab" data-stab="${id}" aria-selected="${simTab === id}">${l}</button>`,
      )
      .join("")}</div>
    <div class="stab" data-stabp="build" ${simTab === "build" ? "" : "hidden"}>
    <div class="simrow">
      <button type="button" class="simuma" data-sim="uma">${t.n ? `<span class="av">${charImg(t.n)}</span><b>${esc(t.n)}</b>` : "<b>Choose an Uma</b>"}</button>
      <label>Style <select data-sim="st" class="${stClass(t.st)}">${STYLES.map((x) => opt(x, x, x === t.st)).join("")}</select></label>
      ${vets.length || pvps.length ? `<label>Load a build <select data-sim="load"><option value="">—</option>${group("Veterans", vets)}${group("PvP builds", pvps)}</select></label>` : ""}
    </div>
    ${t.n && t.plan ? planHtml(t) : ""}
    </div>
    <div class="stab" data-stabp="race" ${simTab === "race" ? "" : "hidden"}>${
      t.n && cd
        ? `<div class="ctab" data-tab="race">${raceTabHtml(t)}</div>`
        : cd
          ? `<div class="simmap"><div class="rctitle"><b>${esc(cm.tr || "")} ${cm.m}m</b><span>${esc([cm.su, distOf(cm), cm.dir].filter(Boolean).join(" · "))}</span><span class="muted">${esc([cm.se, cm.we, cm.gr].filter(Boolean).join(" · "))}</span></div>${courseChartHtml(cm, cd)}${t.n ? "" : '<p class="muted">Choose an Uma in Skills &amp; Stats to simulate a race.</p>'}</div>`
          : ""
    }</div>
  </section>
  </div>`;
  const root = $(".simroot");
  const redo = () => {
    saveSim();
    viewSim();
  };
  // abas: Skills & Stats / Simulator (troca sem redesenhar a página)
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-stab]");
    if (!b) return;
    simTab = b.dataset.stab;
    root
      .querySelectorAll("[data-stab]")
      .forEach((x) => x.setAttribute("aria-selected", x === b));
    root
      .querySelectorAll("[data-stabp]")
      .forEach((x) => (x.hidden = x.dataset.stabp !== simTab));
  });
  root.addEventListener("change", (e) => {
    const el = e.target.closest("[data-sim]");
    if (!el) return;
    const k = el.dataset.sim;
    if (k === "tr") {
      const c = COURSES.filter((x) => x[0] === el.value).sort(
        (a, b) => a[2] - b[2] || a[1] - b[1],
      )[0];
      if (c) sim.cid = c[8];
    } else if (k === "cid") sim.cid = +el.value;
    else if (k === "gr" || k === "we" || k === "se") sim[k] = el.value;
    else if (k === "from") {
      const c = CM_BY_ID.get(el.value);
      const cdx = c && courseData(c);
      if (cdx) {
        sim.cid = cdx[8];
        sim.gr = c.gr || sim.gr;
        sim.we = c.we || sim.we;
        sim.se = c.se || sim.se;
      }
    } else if (k === "st") sim.t.st = el.value;
    else if (k === "load") {
      const [kind, a, b] = el.value.split(":");
      if (kind === "v") {
        const v = vetById(a);
        if (v)
          sim.t = simUma(vetTitle(v), L.VET_STYLES[v.style] || sim.t.st, {
            st: v.st,
            apt: v.apt,
            sk: v.sk,
          });
      } else if (kind === "k") {
        const x = DATA[a] && DATA[a].team[+b];
        const bx = x && buildOfT(x);
        if (bx)
          sim.t = simUma(
            x.n,
            x.st,
            { st: bx.st, apt: bx.apt, sk: bx.sk, fast: bx.fast },
            { ulv: x.ulv, p: x.p.slice(), d: x.d.slice() },
          );
      }
      raceCopy = null;
      raceCmp = "";
    } else return;
    redo();
  });
  root.addEventListener("click", (e) => {
    if (!e.target.closest('[data-sim="uma"]')) return;
    // todas as Umas do Global, sem filtro de PvP
    const keep = pickerPvp;
    pickerPvp = null;
    pickerUmas = new Map();
    openPicker("char", t.n, "Uma", (v) => {
      if (!v || v === t.n) return;
      const plan = t.plan && t.plan.st.some(Boolean) ? t.plan : null;
      sim.t = simUma(v, t.st, plan, { ulv: t.ulv });
      // aptidões base da nova Uma, se a build ainda não tinha status
      if (!plan) sim.t.plan = newPlan(sim.t);
      raceCopy = null;
      redo();
    });
    pickerPvp = keep;
  });
  if (t.n && t.plan) bindPlan(root, t, saveSim);
  if (t.n && cd) bindRaceEvents(root, t, saveSim);
}
