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
          c.laneMax > 20000 ? { ...c, laneMax: Math.round(c.laneMax / 10) } : c;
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
  // valores de rating das skills (grades.js)
  if (await buildGrades()) changed = true;
  if (!changed) console.log("Nada mudou.");
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
