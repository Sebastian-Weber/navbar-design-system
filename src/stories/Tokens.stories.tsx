import type { Meta, StoryObj } from '@storybook/react-vite';
import tokens from '../../tokens/build/tokens.json';

// Generated from tokens/build/tokens.json, so it always shows the current tokens.
type Token = { name: string; tier: string; mode: string | null; group: string; value: string; ref: string | null };
const all = tokens as Token[];
const isColor = (t: Token) => /^(#|rgb|transparent)/.test(t.value);

const Swatch = ({ t, dark }: { t: Token; dark?: boolean }) => (
  <div style={{ width: 176, border: '1px solid #e2e4ea', borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
    <div style={{ height: 52, background: dark ? '#161929' : 'repeating-conic-gradient(#f1f2f5 0 25%, #fff 0 50%) 0 0 / 12px 12px' }}>
      <div style={{ height: '100%', background: t.value }} />
    </div>
    <div style={{ padding: '6px 8px', fontSize: 12, lineHeight: 1.4, color: '#1f2330' }}>
      <code style={{ display: 'block', wordBreak: 'break-all', fontWeight: 600 }}>--{t.name}</code>
      {t.ref && <span style={{ display: 'block', color: '#4b5063' }}>{t.ref}</span>}
      <span>{t.value}</span>
    </div>
  </div>
);

const Block = ({ title, note, items, dark }: { title: string; note?: string; items: Token[]; dark?: boolean }) => (
  <section style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px', color: '#1f2330' }}>{title}</h2>
    {note && <p style={{ margin: '0 0 12px', fontSize: 14, color: '#4b5063' }}>{note}</p>}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{items.map((t) => <Swatch key={`${t.mode}-${t.name}`} t={t} dark={dark} />)}</div>
  </section>
);

const Page = () => (
  <div style={{ fontFamily: 'system-ui, sans-serif', padding: 24, background: '#fff' }}>
    <Block title="Palette (tier 1)" note="Raw values. Transparent colours are shown on a checkerboard." items={all.filter((t) => t.tier === 'primitive' && isColor(t))} />
    <Block title="Semantic roles (tier 2)" note="Transparent roles are shown on the navbar navy, where they are used." items={all.filter((t) => t.tier === 'semantic')} dark />
    <Block title="Navbar (tier 3)" items={all.filter((t) => t.tier === 'component' && isColor(t))} dark />
    <Block title="shadcn/ui, light (:root)" items={all.filter((t) => t.mode === 'light')} />
    <Block title="shadcn/ui, dark (.dark)" items={all.filter((t) => t.mode === 'dark')} dark />
  </div>
);

const meta = { title: 'Foundations/Tokens', parameters: { themeWrapper: false, a11y: { disable: true } } } satisfies Meta;
export default meta;

export const AllTokens: StoryObj = { render: () => <Page /> };
