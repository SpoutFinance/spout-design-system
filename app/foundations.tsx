'use client';

// Foundations stories for the workbench: Orca v1.0 colour, type, spacing,
// radius, opacity and grid. Every value is read at runtime from the loaded
// stylesheets (styles/orca/tokens.css and styles/theme.css), so the pages
// can never drift from the tokens; nothing here retypes a value.

import { useEffect, useState } from 'react';

type Decl = { name: string; raw: string };

/** Custom properties declared on `:root` (any theme) whose name starts with prefix. */
function readVars(prefix: string): Decl[] {
  const out = new Map<string, string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // cross-origin sheet
    }
    walk(rules, (r) => {
      if (r.selectorText !== ':root') return;
      for (let i = 0; i < r.style.length; i++) {
        const p = r.style[i];
        if (p.startsWith(prefix) && !out.has(p)) {
          out.set(p, r.style.getPropertyValue(p).trim());
        }
      }
    });
  }
  return Array.from(out.entries()).map(([name, raw]) => ({ name, raw }));
}

/** Class rules whose selector starts with prefix, with their declarations. */
function readClasses(
  prefix: string,
): { name: string; style: CSSStyleDeclaration }[] {
  const out: { name: string; style: CSSStyleDeclaration }[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    walk(rules, (r) => {
      // The minifier merges identical rules (".a, .b {...}"), so split them.
      for (const sel of r.selectorText.split(',').map((x) => x.trim())) {
        // Only full style rules; skips the shared tabular-figures rule.
        if (
          sel.startsWith(prefix) &&
          /^\.[\w-]+$/.test(sel) &&
          r.style.getPropertyValue('font-size')
        ) {
          out.push({ name: sel.slice(1), style: r.style });
        }
      }
    });
  }
  return out;
}

function walk(rules: CSSRuleList, fn: (r: CSSStyleRule) => void) {
  for (const r of Array.from(rules)) {
    if (r instanceof CSSStyleRule) fn(r);
    // Tailwind and @import wrap rules in layers and media blocks.
    else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules, fn);
  }
}

const computed = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** #FFF (as the CSS minifier writes it) back to #FFFFFF. */
const fullHex = (v: string) =>
  /^#[0-9a-f]{3}$/i.test(v)
    ? `#${v.slice(1).replace(/./g, (c) => c + c)}`.toUpperCase()
    : v.toUpperCase();

