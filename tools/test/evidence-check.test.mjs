import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { checkEvidence } from '../evidence-check.mjs';

function digest(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function write(root, relative, contents) {
  const file = path.join(root, relative);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, contents);
  return file;
}

function marker(type, id, status) {
  return `// ${type}: ${id} [${status}]`;
}

function fixture() {
  const root = mkdtempSync(path.join(tmpdir(), 'evidence-check-'));
  write(root, 'work/evidence/schema.json', '{}\n');
  const artifact = write(root, 'productions/demo/work/artifact.bin', 'artifact bytes\n');
  const probe = write(root, 'productions/demo/work/probes/extract.mjs', 'export const value = 7;\n');
  const evidence = write(root, 'productions/demo/work/evidence/extracted.json', '{"value":7}\n');
  const implementation = write(root, 'productions/demo/web/native.js', [
    marker('EVIDENCE', 'demo.behavior', 'PROVEN'),
    'export function nativeBehavior() { return 7; }',
    '',
  ].join('\n'));
  const oracle = write(root, 'productions/demo/work/verify/native.test.mjs', [
    marker('EVIDENCE-TEST', 'demo.behavior', 'PROVEN'),
    "test('native behavior oracle', () => {});",
    '',
  ].join('\n'));
  const recordPath = 'productions/demo/work/evidence/claims/behavior.json';
  const record = {
    schemaVersion: 1,
    id: 'demo.behavior',
    production: 'demo',
    status: 'PROVEN',
    claim: { summary: 'The native behavior returns the extracted value.' },
    artifact: {
      path: 'productions/demo/work/artifact.bin',
      sha256: digest(artifact),
      availability: 'required',
    },
    evidence: [{
      kind: 'extractor-output',
      path: 'productions/demo/work/evidence/extracted.json',
      sha256: digest(evidence),
      anchors: ['value'],
      producer: {
        path: 'productions/demo/work/probes/extract.mjs',
        sha256: digest(probe),
        command: ['node', 'productions/demo/work/probes/extract.mjs'],
      },
    }],
    dependsOn: [],
    implementation: [{
      path: 'productions/demo/web/native.js',
      symbol: 'nativeBehavior',
      mode: 'authentic',
      sha256: digest(implementation),
    }],
    tests: [{
      path: 'productions/demo/work/verify/native.test.mjs',
      name: 'native behavior oracle',
      kind: 'micro-oracle',
      sha256: digest(oracle),
    }],
  };
  const save = (next = record) => write(root, recordPath, `${JSON.stringify(next, null, 2)}\n`);
  save();
  return { root, record, save, implementation };
}

test('accepts a current PROVEN record with scoped code and oracle markers', () => {
  const { root } = fixture();
  assert.deepEqual(checkEvidence({ root, production: 'demo' }).errors, []);
});

test('rejects authentic implementation scope backed by a hypothesis', () => {
  const { root, record, save } = fixture();
  record.status = 'HYPOTHESIS';
  record.nextProbe = 'Trace the producing instruction.';
  save();
  const { errors } = checkEvidence({ root, production: 'demo' });
  assert.ok(errors.some((error) => error.includes('authentic implementation requires PROVEN')));
});

test('rejects a PROVEN claim that depends on an OBSERVED claim', () => {
  const { root, record, save } = fixture();
  const capture = write(root, 'productions/demo/work/evidence/capture.json', '{"pixel":7}\n');
  const observed = {
    ...record,
    id: 'demo.observation',
    status: 'OBSERVED',
    claim: { summary: 'A capture contains pixel value seven.' },
    evidence: [{
      kind: 'capture',
      path: 'productions/demo/work/evidence/capture.json',
      sha256: digest(capture),
      anchors: ['pixel'],
    }],
    dependsOn: [],
    implementation: [],
    tests: [],
  };
  record.dependsOn = ['demo.observation'];
  save();
  write(root, 'productions/demo/work/evidence/claims/observation.json', `${JSON.stringify(observed, null, 2)}\n`);
  const { errors } = checkEvidence({ root, production: 'demo' });
  assert.ok(errors.some((error) => error.includes('depends on demo.observation [OBSERVED]')));
});

test('rejects an implementation changed after its evidence review', () => {
  const { root, implementation } = fixture();
  writeFileSync(implementation, `${readFileSync(implementation, 'utf8')}// changed later\n`);
  const { errors } = checkEvidence({ root, production: 'demo' });
  assert.ok(errors.some((error) => error.includes('stale hash')));
});

test('rejects markers that have no evidence record', () => {
  const { root } = fixture();
  write(root, 'productions/demo/work/verify/orphan.test.mjs', [
    marker('EVIDENCE-TEST', 'demo.orphan', 'PROVEN'),
    "test('orphan oracle', () => {});",
    '',
  ].join('\n'));
  const { errors } = checkEvidence({ root, production: 'demo' });
  assert.ok(errors.some((error) => error.includes('orphan EVIDENCE-TEST marker')));
});

test('a production check ignores markers owned by a different production', () => {
  const { root } = fixture();
  write(root, 'productions/other/web/orphan.js', [
    marker('EVIDENCE', 'other.behavior', 'PROVEN'),
    'export function otherBehavior() {}',
    '',
  ].join('\n'));
  assert.deepEqual(checkEvidence({ root, production: 'demo' }).errors, []);
  assert.ok(checkEvidence({ root }).errors.some((error) => error.includes('orphan EVIDENCE marker')));
});

test('all declared sabotage modes make a valid registry fail', () => {
  for (const sabotage of ['status', 'hash', 'dependency']) {
    const { root } = fixture();
    assert.notEqual(checkEvidence({ root, production: 'demo', sabotage }).errors.length, 0, sabotage);
  }
});
