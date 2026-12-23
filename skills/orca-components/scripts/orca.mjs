#!/usr/bin/env node
// Copies Spout design-system (Orca) components into a project, isolated from
// the project's own styles, and keeps those copies up to date.
//
//   orca.mjs install                       let Claude Code use this skill
//   orca.mjs where                         the design system folder in use
//   orca.mjs sync                          get the latest components
//   orca.mjs list                          components in the design system
//   orca.mjs settings <name>               every setting in its workbench Controls
//   orca.mjs options <name>                a component's notes, options, props
//   orca.mjs add <name...> --to <project>  copy components (and what they need)
//   orca.mjs status --to <project>         which copies are out of date
//   orca.mjs update [name...] --to <project> [--force]
//
// It reads the design system it sits in (set ORCA_DS to use another one) and
// never edits it; `sync` only fast-forwards a clean copy of main.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The skill folder, followed through the link that `install` makes.
const SKILL = path.resolve(
  path.dirname(fs.realpathSync(fileURLToPath(import.meta.url))),
  '..',
);
const DS = process.env.ORCA_DS ?? path.resolve(SKILL, '../..');
const UI = path.join(DS, 'components/ui');

const die = (msg) => {
  console.error(`error: ${msg}`);
  process.exit(1);
};
const read = (f) => fs.readFileSync(f, 'utf8');
const hash = (data) => createHash('sha256').update(data).digest('hex');

if (!fs.existsSync(UI)) die(`design system not found at ${DS}`);

const names = () =>
  fs
    .readdirSync(UI)
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => f.slice(0, -4))
    .sort();

const source = (name) => {
  if (!names().includes(name))
    die(`no component "${name}". Available: ${names().join(', ')}`);
  return read(path.join(UI, `${name}.tsx`));
};

/** The comment block at the top of a component file. */
const notes = (src) => {
  const out = [];
  for (const line of src.split('\n')) {
    if (line.startsWith('//')) out.push(line.replace(/^\/\/ ?/, ''));
    else if (out.length) break;
  }
  return out.join('\n');
};

/** The component plus every component it imports. */
const withDeps = (name, seen = new Set()) => {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const m of source(name).matchAll(/from '\.\/([\w-]+)'/g))
    withDeps(m[1], seen);
  return seen;
};

