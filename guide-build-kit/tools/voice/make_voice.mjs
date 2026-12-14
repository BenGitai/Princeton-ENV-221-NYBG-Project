/* make_voice.mjs: records the read-aloud clips for nybg-guide with Kokoro, an open-source
   (Apache 2.0) text-to-speech model that runs on this computer. No account, no key.

   What it does
   1. Opens nybg-guide/index.html in jsdom, visits every stop and species page in each of the
      12 months (some lines name the current month) and collects every passage the read-aloud
      player can speak: the same [data-read] elements the player reads.
   2. Records one clip per unique passage, word for word, to nybg-guide/audio/voice/<key>.mp3.
      <key> is a hash of the passage's on-screen text (the same function as in
      nybg-guide/js/components/readAloud.js), so the player finds the clip from what is on the page.
   3. Writes nybg-guide/audio/voice-manifest.js (the list of clips) and deletes clips whose
      text is no longer on the site.

   Clips that already exist are kept, so after a content change only the new passages are recorded.

   Usage (from this folder, after `npm install`):
     node make_voice.mjs                 record what is missing
     node make_voice.mjs --texts-only    just list the passages (writes texts.json here)
     node make_voice.mjs --force         record everything again (after changing the voice)
     node make_voice.mjs --voice af_bella --speed 1.0
     node make_voice.mjs --only "garlic mustard"   record only passages containing this text (for a test)
   Kokoro's voices: https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '../../../nybg-guide');
const OUT_DIR = path.join(SITE, 'audio', 'voice');
const MANIFEST = path.join(SITE, 'audio', 'voice-manifest.js');

const args = process.argv.slice(2);
const flag = (name) => args.includes('--' + name);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : dflt; };
const VOICE = opt('voice', 'af_heart');
const SPEED = Number(opt('speed', '1'));
const MODEL = opt('model', 'onnx-community/Kokoro-82M-v1.0-ONNX');
const DTYPE = opt('dtype', 'fp32');
const DEVICE = opt('device', 'cpu');
const KBPS = Number(opt('kbps', '48'));
const ONLY = opt('only', '');

/* ---------- the clip key: keep identical to clipKey() in readAloud.js ---------- */
const norm = (text) => String(text).replace(/\s+/g, ' ').trim();
function clipKey(text) {
  const str = norm(text);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/* ---------- 1. collect the passages ---------- */
async function collectTexts() {
  const { JSDOM, ResourceLoader, VirtualConsole } = await import('jsdom');
  class LocalOnly extends ResourceLoader {
    fetch(url, options) { return url.startsWith('file:') ? super.fetch(url, options) : null; } // no web fonts
  }
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const texts = new Map(); // text -> number of pages it is on
  let pages = 0;
  for (let month = 1; month <= 12; month++) {
    const vc = new VirtualConsole();
    vc.on('jsdomError', (e) => { if (!/Could not parse CSS|Not implemented|voice-manifest\.js/.test(e.message)) console.warn('  page error:', e.message); });
    const dom = await JSDOM.fromFile(path.join(SITE, 'index.html'), {
      runScripts: 'dangerously', resources: new LocalOnly(), pretendToBeVisual: true, virtualConsole: vc,
      beforeParse(window) {
        // The page reads the month from new Date(): pin it. No network: the live counts stay as sourced.
        window.eval(`(function () {
          var Real = Date, fixed = new Real(2026, ${month - 1}, 15, 12).getTime();
          function Fake() { return arguments.length ? new (Function.prototype.bind.apply(Real, [null].concat([].slice.call(arguments))))() : new Real(fixed); }
          Fake.prototype = Real.prototype; Fake.now = function () { return fixed; }; Fake.parse = Real.parse; Fake.UTC = Real.UTC;
          Date = Fake;
          window.fetch = function () { return new Promise(function () {}); };
        })();`);
      },
    });
    const { window } = dom;
    await new Promise((r) => (window.document.readyState === 'complete' ? r() : window.addEventListener('load', r)));
    const NYBG = window.NYBG;
    if (!NYBG || !NYBG.data || !NYBG.router) throw new Error('nybg-guide did not start in jsdom');
    const species = Array.isArray(NYBG.data.species) ? NYBG.data.species.map((s) => s.id) : Object.keys(NYBG.data.species);
    const stops = (NYBG.data.tour.stops || []).map((s) => s.n != null ? s.n : s.number);
    const routes = stops.map((n) => '#/stop/' + n).concat(species.map((id) => '#/species/' + encodeURIComponent(id)));
    for (const route of routes) {
      window.location.hash = route;
      await tick();
      const doc = window.document;
      const player = doc.querySelector('.player');
      if (!player) { if (month === 1) console.warn('  no read-aloud player on', route); continue; }
      const root = player.closest('[data-read-root]') || doc.body;
      for (const el of root.querySelectorAll('[data-read]')) {
        if (player.contains(el) || el.querySelector('[data-read]') || el.closest('[hidden]')) continue;
        const t = norm(el.textContent);
        if (t) texts.set(t, (texts.get(t) || 0) + 1);
      }
      if (month === 1) pages++;
    }
    window.close();
    process.stdout.write(`\r  month ${month}/12: ${texts.size} passages`);
  }
  process.stdout.write('\n');
  return { texts, pages };
}

/* ---------- 2. what the voice is given ----------
   The words are the page's words. Only marks a voice cannot say are turned into the pause or word
   a person reading the page aloud would use. */
function speakable(text) {
  let t = norm(text);
  t = t.replace(/\[([^\]]*)\]/g, '$1');                         // [placeholder] -> placeholder
  t = t.replace(/\s*·\s*/g, ', ');                               // INVASIVE · native to Asia
  t = t.replace(/®|™/g, '').replace(/¼/g, ' one quarter ').replace(/½/g, ' one half ');
  t = t.replace(/(\d|quarter )\s*[–-]\s*(\d| one)/g, '$1 to $2');     // 3–10 feet
  t = t.replace(/(\d)[\s-]?cm\b/g, '$1 centimeters').replace(/(\d)[\s-]?mm\b/g, '$1 millimeters');
  t = t.replace(/([A-Za-z])–([A-Za-z])/g, '$1 to $2');           // April–May
  t = t.replace(/\s+[–—]\s+/g, ', ').replace(/[–—]/g, ', ');     // other dashes: a pause
  t = t.replace(/\s×\s/g, ' by ').replace(/×/g, '');             // hybrid sign
  t = t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  t = t.replace(/\bft\./g, 'feet').replace(/\bin\.(?=\s|$|\))/g, 'inches');
  t = t.replace(/\bNYBG\b/g, 'N Y B G').replace(/\bLH PRISM\b/g, 'L H Prism').replace(/\bNY State\b/g, 'New York State');
  t = t.replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim();
  return t;
}

