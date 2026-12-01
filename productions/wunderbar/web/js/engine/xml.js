// xml.js — the small XML subset the release's data files use (demo.xml, scenes/*.xml,
// materials/*.xml, config.xml): elements, attributes, text. No namespaces, no entities
// beyond the five predefined ones, no CDATA, no processing instructions — none occur.
// A parser of our own rather than DOMParser so the same code runs in node tests.
const ENT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
const unescape = (s) => s.replace(/&(lt|gt|amp|quot|apos);/g, (_, n) => ENT[n]);

export function parseXML(text) {
  const root = { name: '#document', attrs: {}, children: [], text: '' };
  const stack = [root];
  const re = /<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[\w.:-]+\s*=\s*"[^"]*")*)\s*(\/?)>|([^<]+)/g;
  let m;
  let last = 0;
  while ((m = re.exec(text))) {
    if (m.index !== last && text.slice(last, m.index).trim()) throw new Error(`XML: unparsed text at ${last}: ${text.slice(last, last + 40)}`);
    last = re.lastIndex;
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) { top.text += unescape(m[5]); continue; }
    if (m[1]) {
      if (top.name !== m[2]) throw new Error(`XML: </${m[2]}> closes <${top.name}>`);
      top.text = top.text.trim();
      stack.pop();
      continue;
    }
    const el = { name: m[2], attrs: {}, children: [], text: '' };
    for (const a of m[3].matchAll(/([\w.:-]+)\s*=\s*"([^"]*)"/g)) el.attrs[a[1]] = unescape(a[2]);
    top.children.push(el);
    if (!m[4]) stack.push(el);
  }
  if (stack.length !== 1) throw new Error(`XML: <${stack[stack.length - 1].name}> is never closed`);
  if (root.children.length !== 1) throw new Error(`XML: ${root.children.length} root elements`);
  return root.children[0];
}
export const childrenNamed = (el, name) => el.children.filter((c) => c.name === name);
export const child = (el, name) => el.children.find((c) => c.name === name) ?? null;
