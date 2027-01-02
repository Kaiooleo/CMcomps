/* ---------- Campeonatos: lista, editor e compartilhar por link ---------- */
const MOODS = ["Great", "Good", "Normal", "Bad", "Awful"];
const newTourId = () =>
  "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function viewTours() {
  setNav("tour");
  const today = new Date().toISOString().slice(0, 10);
  const cards = allTours()
    .map((t) => {
      const dates = t.races
        .map((r) => r.date)
        .filter(Boolean)
        .sort();
      const live = dates.length && dates.at(-1) >= today;
      return `<a class="panel tourcard" href="#tour-${esc(t.id)}">
      <span class="label">${live ? "Ongoing" : dates.length ? "Finished" : "Draft"}</span>
      <b>${esc(t.name)}</b>
      <small class="muted">${dates.length ? `${esc(fmtDate(dates[0]))} – ${esc(fmtDate(dates.at(-1)))} · ` : ""}${t.races.length} races · ${t.phases.map((p) => esc(p.name)).join(" → ")}</small>
    </a>`;
    })
    .join("");
  $("#app").innerHTML = `
<section class="lhead"><h1>Tournaments</h1>
  <div class="acts"><button type="button" class="btn" id="t-import">Import</button><a class="btn primary" href="#tedit-new">New tournament</a></div></section>
<section class="tourcards">${cards || '<p class="empty">No tournaments yet.</p>'}</section>`;
  $("#t-import").addEventListener("click", () => {
    const code = window.prompt("Paste the tournament link or code:");
    if (code) importTourCode(code);
  });
}

/* ---------- editor ---------- */
let tourDraft = null; // cópia em edição (só vai para a lista ao salvar)
let tourDraftFor = null; // "new" ou o id do campeonato em edição

function blankTour() {
  const t = L.normalizeTourney({
    id: newTourId(),
    name: "",
    size: 9,
    phases: [
      {
        id: "p1",
        name: "Qualifiers",
        kind: "points",
        points: [15, 12, 10, 8, 6, 5, 4, 3, 2],
        adv: 3,
      },
      { id: "p2", name: "Final", kind: "races" },
    ],
  });
  t.name = "";
  return t;
}
function blankRace(t) {
  const c =
    COURSES.find((x) => x[0] === "Tokyo" && x[1] === 2400) || COURSES[0];
  const last = t.races.at(-1);
  return {
    id: `${t.id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`,
    ph: last ? last.ph : t.phases[0].id,
    label: `Race ${t.races.length + 1}`,
    nm: "",
    date: last ? last.date : "",
    ...courseFields(c),
    se: last ? last.se : "Spring",
    we: last ? last.we : "Sunny",
    gr: last ? last.gr : "Firm",
  };
}
/** Pista do jogo → campos da corrida. */
const courseFields = (c) => ({
  cid: c[8],
  tr: c[0],
  m: c[1],
  su: c[2] === 2 ? "Dirt" : "Turf",
  dir: TURN[c[4]] || "",
});

