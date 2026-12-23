'use client';

// Storybook-style workbench for the app's design-system components:
// a searchable component tree on the left, the selected story on a canvas,
// and Controls / Actions / Code panels under it. Stories live in stories.tsx.
// The selected story is kept in the URL hash, so a story can be linked to.

import Image from 'next/image';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type Args,
  COMPONENTS,
  type Field,
  MobileFilterToast,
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

/** One Controls row, drawn from the component's field definition. */
function Control({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string | boolean | undefined;
  onChange: (v: string | boolean) => void;
}) {
  if (field.type === 'select') {
    return (
      <Select
        label={field.label}
        value={String(value ?? '')}
        options={field.options}
        onChange={onChange}
      />
    );
  }
  if (field.type === 'toggle') {
    return (
      <div className="dev-control-row">
        <span className="dev-control-name">{field.label}</span>
        <label className="dev-switch">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span>{value ? 'On' : 'Off'}</span>
        </label>
      </div>
    );
  }
  return (
    <div className="dev-control-row">
      <span className="dev-control-name">{field.label}</span>
      <input
        className="dev-text"
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        aria-label={field.label}
      />
    </div>
  );
}

export function Workbench() {
  const [selected, setSelected] = useState<string>(firstStory);
  const [query, setQuery] = useState('');
  // Playground settings per component, so switching components keeps each.
  const [argsBy, setArgsBy] = useState<Record<string, Args>>({});
  const [tab, setTab] = useState<Tab>('controls');
  const [log, setLog] = useState<LogEntry[]>([]);
  // Components open in the sidebar. All start collapsed on every load.
  const [open, setOpen] = useState<Record<string, boolean>>({});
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
  const playground = component.playground;
  const isPlayground = !story.render && !!playground;
  const isDocs = !!component.docs;
  const args: Args = argsBy[component.id] ?? playground?.defaults ?? {};
  const setArgs = (a: Args) => setArgsBy((m) => ({ ...m, [component.id]: a }));

  // Opening a story (from the sidebar or a link) seeds Controls with its
  // args, so "Edit in Playground" starts from what was on screen.
  const seed = playground && story.args ? story.args : null;
  const seedKey = seed ? selected : '';
  // biome-ignore lint/correctness/useExhaustiveDependencies: seed once per story
  useEffect(() => {
    if (!seed || !playground) return;
    setArgsBy((m) => ({
      ...m,
      [component.id]: { ...playground.defaults, ...seed },
    }));
  }, [seedKey]);

  const choose = (cId: string, sId: string) => {
    window.location.hash = `${cId}--${sId}`;
    setSelected(`${cId}--${sId}`);
  };

  // Clicking a component opens it on its Playground (or its first page, for
  // Foundations). Clicking the open one you are already on collapses it.
  const clickComponent = (
    c: (typeof COMPONENTS)[number],
    expanded: boolean,
  ) => {
    if (expanded && !query && c.id === compId) {
      setOpen((o) => ({ ...o, [c.id]: false }));
      return;
    }
    setOpen((o) => ({ ...o, [c.id]: true }));
    const first = c.stories.find((s) => s.id === 'playground') ?? c.stories[0];
    choose(c.id, first.id);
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

  // Whether any component in the tree is open, for the Collapse all button.
  const anyExpanded = COMPONENTS.some((c) => open[c.id]);

  const groups = useMemo(() => {
    const m = new Map<string, typeof filtered>();
    for (const c of filtered) m.set(c.group, [...(m.get(c.group) ?? []), c]);
    return Array.from(m.entries());
  }, [filtered]);

  const set = (k: string, v: string | boolean) => setArgs({ ...args, [k]: v });

  const code = playground?.code(args) ?? '';
  const hint = playground?.hint?.(args);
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
        <div className="dev-brand">
          {/* Orca wordmark, cropped to the blue "orca" letters. The source
              art's "v1.0" is solid white and vanishes on light, so the
              version is text here, in the theme's text colour. */}
          <Image
            src="/orca-wordmark.png"
            alt="Orca"
            width={382}
            height={102}
            priority
            className="dev-brand-logo"
          />
          <span className="dev-brand-version sm-font-heading-ui-m">v1.0</span>
        </div>
        <div className="dev-search-row">
          <input
            className="dev-search"
            type="search"
            placeholder="Find components"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Find components"
          />
          <button
            type="button"
            className="dev-icon-btn"
            aria-label="Collapse all"
            title="Collapse all"
            // While searching every match is shown open, so there is
            // nothing to collapse.
            disabled={!!query || !anyExpanded}
            onClick={() => setOpen({})}
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 2.5 8 5.5l3-3M5 13.5l3-3 3 3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <nav aria-label="Components">
          {groups.map(([group, comps]) => (
            <div key={group} className="dev-group">
              <div className="dev-group-title">{group}</div>
              {comps.map((c) => {
                const expanded = query ? true : !!open[c.id];
                return (
                  <div key={c.id}>
                    <button
                      type="button"
                      className="dev-tree-comp"
                      aria-expanded={expanded}
                      onClick={() => clickComponent(c, expanded)}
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
            {!isPlayground && !isDocs && (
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

        <section
          className={isDocs ? 'dev-canvas dev-canvas-docs' : 'dev-canvas'}
          aria-label="Canvas"
        >
          <div
            // Remount per story, so stories sharing a component (the
            // foundations scales) start fresh rather than keep old state.
            key={selected}
            className="dev-canvas-inner"
            style={
              component.fullWidth
                ? { width: '100%' }
                : isPlayground && playground?.canvasWidth?.(args)
                  ? { width: playground.canvasWidth(args) }
                  : undefined
            }
          >
            {isPlayground
              ? playground?.render(args, onAction)
              : story.render?.(onAction)}
          </div>
        </section>

        {/* ── Addon panel ── */}
        {!isDocs && playground && (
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
                      Controls drive the Playground. They start from this
                      story’s settings when you open it.
                    </p>
                  )}
                  {playground.fields
                    .filter((f) => f.when?.(args) ?? true)
                    .map((f) => (
                      <Control
                        key={f.key}
                        field={f}
                        value={args[f.key]}
                        onChange={(v) => set(f.key, v)}
                      />
                    ))}
                  {hint && <p className="dev-hint">{hint}</p>}
                  <button
                    type="button"
                    className="dev-tool-btn self-start"
                    onClick={() => setArgs(playground.defaults)}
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
        )}
      </main>
      <MobileFilterToast />
    </div>
  );
}
