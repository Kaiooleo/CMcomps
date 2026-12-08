# Motor de corrida

- `vendor/`: motor do [uma-skill-tools](https://github.com/alpha123/uma-skill-tools) (alpha123), na cópia adaptada ao
  Global pelo [uma-course-skill-ranker](https://github.com/thdabezt/uma-course-skill-ranker) (thdabezt), sem mudanças.
  `vendor/UPSTREAM_COMMIT` diz de qual versão veio. GPL-3.0-or-later.
- `data/`: `skill_data.json` e `course_data.json` do [Umalator Global](https://github.com/alpha123/uma-tools/tree/main/umalator-global).
- `race.ts`: a ponte com o site. Roda a corrida várias vezes e resume o resultado para a aba Race.

Depois de mudar qualquer arquivo aqui, rode `npm run build:engine` para gerar `raceengine.js`.
