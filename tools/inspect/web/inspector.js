// inspector.js — scrub a port against its reference and see what is on screen.
//
// Generalises wonder's web/js/timeline-inspector.js, which did this for one
// demo with its effect list compiled in. Everything production-specific comes
// from the `window.__demo` adapter (tools/inspect/ADAPTER.md) inside the
// iframe, so this file works for any port that implements it.
//
// THE INTEGRATION, and the reason these are one tool rather than two: the
// timeline is drawn from the SWEEP's run.json — every sample it scored, every
// issue it raised — and clicking any of it drives the LIVE demo to that
// instant and shows the reference frame beside it. Sonnet's sweep could tell
// you a number was bad; wonder's inspector could tell you what was on screen.
// Neither could take you from "this part scores 0.54" to "…and here is the
// frame, here is the original, and here is what the renderer thought it was
// drawing" without a human copying timestamps between two tools.
import { defaultPlan } from '../plan.mjs';
import { installFacets } from './facets.js';

const qs = new URLSearchParams(location.search);
const PROD = qs.get('prod') ?? 'lapsus';
const TAG = qs.get('tag') ?? '';
const BASE = `/productions/${PROD}`;
const RUN = `${BASE}/work/verify/inspect/run${TAG ? `-${TAG}` : ''}.json`;

const $ = (s) => document.querySelector(s);
const demo = $('#demo');

const state = { run: null, schedule: [], samples: [], idx: 0, ready: false,
                tracker: [], notes: [],
                // LAYER ISOLATION. `only` is null for "the frame as the sweep saw it"
                // and an array for an explicit whitelist. It is reset on every
                // navigation: a subset carried to another instant would be a
                // different picture wearing the last one's score.
                only: null, deltas: null, baseR: null,
                // MARKED REGIONS. `regions` is what has been declared on disk;
                // `drag` is the box being dragged right now and is cleared on
                // navigation, because a rect is meaningless at another instant.
                regions: [], drag: null, draftScore: null };

// ---------------------------------------------------------------- boot
$('#title').textContent = PROD;

try {
  const res = await fetch(RUN);
  // fetch() does not throw on 404 — it resolves with ok:false and .json() then dies
  // on the error body, which is how a mistyped tag used to arrive here looking
  // exactly like "this production has never been swept".
  if (!res.ok) throw new Error(`${res.status} ${RUN.split('/').pop()}`);
  state.run = await res.json();
} catch (e) {
  const asked = RUN.split('/').pop();
  let avail = [];
  try { avail = (await (await fetch('/_inspect/runs')).json()).tags ?? []; } catch { /* older server */ }
  const known = avail.length
    ? `available: ${avail.map((t) => t === '' ? '(no tag)' : t).join(', ')}`
    : `run: node tools/inspect/sweep.mjs ${PROD}`;
  // Distinguish "wrong tag" from "never swept". They need different actions and the
  // symptom is identical: a timeline with no score trace.
  $('#meta').innerHTML = avail.length && TAG
    ? `<span style="color:#d6503f">no run for tag "${TAG}"</span> — looked for ${asked} · ${known}`
    : `no sweep yet — ${known}`;
}
// THE DEMO LOADS WITH THE QUERY THE SWEEP RAN WITH. run.json records it (sweep.mjs --query),
// and it used to be ignored: the iframe always got a bare ?inspect=1. For sonnet that is the
// REMASTER, while its blessed run (tag `original`) was swept on ?quality=original — so every
// frame on screen was a different path from the one its score describes, with nothing to say so.
// Only an inspect=1 query is taken; anything else falls back to the bare one.
const runQuery = state.run?.query ?? '';
demo.src = `${BASE}/web/index.html${/^\?(.*&)?inspect=1(&|$)/.test(runQuery) ? runQuery : '?inspect=1'}`;
if (runQuery && runQuery !== '?inspect=1') $('#title').textContent = `${PROD}  ${runQuery.replace(/^\?inspect=1&?/, '')}`;

if (state.run) {
  // CHRONOLOGICAL, ALWAYS. The plan is built part-by-part, and for a LAYERED
  // production the parts are not in start order — Wonder's clip table lists
  // effect_4106a0 (start 0), then 9.862, then 0 again. Drawn in array order the
  // score trace zigzags back and forth across the canvas and the "next sample"
  // key jumps around the show. Sorting by capture time costs nothing and is
  // correct for exclusive timelines too, where it is already the order.
  state.samples = [...state.run.samples].sort((a, b) => a.captureTime - b.captureTime);
  $('#meta').textContent =
    `${state.run.samples.length} samples · median r ${state.run.medianR} · ` +
    `${state.run.issues.length} issues · ${new Date(state.run.when).toLocaleString()}`;
}

// The adapter lives inside the iframe; wait for it rather than guessing.
await new Promise((res) => {
  const tick = () => {
    const w = demo.contentWindow;
    if (w && w.__demo) { state.ready = true; res(); }
    else setTimeout(tick, 150);
  };
  demo.addEventListener('load', tick);
  tick();
});
state.schedule = demo.contentWindow.__demo.schedule();
// LANE-PACK THE PART BARS. A production whose parts are exclusive needs one
// lane; a LAYERED one needs as many as its deepest overlap, or the bars paint
// over each other and only the last drawn is visible. Wonder runs four effects
// at once around t=37s. Greedy first-fit by start time: generic, and it
// degenerates to a single lane exactly when parts never overlap.
state.lanes = (() => {
  const ends = [];
  for (const p of [...state.schedule].sort((a, b) => a.captureStart - b.captureStart)) {
    let l = ends.findIndex((e) => e <= p.captureStart + 1e-9);
    if (l < 0) { l = ends.length; ends.push(0); }
    ends[l] = p.captureStart + p.dur;
    p.lane = l;
  }
  return Math.max(1, ends.length);
})();
/** Every part live at a given capture time — "what is under the cursor".
 *  Computed from schedule() alone, so no adapter has to implement it. */
