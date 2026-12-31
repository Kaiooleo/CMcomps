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
 *    ("est") sai. Sem data oficial, entra a estimativa do GameTora (primeiro banner no Global).
 *  - Carta com título só em japonês ganha o título em inglês quando o GameTora tiver; a chave
 *    antiga fica em CM_CARD_ALIAS (os decks salvos continuam achando a carta).
 *  - Datas dos CMs no Global (CM_SCHEDULE): as oficiais do GameTora e, dos próximos, as
 *    estimativas da Foresight Timeline.
 * Precisa de "sharp" para converter as imagens (npm install --no-save sharp).
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const GT = "https://gametora.com";
const MEDIA = "https://media.gametora.com";
const UG = "https://uma.guide";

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

/**
 * Growth rate da carta ([Speed, Stamina, Power, Guts, Wit] em %), do campo stat_bonus do
 * GameTora; se o nome do campo mudar, pega a lista de 5 números de um campo de "bonus".
 */
function growthOf(c) {
  const ok = (v) =>
    Array.isArray(v) && v.length === 5 && v.every((x) => Number.isFinite(+x));
  let v = c.stat_bonus;
  if (!ok(v)) {
    const k = Object.keys(c).find(
      (key) => /bonus|growth|talent/i.test(key) && ok(c[key]),
    );
    v = k ? c[k] : null;
  }
  return ok(v) ? v.map((x) => +x) : null;
}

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

/**
 * Grava as datas dos CMs no bloco CM_SCHEDULE do data.js (uma linha por PvP). Linhas que não
 * mudam ficam como estão, com o comentário; as que mudam perdem o comentário (que falava da
 * data antiga). Devolve os PvPs que mudaram.
 */
