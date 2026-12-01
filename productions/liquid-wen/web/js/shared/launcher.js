// launcher.js — the button a person actually presses.
//
// THIS EXISTED AS MARKUP AND NOTHING ELSE. Both productions shipped a launcher with
// `<button id="start" disabled>loading</button>` and no code anywhere that enabled it
// or listened to it. The page rendered fine and could not be started by a human. It
// was reported as "i cant press play for channel 5 sequence", and Genoaux had exactly
// the same defect for exactly as long.
//
// It survived because every check drove the page through `?t=`, `?step=` or
// `?inspect=`, and all three set `html.headless` + `body.playing`, which hides the
// launcher by design so the inspect harness scores a page with no chrome. So the one
// path a viewer takes was the one path nothing ever took. `tools/boot-check.mjs`
// now has an `--interactive` mode that loads with no parameters and presses the
// button, which is the only reason to believe this works.
//
// AUDIO NEEDS THE GESTURE ANYWAY. Browsers refuse `audio.play()` before a user
// interaction, so the old code's autoplay-then-rAF could not have worked even with a
// visible button: the show would have run silently against a wall clock while the
// audio stayed at zero, and the part boundaries would land at the wrong instants.
// Starting from the click gets the anchor right for free.

/**
 * @param {object} opts
 * @param {Document} opts.document
 * @param {() => (void | Promise<void>)} opts.onStart  called once, on the press
 * @param {string} [opts.label]  button text once ready
 * @returns {{ready: () => void, fail: (msg: string) => void}}
 */
export function createLauncher({ document, onStart, label = 'play' }) {
  const button = document.getElementById('start');
  let started = false;

  const start = async () => {
    if (started) return;
    started = true;
    // The class drives the CSS fade; the button is disabled so a second press during
    // the transition cannot start two frame loops.
    document.body.classList.add('playing');
    if (button) button.disabled = true;
    await onStart();
  };

  if (button) button.addEventListener('click', start, { once: true });

  return {
    /** Loading finished: let the person in. */
    ready() {
      if (!button) return;
      button.disabled = false;
      button.textContent = label;
    },
    /** Loading failed: say so on the button rather than leaving it at "loading". */
    fail(msg) {
      if (!button) return;
      button.disabled = true;
      button.textContent = msg;
    },
  };
}
