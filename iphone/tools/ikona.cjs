// Ikona e Lëvizit: figura e AB-së (krijuar me ChatGPT, mokapi 9 «G»), e bardhë mbi të zezë.
// Burimi: iphone/tools/ikona-burim.jpg (500 px). Këtu figura qendërzohet, zmadhohet që të mbushë ikonën,
// dhe skajet pastrohen (kurbë e fortë kontrasti), që ikona 1024 px të dalë e mprehtë.
// Del: iphone/assets/icon.png (1024, pa tejdukshmëri) + kompjuteri/build/ikona.png (256) + ikona.ico (16–256).
// Xhirohet me electron.exe e kompjuterit: kompjuteri\node_modules\electron\dist\electron.exe iphone\tools\ikona.cjs
const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const RRENJA = path.join(__dirname, '..', '..');
const burimi = fs.readFileSync(path.join(__dirname, 'ikona-burim.jpg')).toString('base64');

// Sa e mbush figura ikonën (pjesa më e gjatë e figurës / ana e ikonës).
const MBUSHJA = 0.7;

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, width: 200, height: 200, webPreferences: { offscreen: true } });
  await w.loadURL('data:text/html,<html></html>');
  const madhesite = [1024, 256, 128, 64, 48, 32, 24, 16];
  const pngt = await w.webContents.executeJavaScript(`(async () => {
    const img = new Image(); img.src = 'data:image/jpeg;base64,${burimi}'; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    const c0 = document.createElement('canvas'); c0.width = W; c0.height = H;
    const x0 = c0.getContext('2d'); x0.drawImage(img, 0, 0);
    const d0 = x0.getImageData(0, 0, W, H).data;
    // Kufijtë e figurës: pikselat e ndritshëm.
    let a = W, b = H, c = 0, d = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (d0[(y * W + x) * 4] > 110) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
    }
    const cx = (a + c) / 2, cy = (b + d) / 2, ana = Math.max(c - a, d - b) / ${MBUSHJA};
    const vizato = (m) => {
      const k = document.createElement('canvas'); k.width = m; k.height = m;
      const g = k.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, m, m);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(img, cx - ana / 2, cy - ana / 2, ana, ana, 0, 0, m, m);
      // Skajet: zbutja e JPEG-ut hiqet me një kurbë të fortë; mbetet vetëm i bardhë/i zi me skaj të lëmuar.
      const id = g.getImageData(0, 0, m, m), p = id.data;
      const fort = m >= 128 ? 9 : 5;
      for (let i = 0; i < p.length; i += 4) {
        const l = (p[i] + p[i + 1] + p[i + 2]) / 765;
        const v = 1 / (1 + Math.exp(-fort * 2 * (l - 0.5)));
        const n = Math.round(255 * Math.min(1, Math.max(0, (v - 0.0067) / 0.9866)));
        p[i] = p[i + 1] = p[i + 2] = n; p[i + 3] = 255;
      }
      g.putImageData(id, 0, 0);
      return k.toDataURL('image/png');
    };
    return { kufijte: [a, b, c, d], pngt: ${JSON.stringify(madhesite)}.map(vizato) };
  })()`);
  console.log('figura te burimi:', pngt.kufijte.join(', '));
  const buf = pngt.pngt.map((u) => nativeImage.createFromDataURL(u).toPNG());

  const iphone = path.join(RRENJA, 'iphone', 'assets', 'icon.png');
  fs.writeFileSync(iphone, buf[0]);
  const dosjaPC = path.join(RRENJA, 'kompjuteri', 'build');
  fs.mkdirSync(dosjaPC, { recursive: true });
  fs.writeFileSync(path.join(dosjaPC, 'ikona.png'), buf[1]);

  // ICO me PNG brenda (Windows Vista e më vonë): 256, 128, 64, 48, 32, 24, 16.
  const pjeset = madhesite.slice(1).map((m, i) => [m, buf[i + 1]]);
  const koka = Buffer.alloc(6 + 16 * pjeset.length);
  koka.writeUInt16LE(0, 0); koka.writeUInt16LE(1, 2); koka.writeUInt16LE(pjeset.length, 4);
  let zhvendosja = koka.length;
  pjeset.forEach(([m, png], i) => {
    const o = 6 + 16 * i;
    koka.writeUInt8(m >= 256 ? 0 : m, o); koka.writeUInt8(m >= 256 ? 0 : m, o + 1);
    koka.writeUInt16LE(1, o + 4); koka.writeUInt16LE(32, o + 6);
    koka.writeUInt32LE(png.length, o + 8); koka.writeUInt32LE(zhvendosja, o + 12);
    zhvendosja += png.length;
  });
  fs.writeFileSync(path.join(dosjaPC, 'ikona.ico'), Buffer.concat([koka, ...pjeset.map((x) => x[1])]));
  console.log('ikona:', iphone, '+ kompjuteri/build/ikona.png, ikona.ico');
  app.quit();
});