const activeAt = (t) => state.schedule
  .filter((p) => t >= p.captureStart && t < p.captureStart + p.dur)
  .map((p) => p.name);
// THE LAYERS OF THE FRAME ON SCREEN, for the isolation panel. An adapter that knows its
// frame's layers better than the schedule does reports them as state().objects
// ([{id, …}], ids valid in render({only})); otherwise they are the schedule's live parts.
// sonnet needs it: its bands are exclusive, so by schedule every frame has ONE layer,
// while the frame is really text + border + scene (ADAPTER.md, "Isolating layers").
// Isolated renders keep reporting muted objects, so the list is stable under `only`.
const layersAt = (s) => {
  const o = demo.contentWindow?.__demo?.state?.()?.objects;
  return Array.isArray(o) && o.length ? o.map((x) => x.id) : activeAt(s.captureTime);
};
async function refreshTracker() {
  try {
    const t = await (await fetch('/_inspect/issues')).json();
    state.tracker = t.issues ?? [];
    if (t.error) $('#hint').textContent = `gh: ${t.error}`;
  } catch { state.tracker = []; }
  try { state.notes = await (await fetch('/_inspect/notes')).json(); } catch { state.notes = []; }
}
await refreshTracker();
if (!state.samples.length) {
  // No sweep on disk: still usable as a scrubber, just without scores.
  //
  // Uses the SAME grid the sweep would, via the shared default, so scrubbing an
  // unswept production lands on the instants a sweep would later score.
  // `plan()` is now an optional adapter override, so honour it when present.
  const d = demo.contentWindow.__demo;
  state.samples = (typeof d.plan === 'function' ? d.plan(2) : defaultPlan(d.schedule(), 2))
    .sort((a, b) => a.captureTime - b.captureTime);
}

// ---------------------------------------------------------------- timeline
const cv = document.createElement('canvas');
$('#timeline').append(cv);
const ctx = cv.getContext('2d');

function layout() {
  const r = $('#timeline').getBoundingClientRect();
  cv.width = Math.max(600, Math.floor(r.width * devicePixelRatio));
  cv.height = Math.floor(116 * devicePixelRatio);
  cv.style.width = '100%';
  draw();
}
const tSpan = () => {
  const a = Math.min(...state.samples.map((s) => s.captureTime));
  const b = Math.max(...state.samples.map((s) => s.captureTime));
  return [a, b];
};
const xOf = (t) => { const [a, b] = tSpan(); return 8 + (t - a) / ((b - a) || 1) * (cv.width - 16); };

