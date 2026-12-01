#!/usr/bin/env node
// evidence-check.mjs — make restoration provenance fail closed
//
// MODE:       CHECK — exits 1 when the evidence registry is malformed, stale,
//             internally unsupported, or disagrees with source/test markers.
// OBSERVABLE: JSON records, dependency statuses, repository-relative files,
//             SHA-256 digests, declared symbols/names, and marker comments.
// UNITS:      granular evidence claims and declared implementation/test scopes.
//
// PAIRING AND COVERAGE: discovers root and productions/*/work/evidence/claims
//             records. A repository-wide zero-record run fails. A scoped
//             production with no records reports UNCLASSIFIED and succeeds so
//             migration can be incremental rather than retroactively trusted.
//
// VALIDATION: tools/test/evidence-check.test.mjs builds valid and adversarial
//             fixture registries. EVIDENCE_CHECK_SABOTAGE=status/hash/dependency
//             corrupts a real record in memory; an evidence gate must fail.
//
// FALSE FINDING PREVENTED: an authentic implementation or native test silently
//             outliving the artifact evidence that supposedly supports it.
//
// LIMITATIONS: this proves declared scope and dependency consistency. It cannot
//             infer that an unmarked numeric literal should have been declared;
//             AGENTS.md makes that a patch proof obligation.
// STATUS:     active

import { createHash } from 'node:crypto';
import {
  existsSync, readFileSync, readdirSync, statSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_FILE = fileURLToPath(import.meta.url);
const DEFAULT_ROOT = path.resolve(path.dirname(THIS_FILE), '..');
const STATUSES = new Set(['PROVEN', 'OBSERVED', 'HYPOTHESIS', 'UNKNOWN', 'PLACEHOLDER']);
const DIRECT_EVIDENCE = new Set([
  'binary-slice', 'disassembly', 'runtime-trace', 'input-dump',
  'micro-oracle', 'extractor-output',
]);
const EVIDENCE_KINDS = new Set([...DIRECT_EVIDENCE, 'capture', 'analysis']);
const TEST_KINDS = new Set(['unit', 'micro-oracle', 'state-oracle', 'differential']);
const SOURCE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.py', '.sh', '.zsh', '.html']);
const RECORD_KEYS = new Set([
  '$schema', 'schemaVersion', 'id', 'production', 'status', 'claim', 'artifact',
  'evidence', 'dependsOn', 'implementation', 'tests', 'nextProbe', 'reason',
]);
const SHA256 = /^[0-9a-f]{64}$/;
const ID = /^[a-z0-9]+(?:[._-][a-z0-9]+)+$/;

function hashFile(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function jsonFiles(directory, output = []) {
  if (!existsSync(directory)) return output;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) jsonFiles(target, output);
    else if (entry.isFile() && entry.name.endsWith('.json')) output.push(target);
  }
  return output;
}

