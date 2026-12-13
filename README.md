# FelOps Frontend

FelOps is a multi-tenant SaaS frontend for building and operating AI agents inside workspace-scoped guardrails. It covers authentication, workspace onboarding and navigation, agent configuration, and knowledge management.

> **Status:** Active development. Authentication, workspace onboarding, agent listing, and the agent creation flow are integrated with the backend. Action and Knowledge selection data in the creation wizard is still mocked. Agent detail/edit screens and several workspace sections are placeholders. See [Current scope](#current-scope).

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.4 App Router |
| UI runtime | React 19.3 with Server and Client Components |
| Language | TypeScript 5 with `strict` mode |
| Styling | Tailwind CSS 4 with custom `@theme` tokens |
| Forms | React Hook Form 7 + Zod 4 |
| Icons | `lucide-react` |
| Authentication | Backend-issued access token stored in an HttpOnly cookie |
| Package manager | npm with a committed `package-lock.json` |

## Architecture at a glance

The application uses a feature-driven App Router structure. Route files compose feature components; feature modules own their types, schemas, services, Server Actions, and UI.

- **Route groups** organize layouts without changing URLs: `(auth)`, `(protected)`, `(onboarding)`, `(workspace)`, and `(hub)`.
- **Server Components** read session-scoped data through feature services and pass typed props to Client Components.
- **Server Actions** handle mutations such as sign-in, workspace creation, and agent creation. They keep the access token on the server.
- **Client Components** manage interactive state such as wizard steps, filters, dialogs, and optimistic Knowledge updates.
- **Knowledge** is currently backed by an in-memory mock service. The UI is complete, but backend API wiring is still pending.

```mermaid
flowchart LR
  Browser --> Proxy[src/proxy.ts]
  Proxy --> App[Next.js App Router]
  App --> RSC[Server Components]
  RSC --> Services[Feature services]
  Services --> API[FelOps Backend API]
  Browser --> Client[Client Components]
  Client --> Actions[Server Actions]
  Actions --> Services
  Client --> Mock[In-memory Knowledge mock]
```

### Route groups

```text
src/app/
  (auth)/
    sign-in/
    sign-up/
    forgot-password/
    reset-password/
    invite/[token]/
  (protected)/
    (onboarding)/
      workspaces/
      workspaces/new/
    account/
    w/[workspaceId]/
      (workspace)/
        agents/
          (hub)/
            new/
          [agentId]/
            edit/
        knowledge/
        knowledge/new/
        integrations/
        conversations/
        audit-trail/
        policies/
        settings/
```

Only route files, layouts, and route-local `_components` live in `src/app`. Reusable domain and UI code lives in `src/features` and `src/components`.

### Feature modules

| Module | Responsibility |
| --- | --- |
| `src/features/auth` | Sign-in, sign-up, OTP verification, password reset, session cookies, and auth guards. |
| `src/features/workspaces` | Workspace API access, routing constants, sidebar, and workspace switcher. |
| `src/features/agents` | Agent list, creation wizard, API service, validation, and configuration helpers. |
| `src/features/knowledge` | Knowledge list, add-source wizard, mock store, polling, and Knowledge UI. |

Each feature exposes a small public surface through `index.ts`. Shared primitives live in `src/components/ui`, layout components in `src/components/layout`, and cross-page patterns in `src/components/common`.

## Getting started

### Requirements

- Node.js 20.9 or newer
- npm
- A running FelOps backend API

### Install dependencies

```bash
npm ci
```

### Environment variables

Create `.env.local` in the repository root:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000

# Optional: override the API base URL for workspace and agent services
WORKSPACES_API_URL=http://localhost:4000
```

Use the backend base URL without a trailing slash.

| Variable | Required | Used by |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Authentication, workspaces, and agents. Also acts as the fallback for workspace and agent services. |
| `WORKSPACES_API_URL` | No | Overrides the base URL for workspace and agent service calls. |

`.env*` files are ignored by Git. Do not commit local credentials.

### Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit` | Run the TypeScript type check. |

There is no automated test script configured in this repository yet.

## Current scope

| Area | Status |
| --- | --- |
| Authentication | Implemented: sign-in, sign-up with OTP, password reset, session cookie, route guards, and sign-out. |
| Workspace onboarding | Implemented: list workspaces and create a workspace. |
| Workspace shell | Implemented: protected layout, workspace lookup, responsive sidebar, and workspace switcher. |
| Agents | List and create are integrated with the backend. Detail and edit screens are placeholders. |
| Agent creation data | Workspace Actions and Knowledge sources are mocked. Configuration status is derived from the agent id. |
| Knowledge | UI is implemented against an in-memory mock service. Backend API integration is pending. |
| Workspace sections | Integrations & Actions, Conversations, Audit trail, Policies, and Settings are placeholder screens. |
| Account | Profile and Billing are placeholder screens. |

## Folder structure

```text
src/
  app/
    (auth)/                  Public authentication routes
    (protected)/
      (onboarding)/          Workspace selection and creation
      account/               Account routes outside the workspace shell
      w/[workspaceId]/       Workspace-scoped routes
    layout.tsx               Root layout
    page.tsx                 Public landing page
  components/
    common/                  Shared page patterns
    layout/                  App shell and responsive navigation
    ui/                      Buttons, inputs, modals, alerts, cards, switches
  features/
    agents/
    auth/
    knowledge/
    workspaces/
  lib/
    api/                     Shared typed API error base
  proxy.ts                   Optimistic auth redirects
docs/
  architecture.md
  agents.md
  workspaces.md
  features/
    AUTH_ARCHITECTURE.md
    knowledge.md
    README.md
```

## Documentation

| Topic | Document |
| --- | --- |
| Frontend architecture and data flow | [docs/architecture.md](docs/architecture.md) |
| Agents feature | [docs/agents.md](docs/agents.md) |
| Workspaces and routing | [docs/workspaces.md](docs/workspaces.md) |
| Authentication architecture | [docs/features/AUTH_ARCHITECTURE.md](docs/features/AUTH_ARCHITECTURE.md) |
| Knowledge feature spec | [docs/features/knowledge.md](docs/features/knowledge.md) |
| Backend API documentation | [FelOps backend docs](https://github.com/FelOps-platform/felops-backend/tree/main/docs) |

## License

MIT. See [LICENSE](LICENSE).
