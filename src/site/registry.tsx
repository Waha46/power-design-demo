// Live previews of the real coded components, with the props a reader can try.
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Badge, Input } from '../index';

type Prop = { name: string; type: string; def?: string; desc: string };
type Entry = { Preview: () => ReactNode; props: Prop[]; usage: string };

function ButtonPreview() {
  const [variant, setVariant] = useState<'primary' | 'secondary'>('primary');
  const [label, setLabel] = useState('Subscribe');
  const [disabled, setDisabled] = useState(false);
  return (
    <div className="live">
      <div className="live__stage"><Button variant={variant} disabled={disabled}>{label}</Button></div>
      <div className="live__controls">
        <label>variant<select value={variant} onChange={e => setVariant(e.target.value as 'primary' | 'secondary')}><option>primary</option><option>secondary</option></select></label>
        <label>children<input value={label} onChange={e => setLabel(e.target.value)} /></label>
        <label className="check"><input type="checkbox" checked={disabled} onChange={e => setDisabled(e.target.checked)} />disabled</label>
      </div>
    </div>
  );
}
function BadgePreview() {
  const [label, setLabel] = useState('New');
  return (
    <div className="live">
      <div className="live__stage"><Badge>{label}</Badge></div>
      <div className="live__controls"><label>children<input value={label} onChange={e => setLabel(e.target.value)} /></label></div>
    </div>
  );
}
function InputPreview() {
  const [label, setLabel] = useState('Email address');
  const [placeholder, setPlaceholder] = useState('name@example.com');
  const [error, setError] = useState('');
  return (
    <div className="live">
      <div className="live__stage live__stage--wide"><Input label={label} placeholder={placeholder} error={error || undefined} /></div>
      <div className="live__controls">
        <label>label<input value={label} onChange={e => setLabel(e.target.value)} /></label>
        <label>placeholder<input value={placeholder} onChange={e => setPlaceholder(e.target.value)} /></label>
        <label>error<input value={error} onChange={e => setError(e.target.value)} placeholder="(none)" /></label>
      </div>
    </div>
  );
}

export const registry: Record<string, Entry> = {
  button: {
    Preview: ButtonPreview,
    props: [
      { name: 'variant', type: "'primary' | 'secondary'", def: "'primary'", desc: 'Visual weight of the action.' },
      { name: 'children', type: 'ReactNode', desc: 'The label. Starts with a verb.' },
      { name: 'disabled', type: 'boolean', def: 'false', desc: 'Prevents interaction.' },
      { name: '...rest', type: 'button attributes', desc: 'onClick, type, aria-* and any native attribute.' }
    ],
    usage: `import { Button } from '@power-design/react';\n\n<Button variant="primary" onClick={save}>Save changes</Button>`
  },
  badge: {
    Preview: BadgePreview,
    props: [
      { name: 'children', type: 'ReactNode', desc: 'One or two words.' },
      { name: '...rest', type: 'span attributes', desc: 'Any native attribute.' }
    ],
    usage: `import { Badge } from '@power-design/react';\n\n<Badge>New</Badge>`
  },
  input: {
    Preview: InputPreview,
    props: [
      { name: 'label', type: 'string', desc: 'Visible label, required.' },
      { name: 'error', type: 'string', desc: 'Message shown under the field.' },
      { name: 'placeholder', type: 'string', desc: 'Example of the expected format.' },
      { name: '...rest', type: 'input attributes', desc: 'value, onChange, type and any native attribute.' }
    ],
    usage: `import { Input } from '@power-design/react';\n\n<Input label="Email address" placeholder="name@example.com" />`
  }
};
