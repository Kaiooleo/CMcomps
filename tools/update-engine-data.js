// Baixa os dados do motor de corrida (skills e pistas do Umalator Global) para engine/data/.
// Depois rode `npm run build:engine`. Usado pela atualização automática (.github/workflows/engine-data.yml).
const fs = require("fs");
const path = require("path");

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
  if (!changed) console.log("Nada mudou.");
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
