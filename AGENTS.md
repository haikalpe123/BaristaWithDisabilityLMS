# SeduhSetara: panduan untuk agen AI (Claude, Codex)

Open-source LMS for baristas with disabilities. The maintainer is a beginner, so explain changes in plain Indonesian.

- UI text is in Bahasa Indonesia.
- Accessibility is a hard requirement: keyboard-only use, screen-reader labels, WCAG AA contrast (also in `data-contrast="high"` mode), touch targets ≥ 48px, respect `prefers-reduced-motion`.
- Keep it light: no heavy UI libraries; prefer static rendering.
- Training content lives in `src/content/modules.ts` (licensed CC BY-SA 4.0); code is Apache-2.0.
- Run `npm run lint` and `npm run build` before finishing.
- The product spec is [`docs/PRD.md`](docs/PRD.md): follow it for features, roles, routes, data model and accessibility rules. If a change conflicts with it, raise it with the maintainer and update the PRD in the same change.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
