/*
 * CM Comps — telas e interação.
 * As regras e os cálculos ficam em logic.js (window.CMLogic); os dados em data.js.
 */
(() => {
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
        const sub = [
          c && c.r,
          c && c.ty,
          j === L.BORROWED_SLOT ? "Borrowed" : "",
        ]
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
  const typeVar = (t) =>
    "var(--t-" + (t || "").toLowerCase() + ",var(--muted))";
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
      (d) =>
        d && Array.isArray(d.team) && d.team.some((t) => t && t.vet === id),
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

  /* ---------- imagens (folhas em sp/) ---------- */
  /**
   * Imagem de uma Uma ou carta. Artes e cartas são arquivos próprios em alta
   * (carregados só quando aparecem na tela); ícones vêm de folhas em sp/.
   */
  function spr(file, alt) {
    const entry = ATLAS[file];
    if (typeof entry === "string")
      return `<img class="spr" src="${entry}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    const [url, c, r, C, R] = entry;
    const x = C > 1 ? (c / (C - 1)) * 100 : 0;
    const y = R > 1 ? (r / (R - 1)) * 100 : 0;
    return `<span class="spr" role="img" aria-label="${esc(alt)}" style="background-image:url(${url});background-size:${C * 100}% ${R * 100}%;background-position:${x}% ${y}%"></span>`;
  }
  function initials(name) {
    return esc(
      String(name || "")
        .replace(/\(.*?\)/g, "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase(),
    );
  }
  /** Arte da Uma (`big`) ou ícone; cai para as iniciais se não houver imagem. */
  // o jogo e o catálogo às vezes escrevem o nome diferente ("T.M. Opera O" e "TM Opera O")
  const charKey = (n) =>
    String(n)
      .toLowerCase()
      .replace(/[^a-z0-9()]/g, "");
  const CHAR_LOOSE = new Map(CAT.chars.map((c) => [charKey(c.n), c]));
  function charImg(name, big = false) {
    if (!name) return "";
    const c = CHAR.get(name) || CHAR_LOOSE.get(charKey(name));
    const order = big ? [c && c.s, c && c.i] : [c && c.i, c && c.s];
    const file = order.find((f) => f && ATLAS[f]);
    return file
      ? spr(file, name)
      : `<span class="ph" title="${esc(name)}">${initials(name)}</span>`;
  }
  function cardImg(key) {
    if (!key) return "";
    const c = CARD.get(key);
    if (c && ATLAS[c.im]) return spr(c.im, `${c.n} – ${c.t}`);
    const name = c ? c.n : key.split("\n")[0];
    return `<span class="ph" style="background:${c ? typeVar(c.ty) : "var(--surface-2)"};color:#fff" title="${esc(key)}">${esc(name)}</span>`;
  }

  /* ---------- navegação ---------- */
  /* no PC as sub-abas ficam dentro da barra, logo depois de Races; no celular, numa linha
     embaixo */
  {
    const sub = $("#subnav");
    const wide = matchMedia("(min-width: 901px)");
    const place = () => {
      if (wide.matches) $("#nav-comp").after(sub);
      else document.querySelector('header nav[aria-label="Main"]').after(sub);
    };
    place();
    wide.addEventListener("change", place);
    // sem animação ao abrir a página
    sub.classList.add("noanim");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => sub.classList.remove("noanim")),
    );
  }
  function setNav(tab) {
    $("#back").hidden =
      !/^#(cm|rank|uma|race|opt|vet|tgrp|tres|tour|tedit)-/.test(location.hash);
    // aba principal: Races (Summary, PvP e torneio como sub-abas) ou Veterans
    const top = tab === "vets" || tab === "sim" ? tab : "comp";
    for (const id of ["comp", "vets", "sim", "resumo", "cms", "tour"]) {
      const a = $("#nav-" + id);
      if (a) a.removeAttribute("aria-current");
    }
    $("#nav-" + top).setAttribute("aria-current", "page");
    if (top === "comp") $("#nav-" + tab).setAttribute("aria-current", "page");
    // sub-abas de Races: abrem ao lado de Races e encolhem de volta nas outras abas
    const sub = $("#subnav");
    const open = top === "comp";
    sub.classList.toggle("open", open);
    sub.inert = !open;
    $("#nav-comp").classList.toggle("hasub", open);
  }
  function route() {
    const h = location.hash.slice(1);
    if (h.startsWith("cm-") && CM_BY_ID.has(h.slice(3)))
      return viewCM(h.slice(3));
    const uma = /^uma-(.+)-([1-9])$/.exec(h);
    if (uma && CM_BY_ID.has(uma[1])) return viewUma(uma[1], uma[2] - 1);
    if (h === "cms") return viewList();
    if (h === "vets") return viewVets();
    if (h === "sim" || h === "lab") return viewSim(); // "lab": nome antigo
    if (h.startsWith("vet-")) return viewVet(h.slice(4));
    if (h.startsWith("tj=")) return importTourCode(h.slice(3));
    if (h === "tours") return viewTours();
    if (h.startsWith("tedit-")) return viewTourEdit(h.slice(6));
    // "#rtd": endereço antigo do Road To Digital
    const tid = h.startsWith("tour-") ? h.slice(5) : h;
    if (tourById(tid) && (h.startsWith("tour-") || tid === "rtd")) {
      useTour(tid);
      return viewTour();
    }
    const grp = /^tgrp-([^~]+)~([^~]+)~(.+)$/.exec(h);
    if (grp && tourById(decodeURIComponent(grp[1]))) {
      useTour(decodeURIComponent(grp[1]));
      return viewGroup(decodeURIComponent(grp[2]), decodeURIComponent(grp[3]));
    }
    if (h.startsWith("tres-") && RACE_BY_ID.has(h.slice(5))) {
      useTour(RACE_TOUR.get(h.slice(5)));
      return viewRaceResult(h.slice(5));
    }
    if (h.startsWith("race-") && RACE_BY_ID.has(h.slice(5))) {
      useTour(RACE_TOUR.get(h.slice(5)));
      return viewRace(h.slice(5));
    }
    const opt = /^opt-(.+)-(\d)$/.exec(h);
    if (opt && RACE_BY_ID.has(opt[1])) {
      useTour(RACE_TOUR.get(opt[1]));
      return viewOpt(opt[1], +opt[2]);
    }
    const rk = /^(rank-[a-z]+)(~loh)?$/.exec(h);
    if (rk && RANKINGS[rk[1]]) return viewRanking(rk[1], rk[2] ? "loh" : "cm");
    return viewResumo();
  }

  // altura do cabeçalho fixo (muda com o tamanho da tela e a sub-navegação), para o que
  // gruda no topo ficar logo abaixo dele e não por cima
  {
    const head = document.querySelector("header");
    const setH = () =>
      document.documentElement.style.setProperty(
        "--hdr",
        `${head ? head.offsetHeight : 0}px`,
      );
    setH();
    if (head && window.ResizeObserver)
      new window.ResizeObserver(setH).observe(head);
  }

  /* ---------- Campeonatos (o Road To Digital vem do tourney.js; os outros, de quem cria) ---------- */
  const TOURS_KEY = "cmcomps:tourneys";
  const TOUR_BUILTIN = window.CM_TOURNEY
    ? L.normalizeTourney({ ...window.CM_TOURNEY, builtin: true })
    : null;
  function loadTours() {
    try {
      const a = JSON.parse(localStorage.getItem(TOURS_KEY) || "[]");
      return Array.isArray(a) ? a.map(L.normalizeTourney) : [];
    } catch {
      return [];
    }
  }
  let tourStore = loadTours();
  /** Todos os campeonatos: os deste navegador e o que vem com o site (se não foi editado). */
  function allTours() {
    // o do site vale sobre uma cópia deste navegador mais antiga que ele
    const list = tourStore.filter(
      (t) =>
        !(TOUR_BUILTIN && t.id === TOUR_BUILTIN.id && t.rev < TOUR_BUILTIN.rev),
    );
    if (TOUR_BUILTIN && !list.some((t) => t.id === TOUR_BUILTIN.id))
      list.push(TOUR_BUILTIN);
    return list;
  }
  const tourById = (id) => allTours().find((t) => t.id === id) || null;
  let TOUR = null; // campeonato aberto
  const RACE_BY_ID = new Map();
  const RACE_TOUR = new Map(); // corrida → campeonato
  function buildRaceIndex() {
    RACE_BY_ID.clear();
    RACE_TOUR.clear();
    for (const t of allTours())
      for (const r of t.races) {
        RACE_BY_ID.set(r.id, { ...r, tour: true });
        RACE_TOUR.set(r.id, t.id);
      }
  }
  buildRaceIndex();
  function saveTours() {
    try {
      localStorage.setItem(TOURS_KEY, JSON.stringify(tourStore));
    } catch {
      status("Could not save in this browser.", true);
    }
    buildRaceIndex();
  }
  /** Grava (cria ou troca) um campeonato. */
  function putTour(t) {
    const n = L.normalizeTourney(t);
    const i = tourStore.findIndex((x) => x.id === n.id);
    if (i >= 0) tourStore[i] = n;
    else tourStore.push(n);
    saveTours();
    return n;
  }
  const useTour = (id) => (TOUR = tourById(id));
  /** Nome que conta para ban e repetição neste campeonato. */
  const tourKey = (n) =>
    TOUR && TOUR.versions === false ? String(n) : L.baseName(n);
  let runnerBlocked = null; // personagens bloqueadas na corrida aberta
  {
    const nav = $("#nav-cms");
    if (nav && !$("#nav-tour"))
      nav.insertAdjacentHTML(
        "afterend",
        `<a href="#tours" id="nav-tour" class="tournav">Tournaments</a>`,
      );
  }
  const ordinal = (n) =>
    n +
    (n % 10 === 1 && n !== 11
      ? "st"
      : n % 10 === 2 && n !== 12
        ? "nd"
        : n % 10 === 3 && n !== 13
          ? "rd"
          : "th");
  const raceLine = (r) =>
    [r.tr, `${r.m}m`, r.su, distOf(r), r.dir].filter(Boolean).join(" · ");
  const raceCond = (r) =>
    [r.se, r.we, r.gr, TOUR ? TOUR.mood : ""].filter(Boolean).join(" · ");

  /** O que a colocação significa em cada fase. */
  function raceOutcome(r, pos) {
    if (!pos) return "";
    const ph = L.tourneyPhase(TOUR, r);
    if (ph.kind === "points") return `${L.tourneyPoints(TOUR, r, pos)} pts`;
    if (r.adv) return pos <= r.adv ? "Advanced" : "Out";
    return pos === 1 ? "Champion" : `${ordinal(pos)} place`;
  }
  /** Resultado do time (várias Umas por jogador): colocações e o que valem. */
  function teamOutcome(r, d) {
    const picks = L.tourneyPicks(TOUR, d);
    const tps = picks.map((u) => u.tp).filter(Boolean);
    if (!tps.length) return raceRule(r);
    const ph = L.tourneyPhase(TOUR, r);
    const best = Math.min(...tps);
    if (ph.kind === "points") {
      const pts =
        ph.score === "sum"
          ? tps.reduce((a, p) => a + L.tourneyPoints(TOUR, r, p), 0)
          : L.tourneyPoints(TOUR, r, best);
      return `${tps.map(ordinal).join(" · ")} → ${pts} pts`;
    }
    return `Best: ${ordinal(best)} · ${raceOutcome(r, best)}`;
  }
  /** Card de uma das escolhidas (várias por jogador), com a colocação dela. */
  function slotHtml(id, o, k, clashes) {
    const places = Array.from({ length: TOUR.size }, (_, n) => n + 1);
    return `<div class="tslot">${tourCardHtml(id, o, k, clashes)}${
      o.n
        ? `<label class="tpl">Place <select data-tp="${k}"><option value="">—</option>${places.map((n) => `<option value="${n}" ${o.tp === n ? "selected" : ""}>${ordinal(n)}</option>`).join("")}</select></label>`
        : ""
    }</div>`;
  }

  /** Regra da corrida antes do resultado. */
  function raceRule(r) {
    const ph = L.tourneyPhase(TOUR, r);
    if (ph.kind === "points")
      return (
        "Points: " +
        ph.points.map((p, j) => `${ordinal(j + 1)} ${p}`).join(" · ")
      );
    if (r.adv) return `Top ${r.adv} advance.`;
    return "1st place is the champion.";
  }
  /** Regras do campeonato em uma linha. */
  function tourRules(t) {
    return [
      `${t.size} Umas per room`,
      t.umas > 1 ? `${t.umas} Umas per player` : "",
      t.repeat === "all"
        ? "An Uma runs once in the tournament"
        : t.repeat === "phase"
          ? "An Uma runs once per phase"
          : "Umas can repeat",
      t.repeat !== "free" && t.versions
        ? "other versions count as the same"
        : "",
      `Mood ${t.mood}`,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  /* ---------- página do campeonato: Overview (todos) e My run (você) ---------- */
  const TOUR_TAB_KEY = "cmcomps:tourtab";
  const TOUR_ME_KEY = "cmcomps:tourme";
  const readJson = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k) || "{}") || {};
    } catch {
      return {};
    }
  };
  const writeJson = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* sem localStorage */
    }
  };
  /** Jogadores do campeonato (grupos, salas e resultados), já com os apelidos. */
  function tourPlayers(t) {
    const out = new Set(Object.values(t.groups).flat());
    for (const rs of Object.values(t.rooms))
      rs.flat().forEach((n) => out.add(n));
    for (const r of t.races)
      for (const room of t.results[r.id] || [])
        for (const x of room.h) {
          const w = L.tourneyNick(t, r.id, x);
          if (w) out.add(w);
        }
    return [...out].sort((a, b) => a.localeCompare(b));
  }
  /** Quem você é neste campeonato: escolhido aqui ou pelo nome do perfil (nick do jogo). */
  function tourMe(t) {
    const saved = readJson(TOUR_ME_KEY)[t.id];
    if (saved) return saved;
    const nm = (typeof getName === "function" && getName()) || "";
    if (!nm) return "";
    const players = tourPlayers(t);
    return (
      t.nicks[nm] ||
      players.find((p) => p.toLowerCase() === nm.toLowerCase()) ||
      ""
    );
  }
  /** Nome da Uma com a versão (pela carta do replay); sem carta conhecida, o nome do replay. */
  const umaName = (c, n) =>
    (c && (CARD_NAME[c] || BASE_BY_CHAR.get(Math.floor(c / 100)))) || n || "";
  const raceBanner = (r, cls = "rbn") =>
    r.bn
      ? `<img class="${cls}" src="img/races/${r.bn}.webp" alt="" width="64" height="32" loading="lazy">`
      : "";

  function viewTour() {
    setNav("tour");
    const tabs = readJson(TOUR_TAB_KEY);
    const tab = tabs[TOUR.id] === "ov" ? "ov" : "me";
    const dates = TOUR.races
      .map((r) => r.date)
      .filter(Boolean)
      .sort();
    $("#app").innerHTML = `
  <section class="cmhead tourhead">
    <div class="ttl"><div class="label">Tournament</div><h1>${esc(TOUR.name)}</h1></div>
    <div class="meta">${dates.length ? `<span class="chip">${esc(fmtDate(dates[0]))} – ${esc(fmtDate(dates.at(-1)))}</span>` : ""}${TOUR.time ? `<span class="chip">${esc(TOUR.time)}</span>` : ""}${TOUR.note ? `<span class="chip">${esc(TOUR.note)}</span>` : ""}<span class="chip">${esc(tourRules(TOUR))}</span></div>
    <div class="nav2"><a class="btn" href="#tedit-${esc(TOUR.id)}">Edit</a><button type="button" class="btn" id="t-share">Share</button></div>
  </section>
  <nav class="tourtabs" role="tablist" aria-label="Tournament">
    <button type="button" role="tab" data-ttab="ov" aria-selected="${tab === "ov"}">Overview</button>
    <button type="button" role="tab" data-ttab="me" aria-selected="${tab === "me"}">My run</button>
  </nav>
  ${tab === "ov" ? overviewHtml() : myRunHtml()}`;
    $("#t-share").addEventListener("click", () => shareTour(TOUR));
    document.querySelectorAll("[data-ttab]").forEach((b) =>
      b.addEventListener("click", () => {
        const t2 = readJson(TOUR_TAB_KEY);
        t2[TOUR.id] = b.dataset.ttab;
        writeJson(TOUR_TAB_KEY, t2);
        viewTour();
      }),
    );
    document.querySelectorAll("[data-stall]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = `tst-${TOUR.id}-${b.dataset.stall}`;
        FOLDS[k] = !FOLDS[k];
        writeJson(FOLD_KEY, FOLDS);
        viewTour();
      }),
    );
    document.querySelectorAll("[data-rimp]").forEach((inp) =>
      inp.addEventListener("change", async () => {
        const files = [...inp.files];
        inp.value = "";
        if (!files.length) return;
        await importRooms(inp.dataset.rimp, files);
        viewTour();
      }),
    );
    const who = $("#t-me");
    if (who)
      who.addEventListener("change", () => {
        const m = readJson(TOUR_ME_KEY);
        if (who.value) m[TOUR.id] = who.value;
        else delete m[TOUR.id];
        writeJson(TOUR_ME_KEY, m);
        viewTour();
      });
  }

  /* ----- Overview ----- */
  function overviewHtml() {
    const bans = TOUR.bans
      .map((b) => {
        const c = CAT.chars.find((x) => x.n === b);
        return `<span class="tban"><span class="av">${c ? charImg(c.n, true) : ""}</span><s>${esc(b)}</s></span>`;
      })
      .join("");
    const fmt = TOUR.phases
      .map((ph) => {
        const rs = TOUR.races.filter((r) => r.ph === ph.id);
        if (ph.kind === "points")
          return `<div class="tfmt"><b>${esc(ph.name)}</b><small>${rs.length} races · points per place${ph.adv ? ` · top ${ph.adv} of each group go on` : ""}</small></div>`;
        return rs
          .map(
            (r) =>
              `<div class="tfmt"><b>${esc(r.label || r.nm)}</b><small>${(TOUR.rooms[r.id] || []).length > 1 ? `${TOUR.rooms[r.id].length} rooms · ` : ""}${r.adv ? `top ${r.adv} go on` : "1st is the champion"}</small></div>`,
          )
          .join("");
      })
      .join("");
    const ptsPh = TOUR.phases.find((p) => p.kind === "points");
    const today = new Date().toISOString().slice(0, 10);
    const next = TOUR.races.find((r) => r.date >= today);
    const rows = TOUR.races
      .map((r) => {
        const rooms = (TOUR.results[r.id] || []).length;
        return `<a class="trace ov ${next && next.id === r.id ? "next" : ""}" href="#race-${esc(r.id)}">
        <span class="tdate">${r.date ? `<b class="num">${esc(r.date.slice(8))}</b><small>${esc(fmtShort(r.date).split(" ")[0])}</small>` : "<small>—</small>"}</span>
        ${raceBanner(r)}
        <span class="tinfo"><small class="label">${esc(r.label)}</small><b>${esc(r.nm)}</b><small>${esc(raceLine(r))}</small></span>
        <span class="tres"><small class="${rooms ? "ok" : "muted"}">${rooms ? `Done · ${rooms} room${rooms > 1 ? "s" : ""}` : next && next.id === r.id ? "Next" : ""}</small></span>
      </a>`;
      })
      .join("");
    const racesOpen = foldOpen(`tr-${TOUR.id}`, true);
    return `
  <section class="row2">
    <div class="panel"><div class="label">Format</div><div class="tfmts">${fmt}</div>
      ${ptsPh ? `<p class="note">Points: ${ptsPh.points.map((p, i) => `${ordinal(i + 1)} ${p}`).join(" · ")}${ptsPh.tb === "manual" ? ". Ties at the cut: roulette." : ""}</p>` : ""}</div>
    ${bans ? `<div class="panel"><div class="label">Ban list</div><div class="tbans">${bans}</div>${TOUR.versions ? '<p class="note">Other versions of these characters are banned too.</p>' : ""}</div>` : ""}
  </section>
  <section class="panel ${foldCls(racesOpen)}">
    ${foldHead(`tr-${TOUR.id}`, "Races", next ? `Next: ${esc(next.label || next.nm)}${next.date ? `, ${esc(fmtShort(next.date))}` : ""}` : `${TOUR.races.length} races`, racesOpen)}
    <div class="foldb"><div class="traces">${rows || '<p class="empty">No races yet.</p>'}</div></div>
  </section>
  ${TOUR.phases.map((ph) => (ph.kind === "points" ? pointsHtml(ph) : raceRoomsHtml(ph))).join("")}`;
  }

  /** Classificação de uma fase de pontos: um quadro por grupo; o detalhe fica na tela do grupo. */
  function pointsHtml(ph) {
    const st = L.tourneyStandings(TOUR, ph.id);
    if (!st.groups.length) return "";
    const me = tourMe(TOUR);
    const all = !!FOLDS[`tst-${TOUR.id}-${ph.id}`];
    const top = (ph.adv || 4) + 1;
    const tables = st.groups
      .map(
        (
          g,
        ) => `<div class="tgroup"><a class="tgh tglink" href="#${groupHash(ph.id, g.name)}"><b>Group ${esc(g.name)}</b><small class="muted">Rounds ›</small></a>
        <table class="tstand"><thead><tr><th>#</th><th>Player</th><th class="num">Pts</th></tr></thead><tbody>${g
          .filter((row, i) => all || i < top)
          .map(
            (row, i) =>
              `<tr class="${row.adv ? "adv" : ""} ${ph.adv && i === ph.adv - 1 ? "cut" : ""} ${row.who === me ? "mine" : ""}"><td class="num">${i + 1}</td><th>${esc(row.who)}${row.tie ? ` <span class="ttie ${row.tie}">${row.tie === "roulette" ? "roulette" : "tie"}</span>` : ""}</th><td class="num"><b>${row.pts}</b></td></tr>`,
          )
          .join("")}</tbody></table></div>`,
      )
      .join("");
    const key = `tp-${TOUR.id}-${ph.id}`;
    const open = foldOpen(key, true);
    const leaders = st.groups.map((g) => g[0].who).join(", ");
    return `<section class="panel tstands ${foldCls(open)}">
    <div class="tfh">${foldHead(key, `Standings · ${esc(ph.name)}`, `Leaders: ${esc(leaders)}`, open)}<button type="button" class="btn tall" data-stall="${esc(ph.id)}" aria-pressed="${!all}">${all ? "All" : `Top ${top}`}</button></div>
    <div class="foldb"><div class="tgroups">${tables}</div>
    <p class="note">▍ goes on · - - - cut line${ph.tb === "manual" ? " · roulette: tie decided by roulette" : ""}</p></div>
  </section>`;
  }

  /* ----- Tela de um grupo ----- */
  const groupHash = (phId, g) =>
    `tgrp-${encodeURIComponent(TOUR.id)}~${encodeURIComponent(phId)}~${encodeURIComponent(g)}`;
  const TGRP_KEY = "cmcomps:tgrpround";

  /** Posição de cada jogador depois de cada rodada (pontos somados até ali). */
  function groupEvolution(g, races) {
    const fin = new Map(g.map((row, i) => [row.who, i]));
    const acc = new Map(g.map((row) => [row.who, 0]));
    return races.map((r) => {
      g.forEach((row) =>
        acc.set(row.who, acc.get(row.who) + (row.got[r.id] || 0)),
      );
      const order = [...g].sort(
        (a, b) =>
          acc.get(b.who) - acc.get(a.who) ||
          // empate em pontos: a ordem final do grupo (roleta, média)
          fin.get(a.who) - fin.get(b.who),
      );
      return new Map(
        order.map((row, i) => [
          row.who,
          { rank: i + 1, pts: acc.get(row.who) },
        ]),
      );
    });
  }

  /**
   * Gráfico de posições: uma coluna por momento (rodada, trecho da corrida) e uma linha por
   * jogador, com o nome nas duas pontas. rows: [{ who, ranks, tips, cls }]; cut: última vaga.
   */
  function bumpChart(cols, rows, cut, label) {
    const n = Math.max(...rows.flatMap((r) => r.ranks), rows.length);
    const W = 640,
      padL = 96,
      padR = 96,
      top = 26,
      rowH = 30,
      H = top + (n - 1) * rowH + 24;
    const x = (k) =>
      padL +
      (cols.length > 1 ? (k * (W - padL - padR)) / (cols.length - 1) : 0);
    const y = (rank) => top + (rank - 1) * rowH;
    const grid = cols
      .map(
        (c, k) =>
          `<line x1="${x(k)}" x2="${x(k)}" y1="${top - 8}" y2="${H - 16}" class="gx"/><text x="${x(k)}" y="${top - 12}" class="gl" text-anchor="middle">${esc(c)}</text>`,
      )
      .join("");
    const cutLine =
      cut && cut < n
        ? `<line x1="${padL - 90}" x2="${W - padR + 90}" y1="${y(cut) + rowH / 2}" y2="${y(cut) + rowH / 2}" class="gcut"/>`
        : "";
    const lines = rows
      .map((row) => {
        const pts = row.ranks.map((rk, k) => `${x(k)},${y(rk)}`).join(" ");
        const dots = row.ranks
          .map(
            (rk, k) =>
              `<circle cx="${x(k)}" cy="${y(rk)}" r="5"><title>${esc(row.tips[k])}</title></circle>`,
          )
          .join("");
        return `<g class="gline ${row.cls || ""}" data-who="${esc(row.who)}" tabindex="0">
          <polyline class="ghit" points="${pts}"/><polyline points="${pts}"/>${dots}
          <text x="${padL - 10}" y="${y(row.ranks[0]) + 4}" text-anchor="end">${esc(row.who)}</text>
          <text x="${W - padR + 10}" y="${y(row.ranks.at(-1)) + 4}">${esc(row.who)}</text></g>`;
      })
      .join("");
    return `<svg class="gchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${grid}${cutLine}${lines}</svg>`;
  }
  /** Clique numa linha do gráfico: destaca o jogador. */
  function bindBump() {
    document.querySelectorAll(".gline").forEach((l) => {
      const pick = () => {
        const on = !l.classList.contains("sel");
        l.parentNode
          .querySelectorAll(".gline")
          .forEach((x) => x.classList.remove("sel"));
        l.classList.toggle("sel", on);
        l.parentNode.classList.toggle("hassel", on);
        if (on) l.parentNode.appendChild(l);
      };
      l.addEventListener("click", pick);
      l.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick();
        }
      });
    });
  }

  function groupChart(g, races, ph, me) {
    const evo = groupEvolution(g, races);
    const rows = g.map((row) => ({
      who: row.who,
      cls: `${row.adv ? "adv" : ""} ${row.who === me ? "on" : ""}`,
      ranks: evo.map((m) => m.get(row.who).rank),
      tips: evo.map((m, k) => {
        const v = m.get(row.who);
        const r = races[k];
        const place = row.res[r.id];
        return `${row.who} · ${shortLabel(r)}: ${place ? ordinal(place) : "—"}${row.wo[r.id] ? " (WO)" : ""} (+${row.got[r.id] || 0}) · ${v.pts} pts, ${ordinal(v.rank)} in the group`;
      }),
    }));
    return bumpChart(
      races.map(shortLabel),
      rows,
      ph.adv,
      "Place in the group after each round",
    );
  }

  function viewGroup(phId, gName) {
    setNav("tour");
    const ph = TOUR.phases.find((p) => p.id === phId);
    const st = ph && L.tourneyStandings(TOUR, ph.id);
    const g = st && st.groups.find((x) => x.name === gName);
    if (!g) {
      location.hash = `#tour-${TOUR.id}`;
      return;
    }
    const me = tourMe(TOUR);
    const races = st.races.filter((r) => g.some((row) => row.res[r.id]));
    const rk = readJson(TGRP_KEY);
    const sel = races.find((r) => r.id === rk[TOUR.id]) || races.at(-1);
    const tie = (row) =>
      row.tie
        ? ` <span class="ttie ${row.tie}">${row.tie === "roulette" ? "roulette" : "tie"}</span>`
        : "";
    const cell = (row, r) => {
      const p = row.res[r.id];
      if (!p) return '<td class="num muted">–</td>';
      return `<td class="num tcell ${p === 1 ? "win" : ""}"><b>${ordinal(p)}</b><small>+${row.got[r.id] || 0}</small></td>`;
    };
    const full = `<div class="tplanwrap"><table class="tstand tfull"><thead><tr><th>#</th><th>Player</th>${races.map((r) => `<th class="num" title="${esc(r.nm)}">${esc(shortLabel(r))}</th>`).join("")}<th class="num">Pts</th></tr></thead><tbody>${g
      .map(
        (row, i) =>
          `<tr class="${row.adv ? "adv" : ""} ${ph.adv && i === ph.adv - 1 ? "cut" : ""} ${row.who === me ? "mine" : ""}"><td class="num">${i + 1}</td><th>${esc(row.who)}${tie(row)}</th>${races.map((r) => cell(row, r)).join("")}<td class="num"><b>${row.pts}</b></td></tr>`,
      )
      .join("")}</tbody></table></div>`;
    const round = sel
      ? (() => {
          const rows = g
            .filter((row) => row.res[sel.id])
            .sort((a, b) => a.res[sel.id] - b.res[sel.id]);
          // sala do grupo nessa rodada (para abrir os detalhes já nela)
          const room = (TOUR.results[sel.id] || []).find((rm) =>
            rm.h.some((x) =>
              g.some((row) => row.who === L.tourneyNick(TOUR, sel.id, x)),
            ),
          );
          return `<div class="sfrace">${raceBanner(sel, "rbn sm")}<small class="muted">${esc(sel.nm)} · ${esc(raceLine(sel))}${sel.date ? ` · ${esc(fmtShort(sel.date))}` : ""}</small>${hasDetails(room) ? `<button type="button" class="btn tall rdet" data-rdet="${esc(sel.id)}" data-k="${esc(room.k)}">Race details ›</button>` : ""}</div>
          <table class="tstand troomt tround"><thead><tr><th class="num">Place</th><th>Player</th><th>Uma</th><th class="num">Pts</th></tr></thead><tbody>${rows
            .map(
              (row) =>
                `<tr class="${row.who === me ? "mine" : ""}"><td class="num ${row.res[sel.id] === 1 ? "win" : ""}">${ordinal(row.res[sel.id])}</td><th>${esc(row.who)}${row.wo[sel.id] ? ` <span class="tnpc" title="Didn't race: counted as last">WO</span>` : ""}</th><td><span class="tuma">${charImg(umaName(row.card[sel.id], row.uma[sel.id]))}<span>${esc(umaName(row.card[sel.id], row.uma[sel.id]) || "—")}</span></span></td><td class="num">+${row.got[sel.id] || 0}</td></tr>`,
            )
            .join("")}</tbody></table>`;
        })()
      : "";
    const umas = g
      .map(
        (row) =>
          `<div class="tumarow ${row.who === me ? "mine" : ""}"><b>${esc(row.who)}</b><div>${races
            .map((r) =>
              row.uma[r.id]
                ? `<span class="tumac" title="${esc(shortLabel(r))} · ${esc(umaName(row.card[r.id], row.uma[r.id]))}">${charImg(umaName(row.card[r.id], row.uma[r.id]))}<small>${esc(shortLabel(r))}</small></span>`
                : `<span class="tumac none" ${row.wo[r.id] ? 'title="Didn\'t race: counted as last"' : ""}><i>${row.wo[r.id] ? "WO" : "–"}</i><small>${esc(shortLabel(r))}</small></span>`,
            )
            .join("")}</div></div>`,
      )
      .join("");
    const panel = (k, title, sum, body, def = true) => {
      const key = `tg${k}-${TOUR.id}`;
      const open = foldOpen(key, def);
      return `<section class="panel ${foldCls(open)}">${foldHead(key, title, sum, open)}<div class="foldb">${body}</div></section>`;
    };
    const adv = g.filter((row) => row.adv).map((row) => row.who);
    $("#app").innerHTML = `
  <section class="cmhead tourhead">
    <div class="ttl"><div class="label">${esc(TOUR.name)} · ${esc(ph.name)}</div><h1>Group ${esc(g.name)}</h1></div>
    <div class="meta"><span class="chip">${g.length} players</span><span class="chip">${races.length} rounds</span>${ph.adv ? `<span class="chip">Top ${ph.adv} go on</span>` : ""}</div>
  </section>
  <nav class="tourtabs tgtabs" aria-label="Groups">${st.groups.map((x) => `<a href="#${groupHash(ph.id, x.name)}" ${x === g ? 'aria-current="page"' : ""}>Group ${esc(x.name)}</a>`).join("")}</nav>
  ${panel("s", "Standings", adv.length ? `Going on: ${esc(adv.join(", "))}` : `${esc(g[0].who)} leads`, full + `<p class="note">Place and points in each round · ▍ goes on · - - - cut line</p>`)}
  ${races.length > 1 ? panel("e", "Evolution", "Place in the group after each round", `<div class="gwrap">${groupChart(g, races, ph, me)}</div><p class="note">Tap a player to highlight. Dashed line: the cut.</p>`) : ""}
  ${panel("r", "Rounds", sel ? `${esc(sel.label || sel.nm)}: ${esc(g.find((row) => row.res[sel.id] === Math.min(...g.map((x) => x.res[sel.id] || 99)))?.who || "")} won` : "", `<div class="tfmts tgrounds" role="tablist">${races.map((r) => `<button type="button" role="tab" class="tfmt" data-gr="${esc(r.id)}" aria-selected="${r === sel}">${raceBanner(r, "rbn sm")}<b>${esc(shortLabel(r))}</b></button>`).join("")}</div>${round}`)}
  ${panel("u", "Umas used", "Each player's Uma in each round", `<div class="tumas">${umas}</div>`)}`;
    bindRaceDetails();
    document.querySelectorAll("[data-gr]").forEach((b) =>
      b.addEventListener("click", () => {
        const m = readJson(TGRP_KEY);
        m[TOUR.id] = b.dataset.gr;
        writeJson(TGRP_KEY, m);
        viewGroup(phId, gName);
      }),
    );
    bindBump();
  }

  /**
   * Corridas de uma fase de colocação (semifinal, final): resultado de cada sala; antes da
   * corrida, as salas montadas ou as vagas vindas da corrida anterior; na última, o pódio.
   */
  function raceRoomsHtml(ph) {
    const me = tourMe(TOUR);
    const rs = TOUR.races.filter((r) => r.ph === ph.id);
    return rs
      .map((r, ri) => {
        const res = L.tourneyStandings(TOUR, ph.id).races.find(
          (x) => x.race.id === r.id,
        );
        // salas na ordem das montadas antes da corrida (sala 1, sala 2…)
        const preset = TOUR.rooms[r.id] || [];
        const roomIdx = (room) => {
          let best = 99,
            hit = 0;
          preset.forEach((ns, i) => {
            const n = room.filter((x) => ns.includes(x.who)).length;
            if (n > hit) [best, hit] = [i, n];
          });
          return best;
        };
        if (res && preset.length)
          res.rooms.sort((a, b) => roomIdx(a) - roomIdx(b));
        const done = res && res.rooms.length;
        const last = !r.adv && ri === rs.length - 1;
        const roomTable = (
          rows,
          i,
          n,
        ) => `<div class="tgroup"><div class="tgh"><b>${n > 1 ? `Room ${i + 1}` : last ? "Finalists" : "Players"}</b>${done ? "" : '<span class="twait">Waiting for the race</span>'}</div>
          <div class="sfrace">${raceBanner(r, "rbn sm")}<small class="muted">${esc(r.nm)} · ${esc(raceLine(r))}</small></div>
          <table class="tstand troomt"><thead><tr><th class="num">Place</th><th>Player</th><th>${done ? "Uma" : ""}</th></tr></thead><tbody>${rows
            .map(
              (x, k) =>
                `<tr class="${r.adv && k === r.adv - 1 ? "cut" : ""} ${x.adv ? "adv" : ""} ${x.who === me ? "mine" : ""}"><td class="num">${x.rank ? ordinal(x.rank) : "–"}</td><td class="${x.slot ? "muted" : ""}">${esc(x.who)}${x.wo ? ' <span class="tnpc" title="Didn\'t race: counted as last">WO</span>' : ""}</td><td class="muted">${esc(umaName(x.c, x.n))}</td></tr>`,
            )
            .join("")}</tbody></table></div>`;
        let body;
        if (done)
          body = res.rooms
            .map((room, i) => roomTable(room, i, res.rooms.length))
            .join("");
        else if ((TOUR.rooms[r.id] || []).length)
          body = TOUR.rooms[r.id]
            .map((ns, i, a) =>
              roomTable(
                ns.map((who) => ({ who })),
                i,
                a.length,
              ),
            )
            .join("");
        else {
          // vagas: as primeiras colocações de cada sala da corrida anterior da fase
          const prev = rs[ri - 1];
          const nr = prev
            ? (TOUR.rooms[prev.id] || TOUR.results[prev.id] || []).length || 1
            : 0;
          const prevRes =
            prev &&
            L.tourneyStandings(TOUR, ph.id).races.find(
              (x) => x.race.id === prev.id,
            );
          const prevRooms =
            prevRes && prevRes.rooms.length ? prevRes.rooms : null;
          if (prevRooms && (TOUR.rooms[prev.id] || []).length) {
            const pre = TOUR.rooms[prev.id];
            const idx = (room) =>
              pre.findIndex((ns) => room.some((x) => ns.includes(x.who)));
            prevRooms.sort((a, b) => idx(a) - idx(b));
          }
          const slots =
            prev && prev.adv
              ? Array.from({ length: prev.adv }, (_, k) =>
                  Array.from({ length: nr }, (_, g) => {
                    // com o replay da corrida anterior, a vaga já tem nome
                    const got = prevRooms && prevRooms[g] && prevRooms[g][k];
                    return got
                      ? { who: got.who }
                      : {
                          who: `${ordinal(k + 1)}${nr > 1 ? ` of room ${g + 1}` : ""} · ${prev.label || prev.nm}`,
                          slot: true,
                        };
                  }),
                ).flat()
              : [];
          body = slots.length ? roomTable(slots, 0, 1) : "";
        }
        let podium = "";
        if (last) {
          const top3 = done ? res.rooms[0].slice(0, 3) : [];
          const nm = (i) => (top3[i] ? esc(top3[i].who) : "?");
          podium = `<div class="tgroup"><div class="tgh"><b>Podium</b>${r.date ? `<span class="twait">${esc(fmtShort(r.date))}</span>` : ""}</div><div class="tpod"><div class="p2"><small>2nd</small><b>${nm(1)}</b></div><div class="p1"><small>Champion</small><b>${nm(0)}</b></div><div class="p3"><small>3rd</small><b>${nm(2)}</b></div></div></div>`;
        }
        if (!body && !podium) return "";
        const key = `trr-${TOUR.id}-${r.id}`;
        const open = foldOpen(key, true);
        const title = `${esc(r.label || r.nm)}${r.date ? ` · ${esc(fmtShort(r.date))}` : ""} · ${r.adv ? `top ${r.adv}${(TOUR.rooms[r.id] || []).length > 1 ? " of each room" : ""} go on` : "1st is the champion"}`;
        const sum = done
          ? `Winner${res.rooms.length > 1 ? "s" : ""}: ${res.rooms.map((x) => esc(x[0].who)).join(", ")}`
          : me && (TOUR.rooms[r.id] || []).some((ns) => ns.includes(me))
            ? `You are in room ${TOUR.rooms[r.id].findIndex((ns) => ns.includes(me)) + 1}`
            : "Waiting for the race";
        return `<section class="panel ${foldCls(open)}"><div class="tfh">${foldHead(key, title, sum, open)}${done ? `<a class="btn tall" href="#tres-${esc(r.id)}">Details</a>` : ""}<label class="btn tall">${done ? "Update replays" : "Import replays"}<input type="file" data-rimp="${esc(r.id)}" accept=".json,application/json" multiple hidden></label></div><div class="foldb"><div class="tgroups ${last ? "tfinal" : ""}">${podium}${body}</div></div></section>`;
      })
      .join("");
  }

  /* ----- Detalhes de uma corrida (semifinal, final e qualquer sala com replay) ----- */
  const RES_COLS = ["Early", "Middle", "Late", "Spurt", "Finish"];
  const STAT_VARS = ["speed", "stamina", "power", "guts", "wit"];
  const resRoomK = {}; // sala aberta em cada corrida (semente do replay)
  /** Abre os detalhes de uma corrida já na sala `k`. */
  let resGroup = ""; // grupo aberto nos detalhes (continua nele ao trocar de corrida)
  let resFrom = null; // tela de onde os detalhes foram abertos (a seta ← volta para ela)
  function openRaceDetails(id, k) {
    if (k) resRoomK[id] = k;
    resFrom = { id, hash: location.hash.slice(1) };
    location.hash = `#tres-${id}`;
  }
  /** Tem replay com os detalhes (skills, posições…)? */
  const hasDetails = (room) => room && room.h.some((x) => x.d);
  /** Salas de uma corrida com os replays, na ordem das montadas antes (sala 1, sala 2…). */
  function raceResultRooms(r) {
    const preset = TOUR.rooms[r.id] || [];
    const ph = TOUR.phases.find((p) => p.id === r.ph);
    const st = ph ? L.tourneyStandings(TOUR, ph.id) : null;
    const rooms = (TOUR.results[r.id] || []).map((room) => {
      // NPC não aparece: quem faltou entra embaixo, como WO
      const rows = room.h
        .filter((x) => !x.npc)
        .map((x) => ({ ...x, who: L.tourneyNick(TOUR, r.id, x) || x.tn }))
        .sort((a, b) => a.p - b.p);
      // quem faltou nessa sala (WO): do grupo (fase de pontos) ou da sala montada
      const here = new Set(rows.map((x) => x.who));
      let wo = [];
      if (st && st.kind === "points") {
        const g = st.groups.find((gr) => gr.some((row) => here.has(row.who)));
        wo = g
          ? g
              .filter((row) => row.wo[r.id])
              .map((row) => ({ who: row.who, p: row.res[r.id] }))
          : [];
        // a sala é do grupo de quem correu nela
        if (g) rows.group = g.name;
      } else if (st) {
        const rr = st.races.find((x) => x.race.id === r.id);
        const mine =
          rr && rr.rooms.find((rm) => rm.some((x) => here.has(x.who)));
        wo = mine
          ? mine.filter((x) => x.wo).map((x) => ({ who: x.who, p: x.p }))
          : [];
      }
      wo.sort((a, b) => a.p - b.p);
      for (const x of wo) rows.push({ who: x.who, p: x.p, n: "", wo: true });
      const t1 = rows[0] && rows[0].d ? rows[0].d.t : 0;
      rows.forEach((x) => {
        x.adv = r.adv ? x.p <= r.adv : ph && ph.kind === "races" && x.p === 1;
        if (x.wo) x.adv = false;
        x.gap = x.d && t1 && x.d.t ? x.d.t - t1 : null;
      });
      rows.k = room.k;
      return rows;
    });
    const idx = (rows) => {
      let best = 99,
        hit = 0;
      preset.forEach((ns, i) => {
        const n = rows.filter((x) => ns.includes(x.who)).length;
        if (n > hit) [best, hit] = [i, n];
      });
      return best;
    };
    if (rooms.some((x) => x.group))
      return rooms.sort((a, b) =>
        (a.group || "~").localeCompare(b.group || "~"),
      );
    return preset.length ? rooms.sort((a, b) => idx(a) - idx(b)) : rooms;
  }
  /** Nome de uma sala: o grupo (classificatória) ou Room 1, 2… */
  const roomLabel = (rows, i) =>
    rows.group ? `Group ${rows.group}` : `Room ${i + 1}`;

  function raceRunnerHtml(x, me) {
    // quem faltou: só a posição, o nome e W.O (nada do NPC que correu no lugar)
    if (x.wo)
      return `<div class="rrun wo ${x.who === me ? "mine" : ""}"><div class="rrh"><b class="rrp num">${ordinal(x.p)}</b><span class="rrn"><b>${esc(x.who)}</b><small>W.O</small></span></div></div>`;
    const d = x.d;
    const name = umaName(d && d.c, x.n);
    const st = d ? L.REPLAY_STYLES[d.y] || "" : "";
    const stats =
      d && d.s.length === 5
        ? `<div class="rstats">${d.s.map((v, i) => `<span style="--c:var(--t-${STAT_VARS[i]})"><small>${STAT_NAMES[i]}</small><b class="num">${v}</b><i style="width:${Math.min(100, Math.round((v / 1600) * 100))}%"></i></span>`).join("")}</div>`
        : "";
    const act = new Set(d && d.a ? d.a : []);
    const skills = d
      ? [...d.k].sort(
          (a, b) =>
            (act.has(b) ? 1 : 0) - (act.has(a) ? 1 : 0) || byGameOrder(a, b),
        )
      : [];
    const sk = skills.length
      ? `<details class="rskills"><summary>Skills${d.a ? ` · ${skills.filter((id) => act.has(id)).length} of ${skills.length} activated` : ` · ${skills.length}`}</summary><ul>${skills.map((id) => `<li class="${!d.a || act.has(id) ? "" : "off"}">${skillIcon(id)}<span>${esc(skillName(id))}</span></li>`).join("")}</ul></details>`
      : "";
    const tags = [
      // como no Hakuraku: atraso acima de um quadro (o jogo só avisa acima de 80 ms)
      d && d.sd > L.LATE_START
        ? `<span class="rtag warn" title="Start delay ${(d.sd * 1000).toFixed(1)} ms">Late start</span>`
        : "",
      d && d.r ? '<span class="rtag warn">Rushed</span>' : "",
      d && d.hp != null ? `<span class="rtag">HP left ${d.hp}</span>` : "",
    ].join("");
    return `<div class="rrun ${x.adv ? "adv" : ""} ${x.who === me ? "mine" : ""}">
      <div class="rrh"><span class="rrpos"><b class="rrp num">${ordinal(x.p)}</b></span><span class="av">${charImg(name) || charImg(x.n)}${d && d.g ? `<i class="rbib num" title="No. ${d.g} (the Uma's number in the race)">${d.g}</i>` : ""}</span><span class="rrn"><b>${esc(x.who)}</b><small>${esc(name)}${st ? ` · <span class="${stClass(st)}">${esc(st)}</span>` : ""}</small></span>${x.gap ? `<small class="rgap num">+${x.gap.toFixed(2)}s</small>` : ""}</div>
      ${stats}${tags ? `<div class="rtags">${tags}</div>` : ""}${sk}
    </div>`;
  }

  async function viewRaceResult(id) {
    setNav("tour");
    const r = RACE_BY_ID.get(id);
    const ph = TOUR.phases.find((p) => p.id === r.ph);
    const rooms = raceResultRooms(r);
    if (!rooms.length) {
      location.hash = `#tour-${TOUR.id}`;
      return;
    }
    await loadSkillNames();
    const me = tourMe(TOUR);
    let byK = rooms.findIndex((x) => x.k && x.k === resRoomK[id]);
    if (byK < 0 && resGroup)
      byK = rooms.findIndex((x) => x.group && x.group === resGroup);
    const ri = Math.min(
      byK >= 0
        ? byK
        : Math.max(
            0,
            rooms.findIndex((rows) => rows.some((x) => x.who === me)),
          ),
      rooms.length - 1,
    );
    const rows = rooms[ri];
    resGroup = rows.group || resGroup;
    // corrida anterior e a próxima com resultado, para trocar sem voltar
    const done = TOUR.races.filter((x) => (TOUR.results[x.id] || []).length);
    const at = done.findIndex((x) => x.id === id);
    const prevR = done[at - 1],
      nextR = done[at + 1];
    const arrow = (x, dir) =>
      x
        ? `<button type="button" class="back arr" data-rnav="${esc(x.id)}" title="${esc(x.label || x.nm)}" aria-label="${dir === "←" ? "Previous" : "Next"} race: ${esc(x.label || x.nm)}">${dir}</button>`
        : "";
    const rs = TOUR.races.filter((x) => x.ph === r.ph);
    const last = ph && ph.kind === "races" && !r.adv && rs.at(-1).id === r.id;
    const hasQ = rows.some((x) => x.d && x.d.q && x.d.q.length);
    const panel = (k, title, sum, body, def = true, extra = "") => {
      const key = `tr${k}-${TOUR.id}`;
      const open = foldOpen(key, def);
      const head = foldHead(key, title, sum, open);
      return `<section class="panel ${foldCls(open)}">${extra ? `<div class="tfh">${head}${extra}</div>` : head}<div class="foldb">${body}</div></section>`;
    };
    const table = `<table class="tstand troomt tresult"><thead><tr><th class="num">Place</th><th>Player</th><th>Uma</th><th>Style</th><th class="num">Gap</th></tr></thead><tbody>${rows
      .map((x) => {
        const d = x.d;
        const name = umaName(d && d.c, x.n);
        const st = d ? L.REPLAY_STYLES[d.y] || "" : "";
        return `<tr class="${x.adv ? "adv" : ""} ${r.adv && x.p === r.adv ? "cut" : ""} ${x.who === me ? "mine" : ""}"><td class="num ${x.p === 1 && !x.wo ? "win" : ""}">${x.wo ? "WO" : ordinal(x.p)}</td><th>${esc(x.who)}${x.wo ? ' <span class="tnpc" title="Didn\'t race: counted as last">WO</span>' : ""}</th><td><span class="tuma">${charImg(name) || charImg(x.n)}<span>${esc(name)}</span></span></td><td class="${stClass(st)}">${esc(st)}</td><td class="num muted">${x.gap ? `+${x.gap.toFixed(2)}s` : x.gap === 0 ? "—" : ""}</td></tr>`;
      })
      .join("")}</tbody></table>`;
    const chart = hasQ
      ? bumpChart(
          RES_COLS,
          rows
            .filter((x) => x.d && x.d.q && x.d.q.length)
            .map((x) => {
              const ranks = [...x.d.q, x.p];
              return {
                who: x.who,
                cls: `${x.adv ? "adv" : ""} ${x.who === me ? "on" : ""}`,
                ranks,
                tips: ranks.map(
                  (rk, k) => `${x.who}: ${ordinal(rk)} · ${RES_COLS[k]}`,
                ),
              };
            }),
          r.adv || (last ? 1 : 0),
          "Place at each part of the race",
        )
      : "";
    const top3 = rows.slice(0, 3);
    const nm = (i) => (top3[i] ? esc(top3[i].who) : "?");
    const podium = last
      ? `<section class="panel"><div class="tpod big"><div class="p2"><small>2nd</small><b>${nm(1)}</b></div><div class="p1"><small>Champion</small><b>${nm(0)}</b></div><div class="p3"><small>3rd</small><b>${nm(2)}</b></div></div></section>`
      : "";
    const going = rows.filter((x) => x.adv).map((x) => x.who);
    $("#app").innerHTML = `
  <section class="cmhead tourhead">
    <div class="ttl"><div class="label">${esc(TOUR.name)}${ph ? ` · ${esc(ph.name)}` : ""}</div><h1>${esc(r.label || r.nm)}</h1></div>
    <div class="nav2 arrs">${arrow(prevR, "←")}${arrow(nextR, "→")}</div>
    <div class="meta">${r.date ? `<span class="chip">${esc(fmtDate(r.date))}</span>` : ""}<span class="chip">${esc(r.nm)}</span><span class="chip">${esc(raceLine(r))}</span>${r.adv ? `<span class="chip">Top ${r.adv}${rooms.length > 1 ? " of each room" : ""} go on</span>` : last ? '<span class="chip">1st is the champion</span>' : ""}</div>
  </section>
  ${rooms.length > 1 ? `<nav class="tourtabs tgtabs" aria-label="Rooms">${rooms.map((x, i) => `<button type="button" data-rroom="${i}" ${i === ri ? 'aria-current="page"' : ""}>${esc(roomLabel(x, i))}</button>`).join("")}</nav>` : ""}
  ${podium}
  ${panel("t", "Result", going.length && r.adv ? `Going on: ${esc(going.join(", "))}` : `Winner: ${esc(rows[0].who)}`, `<div class="sfrace">${raceBanner(r, "rbn sm")}<small class="muted">${esc(r.nm)} · ${esc(raceLine(r))}</small></div><div class="tplanwrap">${table}</div><p class="note">Gap: seconds behind the winner${r.adv ? " · ▍ goes on · - - - cut line" : ""}</p>`)}
  ${chart ? panel("p", "Race positions", "Place at each part of the race", `<div class="gwrap">${chart}</div><p class="note">Tap a player to highlight.${r.adv ? " Dashed line: the cut." : ""}</p>`) : ""}
  ${
    rows.some((x) => x.d)
      ? panel(
          "b",
          "Builds",
          "Stats and skills of each Uma",
          `<div class="rruns">${rows
            .map((x) => raceRunnerHtml(x, me))
            .join("")}</div>`,
          true,
          // abre ou fecha as skills de todos os cards de uma vez
          '<span class="rskall"><button type="button" class="btn tall" id="rsk-show">Show all skills</button><button type="button" class="btn tall" id="rsk-hide" hidden>Hide all skills</button></span>',
        )
      : ""
  }`;
    // Show all aparece enquanto algum card está fechado; Hide all, enquanto algum está aberto
    const showAll = $("#rsk-show"),
      hideAll = $("#rsk-hide");
    if (showAll) {
      const boxes = [...document.querySelectorAll(".rskills")];
      const sync = () => {
        showAll.hidden = boxes.every((d) => d.open);
        hideAll.hidden = !boxes.some((d) => d.open);
      };
      const setAll = (open) => {
        boxes.forEach((d) => (d.open = open));
        sync();
      };
      showAll.addEventListener("click", () => setAll(true));
      hideAll.addEventListener("click", () => setAll(false));
      boxes.forEach((d) => d.addEventListener("toggle", sync));
    }
    document.querySelectorAll("[data-rnav]").forEach((b) =>
      b.addEventListener("click", () => {
        // a seta ← do cabeçalho continua voltando para onde os detalhes foram abertos
        if (resFrom && resFrom.id === id) resFrom.id = b.dataset.rnav;
        delete resRoomK[b.dataset.rnav];
        location.hash = `#tres-${b.dataset.rnav}`;
      }),
    );
    document.querySelectorAll("[data-rroom]").forEach((b) =>
      b.addEventListener("click", () => {
        resRoomK[id] = rooms[+b.dataset.rroom].k;
        viewRaceResult(id);
      }),
    );
    bindBump();
  }

  /* ----- My run ----- */
  function myRunHtml() {
    const s = L.tourneySummary(TOUR, DATA);
    const today = new Date().toISOString().slice(0, 10);
    const next = TOUR.races.find((r) => r.date >= today);
    const me = tourMe(TOUR);
    const players = tourPlayers(TOUR);
    const row = (r) => {
      const d = DATA[r.id];
      const t = d && d.team[0];
      const picks = L.tourneyPicks(TOUR, d);
      const pos = (d && d.pos) || myPlace(r, me);
      return `<a class="trace ${L.tourneyPhase(TOUR, r).kind === "points" ? "qual" : "final"} ${next && next.id === r.id ? "next" : ""}" href="#race-${esc(r.id)}">
        <span class="tdate">${r.date ? `<b class="num">${esc(r.date.slice(8))}</b><small>${esc(fmtShort(r.date).split(" ")[0])}</small>` : "<small>—</small>"}</span>
        <span class="tinfo"><small class="label">${esc(r.label)}</small><b>${esc(r.nm)}</b><small>${esc(raceLine(r))}</small><small class="tcond">${esc(raceCond(r))}</small></span>
        <span class="tuma">${NPICK() > 1 ? (picks.length ? `<span class="avs">${picks.map((u) => `<span class="av" title="${esc(u.n)}">${charImg(u.n, true)}</span>`).join("")}</span><span class="tname"><small>${picks.length} / ${NPICK()}</small>${optsMini(d)}</span>` : '<span class="pick">Choose Umas</span>') : t && t.n ? `<span class="av">${charImg(t.n, true)}</span><span class="tname"><span>${esc(t.n)}</span>${t.st ? `<small class="${stClass(t.st)}">${esc(t.st)}</small>` : '<small class="muted">No style</small>'}${optsMini(d)}</span>` : '<span class="pick">Choose Uma</span>'}</span>
        <span class="tres">${NPICK() > 1 && picks.some((u) => u.tp) ? `<b class="num">${ordinal(Math.min(...picks.filter((u) => u.tp).map((u) => u.tp)))}</b><small>${esc(teamOutcome(r, d).split(" → ").pop())}</small>` : pos ? `<b class="num">${ordinal(pos)}</b><small>${esc(raceOutcome(r, pos))}</small>` : '<small class="muted">No result</small>'}</span>
      </a>`;
    };
    const phases = TOUR.phases
      .map((ph) => {
        const rs = TOUR.races.filter((r) => r.ph === ph.id);
        if (!rs.length) return "";
        return `${TOUR.phases.length > 1 ? `<div class="label sub">${esc(ph.name)}</div>` : ""}${rs.map(row).join("")}`;
      })
      .join("");
    // você na classificação (fase de pontos com replays)
    const ptsPh = TOUR.phases.find((p) => p.kind === "points");
    const st = ptsPh && L.tourneyStandings(TOUR, ptsPh.id);
    const grp = st && me && st.groups.find((g) => g.some((x) => x.who === me));
    let cards = "";
    let bars = "";
    if (grp) {
      const i = grp.findIndex((x) => x.who === me);
      const mine = grp[i];
      const adv = ptsPh.adv || 0;
      const rivals = adv ? grp[mine.adv ? adv : adv - 1] : null;
      const gap = rivals ? mine.pts - rivals.pts : null;
      const max = st.races.length * (ptsPh.points[0] || 0);
      cards = `<section class="tcards4">
        <div class="panel tstat ac"><div class="label">Group ${esc(grp.name)}</div><b>${ordinal(i + 1)}</b><small>of ${grp.length}${adv ? (mine.adv ? " · goes on" : " · below the cut") : ""}</small></div>
        <div class="panel tstat"><div class="label">Points</div><b class="num">${mine.pts}</b><small>${mine.races} of ${st.races.length} races · max ${max}</small></div>
        ${rivals ? `<div class="panel tstat"><div class="label">${mine.adv ? "Over the cut" : "To the cut"}</div><b class="num">${gap > 0 ? "+" : ""}${gap}</b><small>${mine.adv ? "over" : "behind"} ${ordinal(grp.indexOf(rivals) + 1)} (${esc(rivals.who)}, ${rivals.pts})</small></div>` : ""}
        ${next ? `<div class="panel tstat"><div class="label">Next</div><b>${next.date ? esc(fmtShort(next.date)) : "—"}</b><small>${esc(next.label || next.nm)}${(TOUR.rooms[next.id] || []).some((ns) => ns.includes(me)) ? ` · room ${TOUR.rooms[next.id].findIndex((ns) => ns.includes(me)) + 1}` : ""}</small></div>` : ""}
      </section>`;
      const top = grp[0].pts || 1;
      const key = `tb-${TOUR.id}`;
      const open = foldOpen(key, true);
      bars = `<section class="panel ${foldCls(open)}">${foldHead(key, `Group ${esc(grp.name)} · points`, `${ordinal(i + 1)} with ${mine.pts}`, open)}<div class="foldb"><div class="tbars">${grp
        .map(
          (x, k) =>
            `${adv && k === adv ? '<div class="tbcut"><small>cut</small></div>' : ""}<div class="tbrow ${x.adv ? "adv" : ""} ${x.who === me ? "mine" : ""}"><span>${esc(x.who)}</span><i style="width:${((x.pts / top) * 100).toFixed(1)}%"></i><b class="num">${x.pts}</b></div>`,
        )
        .join("")}</div></div></section>`;
    }
    return `
  ${players.length ? `<div class="toptbar tme"><label>You are <select id="t-me"><option value="">—</option>${players.map((p) => `<option ${p === me ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></label></div>` : ""}
  ${
    cards ||
    (ptsPh
      ? `<section class="row2"><div class="panel tsum"><div class="label">${esc(ptsPh.name)}</div><div class="wr"><b class="num">${s.pts}</b><span>points · ${s.done} / ${s.quals} races</span></div></div></section>`
      : "")
  }
  ${bars}
  <section class="panel">
    <div class="label">Your races</div>
    <div class="traces">${phases || '<p class="empty">No races yet.</p>'}</div>
  </section>
  ${plannerHtml()}
  <section class="panel">
    <div class="label">Characters used (${s.used.length})</div>
    <p class="tused">${s.used.length ? s.used.map(esc).join(" · ") : "None yet."}</p>
  </section>`;
  }
  /** Sua colocação numa corrida pelos replays (quando você não marcou na página da corrida). */
  function myPlace(r, me) {
    if (!me) return null;
    let best = null;
    for (const room of TOUR.results[r.id] || [])
      for (const x of room.h)
        if (L.tourneyNick(TOUR, r.id, x) === me && (!best || x.p < best))
          best = x.p;
    return best;
  }

  const shortLabel = (r) =>
    (r.label || r.nm || "")
      .replace(/^Qualifier\s*/i, "Q")
      .replace(/^Semifinal$/i, "SF")
      .replace(/^(Grand )?Final$/i, "F")
      .slice(0, 6);

  /** A Uma escolhida na corrida a impede de correr na corrida b? */
  function tourClash(a, b) {
    if (TOUR.repeat === "free") return false;
    const same = a.ph === b.ph;
    if (TOUR.repeat === "phase" && !same) return false;
    return !(same && L.tourneyPhase(TOUR, a).share);
  }

  /* ---------- Campeonato: opções por corrida ---------- */
  // as `umas` primeiras do time são as escolhidas (contam como usadas); as de depois, opções
  const NPICK = () => (TOUR && TOUR.umas) || 1;
  const raceOpts = (d) =>
    d
      ? d.team
          .map((o, k) => ({ o, k }))
          .filter(({ o, k }) => k >= NPICK() && o.n)
      : [];
  // opções vazias no meio não ficam: as de depois sobem (o time tem sempre 3 posições)
  function compactOpts(d) {
    const n = NPICK();
    while (d.team.length < n) d.team.push(L.blankUma());
    const rest2 = d.team.slice(n).filter((x) => !L.isEmptyUma(x));
    d.team = [...d.team.slice(0, n), ...rest2];
    while (d.team.length < L.TEAM_SIZE) d.team.push(L.blankUma());
  }
  function optsMini(d) {
    const opts = raceOpts(d);
    if (!opts.length) return "";
    return `<span class="topts" title="Other options: ${esc(opts.map(({ o }) => o.n).join(", "))}"><span class="avs">${opts
      .slice(0, 3)
      .map(({ o }) => `<span class="av">${charImg(o.n, true)}</span>`)
      .join(
        "",
      )}</span><small>${opts.length} option${opts.length > 1 ? "s" : ""}</small></span>`;
  }
  // quadro: em quais corridas cada personagem foi escolhida (●) ou é opção (○)
  function plannerHtml() {
    const rows = new Map();
    TOUR.races.forEach((r, ri) => {
      const d = DATA[r.id];
      if (!d) return;
      d.team.forEach((o, k) => {
        if (!o.n) return;
        const b = tourKey(o.n);
        if (!rows.has(b)) rows.set(b, { n: o.n, cells: [] });
        const row = rows.get(b);
        row.cells[ri] = k < NPICK() ? "pick" : row.cells[ri] || "opt";
      });
    });
    if (![...rows.values()].some((r) => r.cells.includes("opt"))) return "";
    const list = [...rows.entries()].sort(
      (a, b) =>
        a[1].cells.findIndex(Boolean) - b[1].cells.findIndex(Boolean) ||
        a[0].localeCompare(b[0]),
    );
    const head = TOUR.races
      .map((r) => `<th title="${esc(r.nm)}">${esc(shortLabel(r))}</th>`)
      .join("");
    const body = list
      .map(([b, row]) => {
        const picks = TOUR.races.filter((r, i) => row.cells[i] === "pick");
        // conflito: cogitada numa corrida, mas já escolhida em outra que não deixa repetir
        const clashAt = (r) =>
          picks.some((p) => p.id !== r.id && tourClash(p, r));
        const clash = TOUR.races.some(
          (r, i) => row.cells[i] === "opt" && clashAt(r),
        );
        const cells = TOUR.races
          .map((r, i) => {
            const c = row.cells[i];
            return `<td>${c === "pick" ? '<span class="pp" title="Chosen">●</span>' : c === "opt" ? `<span class="po ${clashAt(r) ? "bad" : ""}" title="Option">○</span>` : ""}</td>`;
          })
          .join("");
        return `<tr class="${clash ? "clash" : ""}"><th><span class="av">${charImg(row.n, true)}</span>${esc(b)}${clash ? ' <small title="Chosen in one race and still an option in another">conflict</small>' : ""}</th>${cells}</tr>`;
      })
      .join("");
    return `<section class="panel">
    <div class="label">Planner</div>
    <div class="tplanwrap"><table class="tplan"><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table></div>
    <p class="note">● chosen · ○ option. An option where the character can't run again is a conflict.</p>
  </section>`;
  }

  /** Cabeçalho da página de uma corrida do campeonato (pista, condições, navegação). */
  function raceHead(r, sub = "") {
    const i = TOUR.races.findIndex((x) => x.id === r.id);
    const prev = TOUR.races[i - 1];
    const nextR = TOUR.races[i + 1];
    const meta = [
      r.tr,
      `${r.m}m`,
      r.su,
      distOf(r),
      r.dir,
      r.se,
      r.we,
      r.gr,
      `Mood: ${TOUR.mood}`,
    ]
      .map(condChip)
      .join("");
    return `<section class="cmhead">
    <div class="ttl"><div class="label">${esc(TOUR.name)} · ${esc(r.label)}${r.date ? ` · ${esc(fmtDate(r.date))}` : ""}${TOUR.time ? `, ${esc(TOUR.time)}` : ""}</div><h1>${esc(r.nm)}${sub}</h1>${r.sub ? `<div class="label">${esc(r.sub)}</div>` : ""}</div>
    <div class="meta">${meta}</div>
    <div class="nav2 arrs">${prev ? `<a class="back arr" href="#race-${esc(prev.id)}" title="${esc(prev.label)}" aria-label="Previous race: ${esc(prev.label)}">←</a>` : ""}${nextR ? `<a class="back arr" href="#race-${esc(nextR.id)}" title="${esc(nextR.label)}" aria-label="Next race: ${esc(nextR.label)}">→</a>` : ""}</div>
  </section>`;
  }

  /** Personagens escolhidas em outras corridas (nome base → "Chosen in …"). */
  const chosenElsewhere = (id) =>
    new Map(
      [...L.tourneyBlocked(TOUR, DATA, id)]
        .filter(([, why]) => why !== "Banned")
        .map(([n, why]) => [n, why.replace("Used in", "Chosen in")]),
    );

  /**
   * Linha "build" do card resumido (veteran ligada ou build planejada): status com rank,
   * as aptidões que contam na pista (terreno, distância, estilo) e o número de skills.
   */
  const STYLE_APT = {
    Runaway: 6,
    "Front Runner": 6,
    "Pace Chaser": 7,
    "Late Surger": 8,
    "End Closer": 9,
  };
  const APT_NAMES =
    "Turf Dirt Sprint Mile Medium Long Front Pace Late End".split(" ");
  /** Rating da build no topo do card resumido: o do jogo (veteran importada) ou o calculado. */
  function cardRatingHtml(t) {
    const v = t.vet && vetById(t.vet);
    const b = v || t.plan;
    if (!b || !(b.st.some(Boolean) || b.sk.length)) return "";
    const rt = ratingTotal(t, b);
    return rt
      ? `<span class="crate"><span class="label">Rating</span>${rankIcon(L.rankOf(rt).rank)}<b class="num">${rt.toLocaleString("en")}</b></span>`
      : "";
  }
  function miniBuildHtml(t, course) {
    const v = t.vet && vetById(t.vet);
    const b = v ? v : t.plan;
    // só aparece com algum status ou skill (o plano recém-criado já vem com as aptidões base)
    if (!b || !(b.st.some(Boolean) || b.sk.length)) return "";
    const ai = [];
    if (course) {
      const su = ["Turf", "Dirt"].indexOf(course.su);
      const di = ["Sprint", "Mile", "Medium", "Long"].indexOf(distOf(course));
      if (su >= 0) ai.push(su);
      if (di >= 0) ai.push(di + 2);
    }
    if (STYLE_APT[t.st] != null) ai.push(STYLE_APT[t.st]);
    const apts = ai
      .map(
        (i) =>
          `<span class="mapt"><small>${APT_NAMES[i]}</small>${aptIcon(b.apt[i]) || "–"}</span>`,
      )
      .join("");
    return `<span class="label">Build</span><span class="mbuild"><span class="mstats">${b.st.map((x) => `<span>${rankHtml(x)}<b class="num">${x || "–"}</b></span>`).join("")}</span><span class="mapts">${apts}<small class="muted">${b.sk.length} skills</small></span></span>`;
  }

  /** Card resumido de uma opção, no estilo da página do CM; clicar abre a build. */
  function tourCardHtml(id, t, k, clashes) {
    const href = `#opt-${esc(id)}-${k}`;
    if (!t.n)
      return `<a class="panel umacard empty" href="${href}"><span class="plus">+</span><span>${k < NPICK() ? "Choose Uma" : "New option"}</span></a>`;
    const mini = (items, img, borrowedAt = -1) =>
      items
        .map(
          (x, j) =>
            `<span class="m ${j === borrowedAt ? "borrow" : ""} ${x ? "" : "off"}">${x ? img(x) : ""}</span>`,
        )
        .join("");
    const clash = clashes.get(tourKey(t.n));
    const rb = deckRb(t);
    const chosen = k < NPICK();
    return `<a class="panel umacard tcard ${chosen ? "chosen" : ""}" href="${href}" title="Open ${esc(t.n)}">
    <span class="art">${charImg(t.n, true)}</span>
    <span class="info">
      <b class="nm">${esc(t.n)}</b>
      <span class="tags"><span class="chip ${chosen ? "tpick" : "topt"}">${chosen ? "Chosen" : "Option"}</span>${t.st ? `<span class="chip ${stClass(t.st)}">${esc(t.st)}</span>` : ""}${clash ? `<span class="chip tclash">${esc(clash)}</span>` : ""}</span>
      <span class="wrbox"><span class="label">Race Bonus</span><b class="num">${rb ? rb.total + "%" : "–"}</b></span>
      ${cardRatingHtml(t)}
    </span>
    <span class="minis">
      ${miniBuildHtml(t, RACE_BY_ID.get(id))}<span class="label">Parents</span>${parentsSummary(t.p)}
      <span class="label">Deck</span><span class="mrow deckrow">${mini(t.d, cardImg, L.BORROWED_SLOT)}</span>
    </span>
  </a>`;
  }

  /** Página da build de uma opção (ou da escolhida), com abas entre elas. */
  function viewOpt(id, k) {
    setNav("tour");
    const r = RACE_BY_ID.get(id);
    const d = record(id);
    const t = d.team[k];
    if (
      !t ||
      (k >= NPICK() && !raceOpts(d).some((x) => x.k === k) && !L.isEmptyUma(t))
    ) {
      location.replace("#race-" + id);
      return;
    }
    pickerPvpId = null;
    pickerPvp = r;
    runnerBlocked = L.tourneyBlocked(TOUR, DATA, id);
    // as outras escolhidas desta corrida também não entram de novo no time
    d.team.slice(0, NPICK()).forEach((u, j) => {
      if (j !== k && u.n && !runnerBlocked.has(tourKey(u.n)))
        runnerBlocked.set(tourKey(u.n), "Already in this team");
    });
    const clash =
      t.n &&
      (chosenElsewhere(id).get(tourKey(t.n)) ||
        (k >= NPICK() &&
          d.team
            .slice(0, NPICK())
            .some((u) => u.n && tourKey(u.n) === tourKey(t.n)) &&
          "Already in this team"));
    const tabs = d.team
      .map((u, j) => ({ u, j }))
      .filter(({ u, j }) => j < NPICK() || u.n || j === k)
      .map(
        ({ u, j }) =>
          `<a class="tog ${j < NPICK() ? "tpicktab" : ""}" href="#opt-${esc(id)}-${j}" aria-pressed="${j === k}">${j < NPICK() ? "★ " : ""}${u.n ? esc(u.n) : j < NPICK() ? "Choose Uma" : "New option"}</a>`,
      )
      .join("");
    $("#app").innerHTML = `
  ${raceHead(r, ` <span class="sub">· ${k >= NPICK() ? "Option" : "Chosen"}</span>`)}
  <nav class="seg umatabs" aria-label="Options for this race">${tabs}</nav>
  ${
    k >= NPICK()
      ? `<div class="toptbar">${
          NPICK() > 1
            ? d.team
                .slice(0, NPICK())
                .map(
                  (u, j) =>
                    `<button type="button" class="btn ${u.n ? "" : "primary"}" data-use="${j}" ${t.n && !clash ? "" : "disabled"}>${u.n ? `Use instead of ${esc(u.n)}` : `Use in slot ${j + 1}`}</button>`,
                )
                .join("")
            : `<button type="button" class="btn primary" data-use="0" ${t.n && !clash ? "" : "disabled"}>Use this one</button>`
        }<button type="button" class="btn danger" id="rm-opt">Remove option</button>${clash ? `<span class="chip tclash">${esc(clash)}</span>` : "<small>Makes this Uma the one for this race. The current one becomes an option.</small>"}</div>`
      : ""
  }
  <section class="tourrun">${runnerHtml(t, k, true, 0)}</section>`;
    bindRunner(
      document.querySelector(".runner"),
      t,
      k,
      () => viewOpt(id, k),
      0,
    );
    document.querySelectorAll("[data-use]").forEach((use) =>
      use.addEventListener("click", () => {
        const j = +use.dataset.use;
        [d.team[j], d.team[k]] = [d.team[k], d.team[j]];
        compactOpts(d);
        save();
        location.replace("#opt-" + id + "-" + j);
      }),
    );
    const rm = $("#rm-opt");
    if (rm)
      rm.addEventListener("click", () => {
        if (t.n && !confirm(`Remove ${t.n} from the options?`)) return;
        d.team[k] = L.blankUma();
        compactOpts(d);
        save();
        location.replace("#race-" + id);
      });
    document.querySelectorAll(".umatabs a").forEach((tab) =>
      tab.addEventListener("click", (e) => {
        e.preventDefault();
        location.replace(tab.getAttribute("href"));
      }),
    );
  }

  function viewRace(id) {
    setNav("tour");
    const r = RACE_BY_ID.get(id);
    const d = record(id);
    const t = d.team[0];
    pickerPvpId = null;
    pickerPvp = r;
    runnerBlocked = L.tourneyBlocked(TOUR, DATA, id);
    compactOpts(d);
    const opts = raceOpts(d);
    const clashes = chosenElsewhere(id);
    const places = Array.from({ length: TOUR.size }, (_, n) => n + 1);
    const blockedList = [...runnerBlocked].filter(
      ([, why]) => why !== "Banned",
    );
    $("#app").innerHTML = `
  ${raceHead(r)}
  ${
    opts.length || NPICK() > 1
      ? `<section class="umacards tcards">${[...d.team.slice(0, NPICK()).map((o, k) => ({ o, k })), ...opts].map(({ o, k }) => (NPICK() > 1 && k < NPICK() ? slotHtml(id, o, k, clashes) : tourCardHtml(id, o, k, clashes))).join("")}</section>
  <div class="toptbar"><button type="button" class="btn" id="add-opt" ${d.team.length >= L.MAX_TEAM ? "disabled" : ""}>+ Add option</button><small>Click an Uma to edit its build. Only the chosen ${NPICK() > 1 ? "ones count" : "one counts"} as used.</small></div>`
      : `<section class="tourrun">${runnerHtml(t, 0, true, 0)}</section>
  <div class="toptbar"><button type="button" class="btn" id="add-opt">+ Add option</button><small>Undecided? Add other Umas you are considering for this race, each with its own build.</small></div>`
  }
  ${opts.length ? tourCmpHtml(id) : ""}
  <section class="row2">
    <div class="panel"><div class="label">Result</div>
      ${
        NPICK() > 1
          ? `<p class="note" id="tout">${esc(teamOutcome(r, d))}</p>`
          : `<div class="places tplaces" role="group" aria-label="Place in this race">${places.map((n) => `<button type="button" class="${n <= 3 ? `p-${ordinal(n)}` : "p-n"}" data-pos="${n}" aria-pressed="${d.pos === n}">${ordinal(n)}</button>`).join("")}<button type="button" class="p-none" data-pos="" aria-pressed="${!d.pos}">No result</button></div>
      <p class="note" id="tout">${esc(d.pos ? raceOutcome(r, d.pos) : raceRule(r))}</p>`
      }
    </div>
    ${
      TOUR.bans.length || blockedList.length
        ? `<div class="panel"><div class="label">Not available in this race</div>
      ${TOUR.bans.length ? `<p class="note">Banned: ${TOUR.bans.map(esc).join(", ")}.</p>` : ""}
      ${blockedList.length ? `<p class="note">${blockedList.map(([n, why]) => `${esc(n)} <small>(${esc(why)})</small>`).join(" · ")}</p>` : ""}
    </div>`
        : ""
    }
  </section>
  ${roomsHtml(id)}`;
    bindRooms(id);
    const one = document.querySelector(".tourrun .runner");
    if (one) bindRunner(one, t, 0, () => viewRace(id), 0);

    $("#add-opt").addEventListener("click", () => {
      let k = d.team.findIndex((o, i) => i >= NPICK() && L.isEmptyUma(o));
      if (k < 0) {
        d.team.push(L.blankUma());
        k = d.team.length - 1;
      }
      location.hash = `opt-${id}-${k}`;
    });
    document.querySelectorAll("[data-tp]").forEach((sel) =>
      sel.addEventListener("change", () => {
        const u = d.team[+sel.dataset.tp];
        const v = parseInt(sel.value, 10);
        if (v) u.tp = v;
        else delete u.tp;
        save();
        viewRace(id);
      }),
    );
    document.querySelectorAll("[data-pos]").forEach((b) =>
      b.addEventListener("click", () => {
        const v = parseInt(b.dataset.pos, 10);
        d.pos = v || null;
        save();
        viewRace(id);
      }),
    );
  }

  /* ---------- Resultados de todos numa corrida (replays do HorseACT) ---------- */
  /** Botões "Details ›": abrem os detalhes da corrida na sala do botão. */
  function bindRaceDetails() {
    document
      .querySelectorAll("[data-rdet]")
      .forEach((b) =>
        b.addEventListener("click", () =>
          openRaceDetails(b.dataset.rdet, b.dataset.k),
        ),
      );
  }
  function roomsHtml(id) {
    const rooms = TOUR.results[id] || [];
    // quem faltou em cada sala (WO), pela semente do replay
    // na ordem dos grupos (ou das salas montadas), com o nome de cada uma
    const ordered = raceResultRooms(RACE_BY_ID.get(id));
    const woOf = new Map(
      ordered.map((rows) => [
        rows.k,
        rows.filter((x) => x.wo).map((x) => x.who),
      ]),
    );
    const pos = new Map(ordered.map((rows, i) => [rows.k, i]));
    const label = new Map(
      ordered.map((rows, i) => [rows.k, roomLabel(rows, i)]),
    );
    const nick = (tn) => TOUR.nicks[tn] || tn;
    const list = rooms
      .map((room, i) => ({ room, i }))
      .sort((a, b) => (pos.get(a.room.k) ?? 99) - (pos.get(b.room.k) ?? 99))
      .map(
        ({
          room,
          i,
        }) => `<div class="tgroup"><div class="trhead"><b>${esc(label.get(room.k) || `Room ${i + 1}`)}</b>${hasDetails(room) ? `<button type="button" class="btn tall rdet" data-rdet="${esc(id)}" data-k="${esc(room.k)}">Details ›</button>` : ""}<button type="button" class="btn" data-rm-room="${i}" aria-label="Remove ${esc(label.get(room.k) || `room ${i + 1}`)}">×</button></div>
        <ol class="troom">${room.h
          .filter((h) => !h.npc)
          .map(
            (h) =>
              `<li value="${h.p}"><span>${esc(nick(h.tn))}</span>${nick(h.tn) !== h.tn ? ` <small class="muted">${esc(h.tn)}</small>` : ""} <small class="muted">${esc(umaName(h.d && h.d.c, h.n))}</small></li>`,
          )
          .join(
            "",
          )}</ol>${(woOf.get(room.k) || []).length ? `<small class="muted">WO (didn't race, counted as last): ${esc(woOf.get(room.k).join(", "))}</small>` : ""}</div>`,
      )
      .join("");
    return `<section class="panel"><div class="label">Everyone's results</div>
    <div class="toptbar"><label class="btn">Import replays<input type="file" id="t-rooms" accept=".json,application/json" multiple hidden></label></div>
    ${list ? `<div class="trooms">${list}</div>` : ""}
  </section>`;
  }
  /** Lê replays de uma corrida (uma sala por replay) e guarda no campeonato. */
  async function importRooms(id, files) {
    {
      const t = structuredClone(TOUR);
      const rooms = t.results[id] || (t.results[id] = []);
      let added = 0;
      for (const f of files) {
        try {
          const j = JSON.parse(await f.text());
          if (!j || !Array.isArray(j.raceHorse)) throw new Error();
          // a simulação traz as skills que ativaram e as posições durante a corrida
          let sim = null;
          try {
            const bin = Uint8Array.from(atob(j.simDataBase64 || ""), (ch) =>
              ch.charCodeAt(0),
            );
            if (bin.length) sim = L.readSimData(await gunzip(bin));
          } catch {
            sim = null;
          }
          const room = L.tourneyRoom(j, sim);
          if (!room.h.length) continue;
          // o mesmo replay (mesma semente) não entra duas vezes
          const at = rooms.findIndex((x) => x.k && x.k === room.k);
          if (at >= 0) rooms[at] = room;
          else {
            rooms.push(room);
            added++;
          }
        } catch {
          status(`${f.name} is not a race replay.`, true);
        }
      }
      t.rev = Date.now();
      TOUR = putTour(t);
      status(`Rooms added: ${added}`);
    }
  }
  function bindRooms(id) {
    bindRaceDetails();
    $("#t-rooms").addEventListener("change", async (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      await importRooms(id, files);
      viewRace(id);
    });
    document.querySelectorAll("[data-rm-room]").forEach((b) =>
      b.addEventListener("click", () => {
        if (!confirm("Remove this room from the results?")) return;
        const t = structuredClone(TOUR);
        t.results[id].splice(+b.dataset.rmRoom, 1);
        t.rev = Date.now();
        TOUR = putTour(t);
        viewRace(id);
      }),
    );
  }

  /* ---------- Campeonato: comparar as opções de uma corrida (2 a 4) ---------- */
  // mesma pista e condições, as mesmas 200 corridas sorteadas para todas
  let tourCmp = { id: null, sel: new Set(), seen: new Set() };
  const CMP_MAX = 4;
  function tourCmpHtml(id) {
    const r = RACE_BY_ID.get(id);
    const d = record(id);
    const cands = d.team
      .map((o, k) => ({ o, k, b: o.n && buildOfT(o) }))
      .filter(({ b }) => b);
    if (cands.length < 2 || !r || !r.m) return "";
    if (tourCmp.id !== id) tourCmp = { id, sel: new Set(), seen: new Set() };
    // opções novas entram marcadas enquanto houver lugar
    for (const { k } of cands)
      if (!tourCmp.seen.has(k)) {
        tourCmp.seen.add(k);
        if (tourCmp.sel.size < CMP_MAX) tourCmp.sel.add(k);
      }
    const sel = cands.filter(({ k }) => tourCmp.sel.has(k));
    const open = foldOpen("tour-cmp");
    const picks = cands
      .map(
        ({ o, k }) =>
          `<label class="tcpick"><input type="checkbox" data-tcmp="${k}" ${tourCmp.sel.has(k) ? "checked" : ""} ${!tourCmp.sel.has(k) && sel.length >= CMP_MAX ? "disabled" : ""}><span class="av">${charImg(o.n, true)}</span>${esc(o.n)}${k < NPICK() ? " <small>★</small>" : ""}</label>`,
      )
      .join("");
    let body = `<p class="muted">Pick 2 to ${CMP_MAX} to compare.</p>`;
    if (sel.length >= 2) {
      const redraw = () => {
        const el = document.querySelector("#tcmp");
        if (el && tourCmp.id === id) el.outerHTML = tourCmpHtml(id);
      };
      const runs = sel.map((x) => {
        const inp = engineInput(x.o, x.b, r);
        return {
          ...x,
          f: L.raceSim(raceInput(x.o, x.b, r)),
          res: inp && engineRun(inp, redraw),
        };
      });
      if (runs.some((x) => !x.res))
        body = `<p class="muted rwait">Running ${raceRuns} races for each…</p>`;
      else if (runs.some((x) => x.res.error))
        body =
          '<p class="muted">The race engine could not run one of these builds.</p>';
      else {
        // vantagem em corpos sobre a mais lenta, nas mesmas corridas
        const lenVs = (a, z) => {
          const n = Math.min(a.res.finish.length, z.res.finish.length);
          let s = 0;
          for (let i = 0; i < n; i++)
            s +=
              ((z.res.finish[i][0] - a.res.finish[i][0]) * a.res.finish[i][1]) /
              2.5;
          return s / n;
        };
        const order = runs
          .slice()
          .sort((a, z) => a.res.time.median - z.res.time.median);
        const last = order[order.length - 1];
        const col = (x) => `c${sel.findIndex(({ k }) => k === x.k)}`;
        const head = order
          .map(
            (x, i) =>
              `<th><span class="lg ${col(x)}"></span>${i + 1}. ${esc(x.o.n)}</th>`,
          )
          .join("");
        const row = (label, fn) =>
          `<tr><th>${label}</th>${order.map((x) => `<td class="num">${fn(x)}</td>`).join("")}</tr>`;
        const cd = courseData(r);
        body = `<div class="tcrank">${order
          .map((x, i) => {
            const L0 = x === last ? 0 : lenVs(x, last);
            return `<div class="tcr ${i ? "" : "best"}"><b>${i + 1}</b><span class="av">${charImg(x.o.n, true)}</span><span>${esc(x.o.n)}<small class="muted">${x === last ? "last" : `+${L0.toFixed(2)} lengths`}</small></span></div>`;
          })
          .join("")}</div>
        <div class="tcscroll"><table class="tctab"><thead><tr><th></th>${head}</tr></thead><tbody>
          ${row("Time", (x) => fmtTime(x.res.time.median, 2))}
          ${row("Full spurt", (x) => `${Math.round(x.res.fullSpurt * 100)}%`)}
          ${row("HP left", (x) => Math.round(x.res.balance.median))}
          ${row("Spurt speed", (x) => `${x.f.spurt} m/s`)}
          ${row("Skill activation", (x) => `${x.f.skillChance}%`)}
          ${row("Rushed", (x) => `${Math.round(x.res.rushed * 100)}%`)}
        </tbody></table></div>
        ${
          cd
            ? courseChartHtml(r, cd, {
                speed: runs.map((x) => ({
                  pts: x.res.races.typical.curve.map(([m, , v]) => [m, v]),
                  cls: `cc-${col(x)}`,
                })),
                hp: runs.map((x) => ({
                  pts: x.res.races.typical.curve.map(([m, h]) => [m, h]),
                  cls: `cc-${col(x)}h`,
                  max: x.res.maxHp,
                })),
              })
            : ""
        }`;
      }
    }
    return `<section class="panel tcmp ${foldCls(open)}" id="tcmp">${foldHead("tour-cmp", "Compare options", `${sel.length} selected`, open)}<div class="foldb"><div class="tcpicks">${picks}</div>${body}</div></section>`;
  }
  document.addEventListener("change", (e) => {
    const cb = e.target.closest("[data-tcmp]");
    if (!cb || !tourCmp.id) return;
    const k = +cb.dataset.tcmp;
    if (cb.checked) tourCmp.sel.add(k);
    else tourCmp.sel.delete(k);
    const el = $("#tcmp");
    if (el) el.outerHTML = tourCmpHtml(tourCmp.id);
  });

  /* ---------- Campeonatos: lista, editor e compartilhar por link ---------- */
  const MOODS = ["Great", "Good", "Normal", "Bad", "Awful"];
  const newTourId = () =>
    "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function viewTours() {
    setNav("tour");
    const today = new Date().toISOString().slice(0, 10);
    const cards = allTours()
      .map((t) => {
        const dates = t.races
          .map((r) => r.date)
          .filter(Boolean)
          .sort();
        const live = dates.length && dates.at(-1) >= today;
        return `<a class="panel tourcard" href="#tour-${esc(t.id)}">
        <span class="label">${live ? "Ongoing" : dates.length ? "Finished" : "Draft"}</span>
        <b>${esc(t.name)}</b>
        <small class="muted">${dates.length ? `${esc(fmtDate(dates[0]))} – ${esc(fmtDate(dates.at(-1)))} · ` : ""}${t.races.length} races · ${t.phases.map((p) => esc(p.name)).join(" → ")}</small>
      </a>`;
      })
      .join("");
    $("#app").innerHTML = `
  <section class="lhead"><h1>Tournaments</h1>
    <div class="acts"><button type="button" class="btn" id="t-import">Import</button><a class="btn primary" href="#tedit-new">New tournament</a></div></section>
  <section class="tourcards">${cards || '<p class="empty">No tournaments yet.</p>'}</section>`;
    $("#t-import").addEventListener("click", () => {
      const code = window.prompt("Paste the tournament link or code:");
      if (code) importTourCode(code);
    });
  }

  /* ---------- editor ---------- */
  let tourDraft = null; // cópia em edição (só vai para a lista ao salvar)
  let tourDraftFor = null; // "new" ou o id do campeonato em edição

  function blankTour() {
    const t = L.normalizeTourney({
      id: newTourId(),
      name: "",
      size: 9,
      phases: [
        {
          id: "p1",
          name: "Qualifiers",
          kind: "points",
          points: [15, 12, 10, 8, 6, 5, 4, 3, 2],
          adv: 3,
        },
        { id: "p2", name: "Final", kind: "races" },
      ],
    });
    t.name = "";
    return t;
  }
  function blankRace(t) {
    const c =
      COURSES.find((x) => x[0] === "Tokyo" && x[1] === 2400) || COURSES[0];
    const last = t.races.at(-1);
    return {
      id: `${t.id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`,
      ph: last ? last.ph : t.phases[0].id,
      label: `Race ${t.races.length + 1}`,
      nm: "",
      date: last ? last.date : "",
      ...courseFields(c),
      se: last ? last.se : "Spring",
      we: last ? last.we : "Sunny",
      gr: last ? last.gr : "Firm",
    };
  }
  /** Pista do jogo → campos da corrida. */
  const courseFields = (c) => ({
    cid: c[8],
    tr: c[0],
    m: c[1],
    su: c[2] === 2 ? "Dirt" : "Turf",
    dir: TURN[c[4]] || "",
  });

  function viewTourEdit(id) {
    setNav("tour");
    if (!tourDraft || tourDraftFor !== id) {
      const t = id === "new" ? blankTour() : tourById(id);
      if (!t) return location.replace("#tours");
      tourDraft = structuredClone(t);
      tourDraftFor = id;
      delete tourDraft.builtin;
    }
    const t = tourDraft;
    const opt = (v, label, sel) =>
      `<option value="${esc(String(v))}" ${sel ? "selected" : ""}>${esc(label)}</option>`;
    const tracks = [...new Set(COURSES.map((c) => c[0]))].sort();
    const courseOpts = (r) => {
      const seen = {};
      return COURSES.filter((c) => c[0] === r.tr)
        .sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[3] - b[3])
        .map((c) => {
          const l = `${c[1]}m · ${c[2] === 2 ? "Dirt" : "Turf"}${LAYOUT[c[3]] ? ` (${LAYOUT[c[3]]})` : ""}`;
          seen[l] = (seen[l] || 0) + 1;
          return opt(
            c[8],
            seen[l] > 1 ? `${l} #${seen[l]}` : l,
            c[8] === (courseData(r) || [])[8],
          );
        })
        .join("");
    };
    const phaseRow = (p, i) => `<div class="tedrow" data-ph="${i}">
      <label>Name <input data-f="name" value="${esc(p.name)}" maxlength="40"></label>
      <label>Type <select data-f="kind">${opt("points", "Points per place", p.kind === "points")}${opt("races", "Place in each race", p.kind === "races")}</select></label>
      ${p.kind === "points" ? `<label class="wide">Points (1st, 2nd, …) <input data-f="points" value="${esc(p.points.join(", "))}" inputmode="numeric"></label><label>Advance per group <input data-f="adv" type="number" min="0" max="99" value="${p.adv || ""}"></label>${t.umas > 1 ? `<label>Player's points <select data-f="score">${opt("best", "Best Uma", p.score !== "sum")}${opt("sum", "Sum of all Umas", p.score === "sum")}</select></label>` : ""}` : ""}
      <label class="chk"><input type="checkbox" data-f="share" ${p.share ? "checked" : ""}> Same Uma can run again in this phase</label>
      <button type="button" class="btn danger" data-del-ph="${i}" ${t.phases.length < 2 ? "disabled" : ""} aria-label="Remove phase">×</button>
    </div>`;
    const raceRow = (r, i) => {
      const ph = L.tourneyPhase(t, r);
      return `<div class="tedrow" data-race="${i}">
      <label>Phase <select data-f="ph">${t.phases.map((p) => opt(p.id, p.name, p.id === r.ph)).join("")}</select></label>
      <label>Label <input data-f="label" value="${esc(r.label)}" maxlength="30"></label>
      <label>Race name <input data-f="nm" value="${esc(r.nm)}" maxlength="60"></label>
      <label>Date <input data-f="date" type="date" value="${esc(r.date)}"></label>
      <label>Track <select data-f="tr">${tracks.map((x) => opt(x, x, x === r.tr)).join("")}</select></label>
      <label>Course <select data-f="cid">${courseOpts(r)}</select></label>
      <label>Season <select data-f="se">${SEASONS.map((x) => opt(x, x, x === r.se)).join("")}</select></label>
      <label>Weather <select data-f="we">${WEATHERS.map((x) => opt(x, x, x === r.we)).join("")}</select></label>
      <label>Ground <select data-f="gr">${GROUNDS.map((x) => opt(x, x, x === r.gr)).join("")}</select></label>
      ${ph.kind === "races" ? `<label>Advance <input data-f="adv" type="number" min="0" max="99" value="${r.adv || ""}" placeholder="Champion"></label>` : ""}
      <button type="button" class="btn danger" data-del-race="${i}" aria-label="Remove race">×</button>
    </div>`;
    };
    const charNames = [
      ...new Set(CAT.chars.map((c) => L.baseName(c.n))),
    ].sort();
    $("#app").innerHTML = `<div id="tedroot">
  <section class="lhead"><h1>${id === "new" ? "New tournament" : "Edit tournament"}</h1>
    <div class="acts"><a class="btn" href="${id === "new" ? "#tours" : `#tour-${esc(t.id)}`}">Cancel</a><button type="button" class="btn primary" id="ted-save">Save</button></div></section>
  <section class="panel tedit">
    <div class="label">General</div>
    <div class="tedrow" data-gen>
      <label class="wide">Name <input data-f="name" value="${esc(t.name)}" maxlength="60" required></label>
      <label class="wide">Description <input data-f="note" value="${esc(t.note)}" maxlength="200"></label>
      <label>Time <input data-f="time" value="${esc(t.time)}" maxlength="20" placeholder="20:00 BRT"></label>
      <label>Mood <select data-f="mood">${MOODS.map((m) => opt(m, m, m === t.mood)).join("")}</select></label>
      <label>Umas per room <input data-f="size" type="number" min="2" max="18" value="${t.size}"></label>
      <label>Umas per player <input data-f="umas" type="number" min="1" max="3" value="${t.umas}"></label>
      <label>Repeat <select data-f="repeat">${opt("all", "An Uma runs once in the tournament", t.repeat === "all")}${opt("phase", "An Uma runs once per phase", t.repeat === "phase")}${opt("free", "Umas can repeat", t.repeat === "free")}</select></label>
      <label class="chk"><input type="checkbox" data-f="versions" ${t.versions ? "checked" : ""}> Other versions count as the same character</label>
    </div>
  </section>
  <section class="panel tedit">
    <div class="label">Ban list</div>
    <div class="tbans">${t.bans.map((b, i) => `<span class="tban">${esc(b)}<button type="button" class="x" data-del-ban="${i}" aria-label="Remove ${esc(b)}">×</button></span>`).join("")}</div>
    <div class="tedrow"><label class="wide">Add <input id="ted-ban" list="ted-chars" placeholder="Character"></label><datalist id="ted-chars">${charNames.map((n) => `<option value="${esc(n)}">`).join("")}</datalist><button type="button" class="btn" id="ted-addban">Ban</button></div>
  </section>
  <section class="panel tedit">
    <div class="label">Phases</div>
    ${t.phases.map(phaseRow).join("")}
    <button type="button" class="btn" id="ted-addph">+ Add phase</button>
  </section>
  <section class="panel tedit">
    <div class="label">Races</div>
    ${t.races.map(raceRow).join("")}
    <button type="button" class="btn" id="ted-addrace">+ Add race</button>
  </section>
  <section class="panel tedit">
    <div class="label">Players</div>
    <label class="wide">In-game name = name on the standings, one per line
    <textarea id="ted-nicks" rows="4" placeholder="Kaioo = Kaio">${esc(
      Object.entries(t.nicks)
        .map(([a, b]) => `${a} = ${b}`)
        .join("\n"),
    )}</textarea></label>
  </section>
  ${id !== "new" ? `<div class="toptbar"><button type="button" class="btn danger" id="ted-del">${t.id === (TOUR_BUILTIN && TOUR_BUILTIN.id) ? "Undo my changes" : "Delete tournament"}</button></div>` : ""}</div>`;
    bindTourEdit(id);
  }

  function bindTourEdit(id) {
    const t = tourDraft;
    const redraw = () => {
      const y = window.scrollY;
      viewTourEdit(id);
      window.scrollTo(0, y);
    };
    const num = (v) => (v === "" ? null : parseInt(v, 10));
    $("#tedroot").addEventListener("change", (e) => {
      const el = e.target.closest("[data-f]");
      if (!el) return;
      const f = el.dataset.f;
      const v = el.type === "checkbox" ? el.checked : el.value;
      const gen = el.closest("[data-gen]");
      const phRow = el.closest("[data-ph]");
      const raceRow = el.closest("[data-race]");
      if (gen) {
        t[f] = f === "size" || f === "umas" ? num(v) : v;
        if (f === "umas") redraw();
        return;
      }
      if (phRow) {
        const p = t.phases[+phRow.dataset.ph];
        if (f === "points")
          p.points = String(v)
            .split(/[^\d]+/)
            .filter(Boolean)
            .map(Number);
        else if (f === "adv") p.adv = num(v);
        else p[f] = v;
        if (f === "kind") redraw();
        return;
      }
      if (raceRow) {
        const r = t.races[+raceRow.dataset.race];
        if (f === "tr") {
          const c = COURSES.filter((x) => x[0] === v).sort(
            (a, b) => a[2] - b[2] || a[1] - b[1],
          )[0];
          if (c) Object.assign(r, courseFields(c));
          redraw();
        } else if (f === "cid") {
          const c = COURSES.find((x) => x[8] === +v);
          if (c) Object.assign(r, courseFields(c));
        } else if (f === "adv") {
          const n = num(v);
          if (n) r.adv = n;
          else delete r.adv;
        } else {
          r[f] = v;
          if (f === "ph") redraw();
        }
      }
    });
    $("#ted-addban").addEventListener("click", () => {
      const v = $("#ted-ban").value.trim();
      if (v && !t.bans.includes(v)) t.bans.push(v);
      redraw();
    });
    document.querySelectorAll("[data-del-ban]").forEach((b) =>
      b.addEventListener("click", () => {
        t.bans.splice(+b.dataset.delBan, 1);
        redraw();
      }),
    );
    $("#ted-addph").addEventListener("click", () => {
      t.phases.push({
        id: "p" + Date.now().toString(36),
        name: `Phase ${t.phases.length + 1}`,
        kind: "races",
        points: [],
        adv: null,
        share: false,
      });
      redraw();
    });
    document.querySelectorAll("[data-del-ph]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = t.phases[+b.dataset.delPh];
        if (
          t.races.some((r) => r.ph === p.id) &&
          !confirm(`Remove ${p.name}? Its races move to the first phase.`)
        )
          return;
        t.phases.splice(+b.dataset.delPh, 1);
        for (const r of t.races) if (r.ph === p.id) r.ph = t.phases[0].id;
        redraw();
      }),
    );
    $("#ted-addrace").addEventListener("click", () => {
      t.races.push(blankRace(t));
      redraw();
    });
    document.querySelectorAll("[data-del-race]").forEach((b) =>
      b.addEventListener("click", () => {
        const r = t.races[+b.dataset.delRace];
        if (
          (DATA[r.id] || (t.results[r.id] || []).length) &&
          !confirm(`Remove ${r.label}? Its results go with it.`)
        )
          return;
        t.races.splice(+b.dataset.delRace, 1);
        delete t.results[r.id];
        redraw();
      }),
    );
    $("#ted-save").addEventListener("click", () => {
      if (!t.name.trim()) {
        status("Give the tournament a name.", true);
        return;
      }
      t.nicks = {};
      for (const ln of $("#ted-nicks").value.split("\n")) {
        const m = /^(.+?)\s*=\s*(.+)$/.exec(ln.trim());
        if (m) t.nicks[m[1].trim()] = m[2].trim();
      }
      t.rev = Date.now();
      const saved = putTour(t);
      tourDraft = null;
      status("Tournament saved");
      location.hash = "tour-" + saved.id;
    });
    const del = $("#ted-del");
    if (del)
      del.addEventListener("click", () => {
        const builtin = TOUR_BUILTIN && t.id === TOUR_BUILTIN.id;
        if (
          !confirm(
            builtin
              ? "Undo your changes to this tournament?"
              : `Delete ${t.name}? Your picks for its races stay saved.`,
          )
        )
          return;
        tourStore = tourStore.filter((x) => x.id !== t.id);
        saveTours();
        tourDraft = null;
        location.hash = builtin ? "tour-" + t.id : "tours";
      });
  }

  /* ---------- compartilhar por link (campeonato + resultados, compactado) ---------- */
  async function packTour(t) {
    const json = JSON.stringify({ ...t, builtin: undefined });
    const stream = new Blob([json])
      .stream()
      .pipeThrough(new window.CompressionStream("deflate-raw"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return window
      .btoa(bin)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
  async function unpackTour(code) {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const stream = new Blob([bytes])
      .stream()
      .pipeThrough(new DecompressionStream("deflate-raw"));
    return L.normalizeTourney(JSON.parse(await new Response(stream).text()));
  }
  async function shareTour(t) {
    try {
      const url = `${location.origin}${location.pathname}#tj=${await packTour(t)}`;
      if (navigator.share && matchMedia("(pointer: coarse)").matches)
        await navigator.share({ title: t.name, url });
      else {
        await navigator.clipboard.writeText(url);
        status(
          "Link copied. Whoever opens it gets this tournament and its standings.",
        );
      }
    } catch (e) {
      if (!e || e.name !== "AbortError")
        status("Could not create the link.", true);
    }
  }
  /** Abre um link/código de campeonato: cria ou atualiza a cópia deste navegador. */
  async function importTourCode(text) {
    const code = String(text)
      .trim()
      .replace(/^.*#tj=/, "");
    let t;
    try {
      t = await unpackTour(code);
    } catch {
      status("This is not a tournament link.", true);
      return;
    }
    const old = tourById(t.id);
    if (
      old &&
      !old.builtin &&
      old.rev > t.rev &&
      !confirm(`Your copy of ${t.name} is newer than this link. Replace it?`)
    ) {
      location.replace("#tour-" + t.id);
      return;
    }
    putTour(t);
    status(old ? `${t.name} updated` : `${t.name} added`);
    location.replace("#tour-" + t.id);
  }

  /* ---------- Veterans: Umas treinadas (importadas do jogo) ---------- */
  // nomes das skills: chegam com skillnames.js logo depois da página abrir (loadSkillNames)
  const SKILLS = {};
  const FACTORS = window.CM_FACTORS || {};
  const UNIQUE_BY_CARD = window.CM_UNIQUE_BY_CARD || {};
  const CARD_NAME = window.CM_CARD_NAME || {};
  /** Growth rate de cada Uma do site pelo nome: [Speed, Stamina, Power, Guts, Wit] em %. */
  const GROWTH_BY_NAME = new Map(
    Object.entries(window.CM_GROWTH || {})
      .filter(([id]) => CARD_NAME[id])
      .map(([id, g]) => [CARD_NAME[id], g]),
  );
  const GROWTH_ICONS = ["speed", "stamina", "power", "guts", "wit"];
  /** Growth rate embaixo da foto da Uma (só os stats com bônus). */
  function growthHtml(name) {
    const g = GROWTH_BY_NAME.get(name);
    if (!g || !g.some((x) => x)) return "";
    return `<div class="growth" title="Growth rate">${g
      .map((x, i) =>
        x
          ? `<span><img src="icons/ui/${GROWTH_ICONS[i]}.webp" alt="${["Speed", "Stamina", "Power", "Guts", "Wit"][i]}" width="18" height="18"><b class="num">+${x}%</b></span>`
          : "",
      )
      .join("")}</div>`;
  }
  const CARD_OF_NAME = new Map(
    Object.entries(CARD_NAME).map(([id, n]) => [n, +id]),
  );
  const STAT_NAMES = ["Speed", "Stamina", "Power", "Guts", "Wit"];
  const APT_GROUPS = [
    ["Track", [0, 1], ["Turf", "Dirt"]],
    ["Distance", [2, 3, 4, 5], ["Sprint", "Mile", "Medium", "Long"]],
    ["Style", [6, 7, 8, 9], ["Front", "Pace", "Late", "End"]],
  ];
  // ids 9xxxxx são as únicas herdadas (a versão que outra Uma aprende pelos pais)
  const skillName = (id) =>
    (SKILLS[id] ? SKILLS[id][0] : `Skill #${id}`) +
    (id >= 900000 && id < 1000000 ? " (inherited)" : "");
  const skillRarity = (id) => (SKILLS[id] ? SKILLS[id][1] : 1);
  /** Ordem das skills como no jogo (a dourada vem logo antes da branca dela). */
  const skillOrder = (id) =>
    (window.CM_SKILL_ORDER || {})[id] ?? 90000 + (id % 100000);
  const byGameOrder = (a, b) => skillOrder(a) - skillOrder(b) || a - b;
  /** Ícone da skill (img/skillicons.webp: 15 colunas × 9 linhas). */
  const SKILL_ICON_IDX = new Map();
  let skillNamesP = null;
  /** Carrega skillnames.js (uma vez) e monta os índices que dependem dele. */
  const loadSkillNames = () =>
    (skillNamesP ||= new Promise((res) => {
      const done = () => {
        Object.assign(SKILLS, window.CM_SKILLS || {});
        (window.CM_SKILL_ICONS || []).forEach((ic, i) =>
          SKILL_ICON_IDX.set(ic, i),
        );
        indexSkills();
        res();
      };
      if (window.CM_SKILLS) return done();
      const sc = document.createElement("script");
      sc.src = "skillnames.js";
      sc.onload = sc.onerror = done;
      document.head.append(sc);
    }));
  function skillIcon(id) {
    const s = SKILLS[id] || SKILLS[id - 800000];
    const i = s ? SKILL_ICON_IDX.get(s[2]) : undefined;
    if (i == null) return "";
    return `<i class="skico" style="background-position:${((i % 15) * 100) / 14}% ${(Math.floor(i / 15) * 100) / 8}%" aria-hidden="true"></i>${inhFace(id)}`;
  }
  // única herdada (9xxxxx) → a carta dona dela: 900041 é a única 100041 (Maruzensky)
  const UNIQUE_CARD = new Map();
  for (const [card, u] of Object.entries(window.CM_UNIQUE_SKILL || {})) {
    UNIQUE_CARD.set(u, +card);
    // carta de 1–2★: a herdada sai da versão de 3★ (id + 90000)
    if (u < 100000 && !UNIQUE_CARD.has(u + 90000))
      UNIQUE_CARD.set(u + 90000, +card);
  }
  /** Carta de onde vem uma única herdada (null nas outras skills). */
  const inhCard = (id) =>
    id >= 900000 && id < 1000000 ? UNIQUE_CARD.get(id - 800000) || null : null;
  /**
   * Única herdada da própria versão da Uma: ela já tem essa única, então não pode herdar.
   * As de outras versões da mesma personagem podem vir de uma avó (a Pearl de Halloween pode
   * herdar a única da Pearl original).
   */
  const ownInherited = (id, myCard) => {
    const c = inhCard(id);
    return !!(c && myCard && c === myCard);
  };
  /** Rostinho da Uma dona da única herdada, ao lado do ícone da skill. */
  function inhFace(id) {
    const c = inhCard(id);
    const n = c && CARD_NAME[c];
    return n
      ? `<span class="inhface" title="From ${esc(n)}">${charImg(n)}</span>`
      : "";
  }
  const skillClass = (id) => {
    const r = skillRarity(id);
    return r === 6
      ? "sk-evo"
      : r >= 3
        ? "sk-uniq"
        : r === 2
          ? "sk-gold"
          : "sk-white";
  };
  function factorName(key) {
    if (key >= 100000) {
      const u = UNIQUE_BY_CARD[key];
      return u || `Unique (${CARD_NAME[key] || "Uma"})`;
    }
    return FACTORS[key] || `Spark #${key}`;
  }
  const stars = (n) => "★".repeat(n);
  function sparkChip(id) {
    const { key, stars: st } = L.splitFactor(id);
    const kind = L.factorKind(key);
    return `<span class="spark sp-${kind}" title="${esc(factorName(key))} ${st}★">${esc(factorName(key))} <b>${stars(st)}</b></span>`;
  }
  const vetTitle = (v) => v.n || (v.card && CARD_NAME[v.card]) || "No Uma";
  const vetDate = (v) => (v.date ? fmtDate(v.date.slice(0, 10)) : "");
  function sparkTotals(v) {
    // soma de estrelas por fator na linhagem (a própria Uma + pais + avós)
    const all = [v.fac, ...v.par.map((p) => p.fac)].flat();
    const by = new Map();
    for (const id of all) {
      const { key, stars: st } = L.splitFactor(id);
      const k = L.factorKind(key);
      if (k !== "blue" && k !== "pink") continue;
      by.set(key, (by.get(key) || 0) + st);
    }
    return [...by.entries()].sort((a, b) => a[0] - b[0]);
  }

  const vetFilter = { q: "", style: 0 };
  function viewVets() {
    setNav("vets");
    pickerPvp = null;
    pickerPvpId = null;
    // as apagadas que nenhuma Uma usa mais saem de vez
    if (VETS.some((v) => v.gone && !vetInUse(v.id))) {
      VETS = VETS.filter((v) => !v.gone || vetInUse(v.id));
      saveVets();
    }
    const q = vetFilter.q.toLowerCase();
    const list = listedVets()
      .filter(
        (v) =>
          (!vetFilter.style || v.style === vetFilter.style) &&
          (!q ||
            vetTitle(v).toLowerCase().includes(q) ||
            v.nick.toLowerCase().includes(q) ||
            (v.by || "").toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const card = (v) => {
      const style = L.VET_STYLES[v.style];
      return `<a class="panel vcard" href="#vet-${esc(v.id)}">
      <span class="art">${charImg(vetTitle(v), true)}</span>
      <span class="vinfo">
        <b class="nm">${esc(vetTitle(v))}</b>
        ${v.nick ? `<span class="nick">${esc(v.nick)}</span>` : ""}
        ${v.by ? `<span class="nick muted">Rival · ${esc(v.by)}</span>` : ""}
        <span class="tags">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}${vetRateChip(v)}</span>
        <span class="vstats">${v.st.map((x, i) => `<span title="${STAT_NAMES[i]}"><small>${STAT_NAMES[i].slice(0, 3)}</small><b class="num">${x || "–"}</b></span>`).join("")}</span>
        <small class="muted">${esc(vetDate(v))}${v.sk.length ? ` · ${v.sk.filter(([id]) => id >= 200000).length + (v.sk.some(([id]) => id < 200000) ? 1 : 0)} skills · ${L.effectiveSp(v, SKILLS).toLocaleString("en")} SP` : ""}</small>
      </span>
    </a>`;
    };
    const styles = ["All", ...L.VET_STYLES.slice(1)]
      .map(
        (t, i) =>
          `<button type="button" class="tog" data-vs="${i}" aria-pressed="${vetFilter.style === i}">${esc(t)}</button>`,
      )
      .join("");
    $("#app").innerHTML = `
  <section class="cmhead">
    <div class="ttl"><div class="label">Trained Umas</div><h1>Veterans</h1></div>
    <div class="meta"><span class="chip">${listedVets().length} saved</span></div>
    <div class="nav2">
      <label class="btn">Import JSON<input type="file" id="vet-file" accept=".json,application/json" multiple hidden></label>
    </div>
  </section>
  <p class="note">Import the veterans JSON from HorseACT, or race replays to save any Uma in them.</p>
  <div class="vfilters">
    <input type="search" id="vet-q" placeholder="Search by name, nickname or trainer" aria-label="Search veterans by name, nickname or trainer" value="${esc(vetFilter.q)}">
    <div class="seg">${styles}</div>
  </div>
  <section class="vgrid">${list.map(card).join("") || `<p class="note">${listedVets().length ? "No veteran matches the filter." : "No veterans yet."}</p>`}</section>`;
    $("#vet-q").addEventListener("input", (e) => {
      vetFilter.q = e.target.value;
      const pos = e.target.selectionStart;
      viewVets();
      const inp = $("#vet-q");
      inp.focus();
      inp.setSelectionRange(pos, pos);
    });
    document.querySelectorAll("[data-vs]").forEach((b) =>
      b.addEventListener("click", () => {
        vetFilter.style = +b.dataset.vs;
        viewVets();
      }),
    );
    $("#vet-file").addEventListener("change", async (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      if (!files.length) return;
      const fromReplays = new Map();
      let imported = null;
      try {
        for (const file of files) {
          const raw = JSON.parse(await file.text());
          // replay do HorseACT: as Umas dele vão para a escolha
          if (raw && Array.isArray(raw.raceHorse)) {
            for (const v of L.vetsFromReplay(raw, (c) => CARD_NAME[c] || null))
              if (v.ext && !fromReplays.has(v.ext)) fromReplays.set(v.ext, v);
            continue;
          }
          const list = Array.isArray(raw)
            ? raw
            : raw && Array.isArray(raw.data)
              ? raw.data
              : null;
          if (!list || !list.length || !("trained_chara_id" in list[0]))
            throw new Error(
              `${file.name} is not a veterans JSON or a race replay.`,
            );
          const incoming = list
            .filter(L.isOwnVet)
            .map((x) => L.vetFromGame(x, (c) => CARD_NAME[c] || null));
          const drop = new Set(
            list.filter((x) => !L.isOwnVet(x)).map(L.vetExt),
          );
          const r = L.mergeVets(VETS, incoming, newVetId, drop);
          VETS = r.vets;
          imported = r;
        }
      } catch (err) {
        status(err.message || "Could not read this file.", true);
      }
      if (imported) {
        saveVets();
        status(`Imported: ${imported.added} new, ${imported.updated} updated`);
        viewVets();
      }
      if (fromReplays.size) replayVetPick([...fromReplays.values()]);
      else if (!imported && files.length) status("No Umas found.", true);
    });
  }

  /** Escolher quais Umas dos replays viram veteranas (as suas e as dos rivais). */
  function replayVetPick(found) {
    let dlg = $("#rpvets");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "rpvets";
      dlg.setAttribute("aria-labelledby", "rpvets-title");
      document.body.append(dlg);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    }
    const saved = new Set(VETS.filter((v) => !v.gone).map((v) => v.ext));
    const mine = found.filter((v) => !v.by);
    const rivals = found
      .filter((v) => v.by)
      .sort(
        (a, b) =>
          a.by.localeCompare(b.by) || vetTitle(a).localeCompare(vetTitle(b)),
      );
    const pick = new Set();
    let q = "";
    const row = (v) => {
      const style = L.VET_STYLES[v.style];
      const has = saved.has(v.ext);
      return `<label class="rpvrow" data-q="${esc(`${vetTitle(v)} ${v.by || ""}`.toLowerCase())}">
        <input type="checkbox" value="${esc(v.ext)}"${pick.has(v.ext) ? " checked" : ""}>
        <span class="av">${charImg(vetTitle(v), true)}</span>
        <span class="rpvinfo"><b>${esc(vetTitle(v))}</b>${v.by ? ` <small class="muted">${esc(v.by)}</small>` : ""}
          <span class="tags">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}${vetRateChip({ ...v, id: v.ext })}${has ? '<span class="chip">Saved</span>' : ""}</span>
          <span class="vstats">${v.st.map((x, i) => `<span title="${STAT_NAMES[i]}"><small>${STAT_NAMES[i].slice(0, 3)}</small><b class="num">${x || "–"}</b></span>`).join("")}</span>
        </span>
      </label>`;
    };
    const draw = () => {
      dlg.innerHTML = `<div class="vpvhead"><div><h2 id="rpvets-title">Umas in the replays</h2>
        <div class="meta muted">${found.length} Umas</div></div>
        <button type="button" class="btn" data-rp="close" aria-label="Close">×</button></div>
        ${rivals.length > 6 ? `<input type="search" class="rpvq" placeholder="Search by Uma or trainer" aria-label="Search by Uma or trainer" value="${esc(q)}">` : ""}
        <div class="vpvscroll rpvlist">
          ${mine.length ? `<div class="label sub">Yours</div>${mine.map(row).join("")}` : ""}
          ${rivals.length ? `<div class="label sub">Rivals</div>${rivals.map(row).join("")}` : ""}
        </div>
        <div class="vpvact"><button type="button" class="btn" data-rp="close">Cancel</button><button type="button" class="btn primary" data-rp="save"${pick.size ? "" : " disabled"}>Save ${pick.size || ""}</button></div>`;
      const filter = () =>
        dlg.querySelectorAll(".rpvrow").forEach((r) => {
          r.hidden = !!q && !r.dataset.q.includes(q);
        });
      filter();
      const qi = dlg.querySelector(".rpvq");
      if (qi)
        qi.addEventListener("input", () => {
          q = qi.value.trim().toLowerCase();
          filter();
        });
      dlg.querySelectorAll(".rpvrow input").forEach((c) =>
        c.addEventListener("change", () => {
          if (c.checked) pick.add(c.value);
          else pick.delete(c.value);
          const b = dlg.querySelector('[data-rp="save"]');
          b.disabled = !pick.size;
          b.textContent = `Save ${pick.size || ""}`;
        }),
      );
      dlg.querySelectorAll("[data-rp]").forEach((b) =>
        b.addEventListener("click", () => {
          if (b.dataset.rp === "save") {
            const r = L.mergeVets(
              VETS,
              found.filter((v) => pick.has(v.ext)),
              newVetId,
            );
            VETS = r.vets;
            saveVets();
            status(`Saved: ${r.added} new, ${r.updated} updated`);
            viewVets();
          }
          dlg.close();
        }),
      );
    };
    draw();
    dlg.showModal();
  }

  /** Classe de cor de um rank ou aptidão (SS e S+ usam a cor do S). */
  /* Ícones de rank e aptidão do jogo (img/ranks.webp: grade 10×10, G … SS+ e UG … US9). */
  const BASE_RANKS = [
    "G",
    "G+",
    "F",
    "F+",
    "E",
    "E+",
    "D",
    "D+",
    "C",
    "C+",
    "B",
    "B+",
    "A",
    "A+",
    "S",
    "S+",
    "SS",
    "SS+",
  ];
  /** Posição do ícone de um rank (G … US9) em img/ranks.webp (grade 10×10); -1 se não tiver. */
  function rankIdx(r) {
    if (!r) return -1;
    if (r[0] === "U")
      return 18 + "GFEDCBAS".indexOf(r[1]) * 10 + (+r.slice(2) || 0);
    return BASE_RANKS.indexOf(r);
  }
  function rankIcon(r) {
    const i = rankIdx(r);
    if (i < 0) return "";
    return `<i class="rkimg" style="background-position:${((i % 10) * 100) / 9}% ${(Math.floor(i / 10) * 100) / 9}%" role="img" aria-label="${r}" title="${r}"></i>`;
  }
  /** Rank do status (ícone do jogo). */
  const rankHtml = (n) => rankIcon(L.statRank(n));
  /** Aptidão (G … S) com o ícone do jogo. */
  const aptIcon = (v) => (v ? rankIcon(L.APT_LETTERS[v]) : "");
  /** Resumo de uma build: stats, aptidões e skills (veteran ou build planejada). */
  function buildSummaryHtml(st, apt, sk) {
    // aptidões em linhas, como na tela do jogo: Track / Distance / Style
    const apts = APT_GROUPS.map(
      ([g, idx, names]) =>
        `<div class="papt"><small>${g}</small>${idx.map((i, n) => `<span class="aptv"><small>${names[n]}</small>${aptIcon(apt[i]) || '<span class="muted">–</span>'}</span>`).join("")}</div>`,
    ).join("");
    const skills = sk
      .slice()
      .sort((a, b) => byGameOrder(a[0], b[0]))
      .map(
        ([sid, lv]) =>
          `<span class="skill ${skillClass(sid)}">${skillIcon(sid)}${esc(skillName(sid))}${skillRarity(sid) >= 3 && skillRarity(sid) <= 5 && lv > 1 ? ` <small>Lv ${lv}</small>` : ""}</span>`,
      )
      .join("");
    return `<div class="vstats">${st.map((x, i) => `<span title="${STAT_NAMES[i]}"><small>${STAT_NAMES[i].slice(0, 3)}</small><span class="vsv"><b class="rk">${rankHtml(x)}</b><b class="num">${x || "–"}</b></span></span>`).join("")}</div>
      <div class="papts">${apts}</div>
      <div class="skills">${skills || '<span class="muted">No skills.</span>'}</div>`;
  }

  /** Ficha de uma veteran importada (só leitura; apelido e nota são seus). */
  function viewVet(id) {
    setNav("vets");
    pickerPvp = null;
    pickerPvpId = null;
    runnerBlocked = null;
    const v = vetById(id);
    if (!v) {
      location.replace("#vets");
      return;
    }
    const style = L.VET_STYLES[v.style];
    const posName = { 10: "Parent 1", 20: "Parent 2" };
    const parents = [10, 20]
      .map((root) => {
        const grp = v.par.filter((p) => Math.floor(p.pos / 10) === root / 10);
        return `<div class="vpar">${grp
          .map(
            (p) => `<div class="vp ${p.pos === root ? "main" : ""}">
                <span class="av">${charImg(p.n, true)}</span>
                <div><b>${esc(p.n || "Unknown")}</b><small class="muted">${p.pos === root ? posName[root] : "Grandparent"}</small>
                <div class="sparks">${p.fac.map(sparkChip).join("")}</div></div></div>`,
          )
          .join("")}</div>`;
      })
      .join("");
    const totals = sparkTotals(v);
    const deck = `<div class="deck vdeck">${v.deck
      .map(([cid, lb]) => {
        const c = CARD_BY_ID.get(String(cid));
        return `<div class="slot">${c ? cardImg(c.k) : `<span class="ph">#${cid}</span>`}<small class="lbtag">${L.LB_LABELS[lb]}</small></div>`;
      })
      .join("")}</div>`;
    $("#app").innerHTML = `
  <section class="cmhead vhead">
    <span class="vart">${charImg(vetTitle(v), true)}</span>
    <div class="ttl"><div class="label">${v.by ? `Rival · ${esc(v.by)}` : "Veteran"} · ${esc(vetDate(v))}</div><h1>${esc(vetTitle(v))}</h1>
      <div class="meta">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}${vetRateChip(v)}</div>
    </div>
  </section>
  <section class="panel vform">
    <label>Nickname<input id="vet-nick" maxlength="40" value="${esc(v.nick)}" placeholder="e.g. CM23 ace"></label>
    <label class="wide">Note<input id="vet-note" maxlength="500" value="${esc(v.note)}" placeholder="Where it was used, what worked…"></label>
  </section>
  <section class="panel rvet">
    <div class="label">Build</div>
    ${buildSummaryHtml(v.st, v.apt, v.sk)}
    ${vetSpHtml(v)}
  </section>
  ${
    v.fac.length
      ? `<section class="panel">
    <div class="label">Sparks</div>
    <div class="sparks own">${v.fac.map(sparkChip).join("")}</div>
    ${totals.length ? `<div class="label sub">Blue and pink in the lineage</div><div class="sparks">${totals.map(([k, n]) => `<span class="spark sp-${L.factorKind(k)}">${esc(factorName(k))} <b>${n}★</b></span>`).join("")}</div>` : ""}
  </section>`
      : ""
  }
  ${v.par.length ? `<section class="panel"><div class="label">Parents</div>${parents}</section>` : ""}
  ${v.deck.length ? `<section class="panel"><div class="label">Deck used in training</div>${deck}</section>` : ""}
  <div class="toptbar">${v.gone ? '<span class="muted">Deleted from your list, kept for the Umas that use it.</span><button type="button" class="btn" id="vet-back">Put back in the list</button>' : '<button type="button" class="btn danger" id="vet-del">Delete veteran</button>'}</div>`;
    $("#vet-nick").addEventListener("input", (e) => {
      v.nick = e.target.value.slice(0, 40);
      saveVets();
    });
    $("#vet-note").addEventListener("input", (e) => {
      v.note = e.target.value.slice(0, 500);
      saveVets();
    });
    // apagar: se alguma Uma de PvP usa essa veteran, ela sai só da lista e o vínculo fica
    if (v.gone)
      $("#vet-back").addEventListener("click", () => {
        delete v.gone;
        saveVets();
        route();
      });
    else
      $("#vet-del").addEventListener("click", () => {
        const used = vetInUse(v.id);
        if (
          !confirm(
            `Delete this veteran (${vetTitle(v)})?${used ? "\n\nIt stays linked to the Umas that use it in your PvPs." : ""}`,
          )
        )
          return;
        if (used) v.gone = true;
        else VETS = VETS.filter((x) => x.id !== v.id);
        saveVets();
        location.replace("#vets");
      });
  }

  /* ---------- Resumo ---------- */
  function currentHero() {
    const cm = CONF.cur && CM_BY_ID.get(CONF.cur);
    if (!cm) return "";
    const d = DATA[cm.id];
    const passed = statsOpen();
    const days = L.daysToFinal({ date: FINAL_DAY });
    // dias de calendário até a data (no fuso de quem vê)
    const calDays = (dt) => {
      const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
      return Math.round((day(dt) - day(new Date())) / 864e5);
    };
    const left = (n) =>
      n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
    // CM: começa de verdade no Round 1 (a League Selection é só a escolha da liga); antes
    // dele, quando começa; durante, a fase aberta; LoH: a final, como antes
    const ph = !isLoh(cm.id) && !CONF.manual ? pvpPhases(cm.id) : null;
    const now = ph && L.phaseNow(ph.phases);
    const start = ph && L.phaseOpen(ph.phases[1].from);
    const est = ph && ph.est ? " (estimated)" : "";
    const when = passed
      ? `Final on ${finalLabel()} · done`
      : ph && new Date() < start
        ? `Round 1 starts ${phaseWhen(ph.phases[1].from)}${est} · ${left(calDays(start))}`
        : now && now.k !== "Final"
          ? `${now.k} now · final ${phaseWhen(ph.phases[4].from)}${est}`
          : days != null
            ? `Final on ${finalLabel()} · ${days <= 0 ? "today" : days === 1 ? "tomorrow" : `${days} days left`}`
            : "Final date not set";
    const team = d
      ? L.finalTeam(d)
          .map((k) => d.team[k])
          .filter((t) => t.n)
      : [];
    const teamHtml = team.length
      ? team
          .map(
            (t) =>
              `<a class="ct ${t.ro === "Debuffer" ? "debuff" : ""}" href="#cm-${esc(cm.id)}"><span class="av">${charImg(t.n, true)}</span><b>${esc(t.n)}</b><small>${esc(t.ro)}${t.st ? ` · <span class="${stClass(t.st)}">${esc(t.st)}</span>` : ""}</small></a>`,
          )
          .join("")
      : `<a class="btn primary" href="#cm-${esc(cm.id)}" style="align-self:center;justify-self:start">Build team</a>`;
    return `<section class="curhero">
    <a class="ch-main" href="#cm-${esc(cm.id)}">
      <div class="label" style="color:var(--accent)">Current PvP</div>
      <h1><span class="cmid ${isLoh(cm.id) ? "loh" : ""}">${esc(cm.id)}</span> <span class="sc">·&nbsp;${esc(cm.sc)}</span></h1>
      <div class="ln num">${courseLine(cm)}</div>
      ${cond(cm) ? `<div class="ln">${cond(cm)}</div>` : ""}
      <div class="when"><span class="chip cur">${when}</span>${d ? resultChip(cm.id, d, " ") : ""}</div>
    </a>
    <div class="ch-team">${teamHtml}</div>
  </section>`;
  }

  /** Chip do resultado: colocação da final (CM) ou rank da liga (LoH). */
  function resultChip(id, d, before = "") {
    if (isLoh(id)) {
      const r = L.lohRank(d.ls);
      return r
        ? `${before}<span class="chip lr ${tierClass(r)}">${esc(r)}</span>`
        : "";
    }
    return d.pl
      ? `${before}<span class="chip ${plClass(d.pl)}">${esc(d.pl)}</span>`
      : "";
  }
  const tierClass = (rank) => "t-" + rank.split(" ")[0].toLowerCase();

  /* ---------- rankings (top 5 no Resumo, lista completa em página própria) ---------- */
  const TOP = 5;
  const RANKINGS = {
    "rank-aces": { title: "Umas (Ace)", key: "aces" },
    "rank-cards": { title: "Most Used Cards", key: "cards" },
    "rank-borrowed": {
      title: "Most Borrowed Cards",
      key: "borrow",
      pink: true,
    },
    "rank-parents": { title: "Most Used Parents", key: "parents" },
    "rank-grandparents": {
      title: "Most Used Grandparents",
      key: "grandparents",
    },
    "rank-winners": { title: "Final Winners", key: "winners" },
    "rank-titles": { title: "Character Titles", key: "titles" },
  };
  /** Estatísticas de um tipo de PvP: "cm" ou "loh". */
  const statsFor = (mode) =>
    L.computeStats(
      CAT.cms,
      DATA,
      (id) => counted(id) && isLoh(id) === (mode === "loh"),
    );
  /** Aba aberta no Resumo: começa no tipo do Current PvP. */
  let sumTab = CONF.cur && isLoh(CONF.cur) ? "loh" : "cm";

  /** Vitórias (finais em 1st) por distância, com quantas finais foram registradas. */
  /** Barras de vitórias (finais em 1st): [[nome, { wins, finals }]], com quantas finais houve. */
  function winBars(rows) {
    if (!rows.some(([, b]) => b))
      return '<p class="empty">Nothing recorded yet.</p>';
    const max = Math.max(1, ...rows.map(([, b]) => (b ? b.wins : 0)));
    return `<div class="bars wrbars">${rows
      .map(
        ([k, b]) =>
          `<div class="bar"><span>${esc(k)}</span><span class="t"><i style="width:${b ? (b.wins / max) * 100 : 0}%"></i></span><b class="num">${b ? b.wins : "–"}</b><small>${b ? `of ${b.finals} final${b.finals > 1 ? "s" : ""}` : ""}</small></div>`,
      )
      .join("")}</div>`;
  }
  const DIST_KEYS = [
    "Turf Sprint",
    "Turf Mile",
    "Turf Medium",
    "Turf Long",
    "Dirt Mile",
    "Dirt Medium",
  ];

  function panelHead(id, total, mode = "cm") {
    const r = RANKINGS[id];
    const more =
      total > TOP
        ? `<a class="more" href="#${id}${mode === "loh" ? "~loh" : ""}">See all (${total}) →</a>`
        : "";
    return `<div class="phead"><div class="label"${r.pink ? ' style="color:var(--pink)"' : ""}>${r.title}</div>${more}</div>`;
  }

  function aceGrid(entries, start = 0) {
    return `<div class="aces">${entries
      .map(
        ([k, n], i) =>
          `<div class="ace"><span class="av">${charImg(k, true)}<b class="num">${n}</b>${start ? `<i class="rk">${start + i}</i>` : ""}</span><span>${esc(k)}</span></div>`,
      )
      .join("")}</div>`;
  }

  function viewRanking(id, mode = "cm") {
    setNav("resumo");
    sumTab = mode;
    const r = RANKINGS[id];
    const list = statsFor(mode)[r.key];
    const body = !list.length
      ? '<p class="empty">Nothing recorded yet.</p>'
      : ["aces", "parents", "grandparents", "winners", "titles"].includes(r.key)
        ? aceGrid(list, 1)
        : podium(list, r.key === "borrow", true);
    $("#app").innerHTML = `
  <section class="lhead"><h1${r.pink ? ' style="color:var(--pink)"' : ""}>${r.title}</h1><span class="chip">${list.length}</span><span class="chip ${mode === "loh" ? "lohk" : ""}">${mode === "loh" ? "LoH" : "CM"}</span></section>
  <section class="panel">${body}</section>`;
  }

  function podium(entries, borrowed, wrap = false) {
    if (!entries.length) return '<p class="empty">Nothing recorded yet.</p>';
    return `<div class="podium${wrap ? " wrap" : ""}">${entries
      .map(([k, n], i) => {
        const c = CARD.get(k);
        // posição só na lista completa (como as Umas); no Summary, sem número
        return `<div class="pc ${borrowed ? "borrow" : ""}"><div class="art">${cardImg(k)}${wrap ? `<span class="rk">${i + 1}</span>` : ""}<span class="ct num">${n}×</span></div><div class="nm">${esc(c ? c.n : k.split("\n")[0])}${c ? `<small>${esc(c.t)}</small>` : ""}</div></div>`;
      })
      .join("")}</div>`;
  }

  /** Painel do League of Heroes no Resumo (separado das finais dos CMs). */
  function lohSummaryHtml(s) {
    const L2 = s.loh;
    if (!L2.length) return "";
    const scored = L2.filter((x) => x.ls != null);
    const best = scored.reduce((a, x) => (!a || x.ls > a.ls ? x : a), null);
    const avg = scored.length
      ? Math.round(scored.reduce((a, x) => a + x.ls, 0) / scored.length)
      : null;
    const wrs = L2.filter((x) => x.wr != null);
    const avgWr = wrs.length
      ? wrs.reduce((a, x) => a + x.wr, 0) / wrs.length
      : null;
    const ex = L2.filter((x) => x.ex).length;
    const n = (v) => v.toLocaleString("en-US");
    return `<section class="panel lohsum">
    <div class="label" style="color:var(--loh)">League of Heroes</div>
    <div class="facts">
      <div><span class="label">Best rank</span><b class="num">${best ? `<span class="chip lr ${tierClass(best.rank)}">${esc(best.rank)}</span>` : "–"}</b>${best ? `<a href="#cm-${esc(best.id)}">${esc(best.id)} · ${n(best.ls)}</a>` : ""}</div>
      <div><span class="label">Average score</span><b class="num">${avg != null ? n(avg) : "–"}</b><small>${scored.length} LoH${scored.length === 1 ? "" : "s"}</small></div>
      <div><span class="label">Average WR</span><b class="num">${avgWr != null ? pct(avgWr) : "–"}</b></div>
      <div><span class="label">Extra Stage</span><b class="num">${ex}</b><small>of ${L2.length}</small></div>
    </div>
    <div class="lohlist">${L2.map(
      (x) =>
        `<a href="#cm-${esc(x.id)}"><b>${esc(x.id)}</b>${x.rank ? `<span class="chip lr ${tierClass(x.rank)}">${esc(x.rank)}</span>` : ""}${x.ls != null ? `<span class="num">${n(x.ls)}</span>` : ""}${x.ex ? '<span class="chip exs">Extra Stage</span>' : ""}</a>`,
    ).join("")}</div>
  </section>`;
  }

  /** Barras de estilo (Ace ou vencedoras). */
  function styleBars(map) {
    const max = Math.max(1, ...Object.values(map));
    return `<div class="bars">${STYLES.map((st) => {
      const n = map[st] || 0;
      return `<div class="bar ${stClass(st)}"><span>${st}</span><span class="t"><i style="width:${(n / max) * 100}%"></i></span><b class="num">${n}</b></div>`;
    }).join("")}</div>`;
  }

  /** Rankings comuns às duas abas: Umas, estilo, cartas, emprestadas, pais e avós. */
  function sharedRankings(s, mode) {
    const none = '<p class="empty">Nothing recorded yet.</p>';
    return `<section class="row2">
    <div class="panel">${panelHead("rank-aces", s.aces.length, mode)}
      ${s.aces.length ? aceGrid(s.aces.slice(0, TOP)) : none}
    </div>
    <div class="panel"><div class="label">Style (Ace)</div>${styleBars(s.styles)}</div>
  </section>
  ${compareStatsHtml(mode)}
  ${mode === "cm" ? cmWinnersHtml(s) : lohTitlesHtml(s)}
  ${mode === "cm" ? `<section class="panel"><div class="label">Wins by scenario</div>${winBars(s.byScenario.map((r) => [r.sc, r]))}</section>` : ""}
  <section class="panel">${panelHead("rank-cards", s.cards.length, mode)}${podium(s.cards.slice(0, TOP), false)}</section>
  <section class="panel">${panelHead("rank-borrowed", s.borrow.length, mode)}${podium(s.borrow.slice(0, TOP), true)}</section>
  <section class="row2 even">
    <div class="panel">${panelHead("rank-parents", s.parents.length, mode)}
      ${s.parents.length ? aceGrid(s.parents.slice(0, TOP)) : none}
    </div>
    <div class="panel">${panelHead("rank-grandparents", s.grandparents.length, mode)}
      ${s.grandparents.length ? aceGrid(s.grandparents.slice(0, TOP)) : none}
    </div>
  </section>`;
  }

  function cmWinnersHtml(s) {
    return `<section class="row2">
    <div class="panel">${panelHead("rank-winners", s.winners.length)}
      ${s.winners.length ? aceGrid(s.winners.slice(0, TOP)) : `<p class="empty">${s.pl["1st"] ? "Mark which Uma won the final on your 1st place PvPs." : "Nothing recorded yet."}</p>`}
      ${s.winners.length && s.winsTagged < s.pl["1st"] ? `<p class="note">${s.winsTagged} of ${s.pl["1st"]} wins with the winning Uma marked.</p>` : ""}
    </div>
    <div class="panel"><div class="label">Winning style</div>${styleBars(s.winStyles)}</div>
  </section>`;
  }

  function lohTitlesHtml(s) {
    return `<section class="panel">${panelHead("rank-titles", s.titles.length, "loh")}
      ${s.titles.length ? aceGrid(s.titles.slice(0, TOP)) : '<p class="empty">Pick the Uma that got the character title on each LoH.</p>'}
    </section>`;
  }

  function cmTabHtml(s) {
    const empty = s.tot === 0 && !s.aces.length && !s.scores.length;
    // sem nada registrado: só o aviso, sem os painéis vazios
    if (empty)
      return `<div class="banner"><p>No CM results recorded yet. Open a CM, build your team and set your placement to see stats here.</p><a class="btn primary" href="#cms">See PvPs</a></div>`;
    return `<section class="hero">
    <div class="panel perf">
      <div class="label">Placed · Win rate</div>
      <div class="wr"><b class="num">${pct(s.wr)}</b><span>${s.pl["1st"]} 1st / ${s.tot} finals</span></div>
      <div class="medals">${PLACES.map((p) => `<div class="medal"><b class="num">${s.pl[p]}</b><span class="chip ${plClass(p)}">${p}</span></div>`).join("")}</div>
      <div class="facts">
        <div><span class="label">Average WR</span><b class="num">${s.scores.length ? pct(s.avg) : "–"}</b></div>
        <div><span class="label">Best WR</span><b class="num">${s.best ? pct(s.best.sc) : "–"}</b>${s.best ? `<a href="#cm-${esc(s.best.id)}">${esc(s.best.id)}</a>` : ""}</div>
        <div><span class="label">Worst WR</span><b class="num">${s.worst ? pct(s.worst.sc) : "–"}</b>${s.worst ? `<a href="#cm-${esc(s.worst.id)}">${esc(s.worst.id)}</a>` : ""}</div>
      </div>
    </div>
    <div class="panel"><div class="label">Wins by distance</div>
      ${winBars(DIST_KEYS.map((k) => [k, s.byDist[k]]))}
    </div>
  </section>
  ${sharedRankings(s, "cm")}`;
  }

  /**
   * Comparações do histórico, no meio dos rankings: com e sem debuffer e a combinação de
   * estilos das Aces. Linhas com menos de 3 PvPs ficam apagadas (pouco dado para comparar).
   */
  function compareStatsHtml(mode) {
    const ins = L.insights(
      CAT.cms,
      DATA,
      (id) => counted(id) && isLoh(id) === (mode === "loh"),
    );
    if (ins.n < 2) return "";
    const loh = mode === "loh";
    const table = (title, rows) =>
      `<div class="panel mstat"><div class="label">${title}</div><table><thead><tr><th></th><th>PvPs</th><th>WR</th><th>${loh ? "Score" : "Won"}</th></tr></thead><tbody>${rows
        .map(
          (r) =>
            `<tr class="${r.n < 3 ? "few" : ""}" ${r.n < 3 ? 'title="Few PvPs: not enough to compare"' : ""}><th>${esc(r.k)}</th><td class="num">${r.n}</td><td class="num">${pct(r.wr)}</td><td class="num">${loh ? (r.ls != null ? Math.round(r.ls).toLocaleString("en") : "–") : r.won != null ? pct(r.won) : "–"}</td></tr>`,
        )
        .join("")}</tbody></table></div>`;
    return `<section class="row2 even">
    ${table("Debuffer", ins.debuffer)}
    ${table("Ace styles", ins.mix)}
  </section>`;
  }

  function lohTabHtml(s) {
    const empty = !s.loh.length && !s.aces.length;
    if (empty)
      return `<div class="banner"><p>No LoH recorded yet. Open a League of Heroes, build your team and enter your League Score to see stats here.</p><a class="btn primary" href="#cms">See PvPs</a></div>`;
    return `${lohSummaryHtml(s)}
  ${sharedRankings(s, "loh")}`;
  }

  function viewResumo() {
    setNav("resumo");
    const s = statsFor(sumTab);
    const tabs = `<nav class="seg sumtabs" aria-label="Summary sections"><button type="button" class="tog" data-sum="cm" aria-pressed="${sumTab === "cm"}">Champions Meeting</button><button type="button" class="tog" data-sum="loh" aria-pressed="${sumTab === "loh"}">League of Heroes</button></nav>`;
    $("#app").innerHTML = `
  ${currentHero()}
  ${tabs}
  ${sumTab === "loh" ? lohTabHtml(s) : cmTabHtml(s)}`;
    document.querySelectorAll("[data-sum]").forEach((b) =>
      b.addEventListener("click", () => {
        sumTab = b.dataset.sum;
        viewResumo();
      }),
    );
  }

  /* ---------- lista de PvPs ---------- */
  let listQuery = "";
  let listFilter = "all";

  function tileHtml(c) {
    const d = DATA[c.id];
    const team = d
      ? L.finalTeam(d)
          .map((k) => d.team[k])
          .filter((t) => t.n)
      : [];
    const nExtra = d ? L.otherUmas(d).filter((k) => d.team[k].n).length : 0;
    const ph = phase(c.id);
    // LoH não tem nome próprio: o bloco mostra só o número (ex.: LOH3)
    const title = isLoh(c.id) ? "" : c.nm || c.sc;
    let chips = "";
    if (ph === "current")
      chips += `<span class="chip cur">Current PvP${CONF.date ? " · final " + fmtShort(FINAL_DAY) + (CONF.est ? " (est.)" : "") : ""}</span>`;
    if (ph === "future") chips += '<span class="chip none">Not counted</span>';
    if (d) chips += resultChip(c.id, d);
    else if (ph !== "future")
      chips += `<span class="chip none">${team.length ? "No result" : "Empty"}</span>`;
    return `<a class="tile ${ph === "future" ? "future" : ""} ${ph === "current" ? "current" : ""}" href="#cm-${esc(c.id)}">
      <div class="top"><h2><span class="cmid ${isLoh(c.id) ? "loh" : ""}">${esc(c.id)}</span>${title ? ` <span class="sc">· ${esc(title)}</span>` : ""}</h2>${chips}</div>
      <div class="ln num">${courseLine(c)}</div>
      <div class="cond"><b>${esc(c.sc)}</b>${cond(c) ? " · " + cond(c) : ""}</div>
      <div class="faces">${team.map((t) => `<span class="face ${t.ro === "Debuffer" ? "debuff" : ""}" title="${esc(t.n)} · ${esc(t.ro)}">${charImg(t.n, true)}</span>`).join("")}${nExtra ? `<span class="more" title="${nExtra} extra Uma${nExtra > 1 ? "s" : ""}">+${nExtra}</span>` : ""}</div>
    </a>`;
  }

  function viewList() {
    setNav("cms");
    const q = listQuery.toLowerCase();
    // o PvP atual primeiro, depois do mais novo para o mais antigo; os que ainda não valem por último, do mais próximo ao mais distante
    const rank = { current: 0, past: 1, future: 2 };
    const rows = CAT.cms
      .map((c, i) => [c, i])
      .sort(
        ([a, i], [z, j]) =>
          (rank[phase(a.id)] ?? 1) - (rank[phase(z.id)] ?? 1) ||
          // passados: do mais novo ao mais antigo; futuros: do mais próximo ao mais distante
          (phase(a.id) === "future" ? i - j : j - i),
      )
      .map(([c]) => c)
      .filter(
        (c) =>
          (listFilter === "all" || (listFilter === "loh") === isLoh(c.id)) &&
          (!q ||
            [c.id, c.nm, c.sc, c.ab, c.tr, c.su, distOf(c), c.m]
              .join(" ")
              .toLowerCase()
              .includes(q)),
      );
    const filters = [
      ["all", "All"],
      ["cm", "CM"],
      ["loh", "LOH"],
    ]
      .map(
        ([k, t]) =>
          `<button type="button" class="tog" data-f="${k}" aria-pressed="${listFilter === k}">${t}</button>`,
      )
      .join("");
    $("#app").innerHTML = `
  <section class="lhead"><h1>PvP</h1>
    <div class="seg" role="group" aria-label="Type">${filters}</div>
    <input class="search" id="lq" type="search" placeholder="Search PvPs" aria-label="Search by CM, scenario, track or distance" value="${esc(listQuery)}"></section>
  <section class="tiles">${rows.length ? rows.map(tileHtml).join("") : '<p class="empty">No PvP found.</p>'}</section>`;

    const input = $("#lq");
    input.addEventListener("input", () => {
      listQuery = input.value;
      const pos = input.selectionStart;
      viewList();
      const again = $("#lq");
      again.focus();
      again.setSelectionRange(pos, pos);
    });
    document.querySelectorAll("[data-f]").forEach((b) =>
      b.addEventListener("click", () => {
        listFilter = b.dataset.f;
        viewList();
      }),
    );
  }

  /* ---------- página de um PvP ---------- */
  const ROUND_LABELS = [
    "Round 1 · Day 1",
    "Round 1 · Day 2",
    "Round 2 · Day 1",
    "Round 2 · Day 2",
  ];
  /** " · 52 / 65 wins" com o que já foi preenchido nos rounds. */
  const raceCount = (rat) => {
    const { wins, races } = L.roundTotals(rat);
    return races ? ` · ${wins} / ${races} wins` : "";
  };
  const umaWr = (t, total) =>
    t.w != null && (t.r || total) ? pct(t.w / (t.r || total)) : "–";
  /** Rótulo da Uma k: 1–3 principais, depois "Extra 1", "Extra 2"… */
  const umaLabel = (k) =>
    pickerPvp && pickerPvp.tour
      ? k
        ? "Option"
        : "Uma"
      : k < L.TEAM_SIZE
        ? `Uma ${k + 1}`
        : `Extra ${k - L.TEAM_SIZE + 1}`;

  function currentNote(id) {
    if (phase(id) !== "current") return "";
    return `<div class="banner sched"><p><b>Current PvP.</b> ${statsOpen() ? "The final is over and this PvP now counts in the stats." : `It counts in the stats from the day after the final${FINAL_DAY ? ` (${fmtDate(FINAL_DAY)})` : ""}${CONF.est ? ` (estimated date, plus ${L.MARGIN_DAYS} days of margin)` : ""}.`}</p></div>`;
  }

  function pvpHead(cm, sub = "") {
    const prev = CAT.cms[cm.i - 1];
    const next = CAT.cms[cm.i + 1];
    const meta = [
      cm.tr,
      cm.m ? `${cm.m}m` : "",
      cm.su,
      distOf(cm),
      cm.dir,
      cm.se,
      cm.we,
      cm.gr,
    ]
      .filter(Boolean)
      .map(condChip)
      .join("");
    const nav = sub
      ? ""
      : `<div class="nav2 arrs">${prev ? `<a class="back arr" href="#cm-${esc(prev.id)}" title="${esc(prev.id)}" aria-label="Previous: ${esc(prev.id)}">←</a>` : ""}${next ? `<a class="back arr" href="#cm-${esc(next.id)}" title="${esc(next.id)}" aria-label="Next: ${esc(next.id)}">→</a>` : ""}</div>`;
    const share = sub
      ? ""
      : `<button class="btn primary sharebtn" id="share" type="button" title="Make an image of this team to share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg><span>Share image</span></button>`;
    return `<section class="cmhead">
    <div class="ttl"><div class="label">${esc(cm.sc)}${cm.nm ? " · " + esc(cm.nm) : ""}</div><h1><a class="cmid ${isLoh(cm.id) ? "loh" : ""}" href="#cm-${esc(cm.id)}">${esc(cm.id)}</a>${sub}</h1></div>
    ${share}
    <div class="meta">${meta}</div>
    ${nav}
  </section>`;
  }

  /**
   * Resumo dos parents como no jogo: cada parent maior, com os dois avós
   * menores ao lado, ligados a ele por uma linha.
   * Ordem em `p`: P1, GP1.1, GP1.2, P2, GP2.1, GP2.2.
   */
  function parentsSummary(p) {
    const face = (name, cls, label) =>
      `<span class="${cls} ${name ? "" : "off"}" title="${esc(label + (name ? ": " + name : ""))}">${name ? charImg(name) : ""}</span>`;
    const group = (i, n) =>
      `<span class="pg pg${n}">${face(p[i], "p", "P" + n)}<span class="gps">${face(p[i + 1], "g", `GP${n}.1`)}${face(p[i + 2], "g", `GP${n}.2`)}</span></span>`;
    return `<span class="pgroups">${group(0, 1)}${group(3, 2)}</span>`;
  }

  /** Card resumido de uma Uma na página do PvP; clicar abre a página dela. */
  function umaCardHtml(cmId, t, k) {
    const total = L.pvpRaces(DATA[cmId], cmId);
    const href = `#uma-${esc(cmId)}-${k + 1}`;
    if (!t.n)
      return `<a class="panel umacard empty" href="${href}"><span class="plus">+</span><span>Choose ${umaLabel(k)}</span></a>`;
    const mini = (items, img, borrowedAt = -1) =>
      items
        .map(
          (x, j) =>
            `<span class="m ${j === borrowedAt ? "borrow" : ""} ${x ? "" : "off"}">${x ? img(x) : ""}</span>`,
        )
        .join("");
    const won = L.finalWinner(DATA[cmId], cmId) === t;
    return `<a class="panel umacard ${t.ro === "Debuffer" ? "debuff" : ""} ${won ? "won" : ""}" href="${href}" title="Open ${esc(t.n)}">
    <span class="art">${charImg(t.n, true)}${won ? '<span class="crown" title="Won the final">🏆</span>' : ""}</span>
    <span class="info">
      <b class="nm">${esc(t.n)}</b>
      <span class="tags"><span class="chip ${t.ro === "Debuffer" ? "deb" : "ace"}">${esc(t.ro)}</span>${t.st ? `<span class="chip ${stClass(t.st)}">${esc(t.st)}</span>` : ""}</span>
      <span class="wrbox"><span class="label">WR</span><b class="num">${umaWr(t, total)}</b><small>${t.w != null ? `${t.w} / ${t.r || total || "?"} wins` : t.r ? `${t.r} races` : "no wins"}</small></span>
      ${cardRatingHtml(t)}
    </span>
    <span class="minis">
      ${miniBuildHtml(t, CM_BY_ID.get(cmId))}<span class="label">Parents</span>${parentsSummary(t.p)}
      <span class="label">Deck</span><span class="mrow deckrow">${mini(t.d, cardImg, L.BORROWED_SLOT)}</span>
    </span>
  </a>`;
  }

  /** Resultado do LoH: League Score (dá o rank), corridas, Extra Stage e título. */
  function lohResultHtml(d) {
    const rank = L.lohRank(d.ls);
    const next = L.LOH_RANKS.find(([, min]) => d.ls != null && min > d.ls);
    const team = d.team.filter((t) => t.n);
    const wins = L.teamWins(d);
    return `<section class="result loh">
    <div class="panel"><div class="label">League</div>
      <div class="lohrow">
        <label class="lsbox">League Score<input id="ls" type="number" min="0" step="10" inputmode="numeric" value="${d.ls ?? ""}" placeholder="e.g. 31240"></label>
        <div class="rankbox"><span class="label">Rank</span><b id="lrank" class="chip lr ${rank ? tierClass(rank) : "none"}">${rank ? esc(rank) : "–"}</b><small id="lnext">${next ? `${(next[1] - d.ls).toLocaleString("en-US")} to ${next[0]}` : rank ? "Top rank" : "Rank comes from the score"}</small></div>
      </div>
      <button type="button" class="extog" id="ex" aria-pressed="${d.ex}"><span class="dot"></span>Reached the Extra Stage <small>(top 96)</small></button>
      ${
        team.length
          ? `<div class="wonby"><div class="label">Character title</div>
      <div class="wonpick" role="group" aria-label="Uma that got the character title">${team
        .map(
          (t) =>
            `<button type="button" data-ti="${esc(t.n)}" aria-pressed="${d.ti === t.n}" title="${esc(t.n)}"><span class="av">${charImg(t.n, true)}</span><span class="nm">${esc(t.n)}</span></button>`,
        )
        .join("")}</div></div>`
          : ""
      }
    </div>
    <div class="panel"><div class="label">Races</div>
      <label class="rcbox">Races in the Main Stage<input id="rc" type="number" min="1" max="${L.LOH_MAX_RACES}" inputmode="numeric" value="${d.rc ?? ""}" placeholder="up to ${L.LOH_MAX_RACES}"></label>
      <div class="score"><b class="num" id="lwr">${d.rc ? pct(L.lohWr(d)) : "–"}</b><span style="color:var(--muted)">WR total<span id="lwr-n">${d.rc ? ` · ${wins} / ${d.rc} wins` : wins ? ` · ${wins} wins` : ""}</span></span></div>
    </div>
  </section>`;
  }

  function bindLohResult(id, d) {
    const ls = $("#ls");
    ls.addEventListener("input", () => {
      const v = parseInt(ls.value, 10);
      d.ls = v >= 0 ? v : null;
      save();
      const r = L.lohRank(d.ls);
      const next = L.LOH_RANKS.find(([, min]) => d.ls != null && min > d.ls);
      const b = $("#lrank");
      b.className = `chip lr ${r ? tierClass(r) : "none"}`;
      b.textContent = r || "–";
      $("#lnext").textContent = next
        ? `${(next[1] - d.ls).toLocaleString("en-US")} to ${next[0]}`
        : r
          ? "Top rank"
          : "Rank comes from the score";
    });
    const rc = $("#rc");
    rc.addEventListener("input", () => {
      const v = parseInt(rc.value, 10);
      d.rc = v > 0 ? v : null;
      save();
      const wins = L.teamWins(d);
      $("#lwr").textContent = d.rc ? pct(L.lohWr(d)) : "–";
      $("#lwr-n").textContent = d.rc
        ? ` · ${wins} / ${d.rc} wins`
        : wins
          ? ` · ${wins} wins`
          : "";
    });
    $("#ex").addEventListener("click", () => {
      d.ex = !d.ex;
      save();
      $("#ex").setAttribute("aria-pressed", d.ex);
      // o título do time em destaque muda com a Extra Stage
      const fl = document.querySelector(".fthead .label");
      if (fl) fl.textContent = d.ex ? "Extra Stage team" : "Main team";
    });
    document.querySelectorAll("[data-ti]").forEach((b) =>
      b.addEventListener("click", () => {
        d.ti = d.ti === b.dataset.ti ? null : b.dataset.ti;
        save();
        viewCM(id);
      }),
    );
  }

  /** Com 1st marcado: escolher qual Uma do time venceu a final. */
  function winnerPicker(d, id) {
    if (d.pl !== "1st" || isLoh(id)) return "";
    // com o time da final escolhido, só ele; senão, todas as Umas do PvP
    const team = (d.ft ? L.finalTeam(d).map((k) => d.team[k]) : d.team).filter(
      (t) => t.n,
    );
    if (!team.length)
      return '<p class="wonby-hint">Build your team to pick the Uma that won the final.</p>';
    const cur = L.finalWinner(d, id);
    return `<div class="wonby"><div class="label">Won by</div>
      <div class="wonpick" role="group" aria-label="Uma that won the final">${team
        .map(
          (t) =>
            `<button type="button" data-fw="${esc(t.n)}" aria-pressed="${cur === t}" title="${esc(t.n)}"><span class="av">${charImg(t.n, true)}</span><span class="nm">${esc(t.n)}</span></button>`,
        )
        .join("")}</div></div>`;
  }

  /** Umas trocadas durante o PvP: cards menores, abaixo das 3 principais. */
  /** Nome do time em destaque: a final no CM; no LoH, o da Extra Stage ou o principal. */
  const finalTitle = (id, d) =>
    !isLoh(id) ? "Final team" : d.ex ? "Extra Stage team" : "Main team";
  /** Time em destaque: as 3 Umas dos cards principais e da imagem (só com mais de 3 Umas). */
  function finalHeadHtml(id, d) {
    if (d.team.filter((t) => t.n).length <= L.TEAM_SIZE) return "";
    return `<div class="fthead"><div class="label">${finalTitle(id, d)}</div><button type="button" class="btn" id="ft-edit">Choose</button></div>`;
  }
  function finalTeamPicker(id, d) {
    let dlg = $("#ftpick");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "ftpick";
      dlg.setAttribute("aria-labelledby", "ftpick-title");
      document.body.append(dlg);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    }
    let sel = L.finalTeam(d).slice();
    const draw = () => {
      dlg.innerHTML = `<div class="vpvhead"><div><h2 id="ftpick-title">${finalTitle(id, d)}</h2><small class="muted">${!isLoh(id) ? "Pick the 3 Umas that ran the final." : d.ex ? "Pick the 3 Umas that ran the Extra Stage." : "Pick the 3 Umas to show first."}</small></div><button type="button" class="btn" data-ft="close" aria-label="Close">×</button></div>
      <div class="ftlist">${d.team
        .map((t, k) =>
          t.n
            ? `<button type="button" class="ftuma" data-k="${k}" aria-pressed="${sel.includes(k)}"><span class="av">${charImg(t.n, true)}</span><b>${esc(t.n)}</b><small>${esc(t.ro)}${t.st ? ` · <span class="${stClass(t.st)}">${esc(t.st)}</span>` : ""}</small>${sel.includes(k) ? `<span class="ftn">${sel.indexOf(k) + 1}</span>` : ""}</button>`
            : "",
        )
        .join("")}</div>
      <div class="vpvact"><button type="button" class="btn" data-ft="reset">Main 3</button><button type="button" class="btn primary" data-ft="save" ${sel.length === L.TEAM_SIZE ? "" : "disabled"}>Save</button></div>`;
      dlg.querySelectorAll("[data-k]").forEach((b) =>
        b.addEventListener("click", () => {
          const k = +b.dataset.k;
          if (sel.includes(k)) sel = sel.filter((x) => x !== k);
          else if (sel.length < L.TEAM_SIZE) sel.push(k);
          draw();
        }),
      );
      dlg.querySelectorAll("[data-ft]").forEach((b) =>
        b.addEventListener("click", () => {
          const a = b.dataset.ft;
          if (a === "close") return dlg.close();
          d.ft = a === "reset" ? null : sel.slice();
          dlg.close();
          save();
          viewCM(id);
        }),
      );
    };
    draw();
    dlg.showModal();
  }
  function extrasHtml(id, d) {
    const others = L.otherUmas(d);
    const room = d.team.length < L.MAX_TEAM;
    return `<section class="extras">
    <div class="exhead">${d.ft ? `<div class="label">Other Umas</div><small>Not in the ${isLoh(id) && d.ex ? "Extra Stage team" : finalTitle(id, d).toLowerCase()}.</small>` : `<div class="label">Extra Umas</div><small>Umas you swapped in during this PvP. They count in the rankings with ${L.EXTRA_MIN_RACES}+ races.</small>`}</div>
    ${others.length ? `<div class="umacards">${others.map((k) => umaCardHtml(id, d.team[k], k)).join("")}</div>` : ""}
    ${room ? `<button type="button" class="btn" id="add-uma">+ Add Uma</button>` : ""}
  </section>`;
  }

  /**
   * Cartas mais usadas no top do JP (meta.js) para o estilo da Uma, para
   * aparecerem primeiro no seletor como "Rec". Uma sem estilo vê as de todos.
   */
  const recCardIds = (id, style) => {
    const ids = [];
    const decks = (META[id] && META[id].decks) || {};
    for (const [st, d] of Object.entries(decks))
      if (!style || st === style)
        ids.push(
          ...d.cards.filter((c) => c.use >= META_CARD_MIN).map((c) => c.id),
        );
    return new Set(ids);
  };

  /** Painel "JP meta": o que o top do ranking do JP usou neste LoH (meta.js). */
  function metaHtml(id) {
    const m = META[id];
    if (!m) return "";
    const p = (x) => `${Math.round(x)}%`;
    const stName = (st) => `<span class="${stClass(st)}">${esc(st)}</span>`;
    const base = (n) => n.replace(/\s*\(.*\)$/, "");
    const umaArt = (u) =>
      charImg(u.site ? u.n : CHAR.has(base(u.n)) ? base(u.n) : u.n, true);
    const date = m.date.split("-").reverse().join("/");
    // fonte: BWIKI (top 300 completo) ou nota de 集計 do note.com (só as Umas mais usadas
    // têm cartas e skills, então decks e skills são das Umas mais usadas)
    const src =
      m.src === "note"
        ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">note.com (shiny_broom942)</a>`
        : `<a href="https://wiki.biligame.com/umamusume/LOH-${esc(m.date.replace(/-/g, "."))}" target="_blank" rel="noopener">BWIKI</a>`;
    const styles = m.styles
      .map(
        (s) =>
          `<div class="bar ${stClass(s.st)}"><span>${esc(s.st)}</span><span class="t"><i style="width:${s.use}%"></i></span><b class="num">${p(s.use)}</b><small>1st ${p(s.win)}</small></div>`,
      )
      .join("");
    const combos = m.combos
      .map(
        (c) =>
          `<li><span>${c.st.map(stName).join(" · ")}</span><b class="num">${p(c.use)}</b></li>`,
      )
      .join("");
    const umas = m.umas
      .map(
        (u) =>
          `<div class="mu ${u.site ? "" : "jp"}" title="${esc(u.n)}${u.site ? "" : " — not on the site yet (JP only)"}"><span class="av">${umaArt(u)}${u.site ? "" : '<i class="jpb">JP</i>'}</span><b>${esc(u.n)}</b><small>${stName(u.st)}</small><small class="num">${p(u.use)} · 1st ${p(u.win)}</small></div>`,
      )
      .join("");
    const typeIcon = (t) =>
      `<img src="icons/ui/${esc(t.toLowerCase())}.webp" alt="${esc(t)}" title="${esc(t)}">`;
    const decks = Object.entries(m.decks)
      .map(([st, d]) => {
        const icons = (t) =>
          t.map(([ty, k]) => Array(k).fill(typeIcon(ty)).join("")).join("");
        // fonte sem o deck de cada time (note.com): estrutura estimada pelo uso das cartas
        const est = d.structs.length
          ? []
          : L.estimateStruct(d.cards, (cid) => {
              const c = CARD_BY_ID.get(String(cid));
              return c && c.ty;
            });
        const structs = est.length
          ? `<li class="estli" title="Estimated from card usage: this source has the % of each card, not each team's deck"><span class="ico">${icons(est)}</span><small class="est">typical deck (est.) · avg per deck: ${est.map(([ty, , a]) => `${esc(ty)} ${a}`).join(" · ")}</small></li>`
          : d.structs
              .map(
                (x) =>
                  `<li><span class="ico">${icons(x.t)}</span><b class="num">${p(x.use)}</b></li>`,
              )
              .join("");
        const cards = d.cards
          .map((c) => {
            const card = CARD_BY_ID.get(String(c.id));
            return card
              ? `<span class="rcard" title="${esc(card.n + " – " + card.t)}">${cardImg(card.k)}<small class="num">${p(c.use)}</small></span>`
              : "";
          })
          .join("");
        const s = d.stats;
        const avg = s
          ? ` · avg ${s.spd} / ${s.sta} / ${s.pow} / ${s.gut} / ${s.wiz}`
          : "";
        return `<div class="md"><div class="rhead"><b class="${stClass(st)}">${esc(st)}</b><span>${d.n} Umas${avg}</span></div>
        <ul class="mstructs">${structs}</ul>
        <div class="mcards">${cards}</div></div>`;
      })
      .join("");
    const skills = m.skills
      .map(
        (k) =>
          `<li><span>${esc(k.n)}</span><b class="num">${p(k.use)}</b></li>`,
      )
      .join("");
    return `<section class="panel jpmeta">
    <div class="phead"><div class="label">JP meta · top ${m.teams} teams</div><small class="msrc">LoH JP ${esc(date)} · data: ${src}</small></div>
    <div class="mgrid">
      <div><div class="sublabel">Styles · 1st rate</div><div class="bars wrbars">${styles}</div></div>
      <div><div class="sublabel">Team comps</div><ul class="mlist">${combos}</ul></div>
    </div>
    <div class="sublabel">Most used Umas</div>
    <div class="mumas">${umas}</div>
    <div class="sublabel">Decks by style · stats avg Spd / Sta / Pow / Guts / Wit</div>
    <div class="mdecks">${decks}</div>
    <div class="sublabel">Most common skills</div>
    <ul class="mlist mskills">${skills}</ul>
    <p class="mnote">${m.partial ? "Decks and skills come from the most used Umas only. " : ""}Data from the JP server, years before the global. Some Umas and cards may not be out on global yet (marked JP).</p>
  </section>`;
  }

  let pvpTab = { id: null, tab: "course" }; // aba aberta na página do PvP
  // última aba aberta em cada PvP (fica no navegador)
  const pvpTabOf = new Map(
    (() => {
      try {
        return Object.entries(
          JSON.parse(localStorage.getItem("cmcomps:pvptab") || "{}"),
        );
      } catch {
        return [];
      }
    })(),
  );
  function viewCM(id) {
    setNav("cms");
    const cm = CM_BY_ID.get(id);
    const d = record(id);
    const total = L.ratingScore(d.rat);
    // abas: "Course" (página inicial) | "My team" | "JP meta" (quando houver)
    const extra = metaHtml(id);
    // abre no Overview; volta em outra aba só se ela foi a última aberta neste PvP
    if (pvpTab.id !== id) pvpTab = { id, tab: pvpTabOf.get(id) || "course" };
    // replays: só nos CMs (LoH tem outro formato de sala)
    const rp = !isLoh(id);
    const tab =
      (pvpTab.tab === "meta" && !extra) || (pvpTab.tab === "replays" && !rp)
        ? "team"
        : pvpTab.tab;
    const resOpen = foldOpen("pvp-result");
    const tabs = `<nav class="seg pvptabs" aria-label="PvP sections"><button type="button" class="tog" data-tab="course" aria-pressed="${tab === "course"}">Overview</button><button type="button" class="tog" data-tab="team" aria-pressed="${tab === "team"}">My team</button>${extra ? `<button type="button" class="tog" data-tab="meta" aria-pressed="${tab === "meta"}">JP meta</button>` : ""}${rp ? `<button type="button" class="tog" data-tab="replays" aria-pressed="${tab === "replays"}">Replays</button>` : ""}</nav>`;
    $("#app").innerHTML = `
  ${pvpHead(cm)}
  ${currentNote(id)}
  ${tabs}
  <div data-pane="course" ${tab === "course" ? "" : "hidden"}>${courseOverviewHtml(cm)}</div>
  <div data-pane="team" ${tab === "team" ? "" : "hidden"}>
  ${finalHeadHtml(id, d)}
  <section class="umacards">${L.finalTeam(d)
    .map((k) => umaCardHtml(id, d.team[k], k))
    .join("")}</section>
  ${extrasHtml(id, d)}
  ${
    isLoh(id)
      ? lohResultHtml(d)
      : `<section class="${foldCls(resOpen)} resfold">${foldHead(
          "pvp-result",
          "Result",
          [d.pl, total ? `${pct(total)} WR` : ""].filter(Boolean).join(" · ") ||
            "Not set",
          resOpen,
        )}<div class="foldb result">
    <div class="panel"><div class="label">Final</div>
      <div class="places" role="group" aria-label="Final">${[...PLACES, ""].map((p) => `<button type="button" class="p-${p ? p.replace(" ", "") : "none"}" data-pl="${p}" aria-pressed="${d.pl === p}">${p || "No result"}</button>`).join("")}</div>
      ${winnerPicker(d, id)}
    </div>
    <div class="panel"><div class="label">Rounds</div>
      <div class="rounds">${d.rat
        .map(
          (
            r,
            k,
          ) => `<label class="day"><span class="label">${ROUND_LABELS[k]}</span>
          <input id="rat-${k}" autocomplete="off" value="${esc(r)}" class="${L.isValidRound(r) ? "" : "bad"}">
          <span class="num dwr" id="dwr-${k}">${r && L.isValidRound(r) ? pct(L.ratingScore([r])) : ""}</span></label>`,
        )
        .join("")}</div>
      <div class="score"><b class="num" id="score">${total ? pct(total) : "–"}</b><span style="color:var(--muted)">WR total<span id="score-n">${raceCount(d.rat)}</span></span></div>
    </div>
  </div></section>`
  }
  </div>
  ${extra ? `<div data-pane="meta" ${tab === "meta" ? "" : "hidden"}>${extra}</div>` : ""}
  ${rp ? `<div data-pane="replays" ${tab === "replays" ? "" : "hidden"}>${replaysHtml(id)}</div>` : ""}`;
    document.querySelectorAll(".pvptabs [data-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        const v = b.dataset.tab;
        pvpTab.tab = v;
        pvpTabOf.set(id, v);
        try {
          localStorage.setItem(
            "cmcomps:pvptab",
            JSON.stringify(Object.fromEntries(pvpTabOf)),
          );
        } catch {
          /* sem armazenamento: vale só nesta sessão */
        }
        document
          .querySelectorAll(".pvptabs [data-tab]")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        document
          .querySelectorAll("[data-pane]")
          .forEach((x) => (x.hidden = x.dataset.pane !== v));
      }),
    );

    if (rp) bindReplays(id);
    $("#share").addEventListener("click", () => openShare(id));
    const fte = $("#ft-edit");
    if (fte) fte.addEventListener("click", () => finalTeamPicker(id, d));
    const add = $("#add-uma");
    if (add)
      add.addEventListener("click", () => {
        d.team.push(L.blankUma());
        location.hash = `uma-${id}-${d.team.length}`;
      });
    document.querySelectorAll("[data-pl]").forEach((b) =>
      b.addEventListener("click", () => {
        d.pl = b.dataset.pl;
        save();
        viewCM(id);
      }),
    );
    document.querySelectorAll("[data-fw]").forEach((b) =>
      b.addEventListener("click", () => {
        // clicar de novo na mesma Uma desmarca
        d.fw = d.fw === b.dataset.fw ? null : b.dataset.fw;
        save();
        viewCM(id);
      }),
    );
    if (isLoh(id)) bindLohResult(id, d);
    else
      d.rat.forEach((_, k) => {
        const input = $("#rat-" + k);
        input.addEventListener("input", () => {
          const v = input.value.trim();
          const ok = L.isValidRound(v);
          input.classList.toggle("bad", !ok);
          d.rat[k] = v;
          save();
          $("#dwr-" + k).textContent = v && ok ? pct(L.ratingScore([v])) : "";
          const s = L.ratingScore(d.rat);
          $("#score").textContent = s ? pct(s) : "–";
          $("#score-n").textContent = raceCount(d.rat);
        });
      });
  }

  /* ---------- replays das corridas do CM (JSON exportado do jogo) ---------- */
  const REPLAYS_KEY = "cmcomps:replays";
  /** { idDoCM: [corridas resumidas (L.replaySummary)] } — fica no navegador e entra no backup. */
  let replayStore = {};
  try {
    replayStore = JSON.parse(localStorage.getItem(REPLAYS_KEY) || "{}") || {};
  } catch {
    replayStore = {};
  }
  function saveReplays() {
    try {
      localStorage.setItem(REPLAYS_KEY, JSON.stringify(replayStore));
    } catch {
      status(
        "This browser ran out of space for the replays. Clear the replays of an old PvP.",
        true,
      );
    }
  }
  const replaysOf = (id) => replayStore[id] || [];
  /** Personagem (4 dígitos) de cada Uma do site. */
  const CHAR_ID = new Map(
    CAT.chars
      .map((c) => {
        const m = /_(\d{4})_\d{6}/.exec(c.s || c.i || "");
        return m ? [c.n, +m[1]] : null;
      })
      .filter(Boolean),
  );
  /** Carta que o site ainda não tem: o nome da Uma (versão original). */
  const BASE_BY_CHAR = new Map();
  for (const [n, ch] of CHAR_ID)
    if (!BASE_BY_CHAR.has(ch) || n.length < BASE_BY_CHAR.get(ch).length)
      BASE_BY_CHAR.set(ch, n);
  const cardName = (c) =>
    CARD_NAME[c] || BASE_BY_CHAR.get(Math.floor(c / 100)) || `Card ${c}`;

  async function gunzip(bytes) {
    const ds = new DecompressionStream("gzip");
    const out = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(out).arrayBuffer());
  }
  /**
   * Lê um arquivo de replay. A hora vem da data do arquivo (quando foi salvo); se ela não cair
   * em nenhum CM (arquivo copiado), vale a data do nome, marcada como aproximada (f).
   */
  async function readReplay(file, debuffs) {
    const j = JSON.parse(await file.text());
    if (!j || !Array.isArray(j.raceHorse) || !j.simDataBase64) return null;
    const bin = Uint8Array.from(atob(j.simDataBase64), (ch) =>
      ch.charCodeAt(0),
    );
    let sim = null;
    try {
      sim = L.readSimData(await gunzip(bin));
    } catch {
      sim = null;
    }
    const r = L.replaySummary(j, sim, file.lastModified || 0, debuffs);
    const m = /(\d{4})(\d{2})(\d{2})\.json$/i.exec(file.name);
    if (m) r.nd = `${m[1]}-${m[2]}-${m[3]}`;
    return r;
  }
  /** CM em que a corrida foi jogada: { id, day } ou null. */
  function replayCm(r) {
    const cms = CAT.cms.filter((c) => SCHED_FULL[c.id]);
    for (const c of cms) {
      const day = L.replayDay(r.t, SCHED_FULL[c.id].end);
      if (day >= 0) return { id: c.id, day };
    }
    if (!r.nd) return null;
    // pela data do nome do arquivo: meio-dia no fuso de quem importa
    const t = new Date(`${r.nd}T12:00:00`).getTime();
    for (const c of cms) {
      const day = L.replayDay(t, SCHED_FULL[c.id].end);
      if (day >= 0) {
        r.t = t;
        r.f = 1;
        return { id: c.id, day };
      }
    }
    return null;
  }

  /** Uma do time do PvP que correu com a veterana `tid` do jogo (pela veterana ligada ou pelo nome). */
  function teamIndexFor(d, u) {
    const byVet = d.team.findIndex((t) => {
      if (!t || !t.vet) return false;
      const v = VETS.find((x) => x.id === t.vet);
      return v && v.ext && u.tids.some((id) => v.ext.startsWith(`${id}@`));
    });
    if (byVet >= 0) return byVet;
    const name = cardName(u.c);
    const exact = d.team.findIndex((t) => t && t.n === name);
    if (exact >= 0) return exact;
    // outra versão da mesma Uma (o jogo e o site podem chamar a carta de jeitos diferentes)
    const ch = Math.floor(u.c / 100);
    const same = d.team
      .map((t, i) => [t, i])
      .filter(([t]) => t && t.n && CHAR_ID.get(t.n) === ch);
    return same.length === 1 ? same[0][1] : -1;
  }
  /**
   * Preenche os rounds e as vitórias de cada Uma com o que os replays mostram. Dia com as 20
   * corridas substitui o que estava; dia incompleto só entra se o campo estava vazio.
   * Devolve quantos campos mudaram.
   */
  function applyReplays(id) {
    const e = SCHED_FULL[id];
    if (!e) return 0;
    const d = record(id);
    const list = replaysOf(id).filter((r) => !r.f);
    const rr = L.replayRounds(list, e.end);
    let changed = 0;
    // final: sua colocação entre os treinadores (a da sua melhor Uma). Grupo B fica como está
    if (rr.final && d.pl !== "B 1st") {
      const rank = L.replayTeams(rr.final).findIndex((t) => t.own) + 1;
      const pl = ["1st", "2nd", "3rd"][rank - 1];
      if (pl && d.pl !== pl) {
        d.pl = pl;
        changed++;
      }
      // quem ganhou a final, se foi uma das suas
      const win = rr.final.h.find((x) => x.o && x.p === 1);
      if (pl === "1st" && win && !d.fw) {
        const k = teamIndexFor(d, win);
        if (k >= 0) {
          d.fw = d.team[k].n;
          changed++;
        }
      }
    }
    rr.rat.forEach((v, k) => {
      if (!v) return;
      const next = L.mergeRound(d.rat[k], v, rr.tickets[k]);
      if (d.rat[k] !== next) {
        d.rat[k] = next;
        changed++;
      }
    });
    // as vitórias de cada Uma só vêm dos replays quando eles cobrem todas as corridas
    // anotadas nos rounds (senão faltariam as dos dias sem replay)
    const covered = d.rat.every((v, k) => {
      const have = (L.parseRound(v) || {}).races || 0;
      const got = (L.parseRound(rr.rat[k]) || {}).races || 0;
      return got === have;
    });
    if (!covered) {
      if (changed) save();
      return changed;
    }
    const total = L.roundTotals(d.rat).races;
    for (const u of rr.umas) {
      const k = teamIndexFor(d, u);
      if (k < 0) continue;
      const t = d.team[k];
      const r = u.n === total ? null : u.n;
      if (t.w !== u.w || t.r !== r) {
        t.w = u.w;
        t.r = r;
        changed++;
      }
    }
    if (changed) save();
    return changed;
  }

  async function importReplays(files, here) {
    // lista de debuffs do motor, para marcar as rivais que levam debuff
    const debuffs = new Set(await debuffPool());
    const got = new Map();
    let bad = 0;
    let other = 0;
    for (const f of files) {
      let r = null;
      try {
        r = await readReplay(f, debuffs);
      } catch {
        r = null;
      }
      if (!r) {
        bad++;
        continue;
      }
      // só as corridas do CM (Room match, Practice room etc. ficam de fora)
      const at = r.ty === "Champions" ? replayCm(r) : null;
      if (!at) {
        other++;
        continue;
      }
      if (!got.has(at.id)) got.set(at.id, []);
      got.get(at.id).push(r);
    }
    let added = 0;
    const filled = [];
    for (const [id, list] of got) {
      const before = replaysOf(id).length;
      replayStore[id] = L.mergeReplays(replaysOf(id), list);
      added += replayStore[id].length - before;
      if (applyReplays(id)) filled.push(id);
    }
    saveReplays();
    const where = [...got.keys()].filter((id) => id !== here);
    status(
      [
        `${added} new race${added === 1 ? "" : "s"}`,
        where.length ? `also in ${where.join(", ")}` : "",
        filled.length ? `rounds and wins filled` : "",
        other ? `${other} skipped (not from a CM)` : "",
        bad ? `${bad} not a replay` : "",
      ]
        .filter(Boolean)
        .join(" · "),
      !added && !got.size,
    );
  }

  /** Colocações reais do estilo nas salas desse CM (para o Finder); null se não há replays. */
  function posObsFor(id, style) {
    const list = replaysOf(id);
    if (!list.length) return null;
    const p = L.replayMeta(list).pos[style];
    return p && p.length ? p : null;
  }

  let rivalSort = "rooms"; // "rooms" | "wins"
  const pctR = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : "–");
  const median = (xs) => {
    const s = xs.filter((x) => x > 0).sort((a, b) => a - b);
    return s.length ? s[Math.floor((s.length - 1) / 2)] : 0;
  };
  const CHECK_LABELS = ["Early", "Mid", "Late", "Final straight"];
  /** Colocação típica (mediana) e faixa de metade das corridas, em cada ponto. */
  function posLine(qs) {
    return CHECK_LABELS.map((lab, c) => {
      const col = qs
        .map((q) => q[c])
        .filter((x) => x > 0)
        .sort((a, b) => a - b);
      if (!col.length) return "";
      const lo = col[Math.floor(col.length * 0.25)];
      const hi = col[Math.floor((col.length - 1) * 0.75)];
      return `<span><small>${lab}</small><b class="num">${median(col)}</b><small class="num">${lo === hi ? "" : `${lo}–${hi}`}</small></span>`;
    }).join("");
  }

  function replayUmaHtml(u, d) {
    const name = cardName(u.c);
    const st = L.REPLAY_STYLES[u.y] || "";
    const k = teamIndexFor(d, u);
    const skills = Object.entries(u.sk)
      .map(([id, [a, n]]) => ({ id: +id, a, n }))
      .sort((x, y) => x.a / x.n - y.a / y.n || byGameOrder(x.id, y.id));
    const sk = skills
      .map((s) => {
        const p = s.n ? s.a / s.n : 0;
        return `<li><span class="rsn">${skillIcon(s.id)}${esc(SKILLS[s.id] ? SKILLS[s.id][0] : String(s.id))}</span><span class="t"><i style="width:${Math.round(p * 100)}%"></i></span><b class="num">${pctR(s.a, s.n)}</b></li>`;
      })
      .join("");
    const front = u.y === 1 || u.y === 5;
    return `<div class="rpuma">
    <div class="rphead"><span class="av">${charImg(name)}</span><span><b>${esc(name)}</b>${st ? ` <small class="${stClass(st)}">${esc(st)}</small>` : ""}${k < 0 ? ' <small class="muted">not in this team</small>' : ""}</span></div>
    <div class="rpnums">
      <span><small>Races</small><b class="num">${u.n}</b></span>
      <span><small>Wins</small><b class="num">${u.w} · ${pctR(u.w, u.n)}</b></span>
      <span><small>Avg place</small><b class="num">${u.pl.toFixed(1)}</b></span>
      <span><small>Rushed</small><b class="num">${pctR(u.r, u.n)}</b></span>
      ${front ? `<span><small>Spot struggle</small><b class="num">${pctR(u.ss, u.n)}</b></span>` : ""}
      <span><small>Dueling</small><b class="num">${pctR(u.du, u.n)}</b></span>
    </div>
    <small class="muted">Position · median and middle half of the races</small>
    <div class="rppos">${posLine(u.q)}</div>
    <details class="rpsk"><summary>Skill activation · ${skills.length} skills</summary><ul>${sk}</ul></details>
  </div>`;
  }

  let replaySub = "mine"; // sub-aba dos replays: "mine" | "rivals"
  let rivalAll = false; // mostrar todas as rivais (não só as 15 primeiras)
  const RIVAL_SORTS = [
    ["rooms", "Most faced"],
    ["wins", "Beat you most"],
  ];
  let rivalAces = false; // esconde os debuffers da lista
  /** Rivais da mesma Uma (cartas que o site não tem caem no nome dela) juntas. */
  function rivalList(meta) {
    const faced = new Map();
    for (const [c, x] of Object.entries(meta.cards)) {
      const nm = cardName(+c);
      const f = faced.get(nm) || {
        nm,
        rooms: 0,
        n: 0,
        w: 0,
        pl: 0,
        st: {},
        q: [],
        dn: 0,
        gd: 0,
        dk: {},
        da: {},
      };
      f.rooms += x.rooms;
      f.n += x.n;
      f.w += x.w;
      f.pl += x.pl;
      f.dn += x.dn || 0;
      f.gd += x.gd || 0;
      f.q.push(...x.q);
      for (const k of ["st", "dk", "da"])
        for (const [id, v] of Object.entries(x[k] || {}))
          f[k][id] = (f[k][id] || 0) + v;
      faced.set(nm, f);
    }
    return [...faced.values()].map((f) => {
      const dsum = Object.values(f.dk).reduce((a, b) => a + b, 0);
      return {
        ...f,
        style: Object.entries(f.st).sort((a, b) => b[1] - a[1])[0][0],
        avg: f.pl / f.n,
        late: median(f.q.map((q) => q[2])),
        // debuffer: 5 debuffs ou mais por corrida (a única herdada da Gold Ship (Summer) conta
        // como um), ou a única herdada com 3 debuffs ou mais na maioria das corridas
        debuffer: dsum / f.n >= 5 || f.gd / f.n >= 0.5,
        dsum,
      };
    });
  }
  /** Faixa fina com os estilos da rival, nas cores de cada estilo. */
  const styleStrip = (f) =>
    `<span class="rvstrip" title="${esc(
      Object.entries(f.st)
        .sort((a, b) => b[1] - a[1])
        .map(([st, k]) => `${st} ${pctR(k, f.n)}`)
        .join(" · "),
    )}">${Object.entries(f.st)
      .sort((a, b) => b[1] - a[1])
      .map(([st, k]) => `<i class="${stClass(st)}" style="flex:${k}"></i>`)
      .join("")}</span>`;
  const mainStyle = (f) =>
    `<span class="${stClass(f.style)}">${esc(f.style)}</span>${Object.keys(f.st).length > 1 ? ` <small class="muted">+${Object.keys(f.st).length - 1}</small>` : ""}`;
  const dbTag = (f) => (f.debuffer ? '<i class="rptag">Debuffer</i>' : "");
  function rivalCard(f, meta) {
    return `<div class="rvcard">
    <div class="rvtop"><span class="av">${charImg(f.nm)}</span><span class="rvname"><b>${esc(f.nm)}</b><small>${mainStyle(f)} ${dbTag(f)}</small></span></div>
    ${styleStrip(f)}
    <div class="rvnums">
      <span><small>Seen</small><b class="num">${pctR(f.rooms, meta.races)}</b></span>
      <span class="${f.w ? "rvbad" : ""}"><small>Beat you</small><b class="num">${f.w}×</b></span>
      <span><small>Avg place</small><b class="num">${f.avg.toFixed(1)}</b></span>
      <span><small>Late pos</small><b class="num">${f.late || "–"}</b></span>
    </div>
  </div>`;
  }
  function rivalsHtml(meta, old) {
    const all = rivalList(meta);
    const key = {
      rooms: (a, b) => b.rooms - a.rooms || b.w - a.w,
      wins: (a, b) => b.w - a.w || b.rooms - a.rooms,
    }[rivalSort];
    const list = all
      .filter(
        (f) =>
          (rivalSort === "wins" ? f.w : true) && !(rivalAces && f.debuffer),
      )
      .sort(key);
    const LIMIT = 12;
    const shown = rivalAll ? list : list.slice(0, LIMIT);
    const seg =
      RIVAL_SORTS.map(
        ([k, lab]) =>
          `<button type="button" class="tog" data-rsort="${k}" aria-pressed="${rivalSort === k}">${lab}</button>`,
      ).join("") +
      `<button type="button" class="tog rvaces" id="rp-aces" aria-pressed="${rivalAces}">Show only aces</button>`;
    const more =
      list.length > LIMIT
        ? `<button type="button" class="btn sm" id="rp-all">${rivalAll ? "Show less" : `Show all ${list.length}`}</button>`
        : "";
    const note = old
      ? `<p class="mnote">Import this PvP's replays again to update the debuffer data.</p>`
      : "";
    const headSeg = (lab) =>
      `<div class="rpsubh"><div class="sublabel">${lab}</div><nav class="seg" aria-label="Sort rivals">${seg}</nav></div>`;
    // destaque: as que mais te venceram
    const threats = all
      .filter((f) => f.w)
      .sort((a, b) => b.w - a.w || b.rooms - a.rooms)
      .slice(0, 4);
    const losses = all.reduce((a, f) => a + f.w, 0);
    const podium = threats
      .map(
        (f) =>
          `<div class="rvthreat"><span class="av">${charImg(f.nm)}</span><div><b>${esc(f.nm)}</b><small>${mainStyle(f)}</small></div><span class="rvbig num">${f.w}<small>of your ${losses} losses</small></span></div>`,
      )
      .join("");
    return `${threats.length ? `<div class="sublabel">Losses</div><div class="rvthreats">${podium}</div>` : ""}
    ${headSeg(`Rival Umas · ${all.length}`)}
    <div class="rvgrid">${shown.map((f) => rivalCard(f, meta)).join("") || '<p class="muted">None.</p>'}</div>${note}${more}`;
  }
  /** Debuffers rivais por sala: quantas salas com 0, 1, 2, 3+, seu WR e o HP que sobrou nas suas Umas. */
  function debufferRoomsHtml(meta) {
    const rooms = meta.rooms || [];
    const total = rooms.reduce((a, r) => a + r.n, 0);
    if (!total) return "";
    const withDb = rooms.slice(1).reduce((a, r) => a + r.n, 0);
    const avg = rooms.reduce((a, r, k) => a + r.n * k, 0) / total;
    const bars = rooms
      .map(
        (r, k) =>
          `<div class="bar rvdbbar"><span>${k === 3 ? "3+" : k} debuffer${k === 1 ? "" : "s"}</span><span class="t"><i style="width:${Math.round((r.n / total) * 100)}%"></i></span><b class="num">${pctR(r.n, total)}</b><small>${r.n ? `won ${pctR(r.w, r.n)}${r.hn ? ` · HP ${Math.round(r.hp / r.hn)}` : ""}` : ""}</small></div>`,
      )
      .join("");
    return `<div class="rvdbrooms"><div class="sublabel">Debuffers per room · ${avg.toFixed(1)} on average, in ${pctR(withDb, total)} of rooms · your wins and HP left</div><div class="bars wrbars">${bars}</div></div>`;
  }
  const ORD = ["1st", "2nd", "3rd"];
  let finalOpen = false; // resumo da final aberto (abre pela setinha ao lado dos rounds)
  /** Resumo da final: os três times em ordem, com a colocação de cada Uma e as suas estatísticas. */
  function finalHtml(r, d) {
    const teams = L.replayTeams(r);
    const col = (t, i) => {
      const umas = t.h
        .map((x) => {
          const nm = cardName(x.c);
          const st = L.REPLAY_STYLES[x.y] || "";
          const stats = x.o
            ? `<small class="rffacts">${[
                x.r ? "Rushed" : "",
                x.ss ? "Spot struggle" : "",
                x.du ? "Dueling" : "",
                x.k ? `${(x.a || []).length}/${x.k.length} skills` : "",
              ]
                .filter(Boolean)
                .join(" · ")}</small>`
            : "";
          return `<div class="rfuma ${x.p === 1 ? "win" : ""}"><b class="rfp num">${x.p}</b><span class="av">${charImg(nm)}</span><span class="rvname"><b>${esc(nm)}</b><small class="${stClass(st)}">${esc(st)}</small>${stats}</span></div>`;
        })
        .join("");
      return `<div class="rfteam ${t.own ? "own" : ""} rf${i + 1}"><div class="rfhead"><b>${ORD[i] || ""}</b><span>${t.tn ? `${esc(t.tn)}${t.own ? " · you" : ""}` : t.own ? "You" : "Rival"}</span></div>${umas}</div>`;
    };
    return `<div class="rpfinal" id="rp-final" ${finalOpen ? "" : "hidden"}><div class="rfteams">${teams.map(col).join("")}</div></div>`;
  }

  function replaysHtml(id) {
    const list = replaysOf(id);
    const d = record(id);
    const head = `<div class="phead"><div class="label">Replays${list.length ? ` · ${list.length} races` : ""}</div>
    <span class="rpbtns"><label class="btn sm primary"><input type="file" id="rp-file" accept=".json,application/json" multiple hidden>Import replays</label>${list.length ? '<button type="button" class="btn sm" id="rp-clear">Clear</button>' : ""}</span></div>`;
    if (!list.length)
      return `<section class="panel rpanel">${head}<p class="muted">Pick the race JSON files of this Champions Meeting (you can select a whole folder's files at once). Rounds and each Uma's wins are filled from them.</p></section>`;
    const e = SCHED_FULL[id];
    const rr = e
      ? L.replayRounds(
          list.filter((r) => !r.f),
          e.end,
        )
      : null;
    const rounds = rr
      ? `<div class="rprounds">${rr.rat
          .map(
            (v, k) =>
              `<span><small>${ROUND_LABELS[k]}</small><b class="num">${v || "–"}</b></span>`,
          )
          .join("")}${
          rr.final
            ? (() => {
                const rank = L.replayTeams(rr.final).findIndex((t) => t.own);
                return `<button type="button" class="rpfinbtn" id="rp-fin" aria-expanded="${finalOpen}"><small>Final${d.pl === "B 1st" ? " · B" : ""}</small><b class="num">${ORD[rank] || "–"} <i class="chev" aria-hidden="true"></i></b></button>`;
              })()
            : ""
        }</div>`
      : "";
    // rounds com mais corridas do que os replays: as vitórias de cada Uma ficam como estão
    const inRounds = L.roundTotals(d.rat).races;
    const inReplays = rr ? L.roundTotals(rr.rat).races : 0;
    const gap =
      rr && inRounds !== inReplays
        ? `<p class="mnote">Your rounds have ${inRounds} races and the replays ${inReplays}, so each Uma's wins were not updated. Import the missing days' replays.</p>`
        : "";
    const umas = L.replayStats(list)
      .sort((a, b) => b.n - a.n)
      .map((u) => replayUmaHtml(u, d))
      .join("");
    const meta = L.replayMeta(list);
    const rivals = Object.values(meta.styles).reduce((a, b) => a + b, 0);
    const styles = L.REPLAY_STYLES.filter((s) => meta.styles[s])
      .map((s) => {
        const p = meta.styles[s] / rivals;
        return `<div class="bar ${stClass(s)}"><span>${esc(s)}</span><span class="t"><i style="width:${Math.round(p * 100)}%"></i></span><b class="num">${Math.round(p * 100)}%</b><small>${(meta.styles[s] / meta.races).toFixed(1)} per room</small></div>`;
      })
      .join("");
    const rivalTable = rivalsHtml(
      meta,
      list.some((r) => (r.v || 1) < 5),
    );
    const pos = L.REPLAY_STYLES.filter(
      (s) => meta.pos[s] && meta.pos[s].length >= 5,
    )
      .map(
        (s) =>
          `<div class="rpposrow"><b class="${stClass(s)}">${esc(s)}</b><small class="num">${meta.pos[s].length}</small><div class="rppos">${posLine(meta.pos[s])}</div></div>`,
      )
      .join("");
    const mine = replaySub === "mine";
    return `<section class="panel rpanel">${head}
    ${rounds}${gap}
    ${rr && rr.final ? finalHtml(rr.final, d) : ""}
    <nav class="seg rpsub" aria-label="Replay sections"><button type="button" class="tog" data-rsub="mine" aria-pressed="${mine}">My Umas</button><button type="button" class="tog" data-rsub="rivals" aria-pressed="${!mine}">Rivals</button></nav>
  </section>
  <section class="panel rpanel" data-rpane="mine" ${mine ? "" : "hidden"}>
    <div class="rpumas">${umas}</div>
  </section>
  <section class="panel rpanel" data-rpane="rivals" ${mine ? "hidden" : ""}>
    <div class="phead"><div class="label">Rivals</div><small class="msrc">in ${meta.races} rooms</small></div>
    <div class="mgrid">
      <div><div class="sublabel">Rival styles</div><div class="bars wrbars">${styles}</div></div>
      <div><div class="sublabel">Position by style · every Uma in the room</div>${pos}</div>
    </div>
    ${debufferRoomsHtml(meta)}
    ${rivalTable}
    <p class="mnote">The Finder uses these positions for this PvP's position skills when a style has 20 or more races.</p>
  </section>`;
  }

  function bindReplays(id) {
    const fin = $("#rp-fin");
    if (fin)
      fin.addEventListener("click", () => {
        finalOpen = !finalOpen;
        fin.setAttribute("aria-expanded", finalOpen);
        $("#rp-final").hidden = !finalOpen;
      });
    document.querySelectorAll("[data-rsub]").forEach((b) =>
      b.addEventListener("click", () => {
        replaySub = b.dataset.rsub;
        document
          .querySelectorAll("[data-rsub]")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        document
          .querySelectorAll("[data-rpane]")
          .forEach((x) => (x.hidden = x.dataset.rpane !== replaySub));
      }),
    );
    const aces = $("#rp-aces");
    if (aces)
      aces.addEventListener("click", () => {
        rivalAces = !rivalAces;
        viewCM(id);
      });
    const all = $("#rp-all");
    if (all)
      all.addEventListener("click", () => {
        rivalAll = !rivalAll;
        viewCM(id);
      });
    document.querySelectorAll("[data-rsort]").forEach((b) =>
      b.addEventListener("click", () => {
        rivalSort = b.dataset.rsort;
        viewCM(id);
      }),
    );
    // nomes das skills chegam depois da página abrir
    if (replaysOf(id).length && !window.CM_SKILLS)
      loadSkillNames().then(() => {
        if (pvpTab.id === id && location.hash === `#cm-${id}`) viewCM(id);
      });
    const inp = $("#rp-file");
    if (inp)
      inp.addEventListener("change", async () => {
        const files = [...inp.files];
        if (!files.length) return;
        status(`Reading ${files.length} files…`);
        await loadSkillNames();
        await importReplays(files, id);
        viewCM(id);
      });
    const clr = $("#rp-clear");
    if (clr)
      clr.addEventListener("click", () => {
        if (
          !confirm(
            "Clear the replays of this PvP? Rounds and wins stay as they are.",
          )
        )
          return;
        delete replayStore[id];
        saveReplays();
        viewCM(id);
      });
  }

  /* ---------- página de uma Uma (dentro de um PvP) ---------- */
  function viewUma(id, k) {
    setNav("cms");
    runnerBlocked = null;
    pickerPvpId = id;
    const cm = CM_BY_ID.get(id);
    const d = record(id);
    const t = d.team[k];
    if (!t) {
      location.hash = "cm-" + id;
      return;
    }
    const tabs = d.team
      .map(
        (u, j) =>
          `<a class="tog ${j >= L.TEAM_SIZE ? "extra" : ""}" href="#uma-${esc(id)}-${j + 1}" aria-pressed="${j === k}">${u.n ? esc(u.n) : umaLabel(j)}</a>`,
      )
      .join("");
    pickerPvp = cm;
    $("#app").innerHTML = `
  ${pvpHead(cm, ` <span class="sub">· ${umaLabel(k)}</span>`)}
  <nav class="seg umatabs" aria-label="Umas in this PvP">${tabs}</nav>
  <section>${runnerHtml(t, k, true, L.pvpRaces(d, id))}</section>`;
    bindRunner(
      document.querySelector(".runner"),
      t,
      k,
      () => viewUma(id, k),
      L.pvpRaces(d, id),
    );
    const rm = $("#rm-uma");
    if (rm)
      rm.addEventListener("click", () => {
        if (t.n && !confirm(`Remove ${t.n} from this PvP?`)) return;
        L.removeUma(d, k);
        save();
        location.hash = "cm-" + id;
      });
    // abas: troca de Uma sem criar um passo a mais no "voltar" do navegador
    document.querySelectorAll(".umatabs a").forEach((tab) =>
      tab.addEventListener("click", (e) => {
        e.preventDefault();
        location.replace(tab.getAttribute("href"));
      }),
    );
  }

  /** Liga os botões e campos de um card de Uma editável. */
  function bindRunner(card, t, k, rerender, total = L.WINS_TOTAL) {
    const change = (fn, redraw = true) => {
      fn();
      save();
      if (redraw) rerender();
    };
    if (umaSide === "b" && umabCtx(t)) bindUmab(card, t, rerender);
    else {
      bindPlan(card, t, save);
      bindUmab(card, t, rerender);
    }
    bindRaceEvents(card, t, save);
    if (cardTab === "race") refreshHp(card, t);
    const spBox = card.querySelector(".lsparks");
    if (spBox) {
      spBox.querySelector(".spedit").addEventListener("click", () => {
        sparkEdit = !sparkEdit;
        rerender();
      });
      spBox.querySelectorAll("[data-skey]").forEach((sel) =>
        sel.addEventListener("change", () =>
          change(() => {
            const j = +sel.dataset.skey,
              kind = sel.dataset.kind;
            const cur = sparkOf(t, j, kind);
            setSpark(
              t,
              j,
              kind,
              +sel.value,
              sel.value ? (cur ? cur.stars : 1) : 0,
            );
          }),
        ),
      );
      spBox.querySelectorAll("[data-sst]").forEach((sel) =>
        sel.addEventListener("change", () =>
          change(() => {
            const j = +sel.dataset.sst,
              kind = sel.dataset.kind;
            const key =
              kind === "green"
                ? greenKeyOf(t.p[j])
                : (sparkOf(t, j, kind) || {}).key;
            if (key) setSpark(t, j, kind, key, +sel.value);
          }),
        ),
      );
    }
    const pickUma = () => {
      // Umas mais usadas no top do JP (LoH) aparecem primeiro, com o uso em %
      const m = META[pickerPvpId];
      pickerUmas = new Map(
        m
          ? m.umas
              .filter((u) => u.site && u.use >= META_UMA_MIN)
              .map((u) => [u.n, u.use])
          : [],
      );
      pickerBlocked = runnerBlocked;
      openPicker("char", t.n, umaLabel(k), (v) =>
        change(() => {
          if (v && v !== t.n) {
            rebaseApt(t.plan, v);
            const card = CARD_OF_NAME.get(v);
            const base = card && (window.CM_BASE_APT || {})[card];
            if (base) t.st = styleFor(base, t.st);
          }
          t.n = v;
        }),
      );
      pickerUmas = new Map();
      pickerBlocked = null;
    };
    card.querySelector(".main").addEventListener("click", pickUma);
    card.querySelector(".rname").addEventListener("click", pickUma);
    card
      .querySelector("[name=ro]")
      .addEventListener("change", (e) => change(() => (t.ro = e.target.value)));
    card.querySelector("[name=st]").addEventListener("change", (e) =>
      change(() => {
        t.st = e.target.value || null;
        e.target.className = stClass(t.st);
      }, false),
    );
    const wins = card.querySelector("[name=w]");
    wins.addEventListener("input", () => {
      const v = parseInt(wins.value, 10);
      change(() => (t.w = isNaN(v) ? null : v), false);
      card.querySelector(".wrp").textContent = umaWr(t, total);
    });
    const races = card.querySelector("[name=r]");
    races.addEventListener("input", () => {
      const v = parseInt(races.value, 10);
      change(() => (t.r = v > 0 ? v : null), false);
      wins.max = t.r || total || "";
      card.querySelector(".wins .of").textContent =
        "/ " + (t.r || total || "?");
      card.querySelector(".wrp").textContent = umaWr(t, total);
    });
    card.querySelectorAll("[data-p]").forEach((b) =>
      b.addEventListener("click", () => {
        const j = +b.dataset.p;
        // cada opção mostra a affinity que ela daria nesse lugar, da maior para
        // a menor: parent → com a Uma; GP → com a Uma e o parent desse lado
        const main = charaIdOf(t.n);
        const isParent = j === 0 || j === 3;
        const parent = isParent ? null : charaIdOf(t.p[j < 3 ? 0 : 3]);
        const score =
          main && (isParent || parent)
            ? (name) =>
                L.affinityOf(
                  [main, ...(parent ? [parent] : []), charaIdOf(name)],
                  window.CM_AFFINITY,
                )
            : null;
        openPicker(
          "char",
          t.p[j],
          `${PAR[j]} · ${t.n || umaLabel(k)}`,
          (v) =>
            change(() => {
              t.p[j] = v;
              t.pf[j] = []; // personagem escolhida à mão: sparks e vitórias desconhecidos
              t.pw[j] = null;
            }),
          score,
          // como no jogo, contando qualquer versão da personagem:
          // parent ≠ Uma, ≠ outro parent e ≠ os próprios GPs; GP ≠ o próprio parent e ≠ o outro
          // GP do mesmo lado. Entre os lados pode repetir, e o GP pode ser a própria Uma
          new Map(
            (isParent
              ? [
                  ...[j + 1, j + 2].map((g) => [
                    t.p[g],
                    "Already used as its grandparent",
                  ]),
                  [t.p[j === 0 ? 3 : 0], "Already used as the other parent"],
                  [t.n, "Same character as the Uma"],
                ]
              : [
                  [
                    t.p[j % 3 === 1 ? j + 1 : j - 1],
                    "Already used as the other grandparent",
                  ],
                  [t.p[j < 3 ? 0 : 3], "Same character as its parent"],
                ]
            )
              .filter(([n]) => n)
              .map(([n, why]) => [L.baseName(n), why]),
          ),
          // parent: também dá para escolher uma veteran sua (traz os avós e os sparks)
          isParent
            ? {
                onPick: (v) =>
                  vetPreview(
                    v,
                    () => change(() => useVetAsParent(t, j, v)),
                    "parent",
                  ),
              }
            : null,
        );
      }),
    );
    card.querySelectorAll("[data-vact]").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.vact === "unlink") return change(() => (t.vet = null));
        if (b.dataset.vact === "plan")
          return change(() => (t.plan = newPlan(t)));
        if (b.dataset.vact === "noplan") {
          if (t.plan.sk.length && !confirm("Discard this build plan?")) return;
          return change(() => (t.plan = null));
        }
        openPicker(
          "vet",
          null,
          `Veteran · ${t.n || umaLabel(k)}`,
          null,
          null,
          null,
          {
            base: t.n,
            onPick: (v) => {
              const b2 = tourKey(vetTitle(v));
              if (runnerBlocked && runnerBlocked.has(b2))
                return status(`${vetTitle(v)}: ${runnerBlocked.get(b2)}`, true);
              vetPreview(v, (lineage) => change(() => linkVet(t, v, lineage)));
            },
          },
        );
      }),
    );
    card.querySelectorAll("[data-ctab]").forEach((b) =>
      b.addEventListener("click", () => {
        cardTab = b.dataset.ctab;
        // Simulator com a largura toda; nas outras abas, a arte numa coluna à esquerda
        b.closest(".runner").classList.toggle("wide", cardTab === "race");
        card
          .querySelectorAll("[data-ctab]")
          .forEach((x) => x.setAttribute("aria-selected", x === b));
        card
          .querySelectorAll(".ctab")
          .forEach((x) => (x.hidden = x.dataset.tab !== cardTab));
        if (cardTab === "race") refreshHp(card, t);
      }),
    );
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-goplan]")) {
        cardTab = "build";
        change(() => (t.plan = t.plan || newPlan(t)));
        return;
      }
      const btn = e.target.closest(".rb");
      if (!btn) return;
      rbOpen = !rbOpen;
      btn.setAttribute("aria-expanded", rbOpen);
      const list = card.querySelector(".rblist");
      if (list) list.hidden = !rbOpen;
    });
    card.querySelectorAll("[data-lb]").forEach((sel) =>
      sel.addEventListener("change", () =>
        change(() => {
          t.lb[+sel.dataset.lb] = L.lbValue(sel.value);
          const rb = card.querySelector(".rb");
          if (rb) rb.outerHTML = rbHtml(t);
          const list = card.querySelector(".rblist");
          if (list) list.outerHTML = rbListHtml(t);
        }, false),
      ),
    );
    // só os botões do deck: o gráfico da corrida também tem data-d (a distância)
    card.querySelectorAll("button[data-d]").forEach((b) =>
      b.addEventListener("click", () => {
        const j = +b.dataset.d;
        const title =
          j === L.BORROWED_SLOT ? "Borrowed card" : `Support card ${j + 1}`;
        pickerRecs = recCardIds(pickerPvpId, t.st);
        openPicker(
          "card",
          t.d[j],
          title,
          (v) =>
            change(() => {
              // carta nova entra como MLB; dá para trocar depois
              if (v !== t.d[j]) t.lb[j] = v ? 4 : null;
              t.d[j] = v;
            }),
          null,
          // como no jogo: carta da mesma personagem que a Uma não entra no deck
          t.n
            ? new Map([[L.baseName(t.n), "Same character as this Uma"]])
            : null,
        );
      }),
    );
  }

  /** Id do personagem (o mesmo em todas as versões dela) pelo nome no catálogo. */
  const charaIdOf = (name) =>
    name && CHAR.has(name) ? L.charaId(CHAR.get(name).i) : null;

  /** Affinity base da Uma com os parents: total em destaque e cada segmento. */
  function affinityHtml(t) {
    const a = L.affinity(
      charaIdOf(t.n),
      t.p.map(charaIdOf),
      window.CM_AFFINITY,
      t.pw,
      G1_SADDLES,
    );
    const any = a.parts.some((p) => p.value !== null);
    const rows = a.parts
      .map(
        (p) =>
          `<li class="${p.value === null ? "off" : ""} ${p.race ? "race" : ""}"><span>${esc(p.label)}${p.race ? ` <small>(${p.shared} shared)</small>` : ""}</span><b class="num">${p.value ?? "—"}</b></li>`,
      )
      .join("");
    return `<section class="affinity" aria-label="Affinity">
      <div class="afftot ${any ? "" : "off"}"><span class="label">Affinity</span><b class="num">${any ? a.total : "—"}</b>${any ? `<span class="mark" title="${a.mark === "◎" ? "151 or more" : a.mark === "○" ? "51 to 150" : "up to 50"}">${a.mark}</span>` : ""}</div>
      <ul class="affparts">${rows}</ul>
    </section>`;
  }

  /* ---------- veteran ligada à Uma do PvP e sparks dos pais ---------- */
  const POS_SLOT = { 10: 0, 11: 1, 12: 2, 20: 3, 21: 4, 22: 5 };
  const G1_SADDLES = new Map(
    Object.entries(window.CM_G1_SADDLES || {}).map(([k, g]) => [+k, g]),
  );
  /**
   * Ficha da veteran antes de ligar: status, aptidões, skills, sparks, pais e deck.
   * onLink(lineage): lineage = true também troca os pais e o deck pelos dela.
   */
  function vetPreview(v, onLink, mode = "ace") {
    let dlg = $("#vetpv");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "vetpv";
      dlg.setAttribute("aria-labelledby", "vetpv-title");
      document.body.append(dlg);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    }
    const style = L.VET_STYLES[v.style];
    const isAce = mode === "ace";
    // como ace: valem os sparks dos pais e avós; como parent: os dela e os dos pais dela (que viram avós)
    const keyKinds = (fac) =>
      fac.filter((id) =>
        ["blue", "pink", "green"].includes(L.factorKind(L.splitFactor(id).key)),
      );
    const famRow = (p, label, all) => {
      const fac = all ? p.fac : keyKinds(p.fac);
      const whites = p.fac.length - keyKinds(p.fac).length;
      return `<div class="vpvfam ${p.pos % 10 ? "gp" : ""}"><span class="av">${charImg(p.n, true)}</span><div><b>${esc(p.n || "Unknown")}</b> <small class="muted">${label}</small>
        <div class="sparks">${fac.map(sparkChip).join("")}${!all && whites ? `<span class="spark sp-skill">+${whites} white</span>` : ""}</div></div></div>`;
    };
    const byPos = (pos) => v.par.find((p) => p.pos === pos);
    const fam = isAce
      ? [
          [10, "Parent 1"],
          [11, "GP 1.1"],
          [12, "GP 1.2"],
          [20, "Parent 2"],
          [21, "GP 2.1"],
          [22, "GP 2.2"],
        ]
          .filter(([pos]) => byPos(pos))
          .map(([pos, l]) => famRow(byPos(pos), l, false))
          .join("")
      : [
          [10, "becomes a grandparent"],
          [20, "becomes a grandparent"],
        ]
          .filter(([pos]) => byPos(pos))
          .map(([pos, l]) => famRow(byPos(pos), l, true))
          .join("");
    // soma dos azuis e rosas que essa linhagem traz
    const pool = isAce
      ? v.par.flatMap((p) => p.fac)
      : [
          v.fac,
          ...v.par
            .filter((p) => p.pos === 10 || p.pos === 20)
            .map((p) => p.fac),
        ].flat();
    const tot = new Map();
    for (const id of pool) {
      const { key, stars: st } = L.splitFactor(id);
      const k = L.factorKind(key);
      if (k === "blue" || k === "pink") tot.set(key, (tot.get(key) || 0) + st);
    }
    const totals = [...tot.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(
        ([key, n]) =>
          `<span class="spark sp-${L.factorKind(key)}">${esc(factorName(key))} <b>${n}★</b></span>`,
      )
      .join("");
    const deck = v.deck
      .map(([cid, lb]) => {
        const c = CARD_BY_ID.get(String(cid));
        return `<span class="vpvd">${c ? cardImg(c.k) : ""}<small>${L.LB_LABELS[lb]}</small></span>`;
      })
      .join("");
    const wins = (v.win || []).length;
    const lineage = v.par.length || v.deck.length;
    const body = isAce
      ? `${buildSummaryHtml(v.st, v.apt, v.sk)}
        ${fam ? `<div class="label sub">Parents and grandparents</div>${totals ? `<div class="sparks">${totals}</div>` : ""}<div class="vpvfams">${fam}</div>` : ""}
        ${deck ? `<div class="label sub">Deck</div><div class="vpvdeck">${deck}</div>` : ""}`
      : `<div class="label sub">Sparks</div><div class="sparks own">${v.fac.map(sparkChip).join("") || '<span class="muted">No sparks.</span>'}</div>
        ${totals ? `<div class="label sub">Blue and pink with its parents</div><div class="sparks">${totals}</div>` : ""}
        ${fam ? `<div class="vpvfams">${fam}</div>` : ""}
        ${wins ? `<p class="muted vpvwins">${wins} race wins (count for G1 affinity)</p>` : ""}`;
    const acts = isAce
      ? `${lineage ? '<button type="button" class="btn" data-pv="build">Link build only</button>' : ""}
        <button type="button" class="btn primary" data-pv="all">${lineage ? "Link with parents and deck" : "Link"}</button>`
      : '<button type="button" class="btn primary" data-pv="all">Use as parent</button>';
    dlg.innerHTML = `<div class="vpvhead">
        <span class="av">${charImg(vetTitle(v), true)}</span>
        <div><h2 id="vetpv-title">${esc(vetTitle(v))}${v.nick ? ` <small class="muted">· ${esc(v.nick)}</small>` : ""}</h2>
        <div class="meta">${style ? `<span class="chip ${stClass(style)}">${esc(style)}</span>` : ""}<span class="muted">${esc(vetDate(v))}</span>${vetRateChip(v)}</div></div>
        <button type="button" class="btn" data-pv="close" aria-label="Close">×</button>
      </div>
      <div class="rvet vpvbody vpvscroll">${body}</div>
      <div class="vpvact"><button type="button" class="btn" data-pv="close">Cancel</button>${acts}</div>`;
    dlg.querySelectorAll("[data-pv]").forEach((b) =>
      b.addEventListener("click", () => {
        dlg.close();
        if (b.dataset.pv !== "close") onLink(b.dataset.pv === "all");
      }),
    );
    dlg.showModal();
  }
  function linkVet(t, v, lineage = true) {
    t.vet = v.id;
    if (v.n) t.n = v.n;
    // o estilo escolhido na Uma fica; o da veteran só entra se não houver nenhum
    if (v.style && !t.st) t.st = L.VET_STYLES[v.style];
    if (lineage && (v.par.length || v.deck.length)) {
      if (v.par.length) {
        t.p = Array(6).fill(null);
        t.pf = Array.from({ length: 6 }, () => []);
        t.pw = Array(6).fill(null);
        for (const p of v.par) {
          const j = POS_SLOT[p.pos];
          if (j == null) continue;
          t.p[j] = p.n;
          t.pf[j] = p.fac.slice();
          t.pw[j] = p.win ? p.win.slice() : null;
        }
      }
      if (v.deck.length) {
        v.deck.forEach(([cid, lb], j) => {
          const c = CARD_BY_ID.get(String(cid));
          t.d[j] = c ? c.k : null;
          t.lb[j] = lb;
        });
      }
    }
  }
  /** Usa uma veteran como parent: ela e os pais dela (os avós) entram com os sparks. */
  function useVetAsParent(t, j, v) {
    t.p[j] = vetTitle(v);
    t.pf[j] = v.fac.slice();
    t.pw[j] = v.win ? v.win.slice() : null;
    for (const p of v.par) {
      if (p.pos !== 10 && p.pos !== 20) continue;
      const g = j + (p.pos === 10 ? 1 : 2);
      t.p[g] = p.n;
      t.pf[g] = p.fac.slice();
      t.pw[g] = p.win ? p.win.slice() : null;
    }
  }
  function runnerVetHtml(t) {
    const v = t.vet && vetById(t.vet);
    if (!v && t.plan) return planHtml(t);
    if (!v)
      return `<div class="rvet empty">${t.vet ? '<span class="muted">The linked veteran was deleted.</span><button type="button" class="btn" data-vact="unlink">Unlink</button>' : ""}<button type="button" class="btn" data-vact="link">${t.vet ? "Link another" : "Link a veteran"}</button><button type="button" class="btn" data-vact="plan">Plan a build</button></div>`;
    return `<div class="rvet">
      <div class="label rvhead"><span>Veteran${v.nick ? ` · ${esc(v.nick)}` : ""} ${vetRatingHtml(v)}</span><span><a class="btn" href="#vet-${esc(v.id)}">Open</a><button type="button" class="btn" data-vact="link">Change</button><button type="button" class="btn" data-vact="unlink">Unlink</button></span></div>
      ${buildSummaryHtml(v.st, v.apt, v.sk)}
      ${vetSpHtml(v)}
    </div>`;
  }

  /**
   * Controles da aba Race (mood, terreno, nível da única, compare, cópia editável,
   * detalhes da skill e "Open in Simulator"); valem na página da Uma e no Simulator.
   */
  function bindRaceEvents(card, t, persist) {
    card.addEventListener("change", (e) => {
      const el = e.target;
      if (!el.closest(".racetab")) return;
      if (el.matches("[data-mood]")) {
        hpMood = +el.value;
        try {
          localStorage.setItem(MOOD_KEY, hpMood);
        } catch {
          /* sem localStorage */
        }
      } else if (el.matches("[data-ground]")) raceGround = el.value;
      else if (el.matches("[data-runs]")) {
        raceRuns = +el.value;
        try {
          localStorage.setItem("cmcomps:runs", raceRuns);
        } catch {
          /* sem localStorage */
        }
      } else if (el.matches("[data-rlane]")) raceAssumeLane = !!el.value;
      else if (el.matches("[data-rstruggle]")) raceStruggle = !!el.value;
      else if (el.matches("[data-rduel]")) raceDuel = !!el.value;
      else if (el.matches("[data-rwit]")) {
        raceWit = !!el.value;
        try {
          localStorage.setItem("cmcomps:wit", raceWit ? "1" : "0");
        } catch {
          /* sem localStorage */
        }
      } else if (el.matches("[data-rview]")) raceView = el.value;
      else if (el.matches("[data-rdiff]")) raceDiff = el.checked;
      else if (el.matches("[data-ulv]")) {
        uniqueLv = t.ulv = +el.value;
        persist();
        try {
          localStorage.setItem("cmcomps:uniquelv", uniqueLv);
        } catch {
          /* sem localStorage */
        }
      } else return;
      refreshHp(card, t);
    });
    // arrastar a caixa de uma skill de ponto sorteado no gráfico: prende a skill ali (se as
    // condições dela podem valer naquele ponto; senão vai para o ponto possível mais perto)
    let pinDrag = null;
    let pinDragged = false;
    card.addEventListener("pointerdown", (e) => {
      const box = e.target.closest(".racetab .cc-box[data-drag]");
      if (!box || e.button) return;
      const row = box.closest(".cc-strip");
      const cc = box.closest(".cc");
      if (!row || !cc) return;
      raceHold = true;
      pinDrag = {
        box,
        row,
        d: +cc.dataset.d,
        x0: e.clientX,
        left0: parseFloat(box.style.left) || 0,
        id: +box.dataset.skid,
        moved: false,
      };
    });
    card.addEventListener("pointermove", (e) => {
      const p = pinDrag;
      if (!p) return;
      const dx = e.clientX - p.x0;
      if (!p.moved && Math.abs(dx) < 5) return;
      if (!p.moved) {
        p.moved = true;
        p.box.classList.add("dragging");
        try {
          p.box.setPointerCapture(e.pointerId);
        } catch {
          /* sem captura */
        }
      }
      const w = p.row.getBoundingClientRect().width || 1;
      const left = Math.max(0, Math.min(99.5, p.left0 + (dx / w) * 100));
      p.box.style.left = `${left}%`;
      p.at = (left / 100) * p.d;
      p.box.dataset.m = `${Math.round(p.at).toLocaleString("en")}m`;
    });
    const release = () => {
      const pending = raceHold;
      raceHold = false;
      return typeof pending === "function" ? pending : null;
    };
    const pinDrop = () => {
      const p = pinDrag;
      pinDrag = null;
      const pending = release();
      if (!p || !p.moved || p.at == null) {
        if (pending) pending();
        return;
      }
      // o clique que vem logo depois de soltar não abre os detalhes
      pinDragged = true;
      setTimeout(() => (pinDragged = false), 0);
      const inp = engineInput(t, buildOfT(t), pickerPvp);
      const at = inp ? snapPin(inp, p.id, p.at) : null;
      if (at != null) setPin(t, p.id, at);
      refreshHp(card, t);
    };
    card.addEventListener("pointerup", pinDrop);
    card.addEventListener("pointercancel", () => {
      if (pinDrag) pinDrag.box.classList.remove("dragging");
      pinDrag = null;
      const pending = release();
      if (pending) pending();
    });
    card.addEventListener("click", (e) => {
      if (pinDragged) {
        pinDragged = false;
        return;
      }
      const unpin = e.target.closest("[data-unpin]");
      if (unpin) {
        setPin(t, +unpin.dataset.unpin, null);
        refreshHp(card, t);
        return;
      }
      const skb = e.target.closest("[data-skid]");
      if (skb) {
        const box = card.querySelector(".rskinfo");
        if (box) {
          const same = !box.hidden && box.dataset.id === skb.dataset.skid;
          box.hidden = same;
          box.dataset.id = skb.dataset.skid;
          if (!same) box.innerHTML = skillDetailHtml(+skb.dataset.skid);
        }
        return;
      }
      // skills para comprar: testar, mostrar todas, pôr no plano
      if (e.target.closest("[data-ffind]")) {
        const inp = engineInput(t, buildOfT(t), pickerPvp);
        if (inp) finderOn.add(JSON.stringify(inp));
        refreshHp(card, t);
        return;
      }
      const fopt = e.target.closest("[data-fopt]");
      if (fopt) {
        const k = fopt.dataset.fopt;
        if (k === "inh") finderInh = !finderInh;
        else if (k === "srv") finderSrv = fopt.dataset.v;
        else if (k === "sort") finderSort = fopt.dataset.v;
        refreshHp(card, t);
        return;
      }
      if (e.target.closest("[data-fall]")) {
        finderAll = !finderAll;
        refreshHp(card, t);
        return;
      }
      const fadd = e.target.closest("[data-fadd]");
      if (fadd && t.plan) {
        // a busca continua valendo para a build nova
        const before = engineInput(t, buildOfT(t), pickerPvp);
        planAddSkill(t.plan, +fadd.dataset.fadd);
        persist();
        const after = engineInput(t, buildOfT(t), pickerPvp);
        if (before && after && finderOn.has(JSON.stringify(before)))
          finderOn.add(JSON.stringify(after));
        route();
        return;
      }
      if (e.target.closest("[data-rerun]")) {
        raceSeed = 1 + Math.floor(Math.random() * 2 ** 30);
        // e as skills presas voltam ao sorteio (ponto médio)
        racePins.delete(t);
        refreshHp(card, t);
        return;
      }
      if (e.target.closest("[data-dbpick]") && pickerPvp) {
        // a mesma tela das skills, com a lista de debuffs
        const cm = pickerPvp;
        // os filtros da lista de debuffs são só dela: os da montagem da build ficam guardados
        const keep = {
          q: skPick.q,
          f: skPick.f,
          x: skPick.x,
          course: skPick.course,
          deck: skPick.deck,
        };
        Object.assign(skPick, { q: "", ...debuffPick });
        debuffPool().then((pool) =>
          openSkillPicker(t, {
            pool,
            label: debuffLabel,
            add: (id) => setDebuffs(cm, [...debuffsOf(cm), id]),
            remove: (id) =>
              setDebuffs(
                cm,
                debuffsOf(cm).filter((x) => x !== id),
              ),
            blockedBy: () => null,
            list: () => debuffsOf(cm).map((id) => [id]),
            done: () => {
              debuffPick = {
                f: skPick.f,
                x: skPick.x,
                course: skPick.course,
                deck: skPick.deck,
              };
              Object.assign(skPick, keep);
              saveSkPick();
              refreshHp(card, t);
            },
          }),
        );
        return;
      }
      // + põe mais uma cópia do debuff (outro debuffer); × tira uma
      const dbdup = e.target.closest("[data-dbdup]");
      if (dbdup && pickerPvp) {
        setDebuffs(pickerPvp, [...debuffsOf(pickerPvp), +dbdup.dataset.dbdup]);
        refreshHp(card, t);
        return;
      }
      const dbrm = e.target.closest("[data-dbrm]");
      if (dbrm && pickerPvp) {
        const list = debuffsOf(pickerPvp);
        const i = list.lastIndexOf(+dbrm.dataset.dbrm);
        if (i >= 0) list.splice(i, 1);
        setDebuffs(pickerPvp, list);
        refreshHp(card, t);
        return;
      }
      if (e.target.closest("[data-skclose]")) {
        const box = card.querySelector(".rskinfo");
        if (box) box.hidden = true;
        return;
      }
      if (e.target.closest("[data-tosim]")) {
        openInSim(t, buildOfT(t), pickerPvp);
        return;
      }
    });
  }

  /* ---------- Build planejada (sem veteran): stats, aptidões e skills com o custo em SP ---------- */
  // skills compráveis: com custo, sem as negativas (×)
  const SKILL_LIST = [];
  const UNIQUE_ID = new Map();
  /** Lista de skills compráveis e a única de cada versão (quando skillnames.js chega). */
  function indexSkills() {
    SKILL_LIST.length = 0;
    UNIQUE_ID.clear();
    for (const [id, x] of Object.entries(SKILLS)) {
      if (x[1] >= 3 && x[1] <= 5 && +id < 900000) UNIQUE_ID.set(x[0], +id);
    }
    SKILL_LIST.push(...SKILL_LIST_OF());
  }
  const SKILL_LIST_OF = () =>
    Object.entries(SKILLS)
      .map(([id, x]) => [+id, x])
      .filter(
        ([id, x]) =>
          (x[3] > 0 && !/×$/.test(x[0]) && id < 1000000) ||
          // evoluções de cenário (4xxxxx): valem para qualquer Uma
          (x[1] === 6 && id >= 400000 && id < 500000),
      );
  function newPlan(t) {
    const card = CARD_OF_NAME.get(t.n);
    const base =
      (card && (window.CM_BASE_APT || {})[card]) || Array(10).fill(0);
    return L.normalizePlan({
      st: [0, 0, 0, 0, 0],
      apt: base,
      sk: [],
      fast: false,
    });
  }
  /** Trocou a Uma: a build fica (status e skills), mas as aptidões passam a ser as dela. */
  function rebaseApt(plan, n) {
    const card = CARD_OF_NAME.get(n);
    const base = card && (window.CM_BASE_APT || {})[card];
    if (plan && base && base.some(Boolean)) plan.apt = base.slice();
    return plan;
  }
  /**
   * Estilo para a Uma nova: o atual, se ela tem aptidão A ou S nele; senão o de maior
   * aptidão (no empate, o mais perto do atual). Runaway usa a aptidão de Front.
   */
  function styleFor(apt, cur) {
    const col = (s) => 6 + Math.max(0, STYLES.indexOf(s) - 1); // apt: Front, Pace, Late, End
    if (!apt || !apt.slice(6, 10).some(Boolean)) return cur;
    if (cur && (apt[col(cur)] || 0) >= 7) return cur;
    const at = Math.max(1, STYLES.indexOf(cur));
    return STYLES.slice(1)
      .map((s, i) => [s, apt[6 + i] || 0, Math.abs(i + 1 - at)])
      .sort((a, b) => b[1] - a[1] || a[2] - b[2])[0][0];
  }
  /* ---------- calculadora de HP (stamina) da build, na pista do PvP ---------- */
  const MOOD_KEY = "cmcomps:mood";
  let hpMood = 0; // índice em L.MOODS (0 = Great)
  try {
    hpMood = Math.max(0, +localStorage.getItem(MOOD_KEY) || 0);
  } catch {
    /* sem localStorage */
  }
  function refreshHp(card, t) {
    const w = card.querySelector('.ctab[data-tab="race"]');
    if (!w) return;
    if (!window.CM_SKILL_INFO) {
      loadSkillInfo().then(() => refreshHp(card, t));
      return;
    }
    setRaceHtml(w, raceTabHtml(t));
  }
  /** Troca a aba Race sem a página pular: enquanto calcula, ela guarda a altura de antes. */
  function setRaceHtml(w, html) {
    const y = window.scrollY;
    if (html.includes('class="muted rwait"'))
      w.style.minHeight = `${Math.max(w.offsetHeight, parseFloat(w.style.minHeight) || 0)}px`;
    else w.style.minHeight = "";
    w.innerHTML = html;
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  }

  /* ---------- gráfico da pista, no estilo do Umalator ---------- */
  // mapas das pistas (GameTora), guardados no site: img/courses/<id do curso>.webp
  const COURSE_IMG = (cd) => `img/courses/${cd[8]}.webp`;
  /** Números das curvas como no jogo: contando da chegada para trás, a última é a 4. */
  /** Partes de [0, d] fora de todos os trechos dados (pelo menos 5 m). */
  function gapsOf(spans, d) {
    const out = [];
    let at = 0;
    for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
      if (a - at >= 5) out.push([at, a]);
      at = Math.max(at, b);
    }
    if (d - at >= 5) out.push([at, d]);
    return out;
  }
  const cornerNums = (cd) =>
    cd[5].map((_, i) => 4 - ((cd[5].length - 1 - i) % 4));
  /**
   * Gráfico da pista: relevo, velocidade/HP (se houver build), subidas, retas e curvas,
   * fases, as 24 seções e as skills.
   * opt: { speed: [{ pts: [[m, v]], cls }], hp: [{ pts: [[m, frac]], cls }], skills: [[nome, m, classe]] }
   */
  function courseChartHtml(cm, cd, opt = {}) {
    const d = cm.m;
    const P = (m) => Math.max(0, Math.min(100, (m / d) * 100));
    const X = (m) => P(m).toFixed(2);
    const W = (a, z) => (P(z) - P(a)).toFixed(2);
    // relevo exatamente como no Umalator: começa na metade da faixa; cada subida/descida
    // muda a altura em (inclinação × comprimento) ÷ alcance × 40% da faixa, onde o alcance é o
    // ponto mais alto acima da largada (no mínimo 1); descidas abaixo da largada só entram
    // no alcance quando são muito fundas
    const sl7 = cd[7].slice().sort((a, b) => a[0] - b[0]);
    let up = 0,
      hiP = 1,
      loP = 0;
    for (const [, len, sl] of sl7) {
      up += (sl / 10000) * len;
      hiP = Math.max(hiP, up);
      loP = Math.min(loP, up);
    }
    const range = hiP - (loP + hiP > -30 ? 0 : loP);
    const elev = [[0, 50]];
    let lv = 50;
    for (const [s0, len, sl] of sl7) {
      elev.push([s0, lv]);
      lv -= (((sl / 10000) * len) / range) * 40;
      elev.push([s0 + len, lv]);
    }
    elev.push([d, lv]);
    const CH = 100;
    // com corrida: subidas, retas/curvas e fases ficam dentro do gráfico, embaixo (como no
    // Umalator); velocidade, HP e relevo usam a parte de cima (até LT)
    const inside = !!(opt.speed && opt.speed.length);
    const LT = inside ? 70 : CH;
    const EB = inside ? 30 : CH; // altura da faixa do relevo
    // 0 = topo da faixa, 100 = base (pode passar da base numa descida funda: fica cortado)
    const ey = (v) => (LT - EB + (Math.min(100, v) / 100) * EB).toFixed(1);
    const elevPath =
      `M0,${LT} ` +
      elev.map(([m, v]) => `L${X(m)},${ey(v)}`).join(" ") +
      ` L100,${LT} Z`;
    // eixo da velocidade: só a faixa usada na corrida (fora a largada), para os
    // efeitos das skills aparecerem na linha
    const vs = (opt.speed || []).flatMap((x) =>
      x.pts.filter(([m]) => m > d * 0.04).map(([, v]) => v),
    );
    const VMIN = vs.length ? Math.max(0, Math.floor(Math.min(...vs)) - 1) : 0;
    const VMAX = vs.length ? Math.ceil(Math.max(...vs)) + 1 : 26;
    const vy = (v) =>
      Math.min(
        CH + 2,
        Math.max(-2, LT - ((v - VMIN) / (VMAX - VMIN)) * (LT - 3)),
      ).toFixed(1);
    const lines = (opt.speed || [])
      .map(
        (s) =>
          `<polyline class="${s.cls}" points="${s.pts.map(([m, v]) => `${X(m)},${vy(v)}`).join(" ")}" fill="none"/>`,
      )
      .join("");
    // HP no mesmo gráfico da velocidade (eixo da direita, em % do HP máximo), tracejado;
    // marca da conta do spurt no início da fase final e onde o HP zera
    const hy = (f) => (LT - Math.max(0, Math.min(1, f)) * (LT - 4)).toFixed(1);
    const hpLines = (opt.hp || [])
      .map(
        (x) =>
          `<polyline class="${x.cls}" points="${x.pts.map(([m, v]) => `${X(m)},${hy(v / x.max)}`).join(" ")}" fill="none"/>`,
      )
      .join("");
    const hm = opt.hpMarks || {};
    const hpTicks = [0, 50, 100]
      .map(
        (v) =>
          `<span style="top:${((hy(v / 100) / CH) * 100).toFixed(1)}%">${v}%</span>`,
      )
      .join("");
    const sign = (v) =>
      `${v >= 0 ? "+" : ""}${Math.round(v).toLocaleString("en")}`;
    const hpNotes = [
      hm.check
        ? `<i class="cc-hmark" style="left:${X(hm.check[0])}%"></i><span class="cc-hnote ${hm.check[1] >= 0 ? "ok" : "bad"}" style="left:${X(hm.check[0])}%" title="HP left for the full spurt, checked when the final leg starts">Spurt ${sign(hm.check[1])} HP</span>`
        : "",
      hm.zero != null
        ? `<i class="cc-hzero" style="left:${X(hm.zero)}%" title="Out of HP at ${Math.round(hm.zero)}m"></i>`
        : "",
    ].join("");
    const yStep = VMAX - VMIN > 10 ? 4 : VMAX - VMIN > 5 ? 2 : 1;
    const yTicks = Array.from(
      { length: Math.floor((VMAX - VMIN) / yStep) + 1 },
      (_, i) => VMIN + i * yStep,
    )
      .map((v) => `<span style="top:${vy(v)}%">${v}</span>`)
      .join("");
    const slopes = cd[7]
      .map(
        ([s0, len, sl]) =>
          `<span class="cc-sl ${sl > 0 ? "up" : "down"}" style="left:${X(s0)}%;width:${W(s0, s0 + len)}%" title="${sl > 0 ? "Uphill" : "Downhill"} ${sl / 10000}% · ${s0}–${s0 + len}m"><b>${sl > 0 ? "↗" : "↘"}</b></span>`,
      )
      .join("");
    const nums = cornerNums(cd);
    const segs = [
      ...cd[6].map(
        ([s0, e]) =>
          `<span class="cc-st" style="left:${X(s0)}%;width:${W(s0, e)}%" title="Straight · ${s0}–${e}m"><b><span class="lbf">Straight</span><span class="lbs">Str</span></b></span>`,
      ),
      ...cd[5].map(
        ([s0, len], i) =>
          `<span class="cc-co" style="left:${X(s0)}%;width:${W(s0, s0 + len)}%" title="Corner ${nums[i]} · ${s0}–${s0 + len}m"><b><span class="lbf">Corner ${nums[i]}</span><span class="lbs">C${nums[i]}</span></b></span>`,
      ),
      // trechos que não são reta nem curva (a largada em algumas pistas): uma faixa neutra
      ...gapsOf(
        [
          ...cd[6].map(([a, b]) => [a, b]),
          ...cd[5].map(([a, len]) => [a, a + len]),
        ],
        d,
      ).map(
        ([a, b]) =>
          `<span class="cc-gap" style="left:${X(a)}%;width:${W(a, b)}%" title="${a === 0 ? "Start" : "Neither straight nor corner"} · ${Math.round(a)}–${Math.round(b)}m"><b>${a === 0 ? '<span class="lbf">Start</span><span class="lbs">St</span>' : ""}</b></span>`,
      ),
    ].join("");
    const ph = [
      [0, d / 6, "Opening leg", "op", "Open"],
      [d / 6, (2 * d) / 3, "Middle leg", "mi", "Middle"],
      [(2 * d) / 3, (5 * d) / 6, "Final leg", "fi", "Final"],
      [(5 * d) / 6, d, "Last spurt", "ls", "Spurt"],
    ]
      .map(
        ([a, z, n, c, sh]) =>
          `<span class="cc-ph ${c}" style="left:${X(a)}%;width:${W(a, z)}%" title="${n} · ${Math.round(a)}–${Math.round(z)}m"><b><span class="lbf">${n}</span><span class="lbs">${sh}</span></b></span>`,
      )
      .join("");
    const secs = Array.from(
      { length: 24 },
      (_, i) =>
        `<span style="left:${((i * 100) / 24).toFixed(3)}%;width:${(100 / 24).toFixed(3)}%">${i + 1}</span>`,
    ).join("");
    // skills: barra do tamanho do tempo ativa (do início ao fim), em faixas para não sobrepor;
    // o nome fica dentro se couber, senão logo depois da barra. Instantâneas (cura, custo de
    // HP): um traço. Debuffs recebidos ficam num bloco próprio, em vermelho.
    const CW = narrow() ? 320 : 1060;
    const pack = (list) => {
      const lanes = [];
      const html = list
        .slice()
        .sort((a, b) => a.a - b.a)
        .map((k) => {
          const x = P(k.a);
          const bw = k.tick ? 0.5 : Math.max(0.6, P(k.z) - x);
          // largura do nome em % do gráfico (≈6,3px por letra na fonte de 11px)
          const tw = Math.min(
            75,
            ((k.name.length * (CW < 400 ? 7 : 6.3) + 12) / CW) * 100,
          );
          const inside = !k.tick && tw <= bw;
          // perto da chegada o nome não cabe depois da barra: vai antes dela
          const lf = !inside && x + bw + tw + 0.4 > 100;
          const span = inside ? bw : bw + tw + 0.4;
          const x0 = lf ? Math.max(0, x - tw - 0.4) : x;
          const span2 = lf ? x + bw - x0 : Math.min(100 - x, span);
          let lane = lanes.findIndex((end) => x0 >= end);
          if (lane < 0) lane = lanes.length;
          lanes[lane] = x0 + span2 + 0.3;
          const when =
            Math.round(k.z) > Math.round(k.a)
              ? `${Math.round(k.a)}–${Math.round(k.z)}m`
              : `${Math.round(k.a)}m`;
          return `<button type="button" class="cc-sk ${inside ? "in" : lf ? "out lf" : "out"} ${k.cls || ""} ${k.idle ? "idle" : ""} ${k.tick ? "tick" : ""} ${k.neg ? "neg" : ""}" data-skid="${k.id}" data-a="${Math.round(k.a)}" data-z="${Math.round(k.z)}" style="left:${x0.toFixed(2)}%;top:${lane * 22}px;width:${span2.toFixed(2)}%;--bw:${((bw / span2) * 100).toFixed(1)}%" title="${esc(k.name)} · ${when}${k.tip ? ` · ${esc(k.tip)}` : ""}"><i></i><span>${esc(k.name)}</span></button>`;
        })
        .join("");
      return html
        ? `<div class="cc-row cc-skills" style="height:${lanes.length * 22}px">${html}</div>`
        : "";
    };
    // Umalator: caixinhas dentro do gráfico, logo abaixo das faixas da pista, todas as builds
    // juntas (cor = build). A caixa vai do início ao fim; o nome é cortado com "…".
    const strip = (list) => {
      const lanes = [];
      const minW = (40 / CW) * 100;
      const html = list
        .slice()
        .sort((a, b) => a.a - b.a)
        .map((k) => {
          const x = P(k.a);
          const w = Math.min(100 - x, Math.max(minW, P(k.z) - x));
          const x0 = Math.min(x, 100 - w);
          let lane = lanes.findIndex((end) => x0 >= end);
          if (lane < 0) lane = lanes.length;
          lanes[lane] = x0 + w + 0.2;
          const when =
            Math.round(k.z) > Math.round(k.a)
              ? `${Math.round(k.a)}–${Math.round(k.z)}m`
              : `${Math.round(k.a)}m`;
          return `<button type="button" class="cc-box ${k.cls || ""} ${k.idle ? "idle" : ""} ${k.neg ? "neg" : ""} ${k.pinned ? "pinned" : ""}" ${k.drag ? 'data-drag="1"' : ""} data-skid="${k.id}" data-a="${Math.round(k.a)}" data-z="${Math.round(k.z)}" style="left:${x0.toFixed(2)}%;top:${lane * 17}px;width:${w.toFixed(2)}%" title="${esc(k.name)} · ${when}${k.tip ? ` · ${esc(k.tip)}` : ""}">${esc(k.name)}</button>`;
        })
        .join("");
      return html
        ? `<div class="cc-row cc-strip" style="height:${lanes.length * 17}px">${html}</div>`
        : "";
    };
    const inline = !!opt.inline;
    const inl = inline
      ? strip(
          (opt.groups || []).flatMap((g) =>
            g.items.map((k) => ({ ...k, cls: g.cls || k.cls })),
          ),
        )
      : "";
    // grupos de skills, um por build (cada um numa cor só, a mesma da linha de velocidade)
    const groups = (
      opt.groups || [
        { items: opt.skills || [], passives: opt.passives || [] },
        ...(opt.debuffs && opt.debuffs.length
          ? [{ label: "Debuffs received", items: opt.debuffs }]
          : []),
      ]
    )
      .map((g) => {
        const rows = inline
          ? ""
          : pack(g.items.map((k) => ({ ...k, cls: g.cls || k.cls })));
        const pas = (g.passives || [])
          .map(
            (k) =>
              `<button type="button" class="cc-pas" data-skid="${k.id}" data-a="0" data-z="${d}" title="Always on (stat bonus from the start)">${esc(k.name)}</button>`,
          )
          .join("");
        if (!rows && !pas) return "";
        return `<div class="cc-grp ${g.cls || ""}">${g.label ? `<div class="cc-sub"><span class="lg ${g.lg || ""}"></span>${esc(g.label)}</div>` : ""}${pas ? `<div class="cc-pass"><small>Always on</small>${pas}</div>` : ""}${rows}</div>`;
      })
      .join("");

    const bands = `<div class="cc-row cc-band">${slopes}</div>
      <div class="cc-row cc-band">${segs}</div>
      <div class="cc-row cc-band">${ph}<span class="cc-pk" style="left:${X((5 * d) / 12)}%" title="Position keep ends"></span></div>`;
    const step = d > 2600 ? 400 : 200;
    const ticks = [];
    for (let m = 0; m <= d; m += step)
      ticks.push(
        `<span style="left:${X(m)}%">${m.toLocaleString("en")}</span>`,
      );
    const hasV = !!(opt.speed && opt.speed.length);
    // dados para a linha que segue o mouse: metragem, velocidade e HP de cada build
    const series = (opt.speed || []).map((x, i) => {
      const h = (opt.hp || [])[i];
      return {
        c: x.cls,
        p: x.pts.map(([m, v], j) => [m, v, h && h.pts[j] ? h.pts[j][1] : null]),
      };
    });
    return `<div class="cc ${hasV ? "cc-race" : "cc-plain"}" data-d="${d}" ${series.length ? `data-series='${esc(JSON.stringify(series))}'` : ""}>
      <i class="cc-cur" hidden></i><div class="cc-tip" hidden></div>
      ${hasV ? `<div class="cc-ov"><div class="cc-hl" hidden><b></b></div></div>` : ""}
      <div class="cc-row cc-top">
        ${hasV ? `<div class="cc-y">${yTicks}</div>` : '<span class="cc-lab">Elev.</span>'}
        ${opt.hp ? `<div class="cc-y2">${hpTicks}</div>` : ""}
        <svg viewBox="0 0 100 ${CH}" preserveAspectRatio="none" aria-label="Elevation, speed and HP">
          <path d="${elevPath}" class="cc-elev"/>
          <rect x="0" y="${LT - (inside ? 1.2 : 4)}" width="100" height="${inside ? 1.2 : 4}" class="cc-elevb"/>
          ${hpLines}
          ${lines}
        </svg>
        ${opt.hp ? hpNotes : ""}

        ${inside ? `<div class="cc-bands">${bands}</div>` : ""}
      </div>
      ${inside ? "" : bands}
      ${inl}
      <div class="cc-row cc-secs">${secs}</div>
      <div class="cc-row cc-x">${ticks.join("")}</div>
      ${groups}
    </div>`;
  }

  /** Página inicial do PvP: dados da pista, condições, mapa do GameTora e o gráfico. */
  /** Skills da pista (brancas, ○): as que dependem da pista, do clima, da estação ou do terreno. */
  function courseSkillIds(cm) {
    const cd = courseData(cm);
    if (!cd || !window.CMRace || !window.CMRace.courseSkills) return null;
    const W = { Sunny: 1, Cloudy: 2, Rain: 3, Snow: 4 };
    const S = { Spring: 1, Summer: 2, Autumn: 3, Winter: 4 };
    const ids = window.CMRace.courseSkills(
      String(cd[8]),
      Math.max(0, ["Firm", "Good", "Soft", "Heavy"].indexOf(groundOf(cm))),
      W[cm.we] || 1,
      S[cm.se] || 1,
    ).map(Number);
    // uma por grupo, a branca (○ quando existe); sem as negativas (×)
    const best = new Map();
    for (const id of ids) {
      const x = SKILLS[id];
      if (!x || x[1] !== 1 || /×$/.test(x[0])) continue;
      // sem as que só atrapalham (as roxas, como ♡ 3D Nail Art: −Speed em pista Firm)
      const eng = window.CMRace.skill(String(id));
      const effs = eng ? eng.alternatives.flatMap((a) => a.effects) : [];
      if (effs.length && effs.every((e) => e.modifier < 0)) continue;
      const g = Math.floor(id / 10);
      const cur = best.get(g);
      if (!cur || (id % 10 === 2 && cur % 10 !== 2)) best.set(g, id);
    }
    return [...best.values()].sort(byGameOrder);
  }
  function courseSkillsHtml(cm) {
    const ids = courseSkillIds(cm);
    if (!ids) {
      // o motor chega depois: preenche quando carregar
      loadRaceEngine().then(() => {
        const box = document.getElementById(`ovsk-${cm.id}`);
        if (box) box.outerHTML = courseSkillsHtml(cm);
      });
      return `<div class="ovsk" id="ovsk-${esc(cm.id)}"><div class="label">Course skills</div><p class="muted">Loading…</p></div>`;
    }
    const info = window.CM_SKILL_INFO || {};
    return `<div class="ovsk" id="ovsk-${esc(cm.id)}"><div class="label">Course skills</div>${
      ids.length
        ? `<div class="ovchips">${ids
            .map(
              (id) =>
                `<span class="skill ${skillClass(id)}" title="${esc((info[id] || [])[1] || "")}">${skillIcon(id)}${esc(SKILLS[id][0])}</span>`,
            )
            .join("")}</div>`
        : '<p class="muted">No skills tied to this course.</p>'
    }</div>`;
  }

  function courseOverviewHtml(cm) {
    const cd = courseData(cm);
    const d = cm.m;
    // dados da pista: lista compacta (rótulo · valor)
    const fact = (k, v, html = false) =>
      v
        ? `<div class="ovf"><dt>${k}</dt><dd>${html ? v : esc(String(v))}</dd></div>`
        : "";
    let extra = "";
    if (cd && d) {
      const lastSt = cd[6].length ? cd[6][cd[6].length - 1] : null;
      const ups = cd[7].filter((x) => x[2] > 0).length;
      const downs = cd[7].filter((x) => x[2] < 0).length;
      extra =
        fact("Corners", cd[5].length) +
        fact("Final straight", lastSt ? `${lastSt[1] - lastSt[0]}m` : "") +
        fact("Slopes", `${ups} up · ${downs} down`) +
        fact("Position keep ends", `${Math.round((5 * d) / 12)}m`) +
        fact("Spurt starts", `${Math.round((2 * d) / 3)}m`);
    }
    // datas de cada fase (CM): oficiais ou estimadas pelo calendário
    const ph = pvpPhases(cm.id);
    const now = ph && L.phaseNow(ph.phases);
    const sched = ph
      ? `<div class="cosched"><div class="label">Schedule${ph.est ? " · estimated" : ""}</div><div class="osteps">${ph.phases
          .map((p) => {
            const done = new Date() >= L.phaseOpen(p.to);
            return `<div class="ost ${now === p ? "now" : done ? "done" : ""}"><small>${p.k}${now === p ? " · now" : ""}</small><b>${phaseWhen(p.from)}</b></div>`;
          })
          .join("")}</div></div>`
      : "";
    const slug = (cm.tr || "")
      .toLowerCase()
      .replace(/ /g, "_")
      .replace("oi", "ooi");
    return `<section class="panel covw">
      ${sched}
      <div class="ovgrid">
        <div><div class="label">Course</div><dl class="ovfacts">
          ${fact("Track", cm.tr)}${fact("Distance", d ? `${d}m · ${distOf(cm)}` : distOf(cm))}${fact("Surface", cm.su)}${fact("Direction", cm.dir)}
          ${cm.se ? fact("Season", `<span class="cnd">${condHtml(cm.se)}</span>`, true) : ""}${cm.we ? fact("Weather", `<span class="cnd">${condHtml(cm.we)}</span>`, true) : ""}${fact("Ground", cm.gr)}${extra}
        </dl></div>
        ${cd ? courseSkillsHtml(cm) : ""}
      </div>
      ${
        cd
          ? `<figure class="coimg"><a href="https://gametora.com/umamusume/racetracks/${esc(slug)}" target="_blank" rel="noopener"><img src="${COURSE_IMG(cd)}" alt="Map of ${esc(cm.tr)} ${d}m" loading="lazy" data-alt="https://media.gametora.com/umamusume/racetrack/simple/en/${cd[9]}/${cd[8]}.png" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}else this.closest('figure').hidden=true"></a><figcaption class="muted">Course map: GameTora</figcaption></figure>
      ${courseChartHtml(cm, cd)}`
          : `<p class="muted">No course map for ${esc(cm.tr || "this track")} yet.</p>`
      }
    </section>`;
  }

  /* linha que segue o mouse (ou o dedo) no gráfico, com a metragem e os valores ali */
  document.addEventListener("pointermove", (e) => {
    const cc = e.target.closest && e.target.closest(".cc");
    document.querySelectorAll(".cc-cur:not([hidden])").forEach((x) => {
      if (x.parentElement !== cc) {
        x.hidden = true;
        x.nextElementSibling.hidden = true;
      }
    });
    if (!cc) return;
    const svg = cc.querySelector(".cc-top svg");
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const c = cc.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    const cur = cc.querySelector(".cc-cur");
    const tip = cc.querySelector(".cc-tip");
    if (f < 0 || f > 1) {
      cur.hidden = tip.hidden = true;
      return;
    }
    const d = +cc.dataset.d;
    const m = f * d;
    const x = e.clientX - c.left;
    cur.style.left = `${x}px`;
    let rows = "";
    if (cc._series === undefined) {
      try {
        cc._series = JSON.parse(cc.dataset.series || "[]");
      } catch {
        cc._series = [];
      }
    }
    for (const s of cc._series) {
      const p = s.p;
      let j = p.findIndex(([pm]) => pm >= m);
      if (j < 0) j = p.length - 1;
      const a = p[Math.max(0, j - 1)],
        b = p[j];
      const t = b[0] > a[0] ? (m - a[0]) / (b[0] - a[0]) : 0;
      const v = a[1] + (b[1] - a[1]) * t;
      const hp = a[2] != null && b[2] != null ? a[2] + (b[2] - a[2]) * t : null;
      rows += `<div><span class="lg ${s.c.replace("cc-", "")}"></span>${v.toFixed(2)} m/s${hp != null ? ` · ${Math.max(0, Math.round(hp)).toLocaleString("en")} HP` : ""}</div>`;
    }
    tip.innerHTML = `<b>${Math.round(m).toLocaleString("en")}m</b>${rows}`;
    cur.hidden = tip.hidden = false;
    // a caixa fica do lado com mais espaço
    const right = x < c.width / 2;
    tip.style.left = right ? `${x + 8}px` : "";
    tip.style.right = right ? "" : `${c.width - x + 8}px`;
  });

  /* destaque de uma skill: faixa vertical do início ao fim dela no gráfico inteiro.
     Passar o mouse mostra; clicar fixa (clicar de novo, ou fora, solta). */
  function ccHighlight(cc, btn) {
    const hl = cc && cc.querySelector(".cc-hl");
    if (!hl) return;
    cc.querySelectorAll(".hl-on").forEach((x) => x.classList.remove("hl-on"));
    if (!btn) {
      hl.hidden = true;
      return;
    }
    const d = +cc.dataset.d;
    // da tabela ou do "Always on": a barra da mesma skill nesta build
    const bar = btn.dataset.a
      ? btn
      : cc.querySelector(`.cc-box[data-skid="${btn.dataset.skid}"]`) ||
        cc.querySelector(`.cc-grp .cc-sk[data-skid="${btn.dataset.skid}"]`) ||
        cc.querySelector(`.cc-grp [data-skid="${btn.dataset.skid}"][data-a]`);
    if (!bar) {
      hl.hidden = true;
      return;
    }
    const a = +bar.dataset.a,
      z = Math.max(+bar.dataset.z, a);
    const g = bar.closest(".cc-grp") || bar;
    hl.className = `cc-hl ${[...g.classList].filter((c) => /^b[12d]$/.test(c)).join(" ")}`;
    hl.style.left = `${(a / d) * 100}%`;
    hl.style.width = z > a ? `${((z - a) / d) * 100}%` : "0";
    hl.querySelector("b").textContent =
      z > a
        ? `${a.toLocaleString("en")}–${z.toLocaleString("en")}m`
        : `${a.toLocaleString("en")}m`;
    hl.hidden = false;
    bar.classList.add("hl-on");
  }
  const ccOf = (el) => {
    const rt = el.closest(".racetab, .tcmp");
    return (rt && rt.querySelector(".cc")) || el.closest(".cc");
  };
  document.addEventListener("pointerover", (e) => {
    const b = e.target.closest && e.target.closest("[data-skid]");
    if (!b || e.pointerType === "touch") return;
    const cc = ccOf(b);
    if (cc) ccHighlight(cc, b);
  });
  document.addEventListener("pointerout", (e) => {
    const b = e.target.closest && e.target.closest("[data-skid]");
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    const cc = ccOf(b);
    if (cc) ccHighlight(cc, cc._pin || null);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-skid]");
    const cc = b ? ccOf(b) : null;
    document.querySelectorAll(".cc").forEach((x) => {
      if (x._pin && x !== cc) {
        x._pin = null;
        ccHighlight(x, null);
      }
    });
    if (!cc) return;
    const same = cc._pin && cc._pin.dataset.skid === b.dataset.skid;
    cc._pin = same ? null : b;
    ccHighlight(cc, cc._pin);
  });

  /* ---------- aba Race: o que a build rende na pista do PvP ---------- */
  const COURSES = window.CM_COURSES || [];
  /** Dados da pista do PvP (curvas, retas, subidas), se o Umalator tiver. */
  function courseData(cm) {
    // Simulator: o traçado escolhido (id do curso)
    if (cm && cm.cid) return COURSES.find((c) => c[8] === cm.cid) || null;
    if (!cm || !cm.tr || !cm.m) return null;
    const su = cm.su === "Dirt" ? 2 : 1;
    const m = COURSES.filter(
      (c) => c[0] === cm.tr && c[1] === cm.m && c[2] === su,
    );
    // Kyoto 1600 tem dois traçados: o externo (3) é o das corridas grandes
    return m.find((c) => c[3] === 3) || m[0] || null;
  }
  let raceGround = null; // terreno escolhido na aba de um LoH (null = o do LoH)
  /** Terreno da corrida: o do CM/campeonato/Simulator; só no LoH dá para escolher. */
  const groundOf = (cm) =>
    !cm.sim && isLoh(cm.id || "") ? raceGround || cm.gr || "Firm" : cm.gr;
  const buildOfT = (t) => {
    const v = t && t.vet && vetById(t.vet);
    const b = v || (t && t.plan);
    return b && b.st.some(Boolean) ? b : null;
  };
  function raceInput(t, b, cm) {
    const dIdx = ["Sprint", "Mile", "Medium", "Long"].indexOf(distOf(cm));
    const sIdx = ["Turf", "Dirt"].indexOf(cm.su);
    return {
      dist: cm.m,
      surface: cm.su,
      ground: groundOf(cm),
      style: t.st,
      st: b.st,
      distApt: dIdx >= 0 ? b.apt[dIdx + 2] || 7 : 7,
      surfApt: sIdx >= 0 ? b.apt[sIdx] || 7 : 7,
      styleApt: b.apt[STYLE_APT[t.st] ?? 7] || 7,
      mood: L.MOODS[hpMood][1],
      slopes: (courseData(cm) || [])[7] || [],
      speedBonusStats: (courseData(cm) || [])[10] || [],
    };
  }

  /* motor de corrida do Umalator (raceengine.js, carregado só quando a aba abre) */
  let raceEngineP = null;
  const loadRaceEngine = () =>
    (raceEngineP ||= new Promise((res) => {
      if (window.CMRace) return res();
      const sc = document.createElement("script");
      sc.src = "raceengine.js";
      sc.onload = sc.onerror = () => res();
      document.head.append(sc);
    }));
  /* Simulações em Web Workers (raceworker.js), sem travar a tela: até 4 ao mesmo tempo,
     conforme os núcleos do aparelho. A fila dá prioridade às corridas (o gráfico) sobre o
     ganho de cada skill; pedidos de ganho de uma build que já mudou são descartados. Sem
     Worker, roda na própria página, um por vez. */
  const RACE_POOL = Math.max(
    1,
    Math.min(
      4,
      ((typeof navigator !== "undefined" && navigator.hardwareConcurrency) ||
        2) - 1,
    ),
  );
  const raceSlots = []; // { w, job }: um por Worker
  let raceNoWorker = typeof window.Worker !== "function";
  let racePageBusy = false; // sem Worker: o que roda na página
  const raceJobs = []; // { pri, fn, args, tag, res }
  let raceJobId = 0;
  let gainTag = ""; // build atual dos ganhos (os de outras builds saem da fila)
  let finderTag = ""; // idem, para a busca de skills para comprar
  function raceCall(fn, args, pri = 2, tag = "") {
    return new Promise((res) => {
      raceJobs.push({ pri, fn, args, tag, res });
      racePump();
    });
  }
  function raceSlot() {
    const free = raceSlots.find((s) => !s.job);
    if (free || raceNoWorker || raceSlots.length >= RACE_POOL) return free;
    try {
      const s = { w: new window.Worker("raceworker.js"), job: null };
      s.w.onmessage = (e) => {
        const job = s.job;
        s.job = null;
        if (e.data.err) console.error(e.data.err);
        if (job) job.res(e.data.err ? null : e.data.r);
        racePump();
      };
      s.w.onerror = (e) => {
        console.error(e.message || e);
        // sem Worker: os pedidos voltam para a fila e rodam na própria página
        raceNoWorker = true;
        raceSlots.forEach((x) => {
          if (x.job) raceJobs.push(x.job);
          x.job = null;
          x.w.terminate();
        });
        raceSlots.length = 0;
        racePump();
      };
      raceSlots.push(s);
      return s;
    } catch {
      raceNoWorker = true;
      return undefined;
    }
  }
  function raceNext() {
    // descarta ganhos de builds antigas
    for (let i = raceJobs.length; --i >= 0; )
      if (
        raceJobs[i].tag &&
        raceJobs[i].tag !==
          (raceJobs[i].tag.startsWith("f:") ? finderTag : gainTag)
      ) {
        raceJobs[i].res(undefined);
        raceJobs.splice(i, 1);
      }
    if (!raceJobs.length) return null;
    let k = 0;
    raceJobs.forEach((j, i) => {
      if (j.pri > raceJobs[k].pri) k = i;
    });
    return raceJobs.splice(k, 1)[0];
  }
  function racePump() {
    for (;;) {
      if (raceNoWorker) {
        if (racePageBusy) return;
        const job = raceNext();
        if (!job) return;
        racePageBusy = true;
        loadRaceEngine().then(() =>
          setTimeout(() => {
            let r = null;
            try {
              r = window.CMRace[job.fn](...job.args);
            } catch (e) {
              console.error(e);
            }
            racePageBusy = false;
            job.res(r);
            racePump();
          }, 0),
        );
        return;
      }
      const s = raceSlot();
      if (!s) {
        if (raceNoWorker) continue;
        return;
      }
      const job = raceNext();
      if (!job) return;
      s.job = job;
      s.w.postMessage({ id: ++raceJobId, fn: job.fn, args: job.args });
    }
  }
  // corridas por simulação (escolha da pessoa) e semente ("Rerun" sorteia outra)
  const RUN_OPTS = [200, 500, 1000, 2000];
  let raceRuns = 200;
  try {
    raceRuns = RUN_OPTS.includes(+localStorage.getItem("cmcomps:runs"))
      ? +localStorage.getItem("cmcomps:runs")
      : 200;
  } catch {
    /* sem localStorage */
  }
  let raceSeed = null;
  // debuffs recebidos (ids), separados por PvP / corrida do campeonato / Simulator
  let debuffStore = {};
  try {
    const sv = JSON.parse(localStorage.getItem("cmcomps:debuffs") || "null");
    // versão de um dia: uma lista só (fica no Simulator)
    debuffStore = Array.isArray(sv) ? { sim: sv } : sv || {};
  } catch {
    /* sem localStorage */
  }
  const debuffKey = (cm) => (cm.sim ? "sim" : cm.id || "");
  const debuffsOf = (cm) =>
    (debuffStore[debuffKey(cm)] || []).map(Number).filter((x) => x > 0);
  /** Para o motor: o mesmo debuff repetido vira "id#2", "id#3" (uma cópia por debuffer). */
  function debuffInput(list) {
    const seen = {};
    return list.map((id) => {
      seen[id] = (seen[id] || 0) + 1;
      return seen[id] > 1 ? `${id}#${seen[id]}` : String(id);
    });
  }
  function setDebuffs(cm, list) {
    if (list.length) debuffStore[debuffKey(cm)] = list;
    else delete debuffStore[debuffKey(cm)];
    try {
      localStorage.setItem("cmcomps:debuffs", JSON.stringify(debuffStore));
    } catch {
      /* sem localStorage */
    }
  }
  // troca de faixa: contar as skills de faixa como se a Uma estivesse sempre mudando de faixa
  let raceAssumeLane = false;
  // Front Runner: disputa pela ponta (spot struggle); desligada = correndo sozinha na ponta
  let raceStruggle = true;
  // dueling na reta final (o simulador não tem rivais: ligado = acontece assim que der)
  let raceDuel = false;
  // chance de a skill não ativar pela Wit (como no jogo); desligada = como o padrão do Umalator
  let raceWit = true;
  try {
    raceWit = localStorage.getItem("cmcomps:wit") !== "0";
  } catch {
    /* sem localStorage */
  }
  const raceCache = new Map(); // entrada (JSON) → resultado
  const raceQueue = new Map(); // entrada (JSON) → [abas esperando]
  // nível da única: guardado em cada Uma do time (t.ulv); sem escolha, o último usado
  let uniqueLv = 4;
  try {
    uniqueLv = +localStorage.getItem("cmcomps:uniquelv") || 4;
  } catch {
    /* sem localStorage */
  }
  const ulvOf = (t) => (t && t.ulv) || uniqueLv;
  /** A única da Uma (pelo nome da carta). */
  const uniqueOf = (t) => {
    const card = CARD_OF_NAME.get(t.n);
    return (
      (card &&
        ((window.CM_UNIQUE_SKILL || {})[card] ||
          UNIQUE_ID.get(UNIQUE_BY_CARD[card]))) ||
      null
    );
  };
  /* Skills presas num ponto da pista (arrastando a caixa no gráfico): Uma → { skill: metros }.
     Só nesta visita; o ponto tem que estar onde as condições fixas da skill podem valer. */
  const racePins = new WeakMap();
  // true (ou o redesenho pendente) enquanto uma caixa está sendo arrastada
  let raceHold = false;
  const pinsOf = (t) => (t && racePins.get(t)) || {};

  function setPin(t, id, m) {
    const p = { ...pinsOf(t) };
    if (m == null) delete p[id];
    else p[id] = Math.round(m);
    racePins.set(t, p);
  }
  /**
   * Skills de ponto sorteado ou que dependem das outras Umas (inclusive da posição no
   * pelotão, order e order_rate): essas dá para mover.
   */
  const PIN_RE =
    /_random|blocked_|near_lane_time|near_count|is_surrounded|change_order|is_overtake|overtake_target|is_move_lane|bashin_diff|distance_diff|\border(_rate\w*)?\b/;
  function canPin(id) {
    const e = window.CMRace && window.CMRace.skill(String(id));
    return !!e && e.alternatives.some((a) => PIN_RE.test(a.condition));
  }
  /** Trechos (metros) onde a skill pode ativar nesta pista, juntando as versões usadas. */
  function pinRanges(inp, id) {
    let chk = null;
    try {
      chk = window.CMRace.skillCheck(
        { ...inp, fixedAt: undefined },
        String(id),
      );
    } catch {
      chk = null;
    }
    if (!chk) return [];
    const isect = (A, B) =>
      A.flatMap(([a, b]) =>
        B.map(([c, e]) => [Math.max(a, c), Math.min(b, e)]).filter(
          ([x, y]) => y > x,
        ),
      );
    const out = [];
    for (const i of chk.used)
      for (const g of chk.alts[i].cond)
        if (g.every((x) => x.r))
          out.push(...g.reduce((acc, x) => isect(acc, x.r.at), [[0, 1e6]]));
    return out.sort((a, b) => a[0] - b[0]);
  }
  /** O ponto possível mais perto de m (ou null se a skill não pode ativar nesta pista). */
  function snapPin(inp, id, m) {
    const rs = pinRanges(inp, id);
    if (!rs.length) return null;
    let best = null;
    for (const [a, b] of rs) {
      const hi = Math.max(a, b - 10);
      const v = Math.min(Math.max(m, a), hi);
      if (best == null || Math.abs(v - m) < Math.abs(best - m)) best = v;
    }
    return best;
  }
  /** Entrada do motor: status, aptidões, estilo, pista, terreno, mood e skills. */
  function engineInput(t, b, cm) {
    const cd = courseData(cm);
    if (!cd) return null;
    const dIdx = ["Sprint", "Mile", "Medium", "Long"].indexOf(distOf(cm));
    const sIdx = ["Turf", "Dirt"].indexOf(cm.su);
    const L8 = (v) => L.APT_LETTERS[v || 7] || "A";
    const evo = evoOf(t);
    const ids = b.sk.map(([id0, , , ev]) =>
      ev && evo.get(id0) ? evo.get(id0) : id0,
    );
    const u = uniqueOf(t);
    if (u && !ids.includes(u)) ids.unshift(u);
    const WEATHER = {
      Sunny: 1,
      Cloudy: 2,
      Rain: 3,
      Rainy: 3,
      Snow: 4,
      Snowy: 4,
    };
    const SEASON = { Spring: 1, Summer: 2, Autumn: 3, Fall: 3, Winter: 4 };
    return {
      courseId: cd[8],
      weather: WEATHER[cm.we] || 1,
      season: SEASON[cm.se] || 1,
      ground: Math.max(
        0,
        ["Firm", "Good", "Soft", "Heavy"].indexOf(groundOf(cm)),
      ),
      mood: Math.round((L.MOODS[hpMood][1] - 1) / 0.02),
      style: t.st || "Pace Chaser",
      st: b.st.map((x) => +x || 1),
      distApt: L8(dIdx >= 0 ? b.apt[dIdx + 2] : 7),
      surfApt: L8(sIdx >= 0 ? b.apt[sIdx] : 7),
      styleApt: L8(b.apt[STYLE_APT[t.st] ?? 7]),
      skills: ids.map(String),
      uniqueLv: ulvOf(t),
      samples: raceRuns,
      ...(raceSeed ? { seed: raceSeed } : {}),
      ...(debuffsOf(cm).length ? { debuffs: debuffInput(debuffsOf(cm)) } : {}),
      ...(raceAssumeLane ? { assumeLane: true } : {}),
      ...(raceWit ? {} : { witChecks: false }),
      ...(raceStruggle ? {} : { spotStruggle: false }),
      ...(raceDuel ? { dueling: true } : {}),
      // LoH: sala de 12 (6 NPCs); o simulador geral fica com 9
      ...(!cm.sim && isLoh(cm.id || "") ? { numUmas: 12 } : {}),
      // colocações reais do estilo nas salas desse CM (replays importados)
      ...(!cm.sim && cm.id && posObsFor(cm.id, t.st || "Pace Chaser")
        ? { posObs: posObsFor(cm.id, t.st || "Pace Chaser") }
        : {}),
      ...pinsFor(t, ids),
    };
  }
  function pinsFor(t, ids) {
    const p = Object.entries(pinsOf(t)).filter(([id]) =>
      ids.map(String).includes(id),
    );
    return p.length ? { fixedAt: Object.fromEntries(p) } : {};
  }
  /** Resultado do motor para essa entrada; null enquanto calcula (redesenha a aba ao terminar). */
  function engineRun(inp, redraw) {
    const key = JSON.stringify(inp);
    if (raceCache.has(key)) return raceCache.get(key);
    if (raceQueue.has(key)) {
      raceQueue.get(key).push(redraw);
      return null;
    }
    raceQueue.set(key, [redraw]);
    // o motor também na página (efeitos e debuffs das skills): o resultado espera por ele
    Promise.all([raceCall("simulate", [inp], 2), loadRaceEngine()]).then(
      ([r]) => {
        raceCache.set(key, r || { error: true });
        const fns = raceQueue.get(key) || [];
        raceQueue.delete(key);
        fns.forEach((f) => f());
      },
    );
    return null;
  }
  // nomes dos efeitos do jogo (tipo → [nome, valor formatado])
  const EFFECT_NAMES = {
    1: ["Speed", (v) => `+${v}`],
    2: ["Stamina", (v) => `+${v}`],
    3: ["Power", (v) => `+${v}`],
    4: ["Guts", (v) => `+${v}`],
    5: ["Wit", (v) => `+${v}`],
    9: ["Recovery", (v) => `${v >= 0 ? "+" : ""}${+(v * 100).toFixed(2)}% HP`],
    10: ["Start delay", (v) => `×${v}`],
    13: ["Rushed time", (v) => `${v}s`],
    14: ["Start delay", (v) => `${v}s`],
    21: ["Current speed", (v) => `${v >= 0 ? "+" : ""}${v}m/s`],
    22: ["Current speed", (v) => `${v >= 0 ? "+" : ""}${v}m/s`],
    27: ["Target speed", (v) => `${v >= 0 ? "+" : ""}${v}m/s`],
    28: ["Lane change speed", (v) => `+${v}`],
    29: ["Rushed chance", (v) => `${v}%`],
    31: ["Acceleration", (v) => `${v >= 0 ? "+" : ""}${v}m/s²`],
    37: ["Activates gold skills", (v) => `${v}`],
    42: ["Evolved skill duration", (v) => `×${v}`],
  };
  /** Detalhes da skill (como no Umalator): condições, efeitos, duração e onde ativou. */
  function skillDetailHtml(id) {
    const R = window.CMRace;
    const def = R && (R.skill(String(id)) || R.skill(String(id - 800000)));
    const cm = pickerPvp;
    const d = (cm && cm.m) || 0;
    const last = [...raceCache.values()].pop();
    const lastKey = [...raceCache.keys()].pop();
    const inp = lastKey ? JSON.parse(lastKey) : null;
    const st = last && last.skills && last.skills[id];
    // única: os valores mudam com o nível (Unique Lv)
    const ulv =
      def && def.rarity >= 3 && def.rarity <= 5 && inp ? inp.uniqueLv || 1 : 1;
    // cada condição nesta pista e com esta Uma (✓ vale, ✗ nunca, ~ só na corrida, ? depende
    // das outras Umas) e qual versão da skill a corrida usa
    const realId = R && R.skill(String(id)) ? String(id) : String(id - 800000);
    let chk = null;
    try {
      chk = R && inp && R.skillCheck ? R.skillCheck(inp, realId) : null;
    } catch {
      chk = null;
    }
    const fmtAt = (at) =>
      at
        .slice(0, 3)
        .map(([a, b]) => (b - a <= 1 ? `${a}m` : `${a}–${b}m`))
        .join(", ") + (at.length > 3 ? "…" : "");
    const isect = (A, B) =>
      A.flatMap(([a, b]) =>
        B.map(([c, e]) => [Math.max(a, c), Math.min(b, e)]).filter(
          ([x, y]) => y > x,
        ),
      );
    const term = (t, r) => {
      if (!r) return `<code>${esc(t)}</code>`;
      const key = (/^[a-z_0-9]+/.exec(t) || [""])[0];
      const full = r.at.length === 1 && r.at[0][0] <= 0 && r.at[0][1] >= d;
      let cls = "ok";
      let sym = "✓";
      let tip = full ? "Always true here" : `True at ${fmtAt(r.at)}`;
      if (!r.at.length) {
        cls = "no";
        sym = "✗";
        tip = "Never true on this course with this Uma";
      } else if (SITUATIONS.some(([re]) => re.test(key))) {
        cls = "maybe";
        sym = "?";
        tip = "Depends on the other Umas (the simulator assumes it happens)";
      } else if (!r.fixed) {
        cls = "maybe";
        sym = "~";
        tip = "Checked during the race";
      } else if (/^(order|order_rate|popularity)$/.test(key))
        tip += ` (assuming the usual ${inp.style} position)`;
      return `<code class="ck ${cls}" title="${esc(tip)}">${sym} ${esc(t)}${cls === "ok" && !full ? ` <small>${fmtAt(r.at)}</small>` : ""}</code>`;
    };
    const cond = (c, groups) =>
      c
        .split("@")
        .map((alt, gi) => {
          const g = groups && groups[gi];
          const terms = alt
            .split("&")
            .map((x, ti) => term(x.trim(), g && g[ti] && g[ti].r))
            .join('<span class="amp">&amp;</span>');
          if (!g || g.some((x) => !x.r)) return terms;
          const at = g.reduce((acc, x) => isect(acc, x.r.at), [[0, d]]);
          return `${terms}<span class="ckat ${at.length ? "ok" : "no"}">${at.length ? `→ ${fmtAt(at)}` : "→ never"}</span>`;
        })
        .join('<div class="or">or</div>');
    const alts = def
      ? def.alternatives
          .map((a, i) => {
            const effs = a.effects
              .map((e) => {
                const [n, f] = EFFECT_NAMES[e.type] || [
                  `Effect ${e.type}`,
                  (v) => `${v}`,
                ];
                const v = e.modifier / 10000;
                const sc = ulv > 1 ? R.uniqueScale(e.type, ulv) : 1;
                return `<li>${n} <b>${f(+v.toFixed(4))}</b>${sc !== 1 ? ` <span class="muted">· at Lv ${ulv}</span> <b>${f(+(v * sc).toFixed(4))}</b>` : ""}${e.target !== 1 ? ' <small class="muted">(others)</small>' : ""}</li>`;
              })
              .join("");
            const base = a.baseDuration > 0 ? a.baseDuration / 10000 : 0;
            const ca = chk && chk.alts[i];
            const used = chk ? chk.used.includes(i) : null;
            // dá para valer aqui? (alguma combinação das condições tem um trecho da pista)
            const can = (groups) =>
              groups.some(
                (g) =>
                  g.every((x) => x.r) &&
                  g.reduce((acc, x) => isect(acc, x.r.at), [[0, d]]).length > 0,
              );
            const possible =
              ca && (!ca.pre.length || can(ca.pre)) && can(ca.cond);
            const head =
              used == null
                ? ""
                : used
                  ? st && st.alts && !st.alts[i]
                    ? '<div class="skver maybe">~ Can apply on this course · used in <b>0%</b> of races</div>'
                    : `<div class="skver ok">✓ Applies on this course${st && st.alts ? ` · used in <b>${Math.round(st.alts[i] * 100)}%</b> of races` : ""}</div>`
                  : possible && chk.used.length
                    ? '<div class="skver maybe">~ Can apply here too, depending on the race</div>'
                    : `<div class="skver no">✗ Doesn't apply on this course</div>`;
            return `<div class="${used === false ? "skoff" : ""}">${head}${a.precondition ? `<div class="sklab">Precondition</div><div class="skcond">${cond(a.precondition, ca && ca.pre)}</div>` : ""}
              <div class="sklab">Conditions</div><div class="skcond">${cond(a.condition, ca && ca.cond)}</div>
              <div class="sklab">Effects</div><ul class="skeff">${effs}</ul>
              ${base ? `<div class="skdur">Duration <b>${base}s</b> · on ${d}m <b>${+((base * d) / 1000).toFixed(2)}s</b></div>` : ""}</div>`;
          })
          .join('<hr class="skalt">')
      : '<p class="muted">No race data for this skill.</p>';
    const legOf = (m) =>
      m < d / 6
        ? "Opening leg"
        : m < (2 * d) / 3
          ? "Middle leg"
          : m < (5 * d) / 6
            ? "Final leg"
            : "Last spurt";
    const when = st
      ? st.rate
        ? `Activates in <b>${Math.round(st.rate * 100)}%</b> of races · usually at <b>${Math.round(st.at)}m</b>${st.end > st.at + 1 ? `–${Math.round(st.end)}m` : ""} <span class="muted">(${legOf(st.at)})</span>`
        : "Never activates on this course"
      : "";
    // números da corrida: tempo ativa de verdade, chance pela Wit e quanto vale
    const facts = [];
    if (st && st.rate && st.dur != null) {
      const full = def
        ? Math.max(
            ...def.alternatives.map((a) =>
              a.baseDuration > 0 ? ((a.baseDuration / 10000) * d) / 1000 : 0,
            ),
          )
        : 0;
      facts.push(
        `Active for <b>${st.dur.toFixed(1)}s</b> on average${full > st.dur + 0.05 ? ` <span class="muted">of ${+full.toFixed(2)}s</span>` : ""}${st.cut >= 0.01 ? ` · cut short by the finish in <b>${Math.round(st.cut * 100)}%</b>` : ""}`,
      );
    }
    if (def && last && last.witChance != null)
      facts.push(
        def.wisdomCheck
          ? `Wit check <b>${Math.round(last.witChance * 100)}%</b>`
          : "No Wit check",
      );
    const g = gainCache.get(gainTag + "|" + id);
    if (g) {
      const cost = SKILLS[id] ? SKILLS[id][3] || 0 : 0;
      facts.push(
        `Worth <b>${g.mean > 0.005 ? "+" : ""}${g.mean.toFixed(2)}</b> lengths${cost ? ` · ${((g.mean / cost) * 100).toFixed(2)} per 100 SP` : ""} <span class="muted">(${g.min.toFixed(2)} to ${g.max.toFixed(2)})</span>`,
      );
    }
    if (st && st.twice != null)
      facts.push(
        st.twice
          ? `Activates again in <b>${Math.round(st.twice * 100)}%</b> of races${st.at2 != null ? ` · usually at <b>${Math.round(st.at2)}m</b>` : ""}`
          : `Never activates twice here`,
      );
    if (chk && chk.used.length > 1)
      facts.push(
        '<span class="muted">Either version can activate, depending on the race</span>',
      );
    if (def && def.jp) facts.push('<span class="rjp">JP values</span>');
    return `<div class="skhead"><span class="skill ${skillClass(id)}">${skillIcon(id)}${esc(skillName(id))}</span><small class="muted">ID ${id}</small><button type="button" class="x" data-skclose aria-label="Close">×</button></div>
      ${when ? `<p class="skwhen">${when}</p>` : ""}
      ${facts.length ? `<ul class="skfacts">${facts.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
      ${alts}`;
  }
  const gainCache = new Map(); // entrada + skill → ganho em corpos
  const gainPending = new Set(); // ganhos na fila
  /** Ganho de cada skill (corpos); calcula aos poucos, uma skill por vez, e redesenha. */
  function gainsOf(inp, redraw, debuffsOnly = false) {
    const n = Math.max(300, Math.min(500, inp.samples / 2));
    // debuffs: "d:<id>" = quanto aquele custa; "d:*" = todos juntos
    const jobs = [
      ...(debuffsOnly ? [] : inp.skills).map((id) => [
        id,
        "skillGain",
        [inp, id, n],
      ]),
      // um por debuff (as cópias "id#2" entram no custo do original)
      ...(inp.debuffs || [])
        .filter((id) => !String(id).includes("#"))
        .map((id) => ["d:" + id, "debuffGain", [inp, id, n]]),
      ...((inp.debuffs || []).length > 1
        ? [["d:*", "debuffGain", [inp, null, n]]]
        : []),
    ];
    const key = JSON.stringify(inp);
    // só os debuffs (Uma B): poucos, e sem tirar da fila os ganhos da Uma A
    if (!debuffsOnly) gainTag = key;
    const out = {};
    const todo = [];
    for (const [id, fn, args] of jobs) {
      const k = key + "|" + id;
      if (gainCache.has(k)) out[id] = gainCache.get(k);
      else if (!gainPending.has(k)) todo.push([k, fn, args]);
    }
    for (const [k, fn, args] of todo) {
      gainPending.add(k);
      raceCall(fn, args, 1, debuffsOnly ? "" : key).then((g) => {
        gainPending.delete(k);
        if (g === undefined) return; // build mudou: descartado
        gainCache.set(k, g);
        // redesenha quando os ganhos desta build acabam
        if (![...gainPending].some((x) => x.startsWith(key + "|"))) redraw();
      });
    }
    return out;
  }
  /**
   * Como a skill aparece no gráfico: passiva (bônus de status a corrida toda), instantânea
   * (cura, custo de HP) ou com duração; e o custo para a própria Uma (HP ou velocidade).
   */
  function skillKind(id, courseId) {
    const R = window.CMRace;
    const def = R && (R.skill(String(id)) || R.skill(String(id - 800000)));
    // versões só de outra pista não valem aqui; se há uma desta pista, o jogo usa ela
    const track = courseId && R.trackOf ? R.trackOf(+courseId) : 0;
    const trackOfAlt = (a) => {
      const m = /track_id==(\d+)/.exec(a.condition || "");
      return m ? +m[1] : 0;
    };
    let alts = def ? def.alternatives : [];
    if (track) {
      alts = alts.filter((a) => !trackOfAlt(a) || trackOfAlt(a) === track);
      const here = alts.filter((a) => trackOfAlt(a) === track);
      if (here.length) alts = here;
    }
    const effs = alts.flatMap((a) => a.effects);
    const own = effs.filter((e) => e.target === 1);
    const passive =
      own.length > 0 && own.every((e) => e.type >= 1 && e.type <= 5);
    const timed =
      def &&
      def.alternatives.some(
        (a) =>
          a.baseDuration > 0 &&
          a.effects.some((e) => [21, 22, 27, 28, 31].includes(e.type)),
      );
    const cost = [];
    for (const e of own) {
      if (e.modifier >= 0) continue;
      if (e.type === 9) cost.push(`${+(e.modifier / 100).toFixed(1)}% HP`);
      else if (e.type === 21 || e.type === 22 || e.type === 27)
        cost.push(`${+(e.modifier / 10000).toFixed(2)} m/s`);
      else if (e.type === 31)
        cost.push(`${+(e.modifier / 10000).toFixed(2)} accel`);
    }
    // só troca de faixa (28) ou posição (35): não muda a curva de velocidade
    const lane =
      own.length > 0 && own.every((e) => e.type === 28 || e.type === 35);
    return {
      passive,
      lane,
      tick: !timed,
      cost: [...new Set(cost)].join(" · "),
    };
  }
  /** Mood com o selo do jogo (img/moods.webp: Awful em cima … Great embaixo). */
  const moodIcon = (i) =>
    `<i class="moodimg" style="background-position:0 ${((4 - i) * 100) / 4}%" role="img" aria-label="${esc(L.MOODS[i][0])}"></i>`;
  let raceView = "typical"; // corrida mostrada no gráfico
  let raceDiff = true; // compare: no gráfico, só as skills que mudam entre as builds
  const fmtTime = (s, dec = 1) =>
    `${Math.floor(s / 60)}:${(s % 60).toFixed(dec).padStart(3 + dec, "0")}`;
  let raceT = null; // Uma da aba Race aberta
  function raceTabHtml(t) {
    const cm = pickerPvp;
    const b = buildOfT(t);
    // já aqui: simulações ainda na fila de outra Uma não redesenham esta aba
    raceT = t;
    if (!cm || !cm.m) return "";
    if (!b)
      return cm.sim
        ? '<div class="racetab rempty"><p class="muted">Fill in the stats to run the race.</p></div>'
        : `<div class="racetab rempty"><p class="muted">Link a veteran or plan a build to test it on this course.</p><button type="button" class="btn primary" data-goplan>Plan a build</button></div>`;
    const cd = courseData(cm);
    const sim = !!cm.sim; // Simulator: pista e condições vêm do painel da página
    const redraw = () => {
      // arrastando uma skill no gráfico: redesenha só quando soltar
      if (raceHold) {
        raceHold = redraw;
        return;
      }
      const w = document.querySelector('.ctab[data-tab="race"]:not([hidden])');
      if (w && raceT === t) setRaceHtml(w, raceTabHtml(t));
    };
    if (!window.CM_SKILL_INFO) loadSkillInfo().then(redraw);
    // contas diretas das fórmulas (velocidade do spurt, aceleração, Guts, Wit)
    const f = L.raceSim(raceInput(t, b, cm));
    const inp = engineInput(t, b, cm);
    const r = inp && engineRun(inp, redraw);
    // Uma B (aba Skills & Stats): a outra Uma do gráfico; vazia, não entra
    let o = null,
      of = null,
      oInp = null,
      oRt = null;
    const ub = umaB(t);
    const bB = ub && ub.n ? buildOfT(ub) : null;
    if (bB) {
      of = L.raceSim(raceInput(ub, bB, cm));
      oInp = engineInput(ub, bB, cm);
      o = oInp && engineRun(oInp, redraw);
      oRt = ratingTotal(ub, bB);
    }
    if (o && o.error) o = null;
    const extras = [];
    const cmpName = `Uma B${ub && ub.n ? ` · ${ub.n}` : ""}`;
    const rateCell = (v) =>
      v
        ? `<span class="rrate">${rankIcon(L.rankOf(v).rank)}${v.toLocaleString("en")}</span>`
        : "–";
    const grounds = ["Firm", "Good", "Soft", "Heavy"];
    const head = `<div class="rhead">
        <label>Mood ${gameSelect(
          "data-mood",
          L.MOODS.map(([n], i) => ({ v: i, label: n, html: moodIcon(i) })),
          hpMood,
          "Mood",
        )}</label>
        ${!sim && isLoh(cm.id || "") ? `<label>Ground <select data-ground>${grounds.map((g) => `<option ${groundOf(cm) === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>` : ""}
        <label>Unique Lv <select data-ulv>${[1, 2, 3, 4, 5, 6].map((n) => `<option ${n === ulvOf(t) ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        ${inp && inp.skills.some((id) => skillKind(+id).lane) ? `<label title="Lane skills only give speed while moving sideways. Off: only the moves the simulator can see (Dodging Danger out and back in). On: as if always moving while the skill lasts (the most it can give).">Lane moves <select data-rlane><option value="" ${raceAssumeLane ? "" : "selected"}>Simulated</option><option value="1" ${raceAssumeLane ? "selected" : ""}>Always (max)</option></select></label>` : ""}
        ${inp && (inp.style === "Front Runner" || inp.style === "Runaway") ? `<label title="On: another Front Runner fights for the lead early on (costs HP). Off: she leads alone.">Spot struggle <select data-rstruggle class="rwit ${raceStruggle ? "on" : "off"}"><option value="1" ${raceStruggle ? "selected" : ""}>On</option><option value="" ${raceStruggle ? "" : "selected"}>Off</option></select></label>` : ""}
        <label title="On: a rival stays alongside on the final straight, so she duels as soon as she can (needs 15% HP; speed and acceleration from Guts). Off: no duel.">Dueling <select data-rduel class="rwit ${raceDuel ? "on" : "off"}"><option value="1" ${raceDuel ? "selected" : ""}>On</option><option value="" ${raceDuel ? "" : "selected"}>Off</option></select></label>
        <label title="On: skills can fail to activate depending on Wit, like in the game. Off: they always activate (Umalator's default).">Wit checks <select data-rwit class="rwit ${raceWit ? "on" : "off"}"><option value="1" ${raceWit ? "selected" : ""}>On</option><option value="" ${raceWit ? "" : "selected"}>Off</option></select></label>
        <label>Runs <select data-runs>${RUN_OPTS.map((n) => `<option ${n === raceRuns ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <button type="button" class="btn sm" data-rerun title="Run again with new random races (pinned skills go back to random)">↻ Rerun</button>
        ${sim ? "" : '<button type="button" class="btn sm" data-tosim title="Open in Simulator">Simulator ↗</button>'}
      </div>${debuffBarHtml(r, r && !r.error ? gainsOf(inp, redraw) : {}, o && !o.error && oInp.debuffs ? gainsOf(oInp, redraw, true) : null)}`;
    if (!cd)
      return `<div class="racetab">${head}<p class="muted">No course data for ${esc(cm.tr || "this track")} yet.</p></div>`;
    if (!r || (bB && !o && raceQueue.size))
      return `<div class="racetab">${head}<p class="muted rwait">Running ${raceRuns.toLocaleString("en")} races…</p></div>`;
    if (r.error)
      return `<div class="racetab">${head}<p class="muted">The race engine could not run this build.</p></div>`;
    // comparação: quem chega na frente (em corpos, mesmas corridas sorteadas) e o resumo lado a lado
    let cmpBox = "";
    if (o && o.finish && r.finish) {
      // corpos de vantagem da Uma A em cada corrida (as mesmas corridas sorteadas)
      const n = Math.min(o.finish.length, r.finish.length);
      const diffs = [];
      for (let i = 0; i < n; i++)
        diffs.push(((o.finish[i][0] - r.finish[i][0]) * r.finish[i][1]) / 2.5);
      const len = diffs.reduce((a, v) => a + v, 0) / n;
      const sorted = diffs.slice().sort((a, v) => a - v);
      const med =
        n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      // do ponto de vista da Uma B (positivo = B na frente), como o título
      const sgn = (v) =>
        Math.abs(v) < 0.005
          ? "0.00"
          : `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`;
      const lead = len >= 0 ? "Uma A" : "Uma B";
      const pov = len >= 0 ? 1 : -1;
      const pctS = (x) => `${Math.round(x.fullSpurt * 100)}%`;
      const lenVs = (x) => {
        const m = Math.min(x.finish.length, r.finish.length);
        let s2 = 0;
        for (let i = 0; i < m; i++)
          s2 += ((x.finish[i][0] - r.finish[i][0]) * r.finish[i][1]) / 2.5;
        return s2 / m;
      };
      const xs = extras.filter((e) => e.r.finish);
      const lenL = (v) =>
        Math.abs(v) < 0.05
          ? "same"
          : `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`;
      const row = (k, a, z, more = []) =>
        `<tr><th>${k}</th><td class="num">${a}</td><td class="num">${z}</td>${more.map((v) => `<td class="num">${v}</td>`).join("")}</tr>`;
      cmpBox = `<div class="rcmp">
        <p class="rcmpL ${Math.abs(len) >= 0.05 ? (len > 0 ? "a" : "b") : ""}">${Math.abs(len) < 0.05 ? "Same finish" : `${lead} finishes <b>${Math.abs(len).toFixed(2)}</b> lengths ahead`}</p>
        <p class="rcmpD muted">Median ${sgn(med * pov)} · range ${sgn(sorted[pov > 0 ? 0 : n - 1] * pov)} to ${sgn(sorted[pov > 0 ? n - 1 : 0] * pov)} lengths for ${lead}</p>
        <div class="rcmpw"><table><thead><tr><th></th><th><span class="lg v1"></span>Uma A</th><th><span class="lg v2"></span>${esc(cmpName)}</th>${xs.map((e, i) => `<th><span class="lg c${i + 2}"></span>${esc(e.label)}</th>`).join("")}</tr></thead><tbody>
          ${
            xs.length
              ? row(
                  "Lengths vs this build",
                  "",
                  lenL(-len),
                  xs.map((e) => lenL(-lenVs(e.r))),
                )
              : ""
          }
          ${row(
            "Time",
            fmtTime(r.time.median, 2),
            fmtTime(o.time.median, 2),
            xs.map((e) => fmtTime(e.r.time.median, 2)),
          )}
          ${row(
            "Full spurt",
            pctS(r),
            pctS(o),
            xs.map((e) => pctS(e.r)),
          )}
          ${row(
            "HP left",
            Math.round(r.balance.median),
            Math.round(o.balance.median),
            xs.map((e) => Math.round(e.r.balance.median)),
          )}
          ${row(
            "Spurt speed",
            `${f.spurt} m/s`,
            `${of.spurt} m/s`,
            xs.map((e) => `${e.f.spurt} m/s`),
          )}
          ${row(
            "To top speed",
            `${r.toTop.toFixed(1)}s`,
            `${o.toTop.toFixed(1)}s`,
            xs.map((e) => `${e.r.toTop.toFixed(1)}s`),
          )}
          ${row(
            "Skill activation",
            `${f.skillChance}%`,
            `${of.skillChance}%`,
            xs.map((e) => `${e.f.skillChance}%`),
          )}
          ${row(
            "Rating",
            rateCell(ratingTotal(t, b)),
            rateCell(oRt),
            xs.map((e) => rateCell(e.rt)),
          )}
          ${row(
            "Rushed",
            `${Math.round(r.rushed * 100)}%`,
            `${Math.round(o.rushed * 100)}%`,
            xs.map((e) => `${Math.round(e.r.rushed * 100)}%`),
          )}
          ${
            raceDuel && r.dueling != null && o.dueling != null
              ? row(
                  "Dueling",
                  `${Math.round(r.dueling * 100)}%`,
                  `${Math.round(o.dueling * 100)}%`,
                )
              : ""
          }
          ${row(
            "Stamina for 95%",
            r.staminaFor[95] != null
              ? r.staminaFor[95].toLocaleString("en")
              : "–",
            o.staminaFor && o.staminaFor[95] != null
              ? o.staminaFor[95].toLocaleString("en")
              : "–",
          )}
        </tbody></table></div></div>`;
    }
    const copyEd = "";
    const bal = Math.round(r.balance.median);
    const ok = bal >= 0;
    const full = Math.round(r.fullSpurt * 100);
    // resumo: só o que importa (velocidade do spurt e HP); o resto aparece no gráfico
    const stats = `<div class="rsimsum">
      <span><small>Spurt speed</small><b class="num">${f.spurt}</b> m/s</span>
      <span><small>HP left</small><b class="num ${ok ? "ok" : "bad"}">${ok ? "+" : ""}${bal.toLocaleString("en")}</b> <small class="muted">full spurt ${full}% · ${r.staminaFor[95].toLocaleString("en")} Stamina for 95%</small></span>
      <span><small>Time</small><b class="num">${fmtTime(r.time.median)}</b>${r.rushed >= 0.005 ? ` <small class="muted">${Math.round(r.rushed * 100)}% rushed</small>` : ""}${raceDuel && r.dueling != null ? ` <small class="muted">${Math.round(r.dueling * 100)}% dueling</small>` : ""}</span>
    </div>`;
    // gráfico: uma corrida típica (tempo mediano) e onde cada skill costuma ativar
    const view = (x) => x.races[raceView] || x.races.typical;
    const speedPts = (x) => view(x).curve.map(([m, , vv]) => [m, vv]);
    const hpPts = (x) => view(x).curve.map(([m, hp]) => [m, hp]);
    const vr0 = view(r);
    const zeroAt = (vr0.curve.find(([m, hp]) => m > 10 && hp <= 0) || [])[0];
    const hpMarks = {
      check: [(2 * cm.m) / 3, vr0.check],
      zero: zeroAt ?? null,
    };
    const ids = inp.skills.map(Number);
    // skills de uma build no gráfico: onde ativou na corrida mostrada (se não ativou nela,
    // o ponto mais comum); passivas à parte; debuffs recebidos num grupo próprio
    const skillGroup = (res, sk, dbs) => {
      const typ = new Map(
        view(res).acts.map(([id, a, z]) => [String(id), [a, z]]),
      );
      const item = (id, key, s) => {
        const at = typ.get(key) || [s.at, s.end];
        const kd = skillKind(id, inp && inp.courseId);
        return {
          id,
          name: skillName(id),
          a: at[0],
          z: at[1],
          drag: res === r && !key.startsWith("d:") && canPin(id),
          pinned: res === r && pinsOf(t)[id] != null,
          idle: !typ.has(key),
          tick: kd.tick,
          neg: key.startsWith("d:") || !!kd.cost,
          tip: [
            `activates in ${Math.round(s.rate * 100)}% of races`,
            kd.cost,
            res === r &&
              !key.startsWith("d:") &&
              canPin(id) &&
              "drag to move it",
          ]
            .filter(Boolean)
            .join(" · "),
        };
      };
      const passives = sk
        .filter(
          (id) =>
            res.skills[id] && res.skills[id].rate > 0 && skillKind(id).passive,
        )
        .map((id) => ({ id, name: skillName(id) }));
      const items = sk
        .filter((id) => !passives.some((p) => p.id === id))
        .map((id) => [id, res.skills[id]])
        .filter(([, s]) => s && s.at >= 0)
        .map(([id, s]) => item(id, String(id), s));
      // skills com recarga curta que ativaram de novo nesta corrida ("id#2"…)
      for (const key of typ.keys()) {
        const m = /^(\d+)#(\d+)$/.exec(key);
        if (!m || !sk.includes(+m[1]) || !res.skills[m[1]]) continue;
        items.push({
          ...item(+m[1], key, res.skills[m[1]]),
          name: `${skillName(+m[1])} (${m[2] === "2" ? "2nd" : m[2] + "th"})`,
        });
      }
      const deb = (dbs || [])
        .map(Number)
        .map((id) => [id, res.skills["d:" + id]])
        .filter(([, s]) => s && s.at >= 0)
        .map(([id, s]) => item(id, "d:" + id, s));
      return { items, passives, deb };
    };
    const g1 = skillGroup(r, ids, inp.debuffs);
    const g2 =
      o && oInp ? skillGroup(o, oInp.skills.map(Number), oInp.debuffs) : null;
    // no gráfico: só o que ativou nesta corrida e muda a curva (troca de faixa fica na tabela);
    // comparando, as skills iguais nas duas builds (mesmo lugar) podem sair
    const near = (p, q) =>
      Math.abs(p.a - q.a) < cm.m * 0.01 && Math.abs(p.z - q.z) < cm.m * 0.01;
    const keep = (k, other) =>
      !k.idle &&
      !(
        raceDiff &&
        other &&
        other.some((q) => q.id === k.id && !q.idle && near(k, q))
      );
    if (g2) {
      const a1 = g1.items,
        a2 = g2.items;
      g1.items = a1.filter((k) => keep(k, a2));
      g2.items = a2.filter((k) => keep(k, a1));
      if (raceDiff) {
        const p1 = g1.passives.map((k) => k.id),
          p2 = g2.passives.map((k) => k.id);
        g1.passives = g1.passives.filter((k) => !p2.includes(k.id));
        g2.passives = g2.passives.filter((k) => !p1.includes(k.id));
      }
    } else g1.items = g1.items.filter((k) => keep(k, null));
    g1.deb = g1.deb.filter((k) => !k.idle);
    const chartGroups = [
      {
        label: g2 ? "Uma A" : "",
        cls: "b1",
        lg: "v1",
        items: g1.items,
        passives: g1.passives,
      },
      ...(g2
        ? [
            {
              label: "Compared",
              cls: "b2",
              lg: "v2",
              items: g2.items,
              passives: g2.passives,
            },
          ]
        : []),
      ...(g1.deb.length
        ? [{ label: "Debuffs received", cls: "bd", items: g1.deb }]
        : []),
    ];
    // tabela das skills: quanto cada uma vale (corpos), quanto ativa e onde
    const gains = gainsOf(inp, redraw);
    // comparando: as skills que só a outra build tem também entram (sem ganho calculado)
    const oIds = o && oInp ? oInp.skills.map(Number) : [];
    const pct = (x) => `${Math.round(x.rate * 100)}%`;
    const cmpCell = (id) =>
      o
        ? `<td class="num rcmpc">${o.skills[id] ? pct(o.skills[id]) : '<span class="muted">—</span>'}</td>`
        : "";
    const onlyO = oIds
      .filter((id) => !ids.includes(id) && o.skills[id])
      .map(
        (id) =>
          `<tr class="only2"><td><button type="button" class="skill ${skillClass(id)}" data-skid="${id}">${skillIcon(id)}${esc(skillName(id))}</button></td><td class="num muted">—</td><td class="num muted">—</td><td class="num muted">—</td>${cmpCell(id)}</tr>`,
      )
      .join("");
    const D = (cd && cd[1]) || 0;
    const rows =
      ids
        .filter((id) => r.skills[id])
        .map((id) => [id, r.skills[id], gains[String(id)]])
        .sort(
          (a, b) =>
            (b[2] ? b[2].mean : -1) - (a[2] ? a[2].mean : -1) ||
            b[1].rate - a[1].rate,
        )
        .map(([id, st, g]) => {
          // não ativou nenhuma vez: não muda nada (o resto é ruído das corridas sorteadas)
          if (!st.rate) g = g && { mean: 0 };
          const cost = skillKind(id, inp && inp.courseId).cost;
          const wt = st.rate
            ? `${Math.round(st.at)}m${st.end > st.at + 1 ? `–${Math.round(st.end)}m` : ""}`
            : "never";
          // onde ativa: um trecho da pista (o texto aparece ao passar o mouse)
          const where =
            st.rate && D
              ? `<span class="wbar" title="${wt}" aria-label="${wt}"><i style="left:${Math.min(100, (st.at / D) * 100).toFixed(1)}%;width:${Math.max(0, ((Math.min(D, Math.max(st.end, st.at)) - st.at) / D) * 100).toFixed(1)}%"></i></span>`
              : wt;
          const gv =
            g === undefined
              ? '<span class="muted">…</span>'
              : g
                ? `<b class="${g.mean > 0.005 ? "ok" : ""}">${g.mean > 0.005 ? "+" : ""}${g.mean.toFixed(2)}</b>`
                : "–";
          return `<tr class="${st.rate ? "" : "dead"}"><td><button type="button" class="skill ${skillClass(id)}" data-skid="${id}">${skillIcon(id)}${esc(skillName(id))}</button>${cost ? ` <small class="skcost" title="Cost for this Uma">${esc(cost)}</small>` : ""}</td><td class="num">${Math.round(st.rate * 100)}%</td><td class="num wcell">${where}</td><td class="num">${gv}</td>${cmpCell(id)}</tr>`;
        })
        .join("") + onlyO;
    const skOpen = foldOpen("race-skills");
    const gainSum = Object.entries(gains).reduce(
      (a, [id, g]) =>
        a +
        (!id.startsWith("d:") && g && r.skills[id] && r.skills[id].rate
          ? g.mean
          : 0),
      0,
    );
    const skTable = rows
      ? `<div class="${foldCls(skOpen)} rfold">${foldHead(
          "race-skills",
          "Skills",
          `${ids.length} skills${Object.keys(gains).some((k) => !k.startsWith("d:")) ? ` · ${gainSum >= 0 ? "+" : ""}${gainSum.toFixed(2)} lengths` : ""}`,
          skOpen,
        )}<div class="foldb"><table class="rsktab rsk2"><thead><tr><th>Skill</th><th>Activates</th><th>Where${D ? ` (0–${D.toLocaleString("en")}m)` : ""}</th><th>Lengths</th>${o ? '<th class="rcmpc"><span class="lg v2"></span>Compared</th>' : ""}</tr></thead><tbody>${rows}</tbody></table></div></div>`
      : "";
    const vr = view(r);
    // pista e condições logo acima do gráfico (como o título do Umalator)
    const gr = groundOf(cm);
    const tl = `<div class="rctitle"><b>${esc(cm.tr || "")} ${cm.m}m</b><span>${esc([cm.su, distOf(cm), cm.dir].filter(Boolean).join(" · "))}</span><span class="muted rccond">${[cm.se, cm.we, gr, `Mood ${L.MOODS[hpMood][0]}`].filter(Boolean).map(condHtml).join(" · ")}</span><span class="muted">${esc(t.st || "Pace Chaser")}</span><span class="rchead">${o ? `<label class="rdiff"><input type="checkbox" data-rdiff ${raceDiff ? "checked" : ""}> Only differences</label>` : ""}<label>Race <select data-rview>${[
      ["typical", "Typical"],
      ["best", "Best"],
      ["worst", "Worst"],
    ]
      .map(
        ([v, n]) =>
          `<option value="${v}" ${raceView === v ? "selected" : ""}>${n}</option>`,
      )
      .join(
        "",
      )}</select></label><small class="muted">${fmtTime(vr.time)}${vr.rushed ? " · rushed" : ""}</small></span></div>${engineNoteHtml(inp)}${pinChipsHtml(t, inp)}${o ? "" : stats}${courseChartHtml(
      cm,
      cd,
      {
        speed: [
          ...extras.map((e, i) => ({
            pts: speedPts(e.r),
            cls: `cc-c${i + 2}`,
          })),
          ...(o ? [{ pts: speedPts(o), cls: "cc-v2" }] : []),
          { pts: speedPts(r), cls: "cc-v1" },
        ],
        hp: [
          ...extras.map((e, i) => ({
            pts: hpPts(e.r),
            cls: `cc-c${i + 2}h`,
            max: e.r.maxHp,
          })),
          ...(o ? [{ pts: hpPts(o), cls: "cc-h2", max: o.maxHp }] : []),
          { pts: hpPts(r), cls: "cc-h1", max: r.maxHp },
        ],
        hpMarks,
        groups: chartGroups,
        inline: true,
      },
    )}
      <div class="tleg"><span class="lg v1"></span>${o ? "Uma A" : "This build"}${o ? ` <span class="lg v2"></span>${esc(cmpName)}` : ""}${extras.map((e, i) => ` <span class="lg c${i + 2}"></span>${esc(e.label)}`).join("")}</div>
      <div class="rskinfo" hidden></div>
      ${cmpBox}
      ${skTable}
      ${finderHtml(t, b, inp, redraw)}
      <p class="rcredit muted">Race engine: <a href="https://alpha123.github.io/uma-tools/umalator-global/" target="_blank" rel="noopener">Umalator</a> (GPL-3.0)</p>`;
    return `<div class="racetab">
      ${head}
      ${copyEd}
      ${tl}
    </div>`;
  }

  // herdada (9xxxxx) tem efeito menor que a original
  const debuffLabel = (id) => {
    const n = skillName(id);
    return id >= 900000 && id < 1000000 && !/inherited/i.test(n)
      ? `${n} (inherited)`
      : n;
  };
  const lenTxt = (v) =>
    `${v > 0.005 ? "+" : v < -0.005 ? "−" : ""}${Math.abs(v).toFixed(2)}`;
  /** Simulator: debuffs de outras Umas que atingem esta (ativam pelas condições da pista e da fase). */
  let DEBUFFS = null;
  /** Lista de debuffs para escolher (precisa do motor carregado). */
  async function debuffPool() {
    await loadRaceEngine();
    DEBUFFS ||= window.CMRace
      ? window.CMRace.debuffList()
          .map(Number)
          .filter((id) => SKILLS[id])
          .sort((a, b) => skillName(a).localeCompare(skillName(b)))
      : [];
    return DEBUFFS;
  }
  function debuffBarHtml(r, gains = {}, gainsB = null) {
    const all0 = debuffsOf(pickerPvp || {});
    // o mesmo debuff mais de uma vez aparece uma vez só, com "×2"
    const count = {};
    for (const id of all0) count[id] = (count[id] || 0) + 1;
    const on = Object.keys(count).map(Number);
    const label = debuffLabel;
    const chips = on
      .map((id) => {
        const many = count[id] > 1 ? ` <b class="dbn">×${count[id]}</b>` : "";
        const st = r && r.skills && r.skills["d:" + id];
        const rate = st ? ` <small>${Math.round(st.rate * 100)}%</small>` : "";
        const g = gains["d:" + id];
        const cost = !st
          ? ""
          : g === undefined
            ? ' <small class="muted">…</small>'
            : g
              ? ` <small class="dbcost ${g.mean < -0.005 ? "bad" : ""}" title="Lengths this debuff costs (with it vs without it)">${lenTxt(g.mean)}</small>`
              : "";
        // com a Uma B: o custo para cada uma
        const gb = gainsB && gainsB["d:" + id];
        const costB = !gainsB
          ? ""
          : gb === undefined
            ? ' <small class="muted">B …</small>'
            : gb
              ? ` <small class="dbcost ${gb.mean < -0.005 ? "bad" : ""}" title="Lengths this debuff costs Uma B">B ${lenTxt(gb.mean)}</small>`
              : "";
        return `<span class="skill ${skillClass(id)} deb">${skillIcon(id)}<button type="button" class="lnk" data-skid="${id}">${esc(label(id))}</button>${many}${rate}${gainsB && cost ? cost.replace('">', '">A ') : cost}${costB}<button type="button" class="x dbadd" data-dbdup="${id}" aria-label="One more" title="One more (another debuffer)">+</button><button type="button" class="x" data-dbrm="${id}" aria-label="Remove one" title="Remove one">×</button></span>`;
      })
      .join("");
    const all = gains["d:*"];
    const allB = gainsB && gainsB["d:*"];
    const total =
      all0.length > 1 && all
        ? `<small class="dbtot" title="All debuffs together (with vs without)">Total${allB ? " A" : ""} <b class="${all.mean < -0.005 ? "bad" : ""}">${lenTxt(all.mean)}</b>${allB ? ` · B <b class="${allB.mean < -0.005 ? "bad" : ""}">${lenTxt(allB.mean)}</b>` : ""} lengths</small>`
        : "";
    return `<div class="rdeb"><span class="label sub">Debuffs</span>${chips}${total}<button type="button" class="btn sm" data-dbpick>+ Add debuff</button></div>`;
  }

  /* ---------- Skills para comprar (como a "Skill table" do Umalator) ----------
     Para a build e a pista atuais, testa cada skill que ela ainda não tem (brancas e
     douradas que servem para o estilo, a distância e o piso) e ordena pelo ganho. */
  const finderOn = new Set(); // builds em que a busca foi pedida
  let finderSort = "len"; // len (corpos) ou sp (corpos por 100 SP)
  let finderInh = false; // true: mostra só as únicas herdadas (dos pais); senão, tudo junto
  let finderSrv = "g"; // "g": só as que já existem no Global; "": também as do JP
  let finderAll = false;
  const FINDER_RUNS = 300;
  // rodada rápida: quem não chega a FINDER_KEEP corpos em nenhuma corrida para aí
  const FINDER_QUICK = 30;
  const FINDER_KEEP = 0.1;
  function finderCandidates(t, b) {
    const sk = b.sk;
    const have = new Set(sk.map(([x]) => x));
    // a única herdada da própria versão não entra (as de outras versões podem vir de uma avó)
    const myCard = CARD_OF_NAME.get(t.n);
    return SKILL_LIST.map(([id]) => id).filter((id) => {
      if (ownInherited(id, myCard)) return false;
      const x = SKILLS[id];
      // herdadas (únicas de outras Umas, 9xxxxx) entram no mesmo cálculo; o filtro só escolhe o que mostra
      if (!x || x[1] < 1 || x[1] > 2 || have.has(id)) return false;
      if (!skillOk(id) || L.skillBlocker(id, sk, SKILLS)) return false;
      // só as que o motor conhece
      const eng = window.CMRace && window.CMRace.skill(String(id));
      if (window.CMRace && !eng) return false;
      // debuffs, roxas e as que só miram as outras não ajudam a própria Uma
      const effs = eng ? eng.alternatives.flatMap((a) => a.effects) : [];
      if (effs.length && effs.every((e) => e.modifier < 0 || e.target !== 1))
        return false;
      return !(window.CM_SKILL_INFO && skillMisfit(id, t));
    });
  }
  /** Skills presas: onde estão e como soltar. */
  function pinChipsHtml(t, inp) {
    const p = (inp && inp.fixedAt) || {};
    const ids = Object.keys(p);
    if (!ids.length) return "";
    return `<p class="rpins">${ids
      .map(
        (id) =>
          `<span class="rpin"><svg class="pinic" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 1l5 5-2 1-3 3 .5 3.5L9 15 6 11.5 2 15l-1-1 3.5-3.5L1 7l1.5-1.5L6 6l3-3z"/></svg>${esc(skillName(+id))} at <b>${p[id].toLocaleString("en")}m</b><button type="button" class="x" data-unpin="${id}" aria-label="Back to random" title="Back to random">×</button></span>`,
      )
      .join("")}</p>`;
  }
  /** Aviso das skills que o motor do Global ainda não tem: com valores do JP, ou de fora. */
  function engineNoteHtml(inp) {
    if (!inp || !window.CMRace) return "";
    const name = (id) => (SKILLS[id] ? SKILLS[id][0] : `#${id}`);
    const jp = [];
    const none = [];
    for (const id of inp.skills) {
      const e = window.CMRace.skill(String(id));
      if (!e) none.push(name(+id));
      else if (
        window.CMRace.supported &&
        !window.CMRace.supported(String(id), inp.courseId, false, inp.style) &&
        e.alternatives.some((a) => a.effects.some((f) => f.target === 1))
      )
        none.push(name(+id));
      else if (e.jp) jp.push(name(+id));
    }
    const out = [];
    if (jp.length)
      out.push(
        `Not in the Global data yet, using JP values: ${esc(jp.join(", "))}`,
      );
    if (none.length) out.push(`Not simulated: ${esc(none.join(", "))}`);
    return out.length ? `<p class="muted rjp">${out.join(" · ")}</p>` : "";
  }
  /* Condições que o simulador não vê (dependem das outras Umas): ele supõe que acontecem em
     algum momento sorteado. O Finder mostra quais são, para ler o ganho como "se". */
  const SITUATIONS = [
    [/^blocked_front/, "if blocked"],
    [/^blocked_side/, "if blocked at the side"],
    [/^blocked_all/, "if boxed in"],
    [/^is_surrounded$/, "if surrounded"],
    [/^infront_near_lane_time/, "if right behind another Uma"],
    [/^behind_near_lane_time/, "if another Uma is right behind"],
    [/^(near_count|near_infront_count)$/, "if close to others"],
    [/^bashin_diff_/, "depends on gaps"],
    [/^change_order_onetime$/, "if it changes position"],
    [/^change_order_up_/, "if it moves up"],
    [/^is_overtake$/, "if passing"],
    [/^overtake_target/, "if being passed"],
    [/^is_move_lane$/, "if changing lanes"],
    [/temptation_(opponent_)?count/, "if others get rushed"],
    [/^distance_diff_/, "depends on gap to the leader"],
    [/^running_style_count_same/, "depends on styles in the race"],
    [/^is_behind_in$/, "if behind on the inside"],
    [/^visiblehorse$/, "depends on Umas in view"],
    [/character_activate_advantage_skill$/, "if others use skills"],
    [/^same_skill_horse_count$/, "depends on others with it"],
    [/^lane_type$/, "depends on its lane"],
  ];
  /** Ganho se só a versão mais forte (ou só a mais fraca) da skill ativar. */
  function altNoteHtml(a) {
    if (!a) return "";
    const f = (v) => `${v > 0.005 ? "+" : ""}${v.toFixed(2)}`;
    const parts = [];
    if (a.strong != null) parts.push(`stronger version ${f(a.strong)}`);
    if (a.weak != null) parts.push(`weaker version ${f(a.weak)}`);
    return `<span class="falt" title="The value above uses the version most likely to activate in each race; these are the values if only that version activates">${parts.join(" · ")}</span>`;
  }
  function sitHtml(id, chance) {
    const sit = situationsOf(id);
    if (!sit.length) return "";
    // rival rushed: o valor já vem pesado pela chance estimada (rivais com Wit 1200)
    return chance != null
      ? `<span class="fsit" title="Estimated chance that a rival is rushed where this skill can activate (8 rivals with 1200 Wit); the value above is weighted by it">${esc(sit.join(" · "))} · ~${Math.round(chance * 100)}%</span>`
      : `<span class="fsit" title="The simulator can't see other Umas, so it assumes this happens at some point in every race">${esc(sit.join(" · "))}</span>`;
  }
  function situationsOf(id) {
    const eng = window.CMRace && window.CMRace.skill(String(id));
    if (!eng) return [];
    const out = new Set();
    for (const a of eng.alternatives)
      for (const [
        ,
        k,
      ] of `${a.precondition || ""}&${a.condition || ""}`.matchAll(
        /([a-z_0-9]+)\s*(?:==|!=|>=|<=|>|<)/g,
      )) {
        const hit = SITUATIONS.find(([re]) => re.test(k));
        if (hit) out.add(hit[1]);
      }
    return [...out];
  }
  /** SP para comprar (sem dica): dourada inclui a branca que ainda não está no plano. */
  function finderCost(b, id) {
    const cost = (x) => (SKILLS[x] ? SKILLS[x][3] || 0 : 0);
    const pre = L.skillPrereq(id, SKILLS);
    return cost(id) + (pre && !b.sk.some(([x]) => x === pre) ? cost(pre) : 0);
  }
  /** b: a build testada (plano ou veteran); só o plano recebe "+ Add". */
  function finderHtml(t, b, inp, redraw) {
    const canAdd = b === t.plan;
    if (!inp) return "";
    const key = JSON.stringify(inp);
    const open = foldOpen("race-finder", true);
    if (!finderOn.has(key))
      return `<div class="${foldCls(open)} rfold">${foldHead("race-finder", "Skills to buy", "which skills add the most here", open)}<div class="foldb"><button type="button" class="btn" data-ffind>Test skills for this build</button></div></div>`;
    finderTag = "f:" + key;
    const cands = finderCandidates(t, b);
    const res = [];
    let pending = 0;
    // as corridas da build sem a skill nova: uma vez por número de corridas
    const base = (n) => {
      const k = "fb|" + n + "|" + key;
      if (gainCache.has(k)) return gainCache.get(k);
      if (!gainPending.has(k)) {
        gainPending.add(k);
        raceCall("baseRuns", [inp, n], 1, finderTag).then((r) => {
          gainPending.delete(k);
          if (r === undefined) return;
          gainCache.set(k, r);
          redraw();
        });
      }
      return null;
    };
    const left = () =>
      [...gainPending].filter((x) => x.includes("|" + key + "|")).length;
    // rodada rápida com todas; só as que ganham algo seguem até FINDER_RUNS
    const test = (k, id, b0, last) => {
      if (gainPending.has(k)) return;
      gainPending.add(k);
      const withIt = { ...inp, skills: [...inp.skills, String(id)] };
      raceCall("skillGainVs", [withIt, String(id), b0], 1, finderTag).then(
        (g) => {
          gainPending.delete(k);
          if (g === undefined) return;
          gainCache.set(k, g);
          if (!last && !(g && g.max >= FINDER_KEEP))
            gainCache.set("f|" + key + "|" + id, g);
          // redesenha de vez em quando enquanto testa (e no fim)
          if (left() % 15 === 0) redraw();
        },
      );
    };
    const b1 = base(FINDER_QUICK);
    const b2 = base(FINDER_RUNS);
    // skills com mais de uma versão: o ganho só com a mais forte e só com a mais fraca
    const altNote = {};
    const versions = (id, g) => {
      if (!b2 || !window.CMRace || !(g.max >= FINDER_KEEP)) return;
      let chk = null;
      try {
        chk = window.CMRace.skillCheck(inp, String(id));
      } catch {
        chk = null;
      }
      const def = window.CMRace.skill(String(id));
      if (!chk || !def || chk.used.length < 2) return;
      // versões que encadeiam em outra skill somam, não competem
      if (
        chk.used.some((i) =>
          /is_activate_other_skill_detail|is_used_skill_id(?!_with)/.test(
            def.alternatives[i].condition,
          ),
        )
      )
        return;
      // ganho de cada versão sozinha (calculado, não suposto); a mais forte e a mais fraca
      // saem desses números
      const each = [];
      let missing = false;
      for (const alt of chk.used) {
        const ka = `fa|${key}|${id}|${alt}`;
        if (gainCache.has(ka)) {
          const ga = gainCache.get(ka);
          if (ga) each.push(ga.mean);
        } else {
          missing = true;
          if (gainPending.has(ka)) continue;
          gainPending.add(ka);
          const only = {
            ...inp,
            skills: [...inp.skills, String(id)],
            onlyAlt: { [id]: alt },
          };
          raceCall("skillGainVs", [only, String(id), b2], 1, finderTag).then(
            (r) => {
              gainPending.delete(ka);
              if (r === undefined) return;
              gainCache.set(ka, r);
              if (left() % 15 === 0) redraw();
            },
          );
        }
      }
      if (missing || each.length < 2) return;
      const out = {};
      const hi = Math.max(...each);
      const lo = Math.min(...each);
      if (hi - g.mean >= 0.05) out.strong = hi;
      if (g.mean - lo >= 0.05) out.weak = lo;
      if (out.strong != null || out.weak != null) altNote[id] = out;
    };
    for (const id of cands) {
      const k = "f|" + key + "|" + id;
      if (gainCache.has(k)) {
        const g = gainCache.get(k);
        if (g) {
          res.push([id, g.mean, g.chance]);
          versions(id, g);
        }
        continue;
      }
      pending++;
      const k1 = "fq|" + key + "|" + id;
      if (gainCache.has(k1)) {
        // vale mais corridas: fica com o número da rodada rápida até chegar o final
        const g = gainCache.get(k1);
        if (g) res.push([id, g.mean, g.chance]);
        if (b2) test(k, id, b2, true);
      } else if (b1) test(k1, id, b1, false);
    }
    const per = (id, v) => {
      const c = finderCost(b, id);
      return c ? (v / c) * 100 : 0;
    };
    // o que mostrar: herdadas ou não; Global/JP (a skill que o Global ainda não tem usa os dados do JP)
    const seen = (id) => {
      if (finderInh && id < 900000) return false;
      if (!finderSrv) return true;
      const e = window.CMRace && window.CMRace.skill(String(id));
      return !(e && e.jp);
    };
    for (let i = res.length - 1; i >= 0; i--)
      if (!seen(res[i][0])) res.splice(i, 1);
    res.sort((a, b) =>
      finderSort === "sp" ? per(b[0], b[1]) - per(a[0], a[1]) : b[1] - a[1],
    );
    const shown = finderAll ? res : res.slice(0, 25);
    const fseg = (k, opts, cur) =>
      `<span class="fseg" role="group">${opts.map(([v, l]) => `<button type="button" data-fopt="${k}" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join("")}</span>`;
    const rows = shown
      .map(([id, v, ch]) => {
        const c = finderCost(b, id);
        return `<tr><td><button type="button" class="skill ${skillClass(id)}" data-skid="${id}">${skillIcon(id)}${esc(inhCard(id) ? SKILLS[id][0] : skillName(id))}</button>${sitHtml(id, ch)}${altNoteHtml(altNote[id])}</td><td class="num">${c}</td><td class="num ${v > 0.005 ? "pos" : ""}">${v > 0.005 ? "+" : ""}${v.toFixed(2)}</td><td class="num">${per(id, v).toFixed(2)}</td>${canAdd ? `<td><button type="button" class="btn sm" data-fadd="${id}" aria-label="Add">+<span class="nmob"> Add</span></button></td>` : ""}</tr>`;
      })
      .join("");
    const done = cands.length - pending;
    return `<div class="${foldCls(open)} rfold">${foldHead("race-finder", "Skills to buy", pending ? `testing ${done}/${cands.length}…` : `${cands.length} skills tested`, open)}<div class="foldb">
      <div class="rfind-head">${pending ? `<div class="rfprog"><span style="width:${(done / Math.max(1, cands.length)) * 100}%"></span></div>` : ""}<button type="button" class="fchip" data-fopt="inh" aria-pressed="${finderInh}">Inherited only</button>${fseg(
        "srv",
        [
          ["g", "Global"],
          ["", "All (JP)"],
        ],
        finderSrv,
      )}${fseg(
        "sort",
        [
          ["len", "Lengths"],
          ["sp", "/100 SP"],
        ],
        finderSort,
      )}</div>
      ${rows ? `<table class="rsktab rfind"><thead><tr><th>Skill</th><th>SP</th><th>Lengths</th><th class="nw">/100 SP</th>${canAdd ? "<th></th>" : ""}</tr></thead><tbody>${rows}</tbody></table>` : ""}
      ${res.length > 25 ? `<button type="button" class="btn sm" data-fall>${finderAll ? "Show top 25" : `Show all ${res.length}`}</button>` : ""}
    </div></div>`;
  }

  /* ---------- Uma B: a segunda Uma, para comparar com a A no Simulator ----------
     Fica na aba Skills & Stats (Uma A | Uma B) e é lembrada no navegador: uma para o
     Simulator livre e uma para cada Uma de cada PvP. Vazia, não entra na corrida. */
  const UMAB_KEY = "cmcomps:umab";
  let umaSide = "a"; // lado aberto em Skills & Stats
  let umabStore = {};
  try {
    umabStore = JSON.parse(localStorage.getItem(UMAB_KEY) || "{}") || {};
  } catch {
    umabStore = {};
  }
  const umabLive = new Map(); // contexto → Uma B (objeto editável)
  /** PvP ou corrida do campeonato da página aberta (onde está o time). */
  const umabPid = () =>
    pickerPvpId || (pickerPvp && pickerPvp.tour && pickerPvp.id) || null;
  /** De quem é a Uma B: "sim" ou "<PvP ou corrida>:<posição no time>". */
  function umabCtx(t) {
    if (pickerPvp && pickerPvp.sim) return "sim";
    const pid = umabPid();
    if (!pid || !DATA[pid]) return null;
    const k = DATA[pid].team.indexOf(t);
    return k < 0 ? null : `${pid}:${k}`;
  }
  function umaB(t) {
    const c = umabCtx(t);
    if (!c) return null;
    // guardada pela posição no time: se a Uma A dali mudou (trocada, ou o time andou
    // porque uma saiu), a Uma B era de outra e é descartada
    const sv0 = umabStore[c];
    if (c !== "sim" && sv0 && sv0.a !== t.n) {
      umabLive.delete(c);
      delete umabStore[c];
      saveUmaB(t);
      return null;
    }
    if (!umabLive.has(c)) {
      const sv = umabStore[c];
      umabLive.set(
        c,
        sv && sv.n
          ? simUma(sv.n, sv.st, sv.plan, {
              ulv: sv.ulv || null,
              p: sv.p || Array(6).fill(null),
              d: sv.d || Array(6).fill(null),
              isB: true,
            })
          : null,
      );
    }
    return umabLive.get(c);
  }
  function setUmaB(t, x) {
    const c = umabCtx(t);
    if (!c) return;
    if (x) x.isB = true; // o editor da Uma B não tem "Link a veteran" nem "Discard plan"
    umabLive.set(c, x);
    saveUmaB(t);
  }
  function saveUmaB(t) {
    const c = umabCtx(t);
    const x = c && umabLive.get(c);
    if (!c) return;
    if (x && x.n)
      umabStore[c] = {
        a: t.n,
        n: x.n,
        st: x.st,
        plan: x.plan,
        ulv: x.ulv,
        p: x.p,
        d: x.d,
      };
    else delete umabStore[c];
    try {
      localStorage.setItem(UMAB_KEY, JSON.stringify(umabStore));
    } catch {
      /* sem localStorage */
    }
  }
  const cloneJ = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
  /** Uma B a partir de uma Uma com build (cópia: mexer nela não muda a original). */
  function umabFrom(x, b) {
    return simUma(
      x.n,
      x.st,
      { st: b.st.slice(), apt: b.apt.slice(), sk: cloneJ(b.sk), fast: b.fast },
      {
        ulv: x.ulv || null,
        p: cloneJ(x.p) || Array(6).fill(null),
        d: cloneJ(x.d) || Array(6).fill(null),
      },
    );
  }

  /** Seletor Uma A | Uma B, no topo de Skills & Stats. */
  function umaSideHtml(t) {
    const x = umabCtx(t) && umaB(t);
    return `<div class="umaside fseg" role="tablist" aria-label="Uma A or Uma B"><button type="button" role="tab" data-side="a" aria-pressed="${umaSide === "a"}">Uma A</button><button type="button" role="tab" data-side="b" aria-pressed="${umaSide === "b"}">Uma B${x && x.n ? ` · ${esc(x.n)}` : ""}</button></div>`;
  }

  /** Aba da Uma B: Uma, estilo, de onde carregar a build e o editor. */
  function umabHtml(t) {
    const x = umaB(t);
    const sim = !!(pickerPvp && pickerPvp.sim);
    const pid = umabPid();
    const team = !sim && pid ? DATA[pid].team : [];
    const { vets, pvps } = simSources();
    const opt = (v, l) => `<option value="${esc(v)}">${esc(l)}</option>`;
    const group = (label, list) =>
      list.length
        ? `<optgroup label="${label}">${list.map(([v, l]) => opt(v, l)).join("")}</optgroup>`
        : "";
    const mates = team
      .map((m, k) => [m, k])
      .filter(([m]) => m !== t && m.n && buildOfT(m))
      .map(([m, k]) => [`t:${k}`, `${m.n} (Uma ${k + 1})`]);
    const planB = t.vet && t.plan && t.plan.st.some(Boolean);
    return `<div class="umab">
      <div class="simrow">
        <button type="button" class="simuma" data-ub="uma">${x && x.n ? `<span class="av">${charImg(x.n)}</span><b>${esc(x.n)}</b>` : "<b>Choose an Uma</b>"}</button>
        ${x && x.n ? `<label>Style <select data-ub="st" class="${stClass(x.st)}">${STYLES.map((s) => `<option ${s === x.st ? "selected" : ""}>${s}</option>`).join("")}</select></label>` : ""}
        <label>Load a build <select data-ub="load"><option value="">—</option>${buildOfT(t) ? opt("a", "Copy of Uma A") : ""}${planB ? opt("p", "Build plan of Uma A") : ""}${group(pickerPvp && pickerPvp.tour ? "Other options" : "This team", mates)}${group("Veterans", vets)}${sim ? group("PvP builds", pvps) : ""}</select></label>
        ${x && x.n ? '<button type="button" class="btn sm" data-ub="clear">Clear</button>' : ""}
      </div>
      ${x && x.n && x.plan ? planHtml(x) : ""}
    </div>`;
  }

  /** Liga a aba da Uma B (e o seletor A | B). rerender redesenha a página. */
  function bindUmab(root, t, rerender) {
    root.querySelectorAll("[data-side]").forEach((b) =>
      b.addEventListener("click", () => {
        if (umaSide === b.dataset.side) return;
        umaSide = b.dataset.side;
        rerender();
      }),
    );
    if (umaSide !== "b") return;
    const box = root.querySelector(".umab");
    if (!box) return;
    const done = (x) => {
      setUmaB(t, x);
      rerender();
    };
    box.addEventListener("change", (e) => {
      const el = e.target.closest("[data-ub]");
      if (!el) return;
      const x = umaB(t);
      if (el.dataset.ub === "st" && x) {
        x.st = el.value;
        return done(x);
      }
      if (el.dataset.ub !== "load" || !el.value) return;
      const [kind, a, b] = el.value.split(":");
      if (kind === "a") return done(umabFrom(t, buildOfT(t)));
      if (kind === "p") return done(umabFrom(t, t.plan));
      if (kind === "t") {
        const m = DATA[umabPid()].team[+a];
        return m && buildOfT(m) && done(umabFrom(m, buildOfT(m)));
      }
      if (kind === "v") {
        const v = vetById(a);
        if (v)
          done(
            simUma(vetTitle(v), L.VET_STYLES[v.style] || t.st, {
              st: v.st.slice(),
              apt: v.apt.slice(),
              sk: cloneJ(v.sk),
            }),
          );
        return;
      }
      if (kind === "k") {
        const m = DATA[a] && DATA[a].team[+b];
        if (m && buildOfT(m)) done(umabFrom(m, buildOfT(m)));
      }
    });
    box.addEventListener("click", (e) => {
      const el = e.target.closest("[data-ub]");
      if (!el) return;
      if (el.dataset.ub === "clear") return done(null);
      if (el.dataset.ub !== "uma") return;
      const x = umaB(t);
      // Simulator livre: todas as Umas (Global ou JP); nos PvPs, as lançadas até ele
      const free = !!(pickerPvp && pickerPvp.sim);
      const keep = pickerPvp;
      if (free) pickerPvp = null;
      pickerUmas = new Map();
      openPicker("char", x && x.n, "Uma B", (v) => {
        if (!v || (x && v === x.n)) return;
        const plan = x && x.plan && x.plan.st.some(Boolean) ? x.plan : null;
        const nx = simUma(v, (x && x.st) || t.st, rebaseApt(plan, v), {
          ulv: x && x.ulv,
        });
        if (!plan) nx.plan = newPlan(nx);
        nx.st = styleFor(nx.plan && nx.plan.apt, nx.st);
        done(nx);
      });
      if (free) pickerAllUmas();
      pickerPvp = keep;
    });
    const x = umaB(t);
    if (x && x.plan) bindPlan(root, x, () => saveUmaB(t), t);
  }

  /* ---------- tela de skills (busca com filtros, como a de cartas e parents) ---------- */
  let skillInfoP = null;
  const loadSkillInfo = () =>
    (skillInfoP ||= new Promise((res) => {
      if (window.CM_SKILL_INFO) return res();
      const sc = document.createElement("script");
      sc.src = "skillinfo.js";
      sc.onload = sc.onerror = () => res();
      document.head.append(sc);
    }));
  const skillInfo = (id) => {
    const I = window.CM_SKILL_INFO || {};
    return I[id] || I[id - 800000] || [0, ""];
  };
  const SKF = [
    ["rar", "Rarity", ["White", "Gold", "Inherited", "Evolved"]],
    [
      "sty",
      "Strategy",
      ["Front Runner", "Pace Chaser", "Late Surger", "End Closer"],
      0,
    ],
    ["dis", "Distance", ["Sprint", "Mile", "Medium", "Long"], 4],
    ["sur", "Surface", ["Turf", "Dirt"], 8],
    [
      "pha",
      "Phase",
      ["Opening", "Middle", "Final", "Spurt", "F. Corner", "F. Straight"],
      10,
    ],
  ];
  const SKP_KEY = "cmcomps:skillfilters";
  // f: filtros "só estes"; x: filtros "menos estes" (o chip alterna: só → menos → nada)
  const skPick = { q: "", f: {}, x: {}, course: true, deck: false };
  // filtros da lista de debuffs (separados dos da montagem da build; não são guardados)
  let debuffPick = { f: {}, x: {}, course: false, deck: false };
  try {
    const sv = JSON.parse(localStorage.getItem(SKP_KEY) || "null");
    if (sv) {
      skPick.course = !!sv.course;
      skPick.deck = !!sv.deck;
      for (const [k, v] of Object.entries(sv.f || {})) skPick.f[k] = new Set(v);
      for (const [k, v] of Object.entries(sv.x || {})) skPick.x[k] = new Set(v);
    }
  } catch {
    /* sem localStorage */
  }
  const saveSkPick = () => {
    try {
      localStorage.setItem(
        SKP_KEY,
        JSON.stringify({
          course: skPick.course,
          deck: skPick.deck,
          f: Object.fromEntries(
            Object.entries(skPick.f).map(([k, v]) => [k, [...v]]),
          ),
          x: Object.fromEntries(
            Object.entries(skPick.x).map(([k, v]) => [k, [...v]]),
          ),
        }),
      );
    } catch {
      /* sem localStorage */
    }
  };
  /** Índices (estilo 0–3, distância 0–3, terreno 0–1) da pista do PvP e do estilo da Uma. */
  function courseIdx(t) {
    const c = pickerPvp || {};
    const sty = {
      Runaway: 0,
      "Front Runner": 0,
      "Pace Chaser": 1,
      "Late Surger": 2,
      "End Closer": 3,
    }[t.st];
    return {
      sty: sty ?? -1,
      dis: ["Sprint", "Mile", "Medium", "Long"].indexOf(distOf(c)),
      sur: ["Turf", "Dirt"].indexOf(c.su),
    };
  }
  /**
   * Skill que não ativa nesta pista: exige estilo, distância ou terreno
   * e nenhum bate com o da Uma (null se ativa ou não dá para saber).
   */
  function skillMisfit(id, t) {
    const bits = skillInfo(id)[0];
    if (!bits) return null;
    const ci = courseIdx(t);
    const why = [];
    for (const [k, off, n, label] of [
      ["sty", 0, 4, "style"],
      ["dis", 4, 4, "distance"],
      ["sur", 8, 2, "surface"],
    ]) {
      const mask = ((1 << n) - 1) << off;
      if (!(bits & mask) || ci[k] < 0) continue;
      if (!(bits & (1 << (off + ci[k])))) why.push(label);
    }
    return why.length ? why : null;
  }
  /** Únicas herdadas que os pais e avós podem passar: id da herdada → quem passa. */
  function parentInherited(t) {
    const m = new Map();
    (t.p || []).forEach((n, j) => {
      if (!n) return;
      const card = CARD_OF_NAME.get(n) || CARD_OF_NAME.get(L.baseName(n));
      const u = card && (window.CM_UNIQUE_SKILL || {})[card];
      if (u && !m.has(u + 800000)) m.set(u + 800000, PAR[j]);
    });
    return m;
  }
  /** Skills que as cartas do deck dão (dicas e eventos): id → nomes das cartas. */
  function deckSkills(t) {
    const m = new Map();
    for (const key of t.d || []) {
      const c = key && CARD.get(key);
      const cs = c && (window.CM_CARD_SKILLS || {})[c.id];
      if (!cs) continue;
      for (const id of [...cs[0], ...cs[1]]) {
        if (!m.has(id)) m.set(id, []);
        if (!m.get(id).includes(c.n)) m.get(id).push(c.n);
      }
    }
    return m;
  }
  const skRar = (id) => {
    const r = skillRarity(id);
    return r === 6 ? 3 : id >= 900000 && id < 1000000 ? 2 : r === 2 ? 1 : 0;
  };
  // efeito: ícone sem o último dígito (a cor da raridade)
  const skEff = (id) => {
    const s = SKILLS[id] || SKILLS[id - 800000];
    return s ? Math.floor(s[2] / 10) : 0;
  };
  async function openSkillPicker(t, api) {
    await Promise.all([loadSkillInfo(), loadSkillNames()]);
    // montando a build de uma corrida: abre só com as skills que servem para a pista e o estilo
    if (!api.pool && pickerPvp) skPick.course = true;
    let dlg = $("#skpick");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "skpick";
      dlg.setAttribute("aria-label", "Skills");
      document.body.append(dlg);
    }
    const evo = evoOf(t);
    const parInh = parentInherited(t);
    const deckSk = deckSkills(t);
    // o que dá para escolher: skills compráveis (filtro Global/All) e as evoluções da Uma
    // api.pool: lista própria (ex.: debuffs recebidos), sem custo, deck nem "This course"
    const own = !!api.pool;
    const pool = own
      ? api.pool.map((id) => [id, id, false])
      : [
          ...SKILL_LIST.filter(
            ([id]) =>
              skillOk(id) &&
              ![...evo.values()].includes(id) &&
              // a Uma não herda a própria única (ela já tem)
              !ownInherited(id, CARD_OF_NAME.get(t.n)),
          ).map(([id]) => [id, id, false]),
          ...[...evo].map(([base, to]) => [to, base, true]),
        ];
    const effs = [...new Set(pool.map(([id]) => skEff(id)))]
      .filter(Boolean)
      .sort((a, b) => a - b);
    const effIcon = (e) => {
      const ic = (window.CM_SKILL_ICONS || []).find(
        (x) => Math.floor(x / 10) === e,
      );
      const i = SKILL_ICON_IDX.get(ic);
      return `<i class="skico" style="background-position:${((i % 15) * 100) / 14}% ${(Math.floor(i / 15) * 100) / 8}%"></i>`;
    };
    const chips = (key, names) =>
      names
        .map(
          (n, i) =>
            `<button type="button" class="tog ${skPick.x[key] && skPick.x[key].has(i) ? "ex" : ""}" data-skf="${key}" data-v="${i}" aria-pressed="${!!(skPick.f[key] && skPick.f[key].has(i))}">${n}</button>`,
        )
        .join("");
    dlg.innerHTML = `<div class="skphead">
        <input type="search" id="skp-q" placeholder="${own ? "Search debuffs…" : "Search skills…"}" value="${esc(skPick.q)}" autocomplete="off" aria-label="${own ? "Search debuffs" : "Search skills"}">
        <button type="button" class="btn skpftog" id="skp-ftog" aria-expanded="false">Filters</button>
        <button type="button" class="btn" id="skp-close" aria-label="Close">×</button>
      </div>
      <div class="skpfil">
        ${SKF.filter(([k]) => !(own && k === "pha"))
          .map(
            ([k, l, names]) =>
              `<div class="skpg"><span class="label">${l}</span><div>${chips(k, names)}</div></div>`,
          )
          .join("")}
        <div class="skpg skpeff"><span class="label">Effect</span><div>${effs.map((e) => `<button type="button" class="tog ${skPick.x.eff && skPick.x.eff.has(e) ? "ex" : ""}" data-skf="eff" data-v="${e}" aria-pressed="${!!(skPick.f.eff && skPick.f.eff.has(e))}">${effIcon(e)}</button>`).join("")}</div></div>
        <div class="skpg skpquick" ${own ? "hidden" : ""}><span class="label">Show</span><div>
          <button type="button" class="tog" data-skq="course" aria-pressed="${skPick.course}" ${pickerPvp ? "" : "disabled"}>Fits this race</button>
          <button type="button" class="tog" data-skq="deck" aria-pressed="${skPick.deck}" ${deckSk.size ? "" : 'disabled title="No cards in the deck"'}>From deck</button>
          <span class="seg psrc" role="group" aria-label="Skills shown"><button type="button" class="tog" data-src="global" aria-pressed="${skillSrc === "global"}">Global</button><button type="button" class="tog" data-src="all" aria-pressed="${skillSrc === "all"}">All (JP)</button></span>
        </div></div>
      </div>
      <div class="skplist" id="skp-list"></div>`;
    const has = (id) =>
      (api.list ? api.list() : t.plan.sk).some(
        ([x, , , e]) => x === id || (e && evo.get(x) === id),
      );
    const render = () => {
      const q = skPick.q.trim().toLowerCase();
      const f = skPick.f;
      const ok = ([id]) => {
        if (q && !skillName(id).toLowerCase().includes(q)) return false;
        const x = skPick.x;
        if (f.rar && f.rar.size && !f.rar.has(skRar(id))) return false;
        if (x.rar && x.rar.has(skRar(id))) return false;
        if (f.eff && f.eff.size && !f.eff.has(skEff(id))) return false;
        if (x.eff && x.eff.has(skEff(id))) return false;
        if (!own && skPick.course && skillMisfit(id, t)) return false;
        if (!own && skPick.deck && !deckSk.has(id)) return false;
        const bits = skillInfo(id)[0];
        for (const [k, , , off] of SKF.slice(1)) {
          if (own && k === "pha") continue;
          if (x[k] && [...x[k]].some((i) => bits & (1 << (off + i))))
            return false;
          if (!f[k] || !f[k].size) continue;
          if (![...f[k]].some((i) => bits & (1 << (off + i)))) return false;
        }
        return true;
      };
      const cost = (id) => (SKILLS[id] ? SKILLS[id][3] : 0);
      // dourada leva a branca de baixo junto (se ela ainda não está na build); a evoluída já
      // vem com o preço das duas
      const price = (id, base, ev) => {
        if (ev) return cost(id);
        const pre = L.skillPrereq(base, SKILLS);
        return cost(base) + (pre && !has(pre) ? cost(pre) : 0);
      };
      const list = pool.filter(ok).sort(
        (a, b) =>
          // as evoluções da própria Uma vêm primeiro
          (b[2] ? 1 : 0) - (a[2] ? 1 : 0) ||
          // únicas que os pais da build passam vêm primeiro
          (parInh.has(b[0]) ? 1 : 0) - (parInh.has(a[0]) ? 1 : 0) ||
          byGameOrder(a[0], b[0]),
      );
      $("#skp-list").innerHTML =
        list
          .slice(0, 400)
          .map(([id, base, ev]) => {
            const blk = !ev && api.blockedBy(id);
            const desc = skillInfo(id)[1];
            const mis = !own && skillMisfit(id, t);
            const tags = [
              parInh.has(id) && `<em class="sktag">${parInh.get(id)}</em>`,
              deckSk.has(id) &&
                `<em class="sktag skdk" title="${esc(deckSk.get(id).join(", "))}">Deck</em>`,
              mis && '<em class="sktag off">Off course</em>',
            ]
              .filter(Boolean)
              .join("");
            return `<button type="button" class="skp ${skillClass(id)} ${mis ? "misfit" : ""}" data-id="${id}" data-base="${base}" ${ev ? 'data-ev="1"' : ""} aria-pressed="${has(id)}" ${blk ? "disabled" : ""} title="${blk ? `In ${esc(skillName(blk[0]))}` : mis ? `Wrong ${mis.join(", ")} for this course` : ""}">${skillIcon(id)}<span class="skpn"><span class="skpt"><b>${esc(api.label ? api.label(id) : skillName(id))}</b>${tags}</span>${desc ? `<small class="skpd">${esc(desc)}</small>` : ""}</span><small class="skpc">${own ? (api.note ? api.note(id) : "") : price(id, base, ev) + " SP"}</small></button>`;
          })
          .join("") || '<p class="muted">No skill found.</p>';
    };
    render();
    dlg.querySelector("#skp-q").addEventListener("input", (e) => {
      skPick.q = e.target.value;
      render();
    });
    dlg.querySelector("#skp-ftog").addEventListener("click", (e) => {
      const open = dlg.classList.toggle("fopen");
      e.currentTarget.setAttribute("aria-expanded", open);
    });
    dlg.querySelectorAll("[data-skq]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = b.dataset.skq;
        skPick[k] = !skPick[k];
        b.setAttribute("aria-pressed", skPick[k]);
        saveSkPick();
        render();
      }),
    );
    dlg.querySelectorAll("[data-skf]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = b.dataset.skf,
          v = +b.dataset.v;
        // só estes → menos estes → nada
        const on = (skPick.f[k] ||= new Set());
        const off = (skPick.x[k] ||= new Set());
        if (on.has(v)) {
          on.delete(v);
          off.add(v);
        } else if (off.has(v)) off.delete(v);
        else on.add(v);
        b.setAttribute("aria-pressed", on.has(v));
        b.classList.toggle("ex", off.has(v));
        b.title = on.has(v)
          ? "Only these · click to hide them"
          : off.has(v)
            ? "Hidden · click to clear"
            : "";
        saveSkPick();
        render();
      }),
    );
    dlg.querySelectorAll("[data-src]").forEach((b) =>
      b.addEventListener("click", () => {
        skillSrc = b.dataset.src;
        try {
          localStorage.setItem(SKILL_SRC_KEY, skillSrc);
        } catch {
          /* sem localStorage */
        }
        openSkillPicker(t, api);
      }),
    );
    $("#skp-list").addEventListener("click", (e) => {
      const b = e.target.closest("[data-id]");
      if (!b || b.disabled) return;
      const id = +b.dataset.id,
        base = +b.dataset.base;
      if (has(id)) api.remove(base);
      else api.add(base, !!b.dataset.ev);
      render();
    });
    const close = () => {
      dlg.close();
      api.done();
    };
    dlg.querySelector("#skp-close").addEventListener("click", close);
    dlg.onclick = (e) => {
      if (e.target === dlg) close();
    };
    dlg.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#skp-q").focus();
  }

  /** Evoluções da versão da Uma: skill base → skill evoluída. */
  // skills mostradas: só as do Global (padrão) ou todas (base do JP)
  const SKILL_SRC_KEY = "cmcomps:skillsrc";
  let skillSrc = "global";
  try {
    if (localStorage.getItem(SKILL_SRC_KEY) === "all") skillSrc = "all";
  } catch {
    /* sem localStorage */
  }
  const skillOk = (id) => skillSrc === "all" || !(SKILLS[id] && SKILLS[id][5]);
  const evoOf = (t) =>
    new Map(
      ((window.CM_EVO || {})[CARD_OF_NAME.get(t.n)] || []).filter(
        ([base, to]) => skillOk(base) && skillOk(to),
      ),
    );
  /** Janela com as condições de uma evolução, como o "!" do jogo. */
  async function evoPopup(anchor, from, to) {
    await loadSkillInfo(); // condições das evoluções ficam em skillinfo.js
    document.querySelector(".evopop")?.remove();
    const txt = window.CM_EVO_TXT || [];
    const groups = (window.CM_EVO_COND || {})[to] || [];
    const pop = document.createElement("div");
    pop.className = "evopop";
    pop.setAttribute("role", "dialog");
    pop.innerHTML = `<div class="evohead"><span class="skill ${skillClass(from)}">${skillIcon(from)}${esc(skillName(from))}</span><span aria-hidden="true">⟶</span><span class="skill sk-evo">${skillIcon(to)}${esc(skillName(to))}</span></div>
      <ol>${groups.map((g) => `<li>${g.map((i) => esc(txt[i] || "")).join('<small class="muted"> or </small>')}</li>`).join("") || '<li class="muted">Unknown conditions.</li>'}</ol>`;
    document.body.append(pop);
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    pop.style.left = `${Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 8))}px`;
    pop.style.top = `${window.scrollY + r.bottom + 6}px`;
    const close = (e) => {
      if (e.type === "keydown" ? e.key !== "Escape" : pop.contains(e.target))
        return;
      pop.remove();
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
    setTimeout(() => {
      document.addEventListener("click", close);
      document.addEventListener("keydown", close);
    });
  }
  function planRowHtml(plan, row, evo) {
    const [id, hint, whiteHint, evolved] = row;
    const to = evo.get(id);
    const shown = to && evolved ? to : id;
    const cost = L.planSkillCost(plan, SKILLS, row);
    // dourada (ou ◎) com a branca dentro: um selo só com as duas dicas ("Lv3 · ○1");
    // a caixinha mostra uma linha para cada, com o nome
    const pre = L.skillPrereq(id, SKILLS);
    const inner = pre && !plan.sk.some(([x]) => x === pre) ? pre : null;
    const pct = (n) => Math.round(L.HINT_DISCOUNT[n] * 100);
    const items = (pfx) =>
      [0, 1, 2, 3, 4, 5].map((n) => ({
        v: n,
        label: n ? `Hint ${n} (−${pct(n)}%)` : "No hint",
        html: n
          ? `<span class="hb">${pfx}Lv${n}<small>−${pct(n)}%</small></span>`
          : `<span class="hb off">${pfx}–</span>`,
      }));
    const h = hint || 0,
      wh = whiteHint || 0;
    const badge = inner
      ? `<span class="hb ${h || wh ? "" : "off"}">${h ? `Lv${h}` : "Hint"}<span class="hbw ${wh ? "" : "off"}">○${wh ? wh : ""}</span></span>`
      : `<span class="hb ${h ? "" : "off"}">${h ? `Lv${h}` : "Hint"}</span>`;
    const hintCtl = `<span class="hsel" title="${inner ? `Hints: ${esc(skillName(id))} and ${esc(skillName(inner))} (included)` : `Hint of ${esc(skillName(id))}`}">${gameSelectMulti(
      [
        {
          attrs: `data-hint="${id}"`,
          items: items(""),
          value: h,
          title: skillName(id),
        },
        ...(inner
          ? [
              {
                attrs: `data-whint="${id}"`,
                items: items(""),
                value: wh,
                title: `${skillName(inner)} (included)`,
              },
            ]
          : []),
      ],
      badge,
      `Hint of ${skillName(id)}`,
    )}</span>`;
    const mis = window.CM_SKILL_INFO && planT && skillMisfit(shown, planT);
    return `<li data-sk="${id}" class="${mis ? "misfit" : ""}" ${mis ? `title="Wrong ${mis.join(", ")} for this course"` : ""}>
      <span class="pname"><span class="skill ${skillClass(shown)}" title="${esc(skillName(shown))}${shown !== id ? ` · evolved from ${esc(skillName(id))}` : ""}">${skillIcon(shown)}${esc(skillName(shown))}</span>${to ? `<button type="button" class="evoinfo" data-evoinfo="${to}" data-from="${id}" aria-label="Evolution conditions">!</button>` : ""}</span>
      ${to ? `<button type="button" class="btn pevo" data-evo="${id}" aria-pressed="${!!evolved}">${evolved ? "Evolved" : "Evolve"}</button>` : "<span></span>"}
      <span class="phint">${hintCtl}</span>
      <b class="num spc">${cost}<small> SP</small></b>
      <button type="button" class="x" data-rmsk="${id}" aria-label="Remove ${esc(skillName(id))}">×</button>
    </li>`;
  }
  function uniqueRow(t) {
    const card = CARD_OF_NAME.get(t.n);
    const id =
      card &&
      ((window.CM_UNIQUE_SKILL || {})[card] ||
        UNIQUE_ID.get(UNIQUE_BY_CARD[card]));
    if (!id) return "";
    return `<li class="puniq"><span class="skill sk-uniq">${skillIcon(id)}${esc(skillName(id))}</span><span></span><label class="pulv"><small class="muted">Unique Lv</small><select data-pulv aria-label="Unique level">${[1, 2, 3, 4, 5, 6].map((n) => `<option ${n === ulvOf(t) ? "selected" : ""}>${n}</option>`).join("")}</select></label><b class="num spc">0<small> SP</small></b><span></span></li>`;
  }
  let planT = null; // Uma da build aberta (para marcar skills fora da pista)
  function planHtml(t) {
    planT = t;
    if (!window.CM_SKILL_INFO)
      loadSkillInfo().then(() => {
        const box = document.querySelector(".rplan");
        if (box && planT === t) box.dispatchEvent(new window.Event("skinfo"));
      });
    const p = t.plan;
    const evo = evoOf(t);
    const total = L.planSp(p, SKILLS);
    // S … G com os ícones do jogo, e "–" (sem aptidão)
    const aptItems = [
      ...L.APT_LETTERS.slice(1)
        .map((l, i) => ({ v: i + 1, label: l, html: aptIcon(i + 1) }))
        .reverse(),
      { v: 0, label: "–", html: '<span class="gsel-none">–</span>' },
    ];
    const apts = APT_GROUPS.map(
      ([g, idx, names]) =>
        `<div class="papt"><small>${g}</small>${idx
          .map(
            (i, n) =>
              `<label><small>${names[n]}</small><span class="aptpick">${gameSelect(`data-apt="${i}"`, aptItems, p.apt[i] || 0, names[n])}</span></label>`,
          )
          .join("")}</div>`,
    ).join("");
    const gold = p.sk.filter(([id]) => skillRarity(id) === 2).length;
    return `<div class="rvet rplan">
      <div class="label rvhead"><span>Plan ${ratingHtml(t, p)}</span>${t.isB || (pickerPvp && pickerPvp.sim) ? "" : '<span><button type="button" class="btn" data-vact="link">Link a veteran</button><button type="button" class="btn" data-vact="noplan">Discard plan</button></span>'}</div>
      <div class="pstats">${STAT_NAMES.map((n, i) => `<label><small>${n}</small><span class="pin"><b class="rk" data-rk="${i}">${rankHtml(p.st[i])}</b><input type="number" min="0" max="2000" step="10" inputmode="numeric" data-st="${i}" value="${p.st[i] || ""}" placeholder="–"></span></label>`).join("")}</div>
      <div class="papts">${apts}</div>
      <div class="label">Skills</div>
      <ol class="pskills">${uniqueRow(t)}${p.sk
        .slice()
        .sort((a, b) =>
          byGameOrder(
            a[3] && evo.get(a[0]) ? evo.get(a[0]) : a[0],
            b[3] && evo.get(b[0]) ? evo.get(b[0]) : b[0],
          ),
        )
        .map((x) => planRowHtml(p, x, evo))
        .join(
          "",
        )}<li class="padd"><button type="button" data-browse>+ Add skill</button></li></ol>
      <div class="ptotal"><span class="muted">${p.sk.length + (uniqueRow(t) ? 1 : 0)} skills${gold ? ` · ${gold} gold` : ""}</span><label class="pfast"><input type="checkbox" data-fast ${p.fast ? "checked" : ""}> Fast Learner <small class="muted">−10%</small></label><span class="psum"><span>Total <b class="num">${total.toLocaleString("en")}</b> SP</span><small class="muted" title="Like Hakuraku: every skill at full price (no hints, no Fast Learner), plus the white inside each gold">Effective <b class="num">${L.effectiveSp(p, SKILLS).toLocaleString("en")}</b> SP</small></span></div>
    </div>`;
  }
  /** Rating da build (評価点), do jeito que o jogo calcula no fim do treino. */
  function buildRating(t, b) {
    const evo = evoOf(t);
    const ids = b.sk
      .filter(([id]) => id >= 200000) // a única entra à parte, pelo nível
      .map(([id, , , ev]) => (ev && evo.get(id)) || id);
    let u = uniqueOf(t);
    // carta de 1–2★: a única vale 120 por nível; despertada a 3★ ou mais vira a versão
    // de 3★ (id + 90000), que vale 170
    if (u && u < 100000 && t.stars !== 2) u += 90000;
    return L.rating(b, ids, u ? [u, ulvOf(t)] : null, window.CM_GRADES || {});
  }
  /** A carta da Uma é de 1–2★ (a única muda de valor quando ela vai a 3★). */
  const lowStarCard = (t) => {
    const u = uniqueOf(t);
    return !!u && u < 100000;
  };
  /** Só o total: o do jogo para veteran importada; senão, o calculado. */
  function ratingTotal(t, b) {
    if (!b.id) return buildRating(t, b).total; // build planejada
    if (b.score) return b.score;
    const u = b.sk.find(([id]) => id < 200000);
    return L.rating(
      b,
      b.sk.filter(([id]) => id >= 200000).map(([id]) => id),
      u ? [u[0], u[1] || 1] : null,
      window.CM_GRADES || {},
    ).total;
  }
  /** Rodapé da veteran: skills e o SP efetivo (como no Hakuraku: tudo a preço cheio, com a branca de cada dourada). */
  function vetSpHtml(v) {
    const sk = v.sk.filter(([id]) => id >= 200000);
    if (!sk.length) return "";
    const gold = sk.filter(([id]) => skillRarity(id) === 2).length;
    // a única conta como skill também
    const n = sk.length + (v.sk.some(([id]) => id < 200000) ? 1 : 0);
    return `<div class="ptotal vsp"><span class="muted">${n} skills${gold ? ` · ${gold} gold` : ""}</span><span class="psum"><span title="Like Hakuraku: every skill at full price, plus the white inside each gold">Effective <b class="num">${L.effectiveSp(v, SKILLS).toLocaleString("en")}</b> SP</span></span></div>`;
  }
  /** Chip com o rating de uma veteran (ícone do rank e o total). */
  function vetRateChip(v) {
    const r = v && v.sk && ratingTotal(null, v);
    return r
      ? `<span class="chip vrate" title="Rating">${rankIcon(L.rankOf(r).rank)}${r.toLocaleString("en")}</span>`
      : "";
  }
  /** Rating de uma veteran: o do jogo (vem no arquivo importado) ou, sem ele, o calculado. */
  function vetRatingHtml(v) {
    const u = v.sk.find(([id]) => id < 200000);
    const r = L.rating(
      v,
      v.sk.filter(([id]) => id >= 200000).map(([id]) => id),
      u ? [u[0], u[1] || 1] : null,
      window.CM_GRADES || {},
    );
    const total = v.score || r.total;
    return rateBadge(
      total,
      v.score
        ? "Rating from the game"
        : `Stats ${fmtN(r.stats)} · Skills ${fmtN(r.skills)} · Unique ${fmtN(r.unique)}`,
    );
  }
  const fmtN = (x) => Math.round(x).toLocaleString("en");
  function rateBadge(total, title, extra = "") {
    const k = L.rankOf(total);
    return `<span class="prate" title="${esc(title)}"><small class="muted">Rating</small>${rankIcon(k.rank)}<b class="num">${fmtN(total)}</b>${k.next ? `<small class="muted">${fmtN(k.toNext)} to ${k.next}</small>` : ""}${extra}</span>`;
  }
  function ratingHtml(t, b) {
    const r = buildRating(t, b);
    const stars = lowStarCard(t)
      ? `<select class="pstars" data-stars aria-label="Card stars" title="Card stars (the unique is worth more from 3★)"><option value="3">3★+</option><option value="2" ${t.stars === 2 ? "selected" : ""}>1–2★</option></select>`
      : "";
    return rateBadge(
      r.total,
      `Stats ${fmtN(r.stats)} · Skills ${fmtN(r.skills)} · Unique Lv ${ulvOf(t)}: ${fmtN(r.unique)}`,
      stars,
    );
  }
  /** Liga os campos da build planejada (redesenha só o bloco dela). */
  /** owner: a Uma da aba Simulator (a Uma A, quando o editor é o da Uma B) */
  function bindPlan(card, t, persist, owner = t) {
    const box = card.querySelector(".rplan");
    if (!box) return;
    const p = t.plan;
    box.addEventListener("skinfo", () => redraw(), { once: true });
    const redraw = () => {
      persist();
      refreshHp(card, owner);
      box.outerHTML = planHtml(t);
      bindPlan(card, t, persist, owner);
    };
    box.querySelectorAll("[data-st]").forEach((inp) =>
      inp.addEventListener("input", () => {
        const n = parseInt(inp.value, 10);
        const i = +inp.dataset.st;
        p.st[i] = n > 0 ? Math.min(2000, n) : 0;
        const rk = box.querySelector(`[data-rk="${i}"]`);
        rk.innerHTML = rankHtml(p.st[i]);
        box.querySelector(".prate").outerHTML = ratingHtml(t, p);
        refreshHp(card, owner);
        persist();
      }),
    );
    box.querySelectorAll("[data-apt]").forEach((sel) =>
      sel.addEventListener("change", () => {
        p.apt[+sel.dataset.apt] = +sel.value;
        box.querySelector(".prate").outerHTML = ratingHtml(t, p);
        refreshHp(card, owner);
        persist();
      }),
    );
    // nível da única: o mesmo do "Unique Lv" da aba Simulator
    const ulv = box.querySelector("[data-pulv]");
    if (ulv)
      ulv.addEventListener("change", () => {
        uniqueLv = t.ulv = +ulv.value;
        try {
          localStorage.setItem("cmcomps:uniquelv", uniqueLv);
        } catch {
          /* sem armazenamento: vale só nesta sessão */
        }
        redraw();
      });
    box.addEventListener("change", (e) => {
      if (!e.target.matches("[data-stars]")) return;
      t.stars = +e.target.value === 2 ? 2 : undefined;
      redraw();
    });
    box.querySelector("[data-fast]").addEventListener("change", (e) => {
      p.fast = e.target.checked;
      redraw();
    });
    box.querySelectorAll("[data-hint]").forEach((sel) =>
      sel.addEventListener("change", () => {
        const row = p.sk.find(([id]) => id === +sel.dataset.hint);
        if (row) row[1] = +sel.value;
        redraw();
      }),
    );
    box.querySelectorAll("[data-whint]").forEach((sel) =>
      sel.addEventListener("change", () => {
        const row = p.sk.find(([id]) => id === +sel.dataset.whint);
        if (row) row[2] = +sel.value;
        redraw();
      }),
    );
    box.querySelectorAll("[data-evoinfo]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        evoPopup(b, +b.dataset.from, +b.dataset.evoinfo);
      }),
    );
    box.querySelectorAll("[data-evo]").forEach((b) =>
      b.addEventListener("click", () => {
        const row = p.sk.find(([id]) => id === +b.dataset.evo);
        if (row) row[3] = row[3] ? 0 : 1;
        redraw();
      }),
    );
    box.querySelectorAll("[data-rmsk]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = +b.dataset.rmsk;
        p.sk = p.sk.filter(([x]) => x !== id);
        redraw();
      }),
    );
    // branca já incluída numa dourada da lista: só volta se tirar a dourada
    const blockedBy = (id) => L.skillBlocker(id, p.sk, SKILLS);
    const add = (id, evolve = false, quiet = false) => {
      if (!planAddSkill(p, id, evolve)) return;
      if (!quiet) redraw();
    };
    box.querySelector("[data-browse]").addEventListener("click", () =>
      openSkillPicker(t, {
        add: (id, ev) => add(id, ev, true),
        remove: (id) => (p.sk = p.sk.filter(([x]) => x !== id)),
        blockedBy,
        done: () => redraw(),
      }),
    );
  }
  /** Põe uma skill no plano (a dourada substitui a branca e tira a ◎ da mesma ○). */
  function planAddSkill(p, id, evolve = false) {
    if (L.skillBlocker(id, p.sk, SKILLS)) return false;
    const had = p.sk.find(([x]) => x === id);
    if (had && evolve) had[3] = 1;
    const pre = L.skillPrereq(id, SKILLS);
    const white = pre && p.sk.find(([x]) => x === pre);
    if (white) p.sk = p.sk.filter((x) => x !== white);
    p.sk = p.sk.filter(([x]) => !L.skillBlocker(x, [[id]], SKILLS));
    if (!p.sk.some(([x]) => x === id))
      p.sk.push([id, 0, white ? white[1] : 0, evolve ? 1 : 0]);
    return true;
  }
  /** Soma dos sparks azuis e rosas dos pais e avós + únicos e brancos. */
  const BLUE_KEYS = [1, 2, 3, 4, 5];
  const PINK_KEYS = [11, 12, 31, 32, 33, 34, 21, 22, 23, 24];
  /** Carta (versão) de um parent, para o spark verde (a única dele). */
  const greenKeyOf = (name) =>
    name
      ? CARD_OF_NAME.get(name) || CARD_OF_NAME.get(L.baseName(name)) || null
      : null;
  /** Spark de um tipo (blue/pink/green) num parent: { key, stars } ou null. */
  function sparkOf(t, j, kind) {
    for (const id of (t.pf && t.pf[j]) || []) {
      const f = L.splitFactor(id);
      if (L.factorKind(f.key) === kind) return f;
    }
    return null;
  }
  /** Troca o spark de um tipo num parent, mantendo os outros (brancos, corridas…). */
  function setSpark(t, j, kind, key, st) {
    const rest = (t.pf[j] || []).filter(
      (id) => L.factorKind(L.splitFactor(id).key) !== kind,
    );
    t.pf[j] = key && st ? [...rest, key * 100 + st] : rest;
  }
  /** Soma dos sparks azuis e rosas dos pais e avós + únicos e brancos (e o editor deles). */
  function lineageSparksHtml(t) {
    const all = (t.pf || []).flat();
    const filled = [0, 1, 2, 3, 4, 5].filter((j) => t.p[j]);
    if (!filled.length) return "";
    const by = new Map();
    let greens = 0,
      whites = 0;
    for (const id of all) {
      const { key, stars: st } = L.splitFactor(id);
      const kind = L.factorKind(key);
      if (kind === "blue" || kind === "pink")
        by.set(key, (by.get(key) || 0) + st);
      else if (kind === "green") greens += st;
      else whites++;
    }
    const chips = [...by.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(
        ([key, n]) =>
          `<span class="spark sp-${L.factorKind(key)}">${esc(factorName(key))} <b>${n}★</b></span>`,
      )
      .join("");
    const starSel = (j, kind, f) =>
      `<select data-sst="${j}" data-kind="${kind}" aria-label="${kind} stars" ${kind !== "green" && !f ? "disabled" : ""}>${[0, 1, 2, 3].map((n) => `<option value="${n}" ${(f ? f.stars : 0) === n ? "selected" : ""}>${n ? "★".repeat(n) : "–"}</option>`).join("")}</select>`;
    const typeSel = (j, kind, keys, f) =>
      `<select data-skey="${j}" data-kind="${kind}" aria-label="${kind} spark">${["", ...keys].map((k) => `<option value="${k}" ${(f ? f.key : "") === k ? "selected" : ""}>${k ? esc(FACTORS[k]) : "–"}</option>`).join("")}</select>`;
    const rows = filled
      .map((j) => {
        const blue = sparkOf(t, j, "blue"),
          pink = sparkOf(t, j, "pink"),
          green = sparkOf(t, j, "green");
        return `<div class="sprow">
          <span class="spwho"><span class="av">${charImg(t.p[j])}</span><span><small class="muted">${PAR[j]}</small><b>${esc(t.p[j])}</b></span></span>
          <span class="spf sp-blue">${typeSel(j, "blue", BLUE_KEYS, blue)}${starSel(j, "blue", blue)}</span>
          <span class="spf sp-pink">${typeSel(j, "pink", PINK_KEYS, pink)}${starSel(j, "pink", pink)}</span>
          <span class="spf sp-green" ${greenKeyOf(t.p[j]) ? "" : 'title="Unknown version"'}><small>Unique</small>${starSel(j, "green", green)}</span>
        </div>`;
      })
      .join("");
    return `<div class="lsparks"><div class="label rvhead"><span>Sparks from parents</span><button type="button" class="btn spedit" aria-expanded="${sparkEdit}">${sparkEdit ? "Done" : "Edit sparks"}</button></div>
      <div class="sparks">${chips}${greens ? `<span class="spark sp-green">Unique <b>${greens}★</b></span>` : ""}${whites ? `<span class="spark sp-skill">${whites} white sparks</span>` : ""}${all.length ? "" : '<span class="muted">No sparks yet.</span>'}</div>
      <div class="spgrid" ${sparkEdit ? "" : "hidden"}>${rows}</div></div>`;
  }

  function runnerHtml(t, k, big = false, total = L.WINS_TOTAL) {
    const slot = (cls, inner, attrs, label, empty, extra = "") =>
      `<button type="button" class="slot ${cls} ${inner ? "filled" : ""}" ${attrs} aria-label="${esc(label)}" title="${esc(label)}">${inner || empty}${extra}</button>`;
    const parent = (j) =>
      slot(
        j === 0 || j === 3 ? "par" : "gp",
        t.p[j] ? charImg(t.p[j]) : "",
        `data-p="${j}"`,
        `${PAR[j]}: ${t.p[j] || "empty"}${t.pf && t.pf[j] && t.pf[j].length ? " (sparks saved)" : ""}`,
        PAR[j],
        t.p[j] && t.pf && t.pf[j] && t.pf[j].length
          ? '<span class="pfdot" aria-hidden="true">✦</span>'
          : "",
      );
    const lbSelect = (j) =>
      `<select class="lb" data-lb="${j}" aria-label="Limit break of card ${j + 1}" ${t.d[j] ? "" : 'disabled style="visibility:hidden"'}>${L.LB_LABELS.map((x, n) => `<option value="${n}" ${(t.lb[j] ?? 4) === n ? "selected" : ""}>${x}</option>`).join("")}</select>`;
    const deck = t.d
      .map((c, j) => {
        const borrowed = j === L.BORROWED_SLOT;
        const card = slot(
          borrowed ? "borrow" : "",
          c ? cardImg(c) : "",
          `data-d="${j}"`,
          `${borrowed ? "Borrowed card" : "Card " + (j + 1)}: ${c ? c.replace("\n", " ") : "empty"}`,
          borrowed ? "" : "+",
          borrowed ? '<span class="tag">BORROW</span>' : "",
        );
        return `<div class="dcell">${card}${big ? lbSelect(j) : ""}</div>`;
      })
      .join("");
    return `<article class="panel runner ${big ? "big" : ""} ${big && cardTab === "race" ? "wide" : ""} ${t.ro === "Debuffer" ? "debuff" : ""}" data-k="${k}">
    <div class="rtop ${big && t.n ? foldCls(foldOpen("uma-head")) : ""}"><div class="rpic">${slot("main", t.n ? charImg(t.n, true) : "", "", t.n ? `Change ${t.n}` : "Choose Uma", '<span class="plus">+</span>')}${big && t.n ? growthHtml(t.n) : ""}</div>
      <div><button type="button" class="rname">${t.n ? esc(t.n) : `<span style="color:var(--muted)">Choose ${umaLabel(k)}</span>`}</button>${
        big && t.n
          ? `<span class="rsum">${esc(t.ro)}${t.st ? ` · <span class="${stClass(t.st)}">${esc(t.st)}</span>` : ""} · WR ${umaWr(t, total)}</span><button type="button" class="foldh rfoldh" data-fold="uma-head" aria-expanded="${foldOpen("uma-head")}" aria-label="Show or hide the details"><span class="chev" aria-hidden="true"></span></button>`
          : ""
      }
        <div class="fields">
          <label class="nolab"><select name="ro" aria-label="Ace or Debuffer">${ROLES.map((r) => `<option ${t.ro === r ? "selected" : ""}>${r}</option>`).join("")}</select></label>
          <label class="nolab"><select name="st" class="${stClass(t.st)}" aria-label="Style"><option value="">Style —</option>${STYLES.map((s) => `<option ${t.st === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
          <label>Wins<span class="wins"><input name="w" type="number" min="0" max="${t.r || total || ""}" inputmode="numeric" value="${t.w ?? ""}" aria-label="Wins"><span class="of">/ ${t.r || total || "?"}</span></span></label>
          <label>Races<span class="wins"><input name="r" type="number" min="1" inputmode="numeric" value="${t.r ?? ""}" placeholder="${total || ""}" aria-label="Races this Uma ran (empty = all ${total || "races of this PvP"})"></span></label>
          <div class="wrbox"><span class="label">WR</span><b class="num wrp">${umaWr(t, total)}</b></div>
        </div>${big && k >= L.TEAM_SIZE ? `<button type="button" class="btn rmuma" id="rm-uma">Remove this Uma</button>` : ""}</div></div>
    ${
      big
        ? `<div class="cbody"><div class="ctabs" role="tablist" aria-label="Uma sections">${[
            ["pardeck", "Parents & Deck"],
            ["build", "Skills & Stats"],
            ...(pickerPvp && pickerPvp.m && t.n ? [["race", "Simulator"]] : []),
          ]
            .map(
              ([id, l]) =>
                `<button type="button" role="tab" data-ctab="${id}" aria-selected="${cardTab === id}">${l}</button>`,
            )
            .join("")}</div>
    <div class="ctab" data-tab="build" ${cardTab === "build" ? "" : "hidden"}>${t.n && umabCtx(t) ? umaSideHtml(t) : ""}${t.n && umabCtx(t) && umaSide === "b" ? umabHtml(t) : runnerVetHtml(t)}</div>
    <div class="ctab pdgrid" data-tab="pardeck" ${cardTab === "pardeck" ? "" : "hidden"}>
      <div><div class="label">Parents</div><div class="tree">
          ${parent(0)}${parent(3)}
          ${parent(1)}${parent(2)}${parent(4)}${parent(5)}
        </div>${lineageSparksHtml(t)}${affinityHtml(t)}</div>
      <div><div class="label deckhead"><span>Deck</span>${rbHtml(t)}</div><div class="deck">${deck}</div>${rbListHtml(t)}</div>
    </div>
    <div class="ctab" data-tab="race" ${cardTab === "race" ? "" : "hidden"}>${cardTab === "race" ? raceTabHtml(t) : ""}</div></div>`
        : `<div class="lower">
      <div><div class="label">Parents</div>
        <div class="tree">
          ${parent(0)}${parent(3)}
          ${parent(1)}${parent(2)}${parent(4)}${parent(5)}
        </div></div>
      <div><div class="label deckhead"><span>Deck</span></div><div class="deck">${deck}</div></div>
    </div>`
    }
  </article>`;
  }

  /* ---------- seletor de Uma / carta ---------- */
  let picker = null;
  // PvP da página aberta: o seletor só mostra Umas e cartas lançadas até ele
  let pickerPvp = null;
  const glEndOf = (id) => {
    const e = (window.CM_SCHEDULE || {})[id];
    return e && !e.est && L.validDate(e.end) ? e.end : null;
  };
  // cada PvP usa o próprio limite: o que saiu até a véspera da final
  const inPvp = (item) => {
    if (!pickerPvp || (picker && picker.anyPvp)) return true;
    // campeonato: Umas e cartas só se saíram no Global até a véspera da corrida
    // (pelo menos 1 dia para treinar); corrida sem data: o que já saiu até hoje
    if (pickerPvp.tour)
      return (
        !!item.re &&
        item.re <
          (pickerPvp.date ||
            L.addDays(new Date().toISOString().slice(0, 10), 1))
      );
    return L.releasedBy(item, pickerPvp, glEndOf(pickerPvp.id));
  };
  let pickerRecs = new Set(); // cartas recomendadas (PvP e estilo da Uma aberta)
  let pickerPvpId = null; // id do PvP da página de Uma aberta
  let pickerUmas = new Map(); // Umas recomendadas (nome → % de uso no JP)
  let pickerBlocked = null; // campeonato: personagens que não podem correr (nome → motivo)
  const pickerState = {
    q: "",
    rarity: new Set(),
    type: new Set(),
    mode: "chars", // "chars" ou "vets" (lista de veterans)
    sameOnly: false,
    srv: "g", // Simulator livre: "g" só as do Global; "" todas (JP)
  };

  function openPicker(
    kind,
    current,
    title,
    onPick,
    score = null,
    off = null,
    vets = null, // { onPick(veteran), base } → aba "My veterans" (ou kind "vet")
  ) {
    picker = {
      kind,
      onPick,
      score,
      umas: pickerUmas,
      blocked: pickerBlocked,
      off, // personagens visíveis mas não selecionáveis (nome base → motivo)
      vets,
    };
    pickerState.mode = kind === "vet" ? "vets" : "chars";
    pickerState.sameOnly = !!(vets && vets.base);
    pickerState.q = "";
    $("#pk-q").value = "";
    $("#pk-title").textContent = title;
    $("#pk-remove").hidden = !current;
    const fil = $("#pk-fil");
    fil.hidden = kind !== "card" && !vets;
    fil.innerHTML =
      kind === "card"
        ? ["SSR", "SR"]
            .map(
              (r) =>
                `<button type="button" class="tog ico rar" data-rar="${r}" aria-pressed="${pickerState.rarity.has(r)}" title="${r}" aria-label="${r}"><img src="icons/ui/${r.toLowerCase()}.webp" alt=""></button>`,
            )
            .join("") +
          '<span style="width:8px"></span>' +
          TYPES.map(
            (t) =>
              `<button type="button" class="tog ico" data-ty="${t}" aria-pressed="${pickerState.type.has(t)}" title="${t}" aria-label="${t}"><img src="icons/ui/${t.toLowerCase()}.webp" alt=""></button>`,
          ).join("")
        : "";
    if (vets) {
      fil.innerHTML =
        (kind === "char"
          ? `<button type="button" class="tog" data-mode="chars" aria-pressed="true">Characters</button><button type="button" class="tog" data-mode="vets" aria-pressed="false">My veterans (${listedVets().filter((v) => v.fac.length || v.par.length).length})</button>`
          : "") +
        (vets.base
          ? `<button type="button" class="tog" data-same aria-pressed="true">Only ${esc(L.baseName(vets.base))}</button>`
          : "");
      fil.querySelectorAll("[data-mode]").forEach((b) =>
        b.addEventListener("click", () => {
          pickerState.mode = b.dataset.mode;
          fil
            .querySelectorAll("[data-mode]")
            .forEach((x) => x.setAttribute("aria-pressed", x === b));
          renderPicker();
        }),
      );
      const same = fil.querySelector("[data-same]");
      if (same)
        same.addEventListener("click", () => {
          pickerState.sameOnly = !pickerState.sameOnly;
          same.setAttribute("aria-pressed", pickerState.sameOnly);
          renderPicker();
        });
    }
    fil.querySelectorAll(".tog[data-rar], .tog[data-ty]").forEach((b) =>
      b.addEventListener("click", () => {
        const set = b.dataset.rar ? pickerState.rarity : pickerState.type;
        const v = b.dataset.rar || b.dataset.ty;
        set.has(v) ? set.delete(v) : set.add(v);
        b.setAttribute("aria-pressed", set.has(v));
        renderPicker();
      }),
    );
    renderPicker();
    $("#picker").showModal();
    $("#pk-q").focus();
  }

  // com affinity: da maior para a menor, com as versões da mesma personagem
  // sempre juntas (a original primeiro); empates mantêm a ordem do jogo.
  // Sem affinity: Umas do meta do JP primeiro, da mais para a menos usada
  function withGroups(rows) {
    const groups = new Map();
    for (const r of rows) {
      const g = groups.get(r.base);
      if (g) g.max = Math.max(g.max, r.sc ?? 0);
      else groups.set(r.base, { max: r.sc ?? 0, first: r.i });
    }
    for (const r of rows) r.group = groups.get(r.base);
    return rows;
  }
  function byAffinityGrouped(a, b) {
    const ga = a.group,
      gb = b.group;
    return (
      gb.max - ga.max ||
      ga.first - gb.first ||
      (b.sc ?? 0) - (a.sc ?? 0) ||
      (a.c.n === a.base ? 0 : 1) - (b.c.n === b.base ? 0 : 1) ||
      a.i - b.i
    );
  }

  /**
   * Simulator livre: todas as Umas, com o filtro Global (as que já saíram no Global) ou
   * All (JP). Chamar logo depois de openPicker.
   */
  function pickerAllUmas() {
    picker.anyPvp = true;
    picker.srv = true;
    const fil = $("#pk-fil");
    fil.hidden = false;
    fil.insertAdjacentHTML(
      "afterbegin",
      `<span class="pksrv">${[
        ["g", "Global"],
        ["", "All (JP)"],
      ]
        .map(
          ([v, l]) =>
            `<button type="button" class="tog" data-srv="${v}" aria-pressed="${pickerState.srv === v}">${l}</button>`,
        )
        .join("")}</span>`,
    );
    fil.querySelectorAll("[data-srv]").forEach((b) =>
      b.addEventListener("click", () => {
        pickerState.srv = b.dataset.srv;
        fil
          .querySelectorAll("[data-srv]")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        renderPicker();
      }),
    );
    renderPicker();
  }
  /** Já saiu no Global (data oficial ou estimada até hoje). */
  const outInGlobal = (item) => {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return !!item.re && item.re <= today;
  };

  function renderPicker() {
    const q = pickerState.q.toLowerCase();
    const list = $("#pk-list");
    list.classList.toggle("cards", picker.kind === "card");
    list.classList.toggle("vlist", pickerState.mode === "vets");
    if (pickerState.mode === "vets") return renderVetPicker(q, list);
    const items =
      picker.kind === "char"
        ? withGroups(
            CAT.chars
              .filter(
                (c) =>
                  inPvp(c) &&
                  (!picker.srv || !pickerState.srv || outInGlobal(c)) &&
                  !(picker.blocked && picker.blocked.has(tourKey(c.n))) &&
                  (!q || c.n.toLowerCase().includes(q)),
              )
              .map((c, i) => ({
                c,
                i,
                base: L.baseName(c.n),
                sc: picker.score ? picker.score(c.n) : null,
                use: picker.umas.get(c.n),
              })),
          )
            .sort(
              picker.score
                ? byAffinityGrouped
                : (a, b) => (b.use || 0) - (a.use || 0),
            )
            .map(({ c, sc, use, base }) => {
              const off = picker.off && picker.off.get(base);
              return `<button type="button" data-v="${esc(c.n)}" class="${use ? "rec" : ""} ${off ? "off" : ""}" ${off ? `disabled title="${esc(off)}"` : ""}><span class="im">${charImg(c.n)}${sc != null && !off ? `<b class="aff num" title="Affinity">${sc}</b>` : ""}${use ? `<b class="recb" title="Used by ${use}% of the JP top">Rec ${Math.round(use)}%</b>` : ""}</span><span>${esc(c.n)}</span></button>`;
            })
        : CAT.cards
            .filter(
              (c) =>
                inPvp(c) &&
                (!q || (c.n + " " + c.t).toLowerCase().includes(q)) &&
                (!pickerState.rarity.size || pickerState.rarity.has(c.r)) &&
                (!pickerState.type.size || pickerState.type.has(c.ty)),
            )
            // recomendadas deste PvP primeiro, com o selo "Rec"
            .map((c) => ({ c, rec: pickerRecs.has(String(c.id)) }))
            .sort((a, b) => b.rec - a.rec)
            .map(({ c, rec }) => {
              // cartas que não podem entrar (ex.: da mesma personagem que a Uma)
              const off = picker.off && picker.off.get(L.baseName(c.n));
              return `<button type="button" data-v="${esc(c.k)}" class="${rec ? "rec" : ""} ${off ? "off" : ""}" ${off ? `disabled title="${esc(off)}"` : ""}><span class="im">${cardImg(c.k)}${rec ? '<b class="recb">Rec</b>' : ""}</span><span><b>${esc(c.n)}</b><br><small>${esc(c.t)}</small></span></button>`;
            });
    list.innerHTML = items.length
      ? items.join("")
      : '<p class="empty">Nothing found with this filter.</p>';
    list
      .querySelectorAll("button")
      .forEach((b) => b.addEventListener("click", () => pick(b.dataset.v)));
  }

  /** Lista de veterans no seletor (ligar à Uma do PvP ou usar como parent). */
  function renderVetPicker(q, list) {
    const base = picker.vets.base ? L.baseName(picker.vets.base) : null;
    // como parent só servem as importadas (têm sparks e os próprios pais)
    const asParent = picker.kind === "char";
    const rows = listedVets()
      .filter(
        (v) =>
          (!asParent || v.fac.length || v.par.length) &&
          (!pickerState.sameOnly ||
            !base ||
            L.baseName(vetTitle(v)) === base) &&
          (!q ||
            vetTitle(v).toLowerCase().includes(q) ||
            v.nick.toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .map((v) => {
        const b = L.baseName(vetTitle(v));
        const off =
          (picker.off && picker.off.get(b)) ||
          (picker.blocked && picker.blocked.get(tourKey(vetTitle(v))));
        const style = L.VET_STYLES[v.style];
        const own = v.fac
          .map((f) => L.splitFactor(f))
          .filter(({ key }) => ["blue", "pink"].includes(L.factorKind(key)))
          .map(
            ({ key, stars: st }) =>
              `<span class="spark sp-${L.factorKind(key)}">${esc(factorName(key))} <b>${stars(st)}</b></span>`,
          )
          .join("");
        return `<button type="button" data-vid="${esc(v.id)}" class="${off ? "off" : ""}" ${off ? `disabled title="${esc(off)}"` : ""}>
          <span class="im">${charImg(vetTitle(v))}</span>
          <span class="vrow"><b>${esc(vetTitle(v))}</b>${v.nick ? ` <span class="nick">${esc(v.nick)}</span>` : ""}
            <small>${style ? `<span class="${stClass(style)}">${esc(style)}</span> · ` : ""}${v.st.join(" / ")} · ${esc(vetDate(v))}</small>
            ${own ? `<span class="sparks">${own}</span>` : ""}</span></button>`;
      });
    list.innerHTML = rows.length
      ? rows.join("")
      : `<p class="empty">${listedVets().length ? "No veteran matches." : "No veterans yet. Add them in the Veterans tab."}${asParent ? " Only veterans imported from the game JSON can be parents." : ""}</p>`;
    list.querySelectorAll("[data-vid]").forEach((b) =>
      b.addEventListener("click", () => {
        const v = vetById(b.dataset.vid);
        const done = picker.vets.onPick;
        $("#picker").close();
        if (v) done(v);
      }),
    );
  }

  function pick(value) {
    const done = picker.onPick;
    $("#picker").close();
    done(value);
  }

  $("#pk-q").addEventListener("input", (e) => {
    pickerState.q = e.target.value;
    renderPicker();
  });
  $("#pk-close").addEventListener("click", () => $("#picker").close());
  $("#pk-remove").addEventListener("click", () => pick(null));
  $("#picker").addEventListener("click", (e) => {
    if (e.target === $("#picker")) $("#picker").close();
  });

  /* ---------- compartilhar o time de um PvP como imagem ---------- */
  // Desenha num <canvas> com as mesmas artes do site (mesma origem, então a
  // imagem pode ser copiada/baixada). Cores fixas do tema escuro.
  const SH = {
    bg: "#08090e",
    panel: "#11131b",
    panel2: "#161d26",
    line: "#23303d",
    fg: "#e9ebf5",
    muted: "#93a7b8",
    faint: "#686e8f",
    accent: "#8fd8ec",
    pink: "#f070ab",
    loh: "#f0625e",
    tier: {
      Bronze: "#c98a5a",
      Silver: "#b9c2cc",
      Gold: "#e2b843",
      Platinum: "#7fdcd0",
    },
    place: {
      "1st": "#e2b843",
      "2nd": "#aab4bf",
      "3rd": "#d58a5c",
      "B 1st": "#8fd8ec",
    },
    style: {
      Runaway: "#96dcf8",
      "Front Runner": "#00b0f0",
      "Pace Chaser": "#00b050",
      "Late Surger": "#e9712f",
      "End Closer": "#ff4a4a",
    },
    font: (w, px) =>
      `${w} ${px}px Figtree, system-ui, -apple-system, "Segoe UI", sans-serif`,
  };
  const imgCache = new Map();
  const loadImg = (url) => {
    if (!imgCache.has(url))
      imgCache.set(
        url,
        new Promise((res) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = url;
        }),
      );
    return imgCache.get(url);
  };
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
  /** Desenha um arquivo do ATLAS (imagem solta ou pedaço de folha) cobrindo a caixa. */
  async function drawArt(ctx, file, x, y, w, h, r = 0, alignBottom = false) {
    const e = file && ATLAS[file];
    if (!e) return false;
    const im = await loadImg(typeof e === "string" ? e : e[0]);
    if (!im) return false;
    let sx = 0;
    let sy = 0;
    let sw = im.naturalWidth;
    let sh = im.naturalHeight;
    if (typeof e !== "string") {
      const [, c, rr, C, R] = e;
      sw /= C;
      sh /= R;
      sx = c * sw;
      sy = rr * sh;
    }
    const k = Math.max(w / sw, h / sh); // "cover"
    const cw = w / k;
    const ch = h / k;
    const ox = sx + (sw - cw) / 2;
    const oy = alignBottom ? sy + sh - ch : sy + (sh - ch) / 2;
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.drawImage(im, ox, oy, cw, ch, x, y, w, h);
    ctx.restore();
    return true;
  }
  /** Texto numa largura máxima: diminui a fonte até caber, e corta com "…" se precisar. */
  function fitText(ctx, text, x, y, maxW, px, weight = 600, min = 12) {
    let size = px;
    ctx.font = SH.font(weight, size);
    while (size > min && ctx.measureText(text).width > maxW) {
      size--;
      ctx.font = SH.font(weight, size);
    }
    let t = text;
    while (t.length > 1 && ctx.measureText(t).width > maxW)
      t = t.slice(0, -2) + "…";
    ctx.fillText(t, x, y);
  }
  function chip(ctx, text, x, y, color, filled = false, px = 15) {
    ctx.font = SH.font(700, px);
    const w = ctx.measureText(text).width + 20;
    const h = px + 12;
    rrect(ctx, x, y, w, h, h / 2);
    if (filled) {
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "#0b0f14";
    } else {
      ctx.fillStyle = SH.panel2;
      ctx.fill();
      ctx.fillStyle = color;
    }
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 10, y + h / 2 + 1);
    ctx.textBaseline = "alphabetic";
    return w;
  }
  /** Espaço com arte; vazio fica tracejado (azul-claro, ou rosa na emprestada). */
  async function slot(ctx, file, x, y, w, h, r, kind = "") {
    const ok = await drawArt(ctx, file, x, y, w, h, r);
    const color = kind === "borrow" ? "240,112,171" : hexRgb(SH.accent);
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    if (!ok) {
      ctx.fillStyle = kind ? `rgba(${color},0.08)` : SH.panel2;
      ctx.fill();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = kind ? `rgba(${color},0.8)` : SH.line;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (kind === "borrow") {
      ctx.strokeStyle = `rgb(${color})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Cores da imagem: sempre o tema escuro; com outra Uma no logo, as cores dela
  // (mesma conta do style.css para o modo escuro).
  const SH_BASE = {
    accent: SH.accent,
    panel2: SH.panel2,
    line: SH.line,
    muted: SH.muted,
  };
  /** Converte qualquer cor CSS (oklch, relativa…) em #rrggbb, para o canvas. */
  function cssToHex(css) {
    const el = document.createElement("span");
    el.style.color = css;
    document.body.appendChild(el);
    const c = getComputedStyle(el).color;
    el.remove();
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const g = cv.getContext("2d");
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
    return (
      "#" + [r, gg, b].map((v) => v.toString(16).padStart(2, "0")).join("")
    );
  }
  const hexRgb = (h) =>
    [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
  function themeShare() {
    const tc = document.documentElement.style.getPropertyValue("--tc").trim();
    const t = tc
      ? {
          accent: cssToHex(`oklch(from ${tc} max(l, 0.8) min(c, 0.17) h)`),
          panel2: cssToHex(`oklch(from ${tc} 0.205 0.018 h)`),
          line: cssToHex(`oklch(from ${tc} 0.29 0.025 h)`),
          muted: cssToHex(`oklch(from ${tc} 0.74 0.035 h)`),
        }
      : SH_BASE;
    Object.assign(SH, t);
    SH.place["B 1st"] = SH.accent;
  }

  /** Etiqueta "WINNER"/"TITLE" centrada em (cx, cy), sobre a arte da Uma. */
  function starPill(ctx, text, cx, cy, color, size = 15) {
    ctx.font = SH.font(800, size);
    const w = ctx.measureText(text).width + size * 1.6;
    const h = size * 1.9;
    rrect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = SH.panel;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#0b0f14";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  async function renderShare(id) {
    themeShare();
    const cm = CM_BY_ID.get(id);
    const d = record(id);
    const W = 1600;
    // só entram as partes que alguma das 3 Umas preencheu (pais, affinity, deck)
    const three = L.finalTeam(d).map((k) => d.team[k]);
    const affOf = (t) =>
      L.affinity(
        charaIdOf(t.n),
        t.p.map(charaIdOf),
        window.CM_AFFINITY,
        t.pw,
        G1_SADDLES,
      );
    // cada Uma empilha só as partes que tem, sem buracos; os 3 cards têm a altura do maior
    const shareBuildOf = (t) => {
      const b = (t.vet && vetById(t.vet)) || t.plan;
      return b && (b.st.some(Boolean) || b.sk.length) ? b : null;
    };
    const partsOf = (t) => ({
      build: !!(t.n && shareOpts.build && shareBuildOf(t)),
      par: !!t.n, // pais e deck sempre aparecem, com os espaços vazios, como no card do site
      aff: !!(t.n && affOf(t).parts.some((x) => x.value !== null)),
      deck: !!t.n,
    });
    const deckH = ((((1600 - 112 - 48) / 3 - 44 - 88 - 30) / 6) * 4) / 3 + 18;
    const heightOf = (t) => {
      const q = partsOf(t);
      return (
        196 +
        (q.build ? 76 : 0) +
        (q.par ? 72 : 0) +
        (q.deck ? deckH : 0) +
        (q.build || q.par || q.deck ? 10 : -20)
      );
    };
    const chh = Math.max(...three.map(heightOf));
    const H =
      216 +
      Math.max(chh, 230) +
      (L.otherUmas(d).some((k) => d.team[k].n) ? 92 : 0) +
      94;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");
    try {
      await document.fonts.ready;
    } catch (_) {
      /* sem fontes da web: usa as do sistema */
    }
    ctx.fillStyle = SH.bg;
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(260, 120, 0, 260, 120, 700);
    g.addColorStop(0, `rgba(${hexRgb(SH.accent)},0.10)`);
    g.addColorStop(1, `rgba(${hexRgb(SH.accent)},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // cabeçalho
    const P = 56;
    ctx.fillStyle = SH.muted;
    ctx.font = SH.font(700, 18);
    const top = [cm.sc, cm.nm].filter(Boolean).join(" · ").toUpperCase();
    ctx.fillText(top, P, 74);
    ctx.fillStyle = isLoh(cm.id) ? SH.loh : SH.fg;
    ctx.font = SH.font(800, 64);
    ctx.fillText(cm.id, P, 140);
    const idW = ctx.measureText(cm.id).width;
    const name = getName();
    if (name) {
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(600, 26);
      ctx.fillText(`· ${name}`, P + idW + 16, 138);
    }
    ctx.fillStyle = SH.muted;
    ctx.font = SH.font(500, 22);
    const course = [
      cm.tr,
      cm.m ? cm.m + "m" : "",
      cm.su,
      distOf(cm),
      cm.dir,
      cm.se,
      cm.we,
      cm.gr,
    ]
      .filter(Boolean)
      .join(" · ");
    ctx.fillText(course, P, 180);

    // resultado (direita)
    const lohMode = isLoh(id);
    const score = lohMode ? (d.rc ? L.lohWr(d) : 0) : L.ratingScore(d.rat);
    const tot = lohMode
      ? { wins: L.teamWins(d), races: d.rc || 0 }
      : L.roundTotals(d.rat);
    const rx = W - P;
    ctx.textAlign = "right";
    if (score) {
      ctx.fillStyle = SH.fg;
      ctx.font = SH.font(800, 58);
      ctx.fillText(pct(score), rx, 134);
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(600, 20);
      ctx.fillText(`WR · ${tot.wins} / ${tot.races} wins`, rx, 166);
    }
    ctx.textAlign = "left";
    const badge = lohMode ? L.lohRank(d.ls) : d.pl;
    if (badge) {
      ctx.font = SH.font(800, 26);
      const w = ctx.measureText(badge).width + 36;
      const x = score ? rx - 250 - w : rx - w;
      rrect(ctx, x, 92, w, 48, 24);
      ctx.fillStyle = lohMode
        ? SH.tier[badge.split(" ")[0]] || SH.accent
        : SH.place[d.pl] || SH.accent;
      ctx.fill();
      ctx.fillStyle = "#0b0f14";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, x + 18, 117);
      ctx.textBaseline = "alphabetic";
    }

    // as 3 Umas
    const gap = 24;
    const cw = (W - 2 * P - 2 * gap) / 3;
    const cy = 216;
    // builds (veteran ligada ou planejada): ganham um bloco no card, se o usuário quiser
    const buildOf = (t) => {
      const v = t.vet && vetById(t.vet);
      const b = v || t.plan;
      return b && (b.st.some(Boolean) || b.sk.length) ? b : null;
    };
    const withBuild = shareOpts.build && three.some(buildOf);
    const sprite = withBuild ? await loadImg("img/ranks.webp") : null;
    const drawRank = (r, x, y, size) => {
      const i = rankIdx(r);
      if (!sprite || i < 0) return;
      ctx.drawImage(
        sprite,
        (i % 10) * 50,
        Math.floor(i / 10) * 50,
        50,
        50,
        x,
        y,
        size,
        size,
      );
    };
    // destaque: Uma que venceu a final (CM) ou que ganhou o título (LoH)
    const star = isLoh(id)
      ? d.ti && d.team.find((t) => t.n === d.ti)
      : L.finalWinner(d, id);
    const starColor = isLoh(id) ? SH.tier.Platinum : SH.place["1st"];
    const starLabel = isLoh(id) ? "TITLE" : "WINNER";
    for (let k = 0; k < 3; k++) {
      const t = three[k];
      const x = P + k * (cw + gap);
      const isStar = star && star === t;
      rrect(ctx, x, cy, cw, Math.max(chh, 230), 22);
      ctx.fillStyle = SH.panel;
      ctx.fill();
      ctx.strokeStyle = isStar
        ? starColor
        : t.ro === "Debuffer"
          ? SH.loh + "aa"
          : SH.line;
      ctx.lineWidth = isStar ? 4 : t.ro === "Debuffer" ? 2 : 1;
      ctx.stroke();
      const ix = x + 22;
      if (!t.n) {
        ctx.fillStyle = SH.faint;
        ctx.font = SH.font(600, 22);
        ctx.fillText(`Uma ${k + 1} — empty`, ix, cy + 50);
        continue;
      }
      const c = CHAR.get(t.n);
      // arte + nome
      rrect(ctx, ix, cy + 22, 150, 150, 16);
      ctx.fillStyle = SH.panel2;
      ctx.fill();
      await drawArt(ctx, c && (c.s || c.i), ix, cy + 22, 150, 150, 16, true);
      if (isStar) starPill(ctx, starLabel, ix + 75, cy + 164, starColor);
      const tx = ix + 168;
      const tw = cw - 44 - 168;
      ctx.fillStyle = SH.fg;
      fitText(ctx, t.n, tx, cy + 56, tw, 25, 700, 15);
      let chx = tx;
      chx +=
        chip(
          ctx,
          t.ro,
          chx,
          cy + 72,
          t.ro === "Debuffer" ? SH.loh : SH.accent,
        ) + 8;
      if (t.st) chip(ctx, t.st, chx, cy + 72, SH.style[t.st] || SH.muted);
      const total = L.pvpRaces(d, id);
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(700, 15);
      ctx.fillText("WR", tx, cy + 146);
      ctx.fillStyle = SH.fg;
      ctx.font = SH.font(800, 34);
      ctx.fillText(umaWr(t, total), tx + 32, cy + 150);
      // rating da build (評価点), à direita do WR
      const rb = shareOpts.build && buildOf(t);
      if (rb) {
        const rt = ratingTotal(t, rb);
        const rx = x + cw - 22;
        ctx.textAlign = "right";
        ctx.fillStyle = SH.muted;
        ctx.font = SH.font(700, 13);
        ctx.fillText("RATING", rx, cy + 120);
        ctx.fillStyle = SH.fg;
        ctx.font = SH.font(800, 24);
        const txt = rt.toLocaleString("en");
        ctx.fillText(txt, rx, cy + 150);
        ctx.textAlign = "left";
        drawRank(
          L.rankOf(rt).rank,
          rx - ctx.measureText(txt).width - 32,
          cy + 127,
          28,
        );
      }
      if (t.w != null) {
        ctx.fillStyle = SH.muted;
        ctx.font = SH.font(500, 15);
        ctx.fillText(`${t.w} / ${t.r || total}`, tx + 34, cy + 172);
      }

      // como no card resumido: linhas com o nome à esquerda (Build, Parents, Deck);
      // só as que a Uma tem, uma embaixo da outra
      const q = partsOf(t);
      const lx = ix;
      const cx0 = ix + 88;
      const cwid = cw - 44 - 88;
      let py = cy + 196;
      ctx.strokeStyle = SH.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ix, py - 8);
      ctx.lineTo(x + cw - 22, py - 8);
      ctx.stroke();
      const rowLabel = (txt, h) => {
        ctx.fillStyle = SH.muted;
        ctx.font = SH.font(700, 14);
        ctx.fillText(txt, lx, py + h / 2 + 5);
      };
      const b = q.build && buildOf(t);
      if (b) {
        rowLabel("BUILD", 64);
        const sw = cwid / 5;
        b.st.forEach((v, i) => {
          const sx = cx0 + i * sw;
          drawRank(L.statRank(v), sx, py + 6, 22);
          ctx.fillStyle = SH.fg;
          ctx.font = SH.font(800, 17);
          ctx.fillText(v ? String(v) : "–", sx + 24, py + 24);
        });
        // aptidões que contam nesta pista e o número de skills
        const ai = [];
        const su = ["Turf", "Dirt"].indexOf(cm.su);
        const di = ["Sprint", "Mile", "Medium", "Long"].indexOf(distOf(cm));
        if (su >= 0) ai.push(su);
        if (di >= 0) ai.push(di + 2);
        if (STYLE_APT[t.st] != null) ai.push(STYLE_APT[t.st]);
        let ax = cx0;
        for (const i of ai) {
          ctx.fillStyle = SH.muted;
          ctx.font = SH.font(600, 15);
          ctx.fillText(APT_NAMES[i], ax, py + 56);
          ax += ctx.measureText(APT_NAMES[i]).width + 4;
          drawRank(L.APT_LETTERS[b.apt[i]], ax, py + 38, 24);
          ax += 34;
        }
        ctx.fillStyle = SH.muted;
        ctx.font = SH.font(600, 15);
        ctx.fillText(`${b.sk.length} skills`, ax + 4, py + 56);
        py += 64 + 12;
      }
      if (q.par) {
        rowLabel("PARENTS", 60);
        // dois grupos: parent grande e os dois avós ligados a ele
        for (const [side, base] of [
          [0, 0],
          [1, 3],
        ]) {
          const px = cx0 + side * 142;
          const pName = t.p[base];
          await slot(
            ctx,
            pName && CHAR.get(pName) && CHAR.get(pName).i,
            px,
            py + 4,
            52,
            52,
            26,
          );
          const c1 = px + 58 + 17;
          const c2 = px + 58 + 40 + 17;
          ctx.save();
          ctx.strokeStyle = "rgba(147,167,184,0.6)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px + 48, py + 14);
          ctx.lineTo(c2, py + 14);
          ctx.lineTo(c2, py + 22);
          ctx.moveTo(c1, py + 14);
          ctx.lineTo(c1, py + 22);
          ctx.stroke();
          ctx.restore();
          for (const g2 of [1, 2]) {
            const gName = t.p[base + g2];
            await slot(
              ctx,
              gName && CHAR.get(gName) && CHAR.get(gName).i,
              px + 58 + (g2 - 1) * 40,
              py + 22,
              34,
              34,
              17,
            );
          }
        }
        // affinity ao lado dos pais
        const aff = affOf(t);
        if (aff.parts.some((p) => p.value !== null)) {
          ctx.textAlign = "right";
          ctx.fillStyle = SH.fg;
          ctx.font = SH.font(800, 24);
          ctx.fillText(`${aff.total} ${aff.mark}`, x + cw - 22, py + 36);
          ctx.fillStyle = SH.muted;
          ctx.font = SH.font(700, 12);
          ctx.fillText("AFFINITY", x + cw - 22, py + 54);
          ctx.textAlign = "left";
        }
        py += 60 + 12;
      }
      if (q.deck) {
        // só as cartas escolhidas, com o limit break embaixo
        const dw = (cwid - 5 * 6) / 6;
        const dh = dw * (4 / 3);
        rowLabel("DECK", dh);
        let dx = cx0;
        for (let j = 0; j < 6; j++) {
          const key = t.d[j];
          const card = key && CARD.get(key);
          await slot(
            ctx,
            card && card.im,
            dx,
            py,
            dw,
            dh,
            7,
            j === L.BORROWED_SLOT ? "borrow" : "card",
          );
          if (key) {
            ctx.fillStyle = SH.muted;
            ctx.font = SH.font(700, 11);
            ctx.textAlign = "center";
            ctx.fillText(L.LB_LABELS[t.lb[j] ?? 4], dx + dw / 2, py + dh + 14);
            ctx.textAlign = "left";
          }
          dx += dw + 6;
        }
      }
    }

    // Umas extras: fileira pequena de ícones, com o WR de cada uma
    const extras = L.otherUmas(d)
      .map((k) => d.team[k])
      .filter((t) => t.n);
    let ey = cy + Math.max(chh, 230);
    if (extras.length) {
      ey += 28;
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(700, 14);
      ctx.fillText("EXTRA UMAS", P, ey + 38);
      let ex = P + 120;
      const total = L.pvpRaces(d, id);
      for (const t of extras) {
        const c = CHAR.get(t.n);
        rrect(ctx, ex, ey, 64, 64, 14);
        ctx.fillStyle = SH.panel2;
        ctx.fill();
        await drawArt(ctx, c && (c.s || c.i), ex, ey, 64, 64, 14, true);
        if (star && star === t) {
          rrect(ctx, ex, ey, 64, 64, 14);
          ctx.strokeStyle = starColor;
          ctx.lineWidth = 3;
          ctx.stroke();
          starPill(ctx, starLabel, ex + 32, ey + 64, starColor, 11);
        }
        if (t.ro === "Debuffer") {
          rrect(ctx, ex, ey, 64, 64, 14);
          ctx.strokeStyle = SH.loh;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.fillStyle = SH.fg;
        ctx.font = SH.font(800, 20);
        ctx.fillText(umaWr(t, total), ex + 76, ey + 30);
        ctx.fillStyle = SH.muted;
        ctx.font = SH.font(500, 14);
        ctx.fillText(
          t.w != null ? `${t.w} / ${t.r || total}` : t.st || "",
          ex + 76,
          ey + 52,
        );
        ex += 76 + 104;
      }
      ey += 64;
    }

    // rounds e rodapé
    const fy = ey + 46;
    ctx.font = SH.font(600, 18);
    let fx = P;
    const labels = ["R1 D1", "R1 D2", "R2 D1", "R2 D2"];
    const pills = lohMode
      ? [
          d.ls != null && `League Score  ${d.ls.toLocaleString("en-US")}`,
          d.ex && "Extra Stage",
          d.ti && `Title: ${d.ti}`,
        ].filter(Boolean)
      : [];
    for (const txt of pills) {
      ctx.fillStyle = SH.panel2;
      const w = ctx.measureText(txt).width + 24;
      rrect(ctx, fx, fy - 24, w, 36, 18);
      ctx.fill();
      ctx.fillStyle = SH.fg;
      ctx.fillText(txt, fx + 12, fy);
      fx += w + 10;
    }
    if (!lohMode)
      d.rat.forEach((r, k) => {
        const p = L.parseRound(r);
        if (!p) return;
        const txt = `${labels[k]}  ${r}  (${pct(p.wins / p.races)})`;
        ctx.fillStyle = SH.panel2;
        const w = ctx.measureText(txt).width + 24;
        rrect(ctx, fx, fy - 24, w, 36, 18);
        ctx.fill();
        ctx.fillStyle = SH.fg;
        ctx.fillText(txt, fx + 12, fy);
        fx += w + 10;
      });
    ctx.textAlign = "right";
    ctx.fillStyle = SH.faint;
    ctx.font = SH.font(600, 18);
    ctx.fillText("kaiooleo.github.io/CMcomps", W - P - 52, fy);
    ctx.textAlign = "left";
    // a mesma chibi do logo (a Uma escolhida)
    const chibi = await loadImg(
      $("#brand-uma img").getAttribute("src") || "icons/cheval-chibi.webp",
    );
    if (chibi) ctx.drawImage(chibi, W - P - 46, fy - 34, 44, 44);
    return cv;
  }

  /**
   * Formato vertical (1080 de largura): uma Uma por faixa, melhor no celular.
   * Mesmas partes do formato largo; só entra o que foi preenchido.
   */
  async function renderShareTall(id) {
    themeShare();
    const cm = CM_BY_ID.get(id);
    const d = record(id);
    const W = 1080;
    const P = 44;
    const three = L.finalTeam(d).map((k) => d.team[k]);
    const buildOf = (t) => {
      const v = t.vet && vetById(t.vet);
      const b = v || t.plan;
      return b && (b.st.some(Boolean) || b.sk.length) ? b : null;
    };
    const withBuild = shareOpts.build && three.some(buildOf);
    // cada faixa: arte à esquerda; nome, pais e deck à direita; a build embaixo, se houver
    const rowH = (t) => 216 + (withBuild && buildOf(t) ? 58 : 0);
    const extras = L.otherUmas(d)
      .map((k) => d.team[k])
      .filter((t) => t.n);
    const HEAD = 250;
    const rowsH = three.reduce((a, t) => a + rowH(t), 0) + 2 * 18;
    const H = HEAD + rowsH + (extras.length ? 100 : 0) + 110;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");
    try {
      await document.fonts.ready;
    } catch (_) {
      /* sem fontes da web */
    }
    ctx.fillStyle = SH.bg;
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(200, 100, 0, 200, 100, 600);
    g.addColorStop(0, `rgba(${hexRgb(SH.accent)},0.10)`);
    g.addColorStop(1, `rgba(${hexRgb(SH.accent)},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // cabeçalho: nome do PvP, pista em duas linhas e o resultado embaixo
    ctx.fillStyle = SH.muted;
    ctx.font = SH.font(700, 18);
    ctx.fillText(
      [cm.sc, cm.nm].filter(Boolean).join(" · ").toUpperCase(),
      P,
      66,
    );
    ctx.fillStyle = isLoh(cm.id) ? SH.loh : SH.fg;
    ctx.font = SH.font(800, 64);
    ctx.fillText(cm.id, P, 132);
    const name = getName();
    if (name) {
      const idW = ctx.measureText(cm.id).width;
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(600, 26);
      ctx.fillText(`· ${name}`, P + idW + 16, 130);
    }
    ctx.fillStyle = SH.muted;
    ctx.font = SH.font(500, 22);
    ctx.fillText(
      [cm.tr, cm.m ? cm.m + "m" : "", cm.su, distOf(cm), cm.dir]
        .filter(Boolean)
        .join(" · "),
      P,
      170,
    );
    ctx.fillText([cm.se, cm.we, cm.gr].filter(Boolean).join(" · "), P, 200);
    const lohMode = isLoh(id);
    const score = lohMode ? (d.rc ? L.lohWr(d) : 0) : L.ratingScore(d.rat);
    const tot = lohMode
      ? { wins: L.teamWins(d), races: d.rc || 0 }
      : L.roundTotals(d.rat);
    const badge = lohMode ? L.lohRank(d.ls) : d.pl;
    ctx.textAlign = "right";
    if (score) {
      ctx.fillStyle = SH.fg;
      ctx.font = SH.font(800, 56);
      ctx.fillText(pct(score), W - P, 128);
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(600, 19);
      ctx.fillText(`WR · ${tot.wins} / ${tot.races} wins`, W - P, 160);
    }
    ctx.textAlign = "left";
    if (badge) {
      ctx.font = SH.font(800, 24);
      const w = ctx.measureText(badge).width + 32;
      const x = W - P - w;
      const y = score ? 178 : 92;
      rrect(ctx, x, y, w, 44, 22);
      ctx.fillStyle = lohMode
        ? SH.tier[badge.split(" ")[0]] || SH.accent
        : SH.place[d.pl] || SH.accent;
      ctx.fill();
      ctx.fillStyle = "#0b0f14";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, x + 16, y + 23);
      ctx.textBaseline = "alphabetic";
    }

    const star = isLoh(id)
      ? d.ti && d.team.find((t) => t.n === d.ti)
      : L.finalWinner(d, id);
    const starColor = isLoh(id) ? SH.tier.Platinum : SH.place["1st"];
    const starLabel = isLoh(id) ? "TITLE" : "WINNER";
    const sprite = withBuild ? await loadImg("img/ranks.webp") : null;
    const drawRank = (r, x, y, size) => {
      const i = rankIdx(r);
      if (!sprite || i < 0) return;
      ctx.drawImage(
        sprite,
        (i % 10) * 50,
        Math.floor(i / 10) * 50,
        50,
        50,
        x,
        y,
        size,
        size,
      );
    };
    const total = L.pvpRaces(d, id);
    let y = HEAD;
    for (let k = 0; k < 3; k++) {
      const t = three[k];
      const RH = rowH(t);
      if (k) y += rowH(three[k - 1]) + 18;
      const isStar = star && star === t;
      rrect(ctx, P, y, W - 2 * P, RH, 22);
      ctx.fillStyle = SH.panel;
      ctx.fill();
      ctx.strokeStyle = isStar
        ? starColor
        : t.ro === "Debuffer"
          ? SH.loh + "aa"
          : SH.line;
      ctx.lineWidth = isStar ? 4 : t.ro === "Debuffer" ? 2 : 1;
      ctx.stroke();
      const ix = P + 22;
      if (!t.n) {
        ctx.fillStyle = SH.faint;
        ctx.font = SH.font(600, 22);
        ctx.fillText(`Uma ${k + 1} — empty`, ix, y + 50);
        continue;
      }
      const c = CHAR.get(t.n);
      rrect(ctx, ix, y + 22, 172, 172, 16);
      ctx.fillStyle = SH.panel2;
      ctx.fill();
      await drawArt(ctx, c && (c.s || c.i), ix, y + 22, 172, 172, 16, true);
      if (isStar) starPill(ctx, starLabel, ix + 86, y + 186, starColor);
      const tx = ix + 196;
      const tw = W - 2 * P - 44 - 196;
      ctx.fillStyle = SH.fg;
      fitText(ctx, t.n, tx, y + 60, tw - 160, 30, 700, 16);
      let chx = tx;
      chx +=
        chip(ctx, t.ro, chx, y + 80, t.ro === "Debuffer" ? SH.loh : SH.accent) +
        8;
      if (t.st) chip(ctx, t.st, chx, y + 80, SH.style[t.st] || SH.muted);
      // WR à direita do nome
      ctx.textAlign = "right";
      ctx.fillStyle = SH.fg;
      ctx.font = SH.font(800, 40);
      ctx.fillText(umaWr(t, total), W - P - 22, y + 66);
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(600, 15);
      ctx.fillText(
        t.w != null ? `WR · ${t.w} / ${t.r || total}` : "WR",
        W - P - 22,
        y + 90,
      );
      ctx.textAlign = "left";
      // affinity ao lado das tags
      const aff = L.affinity(
        charaIdOf(t.n),
        t.p.map(charaIdOf),
        window.CM_AFFINITY,
        t.pw,
        G1_SADDLES,
      );
      if (aff.parts.some((p) => p.value !== null)) {
        ctx.font = SH.font(700, 14);
        const ax = chx + (t.st ? ctx.measureText(t.st).width + 40 : 0);
        ctx.fillStyle = SH.muted;
        ctx.fillText("AFFINITY", ax, y + 101);
        ctx.fillStyle = SH.fg;
        ctx.font = SH.font(800, 22);
        ctx.fillText(`${aff.total} ${aff.mark}`, ax + 80, y + 103);
      }
      // pais (P e os dois avós, duas vezes) e as cartas, à direita da arte
      let x = tx;
      const ry = y + 118;
      // como no card do site: os espaços vazios também aparecem
      {
        for (let j = 0; j < 6; j++) {
          const nm = t.p[j];
          const big = j === 0 || j === 3;
          const sz = big ? 56 : 38;
          await slot(
            ctx,
            nm && CHAR.get(nm) && CHAR.get(nm).i,
            x,
            ry + (big ? 6 : 24),
            sz,
            sz,
            sz / 2,
          );
          x += sz + (j === 2 ? 18 : 4);
        }
        x += 16;
      }
      for (let j = 0; j < 6; j++) {
        const key = t.d[j];
        const card = key && CARD.get(key);
        await slot(
          ctx,
          card && card.im,
          x,
          ry,
          56,
          56 * (4 / 3),
          8,
          j === L.BORROWED_SLOT ? "borrow" : "card",
        );
        x += 62;
      }
      // build embaixo: status com o rank
      const b = withBuild && buildOf(t);
      if (b) {
        const py = y + 212;
        // 5 status e, por último, o rating da build
        const sw = (W - 2 * P - 44) / 6;
        b.st.forEach((v, i) => {
          const sx = ix + i * sw;
          drawRank(L.statRank(v), sx, py, 30);
          ctx.fillStyle = SH.fg;
          ctx.font = SH.font(800, 22);
          ctx.fillText(v ? String(v) : "–", sx + 36, py + 23);
        });
        const rt = ratingTotal(t, b);
        ctx.fillStyle = SH.muted;
        ctx.font = SH.font(700, 12);
        ctx.fillText("RATING", ix + 5 * sw + 36, py + 42);
        drawRank(L.rankOf(rt).rank, ix + 5 * sw, py, 30);
        ctx.fillStyle = SH.fg;
        ctx.font = SH.font(800, 22);
        ctx.fillText(rt.toLocaleString("en"), ix + 5 * sw + 36, py + 23);
      }
    }
    let ey = HEAD + rowsH;
    if (extras.length) {
      ey += 24;
      ctx.fillStyle = SH.muted;
      ctx.font = SH.font(700, 14);
      ctx.fillText("EXTRA UMAS", P, ey + 38);
      let ex = P + 120;
      for (const t of extras) {
        const c = CHAR.get(t.n);
        rrect(ctx, ex, ey, 64, 64, 14);
        ctx.fillStyle = SH.panel2;
        ctx.fill();
        await drawArt(ctx, c && (c.s || c.i), ex, ey, 64, 64, 14, true);
        ctx.fillStyle = SH.fg;
        ctx.font = SH.font(800, 20);
        ctx.fillText(umaWr(t, total), ex + 76, ey + 40);
        ex += 76 + 90;
      }
      ey += 76;
    }
    // rodadas e endereço
    const fy = ey + 58;
    ctx.font = SH.font(600, 17);
    let fx = P;
    const labels = ["R1 D1", "R1 D2", "R2 D1", "R2 D2"];
    if (!lohMode)
      d.rat.forEach((r, k) => {
        const p = L.parseRound(r);
        if (!p) return;
        const txt = `${labels[k]}  ${r}`;
        ctx.fillStyle = SH.panel2;
        const w = ctx.measureText(txt).width + 22;
        rrect(ctx, fx, fy - 23, w, 34, 17);
        ctx.fill();
        ctx.fillStyle = SH.fg;
        ctx.fillText(txt, fx + 11, fy);
        fx += w + 8;
      });
    ctx.textAlign = "right";
    ctx.fillStyle = SH.faint;
    ctx.font = SH.font(600, 17);
    ctx.fillText("kaiooleo.github.io/CMcomps", W - P, fy + 44);
    ctx.textAlign = "left";
    return cv;
  }

  const shareOpts = { build: true, tall: false }; // o que entra na imagem
  async function openShare(id) {
    const dlg = $("#share-dlg");
    const img = $("#share-img");
    img.removeAttribute("src");
    $("#share-msg").textContent = "Making the image…";
    if (!dlg.open) dlg.showModal();
    // opção de incluir as builds (só quando alguma Uma tem veteran ou build planejada)
    const rd = record(id);
    const hasBuild = L.finalTeam(rd)
      .map((k) => rd.team[k])
      .some((t) => (t.vet && vetById(t.vet)) || t.plan);
    $("#share-build-wrap").hidden = !hasBuild;
    const cb = $("#share-build");
    cb.checked = shareOpts.build;
    cb.onchange = () => {
      shareOpts.build = cb.checked;
      openShare(id);
    };
    const fmt = $("#share-fmt");
    fmt.querySelectorAll("[data-fmt]").forEach((b) => {
      b.setAttribute(
        "aria-pressed",
        String((b.dataset.fmt === "tall") === shareOpts.tall),
      );
      b.onclick = () => {
        shareOpts.tall = b.dataset.fmt === "tall";
        openShare(id);
      };
    });
    const cv = await (shareOpts.tall ? renderShareTall(id) : renderShare(id));
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    img.src = URL.createObjectURL(blob);
    $("#share-msg").textContent = "";
    const file = `comps-${id}${getName() ? "-" + getName().replace(/[^\p{L}\p{N}_-]+/gu, "-") : ""}.png`;
    const copy = $("#share-copy");
    copy.hidden = !(navigator.clipboard && window.ClipboardItem);
    copy.onclick = async () => {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        $("#share-msg").textContent = "Copied! Paste it on Discord (Ctrl+V).";
      } catch (_) {
        $("#share-msg").textContent =
          "This browser didn't allow copying. Use Download.";
      }
    };
    $("#share-down").onclick = () => {
      const a = document.createElement("a");
      a.href = img.src;
      a.download = file;
      a.click();
    };
    const f = new File([blob], file, { type: "image/png" });
    const native = $("#share-native");
    native.hidden = !(navigator.canShare && navigator.canShare({ files: [f] }));
    native.onclick = () => navigator.share({ files: [f] }).catch(() => {});
  }
  $("#share-close").addEventListener("click", () => $("#share-dlg").close());
  $("#share-dlg").addEventListener("click", (e) => {
    if (e.target === $("#share-dlg")) $("#share-dlg").close();
  });

  /* ---------- Simulator: qualquer build em qualquer pista ---------- */
  // O que fica guardado: a última simulação montada (pista, condições e a build).
  const SIM_KEY = "cmcomps:sim";
  const TURN = { 1: "Right", 2: "Left", 4: "Straight" };
  const LAYOUT = { 2: "inner", 3: "outer", 4: "outer → inner" };
  let sim = null;
  /** Uma do Simulator: mesmo formato de uma Uma do time, com uma build planejada. */
  function simUma(n, st, plan, extra = {}) {
    return Object.assign(L.blankUma(), {
      n: n || null,
      st: st || "Pace Chaser",
      plan: L.normalizePlan(plan) || (n ? newPlan({ n }) : null),
      ...extra,
    });
  }
  function loadSim() {
    if (sim) return sim;
    let sv = null;
    try {
      // "cmcomps:lab": onde ficava antes de virar Simulator
      sv = JSON.parse(
        localStorage.getItem(SIM_KEY) ||
          localStorage.getItem("cmcomps:lab") ||
          "null",
      );
    } catch {
      /* sem localStorage */
    }
    const cur = CM_BY_ID.get(CONF.cur);
    const cd0 = cur && courseData(cur);
    sim = {
      cid: (sv && sv.cid) || (cd0 && cd0[8]) || (COURSES[0] && COURSES[0][8]),
      gr: (sv && sv.gr) || (cur && cur.gr) || "Firm",
      we: (sv && sv.we) || (cur && cur.we) || "Sunny",
      se: (sv && sv.se) || (cur && cur.se) || "Spring",
      t: simUma(
        sv && sv.t && sv.t.n,
        sv && sv.t && sv.t.st,
        sv && sv.t && sv.t.plan,
        {
          ulv: (sv && sv.t && sv.t.ulv) || null,
          stars: (sv && sv.t && sv.t.stars) || null,
          p: (sv && sv.t && sv.t.p) || Array(6).fill(null),
          d: (sv && sv.t && sv.t.d) || Array(6).fill(null),
        },
      ),
    };
    return sim;
  }
  function saveSim() {
    try {
      localStorage.setItem(
        SIM_KEY,
        JSON.stringify({
          cid: sim.cid,
          gr: sim.gr,
          we: sim.we,
          se: sim.se,
          t: {
            n: sim.t.n,
            st: sim.t.st,
            ulv: sim.t.ulv,
            stars: sim.t.stars,
            plan: sim.t.plan,
            p: sim.t.p,
            d: sim.t.d,
          },
        }),
      );
    } catch {
      /* sem localStorage */
    }
  }
  /** A pista do Simulator no formato de um PvP (o resto do site lê os mesmos campos). */
  function simCourse() {
    const c = COURSES.find((x) => x[8] === sim.cid) || COURSES[0];
    return {
      sim: true,
      // as Umas e cartas do Global (como num campeonato sem data-limite)
      tour: true,
      date: "9999-12-31",
      cid: c[8],
      tr: c[0],
      m: c[1],
      su: c[2] === 2 ? "Dirt" : "Turf",
      dir: TURN[c[4]] || "",
      gr: sim.gr,
      we: sim.we,
      se: sim.se,
    };
  }
  /* ---------- "Use a PvP": pista e condições de um PvP ---------- */
  const simPvps = () => CAT.cms.filter((c) => c.m && courseData(c));
  /** O PvP com esta pista e estas condições (o atual primeiro, depois o mais perto dele). */
  function pvpOfCourse(cm) {
    const same = simPvps().filter(
      (c) =>
        courseData(c)[8] === cm.cid &&
        groundOf(c) === cm.gr &&
        c.we === cm.we &&
        c.se === cm.se,
    );
    const cur = CAT.cms.findIndex((c) => c.id === CONF.cur);
    const far = (c) => Math.abs(CAT.cms.indexOf(c) - cur);
    return same.sort((a, b) => far(a) - far(b))[0] || null;
  }
  /**
   * Botão com o PvP em uso e a lista: abre no Current PvP; os próximos ficam
   * acima dele (o mais distante no topo) e os anteriores abaixo.
   */
  function pvpPickerHtml(cm) {
    const on = pvpOfCourse(cm);
    const row = (c) => {
      const ph = phase(c.id);
      return `<button type="button" role="option" data-pvp="${esc(c.id)}" class="${ph}" aria-selected="${on === c}"><b>${esc(c.id)}</b><span>${esc(`${c.tr} ${c.m}m · ${c.su} · ${distOf(c)}`)}</span><small>${cond(c)}</small>${ph === "current" ? '<span class="chip cur">Current</span>' : ""}</button>`;
    };
    const all = simPvps();
    const next = all.filter((c) => phase(c.id) === "future").reverse();
    const rest = all.filter((c) => phase(c.id) !== "future").reverse();
    const head = (t) => `<div class="pvph">${t}</div>`;
    return `<span class="pvpick"><button type="button" class="pvpick-b" aria-haspopup="listbox" aria-expanded="false">${on ? `<b>${esc(on.id)}</b>` : '<span class="muted">Choose…</span>'}</button><div class="pvpick-l" role="listbox" aria-label="PvPs" hidden>${next.length ? head("Upcoming") + next.map(row).join("") : ""}${head("Current and past")}${rest.map(row).join("")}</div></span>`;
  }
  // clicar fora fecha a lista de PvPs
  document.addEventListener("click", (e) => {
    const open = document.querySelector(".pvpick-l:not([hidden])");
    if (open && !open.parentElement.contains(e.target)) {
      open.hidden = true;
      open.previousElementSibling.setAttribute("aria-expanded", "false");
    }
  });
  /** Leva a build de uma Uma (PvP ou campeonato) e a pista dela para o Simulator. */
  function openInSim(t, b, cm) {
    loadSim();
    const cd = cm && courseData(cm);
    if (cd) sim.cid = cd[8];
    if (cm) {
      sim.gr = groundOf(cm) || sim.gr;
      sim.we = cm.we || sim.we;
      sim.se = cm.se || sim.se;
    }
    sim.t = simUma(
      t.n,
      t.st,
      b && { st: b.st, apt: b.apt, sk: b.sk, fast: b.fast },
      { ulv: t.ulv, p: t.p.slice(), d: t.d.slice() },
    );
    saveSim();
    location.hash = "#sim";
  }
  /** Builds que dá para trazer: veteranas e Umas com build nos PvPs e campeonatos. */
  function simSources() {
    const vets = listedVets()
      .filter((v) => v.st && v.st.some(Boolean))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .map((v) => [`v:${v.id}`, `${vetTitle(v)} · ${vetDate(v)}`]);
    const pvps = [];
    for (const c of CAT.cms.slice().reverse()) {
      const d = DATA[c.id];
      if (!d) continue;
      d.team.forEach((t, k) => {
        if (t.n && buildOfT(t))
          pvps.push([`k:${c.id}:${k}`, `${c.id} · ${t.n}`]);
      });
    }
    return { vets, pvps };
  }
  let simTab = "race"; // aba aberta no Simulator: build (Skills & Stats) ou race
  function viewSim() {
    setNav("sim");
    loadSim();
    pickerPvpId = null;
    runnerBlocked = null;
    pickerPvp = simCourse();
    const cm = pickerPvp;
    const t = sim.t;
    const cd = courseData(cm);
    const tracks = [...new Set(COURSES.map((c) => c[0]))].sort();
    const ofTrack = COURSES.filter((c) => c[0] === cm.tr).sort(
      (a, b) => a[2] - b[2] || a[1] - b[1] || a[3] - b[3],
    );
    const opt = (v, label, sel) =>
      `<option value="${esc(String(v))}" ${sel ? "selected" : ""}>${esc(label)}</option>`;
    const { vets, pvps } = simSources();
    // no celular, pista e build já montadas começam fechadas (o resultado sobe na tela)
    const filled = !!(t.n && t.plan && t.plan.st.some(Boolean));
    const courseOpen = foldOpen("sim-course", !(narrow() && filled));
    const group = (label, items) =>
      items.length
        ? `<optgroup label="${esc(label)}">${items.map(([v, l]) => opt(v, l, false)).join("")}</optgroup>`
        : "";
    $("#app").innerHTML = `
    <section class="lhead"><h1>Simulator</h1></section>
    <div class="simroot">
    <section class="panel simpanel ${foldCls(courseOpen)}">
      ${foldHead("sim-course", "Course", `${esc(courseLine(cm))} · ${cond(cm)}`, courseOpen)}
      <div class="foldb">
      <div class="simrow">
        <label>Track <select data-sim="tr">${tracks.map((x) => opt(x, x, x === cm.tr)).join("")}</select></label>
        <label>Course <select data-sim="cid">${(() => {
          // a mesma distância e piso duas vezes (Santa Anita 2000m): numera
          const seen = {};
          return ofTrack
            .map((c) => {
              const l = `${c[1]}m · ${c[2] === 2 ? "Dirt" : "Turf"}${LAYOUT[c[3]] ? ` (${LAYOUT[c[3]]})` : ""}`;
              seen[l] = (seen[l] || 0) + 1;
              return opt(
                c[8],
                seen[l] > 1 ? `${l} #${seen[l]}` : l,
                c[8] === cm.cid,
              );
            })
            .join("");
        })()}</select></label>
        <label>Ground <select data-sim="gr">${GROUNDS.map((g) => opt(g, g, g === cm.gr)).join("")}</select></label>
        <label>Weather ${gameSelect(
          'data-sim="we"',
          WEATHERS.map((g, i) => ({ v: g, html: condIcon("weather", i, g) })),
          cm.we,
          "Weather",
        )}</label>
        <label>Season ${gameSelect(
          'data-sim="se"',
          SEASONS.map((g, i) => ({ v: g, html: condIcon("seasons", i, g) })),
          cm.se,
          "Season",
        )}</label>
        <div class="simfrom"><span class="lbl">Use a PvP</span>${pvpPickerHtml(cm)}</div>
      </div>
      <div class="meta simchips">${[
        cm.tr,
        `${cm.m}m`,
        cm.su,
        distOf(cm),
        cm.dir,
        cm.se,
        cm.we,
        cm.gr,
      ]
        .filter(Boolean)
        .map(condChip)
        .join("")}</div>
      </div>
    </section>
    <section class="panel simpanel simtabs">
      <div class="ctabs" role="tablist" aria-label="Simulator sections">${[
        ["build", "Skills & Stats"],
        ["race", "Simulator"],
      ]
        .map(
          ([id, l]) =>
            `<button type="button" role="tab" data-stab="${id}" aria-selected="${simTab === id}">${l}</button>`,
        )
        .join("")}</div>
      <div class="stab" data-stabp="build" ${simTab === "build" ? "" : "hidden"}>
      ${t.n ? umaSideHtml(t) : ""}
      ${
        t.n && umaSide === "b"
          ? umabHtml(t)
          : `<div class="simrow">
        <button type="button" class="simuma" data-sim="uma">${t.n ? `<span class="av">${charImg(t.n)}</span><b>${esc(t.n)}</b>` : "<b>Choose an Uma</b>"}</button>
        <label>Style <select data-sim="st" class="${stClass(t.st)}">${STYLES.map((x) => opt(x, x, x === t.st)).join("")}</select></label>
        ${vets.length || pvps.length ? `<label>Load a build <select data-sim="load"><option value="">—</option>${group("Veterans", vets)}${group("PvP builds", pvps)}</select></label>` : ""}
        ${t.n ? '<button type="button" class="btn sm" data-sim="clear">Clear</button>' : ""}
      </div>
      ${t.n && t.plan ? planHtml(t) : ""}`
      }
      </div>
      <div class="stab" data-stabp="race" ${simTab === "race" ? "" : "hidden"}>${
        t.n && cd
          ? `<div class="ctab" data-tab="race">${raceTabHtml(t)}</div>`
          : cd
            ? `<div class="simmap"><div class="rctitle"><b>${esc(cm.tr || "")} ${cm.m}m</b><span>${esc([cm.su, distOf(cm), cm.dir].filter(Boolean).join(" · "))}</span><span class="muted rccond">${[cm.se, cm.we, cm.gr].filter(Boolean).map(condHtml).join(" · ")}</span></div>${courseChartHtml(cm, cd)}${t.n ? "" : '<p class="muted">Choose an Uma in Skills &amp; Stats to simulate a race.</p>'}</div>`
            : ""
      }</div>
    </section>
    </div>`;
    const root = $(".simroot");
    const redo = () => {
      saveSim();
      viewSim();
    };
    // "Use a PvP": abre a lista no Current PvP; escolher troca pista e condições
    const pick = root.querySelector(".pvpick");
    if (pick) {
      const btn = pick.querySelector(".pvpick-b");
      const list = pick.querySelector(".pvpick-l");
      const close = () => {
        list.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      };
      btn.addEventListener("click", () => {
        if (!list.hidden) return close();
        list.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        // não passar da borda da tela (celular)
        list.style.left = "0px";
        const over =
          list.getBoundingClientRect().right - (window.innerWidth - 12);
        if (over > 0) list.style.left = `${-over}px`;
        const at =
          list.querySelector('[aria-selected="true"]') ||
          list.querySelector(".current") ||
          list.querySelector("[data-pvp]");
        if (at) {
          // o atual no topo (com o título do grupo), os próximos para cima
          const h = at.previousElementSibling;
          list.scrollTop =
            (h && h.classList.contains("pvph") ? h : at).offsetTop - 6;
          at.focus();
        }
      });
      list.addEventListener("click", (e) => {
        const b = e.target.closest("[data-pvp]");
        if (!b) return;
        const c = CM_BY_ID.get(b.dataset.pvp);
        const cdx = c && courseData(c);
        if (!cdx) return;
        sim.cid = cdx[8];
        sim.gr = groundOf(c) || sim.gr;
        sim.we = c.we || sim.we;
        sim.se = c.se || sim.se;
        redo();
      });
      list.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          close();
          btn.focus();
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const items = [...list.querySelectorAll("[data-pvp]")];
          const i = items.indexOf(document.activeElement);
          const n = items[i + (e.key === "ArrowDown" ? 1 : -1)];
          if (n) n.focus();
        }
      });
    }
    // abas: Skills & Stats / Simulator (troca sem redesenhar a página)
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-stab]");
      if (!b) return;
      simTab = b.dataset.stab;
      root
        .querySelectorAll("[data-stab]")
        .forEach((x) => x.setAttribute("aria-selected", x === b));
      root
        .querySelectorAll("[data-stabp]")
        .forEach((x) => (x.hidden = x.dataset.stabp !== simTab));
    });
    root.addEventListener("change", (e) => {
      const el = e.target.closest("[data-sim]");
      if (!el) return;
      const k = el.dataset.sim;
      if (k === "tr") {
        const c = COURSES.filter((x) => x[0] === el.value).sort(
          (a, b) => a[2] - b[2] || a[1] - b[1],
        )[0];
        if (c) sim.cid = c[8];
      } else if (k === "cid") sim.cid = +el.value;
      else if (k === "gr" || k === "we" || k === "se") sim[k] = el.value;
      else if (k === "st") sim.t.st = el.value;
      else if (k === "load") {
        const [kind, a, b] = el.value.split(":");
        if (kind === "v") {
          const v = vetById(a);
          if (v)
            sim.t = simUma(vetTitle(v), L.VET_STYLES[v.style] || sim.t.st, {
              st: v.st,
              apt: v.apt,
              sk: v.sk,
            });
        } else if (kind === "k") {
          const x = DATA[a] && DATA[a].team[+b];
          const bx = x && buildOfT(x);
          if (bx)
            sim.t = simUma(
              x.n,
              x.st,
              { st: bx.st, apt: bx.apt, sk: bx.sk, fast: bx.fast },
              { ulv: x.ulv, p: x.p.slice(), d: x.d.slice() },
            );
        }
      } else return;
      redo();
    });
    root.addEventListener("click", (e) => {
      if (e.target.closest('[data-sim="clear"]')) {
        if (t.plan && t.plan.sk.length && !confirm("Clear this build?")) return;
        sim.t = simUma(null, t.st);
        return redo();
      }
      if (!e.target.closest('[data-sim="uma"]')) return;
      // todas as Umas do Global, sem filtro de PvP
      const keep = pickerPvp;
      pickerPvp = null;
      pickerUmas = new Map();
      openPicker("char", t.n, "Uma", (v) => {
        if (!v || v === t.n) return;
        const plan = t.plan && t.plan.st.some(Boolean) ? t.plan : null;
        sim.t = simUma(v, t.st, rebaseApt(plan, v), { ulv: t.ulv });
        sim.t.st = styleFor(sim.t.plan && sim.t.plan.apt, sim.t.st);
        // aptidões base da nova Uma, se a build ainda não tinha status
        if (!plan) sim.t.plan = newPlan(sim.t);
        redo();
      });
      pickerAllUmas();
      pickerPvp = keep;
    });
    if (t.n && t.plan && umaSide !== "b") bindPlan(root, t, saveSim);
    if (t.n) bindUmab(root, t, redo);
    if (t.n && cd) bindRaceEvents(root, t, saveSim);
  }

  /* ---------- backup ---------- */
  // Nome da pessoa: fica neste navegador e dá nome ao arquivo de backup
  const NAME_KEY = "cmcomps:name";
  const getName = () => {
    try {
      return localStorage.getItem(NAME_KEY) || "";
    } catch (_) {
      return "";
    }
  };
  const setName = (v) => {
    try {
      v ? localStorage.setItem(NAME_KEY, v) : localStorage.removeItem(NAME_KEY);
    } catch (_) {
      /* sem armazenamento: o nome só vale até fechar a página */
    }
  };
  const backupFileName = () => {
    const n = getName()
      .trim()
      .replace(/[^\p{L}\p{N}_-]+/gu, "-")
      .replace(/^-+|-+$/g, "");
    return `comps-${n || "backup"}.json`;
  };
  // Digitou uma vez, fica salvo: o campo some e aparece só o nome com "Change"
  const nameInput = $("#me-name");
  const nameEdit = $("#me-edit");
  const nameShow = $("#me-show");
  function showName(editing = false) {
    const n = getName();
    const edit = editing || !n;
    nameInput.closest("label").hidden = !edit;
    nameShow.hidden = edit;
    $("#me-text").textContent = n;
    if (edit) nameInput.value = n;
  }
  function commitName() {
    const v = nameInput.value.trim();
    if (!v) return; // vazio não apaga o nome que já existe
    setName(v);
    showName();
    showMeName();
  }
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") commitName();
    if (e.key === "Escape" && getName()) showName();
  });
  nameInput.addEventListener("blur", commitName);
  nameEdit.addEventListener("click", () => {
    showName(true);
    nameInput.focus();
    nameInput.select();
  });
  showName();
  function backupDone() {
    try {
      localStorage.setItem(BACKUP_KEY, Date.now());
    } catch {
      /* sem localStorage */
    }
    backupHint();
  }
  // menu do perfil: nome e backup, num painel que abre pelo botão do cabeçalho
  const meBtn = $("#me-btn");
  const mePop = $("#me-pop");
  const showMeName = () =>
    ($("#me-btn-name").textContent = getName() || "Profile");
  showMeName();
  backupHint();
  meBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = mePop.hidden;
    mePop.hidden = !open;
    meBtn.setAttribute("aria-expanded", open);
    if (open && !getName()) nameInput.focus();
  });
  document.addEventListener("click", (e) => {
    if (!mePop.hidden && !e.target.closest(".memenu")) {
      mePop.hidden = true;
      meBtn.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !mePop.hidden) {
      mePop.hidden = true;
      meBtn.setAttribute("aria-expanded", "false");
      meBtn.focus();
    }
  });

  /* ---------- Uma do logo: muda o tema do site (cores do grupo dela) ---------- */
  const PARTNER_KEY = "cmcomps:partner";
  const THEMES = window.CM_THEMES || {};
  const CHEVAL = "1089";
  function applyPartner(name) {
    const c = name ? CHAR.get(name) : null;
    const cid = c ? L.charaId(c.i) : CHEVAL;
    const tc = THEMES[cid];
    const root = document.documentElement;
    if (tc && tc !== "default") {
      root.dataset.tc = "";
      root.style.setProperty("--tc", "#" + tc);
    } else {
      delete root.dataset.tc;
      root.style.removeProperty("--tc");
    }
    // logo: a chibi da roupa escolhida (parada; acenando ao passar o mouse).
    // A Cheval original continua com as chibis de sempre; sem chibi, o ícone.
    const btn = $("#brand-uma");
    const [a, b] = btn.querySelectorAll("img");
    const card = c && (window.CM_CHIBI || {})[c.n];
    const cheval = !c || c.n === "Cheval Grand";
    a.src = cheval ? "icons/cheval-chibi.webp" : `icons/chibi/${card}-a.webp`;
    b.src = cheval
      ? "icons/cheval-chibi-hover.webp"
      : `icons/chibi/${card}-b.webp`;
    // arte da Uma no cabeçalho
    const st = (c || CHAR.get("Cheval Grand") || {}).s;
    if (st) $("#hart").src = "img/s/" + st;
    const custom = !cheval && !card;
    btn.classList.toggle("custom", custom);
    $("#brand-icon").hidden = !custom;
    $("#brand-icon").innerHTML = custom ? charImg(name) : "";
  }
  let partner = null;
  try {
    partner = localStorage.getItem(PARTNER_KEY);
  } catch {}
  if (partner && !CHAR.has(partner)) partner = null;
  applyPartner(partner);
  $("#brand-uma").addEventListener("click", () => {
    // o seletor mostra todas as Umas, sem filtro de PvP nem Rec
    const keepPvp = pickerPvp;
    pickerPvp = null;
    pickerUmas = new Map();
    openPicker("char", partner, "Site Uma", (v) => {
      partner = v || null;
      try {
        if (partner) localStorage.setItem(PARTNER_KEY, partner);
        else localStorage.removeItem(PARTNER_KEY);
      } catch {}
      applyPartner(partner);
    });
    // a busca (que redesenha a lista depois) também não filtra pelo PvP da página
    picker.anyPvp = true;
    pickerPvp = keepPvp;
  });

  // Arquivo de backup escolhido da primeira vez (Chrome/Edge no computador):
  // os próximos backups substituem esse mesmo arquivo, sem perguntar de novo.
  const HANDLE_DB = "cmcomps";
  function handleStore(mode, fn) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(HANDLE_DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore("kv");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction("kv", mode);
        const req = fn(tx.objectStore("kv"));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
      };
    });
  }
  const loadHandle = () =>
    handleStore("readonly", (st) => st.get("backup")).catch(() => null);
  const saveHandle = (v) =>
    handleStore("readwrite", (st) => st.put(v, "backup")).catch(() => {});

  async function saveToSameFile(text) {
    const name = backupFileName();
    const saved = await loadHandle();
    let handle = saved && saved.forName === name ? saved.handle : null;
    if (handle) {
      const opts = { mode: "readwrite" };
      if (
        (await handle.queryPermission(opts)) !== "granted" &&
        (await handle.requestPermission(opts)) !== "granted"
      )
        handle = null;
    }
    if (!handle) {
      handle = await window.showSaveFilePicker({
        suggestedName: name,
        types: [
          {
            description: "Comps backup",
            accept: { "application/json": [".json"] },
          },
        ],
      });
      await saveHandle({ handle, forName: name });
    }
    const w = await handle.createWritable();
    await w.write(text);
    await w.close();
    return handle.name;
  }

  function download(text) {
    const blob = new Blob([text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = backupFileName();
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  $("#bk-down").addEventListener("click", async () => {
    if (saveTimer) flush();
    const backup = L.makeBackup(
      DATA,
      new Date(),
      VETS,
      umabStore,
      replayStore,
      tourStore,
    );
    if (getName()) backup.name = getName();
    const text = JSON.stringify(backup, null, 1);
    if (window.showSaveFilePicker) {
      try {
        status(`Backup saved to ${await saveToSameFile(text)}`);
        backupDone();
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return; // fechou a janela de salvar
        // qualquer outro problema: baixa o arquivo do jeito normal
      }
    }
    download(text);
    backupDone();
  });

  $("#bk-file").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const data = L.parseBackup(text);
      const vets = L.backupVets(text);
      const umab = L.backupUmab(text);
      const replays = L.backupReplays(text);
      const tourneys = L.backupTourneys(text);
      const name = JSON.parse(text).name;
      const n = Object.keys(data).length;
      const hasData = Object.keys(L.serialize(DATA).data).length > 0;
      if (
        hasData &&
        !confirm(
          `Load this backup (${n} PvPs)? It replaces what is saved in this browser.`,
        )
      )
        return;
      DATA = data;
      if (vets.length || !VETS.length) {
        VETS = vets;
        saveVets();
      }
      // Umas B do backup (os de antes não têm: ficam as deste navegador)
      if (umab) {
        umabStore = umab;
        umabLive.clear();
        try {
          localStorage.setItem(UMAB_KEY, JSON.stringify(umabStore));
        } catch {
          /* sem localStorage */
        }
      }
      // replays do backup (os de antes não têm: ficam os deste navegador)
      if (replays) {
        replayStore = replays;
        saveReplays();
      }
      // campeonatos do backup (os de antes não têm: ficam os deste navegador)
      if (tourneys) {
        tourStore = tourneys;
        saveTours();
      }
      if (typeof name === "string" && name && !getName()) {
        setName(name);
        showName();
      }
      flush();
      status(`Backup loaded: ${n} PvPs`);
      route();
    } catch (err) {
      status(err.message, true);
    }
  });

  /* ---------- botão voltar ---------- */
  // Sobe um nível na estrutura do site (não segue o histórico):
  // Uma → PvP dela → lista de PvP; "Ver todas" → Resumo.
  function parentRoute(hash) {
    const uma = /^#uma-(.+)-\d$/.exec(hash);
    if (uma) return "cm-" + uma[1];
    if (hash.startsWith("#rank-")) return "resumo";
    if (hash.startsWith("#vet-")) return "vets";
    const opt = /^#opt-(.+)-\d$/.exec(hash);
    if (opt && RACE_BY_ID.has(opt[1])) return "race-" + opt[1];
    const grp = /^#tgrp-([^~]+)~/.exec(hash);
    if (grp) return "tour-" + decodeURIComponent(grp[1]);
    // detalhes da corrida: volta para a tela de onde foram abertos (grupo, corrida)
    if (hash.startsWith("#tres-") && resFrom && resFrom.id === hash.slice(6))
      return resFrom.hash;
    if (hash.startsWith("#tres-") && RACE_TOUR.has(hash.slice(6)))
      return "tour-" + RACE_TOUR.get(hash.slice(6));
    if (hash.startsWith("#race-") && RACE_TOUR.has(hash.slice(6)))
      return "tour-" + RACE_TOUR.get(hash.slice(6));
    if (hash.startsWith("#tour-") || hash.startsWith("#tedit-")) return "tours";
    return "cms";
  }
  $("#back").addEventListener("click", () => {
    const up = parentRoute(location.hash);
    // se a tela de cima é a anterior no histórico, volta de verdade (recupera a rolagem)
    if (history.state && history.state.from === "#" + up) history.back();
    else location.hash = up;
  });
  // Voltar (botão ← ou o do navegador) recupera a rolagem da tela; abrir uma tela
  // por um link (Current PvP, lista de PvPs…) sempre começa no topo.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const scrollMem = new Map();
  // cada entrada do histórico ganha um número (history.state.i): entrada nova = link aberto;
  // entrada que já tem número = voltar/avançar do navegador
  let navN = Date.now();
  if (!(history.state && history.state.i))
    history.replaceState({ i: navN }, "", location.href);
  let curEntry = history.state.i;
  let prevHash = location.hash;
  window.addEventListener("hashchange", () => {
    if ($("#picker").open) $("#picker").close();
    scrollMem.set(curEntry, window.scrollY);
    const st = history.state;
    const known = !!(st && st.i);
    if (!known)
      history.replaceState({ i: ++navN, from: prevHash }, "", location.href);
    curEntry = history.state.i;
    prevHash = location.hash;
    route();
    const y = known ? scrollMem.get(curEntry) || 0 : 0;
    window.scrollTo(0, y);
    // imagens ainda carregando podem encurtar a página: tenta de novo logo depois
    if (y) setTimeout(() => window.scrollTo(0, y), 150);
  });

  /* ---------- início ---------- */
  DATA = load();
  // decks com a chave antiga de uma carta que ganhou título em inglês
  {
    const alias = window.CM_CARD_ALIAS || {};
    for (const r of Object.values(DATA))
      for (const t of (r && r.team) || [])
        if (t && Array.isArray(t.d))
          t.d = t.d.map((k) =>
            k && alias[k] && CARD.has(alias[k]) ? alias[k] : k,
          );
  }
  if (!$("#status").classList.contains("err"))
    // o aviso fica vazio até a pessoa mudar algo (aí mostra "Saving…/Saved")
    status("");
  route();
  // nomes das skills chegam logo depois; as telas que mostram skills se redesenham
  loadSkillNames().then(() => {
    if (
      /^#(uma|opt|vet|race|sim|lab|cm-)/.test(location.hash) &&
      !$("#picker").open
    )
      route();
  });

  // PWA: permite instalar e abrir sem internet (só em http/https)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
    navigator.serviceWorker.register("sw.js").catch(() => {});
})();
