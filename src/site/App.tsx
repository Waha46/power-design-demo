import { useEffect, useState } from 'react';
import { components, docPages, sections, allTokens } from './content';
import type { ComponentDoc, PageDoc } from './content';
import { Blocks, RuleView, TokenTable } from './Blocks';
import { registry } from './registry';

const repo = import.meta.env.VITE_GITHUB_REPOSITORY as string | undefined;
const useRoute = () => {
  const read = () => window.location.hash.replace(/^#\/?/, '') || 'home';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
};
const when = (d?: string) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

function Meta({ doc }: { doc: { updatedAt?: string; updatedBy?: string } }) {
  if (!doc.updatedAt) return null;
  return <p className="meta">Updated {when(doc.updatedAt)}{doc.updatedBy ? ` by ${doc.updatedBy}` : ''}. Edited in Figma, merged through a pull request.</p>;
}

function Home() {
  const steps = [
    ['Design in Figma', 'Designers change variables and write the documentation with the plugin, without leaving Figma.'],
    ['Open a pull request', 'Nothing ships on its own. The plugin opens a pull request with the token and documentation changes.'],
    ['Review and checks', 'Automated checks run on every pull request, then a developer reviews and merges.'],
    ['Published everywhere', 'The React package, the tokens and this site are rebuilt and published automatically.']
  ];
  return (
    <article>
      <p className="eyebrow">Design system demo</p>
      <h1>Power Design</h1>
      <p className="lead">One source of truth from Figma to code: React components built with Vite, design tokens synced from Figma variables, and documentation written by designers.</p>
      <ol className="steps">{steps.map(([t, d], i) => <li key={t}><span>{i + 1}</span><div><strong>{t}</strong><p>{d}</p></div></li>)}</ol>
      <h2>Components</h2>
      <div className="cards">{components.map(c => <a key={c.slug} className="card" href={`#/components/${c.slug}`}><strong>{c.name}</strong><span>{c.role}</span></a>)}</div>
      <h2>Install</h2>
      <pre><code>{`npm install @power-design/react\n\nimport { Button } from '@power-design/react';`}</code></pre>
      <p className="meta">{allTokens.length} tokens · {components.length} components · {docPages.length} guideline pages{repo ? <> · <a href={`https://github.com/${repo}`}>Source on GitHub</a></> : null}</p>
    </article>
  );
}

function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const entry = registry[doc.slug];
  return (
    <article>
      <p className="eyebrow">Component</p>
      <h1>{doc.name}</h1>
      <p className="lead">{doc.role}</p>
      {entry && <entry.Preview />}
      {doc.rules.length > 0 && <><h2>Usage</h2>{doc.rules.map(r => <RuleView key={r.name} rule={r} />)}</>}
      {doc.blocks.length > 0 && <><h2>Details</h2><Blocks blocks={doc.blocks} /></>}
      {entry && <>
        <h2>Code</h2>
        <pre><code>{entry.usage}</code></pre>
        <table className="tbl"><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>{entry.props.map(p => <tr key={p.name}><td><code>{p.name}</code></td><td><code>{p.type}</code></td><td>{p.def ? <code>{p.def}</code> : ''}</td><td>{p.desc}</td></tr>)}</tbody></table>
      </>}
      <Meta doc={doc} />
    </article>
  );
}

function DocPage({ page }: { page: PageDoc }) {
  return (
    <article>
      <p className="eyebrow">{page.sec}</p>
      <h1>{page.name}</h1>
      <Blocks blocks={page.blocks} />
      <Meta doc={page} />
    </article>
  );
}

function Tokens() {
  return <article><p className="eyebrow">Foundations</p><h1>All tokens</h1><p className="lead">Generated from the Figma variables. Use the CSS variables, never raw values.</p><TokenTable /></article>;
}

export function App() {
  const route = useRoute();
  const [, kind, id] = route.match(/^(components|pages)\/(.+)$/) ?? [];
  const comp = kind === 'components' ? components.find(c => c.slug === id) : undefined;
  const page = kind === 'pages' ? docPages.find(p => p.id === id) : undefined;
  const link = (href: string, label: string) => <a href={`#/${href}`} aria-current={route === href ? 'page' : undefined}>{label}</a>;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  return (
    <div className="shell">
      <header className="top">
        <a href="#/" className="brand"><span>PD</span>Power Design</a>
        <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(o => !o)}>Menu</button>
      </header>
      <nav id="nav" className={open ? 'nav nav--open' : 'nav'} aria-label="Documentation">
        {link('home', 'Overview')}
        {sections.map(s => <div key={s}><p>{s}</p>{docPages.filter(p => p.sec === s).map(p => <div key={p.id}>{link(`pages/${p.id}`, p.name)}</div>)}{s === 'Foundations' && link('tokens', 'All tokens')}</div>)}
        <div><p>Components</p>{components.map(c => <div key={c.slug}>{link(`components/${c.slug}`, c.name)}</div>)}</div>
      </nav>
      <main className="main">
        {comp ? <ComponentPage doc={comp} /> : page ? <DocPage page={page} /> : route === 'tokens' ? <Tokens /> : <Home />}
      </main>
    </div>
  );
}
