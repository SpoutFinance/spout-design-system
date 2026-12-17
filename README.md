# spout-design-system

Spout Finance's design-system components, with a Storybook-style workbench to browse and test them.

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
| CTA button | `components/ui/cta-button.tsx`, `styles/cta-button.css` | Figma Components file, node 177:1859 |

The CTA button has a primary and secondary kind, brand / buy / sell intents, large / medium / small sizes, leading and trailing icons, and hover, disabled and loading states.

## Adding a component

1. Add the component under `components/ui/` and its styles under `styles/`, imported from `app/globals.css`.
2. Add an entry to `COMPONENTS` in `app/stories.tsx` with its stories.

## Tokens

`styles/tokens.css` holds the theme tokens the components read, with the same names and values as `spout-client-web`, so a component moves between the two repositories unchanged.

## Relationship to spout-client-web

Separate for now: `spout-client-web` keeps its own copy of the CTA button. Publishing this repository as a package and switching the app to import from it is a later step.

## Scripts

- `pnpm dev` / `pnpm build` / `pnpm start`
- `pnpm lint` (Biome)
- `pnpm typecheck`

## Fonts

Figtree is under the SIL Open Font License.
