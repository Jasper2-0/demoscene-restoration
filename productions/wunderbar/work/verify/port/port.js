// port.js — run the PORT through exactly the clock schedule an oracle recording used, and
// publish what its last frame submitted (window.__port) for work/verify/port-vs-oracle.mjs.
//
//   index.html?schedule=ff=500000,start=44000000,step=100000,hold=45000000&repeat=4
//
// The oracle (work/oracle/wbhook) renders: the startup frame at clock 0, one loop iteration
// per clock value (clockMicros), and then `repeat` further iterations at the held clock
// before the recorded one. The recorded frame is the LAST frame run here.
import { Demo } from '/web/js/demo.js';
import { clockMicros, parseSchedule, secondsOf } from '/web/js/schedule.js';

const q = new URLSearchParams(location.search);
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };

async function run() {
  // ?timeline=<url>: the timeline the oracle recording was made with (editor-run.sh DEMO_XML)
  const timeline = q.get('timeline') ? await (await fetch(q.get('timeline'))).text() : null;
  // ?scale=<n>: render scale (the remaster); absent = the original's 800x600. ?pixels=1: report
// the SHA-256 of the final back buffer instead of the draw capture (remaster-scale1.mjs).
  const pixelsOnly = q.get('pixels') === '1';
  const demo = new Demo(document.getElementById('c'), { assetBase: '/web/assets/', capture: !pixelsOnly, scale: q.get('scale') ?? 1, remasterSabotage: q.get('sabotage') === 'remaster-leak' });
  demo.timelineText = timeline;
  await demo.init();
  // ?sabotage=placeholder: UglyObject draws nothing — port-all.mjs must notice
  if (q.get('sabotage') === 'placeholder') { const u = demo.effects.find((e) => e.name === 'UglyObject'); u.frame = () => {}; }
  const sched = parseSchedule(q.get('schedule'));
  const clocks = [...clockMicros(sched)].map(secondsOf);
  for (let i = 0; i < Number(q.get('repeat') ?? 4); i++) clocks.push(clocks[clocks.length - 1]);
  demo.run(clocks);
  if (pixelsOnly) {
    const px = demo.device.readTarget();
    const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', px))].map((b) => b.toString(16).padStart(2, '0')).join('');
    return { frames: clocks.length + 1, clock: clocks[clocks.length - 1], width: demo.device.width, height: demo.device.height, pixelsSha256: sha, warnings: [...demo.device.warnings], glError: demo.device.gl.getError() };
  }
  const draws = demo.device.capture.map((d) => ({ ...d, streams: d.streams.map((s) => ({ ...s, bytes: b64(s.bytes) })) }));
  return {
    frames: clocks.length + 1, clock: clocks[clocks.length - 1], draws, log: demo.log,
    placeholders: demo.effects.filter((e) => e.placeholder).map((e) => e.name),
    warnings: [...demo.device.warnings], glError: demo.device.gl.getError(),
  };
}
run().then((r) => { window.__port = r; }, (e) => { window.__port = { error: String(e.stack ?? e) }; });
