// Shared helpers to read the W3C design tokens file (tokens/tokens.json).
import { readFileSync } from 'node:fs';

export function readTokens(path = 'tokens/tokens.json') {
  return JSON.parse(readFileSync(path, 'utf8'));
}

// Flattens nested groups into [{ name: 'color/text/primary', type, value }].
export function flatten(node, prefix = []) {
  const out = [];
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    if (child && typeof child === 'object' && '$value' in child) {
      out.push({ name: [...prefix, key].join('/'), type: child.$type, value: child.$value });
    } else if (child && typeof child === 'object') {
      out.push(...flatten(child, [...prefix, key]));
    }
  }
  return out;
}

// 'color/text/primary' -> '--color-text-primary'
export const cssVar = name => '--' + name.replace(/\//g, '-');
