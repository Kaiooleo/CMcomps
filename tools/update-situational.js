// Peso das skills que dependem das outras Umas (posição, ultrapassagem, bloqueio, rushed) para o
// Finder. Base: a ativação dessas skills por estilo nas simulações de sala inteira do Hakuraku
// (SimData, times reais dos jogadores em cada CM), comparada com a do nosso simulador na mesma pista.
// Para cada CM: (ativação no Hakuraku ÷ a de uma skill que sempre pode ativar, para tirar a Wit)
// ÷ ativação no nosso simulador (sem Wit). O peso é a mediana disso entre os CMs: o meta de um CM
// sozinho não decide. Por fim, relativo ao estilo em que a skill é mais comum (esse fica com 1).
// Uso: node tools/update-situational.js [--raw arquivo.json] [--save-raw arquivo.json]
// Sem --raw, baixa do Hakuraku. Precisa do raceengine.js já gerado. Usado pela atualização automática.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const API = process.env.HAKURAKU_URL || "https://hakuraku.moe";
// condições que dependem das outras Umas
const SIT =
  /order|overtake|blocked|near_count|near_lane|bashin_diff|change_order|surrounded|temptation|compete_fight|is_behind_in|visiblehorse|distance_diff/;
// skill de referência para a Wit: sempre pode ativar (todas as curvas)
const BASE_SKILL = "200331";
const STYLES = {
  Nige: "Front Runner",
  Senko: "Pace Chaser",
  Sashi: "Late Surger",
  Oikomi: "End Closer",
  Oonige: "Runaway",
};
const MIN_OWNED = 2000;

function loadEngine() {
  const ctx = { window: {}, console, Map, Set, Math };
  ctx.globalThis = ctx;
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(
    fs.readFileSync(path.join(ROOT, "raceengine.js"), "utf8"),
    ctx,
  );
  return ctx.window.CMRace;
}
function loadWindowFile(file, name) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx);
  return ctx.window[name];
}

