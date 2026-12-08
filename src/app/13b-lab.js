/* ---------- Simulator: qualquer build em qualquer pista ---------- */
// O que fica guardado: a última simulação montada (pista, condições e a build).
const LAB_KEY = "cmcomps:lab";
const TURN = { 1: "Right", 2: "Left", 4: "Straight" };
const LAYOUT = { 2: "inner", 3: "outer", 4: "outer → inner" };
const WEATHERS = ["Sunny", "Cloudy", "Rain", "Snow"];
const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const GROUNDS = ["Firm", "Good", "Soft", "Heavy"];
let lab = null;
/** Uma do Simulator: mesmo formato de uma Uma do time, com uma build planejada. */
function labUma(n, st, plan, extra = {}) {
  return Object.assign(L.blankUma(), {
    n: n || null,
    st: st || "Pace Chaser",
    plan: L.normalizePlan(plan) || (n ? newPlan({ n }) : null),
    ...extra,
  });
}
function loadLab() {
  if (lab) return lab;
  let sv = null;
  try {
    sv = JSON.parse(localStorage.getItem(LAB_KEY) || "null");
  } catch {
    /* sem localStorage */
  }
  const cur = CM_BY_ID.get(CONF.cur);
  const cd0 = cur && courseData(cur);
  lab = {
    cid: (sv && sv.cid) || (cd0 && cd0[8]) || (COURSES[0] && COURSES[0][8]),
    gr: (sv && sv.gr) || (cur && cur.gr) || "Firm",
    we: (sv && sv.we) || (cur && cur.we) || "Sunny",
    se: (sv && sv.se) || (cur && cur.se) || "Spring",
    t: labUma(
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
  return lab;
}
function saveLab() {
  try {
    localStorage.setItem(
      LAB_KEY,
      JSON.stringify({
        cid: lab.cid,
        gr: lab.gr,
        we: lab.we,
        se: lab.se,
        t: {
          n: lab.t.n,
          st: lab.t.st,
          ulv: lab.t.ulv,
          plan: lab.t.plan,
          p: lab.t.p,
          d: lab.t.d,
        },
      }),
    );
  } catch {
    /* sem localStorage */
  }
}
/** A pista do Simulator no formato de um PvP (o resto do site lê os mesmos campos). */
function labCourse() {
  const c = COURSES.find((x) => x[8] === lab.cid) || COURSES[0];
  return {
    lab: true,
    // as Umas e cartas do Global (como num campeonato sem data-limite)
    tour: true,
    date: "9999-12-31",
    cid: c[8],
    tr: c[0],
    m: c[1],
    su: c[2] === 2 ? "Dirt" : "Turf",
    dir: TURN[c[4]] || "",
    gr: lab.gr,
    we: lab.we,
    se: lab.se,
  };
}
/** Leva a build de uma Uma (PvP ou campeonato) e a pista dela para o Simulator. */
function openInLab(t, b, cm) {
  loadLab();
  const cd = cm && courseData(cm);
  if (cd) lab.cid = cd[8];
  if (cm) {
    lab.gr = (!cm.lab && raceGround) || cm.gr || lab.gr;
    lab.we = cm.we || lab.we;
    lab.se = cm.se || lab.se;
  }
  lab.t = labUma(
    t.n,
    t.st,
    b && { st: b.st, apt: b.apt, sk: b.sk, fast: b.fast },
    { ulv: t.ulv, p: t.p.slice(), d: t.d.slice() },
  );
  saveLab();
  raceCopy = null;
  raceCmp = "";
  location.hash = "#sim";
}
/** Builds que dá para trazer: veteranas e Umas com build nos PvPs e campeonatos. */
function labSources() {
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
function viewLab() {
  setNav("lab");
  loadLab();
  pickerPvpId = null;
  runnerBlocked = null;
  pickerPvp = labCourse();
  const cm = pickerPvp;
  const t = lab.t;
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
  const { vets, pvps } = labSources();
  // no celular, pista e build já montadas começam fechadas (o resultado sobe na tela)
  const filled = !!(t.n && t.plan && t.plan.st.some(Boolean));
  const courseOpen = foldOpen("lab-course", !(narrow() && filled));
  const buildOpen = foldOpen("lab-build", !(narrow() && filled));
  const buildSum = t.n
    ? [
        esc(t.n),
        esc(t.st || ""),
        t.plan && t.plan.st.some(Boolean) ? t.plan.st.join(" / ") : "",
        t.plan ? `${t.plan.sk.length} skills` : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "No Uma yet";
  const group = (label, items) =>
    items.length
      ? `<optgroup label="${esc(label)}">${items.map(([v, l]) => opt(v, l, false)).join("")}</optgroup>`
      : "";
  $("#app").innerHTML = `
  <section class="lhead"><h1>Simulator</h1></section>
  <div class="labroot">
  <section class="panel labpanel ${foldCls(courseOpen)}">
    ${foldHead("lab-course", "Course", `${esc(courseLine(cm))} · ${cond(cm)}`, courseOpen)}
    <div class="foldb">
    <div class="labrow">
      <label>Track <select data-lab="tr">${tracks.map((x) => opt(x, x, x === cm.tr)).join("")}</select></label>
      <label>Course <select data-lab="cid">${ofTrack
        .map((c) =>
          opt(
            c[8],
            `${c[1]}m · ${c[2] === 2 ? "Dirt" : "Turf"}${LAYOUT[c[3]] ? ` (${LAYOUT[c[3]]})` : ""}`,
            c[8] === cm.cid,
          ),
        )
        .join("")}</select></label>
      <label>Ground <select data-lab="gr">${GROUNDS.map((g) => opt(g, g, g === cm.gr)).join("")}</select></label>
      <label>Weather <select data-lab="we">${WEATHERS.map((g) => opt(g, g, g === cm.we)).join("")}</select></label>
      <label>Season <select data-lab="se">${SEASONS.map((g) => opt(g, g, g === cm.se)).join("")}</select></label>
      <label>Use a PvP <select data-lab="from"><option value="">—</option>${fromPvp}</select></label>
    </div>
    <div class="ln muted">${courseLine(cm)} · ${cond(cm)}</div>
    </div>
  </section>
  <section class="panel labpanel ${foldCls(buildOpen)}">
    ${foldHead("lab-build", "Build", buildSum, buildOpen)}
    <div class="foldb">
    <div class="labrow">
      <button type="button" class="labuma" data-lab="uma">${t.n ? `<span class="av">${charImg(t.n)}</span><b>${esc(t.n)}</b>` : "<b>Choose an Uma</b>"}</button>
      <label>Style <select data-lab="st">${STYLES.map((x) => opt(x, x, x === t.st)).join("")}</select></label>
      ${vets.length || pvps.length ? `<label>Load a build <select data-lab="load"><option value="">—</option>${group("Veterans", vets)}${group("PvP builds", pvps)}</select></label>` : ""}
    </div>
    ${t.n && t.plan ? planHtml(t) : ""}
    </div>
  </section>
  ${t.n && cd ? `<section class="panel labpanel"><div class="label">Race</div><div class="ctab" data-tab="race">${raceTabHtml(t)}</div></section>` : ""}
  </div>`;
  const root = $(".labroot");
  const redo = () => {
    saveLab();
    viewLab();
  };
  root.addEventListener("change", (e) => {
    const el = e.target.closest("[data-lab]");
    if (!el) return;
    const k = el.dataset.lab;
    if (k === "tr") {
      const c = COURSES.filter((x) => x[0] === el.value).sort(
        (a, b) => a[2] - b[2] || a[1] - b[1],
      )[0];
      if (c) lab.cid = c[8];
    } else if (k === "cid") lab.cid = +el.value;
    else if (k === "gr" || k === "we" || k === "se") lab[k] = el.value;
    else if (k === "from") {
      const c = CM_BY_ID.get(el.value);
      const cdx = c && courseData(c);
      if (cdx) {
        lab.cid = cdx[8];
        lab.gr = c.gr || lab.gr;
        lab.we = c.we || lab.we;
        lab.se = c.se || lab.se;
      }
    } else if (k === "st") lab.t.st = el.value;
    else if (k === "load") {
      const [kind, a, b] = el.value.split(":");
      if (kind === "v") {
        const v = vetById(a);
        if (v)
          lab.t = labUma(vetTitle(v), L.VET_STYLES[v.style] || lab.t.st, {
            st: v.st,
            apt: v.apt,
            sk: v.sk,
          });
      } else if (kind === "k") {
        const x = DATA[a] && DATA[a].team[+b];
        const bx = x && buildOfT(x);
        if (bx)
          lab.t = labUma(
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
    if (!e.target.closest('[data-lab="uma"]')) return;
    // todas as Umas do Global, sem filtro de PvP
    const keep = pickerPvp;
    pickerPvp = null;
    pickerUmas = new Map();
    openPicker("char", t.n, "Uma", (v) => {
      if (!v || v === t.n) return;
      const plan = t.plan && t.plan.st.some(Boolean) ? t.plan : null;
      lab.t = labUma(v, t.st, plan, { ulv: t.ulv });
      // aptidões base da nova Uma, se a build ainda não tinha status
      if (!plan) lab.t.plan = newPlan(lab.t);
      raceCopy = null;
      redo();
    });
    pickerPvp = keep;
  });
  if (t.n && t.plan) bindPlan(root, t, saveLab);
  if (t.n && cd) bindRaceEvents(root, t, saveLab);
}
