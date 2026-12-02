import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterAll, describe, expect, it } from 'vitest';
import { processImage } from '../scripts/add-image.mjs';

const dir = mkdtempSync(path.join(tmpdir(), 'reseptit-img-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function makeJpeg(name: string, width: number, height: number, withExif = false) {
  const file = path.join(dir, name);
  let img = sharp({ create: { width, height, channels: 3, background: '#a63' } }).jpeg();
  if (withExif) {
    img = img.withMetadata({
      orientation: 6, // 90° käännös
      exif: { IFD0: { Make: 'TestiPuhelin' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '60/1 10/1 0/1' } },
    });
  }
  await img.toFile(file);
  return file;
}

describe('processImage', () => {
  it('rajaa 4:3-kuvasuhteeseen ja pienentää enintään 1600 × 1200', async () => {
    const { info, data } = await processImage(await makeJpeg('levea.jpg', 4000, 1500));
    expect(info.format).toBe('webp');
    expect([info.width, info.height]).toEqual([1600, 1200]);
    expect(data.length).toBeLessThanOrEqual(400 * 1024);
  });

  it('ei suurenna pientä kuvaa, mutta rajaa sen 4:3:ksi', async () => {
    const { info } = await processImage(await makeJpeg('pieni.jpg', 400, 400));
    expect([info.width, info.height]).toEqual([400, 300]);
  });

  it('lukee iPhonen HEIC-kuvan', async () => {
    const { info } = await processImage(path.resolve('tests/fixtures/images/pieni.heic'));
    expect([info.format, info.width, info.height]).toEqual(['webp', 400, 300]);
  });

  it('kääntää EXIF-orientaation mukaan ja poistaa metatiedot', async () => {
    // 2000 × 1200 orientaatiolla 6 näkyy pystykuvana 1200 × 2000. Käännön jälkeen 4:3-rajaus
    // tuottaa 1200 × 900. Ilman kääntöä tulos olisi 1600 × 1200.
    const { data } = await processImage(await makeJpeg('exif.jpg', 2000, 1200, true));
    const meta = await sharp(data).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 900]);
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
  });
});
