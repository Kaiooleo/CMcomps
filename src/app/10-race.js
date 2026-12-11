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
let raceCmpMore = []; // outras builds no mesmo gráfico (até 2, além da comparada)
let raceCmp = ""; // build com que comparar ("k:2" = Uma 3 do time, "v:id" = veteran, "p:plan", "c:copy")
let raceCopy = null; // cópia editável da build ({ t, st, apt, sk }), só nesta sessão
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
    ((typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 2) -
      1,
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
/** Skills de ponto sorteado (ou que dependem das outras Umas): essas dá para mover. */
const PIN_RE =
  /_random|blocked_|near_lane_time|near_count|is_surrounded|change_order|is_overtake|overtake_target|is_move_lane|bashin_diff|distance_diff/;
function canPin(id) {
  const e = window.CMRace && window.CMRace.skill(String(id));
  return !!e && e.alternatives.some((a) => PIN_RE.test(a.condition));
}
/** Trechos (metros) onde a skill pode ativar nesta pista, juntando as versões usadas. */
function pinRanges(inp, id) {
  let chk = null;
  try {
    chk = window.CMRace.skillCheck({ ...inp, fixedAt: undefined }, String(id));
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
  const WEATHER = { Sunny: 1, Cloudy: 2, Rain: 3, Rainy: 3, Snow: 4, Snowy: 4 };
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
    ...(debuffsOf(cm).length ? { debuffs: debuffsOf(cm).map(String) } : {}),
    ...(raceAssumeLane ? { assumeLane: true } : {}),
    ...(raceWit ? {} : { witChecks: false }),
    ...(raceStruggle ? {} : { spotStruggle: false }),
    ...(raceDuel ? { dueling: true } : {}),
    // LoH: sala de 12 (6 NPCs); o simulador geral fica com 9
    ...(!cm.sim && isLoh(cm.id || "") ? { numUmas: 12 } : {}),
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
function gainsOf(inp, redraw) {
  const n = Math.max(300, Math.min(500, inp.samples / 2));
  // debuffs: "d:<id>" = quanto aquele custa; "d:*" = todos juntos
  const jobs = [
    ...inp.skills.map((id) => [id, "skillGain", [inp, id, n]]),
    ...(inp.debuffs || []).map((id) => ["d:" + id, "debuffGain", [inp, id, n]]),
    ...((inp.debuffs || []).length > 1
      ? [["d:*", "debuffGain", [inp, null, n]]]
      : []),
  ];
  const key = JSON.stringify(inp);
  gainTag = key;
  const out = {};
  const todo = [];
  for (const [id, fn, args] of jobs) {
    const k = key + "|" + id;
    if (gainCache.has(k)) out[id] = gainCache.get(k);
    else if (!gainPending.has(k)) todo.push([k, fn, args]);
  }
  for (const [k, fn, args] of todo) {
    gainPending.add(k);
    raceCall(fn, args, 1, key).then((g) => {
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
function skillKind(id) {
  const R = window.CMRace;
  const def = R && (R.skill(String(id)) || R.skill(String(id - 800000)));
  const effs = def ? def.alternatives.flatMap((a) => a.effects) : [];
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
  return { passive, lane, tick: !timed, cost: [...new Set(cost)].join(" · ") };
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
  // build para comparar
  const team = pickerPvpId && !sim ? record(pickerPvpId).team : [];
  const planB = t.vet && t.plan && t.plan.st.some(Boolean) ? t.plan : null;
  const opts = [
    ["c:copy", "Edited copy of this build"],
    ...(debuffsOf(cm).length
      ? [["x:nodeb", "This build without debuffs"]]
      : []),
    ...(planB ? [["p:plan", "Build plan"]] : []),
    ...(sim
      ? (() => {
          // Simulator: qualquer veteran ou build de PvP, cada uma com a sua Uma
          const { vets, pvps } = simSources();
          return [
            ...vets.map(([v, l]) => [v, `Veteran · ${l}`]),
            ...pvps.map(([v, l]) => [`s${v}`, l]),
          ];
        })()
      : VETS.filter(
          (v) =>
            L.baseName(vetTitle(v)) === L.baseName(t.n || "") && v.id !== t.vet,
        )
          .slice(0, 30)
          .map((v) => [
            `v:${v.id}`,
            `Veteran · ${vetTitle(v)} · ${vetDate(v)}`,
          ])),
    ...team
      .map((x, k) => [x, k])
      .filter(([x]) => x !== t && x.n && buildOfT(x))
      .map(([x, k]) => [`k:${k}`, `${x.n} (Uma ${k + 1})`]),
  ];
  let o = null,
    of = null,
    oInp = null;
  const cmpOf = (x, ob) => {
    of = L.raceSim(raceInput(x, ob, cm));
    const ci = engineInput(x, ob, cm);
    oInp = ci;
    return ci && engineRun(ci, redraw);
  };
  // quem corre na build v: [Uma, build]
  const subjectOf = (v) => {
    if (v.startsWith("k:")) {
      const x = team[+v.slice(2)];
      return [x, x && buildOfT(x)];
    }
    if (v.startsWith("v:")) {
      const vt = vetById(v.slice(2));
      if (!vt || !sim) return [t, vt];
      return [simUma(vetTitle(vt), L.VET_STYLES[vt.style] || t.st, vt), vt];
    }
    if (v.startsWith("sk:")) {
      const [, cid, k] = v.split(":");
      const x = DATA[cid] && DATA[cid].team[+k];
      return [x, x && buildOfT(x)];
    }
    if (v === "p:plan" && planB) return [t, planB];
    return [null, null];
  };
  // nome curto para legenda e tabela
  const shortOf = (v) => {
    if (v.startsWith("v:")) {
      const vt = vetById(v.slice(2));
      return vt ? vetTitle(vt) : v;
    }
    const [x] = subjectOf(v);
    return v === "p:plan" ? "Build plan" : (x && x.n) || v;
  };
  // as outras builds do gráfico (âmbar e roxo): só o resultado e o resumo
  const extraOf = (v) => {
    const [x, ob] = subjectOf(v);
    if (v === "x:nodeb" && inp && inp.debuffs) {
      const ci = { ...inp };
      delete ci.debuffs;
      return { r: engineRun(ci, redraw), f, rt: ratingTotal(t, b) };
    }
    if (!x || !ob) return null;
    const ci = engineInput(x, ob, cm);
    return (
      ci && {
        r: engineRun(ci, redraw),
        f: L.raceSim(raceInput(x, ob, cm)),
        rt: ratingTotal(x, ob),
      }
    );
  };
  raceCmpMore = raceCmpMore.filter(
    (v) => v !== raceCmp && opts.some(([k]) => k === v),
  );
  const extras = raceCmp
    ? raceCmpMore
        .map((v) => {
          const e = extraOf(v);
          return e && e.r && !e.r.error ? { ...e, v, label: shortOf(v) } : null;
        })
        .filter(Boolean)
    : [];
  let oRt = null; // rating da build comparada
  if (/^(k|v|sk|p):/.test(raceCmp)) {
    const [x, ob] = subjectOf(raceCmp);
    if (x && ob) {
      o = cmpOf(x, ob);
      oRt = ratingTotal(x, ob);
    }
  } else if (raceCmp === "x:nodeb" && inp && inp.debuffs) {
    // a mesma build sem os debuffs: a diferença é o que eles custam
    of = f;
    oInp = { ...inp };
    delete oInp.debuffs;
    o = engineRun(oInp, redraw);
    oRt = ratingTotal(t, b);
  } else if (raceCmp === "c:copy") {
    if (!raceCopy || raceCopy.t !== t)
      raceCopy = {
        t,
        st: b.st.slice(),
        apt: b.apt.slice(),
        sk: b.sk.map((x) => x.slice()),
      };
    o = cmpOf(t, raceCopy);
    oRt = ratingTotal(t, raceCopy);
  }
  if (o && o.error) o = null;
  const cmpName = /^(k|v|sk|p):/.test(raceCmp) ? shortOf(raceCmp) : "Compared";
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
      ${opts.length ? `<label>Compare <select data-cmp><option value="">—</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${raceCmp === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>` : ""}
      ${
        raceCmp
          ? raceCmpMore
              .map(
                (v, i) =>
                  `<span class="skill rcmore" title="${esc((opts.find(([k]) => k === v) || ["", v])[1])}"><span class="lg c${i + 2}"></span><span class="rcmn">${esc(shortOf(v))}</span><button type="button" class="x" data-cmprm="${esc(v)}" aria-label="Remove">×</button></span>`,
              )
              .join("") +
            (raceCmpMore.length < 2 &&
            opts.some(
              ([k]) =>
                k !== "c:copy" && k !== raceCmp && !raceCmpMore.includes(k),
            )
              ? `<label>+ <select data-cmpadd aria-label="Also compare"><option value="">Also compare…</option>${opts
                  .filter(
                    ([k]) =>
                      k !== "c:copy" &&
                      k !== raceCmp &&
                      !raceCmpMore.includes(k),
                  )
                  .map(
                    ([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`,
                  )
                  .join("")}</select></label>`
              : "")
          : ""
      }
      ${inp && inp.skills.some((id) => skillKind(+id).lane) ? `<label title="Lane skills only give speed while moving sideways. Off: only the moves the simulator can see (Dodging Danger out and back in). On: as if always moving while the skill lasts (the most it can give).">Lane moves <select data-rlane><option value="" ${raceAssumeLane ? "" : "selected"}>Simulated</option><option value="1" ${raceAssumeLane ? "selected" : ""}>Always (max)</option></select></label>` : ""}
      ${inp && (inp.style === "Front Runner" || inp.style === "Runaway") ? `<label title="On: another Front Runner fights for the lead early on (costs HP). Off: she leads alone.">Spot struggle <select data-rstruggle class="rwit ${raceStruggle ? "on" : "off"}"><option value="1" ${raceStruggle ? "selected" : ""}>On</option><option value="" ${raceStruggle ? "" : "selected"}>Off</option></select></label>` : ""}
      <label title="On: a rival stays alongside on the final straight, so she duels as soon as she can (needs 15% HP; speed and acceleration from Guts). Off: no duel.">Dueling <select data-rduel class="rwit ${raceDuel ? "on" : "off"}"><option value="1" ${raceDuel ? "selected" : ""}>On</option><option value="" ${raceDuel ? "" : "selected"}>Off</option></select></label>
      <label title="On: skills can fail to activate depending on Wit, like in the game. Off: they always activate (Umalator's default).">Wit checks <select data-rwit class="rwit ${raceWit ? "on" : "off"}"><option value="1" ${raceWit ? "selected" : ""}>On</option><option value="" ${raceWit ? "" : "selected"}>Off</option></select></label>
      <label>Runs <select data-runs>${RUN_OPTS.map((n) => `<option ${n === raceRuns ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <button type="button" class="btn sm" data-rerun title="Run again with new random races (pinned skills go back to random)">↻ Rerun</button>
      ${sim ? "" : '<button type="button" class="btn sm" data-tosim title="Open in Simulator">Simulator ↗</button>'}
    </div>${debuffBarHtml(r, r && !r.error ? gainsOf(inp, redraw) : {})}`;
  if (!cd)
    return `<div class="racetab">${head}<p class="muted">No course data for ${esc(cm.tr || "this track")} yet.</p></div>`;
  if (!r || (raceCmp && !o && raceQueue.size))
    return `<div class="racetab">${head}<p class="muted rwait">Running ${raceRuns.toLocaleString("en")} races…</p></div>`;
  if (r.error)
    return `<div class="racetab">${head}<p class="muted">The race engine could not run this build.</p></div>`;
  // comparação: quem chega na frente (em corpos, mesmas corridas sorteadas) e o resumo lado a lado
  let cmpBox = "";
  if (o && o.finish && r.finish) {
    const n = Math.min(o.finish.length, r.finish.length);
    let sum = 0;
    for (let i = 0; i < n; i++)
      sum += ((o.finish[i][0] - r.finish[i][0]) * r.finish[i][1]) / 2.5;
    const len = sum / n;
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
      <p class="rcmpL ${len >= 0.05 ? "up" : len <= -0.05 ? "down" : ""}">${Math.abs(len) < 0.05 ? "Same finish" : `${len > 0 ? "This build" : "Compared"} finishes <b>${Math.abs(len).toFixed(2)}</b> lengths ahead`}</p>
      <div class="rcmpw"><table><thead><tr><th></th><th><span class="lg v1"></span>This build</th><th><span class="lg v2"></span>${esc(cmpName)}</th>${xs.map((e, i) => `<th><span class="lg c${i + 2}"></span>${esc(e.label)}</th>`).join("")}</tr></thead><tbody>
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
      </tbody></table></div></div>`;
  }
  // editor da cópia: status e skills
  const copyEd =
    raceCmp === "c:copy" && raceCopy
      ? `<div class="rcopy"><div class="rcst">${STAT_NAMES.map((nm, i) => `<label><small>${nm}</small><input type="number" min="1" max="2000" step="10" inputmode="numeric" data-cst="${i}" value="${raceCopy.st[i] || ""}"></label>`).join("")}</div>
        <div class="rcsk">${raceCopy.sk.map(([id]) => `<span class="skill ${skillClass(id)}">${skillIcon(id)}${esc(skillName(id))}<button type="button" class="x" data-crm="${id}" aria-label="Remove">×</button></span>`).join("")}<button type="button" class="btn" data-cadd>+ Add skill</button><button type="button" class="btn" data-creset>Reset</button></div></div>`
      : "";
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
      const kd = skillKind(id);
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
          res === r && !key.startsWith("d:") && canPin(id) && "drag to move it",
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
      label: g2 ? "This build" : "",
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
        const cost = skillKind(id).cost;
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
    )}</select></label><small class="muted">${fmtTime(vr.time)}${vr.rushed ? " · rushed" : ""}</small></span></div>${engineNoteHtml(inp)}${pinChipsHtml(t, inp)}${stats}${courseChartHtml(
    cm,
    cd,
    {
      speed: [
        ...extras.map((e, i) => ({ pts: speedPts(e.r), cls: `cc-c${i + 2}` })),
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
    <div class="tleg"><span class="lg v1"></span>This build${o ? ` <span class="lg v2"></span>${esc(cmpName)}` : ""}${extras.map((e, i) => ` <span class="lg c${i + 2}"></span>${esc(e.label)}`).join("")}</div>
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
function debuffBarHtml(r, gains = {}) {
  const on = debuffsOf(pickerPvp || {});
  const label = debuffLabel;
  const chips = on
    .map((id) => {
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
      return `<span class="skill ${skillClass(id)} deb">${skillIcon(id)}<button type="button" class="lnk" data-skid="${id}">${esc(label(id))}</button>${rate}${cost}<button type="button" class="x" data-dbrm="${id}" aria-label="Remove">×</button></span>`;
    })
    .join("");
  const all = gains["d:*"];
  const total =
    on.length > 1 && all
      ? `<small class="dbtot" title="All debuffs together (with vs without)">Total <b class="${all.mean < -0.005 ? "bad" : ""}">${lenTxt(all.mean)}</b> lengths</small>`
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
  // a única da própria versão já é dela: a herdada não entra. As de outras versões da
  // mesma personagem podem vir de uma avó (Oguri de Natal com Triumphant Pulse)
  const myCard = CARD_OF_NAME.get(t.n);
  return SKILL_LIST.map(([id]) => id).filter((id) => {
    const owner = inhCard(id);
    if (owner && owner === myCard) return false;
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
    for (const [, k] of `${a.precondition || ""}&${a.condition || ""}`.matchAll(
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
