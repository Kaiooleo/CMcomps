// Monta raceengine.js: o motor de corrida (engine/, TypeScript) num arquivo só para o navegador.
// Usa só o TypeScript (tira os tipos de cada arquivo) e junta os módulos com um require simples.
// Rodar: node tools/build-engine.js   (precisa do pacote typescript)
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.join(__dirname, "..");
const dir = path.join(root, "engine");
const files = [
  "race.ts",
  ...fs
    .readdirSync(path.join(dir, "vendor"))
    .filter((f) => f.endsWith(".ts"))
    .sort()
    .map((f) => "vendor/" + f),
];
const mods = files.map((f) => {
  const src = fs.readFileSync(path.join(dir, f), "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      isolatedModules: true,
      esModuleInterop: false,
    },
    fileName: f,
  }).outputText;
  const id = f.replace(/\.ts$/, "");
  return `${JSON.stringify(id)}: function (require, module, exports) {\n${out}\n}`;
});
// Pistas: as do Umalator Global e, das que só existem no japonês (Santa Anita Park, Del Mar),
// as de course_data_jp.json; pista do Global sem subidas cadastradas pega as do japonês.
const courses = () => {
  const g = JSON.parse(
    fs.readFileSync(path.join(dir, "data", "course_data.json"), "utf8"),
  );
  const f = path.join(dir, "data", "course_data_jp.json");
  const jp = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  for (const [id, c] of Object.entries(jp)) {
    if (!g[id]) g[id] = c;
    else if (!(g[id].slopes || []).length && (c.slopes || []).length)
      g[id] = { ...g[id], slopes: c.slopes };
  }
  return JSON.stringify(g);
};
// Skills: as do Umalator Global e, das que ele ainda não tem (Umas recém-chegadas), as do
// japonês (skill_data_jp.json), marcadas com jp: 1 para o site avisar.
const skills = () => {
  const g = JSON.parse(
    fs.readFileSync(path.join(dir, "data", "skill_data.json"), "utf8"),
  );
  const f = path.join(dir, "data", "skill_data_jp.json");
  const jp = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  for (const [id, sk] of Object.entries(jp))
    if (!g[id]) g[id] = { ...sk, jp: 1 };
  // recarga curta (dados do GameTora): skill → versão → segundos base
  const cf = path.join(dir, "data", "skill_cooldown.json");
  const cds = fs.existsSync(cf)
    ? JSON.parse(fs.readFileSync(cf, "utf8")).cooldown
    : {};
  for (const [id, alts] of Object.entries(cds))
    if (g[id])
      g[id] = {
        ...g[id],
        alternatives: g[id].alternatives.map((a, i) =>
          alts[i] != null ? { ...a, cooldown: alts[i] } : a,
        ),
      };
  return JSON.stringify(g);
};
// Peso das skills que dependem das outras Umas (tools/update-situational.js, base Hakuraku)
const situational = () => {
  const f = path.join(dir, "data", "situational.json");
  return fs.existsSync(f)
    ? JSON.stringify(JSON.parse(fs.readFileSync(f, "utf8")).factor || {})
    : "{}";
};
const bundle = `/*! Motor de corrida: uma-skill-tools / uma-tools (alpha123) e uma-course-skill-ranker (thdabezt),
 * adaptado para este site. GPL-3.0-or-later: veja LICENSE e engine/.
 * Arquivo gerado por tools/build-engine.js a partir de engine/ — não edite à mão. */
(function () {
  "use strict";
  var COURSE_DATA = ${courses()};
  var SKILL_DATA = ${skills()};
  var SITUATIONAL = ${situational()};
  var defs = {
${mods.join(",\n")}
  };
  var cache = {};
  function resolve(from, req) {
    var parts = from.split("/");
    parts.pop();
    req.split("/").forEach(function (p) {
      if (p === "..") parts.pop();
      else if (p !== ".") parts.push(p);
    });
    return parts.join("/");
  }
  function load(id) {
    if (cache[id]) return cache[id].exports;
    var module = (cache[id] = { exports: {} });
    defs[id].call(null, function (r) {
      return load(resolve(id, r));
    }, module, module.exports);
    return module.exports;
  }
  window.CMRace = load("race");
})();
`;
fs.writeFileSync(path.join(root, "raceengine.js"), bundle);
console.log("raceengine.js", Math.round(bundle.length / 1024), "KB");