/* Kokoro reads about 500 phonemes at a time: give it a few sentences per call. */
function chunks(text, max = 260) {
  const sentences = text.split(/(?<=[.!?;:])\s+(?=[^\s])/);
  const out = [];
  let cur = '';
  const push = (s) => { if (s.trim()) out.push(s.trim()); };
  for (let s of sentences) {
    while (s.length > max) { // one very long sentence: cut at a comma, else at a space
      let cut = s.lastIndexOf(', ', max);
      if (cut < max * 0.4) cut = s.lastIndexOf(' ', max);
      if (cut <= 0) cut = max;
      push(cur); cur = '';
      push(s.slice(0, cut + 1));
      s = s.slice(cut + 1).trim();
    }
    if (cur && (cur + ' ' + s).length > max) { push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s;
  }
  push(cur);
  return out;
}

/* ---------- 3. record ---------- */
function toMp3(lame, samples, rate) {
  const enc = new lame.Mp3Encoder(1, rate, KBPS);
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) { const v = Math.max(-1, Math.min(1, samples[i])); pcm[i] = v < 0 ? v * 32768 : v * 32767; }
  const parts = [];
  for (let i = 0; i < pcm.length; i += 1152) { const b = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (b.length) parts.push(Buffer.from(b)); }
  const end = enc.flush(); if (end.length) parts.push(Buffer.from(end));
  return Buffer.concat(parts);
}

/* Cut the silence the model leaves at both ends, so every clip starts at once and ends with the same pause. */
function trim(samples, rate) {
  const floor = 0.004, keep = Math.round(rate * 0.03);
  let a = 0, b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < floor) a++;
  while (b > a && Math.abs(samples[b]) < floor) b--;
  return samples.subarray(Math.max(0, a - keep), Math.min(samples.length, b + keep));
}

