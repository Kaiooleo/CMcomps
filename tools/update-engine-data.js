// Baixa os dados do motor de corrida (skills e pistas do Umalator Global) para engine/data/
// e os valores de rating das skills (grades.js).
// Depois rode `npm run build:engine`. Usado pela atualização automática (.github/workflows/engine-data.yml).
const fs = require("fs");
const path = require("path");
const { buildGrades } = require("./build-grades");

const BASE =
  process.env.ENGINE_DATA_URL ||
  "https://raw.githubusercontent.com/alpha123/uma-tools/master/umalator-global/";
const FILES = ["skill_data.json", "course_data.json"];
const dir = path.join(__dirname, "..", "engine", "data");

/** O objeto de skills de dentro do worker (minificado) do Umalator japonês. */
function extractSkills(src) {
  const i = src.indexOf('"100011":{alternatives:');
  if (i < 0) return null;
  const s = src.lastIndexOf("{", i);
  let d = 0;
  let q = null;
  for (let j = s; j < src.length; j++) {
    const c = src[j];
    if (q) {
      if (c === "\\") j++;
      else if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") q = c;
    else if (c === "{") d++;
    else if (c === "}" && --d === 0) {
      const text = src.slice(s, j + 1);
      // só dados: nada de chamadas ou variáveis
      if (/[A-Za-z_$][\w$]*\s*\(/.test(text.replace(/"[^"]*"/g, "")))
        return null;
      try {
        return Function(`"use strict"; return (${text});`)();
      } catch {
        return null;
      }
    }
  }
  return null;
}
module.exports = { extractSkills };

if (require.main === module)
  (async () => {
    let changed = false;
    for (const f of FILES) {
      const res = await fetch(BASE + f);
      if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
      const data = await res.json(); // falha se não for JSON válido
      if (!data || typeof data !== "object" || Object.keys(data).length < 50)
        throw new Error(`${f}: conteúdo inesperado`);
      const text = JSON.stringify(data, null, 0);
      const file = path.join(dir, f);
      const old = fs.existsSync(file)
        ? JSON.stringify(JSON.parse(fs.readFileSync(file, "utf8")))
        : "";
      if (old !== text) {
        fs.writeFileSync(file, text);
        changed = true;
        console.log(`${f}: atualizado (${Object.keys(data).length} itens)`);
      } else console.log(`${f}: sem mudanças`);
    }
    // pistas fora do Japão que só o Umalator japonês tem (Longchamp, Santa Anita Park, Del Mar…)
    const jpRes = await fetch(
      process.env.ENGINE_JP_COURSES_URL ||
        "https://raw.githubusercontent.com/alpha123/uma-skill-tools/master/data/course_data.json",
    );
    if (jpRes.ok) {
      const all = await jpRes.json();
      const ext = {};
      for (const [id, c] of Object.entries(all))
        if (c.raceTrackId >= 10201) {
          // laneMax vem 10× maior nessas pistas
          ext[id] =
            c.laneMax > 20000
              ? { ...c, laneMax: Math.round(c.laneMax / 10) }
              : c;
        }
      const text = JSON.stringify(ext);
      const file = path.join(dir, "course_data_jp.json");
      const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
      if (Object.keys(ext).length && old !== text) {
        fs.writeFileSync(file, text);
        changed = true;
        console.log(
          `course_data_jp.json: atualizado (${Object.keys(ext).length} pistas)`,
        );
      }
    }
    // skills que o Umalator Global ainda não tem (Umas que acabaram de chegar): os valores do
    // Umalator japonês, até o Global cadastrar (aí vale o do Global)
    const wRes = await fetch(
      process.env.ENGINE_JP_WORKER_URL ||
        "https://raw.githubusercontent.com/alpha123/uma-tools/master/umalator/simulator.worker.js",
    );
    if (wRes.ok) {
      const jp = extractSkills(await wRes.text());
      const g = JSON.parse(
        fs.readFileSync(path.join(dir, "skill_data.json"), "utf8"),
      );
      if (jp && Object.keys(jp).length > 500) {
        const only = {};
        for (const id of Object.keys(jp).sort()) if (!g[id]) only[id] = jp[id];
        const text = JSON.stringify(only);
        const file = path.join(dir, "skill_data_jp.json");
        const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
        if (old !== text) {
          fs.writeFileSync(file, text);
          changed = true;
          console.log(
            `skill_data_jp.json: atualizado (${Object.keys(only).length} skills)`,
          );
        }
      } else
        console.log("skill_data_jp.json: worker japonês em formato inesperado");
    }
    // valores de rating das skills (grades.js)
    if (await buildGrades()) changed = true;
    if (!changed) console.log("Nada mudou.");
  })().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
