import { useEffect, useRef } from 'react';
import type { Block, Rule } from './content';
import { allTokens, tokenByName, asset } from './content';

// Only the formatting the plugin can produce survives: bold, italic, links, line breaks and variable chips.
function sanitize(html: string): string {
  const src = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html').body.firstElementChild;
  const out = document.createElement('div');
  const walk = (s: Element, d: Element) => {
    s.childNodes.forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) { d.appendChild(document.createTextNode(n.textContent ?? '')); return; }
      if (!(n instanceof Element)) return;
      const tag = n.tagName.toLowerCase();
      if (n.classList.contains('vchip')) { const c = document.createElement('span'); c.className = 'vchip'; c.dataset.v = (n.getAttribute('data-v') ?? '').replace(/[^\w/-]/g, ''); d.appendChild(c); return; }
      let e: Element | null = null;
      if (tag === 'b' || tag === 'strong') e = document.createElement('strong');
      else if (tag === 'i' || tag === 'em') e = document.createElement('em');
      else if (tag === 'a') { const h = n.getAttribute('href') ?? ''; e = document.createElement('a'); if (/^https?:\/\//.test(h)) { e.setAttribute('href', h); e.setAttribute('rel', 'noopener'); } }
      else if (tag === 'br') { d.appendChild(document.createElement('br')); return; }
      else if (tag === 'div' || tag === 'p') e = document.createElement('div');
      if (e) { walk(n, e); d.appendChild(e); } else walk(n, d);
    });
  };
  if (src) walk(src, out);
  return out.innerHTML;
}

function RichText({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>('.vchip').forEach(el => {
      const t = tokenByName(el.dataset.v ?? '');
      el.textContent = '';
      if (!t) { el.textContent = el.dataset.v ?? 'unknown'; el.classList.add('vchip--missing'); return; }
      if (t.type === 'color') { const i = document.createElement('i'); i.style.background = t.value; el.appendChild(i); }
      const n = document.createElement('code'); n.textContent = t.name; el.appendChild(n);
      const v = document.createElement('span'); v.textContent = t.value; el.appendChild(v);
      el.title = `var(--${t.name.replace(/\//g, '-')})`;
    });
  }, [html]);
  return <div ref={ref} className="rt" dangerouslySetInnerHTML={{ __html: sanitize(html) }} />;
}

export function RuleView({ rule }: { rule: Rule }) {
  return (
    <div className="rule">
      <h4>{rule.name}</h4>
      <p>{rule.definition}</p>
      <div className="dd">
        {rule.dos.filter(Boolean).map((t, i) => <div key={'y' + i} className="dd__item dd__item--do"><strong>Do</strong>{t}</div>)}
        {rule.donts.filter(Boolean).map((t, i) => <div key={'n' + i} className="dd__item dd__item--dont"><strong>Don't</strong>{t}</div>)}
      </div>
    </div>
  );
}

export function TokenTable({ group }: { group?: string }) {
  const list = group ? allTokens.filter(t => t.name.split('/')[0] === group) : allTokens;
  return (
    <table className="tbl">
      <thead><tr><th>Token</th><th>CSS variable</th><th>Value</th></tr></thead>
      <tbody>{list.map(t => (
        <tr key={t.name}><td><code>{t.name}</code></td><td><code>var(--{t.name.replace(/\//g, '-')})</code></td>
          <td>{t.type === 'color' && <span className="swatch" style={{ background: t.value }} />}{t.value}</td></tr>
      ))}</tbody>
    </table>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b, i) => {
    switch (b.t) {
      case 'text': return <RichText key={i} html={b.html} />;
      case 'note': return <div key={i} className="note">{b.text}</div>;
      case 'table': { const [head, ...rows] = b.rows; return <table key={i} className="tbl"><thead><tr>{head.map((c, j) => <th key={j}>{c}</th>)}</tr></thead><tbody>{rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table>; }
      case 'rule': return <RuleView key={i} rule={b} />;
      case 'tokens': return <TokenTable key={i} group={b.group} />;
      case 'frame': return b.src ? <figure key={i} className="frame"><img src={asset(b.src)} alt={b.name} /><figcaption>Exported from Figma · {b.name}</figcaption></figure> : null;
      case 'image': return b.src ? <figure key={i} className="frame"><img src={asset(b.src)} alt={b.caption ?? ''} />{b.caption && <figcaption>{b.caption}</figcaption>}</figure> : null;
      default: return null;
    }
  })}</>;
}
