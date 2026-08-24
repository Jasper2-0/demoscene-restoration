#!/usr/bin/env node
// run-gates.mjs — run every gate a production declares, and prove they still bite
//
// PURPOSE / INVOCATION
//   node tools/run-gates.mjs <production> [--sabotage] [--slow] [--list]
//   node tools/run-gates.mjs --all [--sabotage] [--slow]
// MODE        CHECK — exits 1 when any declared gate fails, when a declared
//             sabotage mode FAILS TO fail (--sabotage), when a manifest
//             declares zero gates, or when the number of gates executed does
//             not equal the number planned.
// OBSERVABLE  the EXIT CODE of each gate listed in the production's
//             work/verify/gates.json, run as a child process from the repo
//             root. Nothing is inferred from a gate's prose output.
// UNITS       gates (child processes), not assertions — each gate owns its own
//             assertion count and prints it itself.
//
// WHY THIS EXISTS. nowhere accumulated seven CHECK gates, each individually
// proven able to fail, and no way to run them together: "all gates green" was
// a claim a person made from memory, and the kaleido ellipse shipped through
// exactly that gap — every gate that existed stayed green because the gate
// that would have caught it did not exist yet, and nobody could tell the
// difference between "all gates passed" and "all gates I remembered to run
// passed". A manifest makes the gate list a fact on disk; this runner makes
// "green" an exit code.
//
// PAIRING AND COVERAGE  every entry in gates.json, in file order; the count of
//             gates planned, executed, passed and failed is printed so a
//             silent zero-gate or dropped-gate run cannot pass. Gates marked
//             "slow": true are skipped unless --slow is given (and are then
//             also exempt from --sabotage, which re-runs gates per mode).
//             With --all, every productions/*/work/verify/gates.json found is
//             run; zero manifests found is itself a failure.
//
// VALIDATION  RUN_GATES_SABOTAGE=drop silently skips the last planned gate;
//             the planned-vs-executed cross-check catches it and exits 1
//             ("planned 8, executed 7"). RUN_GATES_SABOTAGE=blind pretends
//             every sabotaged gate exited 0, as a gate gone blind would —
//             under --sabotage the BLIND report must fire and the run exit 1.
//             (Both verified 2026-08-24.)
//
// FALSE FINDING PREVENTED  "the port regressed" when in truth a gate was
//             never run — the difference between a green suite and a suite
//             nobody executed is invisible in prose and load-bearing in fact.
//
// LIMITATIONS  runs what the manifest declares and nothing else: a gate that
//             exists on disk but is missing from gates.json is invisible here
//             (the manifest is the claim, and adding to it is part of landing
//             a gate). Gate output is shown only on failure, truncated to the
//             last 25 lines.
// STATUS      active
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import path from 'node:path';
import { fromRepo } from './harness/index.mjs';

const SELF_SABOTAGE = process.env.RUN_GATES_SABOTAGE ?? '';
const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith('--')));
const named = argv.filter((a) => !a.startsWith('--'));
const runAll = flags.has('--all');
const withSlow = flags.has('--slow');
const sabotage = flags.has('--sabotage');
const listOnly = flags.has('--list');

const manifestOf = (slug) =>
  path.join(fromRepo('productions'), slug, 'work', 'verify', 'gates.json');

let slugs = named;
if (runAll) {
  slugs = readdirSync(fromRepo('productions')).filter((d) => {
    try { return statSync(manifestOf(d)).isFile(); } catch { return false; }
  }).sort();
  if (!slugs.length) { console.error('FAIL  --all found no gates.json anywhere'); process.exit(1); }
} else if (!slugs.length) {
  console.error('usage: run-gates.mjs <production> [--sabotage] [--slow] [--list] | --all');
  process.exit(2);
}

const DEFAULT_TIMEOUT = 300_000;
let planned = 0, executed = 0, failed = 0, blind = 0, bites = 0;

