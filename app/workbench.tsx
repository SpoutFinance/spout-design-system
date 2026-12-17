'use client';

// Storybook-style workbench for the app's design-system components:
// a searchable component tree on the left, the selected story on a canvas,
// and Controls / Actions / Code panels under it. Stories live in stories.tsx.
// The selected story is kept in the URL hash, so a story can be linked to.

import { useTheme } from 'next-themes';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type ButtonArgs,
  buttonCode,
  COMPONENTS,
  DEFAULT_BUTTON_ARGS,
  renderButton,
} from './stories';

type Tab = 'controls' | 'actions' | 'code';

interface LogEntry {
  id: number;
  at: string;
  label: string;
}

const firstStory = () => `${COMPONENTS[0].id}--${COMPONENTS[0].stories[0].id}`;

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="dev-control-row">
      <span className="dev-control-name">{label}</span>
      <fieldset className="dev-radio-group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            className="dev-radio"
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </fieldset>
    </div>
  );
}

export function Workbench() {
  const [selected, setSelected] = useState<string>(firstStory);
  const [query, setQuery] = useState('');
  const [args, setArgs] = useState<ButtonArgs>(DEFAULT_BUTTON_ARGS);
  const [tab, setTab] = useState<Tab>('controls');
  const [log, setLog] = useState<LogEntry[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({ button: true });
  const [copied, setCopied] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known in the browser; label the toggle after mount so
  // the server and first client render agree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Story from the URL hash (#button--buy), and back again on change.
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (h) setSelected(h);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const [compId, storyId] = selected.split('--');
  const component = COMPONENTS.find((c) => c.id === compId) ?? COMPONENTS[0];
  const story =
    component.stories.find((s) => s.id === storyId) ?? component.stories[0];
  const isPlayground = !story.render;

  const choose = (cId: string, sId: string) => {
    const c = COMPONENTS.find((x) => x.id === cId);
    const s = c?.stories.find((x) => x.id === sId);
    // Opening a story seeds Controls with its args, so "Edit in Playground"
    // starts from what was on screen.
    if (s?.args) setArgs({ ...DEFAULT_BUTTON_ARGS, ...s.args });
    window.location.hash = `${cId}--${sId}`;
    setSelected(`${cId}--${sId}`);
  };

  const onAction = useCallback((label: string) => {
    setLog((l) =>
      [
        {
          id: Date.now() + Math.random(),
          at: new Date().toLocaleTimeString('en-GB'),
          label,
        },
        ...l,
      ].slice(0, 50),
    );
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMPONENTS;
    return COMPONENTS.map((c) => ({
      ...c,
      stories: c.name.toLowerCase().includes(q)
        ? c.stories
        : c.stories.filter((s) => s.name.toLowerCase().includes(q)),
    })).filter((c) => c.stories.length > 0);
  }, [query]);

  const groups = useMemo(() => {
    const m = new Map<string, typeof filtered>();
    for (const c of filtered) m.set(c.group, [...(m.get(c.group) ?? []), c]);
    return Array.from(m.entries());
  }, [filtered]);

  const set = <K extends keyof ButtonArgs>(k: K, v: ButtonArgs[K]) =>
    setArgs((a) => ({ ...a, [k]: v }));

  const code = buttonCode(args);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="dev-shell">
      {/* ── Sidebar ── */}
      <aside className="dev-sidebar">
        <div className="dev-brand">Spout components</div>
        <input
          className="dev-search"
          type="search"
          placeholder="Find components"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Find components"
        />
        <nav aria-label="Components">
          {groups.map(([group, comps]) => (
            <div key={group} className="dev-group">
              <div className="dev-group-title">{group}</div>
              {comps.map((c) => {
                const expanded = query ? true : (open[c.id] ?? false);
                return (
                  <div key={c.id}>
                    <button
                      type="button"
                      className="dev-tree-comp"
                      aria-expanded={expanded}
                      onClick={() =>
                        setOpen((o) => ({ ...o, [c.id]: !expanded }))
                      }
                    >
                      <span
                        className="dev-caret"
                        data-open={expanded || undefined}
                        aria-hidden="true"
                      >
                        ›
                      </span>
                      <span className="dev-comp-icon" aria-hidden="true" />
                      {c.name}
                    </button>
                    {expanded &&
                      c.stories.map((s) => {
                        const id = `${c.id}--${s.id}`;
                        return (
                          <button
                            key={id}
                            type="button"
                            className="dev-tree-story"
                            aria-current={id === selected ? 'page' : undefined}
                            onClick={() => choose(c.id, s.id)}
                          >
                            <span
                              className="dev-story-icon"
                              aria-hidden="true"
                            />
                            {s.name}
                          </button>
                        );
                      })}
                  </div>
                );
              })}
            </div>
          ))}
          {groups.length === 0 && (
            <p className="dev-empty">No components match “{query}”.</p>
          )}
        </nav>
      </aside>

      {/* ── Main ── */}
      <main className="dev-main">
        <header className="dev-toolbar">
          <div>
            <div className="dev-crumb">
              {component.group} / {component.name}
            </div>
            <h1 className="dev-title">{story.name}</h1>
          </div>
          <div className="flex items-center" style={{ gap: '8px' }}>
            {!isPlayground && (
              <button
                type="button"
                className="dev-tool-btn"
                onClick={() => choose(component.id, 'playground')}
              >
                Edit in Playground
              </button>
            )}
            <button
              type="button"
              className="dev-tool-btn"
              onClick={() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              }
            >
              {!mounted
                ? 'Theme'
                : resolvedTheme === 'dark'
                  ? 'Light theme'
                  : 'Dark theme'}
            </button>
          </div>
        </header>

        {story.description && (
          <p className="dev-description">{story.description}</p>
        )}

        <section className="dev-canvas" aria-label="Canvas">
          <div
            className="dev-canvas-inner"
            style={
              isPlayground && args.fullWidth ? { width: '360px' } : undefined
            }
          >
            {isPlayground
              ? renderButton(args, onAction)
              : story.render?.(onAction)}
          </div>
        </section>

        {/* ── Addon panel ── */}
        <section className="dev-panel" aria-label="Addons">
          <div className="dev-tabs" role="tablist">
            {(
              [
                ['controls', 'Controls'],
                ['actions', `Actions${log.length ? ` (${log.length})` : ''}`],
                ['code', 'Code'],
              ] as [Tab, string][]
            ).map(([t, name]) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                className="dev-tab"
                onClick={() => setTab(t)}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="dev-panel-body">
            {tab === 'controls' && (
              <div className="flex flex-col" style={{ gap: '14px' }}>
                {!isPlayground && (
                  <p className="dev-hint">
                    Controls drive the Playground. They start from this story’s
                    settings when you open it.
                  </p>
                )}
                <div className="dev-control-row">
                  <span className="dev-control-name">Label</span>
                  <input
                    className="dev-text"
                    value={args.label}
                    onChange={(e) => set('label', e.target.value)}
                    aria-label="Label"
                  />
                </div>
                <Select
                  label="Type"
                  value={args.kind}
                  onChange={(v) => set('kind', v)}
                  options={[
                    { value: 'primary', label: 'Primary' },
                    { value: 'secondary', label: 'Secondary' },
                  ]}
                />
                <Select
                  label="Intent"
                  value={args.intent}
                  onChange={(v) => set('intent', v)}
                  options={[
                    { value: 'brand', label: 'Brand' },
                    { value: 'buy', label: 'Buy' },
                    { value: 'sell', label: 'Sell' },
                  ]}
                />
                <Select
                  label="Size"
                  value={args.size}
                  onChange={(v) => set('size', v)}
                  options={[
                    { value: 'lg', label: 'Large' },
                    { value: 'md', label: 'Medium' },
                    { value: 'sm', label: 'Small' },
                  ]}
                />
                <Select
                  label="Icon"
                  value={args.icon}
                  onChange={(v) => set('icon', v)}
                  options={[
                    { value: 'none', label: 'None' },
                    { value: 'leading', label: 'Leading' },
                    { value: 'trailing', label: 'Trailing' },
                  ]}
                />
                <Select
                  label="State"
                  value={args.state}
                  onChange={(v) => set('state', v)}
                  options={[
                    { value: 'default', label: 'Default' },
                    { value: 'loading', label: 'Loading' },
                    { value: 'disabled', label: 'Disabled' },
                  ]}
                />
                <div className="dev-control-row">
                  <span className="dev-control-name">Full width</span>
                  <label className="dev-switch">
                    <input
                      type="checkbox"
                      checked={args.fullWidth}
                      onChange={(e) => set('fullWidth', e.target.checked)}
                    />
                    <span>{args.fullWidth ? 'On' : 'Off'}</span>
                  </label>
                </div>
                {args.kind === 'secondary' && args.intent !== 'brand' && (
                  <p className="dev-hint">
                    The design has Secondary in Brand only; Buy and Sell fall
                    back to the Secondary grey.
                  </p>
                )}
                <button
                  type="button"
                  className="dev-tool-btn self-start"
                  onClick={() => setArgs(DEFAULT_BUTTON_ARGS)}
                >
                  Reset controls
                </button>
              </div>
            )}

            {tab === 'actions' && (
              <div className="flex flex-col" style={{ gap: '8px' }}>
                {log.length === 0 ? (
                  <p className="dev-hint">
                    Click a button on the canvas and it shows up here.
                  </p>
                ) : (
                  <>
                    <button
                      type="button"
                      className="dev-tool-btn self-start"
                      onClick={() => setLog([])}
                    >
                      Clear
                    </button>
                    <ul className="dev-log">
                      {log.map((e) => (
                        <li key={e.id}>
                          <span className="dev-log-time">{e.at}</span>
                          onClick · “{e.label}”
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}

            {tab === 'code' && (
              <div className="flex flex-col" style={{ gap: '8px' }}>
                <button
                  type="button"
                  className="dev-tool-btn self-start"
                  onClick={copy}
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <pre className="dev-code">{code}</pre>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
