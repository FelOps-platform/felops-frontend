# Frontend Architecture

> **Status:** Current frontend implementation. Authentication, workspace onboarding, and agent list/create are integrated with the backend. Knowledge and several workspace screens remain mock or placeholder implementations.

This page describes how the frontend is structured and how data moves between the browser, Next.js, and the FelOps backend. Setup instructions live in the [repository README](../README.md).

## 1. System context

The frontend is a Next.js App Router application. It runs a small server layer for route protection, authenticated API calls, and mutations, and a client layer for interactive workflows.

```mermaid
flowchart LR
  Browser --> Proxy[src/proxy.ts]
  Proxy --> Router[Next.js App Router]
  Router --> RSC[Server Components]
  RSC --> Services[Feature services]
  Services --> API[FelOps Backend API]
  Browser --> Client[Client Components]
  Client --> Actions[Server Actions]
  Actions --> Services
  Client --> KnowledgeMock[In-memory Knowledge mock]
```

The frontend never sends the access token from browser JavaScript. Server services read the HttpOnly session cookie and attach it as a bearer token. The backend remains the source of truth for authentication and authorization.

## 2. Application layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Route layer | `src/app` | URLs, layouts, metadata, Suspense boundaries, and page composition. |
| Route protection | `src/proxy.ts` | Optimistic session checks and redirects before a protected route renders. |
| Feature modules | `src/features/*` | Domain types, schemas, services, Server Actions, mappers, constants, and feature UI. |
| Shared UI | `src/components/*` | Reusable primitives, page patterns, and the responsive app shell. |
| API boundary | `src/lib/api/errors.ts` | Typed `ApiError` base for domain services. |

## 3. Routing and layouts

### Route groups

Route groups do not appear in the URL. They exist to apply different layouts and guards.

| Group | URL effect | Purpose |
| --- | --- | --- |
| `(auth)` | None | Authentication screens using the split marketing layout. |
| `(protected)` | None | Requires a valid session before rendering. |
| `(onboarding)` | None | Workspace selection and creation inside the protected area. |
| `(workspace)` | None | Workspace-scoped pages that share the app shell. |
| `(hub)` | None | Groups the Agents list and creation routes under `/agents`. |

```text
src/app/
  (auth)/
    sign-in/
    sign-up/
    forgot-password/
    reset-password/
    reset-password/[token]/
    invite/[token]/
  (protected)/
    layout.tsx
    (onboarding)/
      layout.tsx
      workspaces/
      workspaces/new/
    account/
      profile/
      billing/
    w/[workspaceId]/
      layout.tsx
      (workspace)/
        page.tsx
        agents/
          (hub)/
            page.tsx
            new/
          [agentId]/
            page.tsx
            edit/
        knowledge/
        knowledge/new/
        integrations/
        conversations/
        audit-trail/
        policies/
        settings/
```

### Layout behavior

- `src/app/layout.tsx` sets the document shell, metadata, and global background.
- `src/app/(auth)/layout.tsx` wraps public auth screens in `SplitLayout`.
- `src/app/(protected)/layout.tsx` calls `requireSession()` before rendering children. It exports `instant = false` so the layout can await the session while Cache Components is enabled.
- `src/app/(protected)/(onboarding)/layout.tsx` uses `SplitLayout` for workspace selection and creation.
- `src/app/(protected)/w/[workspaceId]/layout.tsx` loads the workspace by id, calls `notFound()` when the backend returns `403` or `404`, and renders `AppFrame` with `WorkspaceSidebar`.
- `AppFrame` provides a fixed sidebar on desktop and a drawer with a backdrop on mobile.

Pages that perform asynchronous data access use inline `<Suspense>` boundaries. There are currently no `loading.tsx`, `error.tsx`, or `not-found.tsx` files.

## 4. Feature modules

Each feature owns one product area and exposes a small public surface through `index.ts`.

```text
src/features/<feature>/
  actions.ts        Server Actions, when the feature has mutations
  service.ts        Server-side API calls or mock data access
  schema.ts         Zod validation and API response schemas
  types.ts          Domain and DTO types
  mappers.ts        DTO-to-domain conversion and formatting
  constants.ts      Routes, cookie names, limits, and shared values
  components/       Feature UI
  hooks/            Client-side state and effects
  index.ts          Public exports
```

