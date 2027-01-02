// Teste do site num navegador de verdade (Playwright): abre, preenche,
// recarrega, faz backup e carrega backup. Rodar: npm run test:e2e
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

let server, browser, base;

before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) return res.writeHead(403).end();
    fs.readFile(file, (err, body) => {
      if (err) return res.writeHead(404).end();
      res.writeHead(200, {
        "content-type": TYPES[path.extname(file)] || "application/octet-stream",
      });
      res.end(body);
    });
  });
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.close();
});

async function openPage() {
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  // fontes do Google podem não carregar no teste; não importa aqui
  await page.route("https://fonts.googleapis.com/**", (r) => r.abort());
  return { context, page, errors };
}

test("abre sem erros e mostra o Current CM e a lista de PvPs", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base);
  await page.waitForSelector(".curhero");
  assert.match(await page.textContent(".curhero"), /Current PvP/);
  for (const id of ["rank-aces", "rank-cards", "rank-borrowed"]) {
    await page.goto(base + "#" + id);
    await page.waitForSelector(".lhead h1");
    assert.equal(
      await page.isHidden("#back"),
      false,
      "seta de voltar na lista completa",
    );
  }
  await page.goto(base);
  await page.click("#nav-cms");
  await page.waitForSelector(".tile");
  assert.ok((await page.locator(".tile").count()) > 50);
  assert.deepEqual(errors, []);
  await context.close();
});

test("preencher um PvP salva no navegador e continua lá depois de recarregar", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cm-CM5");
  // PvP vazio abre em "Course"; o time fica na aba "My team"
  await page.click('.pvptabs [data-tab="team"]');
  await page.click('[data-pl="1st"]');
  await page.fill("#rat-0", "4-5-4-4");
  await page.fill("#rat-1", "17"); // total do dia também vale
  // clicar no card da Uma abre a página dela, onde se escolhe Uma, parents e deck
  await page.locator(".umacard").first().click();
  await page.waitForSelector(".runner.big");
  await page.locator(".runner .main").click();
  await page.fill("#pk-q", "Oguri Cap");
  await page.locator("#pk-list button").first().click();
  // affinity: só com a Uma ainda não há segmento; com P1 aparece Uma · P1
  assert.equal(await page.textContent(".afftot b"), "—");
  await page.click('[data-ctab="pardeck"]');
  await page.locator('.runner [data-p="0"]').click();
  // escolhendo parent: cada opção mostra a affinity, da maior para a menor
  const scores = await page.$$eval("#pk-list .aff", (els) =>
    els.map((e) => +e.textContent),
  );
  assert.ok(scores.length > 30, "todas as opções têm affinity");
  // só o que saiu até a véspera da final do próprio PvP (CM5)
  const names = await page.$$eval("#pk-list button", (els) =>
    els.map((e) => e.dataset.v),
  );
  assert.ok(names.includes("Special Week"), "Uma do lançamento aparece");
  assert.ok(!names.includes("Seiun Sky (Summer)"), "Uma só do JP não aparece");
  assert.ok(
    !names.includes("Kitasan Black (New Year)"),
    "Uma lançada depois do CM5 não aparece",
  );
  assert.deepEqual(
    scores,
    [...scores].sort((a, b) => b - a),
    "ordem da maior para a menor",
  );
  await page.fill("#pk-q", "Biwa Hayahide");
  await page.locator('#pk-list button[data-v="Biwa Hayahide"]').click();
  assert.equal(await page.textContent(".afftot b"), "20");
  // GP: affinity da opção com a Uma e o parent desse lado (Oguri · Biwa · Fuji = 10)
  await page.locator('.runner [data-p="1"]').click();
  assert.equal(
    await page.textContent('#pk-list button[data-v="Fuji Kiseki"] .aff'),
    "10",
  );
  await page.click("#pk-close");
  await page.click('[data-ctab="pardeck"]');
  await page.locator('.runner [data-d="5"]').click();
  await page.locator("#pk-list button").first().click();
  // carta nova entra como MLB, e dá para trocar
  assert.equal(await page.inputValue('.runner [data-lb="5"]'), "4");
  await page.selectOption('.runner [data-lb="5"]', "2");
  // os rounds já preenchidos somam 40 corridas (4-5-4-4 e 17), então Wins é "de 40"
  assert.match(await page.textContent(".runner .of"), /40/);
  await page.fill('.runner [name="w"]', "30");
  assert.equal(await page.textContent(".runner .wrp"), "75%");
  await page.waitForFunction(
    // salvar não mostra aviso: espera a gravação no navegador
    () => !!localStorage.getItem("cmcomps:lastedit"),
  );
  await page.waitForTimeout(900); // grava 0,5 s depois da última mudança

  await page.reload();
  await page.waitForSelector(".runner.big");
  assert.match(await page.textContent(".runner .rname"), /Oguri Cap/);
  assert.equal(await page.inputValue('.runner [name="w"]'), "30");
  assert.equal(await page.inputValue('.runner [data-lb="5"]'), "2");
  // trocar de Uma pelas abas e voltar: deve ir para o PvP, não para a Uma anterior
  await page.locator(".umatabs a").nth(1).click();
  await page.waitForFunction(() => location.hash.endsWith("-2"));
  await page.click("#back"); // volta para a página do PvP
  await page.waitForSelector('[data-pl="1st"]');
  assert.equal(
    await page.getAttribute('[data-pl="1st"]', "aria-pressed"),
    "true",
  );
  assert.equal(await page.inputValue("#rat-0"), "4-5-4-4");
  assert.equal(await page.inputValue("#rat-1"), "17");
  assert.equal(await page.textContent("#score"), "85%");
  assert.match(await page.textContent(".umacard .nm"), /Oguri Cap/);
  assert.match(await page.textContent(".umacard .wrbox"), /75%/);
  assert.match(await page.textContent(".umacard .wrbox"), /30 \/ 40 wins/);
  // formato vitórias/corridas: 12 em 15 corridas
  await page.fill("#rat-2", "12/15");
  assert.equal(await page.textContent("#dwr-2"), "80%");
  assert.match(await page.textContent(".score"), /46 \/ 55 wins/);

  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("cmcomps:data")),
  );
  assert.equal(saved.v, 1, "dados salvos com número de formato");
  assert.equal(saved.data.CM5.pl, "1st");
  assert.deepEqual(errors, []);
  await context.close();
});