function draw() {
  const D = devicePixelRatio;
  ctx.clearRect(0, 0, cv.width, cv.height);
  // Lanes share the same 16px band a single-lane production used, so an
  // exclusive timeline looks exactly as before and a layered one gets thinner
  // stacked bars rather than bars painted over each other.
  const barY = 6 * D, bandH = 16 * D;
  const partLaneH = bandH / state.lanes;
  const plotY = 30 * D, plotH = 60 * D;

  // part bars, alternating so boundaries read at a glance
  state.schedule.forEach((p, i) => {
    const x0 = xOf(p.captureStart), x1 = xOf(p.captureStart + p.dur);
    const y = barY + (p.lane ?? 0) * partLaneH;
    ctx.fillStyle = i % 2 ? '#1d242b' : '#232b34';
    ctx.fillRect(x0, y, Math.max(1, x1 - x0), Math.max(1, partLaneH - D));
    // colour the bar by the part's median score when we have one
    const ps = state.run?.parts?.find((x) => x.name === p.name);
    if (ps) {
      ctx.fillStyle = ps.medianR >= 0.75 ? '#46b36b' : ps.medianR >= 0.55 ? '#d1a13a' : '#d6503f';
      ctx.fillRect(x0, y + partLaneH - 3 * D, Math.max(1, x1 - x0), 2 * D);
    }
    // Only label when the lane is tall enough to read; with many lanes the
    // hover readout carries the names instead.
    if (x1 - x0 > 40 * D && partLaneH > 9 * D) {
      ctx.fillStyle = '#8d97a2';
      ctx.font = `${9 * D}px ui-monospace, monospace`;
      ctx.fillText(p.name, x0 + 3 * D, y + partLaneH - 4 * D);
    }
  });

  // score trace
  if (state.samples[0]?.r !== undefined) {
    ctx.strokeStyle = '#2b333c'; ctx.lineWidth = 1 * D;
    for (const g of [0.55, 0.75]) {
      const y = plotY + plotH - g * plotH;
      ctx.beginPath(); ctx.moveTo(8 * D, y); ctx.lineTo(cv.width - 8 * D, y); ctx.stroke();
    }

    // Each part's CEILING, dashed across its own window: the reference's
    // self-correlation, i.e. the score no port can exceed there. The gap
    // between the trace and the dashes is the reachable error; a trace
    // touching the dashes is a part that is FINISHED however low its number.
    ctx.setLineDash([4 * D, 3 * D]);
    ctx.strokeStyle = '#8d97a2'; ctx.lineWidth = 1 * D;
    for (const p of state.schedule) {
      const c = state.run?.parts?.find((x) => x.name === p.name)?.ceiling;
      if (c == null) continue;
      const y = plotY + plotH - c * plotH;
      ctx.beginPath();
      ctx.moveTo(xOf(p.captureStart), y); ctx.lineTo(xOf(p.captureStart + p.dur), y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.beginPath();
    state.samples.forEach((s, i) => {
      const x = xOf(s.captureTime), y = plotY + plotH - Math.max(0, s.r) * plotH;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.strokeStyle = '#5aa9e6'; ctx.lineWidth = 1.5 * D; ctx.stroke();

    if ($('#showIssues').checked) {
      for (const s of state.samples) {
        if (s.r >= 0.55) continue;
        ctx.fillStyle = '#d6503f';
        ctx.beginPath();
        ctx.arc(xOf(s.captureTime), plotY + plotH - Math.max(0, s.r) * plotH, 3 * D, 0, 7);
        ctx.fill();
      }
    }
  }

  // ---- ISSUE LANE. Issues are only useful on a timeline if they are ON it.
  // The two kinds know their place differently: a sweep issue names a PART, so
  // it spans that part's window; a note names an INSTANT, so it pins there.
  const laneY = plotY + plotH + 6 * D, laneH = 8 * D;
  for (const it of state.tracker) {
    if (it.state !== 'OPEN' && !$('#showIssues').checked) continue;
    const open = it.state === 'OPEN';
    ctx.globalAlpha = open ? 1 : 0.28;
    // note-backed issues are drawn from state.notes below, so skip them here
    if (it.kind === 'note') { ctx.globalAlpha = 1; continue; }
    if (it.from != null) {
      const x0 = xOf(it.from), x1 = xOf(it.to);
      ctx.fillStyle = it.sev === 'major' || it.sev === 'error' ? '#d6503f' : '#d1a13a';
      ctx.fillRect(x0, laneY + (open ? 0 : 2 * D), Math.max(2 * D, x1 - x0),
        open ? laneH : laneH - 4 * D);
    }
    ctx.globalAlpha = 1;
  }

  // Notes pin at their own instant, whether or not they were filed — an
  // observation is worth seeing on the timeline the moment it is made, and
  // waiting for a round trip to GitHub to show it would be backwards.
  for (const n of state.notes) {
    if (n.captureTime == null) continue;
    const x = xOf(n.captureTime);
    ctx.fillStyle = n.status === 'done' ? '#4a4a5e' : '#9a6ce6';
    ctx.beginPath();
    ctx.moveTo(x, laneY - 3 * D); ctx.lineTo(x + 4 * D, laneY + laneH);
    ctx.lineTo(x - 4 * D, laneY + laneH); ctx.closePath(); ctx.fill();
  }

  // playhead
  const cur = state.samples[state.idx];
  if (cur) {
    const x = xOf(cur.captureTime);
    ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1 * D;
    ctx.beginPath(); ctx.moveTo(x, 2 * D); ctx.lineTo(x, cv.height - 2 * D); ctx.stroke();
  }
}
addEventListener('resize', layout);

$('#timeline').addEventListener('click', (e) => {
  const r = cv.getBoundingClientRect();
  const t = (() => {
    const [a, b] = tSpan();
    return a + ((e.clientX - r.left) / r.width) * (b - a);
  })();
  // nearest sample, so scrubbing always lands on something we can score
  let best = 0, bd = Infinity;
  state.samples.forEach((s, i) => {
    const d = Math.abs(s.captureTime - t);
    if (d < bd) { bd = d; best = i; }
  });
  go(best);
});

// ---------------------------------------------------------------- panels
const fmt = (v) => typeof v === 'number' ? (Number.isInteger(v) ? v : v.toFixed(3)) : String(v);

// ---------------------------------------------------------------- layers
// The adapter says whether it can composite a subset; without that the panel would
// offer controls that silently do nothing (ADAPTER.md, `features.only`).
const canIsolate = () => !!demo.contentWindow?.__demo?.features?.only;

// Render the CURRENT sample under the current whitelist. `only: null` is omitted
// entirely rather than passed, so a port that ignores the field behaves as before.
async function renderCurrent() {
  const s = state.samples[state.idx];
  return demo.contentWindow.__demo.render({
    part: s.part, local: s.local, ...(state.only ? { only: state.only } : {}),
  });
}

// Score whatever is on the canvas against the sweep's cached reference, through the
// SAME metric the sweep uses — see the note on POST /_inspect/score in serve.mjs.
// `region`, when given, is a rect in COMPARISON space and is a different thing
// from frameRect: frameRect corrects the geometry of our frame before the
// scale, the region restricts the measurement afterwards, on both sides.
//
// A BLANK READBACK IS NOT A SCORE OF ZERO. The demo presents through WebGL, and
// a WebGL drawing buffer is discarded once the frame has been composited — so
// `toDataURL` on a canvas that is visibly showing the city can still hand back
// a fully black PNG, with no error anywhere. Scored against a lit reference
// that reads r 0.000: a confident, wrong number, produced at exactly the moment
// someone is deciding whether they have found a defect. (Measured: the live
// path returned 0.0000 for a region the sweep scores 0.913.)
//
// It cannot be told from a genuinely black frame by looking at the pixels — but
// the SWEEP already measured this sample's mean luma, so if it saw a lit frame
// where we now see none, the readback failed rather than the renderer. That is
// the discriminator, and it is why `expectMean` is passed in.
//
// Loading the iframe with ?present=2d would make readback work, and is NOT done
// on purpose: the two presenters do not produce the same picture (measured —
// 63% of pixels differ, r 0.9967), so the live number would quietly stop
// agreeing with the gate, which is the drift this whole path exists to prevent.
async function scoreCanvas(captureTime, region = null, expectMean = null) {
  const png = demo.contentWindow.document.querySelector('canvas').toDataURL('image/png');
  const frameRect = demo.contentWindow.__demo.frameRect?.() ?? null;
  const res = await fetch('/_inspect/score', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ png, captureTime, frameRect, region }),
  });
  const out = await res.json();
  if (out.meanOurs === 0 && expectMean > 1) {
    out.readbackBlank = true;
    out.error = 'canvas readback came back blank — the WebGL drawing buffer was '
      + 'already discarded, so there is nothing to score here';
  }
  return out;
}

function paintLayers(s) {
  const block = $('#layerBlock');
  if (!canIsolate()) { block.hidden = true; return; }
  block.hidden = false;
  const live = layersAt(s);
  const on = state.only ? new Set(state.only) : new Set(live);
  $('#layers').innerHTML = live.map((name) => {
    const d = state.deltas?.get(name);
    // A layer whose removal RAISES the score is drawing something wrong. That is the
    // signal worth hunting, so it is the one that gets a colour.
    const cls = d === undefined ? '' : d > 0.002 ? 'helps' : d < -0.002 ? 'hurts' : '';
    const shown = d === undefined ? '' : `${d >= 0 ? '+' : ''}${d.toFixed(3)}`;
    return `<div class="layerRow ${on.has(name) ? '' : 'off'}" data-name="${name}">`
      + `<input type="checkbox" ${on.has(name) ? 'checked' : ''}>`
      + `<span class="nm" title="solo this layer">${name}</span>`
      + `<span class="d ${cls}">${shown}</span></div>`;
  }).join('') || '<div class="layerRow"><span class="nm">nothing live here</span></div>';

  const note = $('#layerNote');
  if (state.baseR !== null) {
    // Say what the number IS. It is not the layer's score — the reference is always
    // the full composite — and removing a layer also changes the GL state the ones
    // after it inherit, so this is a contribution to THIS frame, not a verdict.
    note.innerHTML = `r with all layers <b>${state.baseR.toFixed(3)}</b><br>`
      + 'delta = how much r falls when that layer is removed';
  } else {
    note.textContent = live.length > 1
      ? 'toggle to re-render · click a name to solo · measure scores each layer'
      : 'only one layer live here';
  }
}

$('#layers').addEventListener('click', async (e) => {
  const row = e.target.closest('.layerRow');
  if (!row?.dataset.name) return;
  const s = state.samples[state.idx];
  const live = layersAt(s);
  const on = new Set(state.only ?? live);
  if (e.target.classList.contains('nm')) {
    // clicking the name solos, unless it is already the only one — then restore
    state.only = (state.only?.length === 1 && state.only[0] === row.dataset.name) ? null : [row.dataset.name];
  } else {
    if (on.has(row.dataset.name)) on.delete(row.dataset.name); else on.add(row.dataset.name);
    state.only = live.filter((n) => on.has(n));   // keep native compositing order
  }
  await renderCurrent();
  paintLayers(s);
});

$('#layerAll').addEventListener('click', async () => {
  state.only = null;
  await renderCurrent();
  paintLayers(state.samples[state.idx]);
});

$('#layerMeasure').addEventListener('click', async () => {
  const s = state.samples[state.idx];
  const live = layersAt(s);
  const note = $('#layerNote');
  note.textContent = `measuring ${live.length + 1} renders…`;
  try {
    await demo.contentWindow.__demo.render({ part: s.part, local: s.local, only: live });
    const base = await scoreCanvas(s.captureTime, null, s.meanOurs ?? null);
    if (base.error) { note.textContent = base.error; return; }
    const deltas = new Map();
    for (const name of live) {
      await demo.contentWindow.__demo.render({
        part: s.part, local: s.local, only: live.filter((n) => n !== name),
      });
      const without = await scoreCanvas(s.captureTime, null, s.meanOurs ?? null);
      if (without.error) { note.textContent = without.error; return; }
      deltas.set(name, base.r - without.r);
    }
    state.deltas = deltas;
    state.baseR = base.r;
  } finally {
    await renderCurrent();          // put the view back the way the user left it
  }
  paintLayers(s);
});

async function go(i) {
  state.idx = Math.max(0, Math.min(state.samples.length - 1, i));
  const s = state.samples[state.idx];
  // A whitelist belongs to ONE instant; carrying it forward would show a subset
  // labelled with the next sample's score.
  state.only = null; state.deltas = null; state.baseR = null;
  // Likewise a half-drawn box: it is a rect on THIS frame, and carrying it to
  // the next instant would silently re-target it.
  state.drag = null; state.draftScore = null;
  const info = await demo.contentWindow.__demo.render({ part: s.part, local: s.local });
  paintLayers(s);

  // WHAT IS UNDER THE CURSOR. On a layered timeline the sample is filed under
  // one part but the FRAME is everything live at that instant, so a low score
  // does not indict the part it is filed under. Name the others.
  const live = activeAt(s.captureTime).filter((n) => n !== s.part);
  const pos = demo.contentWindow.__demo.positionAt?.(s.captureTime);
  const ceil = state.run?.parts?.find((x) => x.name === s.part)?.ceiling;
  $('#where').innerHTML =
    `<b>${s.part}</b> <span>local ${s.local.toFixed?.(2) ?? s.local}s · show ${s.captureTime.toFixed(2)}s` +
    (pos ? ` · ${pos}` : '') +
    (s.r !== undefined ? ` · r ${s.r.toFixed(3)}${ceil != null ? ` / ceiling ${ceil.toFixed(3)}` : ''} · rmse ${s.rmse?.toFixed?.(1) ?? '—'}` : '') +
    (live.length ? `<br>also live: ${live.join(', ')}` : '') + '</span>';

  const rows = Object.entries(info ?? {})
    .filter(([k]) => k !== 'probe' && k !== 'scene' && k !== 't')
    .map(([k, v]) => `<tr><td>${k}</td><td${k === 'glError' && v ? ' style="color:#d6503f"' : ''}>${fmt(v)}</td></tr>`);
  $('#info').innerHTML = rows.join('') || '<tr><td>no info</td><td></td></tr>';

  // resources: whatever the adapter reports, plus the part's own assets if it
  // offers them. Kept generic — a production that knows its textures can say so.
  const assets = (demo.contentWindow.__demo.assets?.(s.part)) ?? null;
  $('#assets').innerHTML = assets?.length
    ? assets.map((a) => `<div>${a}</div>`).join('')
    : '<div>—</div>';

  // Reference frame: the sweep caches one per sample, so no video decoding here.
  //
  // Asked for by TIME, not by filename. The capture rect is part of the cached
  // file's name and the browser has no prod.json to build it from — this page
  // used to guess `ref_<t>.png` and on every production that declares a rect
  // (nowhere) the reference pane silently showed nothing at all.
  $('#ref').src = `/_inspect/ref?t=${s.captureTime.toFixed(3)}`;
  $('#ref').onload = paintOverlays;

  // Everything filed against this part: the tracker where we have it (so an
  // issue number is one click away) and the sweep's own findings otherwise.
  const tracked = state.tracker.filter((x) => x.part === s.part);
  const here = (state.run?.issues ?? []).filter((x) => x.part === s.part);
  $('#issuesHere').innerHTML = tracked.length
    ? tracked.map((x) => `<div><i class="sev ${x.sev ?? 'minor'}"></i>` +
        `<a href="${x.url}" target="_blank">#${x.number}</a> ${x.title}` +
        `${x.state !== 'OPEN' ? ' <span style="color:var(--dim)">(closed)</span>' : ''}</div>`).join('')
    : here.length
      ? here.map((x) => `<div><i class="sev ${x.sev}"></i>${x.text}</div>`).join('')
      : '<div style="color:var(--dim)">none for this part</div>';

  const mine = state.notes.filter((n) => n.part === s.part);
  $('#noteList').innerHTML = mine.length
    ? mine.slice(0, 6).map((n) => `<div><b>${n.local}s</b> ${n.text.split('\n')[0]}` +
        `${n.issue?.number ? ` · #${n.issue.number}` : ''}</div>`).join('')
    : '';

  paintRegionList();
  paintOverlays();
  draw();
}

// ---------------------------------------------------------------- regions
//
// Mark an AREA of the frame and let the sweep re-measure it on every run.
//
// WHY, in one number: state-of-mind's `city` part scores a healthy median r
// 0.903 while ten of its objects are visibly destroyed by a bad mesh weld. The
// broken objects are a small share of a busy frame, so the whole-frame score
// cannot see them — it reads as one of the better parts. A box drawn round one
// of them scores 0.673, and THAT GAP is the finding. A whole-frame number
// cannot tell "a small thing is badly wrong" from "everything is slightly
// off"; this is how you ask the second question.
//
// THE RECT LIVES IN COMPARISON SPACE (640x480) — what every tool under
// tools/inspect/ measures in. Not canvas pixels: the canvas is 640x480 on some
// productions and 960x960 on ptct, so a canvas-space rect would mean different
// things in different productions and would not survive a change of capture
// geometry.
const CW = 640, CH = 480;      // compare.mjs's W,H; that module is node-only.
// Mirrors regions.mjs MIN_SIDE. The SERVER is authoritative and will refuse a
// smaller one with a reason — this only greys the button out early.
const MIN_SIDE = 32;

/**
 * The affine map from comparison space to CLIENT pixels for one pane:
 *
 *     clientX = ox + X * sx        clientY = oy + Y * sy
 *
 * Both directions are derived from this ONE object. The timeline has a forward
 * xOf() and a separately written inverse inside its click handler; they have
 * not drifted yet, but adding a second hand-written pair here would be asking
 * for it.
 *
 * Neither pane can be assumed to map 1:1 onto its element. The demo letterboxes
 * its canvas with its own CSS inside the iframe, and #ref is object-fit:contain
 * — so the true content rect is measured on each side rather than computed from
 * the pane.
 */
function mapOf(which) {
  if (which === 'ref') {
    const img = $('#ref');
    if (!img.naturalWidth || !img.naturalHeight) return null;
    const b = img.getBoundingClientRect();
    const s = Math.min(b.width / img.naturalWidth, b.height / img.naturalHeight);
    return {
      ox: b.x + (b.width - img.naturalWidth * s) / 2, sx: s * (img.naturalWidth / CW),
      oy: b.y + (b.height - img.naturalHeight * s) / 2, sy: s * (img.naturalHeight / CH),
    };
  }
  const win = demo.contentWindow;
  const cvs = win?.document?.querySelector('canvas');
  if (!cvs) return null;
  const f = demo.getBoundingClientRect(), r = cvs.getBoundingClientRect();
  // frameRect is the sub-rect of the canvas the demo actually draws into, in
  // CANVAS pixels — the same declaration the sweep crops our frames by, so a
  // region drawn here lands where the sweep will measure it.
  const fr = win.__demo?.frameRect?.() ?? { x: 0, y: 0, w: cvs.width, h: cvs.height };
  const px = r.width / cvs.width, py = r.height / cvs.height;   // css px per canvas px
  return {
    ox: f.x + r.x + fr.x * px, sx: px * fr.w / CW,
    oy: f.y + r.y + fr.y * py, sy: py * fr.h / CH,
  };
}
const toComp = (m, cx, cy) => ({ x: (cx - m.ox) / m.sx, y: (cy - m.oy) / m.sy });
const toClient = (m, X, Y) => ({ x: m.ox + X * m.sx, y: m.oy + Y * m.sy });

const clampComp = (v, hi) => Math.max(0, Math.min(hi, v));
const draftRect = () => {
  const d = state.drag;
  if (!d) return null;
  const x = Math.round(Math.min(d.x0, d.x1)), y = Math.round(Math.min(d.y0, d.y1));
  return { x, y, w: Math.round(Math.abs(d.x1 - d.x0)), h: Math.round(Math.abs(d.y1 - d.y0)) };
};

/** Regions that apply to the sample on screen. Mirrors regions.mjs regionsFor. */
const regionsHere = (s) => state.regions.filter((g) => {
  if (g.status && g.status !== 'open') return false;
  if (g.scope === 'show') return true;
  if (g.part !== s.part) return false;
  return g.scope === 'part' || Math.abs(g.local - s.local) < 1e-9;
});

function paintOverlay(which) {
  const cv = which === 'ours' ? $('#ovOurs') : $('#ovRef');
  const b = cv.getBoundingClientRect();
  if (b.width < 2) return;
  const D = devicePixelRatio;
  // ONLY WHEN IT ACTUALLY CHANGED. Assigning to canvas.width RESETS the
  // element even when the value is identical, and this runs on every
  // pointermove — in Safari that reset drops the active pointer capture, so
  // the pointerup ending a drag was never delivered and the box stayed stuck
  // to the cursor. Cheap to avoid, and the reset was pure waste anyway.
  const w = Math.round(b.width * D), h = Math.round(b.height * D);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d');
  g.setTransform(D, 0, 0, D, 0, 0);
  g.clearRect(0, 0, b.width, b.height);
  const m = mapOf(which);
  if (!m) return;
  // comparison rect -> this overlay's own pixels
  const place = (t) => {
    const a = toClient(m, t.x, t.y), c = toClient(m, t.x + t.w, t.y + t.h);
    return [a.x - b.x, a.y - b.y, c.x - a.x, c.y - a.y];
  };
  g.lineWidth = 1.5;
  g.font = '11px ui-monospace, monospace';
  // Keep a label inside the pane and off the box it belongs to. Drawn above by
  // default and below when the box is against the top edge.
  const label = (text, x, y, h, colour) => {
    g.fillStyle = colour;
    const w = g.measureText(text).width;
    g.fillText(text, Math.max(2, Math.min(x + 2, b.width - w - 2)),
      y < 14 ? y + h + 12 : y - 4);
  };
  const s = state.samples[state.idx];
  for (const reg of s ? regionsHere(s) : []) {
    const [x, y, w, h] = place(reg.rect);
    g.strokeStyle = '#4ea1d3'; g.fillStyle = 'rgba(78,161,211,.10)';
    g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    const scored = (state.run?.regions ?? []).find((v) => v.id === reg.id);
    label(reg.label + (scored?.medianR != null ? `  r ${scored.medianR.toFixed(3)}` : ''),
      x, y, h, '#4ea1d3');
  }
  const d = draftRect();
  if (d && state.drag?.which) {
    const [x, y, w, h] = place(d);
    const ok = d.w >= MIN_SIDE && d.h >= MIN_SIDE;
    g.strokeStyle = ok ? '#e0b341' : '#d6503f';
    g.setLineDash([4, 3]); g.strokeRect(x, y, w, h); g.setLineDash([]);
    // Always below the box: a draft usually sits on top of a persisted region
    // whose label already owns the space above it.
    label(`${d.w}x${d.h}`, x, y + h + 2, 0, g.strokeStyle);
  }
}
// BOTH panes, always. A region drawn on ours is drawn on the reference too,
// which is the visible proof that the two mappings agree — if the box lands on
// different content on each side, one of them is wrong.
const paintOverlays = () => { paintOverlay('ours'); paintOverlay('ref'); };

function armRegion() {
  const d = draftRect();
  const el = $('#regionDraft'), btn = $('#regionSave');
  if (!d || !d.w || !d.h) {
    el.textContent = 'drag on either frame to mark an area';
    el.className = 'dim'; btn.disabled = true; return;
  }
  const ok = d.w >= MIN_SIDE && d.h >= MIN_SIDE;
  el.className = ok ? 'armed' : 'err';
  el.textContent = ok
    ? `${d.w}x${d.h} at ${d.x},${d.y}${state.draftScore ? `   ${state.draftScore}` : ''}`
    : `${d.w}x${d.h} — too small; ${MIN_SIDE}x${MIN_SIDE} is the floor, below it the `
      + 'score is capture compression noise';
  btn.disabled = !ok;
}

// THE DRAG LISTENS ON THE WINDOW, NOT ON THE CANVAS.
//
// The obvious shape — down/move/up all on the overlay, held together by
// setPointerCapture — is the one that broke in Safari: the release was never
// delivered and the box stayed glued to the cursor. Pointer capture is the
// fragile part. It is silently dropped when the element is disturbed (see the
// canvas.width note in paintOverlay), and it is the only thing making a
// pointerup outside the canvas come back to it.
//
// Watching the window removes the dependency entirely: wherever the release
// happens — over the sidebar, over the other pane, outside the viewport — the
// drag ends. `state.drag.which` already records which pane owns the gesture, so
// nothing is lost by not binding per element. pointercancel is handled too,
// because a gesture the browser takes away must not leave a live drag behind.
for (const which of ['ours', 'ref']) {
  const cv = which === 'ours' ? $('#ovOurs') : $('#ovRef');
  cv.addEventListener('pointerdown', (e) => {
    if (e.button != null && e.button !== 0) return;      // left button only
    const m = mapOf(which); if (!m) return;
    const p = toComp(m, e.clientX, e.clientY);
    state.drag = { which, x0: clampComp(p.x, CW), y0: clampComp(p.y, CH),
                   x1: clampComp(p.x, CW), y1: clampComp(p.y, CH) };
    state.draftScore = null;
    // Best-effort only, and never relied upon: it keeps the cursor sensible
    // while dragging, and Safari may discard it at any moment.
    try { cv.setPointerCapture(e.pointerId); } catch { /* not required */ }
    e.preventDefault();
    paintOverlays(); armRegion();
  });
  // Belt and braces for the same Safari behaviour the CSS guards against.
  cv.addEventListener('dragstart', (e) => e.preventDefault());
}

addEventListener('pointermove', (e) => {
  // `done` is what makes the release stick. The drag object has to OUTLIVE the
  // gesture — the draft box stays on screen to be named and saved — so it
  // cannot simply be cleared on pointerup, and without this flag every later
  // mouse move went on resizing the box as though the button were still held.
  // That is indistinguishable from "the release did not register".
  if (!state.drag || state.drag.done) return;
  const m = mapOf(state.drag.which); if (!m) return;
  const p = toComp(m, e.clientX, e.clientY);
  state.drag.x1 = clampComp(p.x, CW); state.drag.y1 = clampComp(p.y, CH);
  paintOverlays(); armRegion();
});

addEventListener('pointercancel', () => {
  if (!state.drag) return;
  state.drag = null; state.draftScore = null;
  paintOverlays(); armRegion();
});

addEventListener('pointerup', async () => {
  {
    if (!state.drag || state.drag.done) return;
    state.drag.done = true;
    const d = draftRect();
    armRegion();
    if (!d || d.w < MIN_SIDE || d.h < MIN_SIDE) return;
    // Score it immediately, server-side, through the same ffmpeg path the sweep
    // uses. Seeing the number before committing is most of the value: it says
    // whether the thing you can see is a thing the metric can see.
    try {
      const s = state.samples[state.idx];
      // RE-RENDER FIRST. The canvas is not a still: by the time a pointer
      // gesture ends the drawing buffer may have been cleared by compositing,
      // and toDataURL then yields black with no error at all. Scored against a
      // live reference that reads as r 0.000 — a confident, wrong number
      // exactly where someone is deciding whether they found a defect. Every
      // other caller of scoreCanvas renders immediately before it for this
      // reason; this one was measured disagreeing with the sweep (0.000 against
      // 0.913 on city@2.50) before it did the same.
      await renderCurrent();
      const out = await scoreCanvas(s.captureTime, d, s.meanOurs ?? null);
      // No number rather than a wrong one. The region is still markable — the
      // sweep will measure it properly on the next run, which is the number
      // that counts anyway.
      state.draftScore = out?.readbackBlank ? '(live score unavailable here)'
        : out?.region ? `r ${out.region.r.toFixed(4)}`
        : out?.regionError ? `— ${out.regionError}` : null;
      armRegion();
    } catch { /* the region is still markable without a live score */ }
  }
});

async function refreshRegions() {
  try {
    const r = await (await fetch('/_inspect/regions')).json();
    state.regions = r.regions ?? [];
  } catch { state.regions = []; }
}

function paintRegionList() {
  const s = state.samples[state.idx];
  const here = s ? regionsHere(s) : [];
  $('#regionList').innerHTML = here.length
    ? here.map((g) => {
        const v = (state.run?.regions ?? []).find((x) => x.id === g.id);
        const num = v?.medianR != null
          ? `${v.medianR.toFixed(3)}${v.deltaVsPart != null
              ? ` (${v.deltaVsPart >= 0 ? '+' : ''}${v.deltaVsPart.toFixed(3)})` : ''}`
          : 'unswept';
        return `<div><b>${g.label}</b><span class="num">${num}</span>`
          + `<button data-region="${g.id}" title="remove this region">×</button></div>`;
      }).join('')
    : '<div style="color:var(--dim)">none here</div>';
  for (const b of $('#regionList').querySelectorAll('button[data-region]')) {
    b.onclick = async () => {
      await fetch('/_inspect/region/delete', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: b.dataset.region }),
      });
      await refreshRegions(); paintRegionList(); paintOverlays();
    };
  }
}

