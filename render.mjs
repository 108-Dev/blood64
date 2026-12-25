// Test bench: draws stills and the soundtrack without a browser.
import {readFileSync, writeFileSync, mkdirSync} from 'fs';
import {execFileSync} from 'child_process';
const out = process.argv[2], what = process.argv[3], frames = process.argv.slice(4).map(Number);
mkdirSync(out, {recursive: true});
const {instance: {exports: e}} = await WebAssembly.instantiate(readFileSync(new URL('dist/demo.wasm', import.meta.url)), {});
e.__wasm_call_ctors?.();
const N = 384 * 272, px = e.blood_alloc(N, 16) >>> 0, rgba = e.blood_alloc(N * 4, 16) >>> 0;
if (what === 'stills') {
  const cols = 3, bufs = frames.map(f => { e.demo_frame(f, px, N, rgba, N * 4); return Buffer.from(new Uint8Array(e.memory.buffer, rgba, N * 4)); });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '384x272', '-i', '-', '-vf', `tile=${cols}x${Math.ceil(frames.length / cols)}:padding=6:color=gray`, '-frames:v', '1', `${out}/sheet.png`], {input: Buffer.concat(bufs)});
} else if (what === 'sweep') {
  let worst = 0, sum = 0, n = 0;
  for (let f = 0; f < 6144; f += 5) { const t = performance.now(); e.demo_frame(f, px, N, rgba, N * 4); const d = performance.now() - t; if (f > 100 && d > worst) worst = d; sum += d; n++;
    if (new Uint8Array(e.memory.buffer, px, N).some(c => c > 15)) throw Error('colour out of range at ' + f); }
  console.log(`${n} frames ok, mean ${(sum / n).toFixed(1)} ms, worst ${worst.toFixed(1)} ms, budget 20 ms`);
} else {
  const R = 44100, S = R * 123 - R * 123 % 4096, st = e.blood_alloc(512, 16) >>> 0, a = e.blood_alloc(4096 * 4, 16) >>> 0;
  new Uint8Array(e.memory.buffer, st, 512).fill(0);
  const all = new Float32Array(S); const t = performance.now();
  for (let i = 0; i < S; i += 4096) { e.demo_sound(st, 64, i, R, a, 4096); all.set(new Float32Array(e.memory.buffer, a, 4096), i); }
  const ms = performance.now() - t; let bad = 0; const peaks = [];
  for (let b = 0; b < 64; b += 4) { let p = 0, q = 0; const s = b * 84672, z = Math.min(S, s + 4 * 84672); for (let i = s; i < z; i++) { const v = all[i]; if (!Number.isFinite(v)) bad++; p = Math.max(p, Math.abs(v)); q += v * v; } peaks.push(`${b}:${p.toFixed(2)}/${Math.sqrt(q / (z - s)).toFixed(2)}`); }
  console.log(`rendered 123 s in ${ms.toFixed(0)} ms, bad samples ${bad}, bar:peak/rms`, peaks.join(' '));
  writeFileSync(`${out}/song.f32`, Buffer.from(all.buffer));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', `${out}/song.f32`, `${out}/song.wav`]);
}
