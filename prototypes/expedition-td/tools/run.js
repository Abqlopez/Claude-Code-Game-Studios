// PROTOTYPE - NOT FOR PRODUCTION
// Runs a built page without a browser. load(html, {seed}) gives { run(code), draws() }.
const vm = require('vm');
function load(html, query = '') {
  let hash = 0, count = 0;
  const note = s => { count++; for (let i = 0; i < s.length; i++) hash = (Math.imul(hash, 31) + s.charCodeAt(i)) | 0; };
  const grad = { addColorStop() {} }, store = new Map();
  const pen = () => new Proxy({}, {
    get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: String(s).length * 8 }) : /^create/.test(k) ? () => grad : (...a) => note(k + a.map(v => typeof v === 'object' ? '' : v).join()),
    set: (t, k, v) => { t[k] = v; note(k + v); return true; } });
  const el = () => { const p = pen(), kids = []; return { kids, blur() {}, set textContent(v) { kids.length = 0; }, style: {}, getContext: () => p, addEventListener() {}, appendChild: k => kids.push(k), getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }), click() {}, remove() {} }; };
  const canvas = el(); let now = 0;
  const box = { console, URLSearchParams, location: { search: '?manual=1&' + query }, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, performance: { now: () => now },
    addEventListener() {}, requestAnimationFrame() {}, setInterval() {}, document: { getElementById: () => canvas, createElement: el, visibilityState: 'visible', body: { appendChild() {} } },
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } };
  box.window = box; vm.createContext(box);
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(m[1], box);
  return { run: code => vm.runInContext(code, box), draws: () => `${count}:${hash}`, store };
}
module.exports = { load };