test("baixar backup e carregar em outro navegador traz os mesmos dados", async () => {
  const a = await openPage();
  await a.page.goto(base + "#cm-CM7");
  await a.page.click('.pvptabs [data-tab="team"]');
  await a.page.click('[data-pl="2nd"]');
  await a.page.waitForFunction(
    // salvar não mostra aviso: espera a gravação no navegador
    () => !!localStorage.getItem("cmcomps:lastedit"),
  );
  await a.page.waitForTimeout(900); // grava 0,5 s depois da última mudança
  // navegador sem "salvar no mesmo arquivo" (celular, Firefox): baixa com o nome da pessoa
  await a.page.evaluate(() => (window.showSaveFilePicker = undefined));
  // nome: digita uma vez e o campo some; "Change" abre o campo de novo
  await a.page.click("#me-btn");
  await a.page.fill("#me-name", "Kaio");
  await a.page.press("#me-name", "Enter");
  assert.equal(await a.page.isHidden("#me-name"), true);
  assert.equal(await a.page.textContent("#me-text"), "Kaio");
  await a.page.click("#me-edit");
  await a.page.fill("#me-name", "Kaio Leo");
  await a.page.press("#me-name", "Enter");
  assert.equal(await a.page.textContent("#me-text"), "Kaio Leo");
  const [download] = await Promise.all([
    a.page.waitForEvent("download"),
    a.page.click("#bk-down"),
  ]);
  assert.equal(download.suggestedFilename(), "comps-Kaio-Leo.json");
  const file = path.join(
    require("node:os").tmpdir(),
    `cmcomps-${Date.now()}.json`,
  );
  await download.saveAs(file); // guarda antes de fechar este navegador
  const backup = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(backup.app, "cmcomps");
  assert.equal(backup.data.CM7.pl, "2nd");
  assert.equal(backup.name, "Kaio Leo");
  await a.context.close();

  const b = await openPage(); // contexto novo = navegador "limpo"
  await b.page.goto(base);
  await b.page.setInputFiles("#bk-file", file);
  await b.page.waitForFunction(() =>
    document.querySelector("#status").textContent.startsWith("Backup loaded"),
  );
  assert.equal(
    await b.page.textContent("#me-text"),
    "Kaio Leo",
    "nome vem junto com o backup",
  );
  await b.page.goto(base + "#cm-CM7");
  assert.equal(
    await b.page.getAttribute('[data-pl="2nd"]', "aria-pressed"),
    "true",
  );
  assert.deepEqual(b.errors, []);
  await b.context.close();
});

