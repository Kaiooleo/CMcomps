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
    card.querySelector(".wins .of").textContent = "/ " + (t.r || total || "?");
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
        // contando qualquer versão da personagem:
        // parent ≠ Uma, ≠ outro parent e ≠ qualquer GP; GP ≠ os dois parents e ≠ o outro
        // GP do mesmo lado (o GP pode ser a própria Uma)
        new Map(
          (isParent
            ? [
                ...[1, 2, 4, 5].map((g) => [
                  t.p[g],
                  "Already used as a grandparent",
                ]),
                [t.p[j === 0 ? 3 : 0], "Already used as the other parent"],
                [t.n, "Same character as the Uma"],
              ]
            : [
                [
                  t.p[j % 3 === 1 ? j + 1 : j - 1],
                  "Already used as the other grandparent",
                ],
                [t.p[j < 3 ? 3 : 0], "Already used as a parent"],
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
      if (b.dataset.vact === "plan") return change(() => (t.plan = newPlan(t)));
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
            const b2 = L.baseName(vetTitle(v));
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
        t.n ? new Map([[L.baseName(t.n), "Same character as this Uma"]]) : null,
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
        ...v.par.filter((p) => p.pos === 10 || p.pos === 20).map((p) => p.fac),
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
