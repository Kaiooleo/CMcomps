const L = window.CMLogic;
const CAT = window.CM_CATALOG;
const ATLAS = window.CM_ATLAS;
// Current PvP: o primeiro PvP cuja final ainda não passou (datas em data.js)
const CONF = L.resolveCurrent(
  CAT.cms,
  window.CM_SCHEDULE || {},
  window.CM_CONFIG || {},
);
// As datas do calendário (GameTora) são o último dia do PvP; a final em si
// começa na véspera (às 19h de Brasília) e fica aberta até esse último dia.
const FINAL_DAY = CONF.date ? L.addDays(CONF.date, -1) : null;
// calendário completo (datas oficiais e estimadas) e as fases de cada CM
const SCHED_FULL = L.fillSchedule(CAT.cms, window.CM_SCHEDULE || {});
/** Fases do CM (LoH: null), com `est` quando as datas são estimadas. */
function pvpPhases(id) {
  const e = SCHED_FULL[id];
  if (!e || /^LOH/.test(id)) return null;
  const phases = L.cmPhases(e.end);
  return phases.length ? { phases, est: e.est } : null;
}
/** Data e hora em que a fase abre, no fuso de quem vê ("Dec 18, 7:00 PM"). */
const phaseWhen = (d) =>
  L.phaseOpen(d).toLocaleString("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const finalLabel = () =>
  FINAL_DAY ? fmtDate(FINAL_DAY) + (CONF.est ? " (estimated)" : "") : "";

const STORAGE_KEY = "cmcomps:data";
const LEGACY_KEY = "cmcomps:data:v1"; // versão inicial (mapa puro, sem número de formato)
const SAVE_DELAY = 500;

const STYLES = [
  "Runaway",
  "Front Runner",
  "Pace Chaser",
  "Late Surger",
  "End Closer",
];
/** Classe de cor de cada estilo (mesmas cores da planilha). */
const ST_CLASS = {
  Runaway: "st-runaway",
  "Front Runner": "st-front",
  "Pace Chaser": "st-pace",
  "Late Surger": "st-late",
  "End Closer": "st-end",
};
const stClass = (st) => ST_CLASS[st] || "";
const ROLES = ["Ace", "Debuffer"];
const TYPES = ["Speed", "Stamina", "Power", "Guts", "Wit", "Pal", "Group"];
const PAR = ["P1", "GP1.1", "GP1.2", "P2", "GP2.1", "GP2.2"];
const { PLACES } = L;

const CHAR = new Map(CAT.chars.map((c) => [c.n, c]));
const CARD = new Map(CAT.cards.map((c) => [c.k, c]));
const CARD_BY_ID = new Map(CAT.cards.map((c) => [String(c.id), c]));
const CARD_BY_KEY = new Map(CAT.cards.map((c) => [c.k, c]));
// carta que ganhou título em inglês: a chave antiga (salva nos decks) continua achando ela
for (const [old, now] of Object.entries(window.CM_CARD_ALIAS || {}))
  if (CARD.has(now) && !CARD.has(old)) {
    CARD.set(old, CARD.get(now));
    CARD_BY_KEY.set(old, CARD.get(now));
  }
const RACE_BONUS = window.CM_RACE_BONUS || {};
const deckRb = (t) =>
  L.deckRaceBonus(t.d, t.lb, (key) => {
    const c = CARD_BY_KEY.get(key);
    return c ? RACE_BONUS[c.id] : undefined;
  });
function rbHtml(t) {
  const r = deckRb(t);
  if (!r) return "";
  const tip = r.unknown
    ? `${r.unknown} card${r.unknown > 1 ? "s" : ""} without Race Bonus data`
    : "Sum of the Race Bonus of the 6 cards at their limit break";
  return `<button type="button" class="rb" aria-expanded="${rbOpen}" aria-controls="rblist" title="${tip}. Click for the breakdown">Race Bonus <b class="num">${r.total}%${r.unknown ? "+" : ""}</b><span class="chev" aria-hidden="true"></span></button>`;
}
// a lista detalhada fica aberta/fechada entre uma tela e outra
let rbOpen = false;
let sparkEdit = false; // editor de sparks dos pais aberto
let cardTab = "pardeck"; // aba aberta no card da Uma: pardeck (pais e deck), build ou race
function rbListHtml(t) {
  const r = deckRb(t);
  if (!r) return "";
  const rows = t.d
    .map((key, j) => {
      if (!key) return "";
      const c = CARD_BY_KEY.get(key);
      const v = c ? RACE_BONUS[c.id] : undefined;
      const lb = t.lb[j] ?? 4;
      const now = v == null ? null : Array.isArray(v) ? v[lb] : v;
      const mlb = Array.isArray(v) ? v[4] : now;
      const name = c ? c.n : key.split("\n")[0];
      const sub = [c && c.r, c && c.ty, j === L.BORROWED_SLOT ? "Borrowed" : ""]
        .filter(Boolean)
        .join(" · ");
      return `<li>
        <span class="rbname"><span>${esc(name)}</span><small>${esc(sub)}</small></span>
        <span class="rblb">${L.LB_LABELS[lb]}</span>
        <b class="num">${now == null ? "?" : now + "%"}</b>
        <small class="rbmax">${now != null && mlb > now ? `${mlb}% at MLB` : ""}</small></li>`;
    })
    .join("");
  return `<ul class="rblist" id="rblist" ${rbOpen ? "" : "hidden"}>${rows}<li class="rbtotal"><span class="rbname">Total</span><span></span><b class="num">${r.total}%${r.unknown ? "+" : ""}</b><small></small></li></ul>`;
}
const META = window.CM_META || {};
const META_CARD_MIN = 20; // % de uso no estilo para a carta virar "Rec" no seletor
const META_UMA_MIN = 5; // % de uso no top para a Uma virar "Rec" no seletor
const CM_BY_ID = new Map(CAT.cms.map((c, i) => [c.id, { ...c, i }]));

/* ---------- utilidades ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
const pct = (x) => (Math.round(x * 1000) / 10).toLocaleString("en-US") + "%";
const plClass = (p) => (p ? "pl-" + p.replace(" ", "") : "");
const typeVar = (t) => "var(--t-" + (t || "").toLowerCase() + ",var(--muted))";
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const fmtShort = (d) =>
  d ? `${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}` : "";
const fmtDate = (d) => (d ? `${fmtShort(d)}, ${d.slice(0, 4)}` : "");
const WEATHERS = ["Sunny", "Cloudy", "Rain", "Snow"];
const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const GROUNDS = ["Firm", "Good", "Soft", "Heavy"];
/** Clima e estação com o ícone do jogo (img/weather.webp, img/seasons.webp: 4 ícones em coluna). */
const condIcon = (sprite, i, label) =>
  `<span class="condi"><i class="cimg" style="background-image:url(img/${sprite}.webp);background-position:0 ${(i * 100) / 3}%" aria-hidden="true"></i>${esc(label)}</span>`;
/** Estação ou clima com o ícone do jogo; o resto, só o texto. */
function condHtml(x) {
  const se = SEASONS.indexOf(x === "Fall" ? "Autumn" : x);
  const we = WEATHERS.indexOf(x);
  return se >= 0
    ? condIcon("seasons", se, x)
    : we >= 0
      ? condIcon("weather", we, x)
      : esc(x);
}
/** Chip da pista ou das condições (estação e clima com o ícone). */
function condChip(x) {
  const html = condHtml(x);
  return `<span class="chip${html.startsWith("<") ? " cchip" : ""}">${html}</span>`;
}
/** "Spring · Sunny · Firm", com o ícone do jogo na estação e no clima. */
const cond = (c) => {
  const xs = [c.se, c.we, c.gr].filter(Boolean);
  return xs.length
    ? `<span class="cnd">${xs.map(condHtml).join(" · ")}</span>`
    : "";
};
const isLoh = (id) => id.startsWith("LOH");
// distância: pelos metros; sem metros ainda (PvP só anunciado), pela categoria "dc"
const distOf = (c) => L.dist(c.m) || c.dc || "";
/** "Pista · 2400m · Turf · Medium · Left", pulando o que ainda não se sabe. */
const courseLine = (c) =>
  [c.tr, c.m ? `${c.m}m` : "", c.su, distOf(c), c.dir]
    .filter(Boolean)
    .map(esc)
    .join(" · ");
// aviso que aparece embaixo e some sozinho; salvar no navegador é automático e não avisa
// (só se der erro)
let statusTimer = null;
const status = (text, isError = false) => {
  if (!isError && /^(Saving…|Saved in this browser)$/.test(text)) return;
  const s = $("#status");
  clearTimeout(statusTimer);
  s.textContent = text;
  s.classList.toggle("err", isError);
  s.classList.toggle("show", !!text);
  if (text)
    statusTimer = setTimeout(
      () => s.classList.remove("show"),
      isError ? 8000 : 3500,
    );
};

/* ---------- Current PvP (definido em data.js) ---------- */
const phase = (id) => L.phase(CAT.cms, CONF, id);
const counted = (id) => L.counted(CAT.cms, CONF, id);
const statsOpen = () => L.statsOpen(CONF); // dia seguinte à final

/* ---------- dados do usuário ---------- */
let DATA = {};
const record = (id) => DATA[id] || (DATA[id] = L.blankRecord());

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return L.migrate(JSON.parse(raw));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const data = L.migrate(JSON.parse(legacy));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(L.serialize(data)));
      localStorage.removeItem(LEGACY_KEY);
      return data;
    }
  } catch (e) {
    status(
      e && e.message && e.message.includes("newer version")
        ? e.message
        : "Could not read the data saved in this browser.",
      true,
    );
  }
  return {};
}