function viewTourEdit(id) {
  setNav("tour");
  if (!tourDraft || tourDraftFor !== id) {
    const t = id === "new" ? blankTour() : tourById(id);
    if (!t) return location.replace("#tours");
    tourDraft = structuredClone(t);
    tourDraftFor = id;
    delete tourDraft.builtin;
  }
  const t = tourDraft;
  const opt = (v, label, sel) =>
    `<option value="${esc(String(v))}" ${sel ? "selected" : ""}>${esc(label)}</option>`;
  const tracks = [...new Set(COURSES.map((c) => c[0]))].sort();
  const courseOpts = (r) => {
    const seen = {};
    return COURSES.filter((c) => c[0] === r.tr)
      .sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[3] - b[3])
      .map((c) => {
        const l = `${c[1]}m · ${c[2] === 2 ? "Dirt" : "Turf"}${LAYOUT[c[3]] ? ` (${LAYOUT[c[3]]})` : ""}`;
        seen[l] = (seen[l] || 0) + 1;
        return opt(
          c[8],
          seen[l] > 1 ? `${l} #${seen[l]}` : l,
          c[8] === (courseData(r) || [])[8],
        );
      })
      .join("");
  };
  const phaseRow = (p, i) => `<div class="tedrow" data-ph="${i}">
    <label>Name <input data-f="name" value="${esc(p.name)}" maxlength="40"></label>
    <label>Type <select data-f="kind">${opt("points", "Points per place", p.kind === "points")}${opt("races", "Place in each race", p.kind === "races")}</select></label>
    ${p.kind === "points" ? `<label class="wide">Points (1st, 2nd, …) <input data-f="points" value="${esc(p.points.join(", "))}" inputmode="numeric"></label><label>Advance per group <input data-f="adv" type="number" min="0" max="99" value="${p.adv || ""}"></label>${t.umas > 1 ? `<label>Player's points <select data-f="score">${opt("best", "Best Uma", p.score !== "sum")}${opt("sum", "Sum of all Umas", p.score === "sum")}</select></label>` : ""}` : ""}
    <label class="chk"><input type="checkbox" data-f="share" ${p.share ? "checked" : ""}> Same Uma can run again in this phase</label>
    <button type="button" class="btn danger" data-del-ph="${i}" ${t.phases.length < 2 ? "disabled" : ""} aria-label="Remove phase">×</button>
  </div>`;
  const raceRow = (r, i) => {
    const ph = L.tourneyPhase(t, r);
    return `<div class="tedrow" data-race="${i}">
    <label>Phase <select data-f="ph">${t.phases.map((p) => opt(p.id, p.name, p.id === r.ph)).join("")}</select></label>
    <label>Label <input data-f="label" value="${esc(r.label)}" maxlength="30"></label>
    <label>Race name <input data-f="nm" value="${esc(r.nm)}" maxlength="60"></label>
    <label>Date <input data-f="date" type="date" value="${esc(r.date)}"></label>
    <label>Track <select data-f="tr">${tracks.map((x) => opt(x, x, x === r.tr)).join("")}</select></label>
    <label>Course <select data-f="cid">${courseOpts(r)}</select></label>
    <label>Season <select data-f="se">${SEASONS.map((x) => opt(x, x, x === r.se)).join("")}</select></label>
    <label>Weather <select data-f="we">${WEATHERS.map((x) => opt(x, x, x === r.we)).join("")}</select></label>
    <label>Ground <select data-f="gr">${GROUNDS.map((x) => opt(x, x, x === r.gr)).join("")}</select></label>
    ${ph.kind === "races" ? `<label>Advance <input data-f="adv" type="number" min="0" max="99" value="${r.adv || ""}" placeholder="Champion"></label>` : ""}
    <button type="button" class="btn danger" data-del-race="${i}" aria-label="Remove race">×</button>
  </div>`;
  };
  const charNames = [...new Set(CAT.chars.map((c) => L.baseName(c.n)))].sort();
  $("#app").innerHTML = `<div id="tedroot">
<section class="lhead"><h1>${id === "new" ? "New tournament" : "Edit tournament"}</h1>
  <div class="acts"><a class="btn" href="${id === "new" ? "#tours" : `#tour-${esc(t.id)}`}">Cancel</a><button type="button" class="btn primary" id="ted-save">Save</button></div></section>
<section class="panel tedit">
  <div class="label">General</div>
  <div class="tedrow" data-gen>
    <label class="wide">Name <input data-f="name" value="${esc(t.name)}" maxlength="60" required></label>
    <label class="wide">Description <input data-f="note" value="${esc(t.note)}" maxlength="200"></label>
    <label>Time <input data-f="time" value="${esc(t.time)}" maxlength="20" placeholder="20:00 BRT"></label>
    <label>Mood <select data-f="mood">${MOODS.map((m) => opt(m, m, m === t.mood)).join("")}</select></label>
    <label>Umas per room <input data-f="size" type="number" min="2" max="18" value="${t.size}"></label>
    <label>Umas per player <input data-f="umas" type="number" min="1" max="3" value="${t.umas}"></label>
    <label>Repeat <select data-f="repeat">${opt("all", "An Uma runs once in the tournament", t.repeat === "all")}${opt("phase", "An Uma runs once per phase", t.repeat === "phase")}${opt("free", "Umas can repeat", t.repeat === "free")}</select></label>
    <label class="chk"><input type="checkbox" data-f="versions" ${t.versions ? "checked" : ""}> Other versions count as the same character</label>
  </div>
