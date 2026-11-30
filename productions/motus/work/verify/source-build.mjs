#!/usr/bin/env node
// source-build.mjs — does the authors' published source assemble to their published binary?
//
//   node productions/motus/work/verify/source-build.mjs
//
// MODE:       CHECK — assembles work/unpacked/src/<repo>/motus.s in the atari-box image with
//             vasm 1.8f and `-Ftos -opt-speed -opt-lsl`, and exits 1 unless the result is
//             byte-identical to the out.tos committed beside that source.
// OBSERVABLE: the two files' bytes (cmp).
// UNITS:      bytes.
// PAIRING AND COVERAGE: the whole executable — header, text, data, symbol table,
//             relocations (808,653 bytes).
// VALIDATION: on the tree where it was written: identical. The search that found the
//             settings is the record of what does NOT match (work/re/NOTES.md "The source
//             builds"): vasm 2.0f in any mode, -devpac (rejects `jmp 2(pc,d3)`), 1.8f without
//             -opt-lsl (lsl.w #2 instead of two add.w, 4 bytes short).
//             MOTUS_BUILD_SABOTAGE=nolsl drops -opt-lsl and must exit 1.
// FALSE FINDING PREVENTED: porting from a source that is not the source of the binary
//             people ran. This proves the source = out.tos; whether out.tos = the RELEASE
//             is a separate question (it is not — NOTES "The release is a later build").
// LIMITATIONS: needs Docker and the atari-box image (tools/atari-box); exits 77 without.
// STATUS:     gate, 2026-11-29.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UNP = path.join(HERE, '..', 'unpacked', 'src');
const src = fs.existsSync(UNP) ? fs.readdirSync(UNP).find((d) => d.startsWith('motuspublic-')) : null;
if (!src) { console.error('SKIP  no extraction — run work/unpack.mjs'); process.exit(77); }
const img = spawnSync('docker', ['image', 'inspect', 'atari-box'], { stdio: 'ignore' });
if (img.status !== 0) { console.error('SKIP  no atari-box image — docker build -t atari-box tools/atari-box'); process.exit(77); }
const flags = ['-Ftos', '-opt-speed', ...(process.env.MOTUS_BUILD_SABOTAGE === 'nolsl' ? [] : ['-opt-lsl'])];
const out = execFileSync('docker', ['run', '--rm', '-v', `${path.join(UNP, src)}:/src:ro`, '-w', '/src', 'atari-box', 'sh', '-c',
  `vasmm68k_mot_1.8f ${flags.join(' ')} -o /tmp/o.tos motus.s >/tmp/log 2>&1 || { tail -3 /tmp/log; exit 3; }; cmp /tmp/o.tos out.tos && echo SAME || echo DIFFERENT; wc -c < /tmp/o.tos`], { encoding: 'utf8' }).trim().split('\n');
if (out[0] === 'SAME') { console.log(`PASS  motus.s (vasm 1.8f ${flags.join(' ')}) assembles to out.tos byte for byte (${out[1]} bytes)`); process.exit(0); }
console.log(`FAIL  the build differs from out.tos (${out.join(' | ')})`); process.exit(1);