async function main() {
  console.log('Collecting the passages the player can read...');
  const { texts, pages } = await collectTexts();
  const list = [...texts.keys()];
  const byKey = new Map();
  for (const t of list) {
    const k = clipKey(t);
    if (byKey.has(k)) throw new Error(`hash collision between "${byKey.get(k)}" and "${t}"`);
    byKey.set(k, t);
  }
  const chars = list.reduce((n, t) => n + t.length, 0);
  console.log(`${pages} pages, ${list.length} unique passages, ${chars} characters`);
  fs.writeFileSync(path.join(HERE, 'texts.json'), JSON.stringify(list.map((t) => ({ key: clipKey(t), pages: texts.get(t), text: t, spoken: speakable(t) })), null, 1));
  if (flag('texts-only')) { console.log('Wrote texts.json'); return; }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const fileOf = (k) => path.join(OUT_DIR, k + '.mp3');
  const have = (k) => fs.existsSync(fileOf(k)) && fs.statSync(fileOf(k)).size > 0;
  let todo = [...byKey.keys()].filter((k) => flag('force') || !have(k));
  if (ONLY) todo = todo.filter((k) => byKey.get(k).toLowerCase().includes(ONLY.toLowerCase()));
  // The passages on the most pages first, so an interrupted run has already covered the most.
  todo.sort((a, b) => texts.get(byKey.get(b)) - texts.get(byKey.get(a)));
  console.log(`${todo.length} clips to record with Kokoro (${VOICE}, ${DTYPE}, ${DEVICE})`);

  if (todo.length) {
    const { KokoroTTS } = await import('kokoro-js');
    const lame = await import('@breezystack/lamejs');
    const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: DTYPE, device: DEVICE });
    const started = Date.now();
    let seconds = 0, done = 0;
    for (const k of todo) {
      const text = byKey.get(k);
      const spoken = speakable(text);
      const pieces = [];
      let rate = 24000;
      const bits = chunks(spoken);
      for (let i = 0; i < bits.length; i++) {
        const audio = await tts.generate(bits[i], { voice: VOICE, speed: SPEED });
        rate = audio.sampling_rate;
        pieces.push(trim(audio.audio, rate));
        // between sentences a breath; after the last, the pause before the next passage (longer after a heading)
        const last = i === bits.length - 1;
        const heading = last && bits.length === 1 && !/[.!?]$/.test(spoken);
        pieces.push(new Float32Array(Math.round(rate * (last ? (heading ? 0.5 : 0.4) : 0.28))));
      }
      const total = pieces.reduce((n, p) => n + p.length, 0);
      const samples = new Float32Array(total);
      let at = 0; for (const p of pieces) { samples.set(p, at); at += p.length; }
      const tmp = fileOf(k) + '.part';
      fs.writeFileSync(tmp, toMp3(lame, samples, rate));
      fs.renameSync(tmp, fileOf(k));
      seconds += total / rate; done++;
      if (done % 20 === 0 || done === todo.length) {
        const el = (Date.now() - started) / 1000;
        console.log(`  ${done}/${todo.length}  ${(seconds / 60).toFixed(1)} min of audio in ${(el / 60).toFixed(1)} min  (about ${Math.round((el / done) * (todo.length - done) / 60)} min left)`);
      }
    }
  }

  /* ---------- 4. manifest, and remove clips for text that is gone ---------- */
  let removed = 0;
  if (!ONLY) for (const f of fs.readdirSync(OUT_DIR)) {
    const k = f.replace(/\.mp3(\.part)?$/, '');
    if (!byKey.has(k) || f.endsWith('.part')) { fs.unlinkSync(path.join(OUT_DIR, f)); removed++; }
  }
  const keys = [...byKey.keys()].filter(have).sort();
  const bytes = keys.reduce((n, k) => n + fs.statSync(fileOf(k)).size, 0);
  fs.writeFileSync(MANIFEST,
    '/* Generated by guide-build-kit/tools/voice/make_voice.mjs: do not edit.\n' +
    '   The read-aloud clips in audio/voice/, one per passage, named by a hash of the passage\'s text.\n' +
    '   Voice: Kokoro-82M (open source, Apache 2.0), a synthetic voice. */\n' +
    'window.NYBG = window.NYBG || {};\n' +
    'NYBG.voice = ' + JSON.stringify({ engine: 'Kokoro-82M', voice: VOICE, dir: 'audio/voice/', ext: 'mp3', keys: keys.join(' ') }) + ';\n');
  console.log(`voice: ${keys.length} of ${byKey.size} passages have a clip (${(bytes / 1048576).toFixed(1)} MB), ${removed} old clips removed -> ${path.relative(process.cwd(), MANIFEST)}`);
  if (keys.length < byKey.size && !ONLY) console.log('  (the browser voice reads the passages without a clip)');
}

main().catch((e) => { console.error(e); process.exit(1); });
