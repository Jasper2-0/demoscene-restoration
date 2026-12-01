import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { drawSection03CueOverlay } from '../../web/js/section03-renderer.js';
const evidence = JSON.parse(fs.readFileSync(new URL('../re/section03-cue-overlay-evidence.json',import.meta.url)));
const read = ref => {
  const bytes = fs.readFileSync(new URL('../../../../'+ref.path,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),ref.sha256);
  return bytes;
};
// EVIDENCE-TEST: zilog.section03.cue-overlay [PROVEN]
test('Section 03 cue overlay reproduces every native output byte and obeys the cue equality', () => {
  const [record,before] = evidence.inputs.map(read);
  const expected = read(evidence.output);
  const actual = Uint8Array.from(before);
  assert.equal(drawSection03CueOverlay(actual,evidence.observation.cue,record),true);
  assert.deepEqual(Buffer.from(actual),expected);
  for (const cue of [0,2,3,17]) {
    const unchanged = Uint8Array.from(before);
    assert.equal(drawSection03CueOverlay(unchanged,cue,record),false);
    assert.deepEqual(Buffer.from(unchanged),before);
  }
});