function markerFiles(directory, output = []) {
  if (!existsSync(directory)) return output;
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return output;
    throw error;
  }
  for (const entry of entries) {
    // `dist` joins this list for the same reason as the rest: it is gitignored,
    // regenerable output, not source that can claim anything. A build assembles
    // web/ by copying it, so an evidence-scoped file arrives in dist/ carrying
    // its in-source EVIDENCE marker at a path no record declares — and the check
    // fails on the copy while the original is perfectly in scope. That is a
    // report about the build having been run, not about the evidence.
    if (['.git', 'node_modules', 'originals', 'unpacked', 'reference', 'dist'].includes(entry.name)) continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      markerFiles(target, output);
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))
        && entry.name !== path.basename(THIS_FILE)) {
      try {
        if (statSync(target).size < 2_000_000) output.push(target);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
  return output;
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function safeFile(root, relative, label, errors) {
  if (typeof relative !== 'string' || !relative || path.isAbsolute(relative)) {
    errors.push(`${label}: path must be a non-empty repository-relative string`);
    return null;
  }
  const resolved = path.resolve(root, relative);
  const fromRoot = path.relative(root, resolved);
  if (fromRoot.startsWith('..') || path.isAbsolute(fromRoot)) {
    errors.push(`${label}: path escapes the repository: ${relative}`);
    return null;
  }
  return resolved;
}

function requireKeys(object, keys, label, errors) {
  if (!isObject(object)) {
    errors.push(`${label}: expected an object`);
    return false;
  }
  for (const key of keys) if (!(key in object)) errors.push(`${label}: missing ${key}`);
  return true;
}

function verifyDigest(root, entry, label, errors, { optional = false } = {}) {
  if (!isObject(entry)) return;
  if (!SHA256.test(entry.sha256 ?? '')) errors.push(`${label}: sha256 must be 64 lowercase hex digits`);
  const file = safeFile(root, entry.path, label, errors);
  if (!file) return;
  if (!existsSync(file)) {
    if (!optional) errors.push(`${label}: file does not exist: ${entry.path}`);
    return;
  }
  if (!statSync(file).isFile()) {
    errors.push(`${label}: not a file: ${entry.path}`);
    return;
  }
  if (SHA256.test(entry.sha256 ?? '')) {
    const actual = hashFile(file);
    if (actual !== entry.sha256) errors.push(`${label}: stale hash for ${entry.path}; got ${actual}`);
  }
}

function recordProduction(file, root) {
  const relative = path.relative(root, file).split(path.sep);
  return relative[0] === 'productions' ? relative[1] : 'repository';
}

function markerRegionContains(source, marker, symbol) {
  let at = source.indexOf(marker);
  while (at >= 0) {
    const tail = source.slice(at + marker.length);
    const nextMarker = tail.search(/EVIDENCE(?:-TEST)?:/);
    const end = nextMarker < 0 ? source.length : at + marker.length + nextMarker;
    if (source.slice(at, end).includes(symbol)) return true;
    at = source.indexOf(marker, at + marker.length);
  }
  return false;
}

function validateRecord(root, file, record, errors, expectedMarkers) {
  const label = path.relative(root, file);
  if (!isObject(record)) {
    errors.push(`${label}: record must be an object`);
    return;
  }
  for (const key of Object.keys(record)) {
    if (!RECORD_KEYS.has(key)) errors.push(`${label}: unknown field ${key}`);
  }
  const required = [
    'schemaVersion', 'id', 'production', 'status', 'claim', 'artifact',
    'evidence', 'dependsOn', 'implementation', 'tests',
  ];
  requireKeys(record, required, label, errors);
  if (record.schemaVersion !== 1) errors.push(`${label}: schemaVersion must be 1`);
  if (!ID.test(record.id ?? '')) errors.push(`${label}: invalid claim id ${record.id}`);
  const expectedProduction = recordProduction(file, root);
  if (record.production !== expectedProduction) {
    errors.push(`${label}: production must be ${expectedProduction}, got ${record.production}`);
  }
  if (typeof record.id === 'string' && !record.id.startsWith(`${record.production}.`)) {
    errors.push(`${label}: id must begin ${record.production}.`);
  }
  if (!STATUSES.has(record.status)) errors.push(`${label}: invalid status ${record.status}`);
  if (!isObject(record.claim) || typeof record.claim.summary !== 'string' || !record.claim.summary.trim()) {
    errors.push(`${label}: claim.summary must be a non-empty string`);
  } else {
    for (const key of Object.keys(record.claim)) {
      if (!['summary', 'details'].includes(key)) errors.push(`${label}: claim has unknown field ${key}`);
    }
  }

  if (requireKeys(record.artifact, ['path', 'sha256', 'availability'], `${label}.artifact`, errors)) {
    for (const key of Object.keys(record.artifact)) {
      if (!['path', 'sha256', 'availability'].includes(key)) {
        errors.push(`${label}.artifact: unknown field ${key}`);
      }
    }
    if (!['required', 'optional'].includes(record.artifact.availability)) {
      errors.push(`${label}.artifact: availability must be required or optional`);
    }
    verifyDigest(root, record.artifact, `${label}.artifact`, errors,
      { optional: record.artifact.availability === 'optional' });
  }

  for (const field of ['evidence', 'dependsOn', 'implementation', 'tests']) {
    if (!Array.isArray(record[field])) errors.push(`${label}: ${field} must be an array`);
  }
  const evidence = Array.isArray(record.evidence) ? record.evidence : [];
  const implementations = Array.isArray(record.implementation) ? record.implementation : [];
  const tests = Array.isArray(record.tests) ? record.tests : [];

  for (const [index, item] of evidence.entries()) {
    const itemLabel = `${label}.evidence[${index}]`;
    if (!requireKeys(item, ['kind', 'path', 'sha256', 'anchors'], itemLabel, errors)) continue;
    for (const key of Object.keys(item)) {
      if (!['kind', 'path', 'sha256', 'anchors', 'producer'].includes(key)) {
        errors.push(`${itemLabel}: unknown field ${key}`);
      }
    }
    if (!EVIDENCE_KINDS.has(item.kind)) errors.push(`${itemLabel}: invalid kind ${item.kind}`);
    if (!Array.isArray(item.anchors) || !item.anchors.length
        || item.anchors.some((anchor) => typeof anchor !== 'string' || !anchor)) {
      errors.push(`${itemLabel}: anchors must contain at least one non-empty string`);
    }
    verifyDigest(root, item, itemLabel, errors);
    if (item.kind === 'extractor-output' && !isObject(item.producer)) {
      errors.push(`${itemLabel}: extractor-output requires producer`);
    }
    if (item.producer !== undefined) {
      const producerLabel = `${itemLabel}.producer`;
      if (requireKeys(item.producer, ['path', 'sha256', 'command'], producerLabel, errors)) {
        if (!Array.isArray(item.producer.command) || !item.producer.command.length
            || item.producer.command.some((part) => typeof part !== 'string')) {
          errors.push(`${producerLabel}: command must be a non-empty string array`);
        }
        verifyDigest(root, item.producer, producerLabel, errors);
      }
    }
  }

  if (record.status === 'PROVEN') {
    if (!evidence.length) errors.push(`${label}: PROVEN requires evidence`);
    if (!evidence.some((item) => DIRECT_EVIDENCE.has(item.kind))) {
      errors.push(`${label}: PROVEN requires direct binary, trace, input, oracle, or extractor evidence`);
    }
  }
  if (record.status === 'OBSERVED'
      && !evidence.some((item) => item.kind === 'capture' || item.kind === 'runtime-trace')) {
    errors.push(`${label}: OBSERVED requires capture or runtime-trace evidence`);
  }
  if (['HYPOTHESIS', 'UNKNOWN'].includes(record.status)
      && (typeof record.nextProbe !== 'string' || !record.nextProbe.trim())) {
    errors.push(`${label}: ${record.status} requires nextProbe`);
  }
  if (record.status === 'PLACEHOLDER'
      && (typeof record.reason !== 'string' || !record.reason.trim())) {
    errors.push(`${label}: PLACEHOLDER requires reason`);
  }

  for (const [index, item] of implementations.entries()) {
    const itemLabel = `${label}.implementation[${index}]`;
    if (!requireKeys(item, ['path', 'symbol', 'mode', 'sha256'], itemLabel, errors)) continue;
    for (const key of Object.keys(item)) {
      if (!['path', 'symbol', 'mode', 'sha256'].includes(key)) errors.push(`${itemLabel}: unknown field ${key}`);
    }
    if (!['authentic', 'placeholder'].includes(item.mode)) errors.push(`${itemLabel}: invalid mode ${item.mode}`);
    if (item.mode === 'authentic' && record.status !== 'PROVEN') {
      errors.push(`${itemLabel}: authentic implementation requires PROVEN, got ${record.status}`);
    }
    if (item.mode === 'placeholder' && record.status !== 'PLACEHOLDER') {
      errors.push(`${itemLabel}: placeholder implementation requires PLACEHOLDER, got ${record.status}`);
    }
    if (typeof item.symbol !== 'string' || !item.symbol) errors.push(`${itemLabel}: symbol is required`);
    verifyDigest(root, item, itemLabel, errors);
    const sourceFile = safeFile(root, item.path, itemLabel, errors);
    if (sourceFile && existsSync(sourceFile)) {
      const source = readFileSync(sourceFile, 'utf8');
      const marker = `EVIDENCE: ${record.id} [${record.status}]`;
      if (!markerRegionContains(source, marker, item.symbol)) {
        errors.push(`${itemLabel}: marker must precede symbol ${item.symbol}`);
      }
      expectedMarkers.add(`EVIDENCE|${item.path}|${record.id}|${record.status}`);
    }
  }
  if (['OBSERVED', 'HYPOTHESIS', 'UNKNOWN'].includes(record.status) && implementations.length) {
    errors.push(`${label}: ${record.status} may not declare implementation code`);
  }
  if (record.status === 'PLACEHOLDER' && !implementations.length) {
    errors.push(`${label}: PLACEHOLDER requires at least one implementation scope`);
  }
  if (implementations.length && record.status === 'PROVEN' && !tests.length) {
    errors.push(`${label}: implemented PROVEN claim requires at least one test`);
  }

  for (const [index, item] of tests.entries()) {
    const itemLabel = `${label}.tests[${index}]`;
    if (!requireKeys(item, ['path', 'name', 'kind', 'sha256'], itemLabel, errors)) continue;
    for (const key of Object.keys(item)) {
      if (!['path', 'name', 'kind', 'sha256'].includes(key)) errors.push(`${itemLabel}: unknown field ${key}`);
    }
    if (!TEST_KINDS.has(item.kind)) errors.push(`${itemLabel}: invalid kind ${item.kind}`);
    if (typeof item.name !== 'string' || !item.name) errors.push(`${itemLabel}: name is required`);
    verifyDigest(root, item, itemLabel, errors);
    const testFile = safeFile(root, item.path, itemLabel, errors);
    if (testFile && existsSync(testFile)) {
      const source = readFileSync(testFile, 'utf8');
      const marker = `EVIDENCE-TEST: ${record.id} [${record.status}]`;
      if (!markerRegionContains(source, marker, item.name)) {
        errors.push(`${itemLabel}: test marker must precede ${item.name}`);
      }
      expectedMarkers.add(`EVIDENCE-TEST|${item.path}|${record.id}|${record.status}`);
    }
  }
}

function scanMarkers(root, scanRoot, expectedMarkers, recordsById, errors) {
  const markerPattern = /^\s*(?:\/\/|#|\/\*+|\*)\s*(EVIDENCE(?:-TEST)?):\s*([a-z0-9]+(?:[._-][a-z0-9]+)+)\s+\[(PROVEN|OBSERVED|HYPOTHESIS|UNKNOWN|PLACEHOLDER)\]/gm;
  for (const file of markerFiles(scanRoot)) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    let source;
    try {
      source = readFileSync(file, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    for (const match of source.matchAll(markerPattern)) {
      const [, type, id, status] = match;
      const key = `${type}|${relative}|${id}|${status}`;
      const entry = recordsById.get(id);
      if (!entry) errors.push(`${relative}: orphan ${type} marker for ${id}`);
      else if (entry.record.status !== status) {
        errors.push(`${relative}: ${type} marker says ${status}, record says ${entry.record.status}`);
      } else if (!expectedMarkers.has(key)) {
        errors.push(`${relative}: ${type} marker for ${id} is outside its declared scope`);
      }
    }
  }
}

function validateDependencies(recordsById, errors) {
  for (const [id, { record, file }] of recordsById) {
    const dependencies = Array.isArray(record.dependsOn) ? record.dependsOn : [];
    if (new Set(dependencies).size !== dependencies.length) errors.push(`${file}: duplicate dependency`);
    for (const dependency of dependencies) {
      const target = recordsById.get(dependency);
      if (!target) errors.push(`${file}: missing dependency ${dependency}`);
      else if (record.status === 'PROVEN' && target.record.status !== 'PROVEN') {
        errors.push(`${file}: PROVEN claim ${id} depends on ${dependency} [${target.record.status}]`);
      }
    }
  }

  const visiting = new Set();
  const visited = new Set();
  const visit = (id, trail) => {
    if (visiting.has(id)) {
      errors.push(`dependency cycle: ${[...trail, id].join(' -> ')}`);
      return;
    }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of recordsById.get(id)?.record.dependsOn ?? []) {
      if (recordsById.has(dependency)) visit(dependency, [...trail, id]);
    }
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of recordsById.keys()) visit(id, []);
}

export function checkEvidence({
  root = DEFAULT_ROOT,
  production = null,
  sabotage = '',
} = {}) {
  const repoRoot = path.resolve(root);
  const errors = [];
  const schemaPath = path.join(repoRoot, 'work', 'evidence', 'schema.json');
  if (!existsSync(schemaPath)) errors.push('work/evidence/schema.json is absent');
  else {
    try { JSON.parse(readFileSync(schemaPath, 'utf8')); } catch (error) {
      errors.push(`work/evidence/schema.json is invalid JSON: ${error.message}`);
    }
  }

  const claimDirectories = [];
  if (production) {
    // Repository-level records (shared runtime, vendored into several productions) are
    // loaded by a scoped run too: a production's vendored copy carries the shared
    // record's marker, which would otherwise read as an orphan.
    claimDirectories.push(path.join(repoRoot, 'work', 'evidence', 'claims'));
    claimDirectories.push(path.join(repoRoot, 'productions', production, 'work', 'evidence', 'claims'));
  } else {
    claimDirectories.push(path.join(repoRoot, 'work', 'evidence', 'claims'));
    const productions = path.join(repoRoot, 'productions');
    if (existsSync(productions)) {
      for (const entry of readdirSync(productions, { withFileTypes: true })) {
        if (entry.isDirectory()) claimDirectories.push(path.join(productions, entry.name, 'work', 'evidence', 'claims'));
      }
    }
  }
  const files = claimDirectories.flatMap((directory) => jsonFiles(directory)).sort();
  const recordsById = new Map();
  for (const file of files) {
    let record;
    try { record = JSON.parse(readFileSync(file, 'utf8')); } catch (error) {
      errors.push(`${path.relative(repoRoot, file)}: invalid JSON: ${error.message}`);
      continue;
    }
    const id = record?.id;
    if (typeof id === 'string' && recordsById.has(id)) {
      errors.push(`${path.relative(repoRoot, file)}: duplicate claim id ${id}`);
      continue;
    }
    if (typeof id === 'string') recordsById.set(id, {
      record,
      file: path.relative(repoRoot, file).split(path.sep).join('/'),
      absoluteFile: file,
    });
    else errors.push(`${path.relative(repoRoot, file)}: missing string id`);
  }

  const sabotageTarget = [...recordsById.values()].find(({ record }) => record.implementation?.length);
  if (sabotage === 'status' && sabotageTarget) sabotageTarget.record.status = 'HYPOTHESIS';
  if (sabotage === 'hash' && sabotageTarget) sabotageTarget.record.implementation[0].sha256 = '0'.repeat(64);
  if (sabotage === 'dependency' && sabotageTarget) sabotageTarget.record.dependsOn.push('missing.sabotage.claim');

  const expectedMarkers = new Set();
  for (const { record, absoluteFile } of recordsById.values()) {
    validateRecord(repoRoot, absoluteFile, record, errors, expectedMarkers);
  }
  validateDependencies(recordsById, errors);
  const markerRoot = production
    ? path.join(repoRoot, 'productions', production)
    : repoRoot;
  scanMarkers(repoRoot, markerRoot, expectedMarkers, recordsById, errors);

  const counts = Object.fromEntries([...STATUSES].map((status) => [status, 0]));
  let authentic = 0;
  let placeholders = 0;
  let tests = 0;
  for (const { record } of recordsById.values()) {
    if (STATUSES.has(record.status)) counts[record.status] += 1;
    for (const item of record.implementation ?? []) {
      if (item.mode === 'authentic') authentic += 1;
      if (item.mode === 'placeholder') placeholders += 1;
    }
    tests += record.tests?.length ?? 0;
  }
  if (!production && recordsById.size === 0) errors.push('repository-wide check discovered zero evidence records');
  return { errors, counts, records: recordsById.size, authentic, placeholders, tests };
}

function cliArguments(argv) {
  let production = null;
  let root = DEFAULT_ROOT;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--production') production = argv[++index];
    else if (argument.startsWith('--production=')) production = argument.slice('--production='.length);
    else if (argument === '--root') root = argv[++index];
    else if (argument.startsWith('--root=')) root = argument.slice('--root='.length);
    else throw new Error(`unknown argument ${argument}`);
  }
  if (production && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(production)) {
    throw new Error(`invalid production slug ${production}`);
  }
  return { root, production };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(THIS_FILE)) {
  let options;
  try { options = cliArguments(process.argv.slice(2)); } catch (error) {
    console.error(`FAIL  ${error.message}`);
    process.exit(2);
  }
  const result = checkEvidence({ ...options, sabotage: process.env.EVIDENCE_CHECK_SABOTAGE ?? '' });
  const summary = [...STATUSES].map((status) => `${status} ${result.counts[status]}`).join(', ');
  console.log(`evidence: ${result.records} record(s); ${summary}`);
  console.log(`scopes: ${result.authentic} authentic, ${result.placeholders} placeholder, ${result.tests} test(s)`);
  if (options.production && result.records === 0 && !result.errors.length) {
    console.log(`UNCLASSIFIED  ${options.production} has no evidence records yet`);
  }
  if (result.errors.length) {
    for (const error of result.errors) console.error(`FAIL  ${error}`);
    console.error(`evidence check failed with ${result.errors.length} finding(s)`);
    process.exit(1);
  }
  console.log('PASS  evidence registry is internally supported and current');
}