</section>
<section class="panel tedit">
  <div class="label">Ban list</div>
  <div class="tbans">${t.bans.map((b, i) => `<span class="tban">${esc(b)}<button type="button" class="x" data-del-ban="${i}" aria-label="Remove ${esc(b)}">×</button></span>`).join("")}</div>
  <div class="tedrow"><label class="wide">Add <input id="ted-ban" list="ted-chars" placeholder="Character"></label><datalist id="ted-chars">${charNames.map((n) => `<option value="${esc(n)}">`).join("")}</datalist><button type="button" class="btn" id="ted-addban">Ban</button></div>
</section>
<section class="panel tedit">
  <div class="label">Phases</div>
  ${t.phases.map(phaseRow).join("")}
  <button type="button" class="btn" id="ted-addph">+ Add phase</button>
</section>
<section class="panel tedit">
  <div class="label">Races</div>
  ${t.races.map(raceRow).join("")}
  <button type="button" class="btn" id="ted-addrace">+ Add race</button>
</section>
<section class="panel tedit">
  <div class="label">Players</div>
  <label class="wide">In-game name = name on the standings, one per line
  <textarea id="ted-nicks" rows="4" placeholder="Kaioo = Kaio">${esc(
    Object.entries(t.nicks)
      .map(([a, b]) => `${a} = ${b}`)
      .join("\n"),
  )}</textarea></label>