Not every feature uses every file.

| Feature | Responsibility | Backend status |
| --- | --- | --- |
| `auth` | Sign-in, sign-up, OTP verification, password reset, session cookies, and guards. | Integrated. |
| `workspaces` | Workspace list/create, routing constants, sidebar, and switcher. | Integrated. |
| `agents` | Agent list, creation wizard, API service, validation, and configuration helpers. | List/create integrated; detail/edit pending. |
| `knowledge` | Knowledge list, add-source wizard, mock store, polling, and Knowledge UI. | Mock only. |

Feature modules may import shared UI and the public exports of other features. They should not reach into another feature's internal components or service files.

## 5. Data flow

### 5.1 Server-rendered reads

Server Components call feature services directly. Services read the session cookie, call the backend, validate the response with Zod, and return domain data.

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as Server Component
  participant S as Feature service
  participant A as Backend API
  B->>P: GET /w/42/agents?q=support
  P->>S: getAgents("42", 1, "support")
  S->>A: GET /api/v1/workspaces/42/agents?page=1&limit=20&search=support
  A-->>S: 200 { data, meta }
  S->>S: Zod parse
  S-->>P: PaginatedAgents
  P-->>B: RSC payload
```

Rules:

- Services attach `Authorization: Bearer <token>` from the HttpOnly session cookie.
- User-scoped requests use `cache: "no-store"`.
- API responses are parsed before reaching UI code. Malformed responses fail with a generic error.
- The frontend does not expose backend error messages directly. Services map status codes and error codes to stable user-facing copy.

### 5.2 Server Actions

Mutations use Server Actions. Actions call feature services, return a discriminated result, and let the Client Component decide how to update the UI.

```mermaid
sequenceDiagram
  participant C as Client Component
  participant A as Server Action
  participant S as Feature service
  participant API as Backend API
  C->>A: createAgentAction(workspaceId, input)
  A->>S: createAgent(workspaceId, input)
  S->>API: POST /api/v1/workspaces/{id}/agents
  API-->>S: 201 Created
  S-->>A: void
  A-->>C: { ok: true }
  C->>C: router.push("/w/{id}/agents")
```

Actions return unions such as:

```ts
type AgentActionResult =
  | { ok: true }
  | { ok: false; error: string };
```

They do not throw expected validation or API errors into the Client Component. Unexpected exceptions are caught and converted to a generic message.

### 5.3 Client-side reads and mock data

Some interactive surfaces load data from Client Components:

- `WorkspacesView` calls `getWorkspacesAction()` on mount.
- `WorkspaceSwitcher` loads workspaces lazily when the menu opens.
- `KnowledgeView` and the Knowledge step in the Agent wizard call the in-memory Knowledge service.
- The Agent wizard loads Actions and Knowledge details directly in Client Components.

The Knowledge service is deliberately isolated behind `src/features/knowledge/service.ts`. Replacing the mock with backend calls should not require rewriting the Knowledge UI.

## 6. Authentication and session handling

### Auth routes

| Route | Purpose | Status |
| --- | --- | --- |
| `/sign-in` | Email and password sign-in. Opens OTP verification when the account is unverified. | Integrated. |
| `/sign-up` | Account creation followed by OTP verification. | Integrated. |
| `/forgot-password` | Request a reset code and verify it. | Integrated. |
| `/reset-password` | Set a new password using the reset-token cookie. | Integrated. |
| `/reset-password/[token]` | Token-based reset entry point. | Placeholder. |
| `/invite/[token]` | Workspace invitation entry point. | Placeholder. |

### Session flow

```mermaid
flowchart TD
  Request --> Proxy{Valid session cookie?}
  Proxy -->|No, protected route| SignIn[/sign-in?next=.../]
  Proxy -->|Yes, auth entry route| Workspaces[/workspaces/]
  Proxy -->|Yes, protected route| Layout[Protected layout]
  Layout --> Require[requireSession]
  Require --> Page[Workspace page]
  SignIn --> Action[signInAction]
  Action --> Backend[POST /api/v1/auth/sign-in]
  Backend --> Cookie[Set felops_session HttpOnly cookie]
