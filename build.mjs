import { build } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
const str = (p) => read(p, "utf8"),
  asset = (p) => read("media/" + p).toString("base64");
const src = str("app.tsx").replace(
  /"(dc3e|50a5|4c6f)"/g,
  (_, p) => "'data:image/jpeg;base64," + asset(p + ".jpg") + "'",
);
const js = (
  await build({
    stdin: { contents: src, resolveDir: process.cwd(), loader: "tsx" },
    bundle: true,
    write: false,
    minify: true,
    legalComments: "inline",
    target: "es2020",
  })
).outputFiles[0].text;
mkdirSync("dist", { recursive: true });
write(
  "dist/index.html",
  str("shell.html")
    .replace("FILE_FONT", asset("m.woff2"))
    .replace("EXTRACSS", str("extra.css"))
    .replace("ENTRY", () => js.replace(/<\/script/gi, "<\\/script")) +
    "<!--" +
    str("OFL.txt") +
    "-->",
);
