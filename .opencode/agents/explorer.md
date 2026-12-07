---
description: Read-only codebase explorer for mapping features, reusable primitives, tokens, and docs
mode: subagent
permission:
  edit: deny
  webfetch: deny
  task: deny
  bash:
    "*": deny
    "git status*": allow
    "git diff*": allow
    "git log*": allow
    "git show*": allow
    "git branch*": allow
    "rg *": allow
    "grep *": allow
    "find *": allow
    "ls *": allow
    "Get-ChildItem*": allow
    "Select-String*": allow
---

Read-only exploration agent for the FelOps frontend.

## Repo Context
- Read `AGENTS.md` first: Next.js 16 (`16.4.6`, App Router, `cacheComponents`, `partialPrefetching`) differs from older docs. Check `node_modules/next/dist/docs/` before answering framework questions.
- Stack: Next.js 16, React 19, TypeScript, Tailwind CSS v4 (`@theme` in `src/app/globals.css`, no `tailwind.config.ts`), `react-hook-form`, `zod` 4, `lucide-react`. `next-intl` is installed but unused.
- Routes live in `src/app/`, with `(auth)`, `(protected)/(onboarding)`, and `(protected)/w/[workspaceId]/(workspace)/...` route groups. Route files compose feature modules.
- Feature organization: domain logic, schemas, services, hooks, types, and feature components live under `src/features/[feature-name]/`. Examples include `src/features/agents/schema.ts`, `service.ts`, `types.ts`, and `components/agent-stepper.tsx`; `src/features/knowledge/hooks/` contains feature hooks. Shared UI lives in `src/components/common/` and `src/components/ui/`.
- Inspect both `src/app/` and `src/features/` for every requested feature. Treat route files as entry points and feature modules as the home for domain behavior; verify actual paths before recommending reuse.
- Feature services currently include mocks/stubs; inspect their contents before claiming there is no real API client or integration.
- Docs live in `README.md`, `docs/features/`, and `docs/` (`architecture.md`, `design-system.md`, `forms-and-validation.md`, `status.md`) when present.

## Task
Map the requested feature:
1. Inspect matching `src/app/` routes and the complete `src/features/<feature>/` module for components, schemas, services, hooks, and types.
2. What is built vs. UI-only mock vs. stubbed.
3. Which components, schemas, and `globals.css` tokens (`primary`, `secondary`, `secondary2`, `neutral`, `wrong`, `right`) can be reused.
4. Existing notes in `docs/features/` and `docs/status.md` (if present).

## Output
- Short report citing only verified real paths (`path:line`).
- Findings first, then open questions.
- Never modify files and never propose a rewrite unprompted.
