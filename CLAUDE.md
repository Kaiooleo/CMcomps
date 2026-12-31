# Instruções para o Claude neste repositório

Site de times de Champions Meeting e League of Heroes de Uma Musume, do Kaio:
https://kaiooleo.github.io/CMcomps/ (GitHub Pages, branch `main`). Mais detalhes no `README.md`.

## Como falar com o Kaio

- Sempre em português. O texto do site fica em inglês.
- Cenários de Uma Musume com nome em inglês ou romaji; ao listar skills para ele procurar, as versões brancas.
- Ideias e conjecturas: responder rápido e direto, sem rodar análise longa antes.
- Não colocar textos de ajuda no site que ele não pediu; na dúvida, perguntar.

## Dados do jogo

- Nunca supor valores (skills, condições, bônus, datas). Tirar do GameTora ou do motor do Umalator
  (`engine/data/`, versão Global; `skill_data_jp.json` só quando a skill ainda não está no Global, e o
  site avisa "using JP values").
- O GameTora não abre direto deste ambiente: os dados dele entram pela atualização do catálogo
  (`tools/update-catalog.js`), que roda no GitHub Actions.

## Publicar

- Só publicar (push em `main`) depois de um "sim", "publique" ou "pode publicar" do Kaio para aquela
  mudança. Trabalhar numa branch e fazer o merge em `main` só depois disso.
- Mudança de visual ou com escolha de design: prévia primeiro (print do PC e do celular, com Playwright)
  e perguntar "Posso publicar?".
- Publicar só o que foi pedido, sem juntar mudanças que ele não pediu.
- Revisão por um segundo agente só quando ele pedir ("revise antes").
- Depois do push, acompanhar o `ci.yml` ("Verificação") até terminar e dizer se passou.
- Mensagem de commit em português, terminando com as linhas de atribuição da sessão.

## Comandos

```sh
npm install && npx playwright install chromium
npm run build:app      # src/app/*.js -> app.js (não editar app.js à mão)
npm run build:engine   # engine/ (TypeScript) -> raceengine.js
npm run lint
npm run format:check   # o CI usa o Prettier 3.8.1 do package.json; outra versão formata diferente
npm run test:unit
npm run test:e2e       # site no navegador (servidor local na porta 8765)
```

- Mudou `src/app/`: rodar `build:app` e commitar o `app.js` junto. Mudou `engine/`: `build:engine` e
  commitar o `raceengine.js`.
- Mudança no motor que não deveria mudar resultados: comparar o tempo de uma build fixa antes e depois.
- Playwright: antes de trocar só o `#hash` da página, ir para `about:blank` (senão a página não recarrega).

## Estrutura

- `logic.js`: regras e cálculos sem tela (WR, rounds, backup, replays). Tem testes em `tests/`.
- `src/app/`: telas, na ordem do número do arquivo. As globais ficam dentro do app (não dá para lê-las
  pelo `page.evaluate`).
- `engine/race.ts`: adaptação nossa do motor do Umalator (`engine/vendor/`). Trechos nossos dentro de
  `vendor/` levam o comentário `CMCOMPS:`.
- Dados gerados pelas atualizações: `data.js`, `skills.js`, `theme.js`, `affinity.js`, `grades.js`,
  `engine/data/`, `img/`, `icons/chibi/`.

## Atualização automática (`engine-data.yml`)

Toda segunda às 06h17 (Brasília), e quando disparada à mão (`gh workflow run engine-data.yml`):
dados do Umalator Global e motor; pesos de situações do Hakuraku; catálogo do GameTora (Umas, cartas,
imagens, chibis, ícones do uma.guide, cores, afinidade, growth rate); testes; publica sozinha se algo
mudou. Hakuraku e GameTora podem falhar sem travar o resto; se o Umalator, o build ou os testes falharem,
nada é publicado.

## Regras do jogo já decididas

- Parents (qualquer versão conta como a mesma personagem): parent ≠ Uma, P1 ≠ P2, parent ≠ os próprios
  GPs; GP ≠ o próprio parent; os dois GPs do mesmo lado diferentes. Entre os lados pode repetir, e um GP
  pode ser a própria Uma.
- Única herdada: bloqueada só a da própria versão (a Pearl de Halloween pode herdar a da Pearl original).
- Deck: carta de suporte da mesma personagem que a Uma não entra.
- Debuffs dourados ativam pela condição própria ou no ponto da 564 Escapades herdada (segunda metade da
  corrida). O mesmo debuff pode entrar mais de uma vez (`id#2`, um por debuffer).
- Debuffer (replays): 5 ou mais debuffs por corrida, ou a 564 Escapades herdada (910071) com 3 debuffs ou
  mais na maioria das corridas.
- Final do CM: a colocação de cada treinador é a da melhor Uma dele. O replay não diz se é grupo A ou B.
- Tickets dos rounds: corridas do dia em ordem de horário, de 5 em 5.
- Skills de posição (order, order_rate), de ponto sorteado ou que dependem das outras Umas podem ser
  arrastadas no gráfico; só com "Race: Typical".
- LoH: sala de 12 com 6 NPCs, que ficam no fundo; tabela de posições própria.
