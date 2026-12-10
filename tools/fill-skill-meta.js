// Completa em skillnames.js as skills que chegaram sem raridade, ícone e custo (Umas novas):
// pega do Umalator japonês (raridade dos dados de corrida; ícone, custo e ordem do skill_meta).
// As evoluídas ficam com o custo da dourada de onde vêm (com a branca de baixo).
// Uso: node tools/fill-skill-meta.js [arquivo do worker japonês]
const fs = require("fs");
const path = require("path");
const { extractSkills } = require("./update-engine-data");

const URL =
  "https://raw.githubusercontent.com/alpha123/uma-tools/master/umalator/simulator.worker.js";

/** O objeto { id: { baseCost, groupId, iconId, order } } de dentro do worker. */
function extractMeta(src) {
  const i = src.indexOf('"100011":{baseCost:');
  if (i < 0) return null;
  const s = src.lastIndexOf("{", i);
  let d = 0;
  for (let j = s; j < src.length; j++) {
    if (src[j] === "{") d++;
    else if (src[j] === "}" && --d === 0) {
      const text = src.slice(s, j + 1);
      if (/[A-Za-z_$][\w$]*\s*\(/.test(text.replace(/"[^"]*"/g, "")))
        return null;
      return Function(`"use strict"; return (${text});`)();
    }
  }
  return null;
}

(async () => {
  const src = process.argv[2]
    ? fs.readFileSync(process.argv[2], "utf8")
    : await (await fetch(URL)).text();
  const data = extractSkills(src);
  const meta = extractMeta(src);
  if (!data || !meta) throw new Error("worker japonês em formato inesperado");
  const file = path.join(__dirname, "..", "skillnames.js");
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const at = (name) =>
    lines.findIndex((l) => l.startsWith(`window.${name} = `));
  const read = (i, name) =>
    JSON.parse(lines[i].slice(`window.${name} = `.length).replace(/;$/, ""));
  const iS = at("CM_SKILLS");
  const iO = at("CM_SKILL_ORDER");
  const skills = read(iS, "CM_SKILLS");
  const order = read(iO, "CM_SKILL_ORDER");
  let n = 0;
  for (const [id, s] of Object.entries(skills)) {
    if (s[1]) continue;
    const d = data[id];
    const m = meta[id];
    if (!d || !m) continue;
    const evo = d.rarity === 6;
    s[1] = d.rarity;
    s[2] = +m.iconId || 0;
    s[3] = m.baseCost || 0;
    s[4] =
      evo || d.rarity >= 3
        ? Math.floor(+id / 10)
        : +m.groupId || Math.floor(+id / 10);
    if (order[id] == null && m.order != null) order[id] = m.order;
    n++;
  }
  // evoluídas custam o mesmo que a dourada de onde vêm, com a branca de baixo (a dourada
  // comprada leva as duas). O grupo do skill_meta é o da dourada.
  const L = require("../logic.js");
  let c = 0;
  for (const [id, s] of Object.entries(skills)) {
    if (s[1] !== 6 || !meta[id]) continue;
    const g = meta[id].groupId;
    const gold = [1, 2, 3]
      .map((k) => +(g + k))
      .find((x) => skills[x] && skills[x][1] === 2);
    const full = gold ? L.effectiveSp({ sk: [[gold]] }, skills) : 0;
    if (full && s[3] !== full) {
      s[3] = full;
      c++;
    }
  }
  console.log(`skillnames.js: custo de ${c} evoluídas`);
  const end = (i) => (lines[i].endsWith(";") ? ";" : "");
  lines[iS] = `window.CM_SKILLS = ${JSON.stringify(skills)}${end(iS)}`;
  lines[iO] = `window.CM_SKILL_ORDER = ${JSON.stringify(order)}${end(iO)}`;
  fs.writeFileSync(file, lines.join("\n"));
  console.log(`skillnames.js: ${n} skills completadas`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
