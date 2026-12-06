/**
 * Render public/og.png (1200×630) from the hero screenshots, the logo, and
 * the approved Thai copy. Chrome shapes Noto Sans Thai / Outfit, so vowel and
 * tone marks sit correctly. Re-run with: node scripts/render-og.mjs
 *
 * Fonts in scripts/og/fonts are SIL Open Font License (see the OFL-*.txt files).
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ogDir = path.join(root, "scripts", "og");
const outPath = path.join(root, "public", "og.png");
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";

function fileUrl(p) {
  return "file://" + path.resolve(p).split(path.sep).map(encodeURIComponent).join("/");
}

async function render(htmlPath, pngPath) {
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    "--window-size=1200,630",
    "--default-background-color=00000000",
    "--allow-file-access-from-files",
    "--virtual-time-budget=8000",
    "--timeout=15000",
    "--run-all-compositor-stages-before-draw",
    `--screenshot=${pngPath}`,
    fileUrl(htmlPath),
  ];
  await new Promise((resolve, reject) => {
    const child = spawn(chrome, args, { stdio: ["ignore", "inherit", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`chrome exited ${code}`))));
  });
}

function fitPng(src, dest) {
  const py = `
import sys
from PIL import Image
src, dest = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
if im.size != (1200, 630):
    im = im.resize((1200, 630), Image.Resampling.LANCZOS)
im.save(dest, "PNG", optimize=True)
print(im.size[0], im.size[1])
`;
  const result = spawnSync("python3", ["-c", py, src, dest], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || "Pillow is required to resize the screenshot (pip install pillow)");
  }
  return result.stdout.trim();
}

const template = await readFile(path.join(ogDir, "template.html"), "utf8");
const html = template
  .replaceAll("__OUTFIT__", fileUrl(path.join(ogDir, "fonts", "Outfit[wght].ttf")))
  .replaceAll("__NOTO__", fileUrl(path.join(ogDir, "fonts", "NotoSansThai[wdth,wght].ttf")))
  .replaceAll("__LOGO__", fileUrl(path.join(root, "public", "brand", "FINQUETT-logo.svg")))
  .replaceAll("__DESK__", fileUrl(path.join(root, "public", "landing", "hero-desktop.png")))
  .replaceAll("__PHONE__", fileUrl(path.join(root, "public", "landing", "hero-phone.png")));

const work = await mkdir(path.join(tmpdir(), "finquett-og"), { recursive: true }).then(() => path.join(tmpdir(), "finquett-og"));
const htmlPath = path.join(work, "og.html");
const shotPath = path.join(work, "shot.png");
await writeFile(htmlPath, html);

await render(htmlPath, shotPath);
const size = fitPng(shotPath, outPath);
const { statSync } = await import("node:fs");
const bytes = statSync(outPath).size;
console.log(`wrote ${outPath} ${size} (${bytes} bytes)`);
if (bytes > 300 * 1024) {
  console.warn(`warning: og.png is ${bytes} bytes, above the 300KB target`);
}
