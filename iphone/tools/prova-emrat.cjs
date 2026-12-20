// Gjen (1) emrat që përdoren pa u deklaruar dhe (2) importet me emër që skedari i synuar s'i eksporton.
// Metro-ja s'i kap: (1) → ReferenceError dhe Lëviz mbyllet; (2) → undefined pa zë. Ide nga Muzika; pa shkarkim.
// node tools/prova-emrat-pa-deklaruar.cjs
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');
const traverse = require('@babel/traverse').default;

const GLOBALET = new Set([
  'undefined', 'NaN', 'Infinity', 'globalThis', 'console', 'Math', 'JSON', 'Date', 'Number', 'String',
  'Boolean', 'Object', 'Array', 'Promise', 'Error', 'TypeError', 'RangeError', 'Symbol', 'Map', 'Set',
  'WeakMap', 'WeakSet', 'RegExp', 'Uint8Array', 'Uint16Array', 'Uint32Array', 'Int8Array', 'Int16Array',
  'Int32Array', 'Float32Array', 'Float64Array', 'ArrayBuffer', 'DataView', 'BigInt', 'parseInt',
  'parseFloat', 'isNaN', 'isFinite', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
  'requestAnimationFrame', 'cancelAnimationFrame', 'fetch', 'TextDecoder', 'TextEncoder', 'encodeURIComponent',
  'decodeURIComponent', 'encodeURI', 'decodeURI', 'require', 'module', 'exports', 'process', 'global',
  'queueMicrotask', 'AbortController', 'Intl', 'Reflect', 'Proxy', 'escape', 'unescape', 'btoa', 'atob',
  'arguments', 'URL', 'URLSearchParams', 'Buffer', '__dirname', '__filename', 'performance', 'crypto',
  'setImmediate', 'clearImmediate', 'Blob', 'FormData', 'Headers', 'Response', 'Request', 'navigator',
  'HermesInternal', '__DEV__', 'AggregateError', 'SharedArrayBuffer', 'Atomics', 'WeakRef',
  'FinalizationRegistry', 'structuredClone', 'BigInt64Array', 'BigUint64Array', 'Uint8ClampedArray',
  'EvalError', 'SyntaxError', 'ReferenceError', 'URIError', 'Function', 'eval', 'alert', 'window', 'document',
  // shfletuesi (PC: Electron)
  'AudioContext', 'webkitAudioContext', 'Audio', 'Image', 'localStorage', 'getComputedStyle', 'ResizeObserver', 'confirm', 'location', 'Event', 'KeyboardEvent', 'HTMLElement',
]);

function skedaret(dir, dalje = []) {
  if (!fs.existsSync(dir)) return dalje; // depoja publike mund të mos e ketë kompjuteri/
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== 'prova') skedaret(p, dalje); }
    else if (/\.(m?js|cjs|jsx)$/.test(e.name)) dalje.push(p);
  }
  return dalje;
}

const rrenja = path.join(__dirname, '..');
const lista = [
  ...skedaret(path.join(rrenja, 'src')),
  path.join(rrenja, 'App.js'),
  ...skedaret(path.join(rrenja, '..', 'perbashket')),
  ...skedaret(path.join(rrenja, '..', 'kompjuteri', 'src')),
  path.join(rrenja, '..', 'kompjuteri', 'iphone.mjs'),
].filter((f) => fs.existsSync(f));
let gabime = 0;
const asteT = new Map();
function lexo(f) {
  if (asteT.has(f)) return asteT.get(f);
  let ast = null;
  try {
    ast = babel.parseSync(fs.readFileSync(f, 'utf8'), { filename: f, babelrc: false, configFile: false, sourceType: 'module', parserOpts: { plugins: ['jsx'] } });
  } catch { ast = null; }
  asteT.set(f, ast);
  return ast;
}
// Eksportet me emër të një skedari (ndjek `export * from` dhe `export { x } from`).
function eksportet(f, pare = new Set()) {
  if (pare.has(f)) return new Set();
  pare.add(f);
  const ast = lexo(f);
  const dalje = new Set();
  if (!ast) return dalje;
  for (const n of ast.program.body) {
    if (n.type === 'ExportNamedDeclaration') {
      if (n.declaration?.declarations) n.declaration.declarations.forEach((d) => d.id.type === 'Identifier' && dalje.add(d.id.name));
      else if (n.declaration?.id) dalje.add(n.declaration.id.name);
      n.specifiers.forEach((x) => dalje.add(x.exported.name));
    } else if (n.type === 'ExportDefaultDeclaration') dalje.add('default');
    else if (n.type === 'ExportAllDeclaration') {
      const t = zgjidh(f, n.source.value);
      if (t) eksportet(t, pare).forEach((x) => x !== 'default' && dalje.add(x));
    }
  }
  return dalje;
}
function zgjidh(nga, burimi) {
  if (!burimi.startsWith('.')) return null;
  const b = path.resolve(path.dirname(nga), burimi);
  for (const p of [b, b + '.js', b + '.mjs', b + '.jsx', path.join(b, 'index.js')]) if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  return 'mungon';
}
for (const f of lista) {
  const a = lexo(f);
  if (a) {
    for (const n of a.program.body) {
      if (n.type !== 'ImportDeclaration' && !(n.type === 'ExportNamedDeclaration' && n.source)) continue;
      const t = zgjidh(f, n.source.value);
      if (!t) continue;
      if (t === 'mungon') { console.log('✗', path.relative(rrenja, f), 'importon skedar që s\'ekziston:', n.source.value); gabime++; continue; }
      // Asete (figura, zëra): bundler-i jep vetëm «default», adresën e skedarit.
      if (!/\.(m?js|jsx)$/.test(t)) continue;
      const ka = eksportet(t);
      for (const x of n.specifiers) {
        const emri = x.type === 'ImportDefaultSpecifier' ? 'default' : x.type === 'ImportSpecifier' ? (x.imported.name ?? x.imported.value) : x.type === 'ExportSpecifier' ? x.local.name : null;
        if (emri && !ka.has(emri)) { console.log('✗', path.relative(rrenja, f) + ':' + x.loc.start.line, `«${emri}» s'eksportohet nga`, n.source.value); gabime++; }
      }
    }
  }
}
for (const f of lista) {
  const kodi = fs.readFileSync(f, 'utf8');
  let ast;
  try {
    ast = babel.parseSync(kodi, { filename: f, babelrc: false, configFile: false, sourceType: 'module',
      parserOpts: { plugins: ['jsx'] } });
  } catch (e) { console.log('✗ s’lexohet', path.relative(rrenja, f), e.message); gabime++; continue; }
  const pare = new Set();
  traverse(ast, {
    'Identifier|JSXIdentifier'(p) {
      if (!p.isReferencedIdentifier()) return;
      const emri = p.node.name;
      if (p.scope.hasBinding(emri, true) || GLOBALET.has(emri)) return;
      if (p.parentPath.isJSXMemberExpression() || p.isJSXIdentifier() && /^[a-z]/.test(emri)) return;
      const k = emri + ':' + p.node.loc.start.line;
      if (pare.has(k)) return;
      pare.add(k);
      console.log('✗', path.relative(rrenja, f) + ':' + p.node.loc.start.line, emri);
      gabime++;
    },
  });
}
console.log(gabime ? gabime + ' emra pa u deklaruar' : 'asnjë emër pa u deklaruar (' + lista.length + ' skedarë)');
process.exit(gabime ? 1 : 0);