test("dados da versão antiga do site são convertidos ao abrir", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem(
      "cmcomps:data:v1",
      JSON.stringify({ CM9: { pl: "3rd", rat: ["3-3-3-3"], team: [] } }),
    );
  });
  await page.goto(base + "#cm-CM9");
  await page.reload();
  await page.click('.pvptabs [data-tab="team"]');
  await page.waitForSelector('[data-pl="3rd"]');
  assert.equal(
    await page.getAttribute('[data-pl="3rd"]', "aria-pressed"),
    "true",
  );
  // só as chaves de dados (a aba aberta de cada PvP também fica guardada)
  const keys = await page.evaluate(() =>
    Object.keys(localStorage).filter((k) => k.startsWith("cmcomps:data")),
  );
  assert.deepEqual(
    keys,
    ["cmcomps:data"],
    "chave antiga removida após converter",
  );
  assert.deepEqual(errors, []);
  await context.close();
});

test("trocar de Uma pelas abas e voltar leva para a página do PvP", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cms");
  await page.goto(base + "#cm-CM2");
  await page.click('.pvptabs [data-tab="team"]');
  await page.locator(".umacard").first().click();
  await page.waitForFunction(() => location.hash === "#uma-CM2-1");
  await page.locator(".umatabs a").nth(1).click();
  await page.waitForFunction(() => location.hash === "#uma-CM2-2");
  await page.locator(".umatabs a").nth(2).click();
  await page.waitForFunction(() => location.hash === "#uma-CM2-3");
  await page.click("#back");
  await page.waitForFunction(() => location.hash === "#cm-CM2");
  await page.click("#back");
  await page.waitForFunction(() => location.hash === "#cms");
  assert.deepEqual(errors, []);
  await context.close();
});

test("seta de voltar sobe um nível: PvP → lista, mesmo depois de ir para o próximo PvP", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cms");
  await page.goto(base + "#cm-CM2");
  await page.click('.nav2 a[aria-label="Next: CM3"]');
  await page.waitForFunction(() => location.hash === "#cm-CM3");
  await page.click("#back");
  await page.waitForFunction(() => location.hash === "#cms");
  await page.goto(base + "#rank-cards");
  await page.click("#back");
  await page.waitForFunction(() => location.hash === "#resumo");
  assert.deepEqual(errors, []);
  await context.close();
});

test("Share gera a imagem do time do PvP", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cm-CM3");
  await page.click("#share");
  await page.waitForFunction(() => document.querySelector("#share-img").src);
  const size = await page.evaluate(async () => {
    const im = document.querySelector("#share-img");
    await im.decode();
    return [im.naturalWidth, im.naturalHeight];
  });
  // time vazio: só o cabeçalho e os 3 cards, sem pais, affinity e deck
  assert.deepEqual(size, [1600, 540]);
  // formato vertical
  await page.click('[data-fmt="tall"]');
  await page.waitForFunction(
    () => document.querySelector('[data-fmt="tall"]').ariaPressed === "true",
  );
  await page.waitForFunction(() =>
    document.querySelector("#share-img").getAttribute("src"),
  );
  const tall = await page.evaluate(async () => {
    const im = document.querySelector("#share-img");
    await im.decode();
    return im.naturalWidth;
  });
  assert.equal(tall, 1080);
  assert.deepEqual(errors, []);
  await context.close();
});

