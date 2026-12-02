#!/usr/bin/env node
// Lisää reseptille kuvan: kääntää EXIF-orientaation mukaan, poistaa metatiedot (myös GPS:n),
// rajaa 4:3-kuvasuhteeseen keskeltä, pienentää enintään 1600 × 1200 px:iin ja tallentaa WebP:nä.
//
// Käyttö: npm run image:add -- <lähdekuva> <slug>
// Esim.:  npm run image:add -- content/inbox/IMG_1234.HEIC korvapuustit
//
// Jos lähdekuva on content/inbox/-kansiossa, se poistetaan onnistuneen käsittelyn jälkeen.
import { mkdirSync, readFileSync, rmSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { IMAGES_DIR, INBOX_DIR, SLUG_PATTERN, ROOT } from './lib/content.mjs';

export const MAX_WIDTH = 1600;
export const MAX_HEIGHT = 1200;
export const MAX_BYTES = 400 * 1024;
const QUALITIES = [80, 70, 60, 50];
const SUPPORTED = ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.avif'];

async function decodeHeic(buffer) {
  const { default: decode } = await import('heic-decode');
  const { width, height, data } = await decode({ buffer });
  return sharp(Buffer.from(data), { raw: { width, height, channels: 4 } });
}

/** Avaa kuvan sharpilla. HEIC-kuville (iPhone) käytetään erillistä dekooderia. */
async function open(file) {
  const buffer = readFileSync(file);
  try {
    const img = sharp(buffer);
    await img.metadata();
    // Pakotetaan dekoodaus, jotta tukematon HEIC-koodekki huomataan tässä.
    await img.clone().resize(8).toBuffer();
    return img;
  } catch (err) {
    if (/\.hei[cf]$/i.test(file)) return decodeHeic(buffer);
    throw err;
  }
}

/** Käsittelee kuvan ja palauttaa WebP-puskurin sekä mitat. */
export async function processImage(file) {
  const input = await open(file);
  // rotate() ilman parametreja kääntää EXIF-orientaation mukaan.
  // Välivaihe raakapikseleinä, jotta kuvaa ei pakata häviöllisesti kahteen kertaan.
  const { data: oriented, info } = await input.rotate().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  // Rajaus 4:3-kuvasuhteeseen keskeltä.
  let cropW = width;
  let cropH = Math.round((width * 3) / 4);
  if (cropH > height) {
    cropH = height;
    cropW = Math.round((height * 4) / 3);
  }
  const left = Math.floor((width - cropW) / 2);
  const top = Math.floor((height - cropH) / 2);

  const pipeline = sharp(oriented, { raw: { width, height, channels } })
    .extract({ left, top, width: cropW, height: cropH })
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: 'inside', withoutEnlargement: true });

  // sharp ei kopioi metatietoja (EXIF, GPS, ICC) ulostuloon, ellei sitä erikseen pyydetä.
  // Laskee laatua, kunnes kuva mahtuu 400 kt:hen (tavallisesti jo laatu 80 riittää).
  for (const quality of QUALITIES) {
    const result = await pipeline.clone().webp({ quality }).toBuffer({ resolveWithObject: true });
    if (result.data.length <= MAX_BYTES || quality === QUALITIES.at(-1)) return { ...result, quality };
  }
  throw new Error('kuvan pakkaus epäonnistui');
}

async function main() {
  const [source, slug] = process.argv.slice(2);
  if (!source || !slug) {
    console.error('Käyttö: npm run image:add -- <lähdekuva> <slug>');
    process.exit(1);
  }
  const sourcePath = path.resolve(source);
  if (!existsSync(sourcePath)) {
    console.error(`Kuvaa ei löytynyt: ${source}`);
    process.exit(1);
  }
  if (!SLUG_PATTERN.test(slug)) {
    console.error(`Slug "${slug}" ei kelpaa: käytä pieniä kirjaimia a–z, numeroita ja väliviivoja (esim. mummon-lihapullat).`);
    process.exit(1);
  }
  if (!SUPPORTED.includes(path.extname(sourcePath).toLowerCase())) {
    console.error(`Tiedostomuotoa ${path.extname(sourcePath)} ei tueta. Tuetut: ${SUPPORTED.join(', ')}`);
    process.exit(1);
  }

  let result;
  try {
    result = await processImage(sourcePath);
  } catch (err) {
    console.error(`Kuvan käsittely epäonnistui (${source}): ${err.message}`);
    process.exit(1);
  }

  mkdirSync(IMAGES_DIR, { recursive: true });
  const target = path.join(IMAGES_DIR, `${slug}.webp`);
  writeFileSync(target, result.data);
  const kb = Math.round(statSync(target).size / 1024);
  const rel = path.relative(ROOT, target);
  console.log(`Tallennettu ${rel} (${result.info.width} × ${result.info.height} px, ${kb} kt, laatu ${result.quality}).`);
  if (statSync(target).size > MAX_BYTES) {
    console.warn(`Varoitus: kuva on yli 400 kt, linttaus hylkää sen. Kokeile toista kuvaa.`);
  }
  console.log(`Lisää reseptiin: image: ./images/${slug}.webp  ja kuvaava imageAlt.`);

  if (path.dirname(sourcePath) === INBOX_DIR) {
    rmSync(sourcePath);
    console.log(`Lähdekuva poistettu inboxista: ${path.relative(ROOT, sourcePath)}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