// Renames that keep a copy from touching the project's own styles: the
// class names an older CtaButton may already use, the design system's
// --buy-* theme names, and the icon folder.
const isolate = (text) =>
  text
    .replace(/(?<![\w-])cta-btn/g, 'orca-cta-btn')
    .replace(/--buy-/g, '--orca-')
    .replace(/--cta-disabled-bg/g, '--orca-cta-disabled-bg')
    .replace(/--font-ui/g, '--orca-font-ui')
    .replace(/\/icons\//g, '/orca/icons/');

const banner = (from, open, close) =>
  `${open} Copied from the Spout design system (${from}). Do not edit here:\n   change it there, then update this copy with the orca-components skill. ${close}\n`;

/** Every file a component needs, as [path in project, contents]. */
function build(name) {
  const files = [];
  const raw = source(name);
  const cssFile = path.join(DS, 'styles', `${name}.css`);
  const hasCss = fs.existsSync(cssFile);
  if (!hasCss)
    console.warn(
      `warning: ${name} has no styles/${name}.css in the design system`,
    );
  const css = hasCss ? read(cssFile) : '';

  const imports = [
    "import './styles/orca-tokens.css';",
    "import './styles/orca-theme.css';",
    ...(hasCss ? [`import './styles/${name}.css';`] : []),
  ].join('\n');
  const head = banner(`components/ui/${name}.tsx`, '/*', '*/');
  const body = isolate(raw);
  // 'use client' has to stay the first statement.
  const directive = body.match(/^'use client';\n+/)?.[0] ?? '';
  files.push([
    `components/orca/${name}.tsx`,
    `${directive ? "'use client';\n\n" : ''}${head}\n${imports}\n${body.slice(directive.length)}`,
  ]);
  if (hasCss)
    files.push([
      `components/orca/styles/${name}.css`,
      banner(`styles/${name}.css`, '/*', '*/') + isolate(css),
    ]);

  for (const [from, to] of [
    ['styles/orca/tokens.css', 'orca-tokens.css'],
    ['styles/theme.css', 'orca-theme.css'],
  ])
    files.push([
      `components/orca/styles/${to}`,
      banner(from, '/*', '*/') + isolate(read(path.join(DS, from))),
    ]);

  const iconDirs = new Set(
    [...(raw + css).matchAll(/\/icons\/([\w-]+)\//g)].map((m) => m[1]),
  );
  for (const dir of iconDirs) {
    const at = path.join(DS, 'public/icons', dir);
    if (!fs.existsSync(at))
      die(`${name} uses missing icons: public/icons/${dir}`);
    for (const f of fs.readdirSync(at).sort())
      files.push([
        `public/orca/icons/${dir}/${f}`,
        fs.readFileSync(path.join(at, f)),
      ]);
  }
  return files;
}

// ── Project side ────────────────────────────────────────────────────────────

function project(to) {
  if (!to) die('say which project with --to <path>');
  const root = path.resolve(to);
  if (!fs.existsSync(path.join(root, 'package.json')))
    die(`${root} has no package.json, so it is not a project root`);
  if (fs.realpathSync(root) === fs.realpathSync(DS))
    die('that is the design system itself; components are already there');
  // Code goes under src/ when the project keeps its app or components there.
  const code = ['src/app', 'src/components'].some((d) =>
    fs.existsSync(path.join(root, d)),
  )
    ? path.join(root, 'src')
    : root;
  const at = (rel) => path.join(rel.startsWith('public/') ? root : code, rel);
  const manifest = at('components/orca/orca.json');
  return { root, code, at, manifest };
}

const load = (p) =>
  fs.existsSync(p.manifest)
    ? JSON.parse(read(p.manifest))
    : { components: [], files: {} };

/** Copies changed by hand since they were written. */
const handEdited = (p, m, rels) =>
  rels.filter(
    (rel) =>
      m.files[rel] &&
      fs.existsSync(p.at(rel)) &&
      hash(fs.readFileSync(p.at(rel))) !== m.files[rel],
  );

function write(p, wanted, force) {
  const m = load(p);
  const all = new Map();
  for (const n of wanted)
    for (const [rel, data] of build(n)) all.set(rel, data);

  const edited = handEdited(p, m, [...all.keys()]);
  const foreign = [...all.keys()].filter(
    (rel) => !m.files[rel] && fs.existsSync(p.at(rel)),
  );
  if ((edited.length || foreign.length) && !force)
    die(
      `these files would be overwritten, so nothing was written:\n${[
        ...edited.map((f) => `  ${f} (edited by hand)`),
        ...foreign.map((f) => `  ${f} (not created by this tool)`),
      ].join('\n')}\nAsk the user, then use --force to replace them.`,
    );

  const changed = [];
  for (const [rel, data] of all) {
    const file = p.at(rel);
    if (!fs.existsSync(file) || hash(fs.readFileSync(file)) !== hash(data)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, data);
      changed.push(path.relative(p.root, file));
    }
    m.files[rel] = hash(data);
  }
  m.components = [...new Set([...m.components, ...wanted])].sort();
  m.files = Object.fromEntries(
    Object.entries(m.files).sort(([a], [b]) => a.localeCompare(b)),
  );
  fs.writeFileSync(p.manifest, `${JSON.stringify(m, null, 2)}\n`);
  return changed;
}

/** Things the project must have for the copies to work. */
function check(p, wanted) {
  const pkg = JSON.parse(read(path.join(p.root, 'package.json')));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const out = [];
  for (const d of ['react', 'next', 'tailwindcss'])
    if (!deps[d])
      out.push(`${d} is not in package.json; the components expect it`);
  const utils = ['ts', 'tsx', 'js']
    .map((e) => path.join(p.code, `lib/utils.${e}`))
    .find(fs.existsSync);
  if (!utils || !/\bcn\b/.test(read(utils)))
    out.push(
      "no cn() in '@/lib/utils'; copy lib/utils.ts from the design system",
    );

  // Does the project already style any class these components use?
  const mine = new Set();
  for (const n of wanted)
    for (const [rel, data] of build(n))
      if (rel.endsWith(`/${n}.css`))
        for (const c of data
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .matchAll(/\.([a-zA-Z][\w-]*)(?=[^{};]*\{)/g))
          mine.add(c[1]);
  const walk = (dir) =>
    fs.existsSync(dir)
      ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
          const f = path.join(dir, e.name);
          if (e.isDirectory())
            return ['node_modules', '.next', 'orca'].includes(e.name)
              ? []
              : walk(f);
          return e.name.endsWith('.css') ? [f] : [];
        })
      : [];
  for (const dir of ['app', 'components', 'styles'])
    for (const f of walk(path.join(p.code, dir))) {
      const text = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
      const hit = [...mine].filter((c) =>
        new RegExp(`\\.${c}(?![\\w-])[^{};]*\\{`).test(text),
      );
      if (hit.length)
        out.push(`${path.relative(p.root, f)} also styles: ${hit.join(', ')}`);
    }
  return out;
}

// ── Workbench settings ──────────────────────────────────────────────────────

/** Workbench ids that differ from the component's file name. */
const STORY_ID = { 'cta-button': 'button' };

/** The Controls of a component's Playground, as written in the workbench:
    defaults, settings, and how each setting becomes code. */
function settings(name) {
  source(name); // Stops here if there is no such component.
  const src = read(path.join(DS, 'app/stories.tsx'));
  // Top-level declarations, by name.
  const decls = new Map();
  const start =
    /^(?:export )?(?:const|function|type|interface) (\w+)[\s\S]*?(?=^(?:export |const |function |type |interface |\/\*\*|\/\/ )|$(?![\s\S]))/gm;
  for (const m of src.matchAll(start)) decls.set(m[1], m[0].trim());

  const id = STORY_ID[name] ?? name;
  const entry = src.split(/^ {4}id: '/m).find((s) => s.startsWith(`${id}'`));
  const board = decls.get(entry?.match(/^ {4}playground: (\w+)/m)?.[1]);
  if (!board) die(`${name} has no Playground in the workbench; use options`);

  // The Playground's own parts, without the ones that only draw the preview.
  const parts = board
    .split(/^(?= {2}\w+[:(])/m)
    .filter((s) => /^ {2}(defaults|fields|code|hint)\b/.test(s));
  const used = new Set();
  const follow = (text) => {
    for (const [word] of text.matchAll(/\b[A-Za-z_]\w+\b/g))
      if (decls.has(word) && !used.has(word) && !/^(Args|Field)$/.test(word)) {
        used.add(word);
        follow(decls.get(word));
      }
  };
  follow(parts.join(''));
  return `${parts.join('').trimEnd()}\n\n${[...used].map((n) => decls.get(n)).join('\n\n')}`;
}

// ── Setup ───────────────────────────────────────────────────────────────────

/** Links this skill into the person's Claude Code skills. */
function install() {
  const link = path.join(os.homedir(), '.claude/skills/orca-components');
  const there = fs.lstatSync(link, { throwIfNoEntry: false });
  if (there && !there.isSymbolicLink())
    die(`${link} already exists and is not a link; move it away first`);
  if (there) fs.unlinkSync(link);
  fs.mkdirSync(path.dirname(link), { recursive: true });
  // A junction needs no admin rights on Windows; elsewhere it is ignored.
  fs.symlinkSync(SKILL, link, 'junction');
  console.log(`linked ${link}\n    to ${SKILL}`);
  console.log('Start a new Claude Code session, then ask for a component.');
}

/** Fast-forwards the design system, unless someone is working in it. */
function sync() {
  const git = (...a) =>
    execFileSync('git', ['-C', DS, ...a], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  try {
    if (git('branch', '--show-current') !== 'main')
      return console.log('not synced: the design system is not on main');
    if (git('status', '--porcelain'))
      return console.log('not synced: the design system has unsaved changes');
    const before = git('rev-parse', 'HEAD');
    git('pull', '--ff-only', '--quiet');
    console.log(
      git('rev-parse', 'HEAD') === before ? 'already the latest' : 'updated',
    );
  } catch (e) {
    die(`could not sync: ${String(e.stderr || e.message).trim()}`);
  }
}

// ── Commands ────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const cmd = args.shift();
const force = args.includes('--force');
const ti = args.indexOf('--to');
const to = ti >= 0 ? args[ti + 1] : undefined;
const picked = args.filter(
  (a, i) => !a.startsWith('--') && (ti < 0 || i !== ti + 1),
);

const report = (p, wanted, changed) => {
  console.log(
    changed.length ? `wrote:\n  ${changed.join('\n  ')}` : 'already up to date',
  );
  const warnings = check(p, wanted);
  if (warnings.length) console.log(`check:\n  ${warnings.join('\n  ')}`);
};

if (cmd === 'install') install();
else if (cmd === 'where') console.log(DS);
else if (cmd === 'sync') sync();
else if (cmd === 'list') {
  for (const n of names())
    console.log(
      `${n}: ${notes(source(n))
        .split(/\n\s*\n/)[0]
        .replace(/\s+/g, ' ')}`,
    );
} else if (cmd === 'settings') {
  if (!picked.length) die('which component?');
  for (const n of picked) console.log(`# ${n}\n\n${settings(n)}\n`);
} else if (cmd === 'options') {
  if (!picked.length) die('which component?');
  for (const n of picked) {
    // Everything up to the component's body: its notes, option types, props
    // and default values, exactly as written.
    const src = source(n);
    const body = src.search(/^export function/m);
    const end = body < 0 ? -1 : src.slice(body).search(/^\}: [^\n]*\{$/m);
    console.log(
      `# ${n}\n\n${end < 0 ? src : `${src.slice(0, body + end)}}`}\n`,
    );
  }
} else if (cmd === 'add') {
  if (!picked.length) die('which component?');
  const p = project(to);
  const wanted = [...new Set(picked.flatMap((n) => [...withDeps(n)]))];
  report(p, wanted, write(p, wanted, force));
} else if (cmd === 'status') {
  const p = project(to);
  const m = load(p);
  if (!m.components.length) console.log('no Orca components in this project');
  const live = names();
  for (const n of m.components) {
    if (!live.includes(n)) {
      console.log(`${n}: no longer in the design system`);
      continue;
    }
    const files = build(n);
    const edited = handEdited(
      p,
      m,
      files.map(([rel]) => rel),
    );
    const stale = files.filter(([rel, data]) => m.files[rel] !== hash(data));
    const gone = files.filter(([rel]) => !fs.existsSync(p.at(rel)));
    const say = [
      stale.length &&
        `out of date (${stale.map(([r]) => path.basename(r)).join(', ')})`,
      edited.length &&
        `edited by hand (${edited.map((r) => path.basename(r)).join(', ')})`,
      gone.length &&
        `missing files (${gone.map(([r]) => path.basename(r)).join(', ')})`,
    ].filter(Boolean);
    console.log(`${n}: ${say.join('; ') || 'up to date'}`);
  }
} else if (cmd === 'update') {
  const p = project(to);
  const have = load(p).components;
  for (const n of picked)
    if (!have.includes(n)) die(`${n} is not in this project; use add`);
  const base = (picked.length ? picked : have).filter((n) =>
    names().includes(n),
  );
  if (!base.length) die('nothing to update');
  // Tokens are shared, so a component's dependencies come along too.
  const wanted = [...new Set(base.flatMap((n) => [...withDeps(n)]))];
  report(p, wanted, write(p, wanted, force));
} else {
  die(
    'use: install | where | sync | list | settings <name> | options <name> | add <name...> --to <project> | status --to <project> | update [name...] --to <project> [--force]',
  );
}