/** Re-read on theme change, since semantic values resolve per theme. */
function useTokens<T>(read: () => T): T | null {
  const [v, setV] = useState<T | null>(null);
  // read is a stable module-level function per story.
  // biome-ignore lint/correctness/useExhaustiveDependencies: read once per theme
  useEffect(() => {
    const run = () => setV(read());
    run();
    const mo = new MutationObserver(run);
    mo.observe(document.documentElement, { attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return v;
}

const primitiveOf = (raw: string) => raw.match(/var\((--[\w-]+)\)/)?.[1] ?? raw;

// ── Colour ──────────────────────────────────────────────────────────────────

// [group, section title]
const COLOUR_GROUPS: [string, string][] = [
  ['surface', 'Surface colours'],
  ['bg', 'Background colours'],
  ['text', 'Text colours'],
  ['cta', 'CTA colours'],
  ['icon', 'Icon colours'],
  ['border', 'Border colours'],
  ['divider', 'Divider colours'],
];

function ColourGroup({ group, title }: { group: string; title: string }) {
  const tokens = useTokens(() =>
    readVars(`--sm-color-${group}-`).map((d) => ({
      ...d,
      hex: fullHex(computed(d.name)),
    })),
  );
  return (
    <section className="fnd-section">
      <h2 className="fnd-colour-title sm-font-heading-ui-l">{title}</h2>
      <ul className="fnd-colour-list">
        {tokens?.map((t) => (
          <li key={t.name} className="fnd-colour-row">
            <code className="fnd-pill fnd-pill-token sm-font-label-m">
              {t.name.slice(2)}
            </code>
            <span className="fnd-pill sm-font-label-m">
              {primitiveOf(t.raw).replace(/^--/, '')}
            </span>
            <span
              className="fnd-dot"
              style={{ background: `var(${t.name})` }}
              aria-hidden
            />
            <span className="fnd-pill fnd-pill-hex sm-font-label-m">
              {t.hex}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PrimitivePalette() {
  const families = useTokens(() => {
    const prims = readVars('--').filter(
      (d) => /^--[a-z]+-\d+$/.test(d.name) && d.raw.startsWith('#'),
    );
    // Group by family (neutral, deep, ...) in the order the file declares them.
    const out = new Map<string, Decl[]>();
    for (const p of prims) {
      const fam = p.name.slice(2).replace(/-\d+$/, '');
      out.set(fam, [...(out.get(fam) ?? []), p]);
    }
    return Array.from(out.entries());
  });
  return (
    <>
      {families?.map(([fam, prims]) => (
        <section key={fam} className="fnd-section">
          <h2 className="fnd-colour-title sm-font-heading-ui-l">
            {fam[0].toUpperCase() + fam.slice(1)}
          </h2>
          <ul className="fnd-colour-list">
            {prims.map((p) => (
              <li key={p.name} className="fnd-colour-row fnd-colour-row-prim">
                <code className="fnd-pill fnd-pill-token sm-font-label-m">
                  {p.name.slice(2)}
                </code>
                <span
                  className="fnd-dot"
                  style={{ background: `var(${p.name})` }}
                  aria-hidden
                />
                <span className="fnd-pill fnd-pill-hex sm-font-label-m">
                  {fullHex(p.raw)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

// ── Type ────────────────────────────────────────────────────────────────────

// Orca's role order, with the section titles.
const ROLES: [string, string][] = [
  ['heading', 'Heading'],
  ['subheading', 'Subheading'],
  ['body', 'Body'],
  ['label', 'Label'],
  ['value', 'Value'],
  ['caption', 'Caption'],
  ['cta', 'CTA'],
  ['input', 'Input'],
  ['table', 'Table'],
  ['tag', 'Tag'],
];
const PART_NAMES: Record<string, string> = {
  brand: 'Brand',
  ui: 'UI',
  header: 'Header',
  cell: 'Cell',
  xl: 'Extra large',
  l: 'Large',
  m: 'Medium',
  s: 'Small',
};
const MODIFIERS: Record<string, string> = { strong: 'Strong', caps: 'Caps' };
const SIZE_ORDER = ['xl', 'l', 'm', 's'];
const WEIGHT_NAMES: Record<string, string> = {
  '400': 'Regular',
  '500': 'Medium',
  '600': 'SemiBold',
  '700': 'Bold',
};

/** sm-font-body-l-strong to "Body / Large Strong". */
function styleLabel(name: string, roleTitle: string) {
  const parts = name.replace('sm-font-', '').split('-').slice(1);
  const mods = parts.filter((p) => p in MODIFIERS).map((p) => MODIFIERS[p]);
  const rest = parts
    .filter((p) => !(p in MODIFIERS))
    .map((p) => PART_NAMES[p] ?? p);
  if (mods.length && rest.length) rest[rest.length - 1] += ` ${mods.join(' ')}`;
  else rest.push(...mods);
  return [roleTitle, ...rest].join(' / ');
}

/** Sort within a role: variant, then size large to small, strong first. */
function styleRank(name: string) {
  const parts = name.replace('sm-font-', '').split('-').slice(1);
  const size = parts.find((p) => SIZE_ORDER.includes(p));
  const variant = parts.find(
    (p) => !SIZE_ORDER.includes(p) && !(p in MODIFIERS),
  );
  return `${variant ?? ''}|${size ? SIZE_ORDER.indexOf(size) : 9}|${parts.includes('strong') ? 0 : 1}|${name}`;
}

/** The first family in a font stack as Orca declares it, unquoted. */
function familyName(stackVar: string) {
  // theme.css repoints --font-ui at next/font's variable, so prefer the
  // declaration that names a family over one that starts with var().
  let raw = '';
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    walk(rules, (r) => {
      if (r.selectorText !== ':root' || raw) return;
      const v = r.style.getPropertyValue(stackVar).trim();
      if (v && !v.startsWith('var(')) raw = v;
    });
  }
  return raw.split(',')[0].replace(/["']/g, '').trim() || stackVar;
}

/** A rem token as px: "1.5rem" to "24"; "0" stays "0". */
const remToPx = (v: string) =>
  v.endsWith('rem') ? `${+(Number.parseFloat(v) * 16).toFixed(2)}` : v || '0';

const varOf = (v: string) => v.match(/var\((--[\w-]+)\)/)?.[1] ?? '';

type TypeRow = {
  name: string;
  label: string;
  font: string;
  weight: string;
  sizeLeading: string;
  tracking: string;
};

function readTypeRows(): Map<string, TypeRow[]> {
  const byRole = new Map<string, TypeRow[]>(ROLES.map(([r]) => [r, []]));
  const seen = new Set<string>();
  for (const { name, style } of readClasses('.sm-font-')) {
    if (seen.has(name)) continue;
    seen.add(name);
    const role = name.replace('sm-font-', '').split('-')[0];
    const title = ROLES.find(([r]) => r === role)?.[1];
    if (!title) continue;
    const get = (p: string) => computed(varOf(style.getPropertyValue(p)));
    const weight = get('font-weight');
    byRole.get(role)?.push({
      name,
      label: styleLabel(name, title),
      font: familyName(varOf(style.getPropertyValue('font-family'))),
      weight: `${WEIGHT_NAMES[weight] ?? weight} (${weight})`,
      sizeLeading: `${remToPx(get('font-size'))} / ${remToPx(get('line-height'))}`,
      tracking: remToPx(get('letter-spacing')),
    });
  }
  for (const rows of byRole.values()) {
    rows.sort((x, y) => styleRank(x.name).localeCompare(styleRank(y.name)));
  }
  return byRole;
}

const TYPE_COLUMNS = [
  'Style',
  'Token',
  'Font',
  'Font weight',
  'Size / Line height (px)',
  'Letter spacing (px)',
  'Preview',
];

function TypeScale() {
  const roles = useTokens(readTypeRows);
  return (
    <>
      {ROLES.map(([role, title]) => {
        const rows = roles?.get(role);
        if (!rows?.length) return null;
        return (
          <section key={role} className="fnd-section">
            <h2 className="fnd-colour-title sm-font-heading-ui-l">
              {title} type setting
            </h2>
            <div className="fnd-table-wrap">
              <table className="fnd-table fnd-table-type">
                <thead>
                  <tr>
                    {TYPE_COLUMNS.map((c) => (
                      <th key={c} className="sm-font-table-header">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="sm-font-body-s">
                  {rows.map((r) => (
                    <tr key={r.name}>
                      <td>{r.label}</td>
                      <td>
                        <code className="fnd-pill fnd-pill-inline sm-font-label-m">
                          {r.name}
                        </code>
                      </td>
                      <td>{r.font}</td>
                      <td>{r.weight}</td>
                      <td className="fnd-num">{r.sizeLeading}</td>
                      <td className="fnd-num">{r.tracking}</td>
                      <td>
                        <span className={`fnd-preview ${r.name}`}>Hello</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </>
  );
}

// ── Spacing table ─────────────────────────────────────────────────────────

// Ranges and their jobs, from the Orca spacing guide (13 Nov 2026).
const SPACE_RANGES: [number, string][] = [
  [2, 'Hairline. Use sparsely, alignment nudges only'],
  [5, 'Tight. Parts of one item'],
  [9, 'Compact. Padding in small components, list rows'],
  [13, 'Regular. Card padding, between cards and groups'],
  [19, 'Roomy. Between sections'],
  [25, 'Page. Major page areas, hero, empty states'],
];
const spaceNote = (step: number) =>
  SPACE_RANGES.find(([max]) => step <= max)?.[1] ?? '';

function SpacingTable() {
  const tokens = useTokens(() =>
    readVars('--space-').filter((d) => /^--space-\d+$/.test(d.name)),
  );
  return (
    <section className="fnd-section">
      <div className="fnd-table-wrap fnd-table-wrap-card">
        <table className="fnd-table fnd-table-striped">
          <thead>
            <tr>
              {[
                'Token name',
                'Size (px)',
                'Size (rem, base 16)',
                'Visual',
                'Note',
              ].map((c) => (
                <th key={c} className="sm-font-table-header">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="sm-font-body-s">
            {tokens?.map((t) => {
              const step = Number(t.name.replace('--space-', ''));
              return (
                <tr key={t.name}>
                  <td>
                    <code className="fnd-pill fnd-pill-inline sm-font-label-m">
                      {t.name.slice(2)}
                    </code>
                  </td>
                  <td className="fnd-num">{remToPx(t.raw)}</td>
                  <td className="fnd-num">{Number.parseFloat(t.raw)}</td>
                  <td>
                    <div
                      className="fnd-bar fnd-space-bar"
                      style={{ width: `var(${t.name})` }}
                    />
                  </td>
                  <td className="fnd-muted">{spaceNote(step)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ── Radius table ──────────────────────────────────────────────────────────

// What each radius is for, from the Orca radius guide (13 Nov 2026).
const RADIUS_NOTES: Record<string, string> = {
  '2': 'Checkboxes',
  '4': 'Tags, tooltips',
  '6': 'Compact buttons, chips',
  '8': 'Inputs, controls',
  '10': 'Menus, small cards',
  '12': 'Cards, tables, panels',
  '16': 'Modals, bottom sheets',
  '20': 'Page-level containers',
  '50p':
    'Square elements only: avatars, stock logos, round icon buttons, status dots. On a wide element it makes an oval; there is no pill token yet.',
};

function RadiusTable() {
  const tokens = useTokens(() =>
    readVars('--border-radius-').filter((d) =>
      /^--border-radius-\d+p?$/.test(d.name),
    ),
  );
  return (
    <section className="fnd-section">
      <div className="fnd-table-wrap fnd-table-wrap-card">
        <table className="fnd-table fnd-table-striped fnd-table-lined">
          <thead>
            <tr>
              {['Token name', 'Border radius (px)', 'Visual', 'Use for'].map(
                (c) => (
                  <th key={c} className="sm-font-table-header">
                    {c}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="sm-font-body-s">
            {tokens?.map((t) => {
              const key = t.name.replace('--border-radius-', '');
              return (
                <tr key={t.name}>
                  <td>
                    <code className="fnd-pill fnd-pill-inline sm-font-label-m">
                      {t.name.slice(2)}
                    </code>
                  </td>
                  <td className="fnd-num">{t.raw.replace(/px$/, '')}</td>
                  <td>
                    <div
                      className="fnd-radius-demo"
                      style={{ borderRadius: `var(${t.name})` }}
                    />
                  </td>
                  <td className="fnd-muted">{RADIUS_NOTES[key] ?? ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ── Opacity table ─────────────────────────────────────────────────────────

// Ranges and their jobs, from the Orca opacity guide (17 Nov 2026).
const OPACITY_RANGES: [number, string][] = [
  [4, 'Faint. Hover layers'],
  [8, 'Light. Pressed and selected'],
  [11, 'Medium. Disabled images, light theme modal scrim'],
  [14, 'Strong. Dark theme scrim, text over images'],
];
const opacityNote = (step: number) =>
  OPACITY_RANGES.find(([max]) => step <= max)?.[1] ?? '';

function OpacityTable() {
  const tokens = useTokens(() =>
    readVars('--opacity-').filter((d) => /^--opacity-\d+$/.test(d.name)),
  );
  return (
    <section className="fnd-section">
      <div className="fnd-table-wrap fnd-table-wrap-card">
        <table className="fnd-table fnd-table-striped fnd-table-lined">
          <thead>
            <tr>
              {['Token name', 'Opacity (%)', 'Visual', 'Use for'].map((c) => (
                <th key={c} className="sm-font-table-header">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="sm-font-body-s">
            {tokens?.map((t) => {
              const step = Number(t.name.replace('--opacity-', ''));
              return (
                <tr key={t.name}>
                  <td>
                    <code className="fnd-pill fnd-pill-inline sm-font-label-m">
                      {t.name.slice(2)}
                    </code>
                  </td>
                  <td className="fnd-num">
                    {Math.round(Number.parseFloat(t.raw) * 100)}
                  </td>
                  <td>
                    <div
                      className="fnd-opacity-demo"
                      style={{ opacity: `var(${t.name})` }}
                    />
                  </td>
                  <td className="fnd-muted">{opacityNote(step)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ── Grid ────────────────────────────────────────────────────────────────────

// From the Orca grid guide (13 Nov 2026). Gutter and margin are spacing
// tokens, read at runtime; the frame height is only for the drawing.
const GRIDS = [
  {
    label: 'M-web / Mobile grid',
    range: '0 to 767px',
    width: 375,
    height: 812,
    cols: 6,
    gutter: '--space-9',
    margin: '--space-10',
  },
  {
    label: 'T-web / Tablet grid',
    range: '768 to 1199px',
    width: 768,
    height: 1024,
    cols: 8,
    gutter: '--space-11',
    margin: '--space-15',
  },
  {
    label: 'D-web / Desktop grid',
    range: '1200px and up',
    width: 1440,
    height: 1024,
    cols: 12,
    gutter: '--space-11',
    margin: '--space-20',
  },
] as const;

const tokenPx = (name: string) => Number.parseFloat(remToPx(computed(name)));

function Grids() {
  // Re-read on theme change like the other pages; values are theme-free.
  const px = useTokens(() =>
    Object.fromEntries(
      GRIDS.flatMap((g) => [g.gutter, g.margin]).map((n) => [n, tokenPx(n)]),
    ),
  );
  return (
    <section className="fnd-section">
      <div className="fnd-grids">
        {GRIDS.map((g) => {
          const gutter = px?.[g.gutter] ?? 0;
          const margin = px?.[g.margin] ?? 0;
          const col = (g.width - 2 * margin - (g.cols - 1) * gutter) / g.cols;
          // Margin, columns and gutters in design px, as fr so they scale.
          const tracks = [
            `${margin}fr`,
            ...Array.from({ length: g.cols }, (_, i) =>
              i ? `${gutter}fr ${col}fr` : `${col}fr`,
            ),
            `${margin}fr`,
          ].join(' ');
          return (
            <figure
              key={g.label}
              className="fnd-grid-item"
              // Grow in proportion to the design width; the basis makes the
              // desktop frame wrap to its own row when the canvas is narrow.
              style={{ flex: `${g.width} 1 calc(${g.width} * 0.022rem)` }}
            >
              <figcaption className="fnd-grid-caption">
                <span className="fnd-pill fnd-pill-inline sm-font-label-m">
                  {g.label}
                </span>
                <span className="fnd-grid-specs sm-font-caption-m">
                  <span>Breakpoint: {g.range}</span>
                  <span>Design at: {g.width}px</span>
                  <span>
                    Margin: {margin}px ({g.margin.slice(2)})
                  </span>
                  <span>
                    Gutter: {gutter}px ({g.gutter.slice(2)})
                  </span>
                  <span>Columns: {g.cols}</span>
                </span>
              </figcaption>
              <div
                className="fnd-grid-frame"
                style={{
                  gridTemplateColumns: tracks,
                  aspectRatio: `${g.width} / ${g.height}`,
                }}
                aria-hidden
              >
                {Array.from({ length: g.cols }, (_, i) => (
                  <div
                    key={i}
                    className="fnd-grid-col"
                    style={{ gridColumn: 2 + i * 2 }}
                  />
                ))}
              </div>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

// ── Pending design ──────────────────────────────────────────────────────────

function Pending() {
  const tokens = useTokens(() =>
    [
      ...readVars('--pending-'),
      ...readVars('--buy-hover'),
      ...readVars('--buy-focus-ring'),
    ].map((d) => ({ ...d, now: computed(d.name) })),
  );
  return (
    <section className="fnd-section">
      <div className="fnd-scale">
        {tokens?.map((t) => (
          <div key={t.name} className="fnd-scale-row">
            <code className="fnd-name">{t.name}</code>
            <span className="fnd-meta">{t.now}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Stories ─────────────────────────────────────────────────────────────────

export const FOUNDATION_STORIES = {
  colour: () => (
    <div className="fnd">
      {COLOUR_GROUPS.map(([g, title]) => (
        <ColourGroup key={g} group={g} title={title} />
      ))}
    </div>
  ),
  primitives: () => (
    <div className="fnd">
      <PrimitivePalette />
    </div>
  ),
  type: () => (
    <div className="fnd">
      <TypeScale />
    </div>
  ),
  spacing: () => (
    <div className="fnd">
      <SpacingTable />
    </div>
  ),
  radius: () => (
    <div className="fnd">
      <RadiusTable />
    </div>
  ),
  opacity: () => (
    <div className="fnd">
      <OpacityTable />
    </div>
  ),
  grid: () => (
    <div className="fnd">
      <Grids />
    </div>
  ),
  pending: () => (
    <div className="fnd">
      <Pending />
    </div>
  ),
};
