# spout-design-system

Spout Finance's design-system components, with a workbench to browse and test them.

## Use the components in your project

You need read access to this repository and Node 20.9 or later. Set it up once:

    git clone https://github.com/SpoutFinance/spout-design-system.git
    cd spout-design-system
    node skills/orca-components/scripts/orca.mjs install

Keep the folder: the components are copied from it.

**With Claude Code:** start a new session in your own project and ask, for example "use the Orca CTA here" or "add the filter and sort". Claude asks for each setting the component has in the workbench's Controls (say "use the defaults" to skip that), then copies the component in with its styles and icons.

**Without Claude Code:** run the same tool from the design system folder:

    node skills/orca-components/scripts/orca.mjs list
    node skills/orca-components/scripts/orca.mjs settings select
    node skills/orca-components/scripts/orca.mjs options select
    node skills/orca-components/scripts/orca.mjs add select --to ../your-project

Then import from `@/components/orca/select`. Your project needs React, Next.js, Tailwind CSS and a `cn()` helper in `lib/utils.ts`; the tool says what is missing.

**Updates:** your project holds its own copy, so changes here never alter your screens by themselves. Ask Claude to update the Orca components, or run `sync`, then `status --to` and `update --to` your project. Do not edit the copies: the next update replaces them.

To see every component and try its options, run the workbench:

## Run it

    pnpm install
    pnpm dev      # http://localhost:3100

The workbench opens on the first story. Each story has its own link, for example `/#button--sell`.

- **Sidebar:** search, and the component tree.
- **Canvas:** the selected story, with a light / dark theme switch.
- **Controls:** change any option and the component updates live.
- **Actions:** every click on a component, with the time.
- **Code:** the JSX for the current settings, ready to copy.

## Components

| Component | File | Design |
|---|---|---|
| CTA button | `components/ui/cta-button.tsx`, `styles/cta-button.css` | Figma Components file, node 177:1859. Built on Orca tokens. |
| Button dock | `components/ui/button-dock.tsx`, `styles/button-dock.css` | Figma Components file, node 225:6346. Built from the CTA button on Orca tokens. |
| Badge | `components/ui/badge.tsx`, `styles/badge.css`, `public/icons/badge/badge-icon.svg` | Figma Components file, node 241:10384. Built on Orca tokens. |
| Nav pills | `components/ui/nav-pill.tsx`, `styles/nav-pill.css` | Figma Components file, node 262:11838. Orca tokens, plus Pending design values for its stroke and type. |
| Pill tabs | `components/ui/pill-tabs.tsx`, `styles/pill-tabs.css` | Figma SF-Internal-Dashboard, nodes 3377:15173 (web) and 3377:15462 (mobile). Orca tokens, plus Pending design outline, corners and type. |
| Callout | `components/ui/callout.tsx`, `styles/callout.css` | Figma Components file, node 305:13405. Built on Orca tokens. |
| Toast | `components/ui/toast.tsx`, `styles/toast.css`, `public/icons/toast/` | Figma Components file, nodes 324:15697 (Base Toast) and 324:15946 (Toast), as one component. Orca tokens, plus a Pending design shadow. |
| Banner | `components/ui/banner.tsx`, `styles/banner.css`, `public/icons/banner/close.svg` | Figma Components file, node 344:620. Orca tokens, plus Pending design gradients, divider width and type. |
| Search bar | `components/ui/search-bar.tsx`, `styles/search-bar.css`, `public/icons/search/` | Figma Components file, node 361:2235. Orca tokens, plus a Pending design outline width. |
| Radio button | `components/ui/radio-button.tsx`, `styles/radio-button.css` | Figma Components file, node 405:4636. Orca colours, plus Pending design sizes. |
| Checkbox | `components/ui/checkbox.tsx`, `styles/checkbox.css`, `public/icons/checkbox/check.svg` | Figma Components file, node 405:4732. Orca colours and radius, plus Pending design sizes. |
| Switch | `components/ui/switch.tsx`, `styles/switch.css` | Figma SF-Internal-Dashboard, node 4491:8907. Orca tokens, plus Pending design corners, shadow and slide. |
| Input field | `components/ui/input-field.tsx`, `styles/input-field.css` | Figma Components file, node 361:3706. Orca tokens, plus a Pending design outline width. |
| Select | `components/ui/select.tsx`, `styles/select.css`, `public/icons/select/` | Figma Components file, nodes 383:1975 (Select - Base) and 383:2200 (Select - Main), as one component. Orca tokens, plus Pending design outline width, chevron size and dark hover. |
| Dropdown | `components/ui/dropdown.tsx`, `styles/dropdown.css`, `public/icons/dropdown/` | Figma Components file, node 471:7484. Orca tokens, plus Pending design sizes, outline and dark hover. |
| Filter and sort | `components/ui/filter-pill.tsx`, `styles/filter-pill.css`, `public/icons/filter/check.svg`, `public/icons/select/chevron.svg` | From spout-client-web's filter and sort pills, not Figma. Orca tokens, plus Pending design sizes, outlines, shadows and motion. |
| Modal | `components/ui/modal.tsx`, `styles/modal.css`, `public/icons/modal/` | Figma SF-Internal-Dashboard, nodes 4231:8635 (web) and 2810:93624 (mobile). Built from the button dock on Orca tokens, plus Pending design width, outline, motion and type. |

