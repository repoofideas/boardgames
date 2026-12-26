/** Makes a printable QR code: npm run qr -- https://example.com */
import { mkdirSync } from 'node:fs';
import QRCode from 'qrcode';

const address = process.argv[2];
if (!address || !URL.canParse(address) || !address.startsWith('https://')) {
  console.error('Give the full address of the site, such as: npm run qr -- https://yourname.github.io/boardgames/');
  process.exit(1);
}
mkdirSync('qr', { recursive: true });
const options = { errorCorrectionLevel: 'M', margin: 4 } as const;
await QRCode.toFile('qr/board-games.svg', address, options);
await QRCode.toFile('qr/board-games.png', address, { ...options, width: 1200 });
console.log(`Made qr/board-games.svg and qr/board-games.png for ${address}`);
