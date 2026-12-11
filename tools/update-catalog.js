#!/usr/bin/env node
/*
 * Atualiza o catálogo de Umas e cartas com o GameTora (JP e datas do Global).
 *
 *   node tools/update-catalog.js            baixa do GameTora e grava data.js, skills.js, theme.js e imagens
 *   node tools/update-catalog.js --src f    usa um JSON salvo ({ cards, sups, chars, skills }), sem imagens
 *
 * O que muda:
 *  - Uma (roupa) ou carta SR/SSR nova no JP: entra no catálogo, com nome, datas, aptidões base,
 *    única, cor do tema (personagem nova) e as imagens (pose em img/s, carta em img/c).
 *  - Já existentes: a data do Global (re) passa a ser a do GameTora quando ele tem; a estimativa
 *    ("est") sai.
 * Precisa de "sharp" para converter as imagens (npm install --no-save sharp).
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const GT = "https://gametora.com";
const MEDIA = "https://media.gametora.com";

// versão (GameTora) → nome da roupa no site
const VERSIONS = {
  summer: "Summer",
  anime_collab: "Anime Collab",
  fantasy: "Fantasy",
  wedding: "Wedding",
  full_armor: "Full Armor",
  halloween: "Halloween",
  fall_festival: "Festival",
  christmas: "Christmas",
  new_year: "New Year",
  valentine: "Valentine",
  ballroom: "Ballroom",
  cheerleader: "Cheerleader",
  camping: "Camping",
  commander: "Commander",
  grand_live: "Grand Concert",
  steampunk: "Steampunk",
  blaze: "BLAZE",
  sports_fest: "Sports Festival",
  summer_trip: "Summer Trip",
  larc: "Project L'Arc",
  uaf: "U.A.F.",
  warfare: "Warfare",
  alt: "Alt Version",
  gff: "Great Food Festival",
  autumn: "Autumn",
  mecha: "Mecha",
  twinkle: "The Twinkle Legends",
  parade: "Parade",
  island: "Deserted Island",
  fairytale: "Fairytale",
  onsen: "Onsen",
  beyond_dreams: "Beyond Dreams",
  tracen_ken: "Tracen-ken",
  five_point_five_anni: "5.5th Anni",
  shuntaisai: "Shuntaisai",
};
const versionName = (v) =>
  VERSIONS[v] ||
  v
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
const TYPES = {
  speed: "Speed",
  stamina: "Stamina",
  power: "Power",
  guts: "Guts",
  intelligence: "Wit",
  friend: "Pal",
  group: "Group",
};
const APT = { S: 8, A: 7, B: 6, C: 5, D: 4, E: 3, F: 2, G: 1 };

/* ---------- arquivos do site: cada dado é uma linha "window.X = {...};" ---------- */
function readVar(file, name) {
  const text = fs.readFileSync(path.join(ROOT, file), "utf8");
  const m = new RegExp(`^window\\.${name} = (.*);$`, "m").exec(text);
  if (!m) throw new Error(`${name} não encontrado em ${file}`);
  return JSON.parse(m[1]);
}
function writeVar(file, name, value) {
  const p = path.join(ROOT, file);
  const text = fs.readFileSync(p, "utf8");
  const re = new RegExp(`^window\\.${name} = .*;$`, "m");
  fs.writeFileSync(
    p,
    text.replace(re, () => `window.${name} = ${JSON.stringify(value)};`),
  );
}

/* ---------- dados do GameTora ---------- */
async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}
async function fromGameTora() {
  const man = await getJson(`${GT}/data/manifests/umamusume.json`);
  const get = (n) => getJson(`${GT}/data/umamusume/${n}.${man[n]}.json`);
  const [cards, sups, chars, skills, rel, mem, relGl, memGl] =
    await Promise.all(
      [
        "character-cards",
        "support-cards",
        "characters",
        "skills",
        "db-files/succession_relation",
        "db-files/succession_relation_member",
        "en/db-files/succession_relation",
        "en/db-files/succession_relation_member",
      ].map(get),
    );
  return {
    cards,
    sups,
    chars,
    skills,
    affinity: { jp: [rel, mem], gl: [relGl, memGl] },
  };
}

