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
    ticks.push(`<span style="left:${X(m)}%">${m.toLocaleString("en")}</span>`);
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
