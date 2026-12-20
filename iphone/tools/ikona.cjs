// Ikona e Lëvizit për iPhone (1024 × 1024, pa tejdukshmëri): shigjeta «↗» e PC-së mbi portokalli.
// Xhirohet me electron.exe e kompjuterit: kompjuteri\node_modules\electron\dist\electron.exe iphone\tools\ikona.cjs
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, width: 1024, height: 1024, useContentSize: true, webPreferences: { offscreen: true } });
  w.webContents.setZoomFactor(1);
  const html = `<html><body style="margin:0;width:1024px;height:1024px;background:#ff7a50;display:grid;place-items:center;overflow:hidden">
    <svg width="620" height="620" viewBox="0 0 100 100"><g fill="none" stroke="#1a0d07" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22 78 L76 24"/><path d="M38 22 H78 V62"/></g></svg></body></html>`;
  await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  await new Promise((r) => setTimeout(r, 400));
  const img = (await w.webContents.capturePage()).resize({ width: 1024, height: 1024 });
  const dalja = path.join(__dirname, '..', 'assets', 'icon.png');
  fs.writeFileSync(dalja, img.toPNG());
  console.log('ikona:', dalja, img.getSize());
  app.quit();
});
