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