test("voltar para a lista de PvP mantém a posição da rolagem", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cms");
  await page.waitForSelector(".tile");
  await page.locator('.tile[href="#cm-CM30"]').scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  assert.ok(before > 500);
  await page.click('.tile[href="#cm-CM30"]');
  await page.waitForFunction(() => location.hash === "#cm-CM30");
  await page.waitForSelector(".pvptabs");
  assert.equal(
    await page.evaluate(() => window.scrollY),
    0,
    "PvP abre no topo",
  );
  await page.click("#back");
  await page.waitForFunction(() => location.hash === "#cms");
  await page.waitForSelector(".tile");
  assert.equal(await page.evaluate(() => window.scrollY), before);
  // LoH sem nome no bloco
  assert.equal(
    (await page.textContent('.tile[href="#cm-LOH3"] h2')).trim(),
    "LOH3",
  );
  assert.deepEqual(errors, []);
  await context.close();
});

test("JP meta: aba separada do time e cartas Rec só para o estilo certo", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cm-LOH16");
  await page.click('.pvptabs [data-tab="team"]');
  // o painel fica numa aba separada do time
  assert.equal(await page.locator(".jpmeta").isVisible(), false);
  await page.click('.pvptabs [data-tab="meta"]');
  await page.waitForSelector(".jpmeta");
  assert.equal(await page.locator(".umacards").isVisible(), false);
  // outro LoH abre na página inicial (Course); "My team" mostra o time
  await page.goto(base + "#cm-LOH15");
  await page.click('.pvptabs [data-tab="team"]');
  await page.waitForSelector(".umacards");
  assert.equal(await page.locator(".jpmeta").isVisible(), false);
  // seletor de cartas: Rec = cartas do top do JP no estilo da Uma
  await page.goto(base + "#uma-LOH16-1");
  await page.waitForSelector(".runner.big");
  await page.selectOption('.runner [name="st"]', "End Closer");
  await page.click('[data-ctab="pardeck"]');
  await page.locator('.runner [data-d="0"]').click();
  assert.equal(
    await page.locator("#pk-list .recb").count(),
    0,
    "estilo sem dados",
  );
  await page.click("#pk-close");
  await page.selectOption('.runner [name="st"]', "Front Runner");
  await page.locator('.runner [data-d="0"]').click();
  assert.ok((await page.locator("#pk-list .recb").count()) > 0);
  assert.equal(
    await page.locator("#pk-list button").first().locator(".recb").count(),
    1,
    "recomendadas primeiro",
  );
  assert.deepEqual(errors, []);
  await context.close();
});