/** Run one gate command; returns the child's exit status (null on timeout). */
function runGate(gate, extraEnv = {}) {
  const [cmd, ...rest] = gate.cmd;
  const r = spawnSync(cmd, rest, {
    cwd: fromRepo('.'),
    env: { ...process.env, ...extraEnv },
    encoding: 'utf8',
    timeout: gate.timeoutMs ?? DEFAULT_TIMEOUT,
  });
  return { status: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}

const tail = (s, n = 25) => s.trimEnd().split('\n').slice(-n).join('\n');

// The claim protocol needs to know WHICH tree the gates ran on: results are
// stamped with HEAD and the dirty flag, and claim.mjs refuses a result from a
// different tree. SKIP_VERIFY escapes are recorded too, never erased.
const git = (...a) => execFileSync('git', a, { cwd: fromRepo('.'), encoding: 'utf8' }).trim();
const head = git('rev-parse', 'HEAD');
const dirty = git('status', '--porcelain') !== '';

for (const slug of slugs) {
  const results = [];
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestOf(slug), 'utf8'));
  } catch (e) {
    console.error(`FAIL  ${slug}: no readable gates.json (${e.message})`);
    process.exit(1);
  }
  const gates = manifest.gates ?? [];
  if (!gates.length) { console.error(`FAIL  ${slug}: gates.json declares zero gates`); process.exit(1); }

  const selected = gates.filter((g) => withSlow || !g.slow);
  const skipped = gates.length - selected.length;
  console.log(`\n${slug}: ${selected.length} gate(s)` + (skipped ? ` (+${skipped} slow, skipped)` : ''));

  for (const [i, gate] of selected.entries()) {
    planned++;
    // Self-sabotage: silently drop the last planned gate. The cross-check
    // below must catch this, or the runner itself has gone blind.
    if (SELF_SABOTAGE === 'drop' && i === selected.length - 1) continue;
    if (listOnly) { executed++; console.log(`  -     ${gate.name}: ${gate.cmd.join(' ')}`); continue; }

    const { status, out } = runGate(gate);
    executed++;
    results.push({ name: gate.name, status });
    if (status === 77) {
      // The repo-wide skip convention (parse-gl-trace.mjs established it): the
      // gate's precondition is absent — no oracle block, no run.json yet.
      // Counted and shown, so a skip can never be mistaken for a pass.
      console.log(`  skip  ${gate.name} (exit 77 — precondition absent)`);
    } else if (status === 0) {
      console.log(`  ok    ${gate.name}`);
    } else {
      failed++;
      console.error(`  FAIL  ${gate.name} (exit ${status ?? 'timeout'})`);
      console.error(tail(out).replace(/^/gm, '        '));
    }

    if (sabotage && gate.sabotage && !gate.slow) {
      for (const [env, modes] of Object.entries(gate.sabotage)) {
        for (const mode of modes) {
          const r = runGate(gate, { [env]: mode });
          // Self-sabotage: pretend the sabotaged gate exited 0, as a gate gone
          // blind would. The BLIND path below must fire and the run exit 1.
          // A skip (77) under sabotage is also blindness: the gate dodged the
          // injected defect instead of failing on it.
          const survived = SELF_SABOTAGE === 'blind' ? true : (r.status === 0 || r.status === 77);
          if (survived) {
            blind++;
            console.error(`  BLIND ${gate.name} survived ${env}=${mode} — the gate can no longer fail`);
          } else {
            bites++;
            console.log(`  bite  ${gate.name} fails under ${env}=${mode} (exit ${r.status ?? 'timeout'})`);
          }
        }
      }
    }
  }

  if (!listOnly) {
    writeFileSync(path.join(fromRepo('productions'), slug, 'work', 'verify', 'gates-result.json'),
      JSON.stringify({
        production: slug, when: new Date().toISOString(), head, dirty,
        slow: withSlow, sabotage, skipVerify: process.env.SKIP_VERIFY === '1' || undefined,
        gates: results,
      }, null, 2) + '\n');
  }
}

console.log(`\nplanned ${planned}, executed ${executed}, failed ${failed}`
  + (sabotage ? `, sabotage bites ${bites}, blind ${blind}` : ''));
if (executed !== planned) {
  console.error(`FAIL  planned ${planned} gate(s) but executed ${executed} — a gate was silently dropped`);
  process.exit(1);
}
if (failed || blind) process.exit(1);
console.log(listOnly ? 'listed only — nothing was run' : 'all gates green'
  + (sabotage ? ' and all sabotage modes bite' : ''));