/** Cor do tema: a principal; se for preta/cinza (pouca cor), a secundária. */
function themeColor(ch) {
  const dull = (hex) => {
    const n = parseInt(hex, 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255];
    const max = Math.max(...c),
      min = Math.min(...c);
    return max < 40 || (max - min) / (max || 1) < 0.2;
  };
  const main = (ch.color_main || "").toLowerCase();
  const sub = (ch.color_sub || "").toLowerCase();
  if (main && !dull(main)) return main;
  return sub || main || null;
}

/** Mudanças no catálogo (sem tocar em arquivos): o que entra e o que muda. */
function plan(src, site) {
  const { catalog, cardName, baseApt, uniqueSkill, uniqueName, themes } = site;
  const out = { chars: [], cards: [], dates: 0, images: [] };
  const skillName = new Map(
    src.skills.map((s) => [s.id, s.name_en || s.enname || null]),
  );
  const charOf = new Map(src.chars.map((c) => [c.char_id, c]));
  const byName = new Map(catalog.chars.map((c) => [c.n, c]));
  // Umas: carta nova pelo id (CM_CARD_NAME tem todas as já conhecidas)
  for (const c of src.cards) {
    if (!c.release) continue;
    const n = c.version
      ? `${c.name_en} (${versionName(c.version)})`
      : c.name_en;
    const known = cardName[c.card_id] || (byName.has(n) && n);
    if (known) {
      const e = byName.get(known);
      if (e && c.release_en && e.re !== c.release_en) {
        e.re = c.release_en;
        delete e.est;
        out.dates++;
      }
      continue;
    }
    const e = {
      n,
      i: `chr_icon_${c.char_id}_${c.card_id}_01.webp`,
      s: `chara_stand_${c.char_id}_${c.card_id}.webp`,
      rj: c.release,
      ...(c.release_en ? { re: c.release_en } : {}),
    };
    catalog.chars.push(e);
    byName.set(n, e);
    cardName[c.card_id] = n;
    if (Array.isArray(c.aptitude) && c.aptitude.length === 10)
      baseApt[c.card_id] = c.aptitude.map((a) => APT[a] || 0);
    const u = (c.skills_unique || [])[0];
    if (u) {
      uniqueSkill[c.card_id] = u;
      if (skillName.get(u)) uniqueName[c.card_id] = skillName.get(u);
    }
    const ch = charOf.get(c.char_id);
    if (ch && !themes[c.char_id]) {
      const col = themeColor(ch);
      if (col) themes[c.char_id] = col;
    }
    out.chars.push(n);
    out.images.push({
      url: `${GT}/images/umamusume/characters/chara_stand_${c.char_id}_${c.card_id}.png`,
      file: `img/s/${e.s}`,
      key: e.s,
      size: [512, 512],
    });
  }
  // cartas SR e SSR
  const cardById = new Map(catalog.cards.map((c) => [String(c.id), c]));
  for (const s of src.sups) {
    if (s.rarity < 2 || !s.release) continue;
    const e = cardById.get(String(s.support_id));
    if (e) {
      if (s.release_en && e.re !== s.release_en) {
        e.re = s.release_en;
        delete e.est;
        out.dates++;
      }
      continue;
    }
    const t = (s.title_en || s.title_ja || "").replace(/^\[|\]$/g, "");
    const name = s.name_en_gl || s.char_name;
    const ne = {
      k: `${name}\n[${t}]`,
      n: name,
      t,
      ty: TYPES[s.type] || s.type,
      r: s.rarity >= 3 ? "SSR" : "SR",
      id: String(s.support_id),
      im: `tex_support_card_${s.support_id}.webp`,
      rj: s.release,
      ...(s.release_en ? { re: s.release_en } : {}),
    };
    catalog.cards.push(ne);
    cardById.set(ne.id, ne);
    out.cards.push(`${name} [${t}]`);
    out.images.push({
      url: `${MEDIA}/umamusume/supports/full/${s.support_id}.png`,
      file: `img/c/${ne.im}`,
      key: ne.im,
      size: [360, 480],
    });
  }
  return out;
}