test("aba Race: simula a build, mostra as skills, compara com uma cópia e guarda o Unique Lv", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#cm-CM1");
  await page.click('.pvptabs [data-tab="team"]');
  await page.locator(".umacard").first().click();
  await page.waitForSelector(".runner.big");
  await page.locator(".runner .main").click();
  await page.fill("#pk-q", "Mejiro McQueen");
  await page.locator("#pk-list button").first().click();
  await page.selectOption('.runner [name="st"]', "Pace Chaser");
  // sem build: a aba mostra o botão para planejar
  await page.click('[data-ctab="race"]');
  await page.click("[data-goplan]");
  for (const [i, v] of [1150, 700, 1000, 450, 900].entries())
    await page.fill(`[data-st="${i}"]`, String(v));
  await page.click("[data-browse]");
  // a lista abre só com as skills da pista e do estilo; o teste quer as duas abaixo
  assert.equal(
    await page.getAttribute('[data-skq="course"]', "aria-pressed"),
    "true",
  );
  await page.click('[data-skq="course"]');
  for (const q of ["Hydrate", "Straightaway Spurt"]) {
    await page.fill("#skp-q", q);
    await page.locator("#skp-list button.skp:not([disabled])").first().click();
  }
  await page.keyboard.press("Escape");
  await page.click('[data-ctab="race"]');
  // 200 corridas com o motor do Umalator
  await page.waitForSelector(".rsimsum", { timeout: 60000 });
  assert.match(await page.textContent(".rsimsum"), /full spurt \d+%/);
  await page.waitForSelector(".cc-box");
  // tabela de skills: a de End Closer nunca ativa num Pace Chaser
  await page.waitForFunction(
    () => !document.querySelector(".rsktab").textContent.includes("…"),
    null,
    { timeout: 60000 },
  );
  const dead = await page.textContent(".rsktab tr.dead");
  assert.match(dead, /Straightaway Spurt/);
  // detalhes da skill ao clicar
  await page.locator(".cc-box").first().click();
  assert.match(await page.textContent(".rskinfo"), /Conditions/);
  // corrida do gráfico
  await page.selectOption("[data-rview]", "worst");
  await page.waitForSelector(".cc-hnote");
  // debuffs também na aba Race dos PvPs
  await page.waitForSelector(".racetab [data-dbpick]");
  // cada PvP com os seus debuffs; terreno do CM é o do CM (só o LoH escolhe)
  assert.equal(await page.locator(".racetab .rdeb .skill.deb").count(), 0);
  assert.equal(await page.locator(".racetab [data-ground]").count(), 0);
  // Uma B (em Skills & Stats): cópia da A chega igual; com mais Stamina, outra chegada
  await page.click('[data-ctab="build"]');
  await page.click('[data-side="b"]');
  await page.selectOption('[data-ub="load"]', "a");
  await page.click('[data-ctab="race"]');
  await page.waitForSelector(".rcmpL", { timeout: 60000 });
  assert.equal((await page.textContent(".rcmpL")).trim(), "Same finish");
  await page.click('[data-ctab="build"]');
  await page.fill('.umab [data-st="1"]', "1000");
  await page.press('.umab [data-st="1"]', "Tab");
  await page.click('[data-ctab="race"]');
  await page.waitForFunction(
    () =>
      /Uma [AB] finishes/.test(
        document.querySelector(".rcmpL")?.textContent || "",
      ),
    null,
    { timeout: 60000 },
  );
  // a Uma B fica guardada no navegador
  assert.match(
    await page.evaluate(() => localStorage.getItem("cmcomps:umab")),
    /"st":\[[^\]]*1000/,
  );
  // Unique Lv fica guardado na Uma
  await page.selectOption("[data-ulv]", "2");
  await page.waitForFunction(
    () => /"ulv":2/.test(localStorage.getItem("cmcomps:data") || ""),
    null,
    { timeout: 30000 },
  );
  const saved = await page.evaluate(() => localStorage.getItem("cmcomps:data"));
  assert.match(saved, /"ulv":2/);
  assert.deepEqual(errors, []);
  await context.close();
});

