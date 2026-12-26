/** Stops the build when a photo can't be used, or would reveal where it was taken. */
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import exifr from 'exifr';
import sharp from 'sharp';

const FOLDER = 'src/content/games/photos';

/** Returns a plain message about what is wrong, or null when the photo is fine. */
export async function checkPhoto(path: string): Promise<string | null> {
  const name = basename(path);
  const file = readFileSync(path);

  if (/\.hei[cf]$/i.test(name) || /^ftyp(hei|hev|mif1|msf1)/.test(file.toString('latin1', 4, 12))) {
    return `${name} is an iPhone HEIC photo, which browsers can't show. Save it as JPG and upload that instead.`;
  }
  const format = await sharp(file).metadata().then(m => m.format, () => null);
  if (!format || !['jpeg', 'png', 'webp'].includes(format)) {
    return `${name} doesn't look like a photo. Upload a JPG, PNG or WebP.`;
  }
  const gps = await exifr.gps(file).catch(() => undefined);
  if (gps) {
    return `${name} contains the location where it was taken. Delete it from GitHub, then upload it again with location turned off. See "Add a photo" in the README.`;
  }
  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const photos = readdirSync(FOLDER).filter(f => !f.startsWith('.'));
  const problems = (await Promise.all(photos.map(f => checkPhoto(join(FOLDER, f))))).filter(p => p !== null);
  if (problems.length > 0) {
    console.error(`\nThe site was not updated because of a photo:\n\n${problems.map(p => `  - ${p}`).join('\n')}\n`);
    process.exit(1);
  }
  console.log(`Checked ${photos.length} photos.`);
}