async function fetchRaw() {
  const get = async (u) => {
    const r = await fetch(API + u, {
      headers: { "user-agent": "CMComps (github.com/Kaiooleo/CMcomps)" },
    });
    if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`);
    return r.json();
  };
  const man = await get("/api/simdata/manifest");
  const snapshots = [];
  for (const s of man.snapshots || []) {
    const ov = await get(
      `/api/simdata/snapshots/${encodeURIComponent(s.snapshotId)}/skills/overview?counts=builds-v2`,
    );
    snapshots.push({
      cmId: s.cmId,
      snapshotId: s.snapshotId,
      course: s.meta && s.meta.course,
      columns: ov.columns,
      rows: ov.rows,
      variants: ov.variants,
    });
  }
  return { snapshots };
}

/** A pista do CM no nosso catálogo (mesma escolha da aba Race). */
function cmCourse(cmId, catalog, courses) {
  const cm = catalog.cms.find(
    (c) => c.id.toLowerCase() === String(cmId).toLowerCase().split("-")[0],
  );
  if (!cm) return null;
  const su = cm.su === "Dirt" ? 2 : 1;
  const m = courses.filter(
    (c) => c[0] === cm.tr && c[1] === cm.m && c[2] === su,
  );
  const cd = m.find((c) => c[3] === 3) || m[0];
  if (!cd) return null;
  const WEATHER = { Sunny: 1, Cloudy: 2, Rain: 3, Rainy: 3, Snow: 4, Snowy: 4 };
  const SEASON = { Spring: 1, Summer: 2, Autumn: 3, Fall: 3, Winter: 4 };
  return {
    courseId: cd[8],
    ground: Math.max(0, ["Firm", "Good", "Soft", "Heavy"].indexOf(cm.gr)),
    weather: WEATHER[cm.we] || 1,
    season: SEASON[cm.se] || 1,
  };
}

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

/** Peso por skill e estilo: { id: { "Pace Chaser": 0.42, … } } (também para as variantes). */
function compute(raw, R, catalog, courses, skillData) {
  const situational = (id) => {
    const d = skillData[id];
    return (
      d &&
      d.alternatives.some((a) =>
        SIT.test(`${a.condition || ""}&${a.precondition || ""}`),
      ) &&
      d.alternatives.some((a) => a.effects.some((e) => e.target === 1))
    );
  };
  const ratios = {}; // id → estilo → [razão por CM]
  const members = {}; // id do grupo → ids
  for (const snap of raw.snapshots) {
    const where = cmCourse(snap.cmId, catalog, courses);
    if (!where) continue;
    const col = (n) => snap.columns.indexOf(n);
    const [cI, sI, oI, aI] = ["skillId", "style", "owned", "activated"].map(
      col,
    );
    const rate = {}; // grupo → estilo → taxa
    for (const r of snap.rows) {
      if (!STYLES[r[sI]] || r[oI] < MIN_OWNED) continue;
      (rate[r[cI]] = rate[r[cI]] || {})[STYLES[r[sI]]] = r[aI] / r[oI];
    }
    const base = rate[BASE_SKILL] || {};
    for (const [g, byStyle] of Object.entries(rate)) {
      const ids = (snap.variants && snap.variants[g]) || [Number(g)];
      members[g] = ids.map(String);
      // a primeira do grupo que é do motor e depende das outras Umas
      const id = members[g].find((x) => situational(x) && !/^9/.test(x));
      if (!id) continue;
      for (const [style, hk] of Object.entries(byStyle)) {
        if (!base[style]) continue;
        const o = {
          ...where,
          mood: 2,
          style,
          st: [1200, 1000, 1100, 800, 1200],
          distApt: "A",
          surfApt: "A",
          styleApt: "A",
          skills: [id],
          samples: 40,
          witChecks: false,
        };
        let ours = 0;
        try {
          ours = ((R.simulate(o).skills || {})[id] || {}).rate || 0;
        } catch {
          continue;
        }
        if (ours < 0.05) continue; // o nosso nunca ativa: o peso não ajuda
        const k = ((ratios[g] = ratios[g] || {})[style] =
          ratios[g][style] || []);
        k.push(Math.min(1, hk / base[style] / ours));
      }
    }
  }
  const factor = {};
  for (const [g, byStyle] of Object.entries(ratios)) {
    const out = {};
    for (const [style, list] of Object.entries(byStyle))
      if (list.length) out[style] = median(list);
    if (!Object.keys(out).length) continue;
    // relativo ao estilo em que a skill é mais comum: esse fica com 1 (sem desconto) e só perde
    // valor o estilo em que ativar é incomum. A referência é pelo menos 0,8, para que uma skill rara
    // em qualquer estilo (ou de um estilo só) ainda tenha desconto
    const ref = Math.max(0.8, ...Object.values(out));
    for (const st of Object.keys(out))
      out[st] = Math.min(1, Math.round((out[st] / ref) * 100) / 100);
    for (const id of members[g] || [g]) factor[id] = out;
  }
  return factor;
}

async function main() {
  const args = process.argv.slice(2);
  const at = (f) => (args.indexOf(f) >= 0 ? args[args.indexOf(f) + 1] : null);
  const raw = at("--raw")
    ? JSON.parse(fs.readFileSync(at("--raw"), "utf8"))
    : await fetchRaw();
  if (at("--save-raw")) fs.writeFileSync(at("--save-raw"), JSON.stringify(raw));
  const R = loadEngine();
  const catalog = loadWindowFile("data.js", "CM_CATALOG");
  const courses = loadWindowFile("courses.js", "CM_COURSES");
  const skillData = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "engine", "data", "skill_data.json"),
      "utf8",
    ),
  );
  const factor = compute(raw, R, catalog, courses, skillData);
  const out = {
    _source: `Hakuraku SimData (${API}/simdata), CMs: ${raw.snapshots.map((s) => s.cmId).join(", ")}`,
    factor,
  };
  fs.writeFileSync(
    path.join(ROOT, "engine", "data", "situational.json"),
    JSON.stringify(out),
  );
  console.log("situational.json:", Object.keys(factor).length, "skills");
}

if (require.main === module)
  main().catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  });
module.exports = { compute, cmCourse };