test("Simulator: qualquer pista e build, guarda a última e recebe a build de um PvP", async () => {
  const { context, page, errors } = await openPage();
  await page.goto(base + "#sim");
  // sem Uma: o mapa da pista já aparece na aba Simulator
  await page.waitForSelector(".simmap .cc");
  await page.click('[data-stab="build"]');
  await page.click('[data-sim="uma"]');
  await page.fill("#pk-q", "Kitasan Black");
  await page.locator("#pk-list button").first().click();
  await page.selectOption('[data-sim="tr"]', "Kyoto");
  await page.click('.gsel-b[aria-label="Weather"]');
  await page.click('.gsel-pop [data-v="Rain"]');
  for (const [i, v] of [1300, 900, 1100, 600, 1000].entries())
    await page.fill(`[data-st="${i}"]`, String(v));
  await page.click('[data-stab="race"]');
  await page.waitForSelector(".simroot .rsimsum", { timeout: 60000 });
  assert.match(await page.textContent(".simroot .rctitle"), /Kyoto/);
  // debuff recebido: aparece na barra e no gráfico; Rerun e Runs refazem a simulação
  await page.click("[data-dbpick]");
  await page.locator("#skp-list button").first().click();
  await page.click("#skp-close");
  await page.waitForSelector(".rdeb .skill.deb", { timeout: 60000 });
  // quanto o debuff custa; com a Uma B, para as duas
  await page.waitForSelector(".rdeb .dbcost", { timeout: 60000 });
  await page.click('[data-stab="build"]');
  await page.click('[data-side="b"]');
  await page.selectOption('[data-ub="load"]', "a");
  await page.click('[data-stab="race"]');
  await page.waitForSelector(".rcmpL", { timeout: 60000 });
  await page.waitForFunction(
    () =>
      /^B /.test(
        document.querySelectorAll(".rdeb .dbcost")[1]?.textContent || "",
      ),
    null,
    { timeout: 60000 },
  );
  await page.click('[data-stab="build"]');
  await page.click('[data-ub="clear"]');
  await page.click('[data-side="a"]');
  await page.click('[data-stab="race"]');
  await page.click("[data-rerun]");
  await page.waitForSelector(".simroot .rsimsum", { timeout: 60000 });
  await page.selectOption("[data-runs]", "500");
  await page.waitForSelector(".simroot .rsimsum", { timeout: 60000 });
  assert.equal(await page.inputValue("[data-runs]"), "500");
  // a última simulação fica guardada
  await page.reload();
  await page.waitForSelector('[data-sim="uma"]', { state: "attached" });
  assert.match(await page.textContent('[data-sim="uma"]'), /Kitasan Black/);
  assert.equal(await page.inputValue('[data-sim="we"]'), "Rain");
  assert.equal(await page.locator(".rdeb .skill.deb").count(), 1);
  // da aba Race de um PvP para o Simulator, com a pista do PvP
  await page.goto(base + "#cm-CM5");
  await page.click('.pvptabs [data-tab="team"]');
  await page.locator(".umacard").first().click();
  await page.locator(".runner .main").click();
  await page.fill("#pk-q", "Mejiro McQueen");
  await page.locator("#pk-list button").first().click();
  await page.click('[data-ctab="race"]');
  await page.click("[data-goplan]");
  for (const [i, v] of [1100, 800, 1000, 500, 900].entries())
    await page.fill(`[data-st="${i}"]`, String(v));
  await page.click('[data-ctab="race"]');
  await page.click("[data-tosim]", { timeout: 60000 });
  await page.waitForFunction(() => location.hash === "#sim");
  assert.match(await page.textContent('[data-sim="uma"]'), /Mejiro McQueen/);
  assert.equal(await page.inputValue('[data-sim="tr"]'), "Hanshin");
  // Clear na Uma A: volta a ficar sem Uma, mantendo a pista
  await page.click('[data-stab="build"]');
  await page.click('[data-sim="clear"]');
  assert.match(await page.textContent('[data-sim="uma"]'), /Choose an Uma/);
  assert.equal(await page.inputValue('[data-sim="tr"]'), "Hanshin");
  assert.deepEqual(errors, []);
  await context.close();
});

test("Campeonato: compara as opções de uma corrida", async () => {
  const { context, page, errors } = await openPage();
  const pick = async (k, n) => {
    await page.goto(base + `#opt-RTD-Q1-${k}`);
    await page.locator(".runner .main").click();
    await page.locator("#pk-list button:not([disabled])").nth(n).click();
    await page.click('[data-ctab="race"]');
    await page.click("[data-goplan]");
    for (const [i, v] of [1150, 800, 1000, 500, 900].entries())
      await page.fill(`[data-st="${i}"]`, String(v + n * 20));
  };
  await pick(0, 0);
  await page.goto(base + "#race-RTD-Q1");
  await page.click("#add-opt");
  await page.waitForFunction(() => /^#opt-RTD-Q1-\d$/.test(location.hash));
  const k = +(await page.evaluate(() => location.hash.slice(-1)));
  await pick(k, 3);
  await page.goto(base + "#race-RTD-Q1");
  await page.waitForSelector("#tcmp .tcr", { timeout: 60000 });
  assert.equal(await page.locator("#tcmp .tcr").count(), 2);
  assert.match(await page.textContent("#tcmp .tcrank"), /lengths/);
  assert.equal(await page.locator("#tcmp polyline").count(), 4);
  assert.deepEqual(errors, []);
  await context.close();
});