/**
 * Afinidade (affinity.js): grupos de cada personagem e pontos de cada grupo (os de 1 ponto
 * ficam de fora), no JP e no Global. jpOnly: quem já está nos dados do Global mas ainda não
 * saiu lá como Uma jogável (os grupos dela ainda estão incompletos): o site usa os do JP.
 */
function writeAffinity(aff, src) {
  const build = ([rel, mem]) => {
    const p = {};
    for (const r of rel)
      if (r.relation_point !== 1) p[r.relation_type] = r.relation_point;
    const g = {};
    for (const x of mem)
      (g[x.chara_id] = g[x.chara_id] || []).push(x.relation_type);
    return { p, g };
  };
  const jp = build(aff.jp);
  const gl = build(aff.gl);
  const names = new Map(src.chars.map((c) => [String(c.char_id), c.name_en]));
  const outGl = new Set(
    src.cards.filter((c) => c.release_en).map((c) => String(c.char_id)),
  );
  const jpOnly = Object.keys(gl.g).filter((id) => jp.g[id] && !outGl.has(id));
  const p = path.join(ROOT, "affinity.js");
  let text = fs.readFileSync(p, "utf8");
  text = text.replace(
    /^window\.CM_AFFINITY = .*;$/m,
    () => `window.CM_AFFINITY = ${JSON.stringify({ jp, gl })};`,
  );
  text = text.replace(
    /window\.CM_AFFINITY\.jpOnly = \[[\s\S]*?\];/,
    () =>
      `window.CM_AFFINITY.jpOnly = [\n${jpOnly.map((id) => `  "${id}", // ${names.get(id) || ""}`).join("\n")}${jpOnly.length ? "\n" : ""}];`,
  );
  fs.writeFileSync(p, text);
  return jpOnly;
}

async function saveImages(list, atlas) {
  let sharp;
  try {
    sharp = require("sharp");
  } catch {
    throw new Error(
      "Instale o sharp para as imagens: npm install --no-save sharp",
    );
  }
  for (const im of list) {
    const p = path.join(ROOT, im.file);
    if (!fs.existsSync(p)) {
      const r = await fetch(im.url);
      if (!r.ok) {
        console.warn(`imagem não baixou (${r.status}): ${im.url}`);
        continue;
      }
      const buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf)
        .resize(im.size[0], im.size[1], {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .webp({ quality: 82 })
        .toFile(p);
    }
    atlas[im.key] = im.file;
  }
}

async function main() {
  const i = process.argv.indexOf("--src");
  const src =
    i > 0
      ? JSON.parse(fs.readFileSync(process.argv[i + 1], "utf8"))
      : await fromGameTora();
  const site = {
    catalog: readVar("data.js", "CM_CATALOG"),
    cardName: readVar("skills.js", "CM_CARD_NAME"),
    baseApt: readVar("skills.js", "CM_BASE_APT"),
    uniqueSkill: readVar("skills.js", "CM_UNIQUE_SKILL"),
    uniqueName: readVar("skills.js", "CM_UNIQUE_BY_CARD"),
    themes: readVar("theme.js", "CM_THEMES"),
  };
  const out = plan(src, site);
  if (i < 0 && out.images.length) {
    const atlas = readVar("data.js", "CM_ATLAS");
    await saveImages(out.images, atlas);
    writeVar("data.js", "CM_ATLAS", atlas);
  }
  writeVar("data.js", "CM_CATALOG", site.catalog);
  writeVar("skills.js", "CM_CARD_NAME", site.cardName);
  writeVar("skills.js", "CM_BASE_APT", site.baseApt);
  writeVar("skills.js", "CM_UNIQUE_SKILL", site.uniqueSkill);
  writeVar("skills.js", "CM_UNIQUE_BY_CARD", site.uniqueName);
  writeVar("theme.js", "CM_THEMES", site.themes);
  if (src.affinity) writeAffinity(src.affinity, src);
  console.log(
    `Umas novas: ${out.chars.join(", ") || "nenhuma"}\nCartas novas: ${out.cards.join(", ") || "nenhuma"}\nDatas do Global atualizadas: ${out.dates}`,
  );
}

if (require.main === module)
  main().catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  });
module.exports = { plan, versionName, themeColor };
