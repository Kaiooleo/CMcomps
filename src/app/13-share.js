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
  return "#" + [r, gg, b].map((v) => v.toString(16).padStart(2, "0")).join("");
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
      chip(ctx, t.ro, chx, cy + 72, t.ro === "Debuffer" ? SH.loh : SH.accent) +
      8;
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
  ctx.fillText([cm.sc, cm.nm].filter(Boolean).join(" · ").toUpperCase(), P, 66);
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
