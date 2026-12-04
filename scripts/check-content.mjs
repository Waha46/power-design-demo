// Automated review of every pull request: the same rules the Figma plugin checks,
// run again on the server so nobody can bypass them.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { readTokens, flatten } from './tokens-lib.mjs';

const tokenNames = new Set(flatten(readTokens()).map(t => t.name));
const errors = [];
const read = p => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { errors.push(`${p}: invalid JSON (${e.message})`); return null; } };

function checkRole(file, role, name) {
  const first = (role || '').trim().split(/\s+/)[0] || '';
  if (!/^[A-Z][a-z]+s$/.test(first) || /^(This|The|Its|As|Is)$/.test(first)) errors.push(`${file}: the role must start with an action verb (found "${first}")`);
  if (name && role.toLowerCase().includes(name.toLowerCase())) errors.push(`${file}: the role must not repeat the component name`);
  if (!role || role.length > 140) errors.push(`${file}: the role must be 1 to 140 characters`);
}
function checkRule(file, r) {
  if (!r.name || !r.definition) errors.push(`${file}: every rule needs a name and a definition`);
}
function checkBlocks(file, blocks = []) {
  for (const b of blocks) {
    if (b.t === 'rule') checkRule(file, b);
    if (b.t === 'text') for (const m of (b.html || '').matchAll(/data-v="([^"]+)"/g)) if (!tokenNames.has(m[1])) errors.push(`${file}: unknown variable "${m[1]}"`);
    if (b.t === 'tokens' && ![...tokenNames].some(n => n.startsWith(b.group + '/'))) errors.push(`${file}: no token in group "${b.group}"`);
    if ((b.t === 'frame' || b.t === 'image') && b.src && !existsSync('public/' + b.src)) errors.push(`${file}: missing asset public/${b.src}`);
  }
}

for (const f of readdirSync('docs/components').filter(f => f.endsWith('.json'))) {
  const p = 'docs/components/' + f, d = read(p); if (!d) continue;
  checkRole(p, d.role, d.name);
  (d.rules || []).forEach(r => checkRule(p, r));
  checkBlocks(p, d.blocks);
}
for (const f of readdirSync('docs/pages').filter(f => f.endsWith('.json'))) {
  const p = 'docs/pages/' + f, d = read(p); if (!d) continue;
  if (!d.name) errors.push(`${p}: the page needs a title`);
  checkBlocks(p, d.blocks);
}

if (errors.length) { console.error('Content check failed:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('Content check passed.');
