// Where the runtime data lives, relative to the page.
//
// In the working tree the show is served by `node tools/serve.mjs
// state-of-mind`, which serves the PRODUCTION directory with /web/ as the
// entry path, so the pack and the staged JSON resolve one level up.
//
// scripts/build-state-of-mind.sh overwrites this one file with './data/' and
// copies the four files there. It is the only module whose content differs
// between what is reviewed here and what is deployed -- everything else is
// byte-identical, because the deployed code being the code under review is
// the whole point of a restoration whose claim is "this is what the
// executable does".
export const DATA_BASE = '../work/';