The CTA button has a primary and secondary kind, brand / buy / sell intents, large / medium / small sizes, leading and trailing icons, and hover, disabled and loading states.

The button dock is the bar that holds a screen's main action at the bottom of a mobile view: one primary button, or a secondary and a primary side by side (pass `secondary`), in the three button sizes. It comes in light and dark modes (`mode`, default light), set per dock whatever the app theme, and fills its container's width. Pass `background={false}` to remove the fill and top line and keep the frame and spacing.

The badge labels a status: positive, caution, informative, negative or neutral, in light and dark modes (`mode`, default light), rounded or square (`shape`, default rounded), with an optional status icon (`icon`).

The nav pill is a small rounded button for choices such as a time range or a filter: primary, secondary or tertiary (`kind`), large / medium / small, with an optional outline (`stroke`) and a shimmer that sweeps across on hover.

Pill tabs switch between views. `PillTab` is one pill, `default` (blue) or `secondary` (`state`), light or dark (`mode`). `PillTabs` groups two to four of them with one always chosen (`tabs`, `value`, `onChange`). They are larger on the web and smaller up to 767px (`layout`: `auto`, `web` or `mobile`), and pills that do not fit move to the next line.

`FilterPill` reads the chosen option; with `checkboxes` it takes any number of them, each with a `Checkbox`, and reads "Filter 1 +1" (`value` is then a list). `FilterGroup` is a row of two to four of them (`filters`), each with its own choice and its own `checkboxes` setting. `SortPill` is always a single pill, on its own or beside the filters. It always reads Sort, with a tick once anything but the default sort (the first option, or `defaultSort`) is chosen. The pills are 38px tall on the web and 32px up to 767px (`layout`: `auto`, `web` or `mobile`). On mobile, pass `onMobilePress` to open the page's own bottom sheet; without it the pill falls back to the menu. On the web all open the same menu, light or dark (`mode`), as `value` with `onValueChange`, or `defaultValue`.

The callout is a tinted box of centred text that highlights something the reader should not miss: success, warning, error, informative or neutral, light or dark (`mode`, default light), medium or small. It fills its container's width.

The toast is one component for Figma's Base Toast and Toast: a title, an optional subheading (`description`), a status icon coloured by `type`, light or dark (`mode`), and a close button when `onClose` is passed (the design's persistent toast). `slide` slides it up from the bottom when it opens and back down when it closes: keep it rendered and set `open` to false, from the close button or a timer. Showing, stacking and timing toasts out is left to whatever presents them.

The banner is a full-width strip of centred white text across the top of a page: five gradient fills (`type`), a light or dark divider (`mode`), and a close button when `onDismiss` is passed.