$('#regionSave').onclick = async () => {
  const st = $('#regionStatus');
  const d = draftRect();
  const s = state.samples[state.idx];
  const scope = $('#regionScope').value;
  const label = $('#regionLabel').value.trim();
  if (!d) { st.className = 'err'; st.textContent = 'draw a box first'; return; }
  if (!label) { st.className = 'err'; st.textContent = 'give it a name — it is how it reads in issues.md'; return; }
  st.className = ''; st.textContent = 'marking…';
  try {
    const res = await fetch('/_inspect/region', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        scope, label, rect: d,
        part: scope === 'show' ? null : s.part,
        local: scope === 'sample' ? s.local : null,
        note: $('#noteText').value.trim() || null,
      }),
    });
    const out = await res.json();
    if (out.error) throw new Error(out.error);
    st.className = 'ok';
    st.textContent = `marked · the next sweep will measure it${
      scope === 'show' ? ' on every sample' : scope === 'part' ? ` on all of ${s.part}` : ' here'}`;
    $('#regionLabel').value = '';
    state.drag = null; state.draftScore = null;
    await refreshRegions();
    armRegion(); paintRegionList(); paintOverlays();
  } catch (e) {
    st.className = 'err'; st.textContent = String(e.message ?? e);
  }
};

// ---- recording an observation.
//
// The point is not the text — it is that the text arrives with the frame
// already attached. Everything the tool knows about this instant goes with it,
// including the rendered pixels, so whoever picks it up is not re-deriving a
// timestamp and hoping they land on the same frame.
/**
 * Is a captured PNG entirely black? Decoded rather than inspected as bytes,
 * because a black PNG and a lit one differ by a handful of compressed bytes
 * and there is no cheaper honest test. Sampled, not exhaustive — one lit pixel
 * anywhere is enough to say the readback worked.
 */
