// Monta app.js a partir das partes em src/app/ (na ordem dos números do nome).
// As partes são o corpo de uma única função (compartilham as mesmas variáveis);
// aqui elas ganham o recuo e o (() => { … })() em volta, e o Prettier formata o resultado.
// Rodar: npm run build:app  (depois de mexer em qualquer arquivo de src/app/)
const fs = require("fs");
const path = require("path");
const prettier = require("prettier");

const root = path.join(__dirname, "..");
const dir = path.join(root, "src", "app");

(async () => {
  const header = fs.readFileSync(path.join(dir, "_header.txt"), "utf8");
  const parts = fs
    .readdirSync(dir)
    .filter((f) => /^\d+[a-z]?-.*\.js$/.test(f))
    .sort()
    .map((f) =>
      fs
        .readFileSync(path.join(dir, f), "utf8")
        .replace(/\n+$/, "")
        .split("\n")
        .map((l) => (l ? "  " + l : l))
        .join("\n"),
    );
  const src = `${header}(() => {\n${parts.join("\n\n")}\n})();\n`;
  const out = await prettier.format(src, {
    filepath: path.join(root, "app.js"),
  });
  fs.writeFileSync(path.join(root, "app.js"), out);
  console.log(
    "app.js",
    out.split("\n").length,
    "linhas de",
    parts.length,
    "partes",
  );
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
