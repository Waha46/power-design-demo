// Documentation content, bundled at build time from /docs (written by the Figma plugin through pull requests).
import { tokens } from '../tokens/tokens';
import type { Token } from '../tokens/tokens';

export type Rule = { name: string; definition: string; dos: string[]; donts: string[] };
export type Block =
  | { t: 'text'; html: string }
  | { t: 'note'; text: string }
  | { t: 'table'; rows: string[][] }
  | { t: 'rule' } & Rule
  | { t: 'tokens'; group: string }
  | { t: 'frame'; name: string; src?: string }
  | { t: 'image'; caption?: string; src?: string };
export type ComponentDoc = { slug: string; name: string; figmaKey?: string; role: string; rules: Rule[]; blocks: Block[]; updatedAt?: string; updatedBy?: string };
export type PageDoc = { id: string; sec: string; name: string; order?: number; blocks: Block[]; updatedAt?: string; updatedBy?: string };

const comps = import.meta.glob<ComponentDoc>('/docs/components/*.json', { eager: true, import: 'default' });
const pages = import.meta.glob<PageDoc>('/docs/pages/*.json', { eager: true, import: 'default' });

export const components = Object.values(comps).sort((a, b) => a.name.localeCompare(b.name));
export const docPages = Object.values(pages).sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name));
export const sections = [...new Set(docPages.map(p => p.sec))];
export const allTokens: Token[] = tokens;
export const tokenByName = (name: string) => tokens.find(t => t.name === name);
export const asset = (src: string) => import.meta.env.BASE_URL + src.replace(/^\//, '');