const isBlank = (dataUrl) => new Promise((res) => {
  const im = new Image();
  im.onerror = () => res(false);           // undecodable is not evidence of blankness
  im.onload = () => {
    const c = document.createElement('canvas');
    c.width = Math.min(im.naturalWidth, 320); c.height = Math.min(im.naturalHeight, 200);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, c.width, c.height);
    try {
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 8 || d[i + 1] > 8 || d[i + 2] > 8) return res(false);
      }
      res(true);
    } catch { res(false); }
  };
  im.src = dataUrl;
});

$('#noteSend').onclick = async () => {
  const text = $('#noteText').value.trim();
  const st = $('#noteStatus');
  if (!text) { st.className = 'err'; st.textContent = 'say what is wrong first'; return; }
  const s = state.samples[state.idx];
  st.className = ''; st.textContent = 'recording…';
  // THE SHOT IS THE EVIDENCE, so a blank one is worse than none. Grabbing the
  // canvas as it stood used to hand back a fully black PNG whenever the WebGL
  // drawing buffer had already been composited away — every one of the first
  // five notes filed against this production carried a black rectangle as its
  // proof. Re-render first, then check: if our frame reads empty where the
  // sweep measured a lit one, the readback failed rather than the renderer,
  // and the note should say so instead of attaching a black image.
  let ourPng = null;
  let shotNote = null;
  try {
    await renderCurrent();
    ourPng = demo.contentWindow.document.querySelector('canvas').toDataURL('image/png');
    if (await isBlank(ourPng) && (s.meanOurs ?? 0) > 1) {
      ourPng = null;
      shotNote = 'our frame could not be captured here — the canvas readback came '
        + 'back blank while the sweep measured a lit frame, so no "ours" image is attached';
    }
  } catch { /* tainted or gone; the note is still worth having */ }
  try {
    const r = await fetch('/_inspect/note', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        part: s.part, local: s.local, captureTime: s.captureTime,
        r: s.r ?? null, rmse: s.rmse ?? null, text,
        info: await demo.contentWindow.__demo.state?.() ?? null,
        assets: demo.contentWindow.__demo.assets?.(s.part) ?? null,
        ourPng, shotNote, file: $('#noteFile').checked,
      }),
    });
    const out = await r.json();
    if (out.error) throw new Error(out.error);
    st.className = 'ok';
    st.textContent = out.issue
      ? (out.issue.action === 'comment' ? `recorded · commented on #${out.issue.number}`
                                        : `recorded · opened ${out.issue.url}`)
      : `recorded${out.issueError ? ` (github: ${out.issueError})` : ''}`;
    $('#noteText').value = '';
    await refreshTracker();
    await go(state.idx);
  } catch (e) {
    st.className = 'err'; st.textContent = String(e.message ?? e);
  }
};
// cmd/ctrl-enter sends, because a textarea swallows plain enter
$('#noteText').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('#noteSend').click();
});

$('#prev').onclick = () => go(state.idx - 1);
$('#next').onclick = () => go(state.idx + 1);
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') go(state.idx - 1);
  if (e.key === 'ArrowRight') go(state.idx + 1);
});
$('#showIssues').onchange = draw;
$('#showRef').onchange = () => $('#stage').classList.toggle('solo', !$('#showRef').checked);

// Facet overlay (facets.js): a remaster aid. It wraps __demo.render, so every step,
// scrub and layer solo repaints it; off, it is inert.
// NEVER ALLOWED TO BREAK THE INSPECTOR: this runs before go(0), so a throw here would stop the
// first render and leave the demo pane black (an ?inspect=1 page draws nothing by itself) — e.g.
// a cached index.html from before the panel existed, with none of its elements.
try { installFacets({ demo, $, rerender: renderCurrent }); }
catch (e) { console.warn('[inspect] facets panel unavailable:', e); }

await refreshRegions();
layout();
await go(0);
// The overlays are sized from their laid-out boxes, and the reference image
// may not have decoded by the first paint. Repaint once both have settled.
addEventListener('resize', paintOverlays);
requestAnimationFrame(() => { armRegion(); paintOverlays(); });
