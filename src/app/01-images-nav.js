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
