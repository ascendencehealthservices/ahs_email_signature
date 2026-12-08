/**
 * Renders the official Ascendence symbol SVG (brand/ascendence-symbol.svg)
 * into transparent PNGs for use in email signatures.
 *
 * The artwork is rasterised as-is. The only change is trimming the fully
 * transparent margin around the symbol so it aligns cleanly in the signature.
 *
 * Usage: node scripts/generate-logo-png.mjs [version]
 *   version defaults to "v1" and produces:
 *     public/images/ascendence-email-symbol-<version>.png      (email asset, 3x display size)
 *     public/images/ascendence-symbol-hires-<version>.png      (high-resolution master)
 *
 * Never overwrite a version that has already been published: existing
 * employee signatures reference those URLs directly.
 */
import sharp from "sharp";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = process.argv[2] ?? "v1";
const source = path.join(root, "brand", "ascendence-symbol.svg");
const emailOut = path.join(root, "public", "images", `ascendence-email-symbol-${version}.png`);
const masterOut = path.join(root, "public", "images", `ascendence-symbol-hires-${version}.png`);

// Must match SIGNATURE_LOGO.width in src/config/brand.ts; the PNG is rendered at 3x.
const DISPLAY_WIDTH = 72;
const SCALE = 3;

for (const out of [emailOut, masterOut]) {
  if (existsSync(out) && !process.argv.includes("--force")) {
    console.error(`Refusing to overwrite ${path.relative(root, out)} (already published). Use a new version.`);
    process.exit(1);
  }
}

// Rasterise at high density, then trim the transparent margin.
const master = await sharp(source, { density: 600 })
  .png()
  .trim({ threshold: 0 })
  .toBuffer({ resolveWithObject: true });

await sharp(master.data).png({ compressionLevel: 9 }).toFile(masterOut);

await sharp(master.data)
  .resize({ width: DISPLAY_WIDTH * SCALE, kernel: "lanczos3" })
  .png({ compressionLevel: 9, palette: false })
  .toFile(emailOut);

const meta = await sharp(emailOut).metadata();
console.log(`master: ${master.info.width}x${master.info.height}`);
console.log(`email:  ${meta.width}x${meta.height} -> display ${DISPLAY_WIDTH}x${Math.round((meta.height / meta.width) * DISPLAY_WIDTH)}`);
