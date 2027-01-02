/*
 * CM Comps — regras e cálculos (sem nada de tela).
 *
 * Funciona no navegador (vira `window.CMLogic`) e no Node (via `require`),
 * para que os testes em `tests/` possam conferir cada regra isoladamente.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CMLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const PLACES = ["1st", "2nd", "3rd", "B 1st"];
  const TEAM_SIZE = 3;
  const MAX_TEAM = 9; // 3 principais + até 6 extras (Umas trocadas durante o PvP)
  const EXTRA_MIN_RACES = 20; // extra só conta nos rankings com 1 round inteiro (20 corridas)
  const SLOTS = 6; // pais/avós e cartas do deck
  // cartas que mudaram de nome no Global: chave antiga → nova (decks salvos continuam valendo)
  const CARD_RENAMES = {
    "Ancestors and Guides\n[Chasing Eternal Glory]":
      "Progenitors and Guides\n[Chasing Eternal Glory]",
  };
  const ROUNDS = 4;
  const BORROWED_SLOT = 5; // último slot do deck = carta emprestada
  const WINS_TOTAL = 80; // "Wins" é mostrado como vitórias ÷ 80, como na planilha

  /** Formato dos dados salvos. Suba este número quando a estrutura mudar e trate a conversão em `migrate`. */
  const SCHEMA = 1;

  /** Sprint até 1400 m, Mile até 1999 m, Medium até 2400 m, Long acima disso. */
  function dist(m) {
    if (!m) return "";
    if (m <= 1400) return "Sprint";
    if (m <= 1999) return "Mile";
    if (m <= 2400) return "Medium";
    return "Long";
  }

  /**
   * Um dia de round aceita dois formatos:
   * - vitórias de cada tentativa, de 0 a 5, separadas por hífen: "5-4-3-5"
   * - o total de vitórias do dia, de 0 a 20: "17"
   */
  const RACES_PER_DAY = 20; // 4 tentativas × 5 corridas

  /**
   * Lê um dia de round. Aceita três formatos:
   * - tentativas: "5-4-3-5" (2 a 4 tentativas de 0 a 5) → corridas = tentativas × 5;
   * - vitórias/corridas: "12/15" (até 20 corridas);
   * - só o total do dia: "17" → considera 20 corridas.
   * Devolve { wins, races }, ou null se vazio ou inválido.
   */
  function parseRound(v) {
    const x = String(v ?? "").trim();
    if (!x) return null;
    if (/^\d{1,2}$/.test(x)) {
      const w = +x;
      return w <= RACES_PER_DAY ? { wins: w, races: RACES_PER_DAY } : null;
    }
    if (/^[0-5](-[0-5]){1,3}$/.test(x)) {
      const nums = x.split("-").map(Number);
      return { wins: nums.reduce((a, b) => a + b, 0), races: nums.length * 5 };
    }
    const m = /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(x);
    if (m) {
      const w = +m[1];
      const r = +m[2];
      return r >= 1 && r <= RACES_PER_DAY && w <= r
        ? { wins: w, races: r }
        : null;
    }
    return null;
  }

  /** Campo vazio também é válido (dia ainda não preenchido). */
  function isValidRound(v) {
    return !String(v ?? "").trim() || parseRound(v) !== null;
  }

  /** Soma de vitórias e corridas dos dias preenchidos (inválidos ficam de fora). */
  function roundTotals(rat) {
    let wins = 0;
    let races = 0;
    for (const r of rat || []) {
      const p = parseRound(r);
      if (!p) continue;
      wins += p.wins;
      races += p.races;
    }
    return { wins, races };
  }

  /**
   * WR dos rounds: vitórias ÷ corridas realmente feitas nos dias preenchidos.
   * "4-5-4-4", "17" e "17/20" dão o mesmo (85%); "5-4-3" vale 12/15.
   */
  function ratingScore(rat) {
    const { wins, races } = roundTotals(rat);
    return races ? wins / races : 0;
  }

  /**
   * Total de corridas para o "Wins" de cada Uma: as corridas feitas nos rounds
   * preenchidos; sem nenhum round preenchido, 80 (4 dias × 20), como na planilha.
   */
  function winsTotal(rat) {
    return roundTotals(rat).races || WINS_TOTAL;
  }

  /** Data no formato AAAA-MM-DD com ano plausível; qualquer outra coisa vale como "sem data". */
  function validDate(d) {
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const y = +d.slice(0, 4);
    return y >= 2020 && y <= 2100;
  }

  /** Dias de folga depois de uma final estimada antes de o PvP passar a contar (opção A). */
  const MARGIN_DAYS = 3;
  /** Intervalo entre finais no servidor global, usado para estimar PvPs ainda sem data. */
  const CADENCE_DAYS = 21;

  /** Soma dias a uma data AAAA-MM-DD. */
  function addDays(date, n) {
    const [y, m, d] = date.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }

  /**
   * A final já terminou? Conta a partir do fim do dia da final.
   * Se a data for estimada (`est`), espera mais MARGIN_DAYS dias, para não
   * contar antes da final de verdade caso a estimativa esteja adiantada.
   */
  function finalPassed(conf, now = new Date()) {
    if (!conf || !validDate(conf.date)) return false;
    const deadline = conf.est ? addDays(conf.date, MARGIN_DAYS) : conf.date;
    return now > new Date(deadline + "T23:59:59");
  }

  /** A data do calendário é o fim do evento; a final é o dia anterior. */
  const FINAL_BEFORE_END = 1;

  /**
   * O PvP já entra nas estatísticas? Conta a partir do dia seguinte à final
   * (a final é FINAL_BEFORE_END dia antes do fim do evento em `conf.date`).
   * O Current PvP, por outro lado, só troca depois do fim do evento (finalPassed).
   */
  function statsOpen(conf, now = new Date()) {
    if (!conf || !validDate(conf.date)) return false;
    return finalPassed(
      { date: addDays(conf.date, -FINAL_BEFORE_END), est: conf.est },
      now,
    );
  }

  /**
   * Calendário completo das finais: usa as datas de `sched` (oficiais ou
   * estimadas) e, para os PvPs seguintes sem data, estima a partir da
   * anterior + CADENCE_DAYS. Resultado: { id: { end, est, auto } }.
   */
  function fillSchedule(cms, sched = {}) {
    const out = {};
    let last = null;
    for (const c of cms) {
      const e = sched[c.id];
      if (e && validDate(e.end)) {
        out[c.id] = { end: e.end, est: !!e.est, auto: false };
        last = e.end;
      } else if (last) {
        last = addDays(last, CADENCE_DAYS);
        out[c.id] = { end: last, est: true, auto: true };
      }
    }
    return out;
  }

  /**
   * Fases de um CM a partir do último dia (`end`), como no calendário oficial do Global:
   * League Selection 10 dias antes, Round 1 (2 dias), Round 2 (2 dias), inscrição da final
   * (1 dia) e a final no último dia. Cada fase abre às 22:00 UTC da data `from` e vai até
   * a abertura da seguinte (a final vai até 21:59 UTC de `end`).
   */
  const CM_PHASES = [
    ["League Selection", -10],
    ["Round 1", -6],
    ["Round 2", -4],
    ["Final entry", -2],
    ["Final", -1],
  ];
  function cmPhases(end) {
    if (!validDate(end)) return [];
    return CM_PHASES.map(([k, off], i) => ({
      k,
      from: addDays(end, off),
      to: i + 1 < CM_PHASES.length ? addDays(end, CM_PHASES[i + 1][1]) : end,
    }));
  }
  /** Momento em que uma fase abre: 22:00 UTC do dia. */
  const phaseOpen = (d) => new Date(Date.parse(d + "T22:00:00Z"));
  /** A fase aberta agora (null antes de começar ou depois do fim). */
  function phaseNow(phases, now = new Date()) {
    const at = (d) => phaseOpen(d).getTime();
    for (const p of phases) if (now >= at(p.from) && now < at(p.to)) return p;
    return null;
  }

  /**
   * Qual é o Current PvP hoje: o primeiro PvP cuja final ainda não passou.
   * `config.cur` força um PvP manualmente (com `config.date` opcional).
   * Retorna { cur, date, est, manual }; `cur` null = todos já passaram.
   */
  function resolveCurrent(cms, sched, config = {}, now = new Date()) {
    const full = fillSchedule(cms, sched);
    const ids = cms.map((c) => c.id);
    if (config && config.cur && ids.includes(config.cur)) {
      const e = full[config.cur];
      const date = validDate(config.date) ? config.date : e ? e.end : null;
      const est = validDate(config.date) ? false : !!(e && e.est);
      return { cur: config.cur, date, est, manual: true };
    }
    for (const id of ids) {
      const e = full[id];
      if (!e) return { cur: id, date: null, est: false, manual: false };
      if (!finalPassed({ date: e.end, est: e.est }, now))
        return { cur: id, date: e.end, est: e.est, manual: false };
    }
    return { cur: null, date: null, est: false, manual: false };
  }

  /**
   * Em que fase um PvP está em relação ao Current PvP:
   * "past" (antes dele), "current" (é ele) ou "future" (depois dele).
   * Sem Current PvP definido, tudo é "past".
   */
  function phase(cms, conf, id) {
    const ids = cms.map((c) => c.id);
    const cur = conf && conf.cur ? ids.indexOf(conf.cur) : -1;
    if (cur < 0) return "past";
    const i = ids.indexOf(id);
    if (i < cur) return "past";
    return i === cur ? "current" : "future";
  }

  /**
   * Entra nas estatísticas? Anteriores sempre; o atual a partir do dia seguinte
   * à final (mesmo que o evento ainda não tenha terminado); os seguintes nunca.
   */
  function counted(cms, conf, id, now = new Date()) {
    const ph = phase(cms, conf, id);
    return ph === "past" || (ph === "current" && statsOpen(conf, now));
  }

  /** Dias até o fim do dia da final (0 = hoje). `null` sem data válida. */
  function daysToFinal(conf, now = new Date()) {
    if (!conf || !validDate(conf.date)) return null;
    return Math.ceil((new Date(conf.date + "T23:59:59") - now) / 864e5);
  }

  /**
   * Estatísticas do Resumo, só com os PvPs que contam.
   * Debuffers ficam fora de Aces, estilos e cartas, como na planilha.
   */
  function computeStats(cms, data, isCounted = () => true) {
    const pl = Object.fromEntries(PLACES.map((p) => [p, 0]));
    const styles = {};
    const aces = {};
    const cards = {};
    const borrow = {};
    const scores = [];
    const byDist = {}; // "Turf Mile", "Dirt Medium"… → { wins: 1st, finals: finais registradas }
    const byScenario = []; // [{ sc, wins: 1st, finals }] na ordem dos PvPs
    const parents = {}; // P1 e P2 usados (todas as Umas)
    const grandparents = {}; // avós usados (todas as Umas)
    const winners = {}; // Uma que venceu a final → quantas finais
    const winStyles = {}; // estilo da Uma que venceu a final → quantas
    const loh = []; // [{ id, ls, rank, ex, wr }] dos LoHs com algo registrado
    const titles = {}; // Uma que recebeu o título no LoH → quantas vezes
    for (const cm of cms) {
      const d = data[cm.id];
      if (!d || !isCounted(cm.id)) continue;
      const isLoh = isLohId(cm.id);
      if (isLoh) {
        if (d.ls != null || d.rc || d.ex)
          loh.push({
            id: cm.id,
            ls: d.ls,
            rank: lohRank(d.ls),
            ex: d.ex,
            wr: d.rc ? lohWr(d) : null,
          });
        const ti = d.ti && (d.team || []).find((t) => t.n === d.ti);
        if (ti) titles[ti.n] = (titles[ti.n] || 0) + 1;
      }
      const fw = finalWinner(d, cm.id);
      if (fw) {
        winners[fw.n] = (winners[fw.n] || 0) + 1;
        if (fw.st) winStyles[fw.st] = (winStyles[fw.st] || 0) + 1;
      }
      if (!isLoh && pl[d.pl] !== undefined) pl[d.pl]++;
      if (!isLoh && pl[d.pl] !== undefined) {
        const dd = dist(cm.m) || cm.dc;
        const dk = dd && `${cm.su === "Dirt" ? "Dirt" : "Turf"} ${dd}`;
        if (dk) {
          const b = (byDist[dk] = byDist[dk] || { wins: 0, finals: 0 });
          b.finals++;
          if (d.pl === "1st") b.wins++;
        }
        if (cm.sc) {
          let row = byScenario.find((r) => r.sc === cm.sc);
          if (!row) byScenario.push((row = { sc: cm.sc, wins: 0, finals: 0 }));
          row.finals++;
          if (d.pl === "1st") row.wins++;
        }
      }
      const sc = isLoh ? 0 : ratingScore(d.rat);
      if (sc > 0) {
        scores.push({ id: cm.id, sc, pl: d.pl });
      }
      for (const [i, t] of (d.team || []).entries()) {
        if (!t.n || !countsInStats(t, i)) continue;
        (t.p || []).forEach((n, i) => {
          if (!n) return;
          const m = i === 0 || i === 3 ? parents : grandparents;
          m[n] = (m[n] || 0) + 1;
        });
        if (t.ro === "Debuffer") continue;
        aces[t.n] = (aces[t.n] || 0) + 1;
        if (t.st) styles[t.st] = (styles[t.st] || 0) + 1;
        (t.d || []).forEach((k, i) => {
          if (!k) return;
          const bucket = i === BORROWED_SLOT ? borrow : cards;
          bucket[k] = (bucket[k] || 0) + 1;
        });
      }
    }
    const tot = PLACES.reduce((a, p) => a + pl[p], 0);
    const top = (m, n) =>
      Object.entries(m)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, n);
    const sorted = [...scores].sort((a, b) => b.sc - a.sc);
    return {
      pl,
      tot,
      wr: tot ? pl["1st"] / tot : 0,
      styles,
      // listas completas, da mais para a menos usada (o Resumo mostra o top 5)
      aces: top(aces, Infinity),
      cards: top(cards, Infinity),
      borrow: top(borrow, Infinity),
      parents: top(parents, Infinity),
      grandparents: top(grandparents, Infinity),
      winners: top(winners, Infinity),
      winStyles,
      winsTagged: Object.values(winners).reduce((a, b) => a + b, 0),
      loh,
      titles: top(titles, Infinity),
      byDist,
      byScenario,
      scores,
      best: sorted[0],
      worst: sorted[sorted.length - 1],
      avg: scores.length
        ? scores.reduce((a, b) => a + b.sc, 0) / scores.length
        : 0,
    };
  }

  /**
   * Estrutura de deck estimada a partir do uso de cada carta (para fontes que só
   * trazem o % de uso das cartas, sem o deck de cada time). Cada carta com uso u%
   * conta u/100 cartas do tipo dela; o total é arredondado para 6 pelo maior resto.
   * Devolve [[tipo, quantidade, média de cartas desse tipo por deck], ...] da maior
   * para a menor quantidade (tipos com média baixa vêm com quantidade 0).
   */
  function estimateStruct(cards, typeOf, size = SLOTS) {
    const sum = {};
    for (const c of cards || []) {
      const t = typeOf(c.id);
      if (t) sum[t] = (sum[t] || 0) + c.use / 100;
    }
    const total = Object.values(sum).reduce((a, b) => a + b, 0);
    if (!total) return [];
    const rows = Object.entries(sum).map(([t, v]) => {
      const x = (v * size) / total;
      return { t, k: Math.floor(x), rest: x - Math.floor(x), avg: x };
    });
    let left = size - rows.reduce((a, r) => a + r.k, 0);
    for (const r of [...rows].sort((a, b) => b.rest - a.rest)) {
      if (left <= 0) break;
      r.k++;
      left--;
    }
    return rows
      .filter((r) => r.avg >= 0.05)
      .sort((a, b) => b.k - a.k || b.avg - a.avg)
      .map((r) => [r.t, r.k, Math.round(r.avg * 10) / 10]);
  }

  /* ---------- formato dos dados salvos ---------- */

  function blankUma() {
    return {
      n: null,
      ro: "Ace",
      st: null,
      w: null,
      r: null, // corridas que essa Uma correu (vazio = todas as do PvP)
      p: Array(SLOTS).fill(null),
      d: Array(SLOTS).fill(null),
      lb: Array(SLOTS).fill(null), // limit break de cada carta: 0–4 (4 = MLB) ou null
      vet: null, // veteran ligada a essa Uma (id da lista de veterans)
      pf: Array.from({ length: SLOTS }, () => []), // sparks de cada pai/avó (ids de fator)
      pw: Array(SLOTS).fill(null), // selas de vitória de cada pai/avó (null = desconhecido)
      plan: null, // build planejada: { st, apt, sk: [[skill, dica, dica da branca, evoluída]], fast }
      ulv: null, // nível da única (1–6) usado na aba Race; null = padrão
      stars: null, // 2 = carta de 1–2★ ainda não despertada (muda o rating da única)
    };
  }

  function blankRecord() {
    return {
      team: Array.from({ length: TEAM_SIZE }, blankUma),
      rat: Array(ROUNDS).fill(""),
      pl: "",
      fw: null, // Uma que venceu a final (nome), quando pl é "1st"
      ft: null, // time da final: índices das 3 Umas em team (null = as 3 principais)
      // só LoH:
      ls: null, // League Score final
      rc: null, // corridas no Main Stage
      ex: false, // entrou no Extra Stage (top 96)
      ti: null, // Uma que recebeu o título de personagem
      pos: null, // campeonato: colocação na corrida (1º = 1)
    };
  }

  const str = (v) => (typeof v === "string" && v.trim() ? v : null);
  const fit = (arr, len, fill, map) =>
    Array.from({ length: len }, (_, i) =>
      Array.isArray(arr) && arr[i] != null ? map(arr[i]) : fill,
    );

  /** Limit break válido: 0 a 4 (4 = MLB); qualquer outra coisa vira null. */
  const LB_LABELS = ["0LB", "1LB", "2LB", "3LB", "MLB"];
  function lbValue(v) {
    const n = parseInt(v, 10);
    return n >= 0 && n <= 4 ? n : null;
  }

  /**
   * Race Bonus total do deck (soma das 6 cartas, contando a emprestada).
   * rbOf(chave da carta) → valor fixo, [LB0..MLB] ou undefined (sem dado).
   * Carta sem LB marcado conta como MLB, como no seletor.
   * Devolve { total, unknown } (unknown = cartas sem dado), ou null sem cartas.
   */
  function deckRaceBonus(d, lb, rbOf) {
    let total = 0,
      unknown = 0,
      cards = 0;
    d.forEach((key, j) => {
      if (!key) return;
      cards++;
      const v = rbOf(key);
      if (v == null) unknown++;
      else total += Array.isArray(v) ? v[lb[j] ?? 4] : v;
    });
    return cards ? { total, unknown } : null;
  }

  /** Garante que um PvP salvo tenha sempre 3 Umas, 6 pais, 6 cartas (com limit break) e 4 dias de round, com tipos corretos. */
  function normalizeRecord(r) {
    const base = blankRecord();
    if (!r || typeof r !== "object") return base;
    base.pl = PLACES.includes(r.pl) ? r.pl : "";
    base.fw = str(r.fw);
    const ls = parseInt(r.ls, 10);
    base.ls = ls >= 0 ? ls : null;
    const rc = parseInt(r.rc, 10);
    base.rc = rc > 0 ? rc : null;
    base.ex = r.ex === true;
    base.ti = str(r.ti);
    const pos = parseInt(r.pos, 10);
    base.pos = pos >= 1 && pos <= 99 ? pos : null;
    base.rat = fit(r.rat, ROUNDS, "", (v) => String(v));
    const src = Array.isArray(r.team) ? r.team.slice(0, MAX_TEAM) : [];
    const team = Array.from(
      { length: Math.max(TEAM_SIZE, src.length) },
      (_, i) => {
        const t = src[i] && typeof src[i] === "object" ? src[i] : {};
        const w = parseInt(t.w, 10);
        const rr = parseInt(t.r, 10);
        return {
          n: str(t.n),
          ro: t.ro === "Debuffer" ? "Debuffer" : "Ace",
          st: str(t.st),
          w: isNaN(w) ? null : w,
          r: rr > 0 ? rr : null,
          p: fit(t.p, SLOTS, null, str),
          d: fit(t.d, SLOTS, null, str).map((k) => CARD_RENAMES[k] || k),
          lb: fit(t.lb, SLOTS, null, lbValue),
          vet: typeof t.vet === "string" && t.vet ? t.vet.slice(0, 40) : null,
          pf: fit(t.pf, SLOTS, [], (x) =>
            (Array.isArray(x) ? x : [])
              .map((f) => Math.round(Number(f)))
              .filter((f) => Number.isFinite(f) && f > 0)
              .slice(0, 60),
          ),
          plan: normalizePlan(t.plan),
          ulv:
            Number.isInteger(t.ulv) && t.ulv >= 1 && t.ulv <= 6 ? t.ulv : null,
          stars: t.stars === 2 ? 2 : null,
          // campeonato com várias Umas por jogador: colocação desta Uma na corrida
          ...(Number.isInteger(t.tp) && t.tp >= 1 && t.tp <= 18
            ? { tp: t.tp }
            : {}),
          pw: fit(t.pw, SLOTS, null, (x) =>
            Array.isArray(x)
              ? x
                  .map((f) => Math.round(Number(f)))
                  .filter((f) => Number.isFinite(f) && f > 0)
                  .slice(0, 300)
              : null,
          ),
        };
      },
    );
    // extras vazias não são guardadas
    const keep = team
      .map((t, i) => i)
      .filter((i) => i < TEAM_SIZE || !isEmptyUma(team[i]));
    base.team = keep.map((i) => team[i]);
    // time da final: índices válidos, sem repetir, já na posição nova (extras vazias saem)
    if (Array.isArray(r.ft)) {
      const ft = r.ft
        .map((i) => keep.indexOf(parseInt(i, 10)))
        .filter((i, j, a) => i >= 0 && a.indexOf(i) === j);
      base.ft = ft.length === TEAM_SIZE ? ft : null;
    }
    return base;
  }

  /**
   * Converte qualquer formato já usado para o atual (SCHEMA).
   * Aceita: `{ v, data }` (atual), `{ app: "cmcomps", v, data }` (backup)
   * ou o mapa puro `{ CM1: {...} }` (versão inicial, sem número de formato).
   * Lança erro se a versão for mais nova do que este site entende.
   */
  function migrate(raw) {
    if (!raw || typeof raw !== "object") return {};
    let v = 0;
    let data = raw;
    if ("data" in raw && typeof raw.data === "object") {
      v = Number(raw.v) || 0;
      data = raw.data || {};
    }
    if (v > SCHEMA) {
      throw new Error(
        `This data is from a newer version of the site (format ${v}). Reload the page.`,
      );
    }
    // v0 → v1: mesmo conteúdo, só passa a ser normalizado e ganhar número de formato.
    const out = {};
    for (const [id, rec] of Object.entries(data)) {
      if (/^[A-Za-z0-9_-]+$/.test(id)) out[id] = normalizeRecord(rec);
    }
    return out;
  }

  /** Uma sem nada preenchido? */
  function isEmptyUma(t) {
    return (
      !t.n &&
      t.w == null &&
      t.r == null &&
      !t.st &&
      t.ro === "Ace" &&
      t.p.every((x) => !x) &&
      t.d.every((x) => !x) &&
      t.lb.every((x) => x == null) &&
      !t.vet &&
      !t.plan &&
      (!t.pf || t.pf.every((x) => !x || !x.length))
    );
  }

  /** PvP sem nada preenchido? (não precisa ser salvo) */
  function isEmptyRecord(r) {
    return (
      !r.pl &&
      !r.fw &&
      r.ls == null &&
      r.rc == null &&
      !r.ex &&
      !r.ti &&
      r.pos == null &&
      r.rat.every((x) => !x) &&
      r.team.every(isEmptyUma)
    );
  }

  /* ---------- League of Heroes ---------- */

  const isLohId = (id) => typeof id === "string" && id.startsWith("LOH");

  /** Ranks do LoH e o League Score mínimo de cada um (GameTora). */
  const LOH_RANKS = [
    ["Bronze I", 0],
    ["Bronze II", 1000],
    ["Bronze III", 2000],
    ["Bronze IV", 3000],
    ["Silver I", 4000],
    ["Silver II", 5500],
    ["Silver III", 7000],
    ["Silver IV", 8500],
    ["Gold I", 10000],
    ["Gold II", 12500],
    ["Gold III", 15000],
    ["Gold IV", 17500],
    ["Platinum I", 20000],
    ["Platinum II", 23000],
    ["Platinum III", 26000],
    ["Platinum IV", 30000],
  ];
  /** Corridas possíveis no Main Stage: 6 dias × 5 tickets × 5 corridas. */
  const LOH_MAX_RACES = 150;

  /** Rank do LoH para um League Score (null sem score). */
  function lohRank(score) {
    if (score == null || !(score >= 0)) return null;
    let r = LOH_RANKS[0][0];
    for (const [name, min] of LOH_RANKS) if (score >= min) r = name;
    return r;
  }

  /** Vitórias do time: só uma Uma vence cada corrida, então é a soma das vitórias de cada uma. */
  function teamWins(d) {
    return (d.team || []).reduce((a, t) => a + (t.n && t.w ? t.w : 0), 0);
  }

  /** Corridas do PvP: no CM vêm dos rounds; no LoH, do campo de corridas. */
  function pvpRaces(d, id) {
    if (!d) return isLohId(id) ? 0 : WINS_TOTAL;
    return isLohId(id) ? d.rc || 0 : winsTotal(d.rat);
  }

  /** WR do time no LoH (0 sem corridas). */
  function lohWr(d) {
    return d && d.rc ? Math.min(1, teamWins(d) / d.rc) : 0;
  }

  /* ---------- Campeonato entre amigos ---------- */

  /** Personagem sem a roupa: "Daiwa Scarlet (Christmas)" → "Daiwa Scarlet". */
  const baseName = (n) =>
    n
      ? String(n)
          .replace(/\s*\(.*\)\s*$/, "")
          .trim()
      : "";

  const TOURNEY_KINDS = ["points", "races"];
  const TOURNEY_REPEAT = ["all", "phase", "free"];
  const RACE_FIELDS = "label nm sub date tr su dir se we gr".split(" ");

  /**
   * Campeonato no formato atual (aceita o antigo do Road To Digital, com points/advance e
   * fases "qual"/"final"). Fases: "points" soma pontos por colocação e os `adv` melhores de
   * cada grupo avançam; "races" vale a colocação em cada corrida (`adv` da corrida: quantos
   * avançam; sem adv, 1º = campeão). `share`: as corridas da fase podem repetir Uma entre si.
   * repeat: "all" (a Uma corre uma vez no campeonato), "phase" (uma vez por fase) ou "free".
   * versions: versões da mesma personagem contam como a mesma (bans e repetição).
   */
  function normalizeTourney(raw) {
    const t = raw && typeof raw === "object" ? raw : {};
    const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
    const int = (v, lo, hi) =>
      Number.isInteger(v) && v >= lo && v <= hi ? v : null;
    const legacy = !Array.isArray(t.phases) && Array.isArray(t.points);
    let phases = legacy
      ? [
          {
            id: "qual",
            name: "Qualifiers",
            kind: "points",
            points: t.points,
            adv: t.advance && t.advance.qual,
          },
          { id: "final", name: "Finals", kind: "races", share: true },
        ]
      : Array.isArray(t.phases)
        ? t.phases
        : [];
    phases = phases
      .filter((p) => p && typeof p.id === "string" && p.id)
      .slice(0, 12)
      .map((p) => ({
        id: p.id.slice(0, 24),
        name: str(p.name, 40) || "Phase",
        kind: TOURNEY_KINDS.includes(p.kind) ? p.kind : "races",
        points: (Array.isArray(p.points) ? p.points : [])
          .slice(0, 18)
          .map((x) => (Number.isFinite(x) && x >= 0 ? Math.round(x) : 0)),
        adv: int(p.adv, 1, 99),
        share: !!p.share,
        // com mais de uma Uma por jogador: conta a melhor ("best") ou soma as de todas ("sum")
        score: p.score === "sum" ? "sum" : "best",
        // desempate: melhor colocação média ("avg") ou pela ordem definida pelo organizador (roleta)
        tb: p.tb === "manual" ? "manual" : "avg",
      }));
    if (!phases.length)
      phases = [
        {
          id: "p1",
          name: "Races",
          kind: "races",
          points: [],
          adv: null,
          share: false,
        },
      ];
    const ids = new Set(phases.map((p) => p.id));
    const races = (Array.isArray(t.races) ? t.races : [])
      .filter((r) => r && typeof r.id === "string" && r.id)
      .slice(0, 60)
      .map((r) => {
        const o = { id: r.id.slice(0, 40) };
        for (const f of RACE_FIELDS) o[f] = str(r[f], 60);
        o.m = int(r.m, 800, 4000);
        const cid = int(r.cid, 1, 999999);
        if (cid) o.cid = cid;
        const bn = int(r.bn, 1, 99999);
        if (bn) o.bn = bn; // banner da corrida no jogo (img/races/<bn>.webp)
        o.ph = ids.has(r.ph) ? r.ph : phases[0].id;
        const adv = int(r.adv, 1, 99);
        if (adv) o.adv = adv;
        else if (legacy && /-SF$/.test(o.id) && t.advance && t.advance.semi)
          o.adv = t.advance.semi;
        return o;
      });
    const nicks = {};
    if (t.nicks && typeof t.nicks === "object")
      for (const [k, v] of Object.entries(t.nicks).slice(0, 400))
        if (typeof v === "string" && v) nicks[k.slice(0, 64)] = v.slice(0, 24);
    const names = (a) =>
      (Array.isArray(a) ? a : [])
        .filter((x) => typeof x === "string" && x)
        .slice(0, 40)
        .map((x) => x.slice(0, 24));
    // grupos com nome (A, B…): jogadores de cada um, para a tabela usar o nome certo
    const groups = {};
    if (t.groups && typeof t.groups === "object")
      for (const [k, v] of Object.entries(t.groups).slice(0, 26))
        if (names(v).length) groups[k.slice(0, 12)] = names(v);
    // desempates decididos (roleta): por fase, listas na ordem em que ficaram
    const order = {};
    if (t.order && typeof t.order === "object")
      for (const [k, v] of Object.entries(t.order))
        if (ids.has(k) && Array.isArray(v))
          order[k] = v.map(names).filter((x) => x.length > 1);
    // salas montadas antes da corrida (quem corre com quem)
    const rooms = {};
    if (t.rooms && typeof t.rooms === "object")
      for (const r of races)
        if (Array.isArray(t.rooms[r.id]))
          rooms[r.id] = t.rooms[r.id].map(names).filter((x) => x.length);
    const results = {};
    if (t.results && typeof t.results === "object")
      for (const r of races) {
        const rooms = t.results[r.id];
        if (!Array.isArray(rooms)) continue;
        results[r.id] = rooms
          .filter((room) => room && Array.isArray(room.h))
          .slice(0, 40)
          .map((room) => ({
            k: str(room.k, 40),
            h: room.h
              .filter((x) => x && Number.isInteger(x.p))
              .slice(0, 18)
              .map((x) => ({
                tn: str(x.tn, 40),
                p: x.p,
                n: str(x.n, 60),
                ...(x.npc ? { npc: true } : {}),
                ...(tourneyDetail(x.d) ? { d: tourneyDetail(x.d) } : {}),
              })),
          }));
      }
    return {
      id: (typeof t.id === "string" && t.id.slice(0, 24)) || "t",
      name: str(t.name, 60) || "Tournament",
      note: str(t.note, 200),
      time: str(t.time, 20),
      mood: str(t.mood, 10) || "Great",
      size: int(t.size, 2, 18) || 9,
      umas: int(t.umas, 1, 3) || 1,
      repeat: TOURNEY_REPEAT.includes(t.repeat) ? t.repeat : "all",
      versions: t.versions !== false,
      bans: (Array.isArray(t.bans) ? t.bans : [])
        .filter((b) => typeof b === "string" && b)
        .slice(0, 60),
      phases,
      races,
      nicks,
      groups,
      order,
      rooms,
      results,
      rev: Number.isFinite(t.rev) ? t.rev : 0,
      ...(t.builtin ? { builtin: true } : {}),
    };
  }

  const tourneyPhase = (t, race) =>
    (race && t.phases.find((p) => p.id === race.ph)) || t.phases[0];
  /** Nome que conta para ban e repetição (sem a roupa, se versões contam como a mesma). */
  const tourneyKey = (t, n) => (t.versions === false ? String(n) : baseName(n));

  /** Umas escolhidas numa corrida (as `umas` primeiras do time; as outras são opções). */
  const tourneyPicks = (t, d) =>
    d ? d.team.slice(0, t.umas || 1).filter((u) => u && u.n) : [];

  /**
   * Personagens que não podem correr numa corrida do campeonato: as banidas e as já
   * escolhidas em corridas que não deixam repetir (pela regra `repeat` e pelo `share` da fase).
   */
  function tourneyBlocked(t, data, raceId) {
    t = t.phases ? t : normalizeTourney(t);
    const race = t.races.find((r) => r.id === raceId);
    const ph = tourneyPhase(t, race);
    const out = new Map(t.bans.map((b) => [tourneyKey(t, b), "Banned"]));
    if (t.repeat === "free") return out;
    for (const r of t.races) {
      if (r.id === raceId) continue;
      const same = race && r.ph === race.ph;
      if (t.repeat === "phase" && !same) continue;
      if (same && ph.share) continue;
      for (const u of tourneyPicks(t, data[r.id]))
        if (!out.has(tourneyKey(t, u.n)))
          out.set(tourneyKey(t, u.n), "Used in " + (r.label || r.nm || r.id));
    }
    return out;
  }

  /** Pontos de uma colocação numa corrida (só fases de pontos; fora da tabela = 0). */
  function tourneyPoints(t, race, pos) {
    t = t.phases ? t : normalizeTourney(t);
    // formato antigo: tourneyPoints(t, pos)
    if (typeof race === "number") {
      pos = race;
      race = t.races.find((r) => tourneyPhase(t, r).kind === "points");
    }
    const ph = tourneyPhase(t, race);
    return (ph.kind === "points" && pos && ph.points[pos - 1]) || 0;
  }

  /** Resumo do campeonato: seus pontos nas fases de pontos, corridas feitas e Umas usadas. */
  function tourneySummary(t, data) {
    t = t.phases ? t : normalizeTourney(t);
    let pts = 0,
      done = 0,
      max = 0;
    const used = [];
    for (const r of t.races) {
      const d = data[r.id];
      for (const u of tourneyPicks(t, d))
        if (!used.includes(tourneyKey(t, u.n))) used.push(tourneyKey(t, u.n));
      const ph = tourneyPhase(t, r);
      if (ph.kind !== "points") continue;
      const many = (t.umas || 1) > 1;
      max += (ph.points[0] || 0) * (many && ph.score === "sum" ? t.umas : 1);
      if (many) {
        // cada Uma com a própria colocação: a melhor ou a soma, como na fase
        const tps = tourneyPicks(t, d)
          .map((u) => u.tp)
          .filter(Boolean);
        if (tps.length) {
          pts +=
            ph.score === "sum"
              ? tps.reduce((a, p) => a + tourneyPoints(t, r, p), 0)
              : tourneyPoints(t, r, Math.min(...tps));
          done++;
        }
      } else if (d && d.pos) {
        pts += tourneyPoints(t, r, d.pos);
        done++;
      }
    }
    const quals = t.races.filter(
      (r) => tourneyPhase(t, r).kind === "points",
    ).length;
    return { pts, done, quals, used, max };
  }

  /**
   * Sala de um replay do HorseACT para a classificação: colocação de cada Uma com treinador
   * (NPCs e Umas sem treinador ficam de fora, mas contam na colocação). k = chave do replay.
   */
  function tourneyRoom(j, sim = null) {
    const dist = (j.raceCourseSet && j.raceCourseSet.distance) || 0;
    const fr = sim ? sim.frames : [];
    // colocação da Uma i quando ela mesma passa pelo ponto (como no resumo dos replays do CM)
    const rankAt = (i, frac) => {
      const f = fr.find(([, hs]) => hs[i] && hs[i][0] >= dist * frac);
      if (!f) return 0;
      const me = f[1][i][0];
      return 1 + f[1].filter((x, k) => k !== i && x[0] > me).length;
    };
    // NPC (entra no lugar de quem faltou): fica com o nome dele, para o organizador ligar
    // ao jogador ("NPC For Shoes = Torres"); sem apelido, não entra na classificação
    const h = (j.raceHorse || [])
      .filter((rh) => rh && (rh.trainerName || rh.mobId > 0))
      .map((rh) => {
        const npc = !rh.trainerName || rh.mobId > 0;
        const rd = rh.responseHorseData || {};
        const i = rh.horseIndex;
        // detalhes da corrida: carta, estilo, atributos, tempo, skills que tinha e as que
        // ativaram, colocação em cada trecho, se ficou rushed e o HP que sobrou
        const d = {
          c: rd.card_id || 0,
          y:
            rh.runningStyleEx && rh.runningStyleEx !== "None"
              ? 5
              : rd.running_style || 0,
          s: [rd.speed, rd.stamina, rd.pow, rd.guts, rd.wiz].map((v) => v | 0),
          t: Math.round((rh.finishTimeRaw || 0) * 1000) / 1000,
          // número do portão (como no jogo e no Hakuraku: a ordem das Umas na largada)
          g: Number.isInteger(i) ? i + 1 : 0,
          k: (rd.skill_array || [])
            .map((x) => x.skill_id)
            .filter(Boolean)
            .slice(0, 60),
        };
        if (sim) {
          d.a = [
            ...new Set(
              sim.events
                .filter(([y, p]) => y === 3 && p[0] === i)
                .map(([, p]) => p[1]),
            ),
          ].slice(0, 60);
          d.q = REPLAY_CHECKS.map((x) => rankAt(i, x));
          d.r = fr.some(([, hs]) => hs[i] && hs[i][2] !== 0) ? 1 : 0;
          // atraso na largada; acima de 0,08 s é largada ruim (is_badstart do Umalator)
          if (sim.delay && Number.isFinite(sim.delay[i]))
            d.sd = Math.round(sim.delay[i] * 10000) / 10000;
          d.hp = Math.max(
            0,
            Math.round(
              Math.min(...fr.map(([, hs]) => (hs[i] ? hs[i][1] : Infinity))),
            ),
          );
        }
        return {
          tn: npc
            ? `NPC ${String(rh.charaName || "").slice(0, 36)}`
            : String(rh.trainerName).trim().slice(0, 40),
          p: (rh.finishOrder || 0) + 1,
          n: String(rh.charaName || "").slice(0, 60),
          ...(npc ? { npc: true } : {}),
          d,
        };
      })
      .sort((a, b) => a.p - b.p);
    return { k: String(j.randomSeed || "").slice(0, 40), h };
  }

  /** Detalhes de uma Uma na corrida (tourneyRoom), só com números válidos. */
  function tourneyDetail(d) {
    if (!d || typeof d !== "object") return null;
    const ints = (a, n) =>
      (Array.isArray(a) ? a : [])
        .filter((v) => Number.isInteger(v))
        .slice(0, n);
    const o = {
      c: Number.isInteger(d.c) ? d.c : 0,
      y: Number.isInteger(d.y) ? d.y : 0,
      s: ints(d.s, 5),
      t: Number.isFinite(d.t) ? d.t : 0,
      k: ints(d.k, 60),
      ...(Number.isInteger(d.g) && d.g > 0 ? { g: d.g } : {}),
    };
    if (Array.isArray(d.a)) o.a = ints(d.a, 60);
    if (Array.isArray(d.q)) o.q = ints(d.q, REPLAY_CHECKS.length);
    if (d.r === 0 || d.r === 1) o.r = d.r;
    if (Number.isFinite(d.hp)) o.hp = d.hp;
    if (Number.isFinite(d.sd)) o.sd = d.sd;
    return o;
  }

  /**
   * Jogador de um nick num replay: apelido só daquela corrida ("RTD-Q5:Halarp2HP"), o apelido
   * geral, ou o próprio nick. NPC sem apelido: null (não entra na classificação).
   */
  function tourneyNick(t, raceId, x) {
    const v = t.nicks[`${raceId}:${x.tn}`] || t.nicks[x.tn];
    if (v) return v;
    return x.npc ? null : x.tn;
  }

  /**
   * Classificação de todos numa fase, a partir das salas dos replays. Cada treinador conta
   * a melhor Uma dele na sala. Fase de pontos: grupos = treinadores que correram juntos;
   * soma de pontos, desempate pela melhor média de colocação; os `adv` primeiros de cada
   * grupo avançam. Fase de corridas: colocação em cada sala, quem avança (adv da corrida).
   */
  function tourneyStandings(t, phaseId) {
    t = t.phases ? t : normalizeTourney(t);
    const ph = t.phases.find((p) => p.id === phaseId) || t.phases[0];
    const races = t.races.filter((r) => r.ph === ph.id);
    const rooms = [];
    for (const r of races)
      for (const room of t.results[r.id] || []) {
        const best = new Map();
        const all = new Map();
        for (const x of room.h) {
          // NPC no lugar de quem faltou não conta: quem faltou fica em último (WO)
          if (x.npc) continue;
          const who = tourneyNick(t, r.id, x);
          if (!who) continue;
          if (!best.has(who) || x.p < best.get(who).p) best.set(who, x);
          if (!all.has(who)) all.set(who, []);
          all.get(who).push(x.p);
        }
        rooms.push({ race: r, best, all, size: room.h.length });
      }
    if (ph.kind !== "points")
      return {
        kind: "races",
        races: races.map((r) => ({
          race: r,
          rooms: rooms
            .filter((x) => x.race === r)
            .map((x) => {
              const list = [...x.best.entries()].map(([who, h]) => ({
                who,
                p: h.p,
                n: h.n,
                c: (h.d && h.d.c) || 0,
                adv: r.adv ? h.p <= r.adv : h.p === 1,
              }));
              // quem estava na sala montada e não correu: WO, em último
              const pre = (t.rooms[r.id] || [])
                .map((ns) => ns.filter((n) => x.best.has(n)).length)
                .reduce((b, n, i, a) => (n > a[b] ? i : b), 0);
              const ns = (t.rooms[r.id] || [])[pre] || [];
              if (ns.some((n) => x.best.has(n)))
                for (const n of ns)
                  if (!x.best.has(n))
                    list.push({
                      who: n,
                      p: x.size,
                      n: "",
                      c: 0,
                      adv: false,
                      wo: true,
                    });
              return list
                .sort((a, b) => a.p - b.p || a.who.localeCompare(b.who))
                .map((y, i) => ({ ...y, rank: i + 1 }));
            }),
        })),
      };
    // grupos: quem correu junto (união das salas)
    const parent = new Map();
    const find = (a) => {
      while (parent.get(a) !== a) a = parent.get(a);
      return a;
    };
    for (const x of rooms) {
      const who = [...x.best.keys()];
      for (const w of who) if (!parent.has(w)) parent.set(w, w);
      for (const w of who.slice(1)) parent.set(find(w), find(who[0]));
    }
    const rows = new Map();
    for (const x of rooms)
      for (const [who, h] of x.best) {
        if (!rows.has(who))
          rows.set(who, {
            who,
            pts: 0,
            races: 0,
            sum: 0,
            res: {},
            got: {},
            uma: {},
            card: {},
            wo: {},
          });
        const row = rows.get(who);
        // a mesma corrida conta uma vez (a melhor colocação, se aparecer em duas salas)
        const prev = row.res[x.race.id];
        if (prev && prev <= h.p) continue;
        if (prev) {
          row.pts -= row.got[x.race.id];
          row.races--;
          row.sum -= prev;
        }
        const got =
          ph.score === "sum"
            ? x.all.get(who).reduce((a, p) => a + (ph.points[p - 1] || 0), 0)
            : (h.p && ph.points[h.p - 1]) || 0;
        row.got[x.race.id] = got;
        row.pts += got;
        row.races++;
        row.sum += h.p;
        row.res[x.race.id] = h.p;
        row.uma[x.race.id] = h.n || "";
        // carta (versão da Uma), quando o replay foi importado com os detalhes
        row.card[x.race.id] = (h.d && h.d.c) || 0;
      }
    const groups = new Map();
    for (const row of rows.values()) {
      const g = find(row.who);
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(row);
    }
    // WO: quem é do grupo e não correu uma corrida que o grupo já correu fica em último da
    // sala (com os pontos do último lugar)
    for (const g of groups.values())
      for (const r of races) {
        const mine = rooms.filter(
          (x) => x.race === r && g.some((row) => x.best.has(row.who)),
        );
        if (!mine.length) continue;
        const size = Math.max(...mine.map((x) => x.size));
        // mais de um WO na sala: ocupam os últimos lugares, na ordem em que chegaram os NPCs
        // ligados a cada um (apelido "corrida:NPC …"); sem NPC ligado, por último
        const npcAt = new Map();
        for (const room of t.results[r.id] || [])
          for (const x of room.h)
            if (x.npc) {
              const who = tourneyNick(t, r.id, x);
              if (who && !npcAt.has(who)) npcAt.set(who, x.p);
            }
        const absent = g
          .filter((row) => !row.res[r.id])
          .sort(
            (a, b) =>
              (npcAt.get(a.who) || 99) - (npcAt.get(b.who) || 99) ||
              a.who.localeCompare(b.who),
          );
        absent.forEach((row, i) => {
          const place = size - absent.length + 1 + i;
          const got = ph.points[place - 1] || 0;
          row.res[r.id] = place;
          row.got[r.id] = got;
          row.wo[r.id] = true;
          row.pts += got;
          row.races++;
          row.sum += place;
        });
      }
    // desempate pela roleta: posição de cada um na lista do empate decidido
    const manual = (a, b) => {
      if (ph.tb !== "manual") return 0;
      for (const o of t.order[ph.id] || []) {
        const i = o.indexOf(a.who),
          j = o.indexOf(b.who);
        if (i >= 0 && j >= 0) return i - j;
      }
      return 0;
    };
    const decided = (a, b) =>
      (t.order[ph.id] || []).some(
        (o) => o.includes(a.who) && o.includes(b.who),
      );
    const list = [...groups.values()].map((g) => {
      g.sort(
        (a, b) =>
          b.pts - a.pts ||
          manual(a, b) ||
          a.sum / a.races - b.sum / b.races ||
          a.who.localeCompare(b.who),
      );
      g.forEach((row, i) => (row.adv = !!ph.adv && i < ph.adv));
      g.forEach((row, i) => {
        const near = [g[i - 1], g[i + 1]].filter((x) => x && x.pts === row.pts);
        // empate que decide vaga: decidido na roleta ou ainda em aberto (só com roleta)
        if (ph.tb === "manual" && ph.adv && near.some((x) => x.adv !== row.adv))
          row.tie = near.some((x) => x.adv !== row.adv && decided(row, x))
            ? "roulette"
            : "open";
      });
      return g;
    });
    // nome de cada grupo: o da lista de grupos do campeonato (A, B…) ou pela ordem
    const named = list.map((g) => {
      const hit = Object.entries(t.groups).find(([, ns]) =>
        g.some((row) => ns.includes(row.who)),
      );
      return { name: hit ? hit[0] : "", rows: g };
    });
    named.sort(
      (a, b) =>
        (a.name || "~").localeCompare(b.name || "~") ||
        b.rows.length - a.rows.length ||
        a.rows[0].who.localeCompare(b.rows[0].who),
    );
    let k = 0;
    for (const g of named)
      if (!g.name) {
        while (t.groups[String.fromCharCode(65 + k)]) k++;
        g.name = String.fromCharCode(65 + k++);
      }
    return {
      kind: "points",
      races,
      groups: named.map((g) => Object.assign(g.rows, { name: g.name })),
    };
  }

  /**
   * Uma que venceu a final: só em CM (não LoH), com 1st marcado e se ela ainda
   * está no time.
   * Devolve a Uma do time (objeto) ou null.
   */
  function finalWinner(d, id) {
    if (!d || d.pl !== "1st" || !d.fw) return null;
    if (id && id.startsWith("LOH")) return null; // só CM tem final com vencedora
    return (d.team || []).find((t) => t.n === d.fw) || null;
  }

  /** Corridas de uma Uma: as que foram anotadas nela ou, sem isso, as do PvP inteiro. */
  function umaRaces(t, rat) {
    return (t && t.r) || winsTotal(rat);
  }

  /** Índices das 3 Umas do time da final (escolhido em ft) ou, sem escolha, as 3 principais. */
  function finalTeam(d) {
    const ft = (Array.isArray(d && d.ft) ? d.ft : []).filter(
      (i, j, a) =>
        Number.isInteger(i) && d.team[i] && d.team[i].n && a.indexOf(i) === j,
    );
    return ft.length === TEAM_SIZE ? ft : [0, 1, 2];
  }
  /** As outras Umas do PvP (fora do time da final), na ordem em que foram registradas. */
  function otherUmas(d) {
    const f = finalTeam(d);
    return d.team.map((t, i) => i).filter((i) => !f.includes(i));
  }
  /** Tira a Uma k do PvP e acerta o time da final. */
  function removeUma(d, k) {
    d.team.splice(k, 1);
    if (Array.isArray(d.ft))
      d.ft = d.ft.includes(k) ? null : d.ft.map((i) => (i > k ? i - 1 : i));
  }

  /**
   * Comparações do histórico (Summary), pelo time em destaque de cada PvP:
   * com e sem debuffer e a combinação de estilos das Aces.
   * Cada grupo: { k, n (PvPs), wr (média), won (finais vencidas / finais, só CM), ls (média, só LoH) }.
   */
  function insights(cms, data, isCounted = () => true) {
    const rows = [];
    for (const c of cms) {
      const d = data[c.id];
      if (!d || !isCounted(c.id)) continue;
      const loh = isLohId(c.id);
      const tot = roundTotals(d.rat);
      const wr = loh
        ? d.rc
          ? lohWr(d)
          : null
        : tot.races
          ? tot.wins / tot.races
          : null;
      if (wr == null) continue;
      const team = finalTeam(d)
        .map((k) => d.team[k])
        .filter((t) => t && t.n);
      const styles = team
        .filter((t) => t.ro !== "Debuffer" && t.st)
        .map((t) => t.st);
      rows.push({
        wr,
        won: !loh && d.pl ? d.pl === "1st" : null,
        ls: loh ? d.ls : null,
        deb: team.some((t) => t.ro === "Debuffer"),
        mix: styles.length ? styleMix(styles) : null,
      });
    }
    const avg = (xs) =>
      xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    const group = (key, order) => {
      const m = new Map();
      for (const r of rows) {
        const k = key(r);
        if (k == null) continue;
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(r);
      }
      const out = [...m].map(([k, rs]) => {
        const fin = rs.filter((r) => r.won != null);
        const ls = rs.map((r) => r.ls).filter((x) => x != null);
        return {
          k,
          n: rs.length,
          wr: avg(rs.map((r) => r.wr)),
          won: fin.length ? fin.filter((r) => r.won).length / fin.length : null,
          ls: avg(ls),
        };
      });
      return order
        ? out.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k))
        : out.sort((a, b) => b.n - a.n);
    };
    return {
      n: rows.length,
      debuffer: group(
        (r) => (r.deb ? "With debuffer" : "Aces only"),
        ["Aces only", "With debuffer"],
      ),
      mix: group((r) => r.mix).slice(0, 5),
    };
  }
  /** "2 Pace · Late": a combinação de estilos das Aces, na ordem da corrida. */
  function styleMix(styles) {
    const order = [
      "Front Runner",
      "Pace Chaser",
      "Late Surger",
      "End Closer",
      "Runaway",
    ];
    const short = {
      "Front Runner": "Front",
      "Pace Chaser": "Pace",
      "Late Surger": "Late",
      "End Closer": "End",
      Runaway: "Runaway",
    };
    const cnt = {};
    for (const st of styles) cnt[st] = (cnt[st] || 0) + 1;
    return order
      .filter((st) => cnt[st])
      .map((st) => (cnt[st] > 1 ? `${cnt[st]} ${short[st]}` : short[st]))
      .join(" · ");
  }

  /** A Uma entra nos rankings? As 3 principais sempre; as extras com 20+ corridas. */
  function countsInStats(t, i) {
    return i < TEAM_SIZE || (t.r || 0) >= EXTRA_MIN_RACES;
  }

  /** O que vai para o navegador: só os PvPs com algo preenchido, com o número do formato. */
  function serialize(data) {
    const out = {};
    for (const [id, r] of Object.entries(data)) {
      if (!isEmptyRecord(r)) out[id] = r;
    }
    return { v: SCHEMA, data: out };
  }

  /* ---------- Build planejada e custo de skills ---------- */
  const HINT_DISCOUNT = [0, 0.1, 0.2, 0.3, 0.35, 0.4]; // nível de dica 0–5
  const FAST_LEARNER = 0.1; // condição "Fast Learner" (切れ者): mais 10%, somado
  /** Custo de uma skill: base × (1 − desconto da dica − Fast Learner), arredondado para baixo. */
  function skillCost(base, hint = 0, fast = false) {
    const d = (HINT_DISCOUNT[hint] || 0) + (fast ? FAST_LEARNER : 0);
    return Math.floor(Math.round(base * Math.max(0, 1 - d) * 1000) / 1000); // sem erro de ponto flutuante
  }
  /**
   * Skill que precisa ser comprada antes (a branca de uma dourada, o ○ de um ◎):
   * a de id seguinte no mesmo grupo, se for branca e não for a versão negativa (×).
   * skills: id → [nome, raridade, ícone, custo, grupo].
   */
  function skillPrereq(id, skills) {
    const a = skills[id],
      b = skills[id + 1];
    if (!a) return null;
    if (b && a[4] === b[4] && b[1] === 1 && !/×$/.test(b[0])) return id + 1;
    // dourada que veio depois de um par ○/◎ (ex.: Crescent Gale 201253, com
    // Front Runner Corners ◎ 201251 e ○ 201252): a base é a ○ do mesmo grupo
    if (a[1] !== 2) return null;
    for (let k = 1; k <= 3; k++) {
      const w = skills[id - k];
      if (w && w[4] === a[4] && w[1] === 1 && /○$/.test(w[0])) return id - k;
    }
    return null;
  }
  /**
   * Skill da lista que impede comprar esta: a dourada (ou ◎) feita sobre ela, ou,
   * para uma ◎, a dourada feita sobre a mesma ○ (comprada a dourada, a ◎ some, como no jogo).
   */
  function skillBlocker(id, list, skills) {
    const pre = skillPrereq(id, skills);
    const s = skills[id];
    return list.find(([g]) => {
      const gp = skillPrereq(g, skills);
      if (gp === id) return true;
      return (
        !!s &&
        s[1] === 1 &&
        /◎$/.test(s[0]) &&
        pre != null &&
        gp === pre &&
        skills[g] &&
        skills[g][1] === 2
      );
    });
  }
  /**
   * Custo de uma skill da build. Como no jogo, uma dourada (ou ◎) comprada sem a
   * branca antes já inclui o custo da branca (com a dica da branca: whiteHint).
   */
  function planSkillCost(plan, skills, [id, hint, whiteHint]) {
    const s = skills[id];
    if (!s || (s[1] >= 3 && s[1] <= 5)) return 0;
    let cost = skillCost(s[3], hint, plan.fast);
    const pre = skillPrereq(id, skills);
    if (pre && !plan.sk.some(([x]) => x === pre))
      cost += skillCost(skills[pre][3], whiteHint || 0, plan.fast);
    return cost;
  }
  /** Total de SP de uma build planejada (únicas da própria Uma não custam). */
  function planSp(plan, skills) {
    if (!plan) return 0;
    return plan.sk.reduce((sum, x) => sum + planSkillCost(plan, skills, x), 0);
  }
  /**
   * SP efetivo, como no Hakuraku (hakuraku.moe): preço cheio de cada skill (sem dicas nem
   * Fast Learner) mais o das skills de baixo: dourada …1 → a branca seguinte; dourada …3 →
   * a ○ e a ◎ de antes; branca …1 (◎) → a ○ seguinte. Única da própria Uma não conta;
   * evoluída vale o mesmo que a skill de origem. Conferido com 3 veteranas do Hakuraku.
   */
  function effectiveSp(plan, skills) {
    if (!plan) return 0;
    const cost = (id) => (skills[id] ? skills[id][3] || 0 : 0);
    return plan.sk.reduce((sum, [id]) => {
      const s = skills[id];
      if (!s || (s[1] >= 3 && s[1] <= 5)) return sum;
      let up = 0;
      if (s[1] === 2 && id % 10 === 1) up = cost(id + 1);
      else if (s[1] === 2) {
        // dourada feita sobre um par ○/◎ (id …3: ○ em −1, ◎ em −2): conta as duas
        up = cost(id - 1);
        const w = skills[id - 2];
        if (w && w[1] === 1 && w[4] === s[4] && !/×$/.test(w[0]))
          up += cost(id - 2);
      } else if (
        s[1] === 1 &&
        id % 10 === 1 &&
        skills[id + 1] &&
        skills[id + 1][1] === 1
      )
        up = cost(id + 1);
      return sum + cost(id) + up;
    }, 0);
  }
  /* ---------- Rating (評価点) ---------- */
  // Conferido com o rank_score do jogo em 246 veteranas (243 iguais; as 3 diferentes são
  // antigas, de antes de uma skill mudar de dados). Valores de status batem com as tabelas do
  // GameWith e do BWIKI ponto a ponto.
  // Status: cada ponto vale uma taxa (em décimos) que sobe por faixas; a nota é a soma
  // arredondada (meio para cima). Até 1199 faixas de 50, de 1201 a 1999 de 10, depois de 25.
  const RATE_LOW = [
    5, 8, 10, 13, 16, 18, 21, 24, 26, 28, 29, 30, 31, 33, 34, 35, 39, 41, 42,
    43, 52, 55, 66, 68,
  ];
  const RATE_HIGH = [
    79, 80, 81, 83, 84, 85, 86, 88, 89, 90, 92, 93, 94, 96, 97, 98, 100, 101,
    102, 103, 105, 106, 107, 109, 110, 111, 113, 114, 115, 117, 118, 119, 121,
    122, 123, 124, 126, 127, 128, 130, 131, 132, 134, 135, 136, 138, 139, 140,
    141, 143, 144, 145, 147, 148, 149, 151, 152, 153, 155, 156, 157, 159, 160,
    161, 162, 164, 165, 166, 168, 169, 170, 172, 173, 174, 176, 177, 178, 179,
    181, 182,
  ];
  const pointRate = (j) =>
    j < 1200
      ? RATE_LOW[Math.floor(j / 50)]
      : j === 1200
        ? 68
        : j < 2000
          ? RATE_HIGH[Math.floor(j / 10) - 120]
          : j === 2000
            ? 182
            : 183 + Math.floor((j - 2001) / 25);
  const STAT_RATING = (() => {
    const out = [0];
    let raw = 0;
    for (let j = 1; j <= 2500; j++) {
      raw += pointRate(j);
      out.push(Math.floor((raw + 5) / 10));
    }
    return out;
  })();
  const statRating = (v) =>
    STAT_RATING[Math.max(0, Math.min(2500, Math.floor(+v || 0)))];
  // Skills: o valor da skill × aptidão do estilo e/ou da distância a que ela é ligada
  // (S/A ×1,1 · B/C ×0,9 · D–F ×0,8 · G ×0,7; com duas opções do mesmo tipo vale a melhor).
  // Terreno não conta. Única: metade do valor × nível.
  const APT_RATE = [1, 0.7, 0.8, 0.8, 0.8, 0.9, 0.9, 1.1, 1.1];
  /**
   * Rating de uma Uma.
   * b: { st: [5 status], apt: [10 aptidões 1..8, ordem de APT_KEYS] }
   * skills: ids das skills (já com a evolução no lugar da base); unique: [id, nível]
   * grades: id → valor ou [valor, ...tags 101–104 (estilo) / 201–204 (distância)]
   */
  function rating(b, skills, unique, grades) {
    const st = b.st.reduce((a, v) => a + statRating(v), 0);
    let sk = 0;
    for (const id of skills) {
      const g = grades[id];
      if (g == null) continue;
      const [val, ...tags] = Array.isArray(g) ? g : [g];
      let m = 1;
      for (const [base, off] of [
        [100, 6],
        [200, 2],
      ]) {
        const ms = tags
          .filter((x) => x > base && x <= base + 4)
          .map((x) => APT_RATE[b.apt[off + x - base - 1] || 7]);
        if (ms.length) m *= Math.max(...ms);
      }
      sk += Math.round(+(val * m).toFixed(6));
    }
    const ug = unique && grades[unique[0]];
    const un = ug ? ((Array.isArray(ug) ? ug[0] : ug) / 2) * unique[1] : 0;
    return { total: st + sk + un, stats: st, skills: sk, unique: un };
  }
  // Ranks do jogo (mínimo de cada um). Acima de UE os degraus não estão confirmados.
  const RANKS = [
    [0, "G"],
    [300, "G+"],
    [600, "F"],
    [900, "F+"],
    [1300, "E"],
    [1800, "E+"],
    [2300, "D"],
    [2900, "D+"],
    [3500, "C"],
    [4900, "C+"],
    [6500, "B"],
    [8200, "B+"],
    [10000, "A"],
    [12100, "A+"],
    [14500, "S"],
    [15900, "S+"],
    [17500, "SS"],
    [19200, "SS+"],
    [19600, "UG"],
    [20000, "UG1"],
    [20400, "UG2"],
    [20800, "UG3"],
    [21200, "UG4"],
    [21600, "UG5"],
    [22100, "UG6"],
    [22500, "UG7"],
    [23000, "UG8"],
    [23400, "UG9"],
    [23900, "UF"],
    [24300, "UF1"],
    [24800, "UF2"],
    [25300, "UF3"],
    [25800, "UF4"],
    [26300, "UF5"],
    [26800, "UF6"],
    [27300, "UF7"],
    [27800, "UF8"],
    [28300, "UF9"],
    [28800, "UE"],
  ];
  /** Rank do total, e quanto falta para o próximo (null depois de UE). */
  function rankOf(total) {
    let i = 0;
    while (i + 1 < RANKS.length && total >= RANKS[i + 1][0]) i++;
    const next = RANKS[i + 1];
    return {
      rank: RANKS[i][1],
      next: next ? next[1] : null,
      toNext: next ? next[0] - total : null,
    };
  }

  /* ---------- Simulação simplificada da corrida (HP, velocidade, aceleração) ---------- */
  // Constantes e fórmulas conferidas com o simulador do Umalator (uma-skill-tools,
  // RaceSolver.ts, HpPolicy.ts e RaceSolverBuilder.ts).
  const STYLE_IDX = {
    "Front Runner": 1,
    "Pace Chaser": 2,
    "Late Surger": 3,
    "End Closer": 4,
    Runaway: 5,
  };
  const HP_COEF = [0, 0.95, 0.89, 1.0, 0.995, 0.86];
  const SPEED_PHASE = [
    [],
    [1.0, 0.98, 0.962],
    [0.978, 0.991, 0.975],
    [0.938, 0.998, 0.994],
    [0.931, 1.0, 1.0],
    [1.063, 0.962, 0.95],
  ];
  const ACCEL_PHASE = [
    [],
    [1.0, 1.0, 0.996],
    [0.985, 1.0, 0.996],
    [0.975, 1.0, 1.0],
    [0.945, 1.0, 0.997],
    [1.17, 0.94, 0.956],
  ];
  // aptidões S, A, B, C, D, E, F, G (índice = 8 − letra do site, onde 8 = S)
  const DIST_SPEED = [1.05, 1.0, 0.9, 0.8, 0.6, 0.4, 0.2, 0.1];
  const SURF_ACCEL = [1.05, 1.0, 0.9, 0.8, 0.7, 0.5, 0.3, 0.1];
  const DIST_ACCEL = [1.0, 1.0, 1.0, 1.0, 1.0, 0.6, 0.5, 0.4];
  const STYLE_WIT = [1.1, 1.0, 0.85, 0.75, 0.6, 0.4, 0.2, 0.1];
  const aptI = (a) => 8 - Math.min(8, Math.max(1, a || 7)); // 8 (S) → 0 … 1 (G) → 7
  const GROUNDS = ["Firm", "Good", "Soft", "Heavy"];
  // [terreno 1=Turf 2=Dirt][condição]
  const GROUND_SPEED = [null, [0, 0, 0, -50], [0, 0, 0, -50]];
  const GROUND_POWER = [null, [0, -50, -50, -50], [-100, -50, -100, -100]];
  const GROUND_HP = [null, [1.0, 1.0, 1.02, 1.02], [1.0, 1.0, 1.01, 1.02]];
  const MOODS = [
    ["Great", 1.04],
    ["Good", 1.02],
    ["Normal", 1.0],
    ["Bad", 0.98],
    ["Awful", 0.96],
  ];
  /** Status acima de 1200 valem metade; depois o humor multiplica. */
  const baseStat = (x, mood) => (x > 1200 ? 1200 + (x - 1200) / 2 : x) * mood;

  /**
   * Corre a prova em passos de 1/15 s, sempre tentando o last spurt inteiro desde o início
   * da fase final, e mede o HP. o: { dist, surface ("Turf"/"Dirt"), ground, style,
   * st: [spd, sta, pow, gut, wit], distApt, surfApt, styleApt (1–8), mood, slopes:
   * [[início, comprimento, inclinação×10000]], speedBonusStats: [1–5] }.
   * recovs: [[metro, fração do HP máximo]].
   * Fica de fora: position keep, variação aleatória, modo descida, kakari e skills
   * que não sejam de recuperação.
   */
  function simCore(o, recovs = []) {
    const si = STYLE_IDX[o.style] || 2;
    const mood = o.mood ?? 1.04;
    const surf = o.surface === "Dirt" ? 2 : 1;
    const gi = Math.max(0, GROUNDS.indexOf(o.ground));
    const d = o.dist;
    const v0 = 20 - (d - 2000) / 1000;
    const base = o.st.map((x) => baseStat(x || 1, mood));
    // bônus de velocidade da pista (status acima de 300/600/900)
    const bs = o.speedBonusStats || [];
    const courseMod =
      1 +
      bs
        .map(
          (k) => (1 + Math.floor(Math.min(base[k - 1], 901) / 300.01)) * 0.05,
        )
        .reduce((a, b) => a + b, 0) /
        Math.max(bs.length, 1);
    const spd = Math.max(base[0] * courseMod + GROUND_SPEED[surf][gi], 1);
    const sta = base[1];
    const pow = Math.max(base[2] + GROUND_POWER[surf][gi], 1);
    const gut = base[3];
    const witBase = base[4];
    const wit = witBase * STYLE_WIT[aptI(o.styleApt)];
    const dI = aptI(o.distApt),
      sI = aptI(o.surfApt);
    const sp = Math.sqrt(500 * spd) * DIST_SPEED[dI] * 0.002;
    const target2 = v0 * SPEED_PHASE[si][2] + sp;
    const vSpurt =
      (target2 + 0.01 * v0) * 1.05 + sp + (450 * gut) ** 0.597 * 0.0001;
    const minSpeed = 0.85 * v0 + Math.sqrt(200 * gut) * 0.001;
    const maxHp = 0.8 * HP_COEF[si] * sta + d;
    const gutsMod = 1 + 200 / Math.sqrt(600 * gut);
    const groundMod = GROUND_HP[surf][gi];
    const hpPerSec = (v, phase) =>
      ((20 * (v - v0 + 12) ** 2) / 144) *
      groundMod *
      (phase >= 2 ? gutsMod : 1);
    const accelOf = (phase, uphill) =>
      (uphill ? 0.0004 : 0.0006) *
      Math.sqrt(500 * pow) *
      ACCEL_PHASE[si][phase] *
      SURF_ACCEL[sI] *
      DIST_ACCEL[dI];
    const slopes = (o.slopes || []).slice().sort((a, b) => a[0] - b[0]);
    const slopeAt = (x) => {
      const s = slopes.find(([s0, len]) => x >= s0 && x < s0 + len);
      return s ? s[2] : 0;
    };
    const recs = recovs.slice().sort((a, b) => a[0] - b[0]);
    const dt = 1 / 15;
    let x = 0,
      v = 3,
      t = 0,
      hp = maxHp,
      startDash = true,
      ri = 0,
      t2 = null,
      tTop = null,
      hpAtFinal = null,
      hpAt60 = null;
    const curve = [[0, maxHp, 3]];
    let nextSample = d / 120;
    while (x < d && t < 600) {
      const phase = x < d / 6 ? 0 : x < (2 * d) / 3 ? 1 : 2;
      const slope = slopeAt(x);
      let target = phase === 2 ? vSpurt : v0 * SPEED_PHASE[si][phase];
      if (slope > 0) target -= ((slope / 10000) * 200) / pow;
      if (hp <= 0) target = minSpeed;
      if (startDash) target = Math.min(target, 0.85 * v0);
      if (phase === 2 && t2 == null) {
        t2 = t;
        hpAtFinal = hp;
      }
      let a = 0;
      if (v < target) a = accelOf(phase, slope > 0) + (startDash ? 24 : 0);
      else if (v > target) a = [-1.2, -0.8, -1.0][phase];
      let nv = v + a * dt;
      if ((a > 0 && nv > target) || (a < 0 && nv < target)) nv = target;
      if (startDash && nv >= 0.85 * v0) startDash = false;
      if (phase === 2 && tTop == null && nv >= vSpurt - 1e-6)
        tTop = t + dt - t2;
      x += ((v + nv) / 2) * dt;
      hp -= hpPerSec(nv, phase) * dt;
      v = nv;
      t += dt;
      while (ri < recs.length && recs[ri][0] <= x) {
        hp = Math.min(maxHp, hp + maxHp * recs[ri][1]);
        ri++;
      }
      if (hpAt60 == null && x >= d - 60) hpAt60 = hp;
      if (x >= nextSample || x >= d) {
        curve.push([Math.min(d, Math.round(x)), Math.max(0, hp), v]);
        nextSample += d / 120;
      }
    }
    if (hpAt60 == null) hpAt60 = hp;
    return {
      maxHp: Math.round(maxHp),
      hpAtFinal: Math.round(hpAtFinal ?? hp),
      hpAt60,
      diff: Math.round(hpAt60),
      ok: hpAt60 >= 0,
      spurt: Math.round(vSpurt * 100) / 100,
      vOpen: Math.round(v0 * SPEED_PHASE[si][0] * 100) / 100,
      vMid: Math.round(v0 * SPEED_PHASE[si][1] * 100) / 100,
      accel: Math.round(accelOf(2, false) * 1000) / 1000,
      toTop: Math.round((tTop ?? 0) * 10) / 10,
      gutsCoef: Math.round(gutsMod * 1000) / 1000,
      skillChance: Math.round(Math.max(20, 100 - 9000 / witBase)),
      kakari:
        Math.round(Math.min(100, (6.5 / Math.log10(0.1 * wit + 1)) ** 2) * 10) /
        10,
      time: Math.round(t * 100) / 100,
      curve: curve.map(([m, h, vv]) => [
        m,
        Math.round(h),
        Math.round(vv * 100) / 100,
      ]),
    };
  }
  /**
   * Simula e acha a stamina mínima (número da tela) para o spurt inteiro,
   * com as mesmas recuperações. A conta do jogo pede HP até 60 m antes da chegada.
   */
  function raceSim(o, recovs = []) {
    const r = simCore(o, recovs);
    let lo = 1,
      hi = Math.max(o.st[1] || 1, 400);
    while (
      simCore({ ...o, st: o.st.map((x, i) => (i === 1 ? hi : x)) }, recovs)
        .hpAt60 < 0 &&
      hi < 4000
    )
      hi *= 1.5;
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      const h = simCore(
        { ...o, st: o.st.map((x, i) => (i === 1 ? mid : x)) },
        recovs,
      ).hpAt60;
      if (h >= 0) hi = mid;
      else lo = mid;
    }
    return { ...r, staNeeded: Math.ceil(hi) };
  }

  /** Rank de um status (G … SS+), como na tela do jogo. */
  // faixas da tela de status: de 50 em 50 até D+, de 100 em 100 até A+, e de 50 em 50 no S
  const STAT_RANKS = [
    [1150, "SS+"],
    [1100, "SS"],
    [1050, "S+"],
    [1000, "S"],
    [900, "A+"],
    [800, "A"],
    [700, "B+"],
    [600, "B"],
    [500, "C+"],
    [400, "C"],
    [350, "D+"],
    [300, "D"],
    [250, "E+"],
    [200, "E"],
    [150, "F+"],
    [100, "F"],
    [50, "G+"],
    [0, "G"],
  ];
  function statRank(n) {
    if (!(n > 0) || n > 2000) return ""; // acima de 2000 (L…): faixas não confirmadas
    // acima de 1200: UG (1201–1210), UG1 (1211–1220) … UG9, UF … até US9 (2000)
    if (n > 1200) {
      const k = n - 1201;
      const d = Math.floor((k % 100) / 10);
      return "U" + "GFEDCBAS"[Math.floor(k / 100)] + (d || "");
    }
    return STAT_RANKS.find(([min]) => n >= min)[1];
  }
  function normalizePlan(p) {
    if (!p || typeof p !== "object") return null;
    const int = (x, lo, hi) => {
      const n = Math.round(Number(x));
      return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
    };
    return {
      st: fit(p.st, 5, 0, (x) => int(x, 0, 2000)),
      apt: fit(p.apt, 10, 0, (x) => int(x, 0, 8)),
      sk: (Array.isArray(p.sk) ? p.sk : [])
        .filter((x) => Array.isArray(x) && +x[0] > 0)
        .map((x) => [
          Math.round(+x[0]),
          int(x[1], 0, 5),
          int(x[2], 0, 5),
          x[3] ? 1 : 0,
        ])
        .slice(0, 80),
      fast: !!p.fast,
    };
  }

  /* ---------- Veterans (Umas treinadas) ---------- */
  // Aptidões: G..S guardadas como 1..8 (igual ao jogo). Ordem fixa das 10 aptidões.
  const APT_KEYS = [
    "turf",
    "dirt",
    "sprint",
    "mile",
    "medium",
    "long",
    "front",
    "pace",
    "late",
    "end",
  ];
  const APT_LETTERS = ["", "G", "F", "E", "D", "C", "B", "A", "S"];
  const VET_STYLES = [
    "",
    "Front Runner",
    "Pace Chaser",
    "Late Surger",
    "End Closer",
  ];
  const VET_SOURCES = ["json", "manual", "rebuilt", "replay"];
  const STAT_MAX = 2000;
  const clampInt = (v, lo, hi, dflt) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
  };
  const intList = (a, max = 200) =>
    (Array.isArray(a) ? a : [])
      .map((x) => Math.round(Number(x)))
      .filter((x) => Number.isFinite(x) && x > 0)
      .slice(0, max);

  function blankVet() {
    return {
      id: "",
      src: "manual",
      ext: null, // id da veteran no jogo (para não duplicar ao importar de novo)
      n: null, // nome da Uma no catálogo
      card: null, // id da carta da Uma no jogo
      nick: "",
      st: [0, 0, 0, 0, 0], // speed, stamina, power, guts, wit
      apt: Array(10).fill(0),
      style: 0, // 1 front … 4 end
      sk: [], // [[id da skill, nível]]
      fac: [], // ids dos fatores (chave × 100 + estrelas)
      win: null, // selas de vitória (ids); null = desconhecido
      par: [], // pais e avós: [{ pos, card, n, fac, win }]
      deck: [], // [[id da carta, LB]]
      score: 0,
      scen: 0,
      date: "",
      note: "",
    };
  }

  function normalizeVet(v) {
    const b = blankVet();
    if (!v || typeof v !== "object") return b;
    const str = (x, max = 80) => (typeof x === "string" ? x.slice(0, max) : "");
    b.id = str(v.id, 40);
    b.src = VET_SOURCES.includes(v.src) ? v.src : "manual";
    b.ext = typeof v.ext === "string" ? v.ext.slice(0, 60) : null;
    b.n = typeof v.n === "string" && v.n ? v.n.slice(0, 80) : null;
    b.card = Number.isFinite(+v.card) && +v.card > 0 ? +v.card : null;
    b.nick = str(v.nick, 40);
    b.st = fit(v.st, 5, 0, (x) => clampInt(x, 0, STAT_MAX, 0));
    b.apt = fit(v.apt, 10, 0, (x) => clampInt(x, 0, 8, 0));
    b.style = clampInt(v.style, 0, 4, 0);
    b.sk = (Array.isArray(v.sk) ? v.sk : [])
      .filter((x) => Array.isArray(x) && +x[0] > 0)
      .map((x) => [Math.round(+x[0]), clampInt(x[1], 1, 6, 1)])
      .slice(0, 80);
    b.fac = intList(v.fac, 60);
    b.win = Array.isArray(v.win) ? intList(v.win, 300) : null;
    b.par = (Array.isArray(v.par) ? v.par : [])
      .filter((p) => p && typeof p === "object")
      .map((p) => ({
        pos: clampInt(p.pos, 0, 99, 0),
        card: Number.isFinite(+p.card) && +p.card > 0 ? +p.card : null,
        n: typeof p.n === "string" && p.n ? p.n.slice(0, 80) : null,
        fac: intList(p.fac, 60),
        win: Array.isArray(p.win) ? intList(p.win, 300) : null,
      }))
      .slice(0, 6);
    b.deck = (Array.isArray(v.deck) ? v.deck : [])
      .filter((x) => Array.isArray(x) && +x[0] > 0)
      .map((x) => [Math.round(+x[0]), clampInt(x[1], 0, 4, 0)])
      .slice(0, 6);
    b.score = clampInt(v.score, 0, 1e6, 0);
    b.scen = clampInt(v.scen, 0, 999, 0);
    b.date = /^\d{4}-\d{2}-\d{2}/.test(v.date || "")
      ? String(v.date).slice(0, 19)
      : "";
    b.note = str(v.note, 500);
    // Uma de outro treinador salva de um replay: o nome do treinador
    if (typeof v.by === "string" && v.by) b.by = v.by.slice(0, 24);
    // apagada da lista, mas guardada porque alguma Uma de PvP ainda usa a build dela
    if (v.gone) b.gone = true;
    return b;
  }

  /** Fator do jogo → { key, stars }. */
  const splitFactor = (id) => ({ key: Math.floor(id / 100), stars: id % 100 });
  /** Tipo do fator pela chave: blue, pink, green (única), race, skill, scenario. */
  function factorKind(key) {
    if (key >= 100000) return "green";
    if (key >= 30000) return "scenario";
    if (key >= 20000) return "skill";
    if (key >= 10000) return "race";
    if (key >= 11) return "pink";
    return "blue";
  }

  /**
   * Converte uma veteran do JSON do HorseACT (lista de trained_chara) para o formato do site.
   * nameOf(card_id) → nome da Uma no catálogo (ou null).
   */
  function vetFromGame(x, nameOf = () => null) {
    const aptKeys = [
      "proper_ground_turf",
      "proper_ground_dirt",
      "proper_distance_short",
      "proper_distance_mile",
      "proper_distance_middle",
      "proper_distance_long",
      "proper_running_style_nige",
      "proper_running_style_senko",
      "proper_running_style_sashi",
      "proper_running_style_oikomi",
    ];
    const facs = (a) =>
      Array.isArray(a) ? a.map((f) => f && f.factor_id) : [];
    return normalizeVet({
      src: "json",
      ext: vetExt(x),
      card: x.card_id,
      n: nameOf(x.card_id),
      st: [x.speed, x.stamina, x.power, x.guts, x.wiz],
      apt: aptKeys.map((k) => x[k]),
      style: x.running_style,
      sk: (x.skill_array || []).map((s) => [s.skill_id, s.level]),
      fac: facs(x.factor_info_array),
      win: x.win_saddle_id_array || [],
      par: (x.succession_chara_array || []).map((p) => ({
        pos: p.position_id,
        card: p.card_id,
        n: nameOf(p.card_id),
        fac: facs(p.factor_info_array),
        win: p.win_saddle_id_array || [],
      })),
      deck: (x.support_card_list || [])
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((c) => [c.support_card_id, c.limit_break_count]),
      score: x.rank_score,
      scen: x.scenario_id,
      date: (x.create_time || "").replace(" ", "T"),
    });
  }

  /**
   * Umas de um replay do HorseACT (trainedCharaData de cada Uma) no formato das veteranas.
   * As suas ficam com o mesmo ext do JSON de veteranas (a mesma Uma não se repete);
   * as dos rivais levam o treinador em `by` e no ext. NPCs (sem ficha) ficam de fora.
   */
  function vetsFromReplay(j, nameOf = () => null) {
    const own = new Set(
      (j.playerTeamMemberArray || []).map((m) => m.horseIndex),
    );
    const facs = (a) =>
      (Array.isArray(a) ? a : []).map((f) => ({ factor_id: f && f.factorId }));
    return (j.raceHorse || [])
      .filter((rh) => rh && rh.trainedCharaData && rh.trainedCharaData.id)
      .map((rh) => {
        const c = rh.trainedCharaData;
        const v = vetFromGame(
          {
            trained_chara_id: c.id,
            create_time: c.createTime,
            card_id: c.cardId,
            speed: c.speed,
            stamina: c.stamina,
            power: c.power,
            guts: c.guts,
            wiz: c.wiz,
            proper_ground_turf: c.properGroundTurf,
            proper_ground_dirt: c.properGroundDirt,
            proper_distance_short: c.properDistanceShort,
            proper_distance_mile: c.properDistanceMile,
            proper_distance_middle: c.properDistanceMiddle,
            proper_distance_long: c.properDistanceLong,
            proper_running_style_nige: c.properRunningStyleNige,
            proper_running_style_senko: c.properRunningStyleSenko,
            proper_running_style_sashi: c.properRunningStyleSashi,
            proper_running_style_oikomi: c.properRunningStyleOikomi,
            running_style: c.runningStyle,
            skill_array: (c.acquiredSkillArray || []).map((x) => ({
              skill_id: x.skillId,
              level: x.level,
            })),
            factor_info_array: facs(c.factorDataArray),
            win_saddle_id_array: c.winSaddleIdArray,
            succession_chara_array: (c.successionCharaList || []).map((p) => ({
              position_id: p.positionId,
              card_id: p.cardId,
              factor_info_array: facs(p.factorDataArray),
              win_saddle_id_array: p.winSaddleIdArray,
            })),
            support_card_list: (c.supportCardArray || []).map((x) => ({
              position: x.position,
              support_card_id: x.supportCardId,
              limit_break_count: x.limitBreakCount,
            })),
            rank_score: c.rankScore,
            scenario_id: c.scenarioId,
          },
          nameOf,
        );
        if (own.has(rh.horseIndex)) return v;
        const by = String(rh.trainerName || "").slice(0, 24) || "Rival";
        return normalizeVet({ ...v, src: "replay", by, ext: `${by}:${v.ext}` });
      });
  }

  /**
   * Junta veterans importadas às já salvas: a mesma veteran do jogo (ext) é atualizada,
   * mantendo apelido e nota; as novas entram. Devolve { vets, added, updated }.
   */
  /**
   * Só as veterans do próprio jogador: o JSON do jogo também traz a Uma emprestada de outro
   * jogador usada como pai num treino (use_type 1, com owner_trained_chara_id).
   */
  const isOwnVet = (x) => !x.use_type;
  const vetExt = (x) => `${x.trained_chara_id}@${x.create_time || ""}`;

  function mergeVets(saved, incoming, newId, drop = new Set()) {
    // as que não são do jogador (importadas antes desta correção) saem
    const out = saved.filter((v) => !drop.has(v.ext));
    const byExt = new Map(out.map((v, i) => [v.ext, i]).filter(([e]) => e));
    let added = 0,
      updated = 0;
    for (const v of incoming) {
      const i = v.ext ? byExt.get(v.ext) : undefined;
      if (i != null) {
        const old = out[i];
        out[i] = {
          ...v,
          id: old.id,
          nick: old.nick,
          note: old.note,
          ...(old.gone ? { gone: true } : {}),
        };
        updated++;
      } else {
        const nv = { ...v, id: newId() };
        out.push(nv);
        if (nv.ext) byExt.set(nv.ext, out.length - 1);
        added++;
      }
    }
    return { vets: out, added, updated };
  }

  /** Lista de veterans guardada (aceita só a lista ou { v, vets }). */
  function parseVets(raw) {
    const list = Array.isArray(raw)
      ? raw
      : raw && Array.isArray(raw.vets)
        ? raw.vets
        : [];
    return list.map(normalizeVet).filter((v) => v.id);
  }

  function makeBackup(
    data,
    now = new Date(),
    vets = [],
    umab = {},
    replays = {},
    tourneys = [],
  ) {
    return {
      app: "cmcomps",
      ...serialize(data),
      vets,
      umab,
      replays,
      tourneys,
      saved: now.toISOString(),
    };
  }
  /** Umas B (comparação do Simulator) de um arquivo de backup; null em backups antigos. */
  function backupUmab(text) {
    try {
      const u = JSON.parse(text).umab;
      return u && typeof u === "object" && !Array.isArray(u) ? u : null;
    } catch (_) {
      return null;
    }
  }

  /** Replays importados de um arquivo de backup; null em backups antigos. */
  function backupReplays(text) {
    try {
      const u = JSON.parse(text).replays;
      return u && typeof u === "object" && !Array.isArray(u) ? u : null;
    } catch (_) {
      return null;
    }
  }

  /** Campeonatos de um arquivo de backup; null em backups antigos. */
  function backupTourneys(text) {
    try {
      const u = JSON.parse(text).tourneys;
      return Array.isArray(u) ? u.map(normalizeTourney) : null;
    } catch (_) {
      return null;
    }
  }

  /** Lê o conteúdo de um arquivo de backup. Lança erro se não for um backup do CM Comps. */
  function parseBackup(text) {
    let j;
    try {
      j = JSON.parse(text);
    } catch (_) {
      throw new Error("This file is not a Comps backup.");
    }
    if (!j || j.app !== "cmcomps" || typeof j.data !== "object")
      throw new Error("This file is not a Comps backup.");
    return migrate(j);
  }
  /** Veterans de um arquivo de backup (lista vazia em backups antigos). */
  function backupVets(text) {
    try {
      return parseVets(JSON.parse(text).vets);
    } catch (_) {
      return [];
    }
  }

  /* ---------- Affinity (compatibilidade) ---------- */

  /** Id do personagem (igual para todas as versões dela) pelo nome do ícone: chr_icon_1006_... → "1006". */
  function charaId(icon) {
    const m = /chr_icon_(\d+)_/.exec(icon || "");
    return m ? m[1] : null;
  }

  /**
   * Segmentos da affinity base. Posições: -1 = a Uma; 0..5 = ordem de `p`
   * (P1, GP1.1, GP1.2, P2, GP2.1, GP2.2).
   */
  const AFF_SEGMENTS = [
    { label: "Uma · P1", ids: [-1, 0] },
    { label: "Uma · P2", ids: [-1, 3] },
    { label: "P1 · P2", ids: [0, 3] },
    { label: "Uma · P1 · GP1.1", ids: [-1, 0, 1] },
    { label: "Uma · P1 · GP1.2", ids: [-1, 0, 2] },
    { label: "Uma · P2 · GP2.1", ids: [-1, 3, 4] },
    { label: "Uma · P2 · GP2.2", ids: [-1, 3, 5] },
  ];

  const RACE_G1_BONUS = 3; // por G1 em comum (G2, G3 e títulos não contam)
  const RACE_PAIRS = [
    [0, 1, "G1s · P1 · GP1.1"],
    [0, 2, "G1s · P1 · GP1.2"],
    [3, 4, "G1s · P2 · GP2.1"],
    [3, 5, "G1s · P2 · GP2.2"],
    [0, 3, "G1s · P1 · P2"],
  ];

  /** △ abaixo de 51, ○ de 51 a 150, ◎ a partir de 151. */
  function affinityMark(total) {
    return total >= 151 ? "◎" : total >= 51 ? "○" : "△";
  }

  /**
   * Pontos de afinidade de um grupo de personagens: soma dos grupos que
   * todos têm em comum. Usa os dados do global quando todos já estão lá
   * (e fora de `jpOnly`); senão, os do japonês. Mesmo personagem repetido vale 0 (o jogo não deixa).
   */
  function affinityOf(chars, aff) {
    if (new Set(chars).size < chars.length) return 0;
    const jpOnly = aff.jpOnly || [];
    const db = chars.every((c) => aff.gl.g[c] && !jpOnly.includes(c))
      ? aff.gl
      : aff.jp;
    const sets = chars.map((c) => new Set(db.g[c] || []));
    let sum = 0;
    for (const t of sets[0])
      if (sets.every((s) => s.has(t))) sum += db.p[t] || 1;
    return sum;
  }

  /**
   * Affinity base (sem bônus de G1) da Uma com os parents.
   * `main` e `parents` são ids de personagem (ou null quando vazio).
   * Cada segmento vem com `value: null` se falta alguém nele.
   */
  function affinity(main, parents, aff, wins = null, g1 = null) {
    const who = (i) => (i < 0 ? main : parents[i]);
    const parts = AFF_SEGMENTS.map((s) => {
      const chars = s.ids.map(who);
      return {
        label: s.label,
        ids: s.ids,
        value: aff && chars.every(Boolean) ? affinityOf(chars, aff) : null,
      };
    });
    // bônus de corrida: cada G1 (por grupo de corrida) vencida pelos dois do par soma
    // RACE_G1_BONUS; g1 = Map(id da sela → grupo), só selas de G1
    if (wins && g1) {
      const groups = (w) =>
        new Set(w.filter((x) => g1.has(x)).map((x) => g1.get(x)));
      for (const [pa, gp, label] of RACE_PAIRS) {
        const a = wins[pa],
          b = wins[gp];
        if (!parents[pa] || !parents[gp] || !a || !b) continue;
        const gb = groups(b);
        const shared = [...groups(a)].filter((x) => gb.has(x));
        parts.push({
          label,
          ids: [pa, gp],
          race: true,
          shared: shared.length,
          value: shared.length * RACE_G1_BONUS,
        });
      }
    }
    const total = parts.reduce((a, p) => a + (p.value || 0), 0);
    return { total, mark: affinityMark(total), parts };
  }

  /**
   * A Uma/carta já tinha saído até a véspera da final deste PvP?
   * item: { rj, re } = lançamento no JP e no Global; pvp: { jp } = último dia no JP;
   * glEnd = último dia oficial no Global (se houver). A final é o último dia − 1,
   * então o limite é o último dia − 2. Com data Global dos dois lados compara no
   * Global; senão compara no JP; sem datas, mostra tudo.
   */
  function releasedBy(item, pvp, glEnd) {
    if (!item || !pvp) return true;
    if (glEnd && item.re) return item.re <= addDays(glEnd, -2);
    if (pvp.jp && item.rj) return item.rj <= addDays(pvp.jp, -2);
    return true;
  }

  /* ---------- replays das corridas (JSON exportado do jogo) ---------- */
  /**
   * Lê os dados binários da corrida (simDataBase64 já descomprimido): quadros (distância,
   * HP e rushed de cada Uma), resultado e eventos (tipo 3 = skill ativou: [Uma, skill]).
   */
  function readSimData(bytes) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let o = 0;
    const i32 = () => {
      const v = dv.getInt32(o, true);
      o += 4;
      return v;
    };
    // bloco com tamanho na frente, que não usamos
    const skip = () => {
      const n = i32();
      o += n;
    };
    const maxlen = dv.getInt32(0, true);
    o = 4 + maxlen;
    o += 4; // distância máxima
    const hn = i32();
    const hfs = i32();
    const hrs = i32();
    skip();
    const fc = i32();
    const fs = i32();
    const frames = [];
    for (let f = 0; f < fc; f++) {
      const t = dv.getFloat32(o, true);
      const hs = [];
      for (let h = 0; h < hn; h++) {
        const b = o + 4 + h * hfs;
        hs.push([
          dv.getFloat32(b, true),
          dv.getUint16(b + 8, true),
          dv.getInt8(b + 10),
        ]);
      }
      frames.push([t, hs]);
      o += fs;
    }
    skip();
    // resultado de cada Uma: colocação, tempo, diferença e o atraso na largada (segundos)
    const delay = [];
    for (let h = 0; h < hn; h++)
      delay.push(hrs >= 16 ? dv.getFloat32(o + h * hrs + 12, true) : 0);
    o += hn * hrs;
    skip();
    const ec = i32();
    const events = [];
    for (let e = 0; e < ec; e++) {
      const sz = dv.getInt16(o, true);
      o += 2;
      const typ = dv.getInt8(o + 4);
      const pc = dv.getInt8(o + 5);
      const ps = [];
      for (let k = 0; k < pc; k++) ps.push(dv.getInt32(o + 6 + 4 * k, true));
      events.push([typ, ps]);
      o += sz;
    }
    return { hn, frames, events, delay };
  }
  // 2: rivais com os debuffs que levavam e os que ativaram; 3: e a única herdada da Gold Ship (Summer)
  // 4: a ativação da única herdada também; 5: HP que sobrou nas Umas do jogador;
  // 6: nome do treinador de cada Uma
  const REPLAY_VERSION = 6;
  // única herdada da Gold Ship (Summer): com 3 debuffs ou mais, é debuffer
  const DEBUFFER_UNIQUE = 910071;
  // estilo no replay: 1–4 como no jogo, 5 = Runaway (Front Runner com o estilo especial)
  const REPLAY_STYLES = [
    "",
    "Front Runner",
    "Pace Chaser",
    "Late Surger",
    "End Closer",
    "Runaway",
  ];
  // pontos da corrida em que guardamos a colocação de cada Uma: início, meio, fim e reta final
  const REPLAY_CHECKS = [1 / 6, 1 / 2, 3 / 4, 7 / 8];
  // largada ruim como no Hakuraku: atraso maior que um quadro da corrida (1/15 s), quando a
  // Uma perde um quadro de aceleração. O jogo só avisa acima de 0,08 s (is_badstart do
  // Umalator). Nos replays do RTD o Hakuraku marcou 66,3 ms como Normal e 67,3 ms como Late.
  const LATE_START = 1 / 15;
  /**
   * Resumo compacto de uma corrida, para guardar: semente (s), quando foi jogada (t, em ms)
   * e, de cada Uma (h), carta (c), estilo (y), time da sala (m), colocação final (p) e
   * colocação nos pontos de REPLAY_CHECKS (q). As do jogador têm o: 1, o id dela no jogo
   * (tid), as skills que tinha (k) e as que ativaram (a), e se ficou rushed (r), entrou em
   * spot struggle (ss) ou em dueling (du).
   */
  function replaySummary(j, sim, t = 0, debuffs = null) {
    const own = new Set(
      (j.playerTeamMemberArray || []).map((m) => m.horseIndex),
    );
    const dist = (j.raceCourseSet && j.raceCourseSet.distance) || 0;
    const fr = sim ? sim.frames : [];
    // colocação da Uma i quando ela mesma passa pelo ponto
    const rankAt = (i, frac) => {
      const f = fr.find(([, hs]) => hs[i] && hs[i][0] >= dist * frac);
      if (!f) return 0;
      const me = f[1][i][0];
      return 1 + f[1].filter((h, k) => k !== i && h[0] > me).length;
    };
    const evOf = (typ, i) =>
      sim && sim.events.some(([y, p]) => y === typ && p[0] === i);
    const h = (j.raceHorse || []).map((rh) => {
      const rd = rh.responseHorseData || {};
      const i = rh.horseIndex;
      const y =
        rh.runningStyleEx && rh.runningStyleEx !== "None"
          ? 5
          : rd.running_style || 0;
      const o = {
        // treinador (para o resumo da final)
        tn: String(rh.trainerName || "").slice(0, 24),
        c: rd.card_id || 0,
        y,
        m: rd.team_id || 0,
        p: (rh.finishOrder || 0) + 1,
        q: sim ? REPLAY_CHECKS.map((x) => rankAt(i, x)) : [],
      };
      if (own.has(i)) {
        o.o = 1;
        o.tid = rd.trained_chara_id || 0;
        o.k = (rd.skill_array || []).map((x) => x.skill_id).filter(Boolean);
        // debuffs que ela levava (para saber se a sua Uma estava de debuffer)
        if (debuffs)
          o.dk = o.k.filter((id) => debuffs.has(id) || id === DEBUFFER_UNIQUE);
        if (sim) {
          o.a = [
            ...new Set(
              sim.events
                .filter(([y2, p]) => y2 === 3 && p[0] === i)
                .map(([, p]) => p[1]),
            ),
          ];
          o.r = fr.some(([, hs]) => hs[i] && hs[i][2] !== 0) ? 1 : 0;
          // HP que sobrou no fim (o menor HP da corrida)
          o.hp = Math.min(...fr.map(([, hs]) => (hs[i] ? hs[i][1] : Infinity)));
          o.ss = evOf(4, i) ? 1 : 0;
          o.du = evOf(5, i) ? 1 : 0;
        }
      } else if (debuffs) {
        // rivais: debuffs que levava (dk) e os que ativaram (da)
        const held = (rd.skill_array || [])
          .map((x) => x.skill_id)
          .filter((id) => debuffs.has(id) || id === DEBUFFER_UNIQUE);
        if (held.length) {
          o.dk = held;
          if (sim)
            o.da = [
              ...new Set(
                sim.events
                  .filter(
                    ([y2, p]) =>
                      y2 === 3 &&
                      p[0] === i &&
                      (debuffs.has(p[1]) || p[1] === DEBUFFER_UNIQUE),
                  )
                  .map(([, p]) => p[1]),
              ),
            ];
        }
      }
      return o;
    });
    return {
      v: REPLAY_VERSION,
      s: j.randomSeed,
      t,
      ty: j.raceType || "",
      dist,
      h,
    };
  }
  /**
   * Em que dia do CM (que termina em `end`) a corrida foi jogada: 0–3 os dias dos rounds,
   * 5 a final; -1 fora do CM. Os dias viram às 22:00 UTC, como as fases.
   */
  function replayDay(t, end) {
    if (!validDate(end) || !t) return -1;
    const k = Math.floor((t - phaseOpen(addDays(end, -6)).getTime()) / 864e5);
    return k >= 0 && k <= 3 ? k : k === 5 ? 5 : -1;
  }
  /**
   * Times de uma corrida (a final) em ordem de colocação: a colocação de cada treinador é a
   * da melhor Uma dele. Cada time: m (time na sala), tn (treinador), own (é o seu), best
   * (melhor colocação) e h (as Umas, da melhor para a pior).
   */
  function replayTeams(r) {
    const by = new Map();
    for (const x of r.h) {
      const t = by.get(x.m) || {
        m: x.m,
        tn: x.tn || "",
        own: false,
        best: 99,
        h: [],
      };
      t.h.push(x);
      if (x.o) t.own = true;
      if (!t.tn && x.tn) t.tn = x.tn;
      t.best = Math.min(t.best, x.p);
      by.set(x.m, t);
    }
    for (const t of by.values()) t.h.sort((a, b) => a.p - b.p);
    return [...by.values()].sort((a, b) => a.best - b.best);
  }
  /**
   * Junta corridas novas às guardadas sem repetir a mesma corrida; uma corrida lida de novo
   * por uma versão mais nova do leitor (com mais dados) substitui a antiga.
   */
  function mergeReplays(saved, incoming) {
    const out = [...(saved || [])];
    const at = new Map(out.map((r, i) => [`${r.s}@${r.t}`, i]));
    for (const r of incoming) {
      const k = `${r.s}@${r.t}`;
      if (at.has(k)) {
        const i = at.get(k);
        if ((r.v || 1) > (out[i].v || 1)) out[i] = r;
        continue;
      }
      at.set(k, out.length);
      out.push(r);
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const replayWon = (r) => r.h.some((x) => x.o && x.p === 1);
  /**
   * O que os replays de um CM dizem dos rounds: vitórias/corridas de cada dia ("13/20";
   * "" se não tem corrida do dia) e, por Uma do jogador (tid), corridas e vitórias.
   */
  /**
   * Vitórias de cada ticket de um dia ("5-4-3-5"). Um ticket são 5 corridas seguidas: em
   * ordem de horário, as 5 primeiras são o 1º ticket, as 5 seguintes o 2º, e assim por diante.
   * Devolve "" se não der para separar (faltam corridas: o total não fecha em tickets de 5,
   * ou são menos de 2 tickets).
   */
  function replayTickets(races) {
    if (races.length % 5) return "";
    const sorted = [...races].sort((a, b) => a.t - b.t);
    const tickets = [];
    for (let i = 0; i < sorted.length; i += 5)
      tickets.push(sorted.slice(i, i + 5));
    if (tickets.length < 2 || tickets.length > 4) return "";
    return tickets.map((t) => t.filter(replayWon).length).join("-");
  }
  /**
   * O que escrever num dia a partir dos replays, sem trocar o estilo de quem já preencheu.
   * cur: o que está no campo; total: "13/20" dos replays; tickets: "4-3-3-3" ou "".
   * Devolve o valor novo do campo (igual a cur quando não é para mexer).
   */
  function mergeRound(cur, total, tickets) {
    const got = parseRound(total);
    if (!got) return cur;
    const have = parseRound(cur);
    if (!have) return tickets || total;
    if (have.wins === got.wins && have.races === got.races)
      // "13/20" é o formato que o próprio site escrevia: passa para tickets
      return String(cur).includes("/") && tickets ? tickets : cur;
    if (got.races !== RACES_PER_DAY) return cur;
    const x = String(cur).trim();
    if (x.includes("-")) return tickets || cur;
    if (/^\d+$/.test(x)) return String(got.wins);
    return tickets || total;
  }
  function replayRounds(list, end) {
    const days = Array.from({ length: ROUNDS }, () => ({ w: 0, n: 0 }));
    const umas = new Map();
    const byDay = Array.from({ length: ROUNDS }, () => []);
    let final = null;
    for (const r of list) {
      const d = replayDay(r.t, end);
      if (d === 5) final = r;
      if (d < 0 || d > 3) continue;
      days[d].n++;
      byDay[d].push(r);
      if (replayWon(r)) days[d].w++;
      for (const x of r.h) {
        if (!x.o) continue;
        // a mesma versão (carta) soma junto, mesmo que sejam veteranas diferentes
        const u = umas.get(x.c) || { c: x.c, tids: [], n: 0, w: 0 };
        if (!u.tids.includes(x.tid)) u.tids.push(x.tid);
        u.n++;
        if (x.p === 1) u.w++;
        umas.set(x.c, u);
      }
    }
    return {
      rat: days.map((x) => (x.n ? `${x.w}/${x.n}` : "")),
      tickets: byDay.map(replayTickets),
      umas: [...umas.values()],
      final,
    };
  }
  /**
   * Estatísticas de cada Uma do jogador nos replays: corridas, vitórias, colocação média,
   * rushed, spot struggle, dueling, colocações nos pontos da corrida e a taxa de ativação
   * de cada skill que ela tinha.
   */
  function replayStats(list) {
    const by = new Map();
    for (const r of list)
      for (const x of r.h) {
        if (!x.o) continue;
        const u = by.get(x.c) || {
          c: x.c,
          tids: [],
          styles: {},
          n: 0,
          w: 0,
          pl: 0,
          r: 0,
          ss: 0,
          du: 0,
          q: [],
          sk: {},
        };
        if (!u.tids.includes(x.tid)) u.tids.push(x.tid);
        u.styles[x.y] = (u.styles[x.y] || 0) + 1;
        u.n++;
        if (x.p === 1) u.w++;
        u.pl += x.p;
        u.r += x.r || 0;
        u.ss += x.ss || 0;
        u.du += x.du || 0;
        u.q.push(x.q);
        const acts = new Set(x.a || []);
        for (const k of x.k || []) {
          const e = u.sk[k] || [0, 0];
          e[1]++;
          if (acts.has(k)) e[0]++;
          u.sk[k] = e;
        }
        by.set(x.c, u);
      }
    // estilo: o que ela mais usou
    return [...by.values()].map(({ styles, ...u }) => ({
      ...u,
      y: +Object.entries(styles).sort((a, b) => b[1] - a[1])[0][0],
      pl: u.n ? u.pl / u.n : 0,
    }));
  }
  /**
   * Meta das salas: estilos e Umas das rivais (corridas × Uma) e, por estilo, as colocações
   * de todas as Umas da sala nos pontos da corrida (para o Finder). Cada rival (cards, pela
   * carta): em quantas salas apareceu (rooms), quantas vezes correu (n), quantas ganhou (w),
   * soma das colocações (pl), estilos (st) e colocações nos pontos da corrida (q).
   */
  /** Uma rival que, nessa corrida, estava de debuffer (mesma regra da lista de rivais). */
  const isDebufferRun = (x) => {
    const dk = x.dk || [];
    return (
      dk.length >= 5 || (dk.includes(DEBUFFER_UNIQUE) && dk.length - 1 >= 3)
    );
  };
  function replayMeta(list) {
    // salas por número de debuffers rivais: corridas e vitórias suas
    const rooms = [];
    // debuffs que os debuffers levavam: quantas vezes levaram e ativaram
    const dbSkills = {};
    const styles = {};
    const cards = {};
    const pos = {};
    const debuffs = {};
    let races = 0;
    for (const r of list) {
      races++;
      const ownTeam = (r.h.find((x) => x.o) || {}).m;
      const dbs = r.h.filter((x) => x.m !== ownTeam && isDebufferRun(x));
      const k = Math.min(3, dbs.length);
      rooms[k] = rooms[k] || { n: 0, w: 0, hp: 0, hn: 0 };
      rooms[k].n++;
      if (r.h.some((x) => x.o && x.p === 1)) rooms[k].w++;
      // HP médio que sobrou nas suas Umas (as que não são debuffer)
      for (const x of r.h)
        if (x.o && !isDebufferRun(x) && x.hp != null && Number.isFinite(x.hp)) {
          rooms[k].hp += x.hp;
          rooms[k].hn++;
        }
      for (const x of dbs) {
        const fired = new Set(x.da || []);
        for (const id of x.dk) {
          const g = (dbSkills[id] = dbSkills[id] || { held: 0, fired: 0 });
          g.held++;
          if (fired.has(id)) g.fired++;
        }
      }
      for (const x of r.h) {
        const st = REPLAY_STYLES[x.y];
        if (!st) continue;
        if (x.m !== ownTeam) {
          styles[st] = (styles[st] || 0) + 1;
          const c = (cards[x.c] = cards[x.c] || {
            rooms: 0,
            n: 0,
            w: 0,
            pl: 0,
            st: {},
            q: [],
            at: -1,
            dn: 0,
            gd: 0,
            dk: {},
            da: {},
          });
          // a mesma carta em dois times rivais conta uma sala só
          if (c.at !== races) c.rooms++;
          c.at = races;
          c.n++;
          if (x.p === 1) c.w++;
          c.pl += x.p;
          c.st[st] = (c.st[st] || 0) + 1;
          if (x.q && x.q.length) c.q.push(x.q);
          // debuffs: corridas com algum (dn), e por skill quantas levou (dk) e ativou (da)
          if (x.dk && x.dk.length) c.dn++;
          // única herdada da Gold Ship (Summer) com 3 debuffs ou mais
          if (x.dk && x.dk.includes(DEBUFFER_UNIQUE) && x.dk.length - 1 >= 3)
            c.gd++;
          for (const id of x.dk || []) {
            c.dk[id] = (c.dk[id] || 0) + 1;
            const g = (debuffs[id] = debuffs[id] || {
              held: 0,
              fired: 0,
              by: {},
            });
            g.held++;
            g.by[x.c] = (g.by[x.c] || 0) + 1;
          }
          for (const id of x.da || []) {
            c.da[id] = (c.da[id] || 0) + 1;
            if (debuffs[id]) debuffs[id].fired++;
          }
        }
        if (
          x.q &&
          x.q.length === REPLAY_CHECKS.length &&
          x.q.every((v) => v > 0)
        )
          (pos[st] = pos[st] || []).push(x.q);
      }
    }
    for (const c of Object.values(cards)) delete c.at;
    for (let k = 0; k <= 3; k++)
      rooms[k] = rooms[k] || { n: 0, w: 0, hp: 0, hn: 0 };
    return { races, styles, cards, pos, debuffs, rooms, dbSkills };
  }

  return {
    releasedBy,
    charaId,
    AFF_SEGMENTS,
    affinityMark,
    affinityOf,
    affinity,
    PLACES,
    SCHEMA,
    BORROWED_SLOT,
    WINS_TOTAL,
    LB_LABELS,
    lbValue,
    deckRaceBonus,
    MARGIN_DAYS,
    CADENCE_DAYS,
    addDays,
    fillSchedule,
    resolveCurrent,
    dist,
    RACES_PER_DAY,
    readSimData,
    replaySummary,
    replayDay,
    mergeReplays,
    replayRounds,
    replayTeams,
    replayStats,
    mergeRound,
    replayMeta,
    REPLAY_STYLES,
    parseRound,
    isValidRound,
    roundTotals,
    ratingScore,
    winsTotal,
    baseName,
    normalizeTourney,
    tourneyPhase,
    tourneyPicks,
    tourneyBlocked,
    tourneyPoints,
    tourneySummary,
    tourneyRoom,
    REPLAY_CHECKS,
    LATE_START,
    tourneyNick,
    tourneyStandings,
    isLohId,
    LOH_RANKS,
    LOH_MAX_RACES,
    lohRank,
    teamWins,
    pvpRaces,
    lohWr,
    finalWinner,
    estimateStruct,
    umaRaces,
    countsInStats,
    blankUma,
    isEmptyUma,
    MAX_TEAM,
    TEAM_SIZE,
    EXTRA_MIN_RACES,
    validDate,
    finalPassed,
    statsOpen,
    FINAL_BEFORE_END,
    phase,
    counted,
    daysToFinal,
    computeStats,
    blankRecord,
    normalizeRecord,
    migrate,
    isEmptyRecord,
    serialize,
    makeBackup,
    parseBackup,
    backupTourneys,
    backupVets,
    APT_KEYS,
    HINT_DISCOUNT,
    effectiveSp,
    finalTeam,
    otherUmas,
    cmPhases,
    phaseNow,
    phaseOpen,
    insights,
    removeUma,
    statRating,
    rating,
    rankOf,
    RANKS,
    skillCost,
    skillPrereq,
    skillBlocker,
    planSp,
    planSkillCost,
    statRank,
    raceSim,
    MOODS,
    normalizePlan,
    APT_LETTERS,
    VET_STYLES,
    STAT_MAX,
    blankVet,
    normalizeVet,
    splitFactor,
    factorKind,
    vetFromGame,
    vetsFromReplay,
    mergeVets,
    backupUmab,
    backupReplays,
    isOwnVet,
    vetExt,
    parseVets,
  };
});