</section>
${id !== "new" ? `<div class="toptbar"><button type="button" class="btn danger" id="ted-del">${t.id === (TOUR_BUILTIN && TOUR_BUILTIN.id) ? "Undo my changes" : "Delete tournament"}</button></div>` : ""}</div>`;
  bindTourEdit(id);
}

function bindTourEdit(id) {
  const t = tourDraft;
  const redraw = () => {
    const y = window.scrollY;
    viewTourEdit(id);
    window.scrollTo(0, y);
  };
  const num = (v) => (v === "" ? null : parseInt(v, 10));
  $("#tedroot").addEventListener("change", (e) => {
    const el = e.target.closest("[data-f]");
    if (!el) return;
    const f = el.dataset.f;
    const v = el.type === "checkbox" ? el.checked : el.value;
    const gen = el.closest("[data-gen]");
    const phRow = el.closest("[data-ph]");
    const raceRow = el.closest("[data-race]");
    if (gen) {
      t[f] = f === "size" || f === "umas" ? num(v) : v;
      if (f === "umas") redraw();
      return;
    }
    if (phRow) {
      const p = t.phases[+phRow.dataset.ph];
      if (f === "points")
        p.points = String(v)
          .split(/[^\d]+/)
          .filter(Boolean)
          .map(Number);
      else if (f === "adv") p.adv = num(v);
      else p[f] = v;
      if (f === "kind") redraw();
      return;
    }
    if (raceRow) {
      const r = t.races[+raceRow.dataset.race];
      if (f === "tr") {
        const c = COURSES.filter((x) => x[0] === v).sort(
          (a, b) => a[2] - b[2] || a[1] - b[1],
        )[0];
        if (c) Object.assign(r, courseFields(c));
        redraw();
      } else if (f === "cid") {
        const c = COURSES.find((x) => x[8] === +v);
        if (c) Object.assign(r, courseFields(c));
      } else if (f === "adv") {
        const n = num(v);
        if (n) r.adv = n;
        else delete r.adv;
      } else {
        r[f] = v;
        if (f === "ph") redraw();
      }
    }
  });
  $("#ted-addban").addEventListener("click", () => {
    const v = $("#ted-ban").value.trim();
    if (v && !t.bans.includes(v)) t.bans.push(v);
    redraw();
  });
  document.querySelectorAll("[data-del-ban]").forEach((b) =>
    b.addEventListener("click", () => {
      t.bans.splice(+b.dataset.delBan, 1);
      redraw();
    }),
  );
  $("#ted-addph").addEventListener("click", () => {
    t.phases.push({
      id: "p" + Date.now().toString(36),
      name: `Phase ${t.phases.length + 1}`,
      kind: "races",
      points: [],
      adv: null,
      share: false,
    });
    redraw();
  });
  document.querySelectorAll("[data-del-ph]").forEach((b) =>
    b.addEventListener("click", () => {
      const p = t.phases[+b.dataset.delPh];
      if (
        t.races.some((r) => r.ph === p.id) &&
        !confirm(`Remove ${p.name}? Its races move to the first phase.`)
      )
        return;
      t.phases.splice(+b.dataset.delPh, 1);
      for (const r of t.races) if (r.ph === p.id) r.ph = t.phases[0].id;
      redraw();
    }),
  );
  $("#ted-addrace").addEventListener("click", () => {
    t.races.push(blankRace(t));
    redraw();
  });
  document.querySelectorAll("[data-del-race]").forEach((b) =>
    b.addEventListener("click", () => {
      const r = t.races[+b.dataset.delRace];
      if (
        (DATA[r.id] || (t.results[r.id] || []).length) &&
        !confirm(`Remove ${r.label}? Its results go with it.`)
      )
        return;
      t.races.splice(+b.dataset.delRace, 1);
      delete t.results[r.id];
      redraw();
    }),
  );
  $("#ted-save").addEventListener("click", () => {
    if (!t.name.trim()) {
      status("Give the tournament a name.", true);
      return;
    }
    t.nicks = {};
    for (const ln of $("#ted-nicks").value.split("\n")) {
      const m = /^(.+?)\s*=\s*(.+)$/.exec(ln.trim());
      if (m) t.nicks[m[1].trim()] = m[2].trim();
    }
    t.rev = Date.now();
    const saved = putTour(t);
    tourDraft = null;
    status("Tournament saved");
    location.hash = "tour-" + saved.id;
  });
  const del = $("#ted-del");
  if (del)
    del.addEventListener("click", () => {
      const builtin = TOUR_BUILTIN && t.id === TOUR_BUILTIN.id;
      if (
        !confirm(
          builtin
            ? "Undo your changes to this tournament?"
            : `Delete ${t.name}? Your picks for its races stay saved.`,
        )
      )
        return;
      tourStore = tourStore.filter((x) => x.id !== t.id);
      saveTours();
      tourDraft = null;
      location.hash = builtin ? "tour-" + t.id : "tours";
    });
}

/* ---------- compartilhar por link (campeonato + resultados, compactado) ---------- */
async function packTour(t) {
  const json = JSON.stringify({ ...t, builtin: undefined });
  const stream = new Blob([json])
    .stream()
    .pipeThrough(new window.CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return window
    .btoa(bin)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
async function unpackTour(code) {
  const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return L.normalizeTourney(JSON.parse(await new Response(stream).text()));
}
async function shareTour(t) {
  try {
    const url = `${location.origin}${location.pathname}#tj=${await packTour(t)}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches)
      await navigator.share({ title: t.name, url });
    else {
      await navigator.clipboard.writeText(url);
      status(
        "Link copied. Whoever opens it gets this tournament and its standings.",
      );
    }
  } catch (e) {
    if (!e || e.name !== "AbortError")
      status("Could not create the link.", true);
  }
}
/** Abre um link/código de campeonato: cria ou atualiza a cópia deste navegador. */
async function importTourCode(text) {
  const code = String(text)
    .trim()
    .replace(/^.*#tj=/, "");
  let t;
  try {
    t = await unpackTour(code);
  } catch {
    status("This is not a tournament link.", true);
    return;
  }
  const old = tourById(t.id);
  if (
    old &&
    !old.builtin &&
    old.rev > t.rev &&
    !confirm(`Your copy of ${t.name} is newer than this link. Replace it?`)
  ) {
    location.replace("#tour-" + t.id);
    return;
  }
  putTour(t);
  status(old ? `${t.name} updated` : `${t.name} added`);
  location.replace("#tour-" + t.id);
}
