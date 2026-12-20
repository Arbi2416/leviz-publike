// Zëvendësuesit, vetëm kur mungojnë (si te Bollëku).
//
// `crypto.getRandomValues`: kriptografia.js e merr rastësinë nga platforma, s'e prodhon vetë.
// React Native (Hermes) s'e ka gjithmonë; expo-crypto e jep nga burimi i iOS-it (SecRandomCopyBytes).
// Pa të, lidhja me kompjuterin dështon me «s'ka burim të rastësisë»: më mirë kështu se një rastësi e dobët.
import { getRandomValues } from 'expo-crypto';

if (typeof globalThis.crypto !== 'object' || globalThis.crypto === null) globalThis.crypto = {};
if (typeof globalThis.crypto.getRandomValues !== 'function') {
  globalThis.crypto.getRandomValues = (a) => getRandomValues(a);
}
