/* make_samples.mjs: one short clip per English Kokoro voice, on one page, to choose a voice by ear.
   node make_samples.mjs  ->  samples/voices.html (and samples/<voice>.mp3) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroTTS } from 'kokoro-js';
import * as lame from '@breezystack/lamejs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'samples');
fs.mkdirSync(OUT, { recursive: true });
const TEXT = 'Garlic mustard. Alliaria petiolata. In its first year garlic mustard is a low rosette of kidney-shaped leaves. Crush a leaf: it smells of garlic.';
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
const voices = Object.entries(tts.voices).filter(([id]) => /^[ab][fm]_/.test(id));
const group = { af: 'American, female', am: 'American, male', bf: 'British, female', bm: 'British, male' };
let html = '<!doctype html><meta charset="utf-8"><title>Kokoro voices</title><style>body{font:16px/1.4 system-ui;max-width:640px;margin:24px auto;padding:0 16px}h2{margin:28px 0 8px;font-size:18px}div{display:flex;align-items:center;gap:12px;margin:6px 0}b{width:130px}small{color:#666;width:70px}audio{flex:1;height:36px}</style><h1>Kokoro voices</h1><p>Each reads: “' + TEXT + '”</p>';
let last = '';
for (const [id, v] of voices) {
  const a = await tts.generate(TEXT, { voice: id });
  const enc = new lame.Mp3Encoder(1, a.sampling_rate, 48);
  const pcm = Int16Array.from(a.audio, (x) => Math.max(-1, Math.min(1, x)) * 32767);
  const parts = [];
  for (let i = 0; i < pcm.length; i += 1152) parts.push(Buffer.from(enc.encodeBuffer(pcm.subarray(i, i + 1152))));
  parts.push(Buffer.from(enc.flush()));
  const mp3 = Buffer.concat(parts);
  fs.writeFileSync(path.join(OUT, id + '.mp3'), mp3);
  const g = id.slice(0, 2);
  if (g !== last) { html += '<h2>' + group[g] + '</h2>'; last = g; }
  html += `<div><b>${id}${id === 'af_heart' ? ' (current)' : ''}</b><small>${v.overallGrade ? 'grade ' + v.overallGrade : ''}</small><audio controls preload="metadata" src="${id}.mp3"></audio></div>`;
  console.log(id, v.overallGrade || '', (mp3.length / 6000).toFixed(1) + 's');
}
fs.writeFileSync(path.join(OUT, 'voices.html'), html);