```

Rules:

- `src/proxy.ts` protects `/w`, `/workspaces`, and `/account`. It redirects unauthenticated requests to `/sign-in` with a safe `next` path.
- Authenticated users visiting `/sign-in`, `/sign-up`, or `/forgot-password` are redirected to `/workspaces` or the safe `next` target.
- The session cookie is `felops_session`, `httpOnly`, `sameSite=lax`, `secure` in production, and valid for 24 hours.
- The reset-token cookie is `felops_reset_token`, valid for 10 minutes.
- `isSessionTokenValid()` decodes the JWT payload and checks `exp`. It does not verify the signature. Backend authorization remains authoritative.
- `requireSession()` performs a second expiry check in the protected layout. It is defense in depth, not a replacement for backend authorization.
- `getSafeRedirectPath()` only allows same-origin relative paths, preventing open redirects.
- Sign-out clears both cookies and broadcasts a `SIGNED_OUT` event to other tabs.
- Auth services are marked `server-only`. The access token never enters browser JavaScript.

## 7. API integration conventions

| Concern | Rule |
| --- | --- |
| Base URL | `NEXT_PUBLIC_API_URL` is required. `WORKSPACES_API_URL` optionally overrides it for workspace and agent services. |
| Authentication | Server services read the session cookie and send a bearer token. |
| Caching | Session-scoped reads use `cache: "no-store"`. |
| Response shape | Backend responses use `{ data }` envelopes. Agent lists also return `{ meta }`. |
| Validation | Zod schemas validate API responses before UI use. |
| Errors | Services map backend codes and HTTP statuses to stable copy. |
| Mutations | Server Actions return discriminated result objects. |
| Browser access | Client Components do not call the backend directly with credentials. |

The shared `ApiError` base in `src/lib/api/errors.ts` preserves `code`, `status`, and optional `cause` for domain services such as Knowledge.

## 8. Rendering and caching

`next.config.ts` enables:

```ts
cacheComponents: true,
partialPrefetching: true,
```

Consequences:

- Routes are expected to provide an instant static shell and stream request-dependent content.
- Async data access is wrapped in `<Suspense>` with a meaningful fallback.
- The protected layout opts out of instant-navigation validation with `export const instant = false` so it can await the session.
- The application does not use `use cache`, `cacheLife`, or `cacheTag` yet. User-specific data is fetched with `no-store`.
- There is no shared cache layer or client data-fetching library. Server Components and Server Actions are the primary data paths.

## 9. UI system

- Tailwind CSS 4 is configured through `src/app/globals.css`.
- Design tokens are defined with `@theme`: `primary`, `secondary`, `secondary2`, `neutral`, `wrong`, and `right`.
- Shared primitives live in `src/components/ui`: `Button`, `Input`, `Label`, `Alert`, `Card`, `Modal`, and `Switch`.
- `src/components/common` contains cross-page patterns such as `SplitLayout`, `WizardShell`, and `BaseCard`.
- `src/components/layout` contains `AppFrame`, which owns the responsive sidebar and content frame.
- Interactive controls use visible focus rings, labelled inputs, `aria-invalid`/`aria-describedby` where applicable, and keyboard-operable menus and dialogs.

## 10. Known constraints

- Knowledge is an in-memory mock. It is not persisted and resets when the browser reloads.
- Agent creation uses mock Workspace Actions and mock Knowledge sources. The backend may reject mock `toolKeys` or `sourceIds` as invalid.
- Agent configuration status is derived from the agent id until the backend exposes a real field.
- Agent detail and edit screens are placeholders.
- Workspace sections other than Agents and Knowledge are placeholder screens.
- There is no route-level `error.tsx` yet. Server fetch failures surface through Next.js error handling.
- The invite and token-based reset routes are entry-point placeholders.
- No automated test suite is configured.

## 11. Decisions

- **Server-first data access.** Authenticated reads and mutations run on the server so the access token stays in an HttpOnly cookie.
- **Feature-driven modules.** Product areas own their types, schemas, services, actions, and UI instead of sharing a global domain layer.
- **Server Actions for mutations.** Auth, workspace creation, and agent creation use Server Actions with typed result unions.
- **URL parameters for list state.** Agent search, status, and pagination are represented in the URL so navigation and back/forward behavior remain predictable.
- **Mock behind a service seam.** Knowledge UI depends on the feature service rather than mock data directly, keeping the backend migration localized.

There are no frontend ADRs yet. This page records the current rationale until decisions need to be promoted.
