// Gera grades.js (window.CM_GRADES): o valor de rating de cada skill e as tags de estilo
// (101–104) e de distância (201–204) que mudam esse valor pela aptidão.
// Fonte: dados do jogo do Hakuraku (umdb.json, campo gradeValue de cada skill).
// Uso: node tools/build-grades.js [caminho ou URL do umdb.json]
const fs = require("fs");
const path = require("path");

const SRC =
  process.argv[2] ||
  process.env.GRADES_URL ||
  "https://raw.githubusercontent.com/SSHZ-ORG/hakuraku/master/public/data/umdb.json";

async function load(src) {
  if (/^https?:/.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`umdb.json: HTTP ${res.status}`);
    return res.json();
  }
  return JSON.parse(fs.readFileSync(src, "utf8"));
}

async function buildGrades(src = SRC) {
  const db = await load(src);
  if (!db || !Array.isArray(db.skill) || db.skill.length < 500)
    throw new Error("umdb.json: conteúdo inesperado");
  const out = {};
  for (const s of db.skill.sort((a, b) => a.id - b.id)) {
    if (s.gradeValue == null) continue;
    const tags = (s.tagId || [])
      .map(Number)
      .filter((t) => (t > 100 && t <= 104) || (t > 200 && t <= 204));
    out[s.id] = tags.length ? [s.gradeValue, ...tags] : s.gradeValue;
  }
  const text =
    "// Rating (評価点) de cada skill: valor ou [valor, tags de estilo/distância].\n" +
    "// Gerado por tools/build-grades.js a partir dos dados do jogo do Hakuraku. Não edite à mão.\n" +
    `window.CM_GRADES = ${JSON.stringify(out)};\n`;
  const file = path.join(__dirname, "..", "grades.js");
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  if (old === text) return false;
  fs.writeFileSync(file, text);
  console.log(`grades.js: atualizado (${Object.keys(out).length} skills)`);
  return true;
}

module.exports = { buildGrades };
if (require.main === module)
  buildGrades().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