/* ---------- veterans (Umas treinadas), guardadas à parte ---------- */
const VETS_KEY = "cmcomps:vets";
let VETS = [];
try {
  VETS = L.parseVets(JSON.parse(localStorage.getItem(VETS_KEY) || "[]"));
} catch (_) {
  VETS = [];
}
const vetById = (id) => VETS.find((v) => v.id === id);
/** Veteranas da lista (as apagadas que ficaram só pelos vínculos não aparecem). */
const listedVets = () => VETS.filter((v) => !v.gone);
/** Alguma Uma (PvP, LoH ou campeonato) usa essa veteran? */
const vetInUse = (id) =>
  Object.values(DATA).some(
    (d) => d && Array.isArray(d.team) && d.team.some((t) => t && t.vet === id),
  );
const newVetId = () =>
  "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function saveVets() {
  try {
    localStorage.setItem(VETS_KEY, JSON.stringify({ v: 1, vets: VETS }));
    markEdit();
    status("Saved in this browser");
  } catch (_) {
    status(
      "This browser blocked saving. Use “Download backup” so you don't lose your data.",
      true,
    );
  }
}

/* lembrete de backup: os dados ficam só neste navegador */
const EDIT_KEY = "cmcomps:lastedit";
const BACKUP_KEY = "cmcomps:lastbackup";
const BACKUP_DAYS = 14;
const stamp = (k) => {
  try {
    return +localStorage.getItem(k) || 0;
  } catch {
    return 0;
  }
};
function markEdit() {
  try {
    localStorage.setItem(EDIT_KEY, Date.now());
  } catch {
    /* sem localStorage */
  }
  backupHint();
}
/** Ponto no botão do perfil e a data do último backup, quando há mudanças sem backup há 14 dias. */
function backupHint() {
  const btn = document.getElementById("me-btn");
  const age = document.getElementById("bk-age");
  if (!btn || !age) return;
  const edit = stamp(EDIT_KEY),
    bk = stamp(BACKUP_KEY);
  const days = bk ? Math.floor((Date.now() - bk) / 864e5) : null;
  const due = edit > bk && (!bk || Date.now() - bk > BACKUP_DAYS * 864e5);
  btn.classList.toggle("due", due);
  age.textContent = bk
    ? `Last backup ${days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`}`
    : "No backup yet";
  age.classList.toggle("bad", due);
}

let saveTimer = null;
function save() {
  status("Saving…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, SAVE_DELAY);
}
function flush() {
  saveTimer = null;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(L.serialize(DATA)));
    markEdit();
    status("Saved in this browser");
  } catch (_) {
    status(
      "This browser blocked saving. Use “Download backup” so you don't lose your data.",
      true,
    );
  }
}
// não perde a última mudança se a página for fechada logo depois de editar
window.addEventListener("pagehide", () => saveTimer && flush());

/* ---------- blocos que fecham (setinha no título; fechado vira uma linha de resumo) ---------- */
const FOLD_KEY = "cmcomps:folds";
let FOLDS = {};
try {
  FOLDS = JSON.parse(localStorage.getItem(FOLD_KEY) || "{}") || {};
} catch {
  /* sem localStorage */
}
/** O bloco está aberto? Sem escolha salva, vale o padrão. */
const foldOpen = (key, dflt = true) => (key in FOLDS ? !!FOLDS[key] : dflt);
/** Título de um bloco que fecha: nome, resumo (aparece fechado) e a setinha. */
const foldHead = (key, title, summary, open) =>
  `<button type="button" class="foldh" data-fold="${key}" aria-expanded="${open}"><span class="label">${title}</span><span class="foldsum">${summary}</span><span class="chev" aria-hidden="true"></span></button>`;
/** Classe do contêiner do bloco. */
const foldCls = (open) => `fold${open ? "" : " closed"}`;
document.addEventListener("click", (e) => {
  const h = e.target.closest(".foldh");
  if (!h) return;
  const box = h.closest(".fold");
  if (!box) return;
  const open = box.classList.toggle("closed") === false;
  h.setAttribute("aria-expanded", open);
  FOLDS[h.dataset.fold] = open;
  try {
    localStorage.setItem(FOLD_KEY, JSON.stringify(FOLDS));
  } catch {
    /* sem localStorage */
  }
});
/** No celular, blocos já preenchidos começam fechados. */
const narrow = () => window.matchMedia("(max-width: 560px)").matches;

/* ---------- seletor com os ícones do jogo (aptidão, mood) ----------
   Um <select> escondido guarda o valor (os eventos "change" continuam iguais); o botão
   mostra o ícone da opção escolhida e abre uma caixinha com os ícones de todas. */
function gameSelect(attrs, items, value, label) {
  const cur = items.find((o) => String(o.v) === String(value)) || items[0];
  return `<span class="gsel"><button type="button" class="gsel-b" aria-haspopup="listbox" aria-label="${esc(label || "")}">${cur.html}</button><select ${attrs} hidden aria-hidden="true" tabindex="-1">${items
    .map(
      (o) =>
        `<option value="${esc(String(o.v))}" ${o === cur ? "selected" : ""} data-h="${esc(o.html)}">${esc(o.label || String(o.v))}</option>`,
    )
    .join("")}</select></span>`;
}
/**
 * Vários valores num botão só (ex.: dica da dourada e da branca que vem dentro):
 * rows = [{ attrs, items, value, title }]; html = o que o botão mostra.
 */
function gameSelectMulti(rows, html, label) {
  return `<span class="gsel"><button type="button" class="gsel-b" aria-haspopup="listbox" aria-label="${esc(label || "")}">${html}</button>${rows
    .map(
      (r) =>
        `<select ${r.attrs} hidden aria-hidden="true" tabindex="-1" data-title="${esc(r.title || "")}">${r.items
          .map(
            (o) =>
              `<option value="${esc(String(o.v))}" ${String(o.v) === String(r.value) ? "selected" : ""} data-h="${esc(o.html)}">${esc(o.label || String(o.v))}</option>`,
          )
          .join("")}</select>`,
    )
    .join("")}</span>`;
}
document.addEventListener("click", (e) => {
  const old = document.querySelector(".gsel-pop");
  const pick = e.target.closest && e.target.closest(".gsel-pop [data-v]");
  if (pick && old) {
    const sels = old._sels;
    const sel = sels[+pick.dataset.s || 0];
    sel.value = pick.dataset.v;
    const b = sels[0].previousElementSibling;
    // um valor só: o botão mostra a opção escolhida (com vários, a tela se redesenha)
    if (sels.length === 1) b.innerHTML = sel.selectedOptions[0].dataset.h;
    old.remove();
    sel.dispatchEvent(new window.Event("change", { bubbles: true }));
    if (b.isConnected) b.focus();
    return;
  }
  if (old && !old.contains(e.target)) old.remove();
  const b = e.target.closest && e.target.closest(".gsel-b");
  if (!b || (old && old._sels[0] === b.nextElementSibling)) return;
  const sels = [...b.parentElement.querySelectorAll(":scope > select")];
  const pop = document.createElement("div");
  pop.className = `gsel-pop ${sels.length > 1 ? "multi" : ""}`;
  pop.setAttribute("role", "listbox");
  pop._sels = sels;
  pop.innerHTML = sels
    .map((sel, si) => {
      const opts = [...sel.options]
        .map(
          (o) =>
            `<button type="button" role="option" data-s="${si}" data-v="${esc(o.value)}" aria-selected="${o.selected}" title="${esc(o.textContent)}">${o.dataset.h}</button>`,
        )
        .join("");
      return sels.length > 1
        ? `<div class="gsel-row"><small>${esc(sel.dataset.title || "")}</small><div>${opts}</div></div>`
        : opts;
    })
    .join("");
  document.body.append(pop);
  const r = b.getBoundingClientRect();
  const w = pop.offsetWidth;
  pop.style.left = `${Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 8))}px`;
  pop.style.top = `${window.scrollY + r.bottom + 4}px`;
  (
    pop.querySelector('[aria-selected="true"]') || pop.querySelector("button")
  ).focus();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelector(".gsel-pop")?.remove();
});
