// Bip-et dhe dridhja e lojtarit. Bip-et janë WAV të bëra nga tools/bipet.mjs (si tonet e PC-së);
// dridhja me Vibration të React Native-it (expo-haptics s'është në cache).
import { Vibration } from 'react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const BURIMET = {
  numero: require('../assets/bipet/numero.wav'),
  fillo: require('../assets/bipet/fillo.wav'),
  pushim: require('../assets/bipet/pushim.wav'),
  ana: require('../assets/bipet/ana.wav'),
  fund: require('../assets/bipet/fund.wav'),
};

let lojtaret = null;
let gati = false;
function pergatit() {
  if (lojtaret) return;
  lojtaret = {};
  // Bip-et dëgjohen edhe me çelësin e heshtjes, dhe NUK e ndalin muzikën (p.sh. Muzika): përzihen me të.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false, allowsRecording: false })
    .catch(() => {})
    .finally(() => { gati = true; });
  for (const [k, b] of Object.entries(BURIMET)) {
    try { lojtaret[k] = createAudioPlayer(b); } catch { /* pa zë: mbetet dridhja */ }
  }
}

function luaj(k) {
  pergatit();
  const p = lojtaret[k];
  if (!p || !gati) return;
  try { p.seekTo(0); p.play(); } catch { /* */ }
}

export const zeri = {
  pergatit,
  numero: () => luaj('numero'),
  fillo: () => { luaj('fillo'); Vibration.vibrate(); },
  pushim: () => { luaj('pushim'); Vibration.vibrate(); },
  ana: () => { luaj('ana'); Vibration.vibrate(); },
  fund: () => { luaj('fund'); Vibration.vibrate([0, 300, 150, 300]); },
};
