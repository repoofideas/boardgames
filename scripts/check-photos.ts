/** Stops the build when a photo can't be used, or would reveal where it was taken. */
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import exifr from 'exifr';
import sharp, { type Metadata } from 'sharp';

const FOLDER = 'src/content/games';

/** Every upload among the games, since a photo in the wrong folder is just as public. */
export function findPhotos(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter(f => f.isFile() && !f.name.startsWith('.') && !/\.(ya?ml|txt)$/i.test(f.name))
    .map(f => join(f.parentPath, f.name));
}

/** Reads the hidden details through sharp, which finds them in JPG, PNG and WebP alike. If they can't be read, assume the worst. */
async function hasLocation({ exif, xmp }: Metadata): Promise<boolean> {
  if (xmp && /GPSL(atitude|ongitude)/.test(xmp.toString('utf8'))) return true;
  if (!exif) return false;
  const tiff = exif.toString('latin1', 0, 4) === 'Exif' ? exif.subarray(6) : exif;
  return exifr.gps(tiff).then(gps => gps !== undefined, () => true);
}

/** Returns a plain message about what is wrong, or null when the photo is fine. */
export async function checkPhoto(path: string): Promise<string | null> {
  const name = basename(path);
  const file = readFileSync(path);

  if (/\.hei[cf]$/i.test(name) || /^ftyp(hei|hev|mif1|msf1)/.test(file.toString('latin1', 4, 12))) {
    return `${name} is an iPhone HEIC photo, which browsers can't show. Save it as JPG and upload that instead.`;
  }
  const details = await sharp(file).metadata().catch(() => null);
  const format = details?.format;
  if (!details || !format || !['jpeg', 'png', 'webp'].includes(format)) {
    return `${name} doesn't look like a photo. Upload a JPG, PNG or WebP.`;
  }
  if (await hasLocation(details)) {
    return `${name} contains the location where it was taken. Delete it from GitHub, then upload it again with location turned off. See "Add a photo" in the README.`;
  }
  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const photos = findPhotos(FOLDER);
  const problems = (await Promise.all(photos.map(f => checkPhoto(f)))).filter(p => p !== null);
  if (problems.length > 0) {
    console.error(`\nThe site was not updated because of a photo:\n\n${problems.map(p => `  - ${p}`).join('\n')}\n`);
    process.exit(1);
  }
  console.log(`Checked ${photos.length} photos.`);
}
