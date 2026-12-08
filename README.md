# Comps

Site para montar e acompanhar times de Champions Meeting e League of Heroes de Uma Musume.

**Site:** https://kaiooleo.github.io/CMcomps/

- Cada pessoa salva os próprios times **no navegador**. O rodapé tem **Baixar backup** e **Carregar backup** para levar os dados para outro aparelho.
- Dá para **instalar como app** no celular ou computador (o navegador oferece "Instalar" / "Adicionar à tela inicial"), e ele abre mesmo sem internet.
- O **Current PvP** é automático: é o primeiro PvP que ainda não terminou, pelas datas de término do servidor global em `data.js` (`window.CM_SCHEDULE`). A final aparece como a véspera do término (ela começa às 19h de Brasília e fica aberta até o último dia). PvPs depois dele não entram nas estatísticas, e ele mesmo só entra depois de terminar. Com data **estimada**, ele só passa a contar 3 dias depois da estimativa. PvPs sem data são estimados pelo término anterior + 21 dias. Para forçar manualmente, use `window.CM_CONFIG`.

## Arquivos

| Arquivo                | O que tem                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `index.html`           | Estrutura da página, prévia do link e ícones                                                                        |
| `style.css`            | Visual (cores, layout, tema claro/escuro)                                                                           |
| `logic.js`             | Regras e cálculos: WR, o que conta, estatísticas, formato dos dados e backup                                        |
| `src/app/`             | Telas e interação, divididas por parte (Resumo, lista, PvP, Uma, aba Race, Simulator, skills, compartilhar, backup) |
| `app.js`               | Gerado a partir de `src/app/` com `npm run build:app` — não edite à mão                                             |
| `data.js`              | Current PvP, PvPs, personagens e cartas (não formatado de propósito)                                                |
| `affinity.js`          | Grupos de afinidade de cada personagem (GameTora), para a affinity base                                             |
| `img/s/`, `img/c/`     | Artes das Umas (512 px) e cartas (360×480) em alta, carregadas só quando aparecem                                   |
| `sp/`                  | Ícones das Umas agrupados em folhas (192 px)                                                                        |
| `sw.js`                | Service worker: permite instalar e abrir sem internet; atualiza código e imagens sozinho                            |
| `manifest.webmanifest` | Nome, cores e ícones do app instalado                                                                               |
| `icons/`, `og.jpg`     | Ícones e imagem da prévia do link (Discord etc.)                                                                    |
| `tests/`               | Testes automáticos                                                                                                  |
| `engine/`              | Motor de corrida (TypeScript), base do Umalator; `raceengine.js` é gerado a partir dele                             |

## Formato dos dados salvos

O navegador guarda `{ "v": 1, "data": { "CM1": {...}, ... } }` na chave `cmcomps:data`; o backup é igual, com `"app": "cmcomps"`.
Quando a estrutura mudar, aumente `SCHEMA` em `logic.js` e trate a conversão em `migrate()`: dados e backups antigos são convertidos sozinhos ao abrir.

## Desenvolvimento

```sh
npm install
npx playwright install chromium
npm test              # testes dos cálculos + teste do site no navegador
npm run format        # formata com Prettier
npm run lint          # procura erros comuns com ESLint
npm run build         # gera app.js (de src/app/) e raceengine.js (de engine/); rode depois de mexer neles
```

A cada envio para o GitHub, o **GitHub Actions** (`.github/workflows/ci.yml`) confere a formatação, procura erros comuns (ESLint) e roda os testes. Se algo falhar, o commit fica com um X vermelho.

## Licença e créditos

O site é distribuído sob a **GPL-3.0-or-later** (veja `LICENSE`), porque a aba Race usa o motor de corrida do
[Umalator](https://github.com/alpha123/uma-tools) ([uma-skill-tools](https://github.com/alpha123/uma-skill-tools), de alpha123),
na adaptação ao Global do [uma-course-skill-ranker](https://github.com/thdabezt/uma-course-skill-ranker) (thdabezt).
Os dados de skills e pistas do motor (`engine/data/`) vêm do Umalator Global; os demais dados de skills, cartas e imagens, do GameTora.