function writeSchedule(sched) {
  const p = path.join(ROOT, "data.js");
  const text = fs.readFileSync(p, "utf8");
  const m = /^window\.CM_SCHEDULE = \{\n([\s\S]*?)^\};$/m.exec(text);
  if (!m) throw new Error("CM_SCHEDULE não encontrado em data.js");
  const lines = new Map();
  for (const ln of m[1].split("\n")) {
    const x = /^\s*(\w+): (\{[^}]*\}),?(.*)$/.exec(ln);
    if (x) lines.set(x[1], { obj: x[2], rest: x[3] });
  }
  const lit = (e) => `{ end: "${e.end}"${e.est ? ", est: true" : ""} }`;
  const changed = [];
  for (const [id, e] of Object.entries(sched)) {
    const old = lines.get(id);
    if (old && old.obj === lit(e)) continue;
    // uma data oficial escrita à mão não é trocada por uma estimativa
    if (old && e.est && !/est: true/.test(old.obj)) continue;
    lines.set(id, { obj: lit(e), rest: "" });
    changed.push(id);
  }
  if (!changed.length) return [];
  const num = (id) => +id.replace(/\D/g, "");
  const body = [...lines.entries()]
    .sort((a, b) => num(a[0]) - num(b[0]))
    .map(([id, l]) => `  ${id}: ${l.obj},${l.rest}`)
    .join("\n");
  fs.writeFileSync(
    p,
    text.replace(m[0], () => `window.CM_SCHEDULE = {\n${body}\n};`),
  );
  return changed;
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
  // banners e CMs do Global (estimativas): se falharem, o resto do catálogo segue
  const opt = (n) =>
    man[n]
      ? get(n).catch((e) => {
          console.warn(`${n}: ${e.message}`);
          return null;
        })
      : null;
  const [charBanners, supBanners, cmEvents, timeline] = await Promise.all(
    [
      "gacha/char_banners",
      "gacha/support_banners",
      "en/events/champions-meeting",
      "en/foresight/timeline",
    ].map(opt),
  );
  return {
    cards,
    sups,
    chars,
    skills,
    affinity: { jp: [rel, mem], gl: [relGl, memGl] },
    charBanners,
    supBanners,
    cmEvents,
    timeline,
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

/** Dia (UTC) de um horário em segundos: "2027-01-28". */
const utcDay = (sec) => new Date(sec * 1000).toISOString().slice(0, 10);
/**
 * Primeiro banner de cada carta no Global: id → { re, est }. As datas oficiais (release_en)
 * vêm das próprias cartas; isto só serve para as que ainda não têm.
 */
function globalBanners(list, key) {
  const out = new Map();
  for (const x of Array.isArray(list) ? list : []) {
    const en = ((x && x.banners && x.banners.en) || []).filter(
      (b) => b && Number.isFinite(b.start),
    );
    if (!en.length) continue;
    const b = en.reduce((a, c) => (c.start < a.start ? c : a));
    out.set(String(x[key]), { re: utcDay(b.start), est: !!b.is_estimated });
  }
  return out;
}
/** Data do Global sem a oficial: a do banner (estimada ou não). Devolve se mudou. */
function bannerDate(e, b) {
  if (!b || (e.re && !e.est)) return false;
  if (e.re === b.re && !!e.est === b.est) return false;
  e.re = b.re;
  if (b.est) e.est = 1;
  else delete e.est;
  return true;
}
/** Japonês no texto (hiragana, katakana ou kanji)? */
const hasJa = (t) => /[\u3040-\u30ff\u4e00-\u9fff]/.test(t || "");

/**
 * Datas dos CMs no Global: { CM1: { end }, ..., CM24: { end, est: true } }.
 * end = dia (UTC) do fim do CM, como o site já usa. Os estimados levam a mesma duração do
 * último CM oficial. Só os CMs (a Foresight Timeline não traz as LoH).
 */
function cmSchedule(cmEvents, timeline) {
  const out = {};
  const ev = (Array.isArray(cmEvents) ? cmEvents : []).filter(
    (e) => e && e.id > 0 && e.start > 0 && e.end > e.start,
  );
  for (const e of ev) out[`CM${e.id}`] = { end: utcDay(e.end) };
  const last = ev.reduce((a, c) => (!a || c.id > a.id ? c : a), null);
  if (!last) return out;
  const dur = last.end - last.start;
  for (const f of (timeline && timeline.future_cm) || []) {
    if (!f || !(f.id > last.id) || !(f.display_start > 0)) continue;
    out[`CM${f.id}`] = {
      end: utcDay(f.display_start + dur),
      ...(f.is_estimated === false ? {} : { est: true }),
    };
  }
  return out;
}

/** Mudanças no catálogo (sem tocar em arquivos): o que entra e o que muda. */
function plan(src, site) {
  const { catalog, cardName, baseApt, uniqueSkill, uniqueName, themes } = site;
  const growth = site.growth || (site.growth = {});
  const atlas = site.atlas || {};
  const chibi = site.chibi || {};
  const out = { chars: [], cards: [], dates: 0, titles: [], images: [] };
  const newChars = [];
  const newCards = [];
  const skillName = new Map(
    src.skills.map((s) => [s.id, s.name_en || s.enname || null]),
  );
  const charOf = new Map(src.chars.map((c) => [c.char_id, c]));
  const charBan = globalBanners(src.charBanners, "card_id");
  const supBan = globalBanners(src.supBanners, "support_id");
  const alias = site.alias || (site.alias = {});
  const byName = new Map(catalog.chars.map((c) => [c.n, c]));
  // Umas: carta nova pelo id (CM_CARD_NAME tem todas as já conhecidas)
  // conta como "tem" só se o arquivo está mesmo no site (o atlas pode apontar para um que
  // não chegou a ser publicado)
  const onDisk = (f) =>
    typeof f !== "string" ||
    !site.root ||
    fs.existsSync(path.join(site.root, f));
  for (const c of src.cards) {
    if (!c.release) continue;
    // growth rate (bônus de stats da carta), para todas as cartas
    const g = growthOf(c);
    if (g) growth[c.card_id] = g;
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
      } else if (
        e &&
        !c.release_en &&
        bannerDate(e, charBan.get(String(c.card_id)))
      )
        out.dates++;
      if (e) extras(e, c);
      continue;
    }
    const e = {
      n,
      i: `chr_icon_${c.char_id}_${c.card_id}_01.webp`,
      s: `chara_stand_${c.char_id}_${c.card_id}.webp`,
      rj: c.release,
      ...(c.release_en ? { re: c.release_en } : {}),
    };
    if (!c.release_en) bannerDate(e, charBan.get(String(c.card_id)));
    newChars.push(e);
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
    extras(e, c);
  }
  // ícone (uma.guide, quando já tem) e chibis (GameTora) das que ainda não têm: a cada
  // semana tenta de novo
  function extras(e, c) {
    if (!atlas[e.i] || !onDisk(atlas[e.i]))
      out.images.push({
        urls: [...new Set([c.card_id, c.costume])].map(
          (d) => `${UG}/icon/uma/chr_icon_${c.char_id}_${d}_01.webp`,
        ),
        file: "img/i/",
        key: "icon",
        size: [192, 192],
        onDone: (url) => {
          e.i = url.split("/").pop();
          return `img/i/${e.i}`;
        },
        optional: true,
      });
    if (
      e.n !== "Cheval Grand" &&
      (!chibi[e.n] || !onDisk(`icons/chibi/${chibi[e.n]}-a.webp`))
    )
      out.images.push({
        chibi: true,
        urls: ["0010", "0011"].map(
          (k) => `${MEDIA}/umamusume/characters/chibi/${c.card_id}_${k}.png`,
        ),
        files: ["a", "b"].map((k) => `icons/chibi/${c.card_id}-${k}.webp`),
        size: [128, 128],
        onDone: () => {
          chibi[e.n] = String(c.card_id);
        },
        optional: true,
      });
  }
  // as novas vão para o começo (o catálogo vai da mais nova para a mais antiga)
  const desc = (a, b) => String(b.rj).localeCompare(String(a.rj));
  catalog.chars.unshift(...newChars.sort(desc));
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
      } else if (
        !s.release_en &&
        bannerDate(e, supBan.get(String(s.support_id)))
      )
        out.dates++;
      // título em inglês chegou: troca o título e a chave (a antiga vira apelido)
      const ten = (s.title_en || "").replace(/^\[|\]$/g, "");
      if (ten && hasJa(e.t) && !hasJa(ten)) {
        const k = `${e.n}\n[${ten}]`;
        alias[e.k] = k;
        for (const [o, n] of Object.entries(alias)) if (n === e.k) alias[o] = k;
        e.t = ten;
        e.k = k;
        out.titles.push(`${e.n} [${ten}]`);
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
    if (!s.release_en) bannerDate(ne, supBan.get(String(s.support_id)));
    newCards.push(ne);
    cardById.set(ne.id, ne);
    out.cards.push(`${name} [${t}]`);
    out.images.push({
      url: `${MEDIA}/umamusume/supports/full/${s.support_id}.png`,
      file: `img/c/${ne.im}`,
      key: ne.im,
      size: [360, 480],
    });
  }
  catalog.cards.unshift(...newCards.sort(desc));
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
  const get = async (url) => {
    const r = await fetch(url);
    return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
  };
  for (const im of list) {
    if (im.chibi) {
      const bufs = await Promise.all(im.urls.map(get));
      if (bufs.some((b) => !b)) continue;
      for (let k = 0; k < bufs.length; k++)
        await sharp(bufs[k])
          .trim()
          .resize(im.size[0], im.size[1], {
            fit: "contain",
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .webp({ quality: 85 })
          .toFile(path.join(ROOT, im.files[k]));
      im.onDone();
      continue;
    }
    if (im.urls) {
      for (const u of im.urls) {
        const buf = await get(u);
        if (!buf) continue;
        const file = im.onDone(u);
        await sharp(buf)
          .resize(im.size[0], im.size[1], {
            fit: "contain",
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .webp({ quality: 85 })
          .toFile(path.join(ROOT, file));
        atlas[file.split("/").pop()] = file;
        break;
      }
      continue;
    }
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
    root: ROOT,
    atlas: readVar("data.js", "CM_ATLAS"),
    chibi: readVar("theme.js", "CM_CHIBI"),
    catalog: readVar("data.js", "CM_CATALOG"),
    cardName: readVar("skills.js", "CM_CARD_NAME"),
    baseApt: readVar("skills.js", "CM_BASE_APT"),
    uniqueSkill: readVar("skills.js", "CM_UNIQUE_SKILL"),
    uniqueName: readVar("skills.js", "CM_UNIQUE_BY_CARD"),
    themes: readVar("theme.js", "CM_THEMES"),
    growth: readVar("skills.js", "CM_GROWTH"),
    alias: readVar("data.js", "CM_CARD_ALIAS"),
  };
  const out = plan(src, site);
  if (i < 0 && out.images.length) {
    await saveImages(out.images, site.atlas);
    writeVar("data.js", "CM_ATLAS", site.atlas);
    writeVar("theme.js", "CM_CHIBI", site.chibi);
  }
  writeVar("data.js", "CM_CATALOG", site.catalog);
  writeVar("skills.js", "CM_CARD_NAME", site.cardName);
  writeVar("skills.js", "CM_BASE_APT", site.baseApt);
  writeVar("skills.js", "CM_UNIQUE_SKILL", site.uniqueSkill);
  writeVar("skills.js", "CM_UNIQUE_BY_CARD", site.uniqueName);
  writeVar("theme.js", "CM_THEMES", site.themes);
  writeVar("skills.js", "CM_GROWTH", site.growth);
  writeVar("data.js", "CM_CARD_ALIAS", site.alias);
  if (src.affinity) writeAffinity(src.affinity, src);
  const sched =
    src.cmEvents && src.cmEvents.length
      ? writeSchedule(cmSchedule(src.cmEvents, src.timeline))
      : [];
  console.log(
    `Umas novas: ${out.chars.join(", ") || "nenhuma"}\nCartas novas: ${out.cards.join(", ") || "nenhuma"}\nDatas do Global atualizadas: ${out.dates}\nTítulos em inglês: ${out.titles.join(", ") || "nenhum"}\nDatas dos CMs: ${sched.join(", ") || "sem mudança"}`,
  );
}

if (require.main === module)
  main().catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  });
module.exports = {
  plan,
  versionName,
  themeColor,
  growthOf,
  globalBanners,
  cmSchedule,
  writeSchedule,
};