The search bar is a real search field, light or dark (`mode`), controlled (`value`, `onValueChange`) or not (`defaultValue`). It takes the design's Pressed look while focused or holding text, and shows a clear button when there is text.

The radio button is a real radio input in three sizes, light or dark (`mode`), with Selected and Disabled states. Clicking a selected one clears it (`onDeselect` reports it); pass `deselectable={false}` where a choice must stay made. It has no label of its own, as in the design: wrap it in a `<label>` or pass `aria-label`.

The checkbox is a real checkbox input with the same sizes, modes and states as the radio button, and the same labelling.

The switch turns one setting on or off at once: a real checkbox input with the switch role, on, off or disabled, light or dark (`mode`). Label it with a `<label>` or `aria-label`.

The input field is a real input for amounts, 150 x 32px (`fullWidth` fills the container), text right-aligned, light or dark (`mode`). It adds the $ and commas as you type (`format`), and its value is the plain number. It shows the Active outline while focused or holding an amount, Warning or Error with `status`, and Disabled with `disabled`. Pair it with a label or pass `aria-label`.

The select is one component for Figma's Select - Base and Select - Main, 150 x 32px (`fullWidth` fills the container): a field that opens a menu of options with a check on the chosen one. Give the options an `icon` for the version with a grey square on the left that holds it (`icon: true` leaves the square empty). It comes light or dark (`mode`). It works like a native select with the mouse and keyboard, controlled (`value`, `onValueChange`) or not (`defaultValue`).

The dropdown is a ••• button that opens the same menu as the select (`items`, each with a label, `onSelect`, and an optional check (`selected`) and icon), light or dark (`mode`). Leave `selected` out for a menu of actions. It works like a standard menu button with the mouse and keyboard.

The modal is 435px wide on the web and a full-width sheet at the bottom of the screen up to 767px (`layout`: `auto`, `web` or `mobile`), and as tall as its content: a title bar (`title`), an optional `heading` and `subheading`, anything else as children, and one or two medium buttons (`primary`, `secondary`) from the button dock, light or dark (`mode`). `Modal` opens over the page with `open` and `onClose`; `ModalCard` is the same look in place, for previews.

## Adding a component

1. Add the component under `components/ui/` and its styles under `styles/`, imported from `app/globals.css`. Use Orca tokens only.
2. Add an entry to `COMPONENTS` in `app/stories.tsx` with its stories, and a `playground` (defaults, control fields, render and code) for the Playground, Controls and Code panels.

## Foundations (Orca v1.0)

The base layer is Orca v1.0, Spout's design-system foundations, from the Figma file "Foundations - Product" and Ash's usage guides (colour, spacing, radius and grid dated 13 Nov 2026; type and opacity 17 Nov 2026).

| File | Holds |
|---|---|
| `styles/orca/tokens.css` | Colour primitives and 89 semantic colour tokens (`--sm-color-*`), 37 type styles (`.sm-font-*`), spacing (`--space-1` to `--space-25`), radius (`--border-radius-*`), opacity (`--opacity-1` to `--opacity-14`) and the grid (`.sm-grid`). Values unchanged from Orca. |
| `styles/theme.css` | Picks the light or dark Orca token for each job, and keeps the `--buy-*` names spout-client-web uses as aliases. Also the "Pending design" values Orca does not define yet. |

Rules: components use semantic tokens only, never primitives or raw values. Where Orca has no token, the value lives in the "Pending design" block of `styles/theme.css` until design adds one. The workbench's Foundations pages read every value from the loaded CSS, so they always show what the code uses.

Not bundled: ES Rebond Grotesque (trial licence), so `heading.brand.*` falls back to Figtree here.

## Relationship to spout-client-web

None: this is a standalone project. `spout-client-web` keeps its own components and does not import from here, so changes in this repository never affect the app.

## Scripts

- `pnpm dev` / `pnpm build` / `pnpm start`
- `pnpm lint` (Biome)
- `pnpm typecheck`

## Fonts

Figtree is under the SIL Open Font License.
