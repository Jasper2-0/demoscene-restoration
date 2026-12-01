// tribes — where the data lives.
//
// The ONE file the build script rewrites. In the working tree the page reads
// straight out of the production's work/ tree; in an assembled dist the data
// sits beside the page. Keeping that difference to a single exported constant
// is why the rest of the tree is identical between the two.
//
// Both are resolved against `import.meta.url`, i.e. against THIS FILE at
// web/js/ — not against the page. That is two levels below the production
// root, which is why the data base climbs twice and the manifest only once.
export const DATA_BASE = '../../work/';
export const MANIFEST = '../assets.json';
