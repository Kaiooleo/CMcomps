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
