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
