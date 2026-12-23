---
name: orca-components
description: Use a component from the Spout design system (Orca) in any project, asking which version is wanted first. Use when the user says "use the CTA", "add the badge / toast / select / checkbox here", "use our button", "use the design system component", "swap this for the Orca one", asks which Orca components or variants exist, or asks to update or check Orca components already in a project.
---

# Orca components

The design system is the repository this skill sits in; `orca where` prints its folder. It is a standalone project: never link another project to it, install it as a package, or edit it while using this skill. This skill copies a component into the project the user is working on.

The tool, called `orca` below:

    node ~/.claude/skills/orca-components/scripts/orca.mjs <command>

## 1. Find the component and its real options

Run `orca sync` once per session to get the latest components. If it says it could not or did not sync, say so in one line and carry on with the copy that is there. Then run `orca list`, then `orca options <name>`. Always read them fresh: components and options change, so never answer from memory. The user's words may differ from the file name: CTA or button is `cta-button`, pill is `nav-pill` (once called UI pill), a row of tab pills is `pill-tabs`, radio is `radio-button`, input is `input-field`, "•••" or action menu is `dropdown`, pick-one-from-a-list is `select`. If two fit, ask which.

## 2. Ask which version

Ask with AskUserQuestion, in one go, only about options that are still open:

- Ask about the visual options (type or kind, intent, size, mode, stroke, icon, layout). Work out the rest (label, handlers, names, aria-label) from the code and what the user said.
- Skip anything the user already said ("the small secondary CTA" settles kind and size), and any option that no longer applies: `intent` does not apply to a secondary CTA.
- Put the version that suits the screen first, marked "(Recommended)", with a short reason: match nearby controls, use one primary action per view, use `mode` to match the background it sits on.
- Use plain names in the question (Large, Medium, Small), not prop values.
- At most four questions with four choices each. If an option has five values, offer the four likeliest and name the fifth in the question.

If nothing is open, do not ask; say in one line which version you are using.

## 3. Put it in the project

Work only in the project and at the spot the user named. If it is not clear which project they mean, ask. Do not swap other uses of an older component unless asked, and do not commit.

1. `orca add <name> --to <project root>`. This writes `components/orca/`, `public/orca/` and the record `components/orca/orca.json`. Each component loads its own styles, so do not edit the project's global CSS.
2. Read anything it lists under `check:` and fix or report it. If it refuses because a file would be overwritten, tell the user and ask before using `--force`.
3. Import from `@/components/orca/<name>` and use it with the chosen version. Keep the behaviour that was there: handlers, disabled and loading logic, labels, analytics.
4. Never edit files inside `components/orca/` or `public/orca/`; the next update replaces them. Adjust layout around the component at the place it is used.
5. Run the project's typecheck and look at the result in the browser, in light and dark if the project has both. Show the user.

If the user has no project in mind, skip the copy: give the code for the chosen version and point them to its Playground in the workbench (`pnpm dev` in the design system folder, `http://localhost:3100/#<name>--playground`; the CTA is `#button--playground`).

## Keeping copies up to date

Copies do not change by themselves when the design system does.

- When you use this skill in a project that already has copies, run `orca status --to <project root>`. If any are out of date, tell the user in one line and offer to update them. Do not update unasked: it changes screens they did not mention.
- Colours, spacing and type are shared by every copy, so adding or updating one component can refresh those for the others. If `styles/orca-tokens.css` or `styles/orca-theme.css` is in the list of files written, say so.
- To update: `orca update --to <project root>` for all, or name the ones wanted. Then typecheck and check the screens that use them, since options may have been renamed or removed.
- "edited by hand" means someone changed a copy. Show the user the difference before replacing it.

## Adding a component to the design system

It is picked up here with no extra work if it follows the pattern: `components/ui/<name>.tsx` with a comment at the top explaining its options, `styles/<name>.css`, and icons in `public/icons/<folder>/`.

## Say when it matters

Some versions have known contrast problems that are waiting on design, noted in the component comments and in the "Pending design" block of `styles/theme.css`. If the chosen version is one (for example white text on the green Buy button, or the see-through banners on a light page), say so in one line; do not change the colours.
