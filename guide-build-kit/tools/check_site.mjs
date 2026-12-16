#!/usr/bin/env node
/* Safety check for Garden Escapes. Run it before publishing:

     node guide-build-kit/tools/check_site.mjs

   It needs only Node.js (no npm install) and changes nothing. GitHub runs it before every publish
   (.github/workflows/pages.yml) and on every pull request (.github/workflows/checks.yml); if it fails,
   the live site is left as it was. build_data.py also runs it at the end of the pipeline.

   It fails (exit code 1) when:
     - a script the site loads is missing or has a syntax error (one stray comma would blank the site)
     - the data files do not load, or a tour stop points to a species that does not exist
     - a link or image in the data or in data/nurseries.js is not a web, mail or phone link
       (for example "javascript:"), or a code file builds HTML from strings or uses eval
     - a private or secret file is in git: spreadsheets, slide decks, Word files, the NYBG Brand
       Guidelines, keys and tokens
   It warns (but does not fail) about things that do not break the site, such as a missing voice clip. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, 'nybg-guide');
const errors = [], warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

/* ---------- 1. Every file index.html loads exists and parses ---------- */
const indexHtml = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const scripts = [...indexHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
const styles = [...indexHtml.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1])
  .filter((h) => !/^https?:/.test(h));
if (/type\s*=\s*["']?module/i.test(indexHtml)) fail('index.html: <script type="module"> breaks the site when opened from file://');
for (const s of scripts) {
  if (/^https?:/.test(s)) { fail(`index.html loads a script from another site (${s}); keep every script in nybg-guide/`); continue; }
  const f = path.join(SITE, s);
  if (!fs.existsSync(f)) { fail(`index.html loads ${s}, but nybg-guide/${s} does not exist`); continue; }
  try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: rel(f) }); }
  catch (e) { fail(`${rel(f)}: syntax error: ${e.message}`); }
}
for (const s of styles) if (!fs.existsSync(path.join(SITE, s))) fail(`index.html loads ${s}, but it does not exist`);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(path.join(SITE, 'js'))) {
  if (f.endsWith('.js') && !scripts.includes(rel(f).replace(/^nybg-guide\//, ''))) warn(`${rel(f)} is not loaded by index.html`);
}

/* ---------- 2. Code rules: no HTML from strings, no eval, no modules ---------- */
const CODE_RULES = [
  [/\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML|document\.write\s*\(/, 'builds HTML from text (use NYBG.h instead)'],
  [/\beval\s*\(|new\s+Function\s*\(/, 'runs text as code (eval / new Function)'],
  [/^\s*(import|export)\s/m, 'uses ES modules, which do not work from file://'],
  [/setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/, 'runs text as code (setTimeout with a string)'],
];
for (const f of walk(path.join(SITE, 'js')).filter((f) => f.endsWith('.js'))) {
  const src = fs.readFileSync(f, 'utf8');
  for (const [re, why] of CODE_RULES) if (re.test(src)) fail(`${rel(f)} ${why}`);
  src.split('\n').forEach((line, i) => {
    if (/target:\s*'_blank'/.test(line) && !/rel:\s*'noopener/.test(line)) fail(`${rel(f)}:${i + 1} opens a new tab without rel: 'noopener'`);
  });
}

/* ---------- 3. Load the data the way the browser does ---------- */
const sandbox = { console: { log() {}, warn() {}, error() {} } };
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const s of ['data/guide-data.js', 'data/nurseries.js', 'audio/voice-manifest.js']) {
  const f = path.join(SITE, s);
  if (!fs.existsSync(f)) { if (s !== 'audio/voice-manifest.js') fail(`nybg-guide/${s} is missing`); continue; }
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), sandbox, { filename: s }); }
  catch (e) { fail(`nybg-guide/${s} does not load: ${e.message}`); }
}
const NYBG = sandbox.NYBG || {};
const D = NYBG.data;
if (!D || !Array.isArray(D.species) || !D.species.length) fail('nybg-guide/data/guide-data.js has no species: rerun build_data.py');
else {
  const ids = new Set();
  for (const e of D.species) {
    if (!e || typeof e.id !== 'string' || !e.id) { fail('a species in guide-data.js has no id'); continue; }
    if (ids.has(e.id)) fail(`species id "${e.id}" appears twice in guide-data.js`);
    ids.add(e.id);
  }
  const stops = (D.tour || {}).stops;
  if (!Array.isArray(stops) || !stops.length) fail('guide-data.js has no tour stops: check guide-build-kit/content/tour.json');
  else {
    const seen = new Set();
    for (const s of stops) {
      if (!Number.isInteger(s.n) || s.n < 1) fail(`a tour stop has a bad number: ${JSON.stringify(s.n)}`);
      if (seen.has(s.n)) fail(`tour stop ${s.n} appears twice (guide-build-kit/content/tour.json)`);
      seen.add(s.n);
      if (s.species && !ids.has(s.species)) fail(`tour stop ${s.n} points to species "${s.species}", which is not on the list`);
    }
  }
}
if (NYBG.nurseries != null && !Array.isArray(NYBG.nurseries)) fail('nybg-guide/data/nurseries.js must set NYBG.nurseries to a list [ ... ]');

/* ---------- 4. Every link and image in the data is safe ---------- */
const URL_KEY = /^(url|href|src|link|page|project_url|image|photo_url)$|_url$/i;
const BAD_SCHEME = /^(javascript|vbscript|data|file|blob):/i;
const scheme = (v) => (/^([a-z][a-z0-9+.\-]*):/i.exec(v.replace(/[\u0000- \u007f-\u009f]/g, '')) || [])[1];
let httpLinks = 0;
function scan(v, where, key) {
  if (typeof v === 'string') {
    const sc = scheme(v);
    if (sc && BAD_SCHEME.test(sc + ':')) fail(`${where}: unsafe link "${v.slice(0, 60)}"`);
    else if (key && URL_KEY.test(key) && sc && !/^(https?|mailto|tel)$/i.test(sc)) fail(`${where}: "${v.slice(0, 60)}" is not a web link`);
    else if (key && URL_KEY.test(key) && sc && sc.toLowerCase() === 'http') httpLinks++;
  } else if (Array.isArray(v)) v.forEach((x, i) => scan(x, `${where}[${i}]`, key));
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) scan(v[k], `${where}.${k}`, k);
}
if (D) scan(D, 'guide-data.js', '');
if (NYBG.nurseries) scan(NYBG.nurseries, 'nurseries.js', '');
if (httpLinks) warn(`${httpLinks} links in the data use http:// rather than https://`);

/* ---------- 5. Voice clips listed in the manifest exist ---------- */
const V = NYBG.voice;
if (V && typeof V.keys === 'string') {
  const keys = V.keys.split(/\s+/).filter(Boolean);
  const dir = path.join(SITE, V.dir || 'audio/voice/'), ext = V.ext || 'mp3';
  const missing = keys.filter((k) => !fs.existsSync(path.join(dir, k + '.' + ext)));
  if (missing.length) warn(`${missing.length} of ${keys.length} voice clips are listed but missing; those passages use the browser voice (rerun make_voice.mjs)`);
}

/* ---------- 6. Nothing private or secret is in git ---------- */
let tracked = null;
try { tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }).split('\0').filter(Boolean); }
catch { warn('git is not available, so the private-file check was skipped'); }
if (tracked) {
  const PRIVATE = [
    [/\.(xlsx|xlsm|xls|csv|pptx|ppt|docx|doc|key|numbers|zip|7z|rar)$/i, 'office file or archive (NYBG source documents stay off GitHub)'],
    [/brand.?guidelines/i, 'NYBG Brand Guidelines (licensed to the team only)'],
    [/^NYBG Resources\//i, 'NYBG Resources folder (private source documents)'],
    [/(^|\/)\.env(\.|$)|\.(pem|p12|pfx|keystore)$|(^|\/)id_(rsa|ed25519)/i, 'credentials file'],
    [/(^|\/)\.claude\/settings\.local\.json$/, 'personal Claude settings'],
  ];
  for (const f of tracked) {
    for (const [re, why] of PRIVATE) if (re.test(f)) fail(`${f} is in git but must not be: ${why}`);
    if (/\.pdf$/i.test(f) && !/^guide-build-kit\/sources\//.test(f)) fail(`${f}: PDFs belong in guide-build-kit/sources/ only (public or NYBG-published documents)`);
  }
  const SECRETS = [
    /gh[pousr]_[A-Za-z0-9]{36}/, /github_pat_[A-Za-z0-9_]{60,}/, /\bsk-(ant-|proj-)?[A-Za-z0-9_\-]{32,}/,
    /\bAKIA[0-9A-Z]{16}\b/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bxox[abpr]-[A-Za-z0-9\-]{10,}/, /\bAIza[0-9A-Za-z_\-]{35}\b/,
  ];
  for (const f of tracked) {
    if (!/\.(js|mjs|json|py|md|txt|html|htm|yml|yaml|css|svg)$|^\.gitignore$|LICENSE$/i.test(f)) continue;
    const full = path.join(ROOT, f);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, 'utf8');
    for (const re of SECRETS) if (re.test(text)) fail(`${f} seems to contain a password, key or token (${re.source.slice(0, 20)}...)`);
  }
}

/* ---------- 7. Size (GitHub Pages limit: 1 GB) ---------- */
const bytes = walk(SITE).reduce((n, f) => n + fs.statSync(f).size, 0);
if (bytes > 900e6) fail(`nybg-guide/ is ${(bytes / 1e6).toFixed(0)} MB; GitHub Pages allows 1 GB`);
else if (bytes > 500e6) warn(`nybg-guide/ is ${(bytes / 1e6).toFixed(0)} MB (GitHub Pages limit: 1 GB)`);

/* ---------- Report ---------- */
for (const w of warnings) console.log('warning: ' + w);
for (const e of errors) console.log('PROBLEM: ' + e);
if (errors.length) {
  console.log(`\n${errors.length} problem(s). Fix them before publishing; the live site stays as it was until they are fixed.`);
  process.exit(1);
}
console.log(`Site check passed: ${scripts.length} scripts, ${D.species.length} species, ${(D.tour.stops || []).length} stops, ${(bytes / 1e6).toFixed(0)} MB.`);
