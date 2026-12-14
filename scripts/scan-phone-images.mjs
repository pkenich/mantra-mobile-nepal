/**
 * Scans public/phones for licensed product photos and writes src/lib/catalogue/images.json.
 *
 *   public/phones/<product-slug>/<finish-id>-back.webp   (required for a finish to use photos)
 *   public/phones/<product-slug>/<finish-id>-front.webp  (optional: the 360 view's front face)
 *
 * Photos should be cut out on a transparent background, upright, cropped tight to the phone,
 * at least 1200 px tall. PNG, WebP and AVIF work. Run: npm run images
 */
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "public", "phones");
const out = path.join(root, "src", "lib", "catalogue", "images.json");
const re = /^([a-z0-9-]+)-(back|front)\.(webp|png|avif|jpe?g)$/;

const manifest = {};
for (const slug of (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  for (const file of (await readdir(path.join(dir, slug))).sort()) {
    const m = file.match(re);
    if (!m) {
      console.warn(`skipped ${slug}/${file} (expected <finish-id>-back.webp or -front.webp)`);
      continue;
    }
    const [, finishId, side] = m;
    const { width, height } = await sharp(path.join(dir, slug, file)).metadata();
    ((manifest[slug] ??= {})[finishId] ??= {})[side] = { src: `/phones/${slug}/${file}`, w: width, h: height };
  }
}
await writeFile(out, JSON.stringify(manifest, null, 2) + "\n");
const n = Object.values(manifest).reduce((a, f) => a + Object.keys(f).length, 0);
console.log(`images.json: ${n} finishes with photos across ${Object.keys(manifest).length} products`);
