# Workspaces and Routing

Workspaces are the top-level tenant containers for Agents, Knowledge, integrations, and workspace settings. This page documents workspace onboarding, the protected workspace shell, and the current route map.

> **Status:** Workspace listing, creation, workspace lookup, and the protected shell are integrated with the backend. Most workspace sections are placeholder screens.

## 1. Route map

| Route | Layout | Purpose | Status |
| --- | --- | --- | --- |
| `/workspaces` | Protected + `SplitLayout` | Select or create a workspace. | Integrated. |
| `/workspaces/new` | Protected + `SplitLayout` | Create a workspace. | Integrated. |
| `/w/[workspaceId]` | Protected + `AppFrame` | Workspace dashboard. | Placeholder. |
| `/w/[workspaceId]/agents` | Workspace shell | Agent list. | Integrated. |
| `/w/[workspaceId]/agents/new` | Workspace shell | Agent creation wizard. | Integrated. |
| `/w/[workspaceId]/agents/[agentId]` | Workspace shell | Agent detail. | Placeholder. |
| `/w/[workspaceId]/agents/[agentId]/edit` | Workspace shell | Agent edit. | Placeholder. |
| `/w/[workspaceId]/knowledge` | Workspace shell | Knowledge list. | Mock-backed UI. |
| `/w/[workspaceId]/knowledge/new` | Workspace shell | Add a Knowledge source. | Mock-backed UI. |
| `/w/[workspaceId]/integrations` | Workspace shell | Integrations & Actions. | Placeholder. |
| `/w/[workspaceId]/conversations` | Workspace shell | Conversations. | Placeholder. |
| `/w/[workspaceId]/audit-trail` | Workspace shell | Audit trail. | Placeholder. |
| `/w/[workspaceId]/policies` | Workspace shell | Policies & Permissions. | Placeholder. |
| `/w/[workspaceId]/settings` | Workspace shell | Workspace settings. | Placeholder. |
| `/account/profile` | Protected | Profile & Account. | Placeholder. |
| `/account/billing` | Protected | Billing. | Placeholder. |

## 2. Workflows

### List workspaces

- **Where:** Workspace selection screen after authentication.
- **Flow:**
  1. `/workspaces` renders the Client Component `WorkspacesView` inside the protected onboarding layout.
  2. On mount, `WorkspacesView` calls `getWorkspacesAction()`.
  3. The action calls `getWorkspaces()` and sends `GET /api/v1/workspaces` with the session bearer token.
  4. The response is validated with `workspaceListResponseSchema` and mapped to `Workspace` objects.
  5. The UI renders loading, error, empty, or success states.
- **Rules:**
  - The backend list is not paginated.
  - Each workspace card shows the workspace name, Agent count, and role.
  - The screen includes a sign-out control.
  - The loading state uses a skeleton; the error state has a Retry action; the empty state links to workspace creation.
- **Errors:**
  - Missing or expired session: `Your session has expired. Please sign in again.`
  - Backend failure: `Unable to load workspaces. Please try again.`
  - Malformed response: `Unexpected workspace response.`

### Create workspace

- **Where:** Create Workspace screen.
- **Flow:**
  1. The user submits a workspace name.
  2. `createWorkspaceSchema` trims the name and validates 2 to 50 characters.
  3. `createWorkspaceAction(name)` calls `createWorkspace()`.
  4. The service sends `POST /api/v1/workspaces` with `{ name }` and the session bearer token.
  5. On success, the client navigates to `/w/{workspaceId}` and refreshes.
- **Rules:**
  - The backend allows at most 10 owned workspaces.
  - The current client schema requires at least 2 characters; the backend contract allows 1. The client is stricter.
  - The form disables submission while the request is in flight and shows a general error above the form.
- **Errors:**
  - `409`: `You have reached the maximum limit of 10 workspaces.`
  - Other backend failures: `Unable to create workspace. Please try again.`
  - Missing session: `Your session has expired. Please sign in again.`

### Enter a workspace

- **Where:** Workspace entry.
- **Flow:**
  1. The request passes through `src/proxy.ts`, which checks the session cookie for `/w/*`.
  2. The protected layout calls `requireSession()`.
  3. `src/app/(protected)/w/[workspaceId]/layout.tsx` calls `getWorkspaceById(workspaceId)`.
  4. The service sends `GET /api/v1/workspaces/{workspaceId}` with the bearer token.
  5. A `403` or `404` returns `null`, and the layout calls `notFound()`.
  6. A valid workspace renders `AppFrame` with `WorkspaceSidebar`.
- **Rules:**
  - Workspace access is owner-scoped in the current backend.
  - The sidebar receives the workspace name and id.
  - The workspace layout wraps every workspace-scoped page, including Agents and Knowledge.
- **Errors:**
  - Missing session: redirect to `/sign-in`.
  - Missing or inaccessible workspace: Next.js not-found response.
  - Backend failure: `Unable to load workspace. Please try again.`
  - Malformed response: `Unexpected workspace response.`

### Switch workspace

- **Where:** Workspace sidebar.
- **Flow:**
  1. The user opens the workspace switcher.
  2. On first open, `WorkspaceSwitcher` calls `getWorkspacesAction()`.
  3. The menu shows loading, error with Retry, empty, or the workspace list.
  4. Selecting another workspace navigates to `/w/{workspaceId}`.
- **Rules:**
  - The current workspace is marked with `aria-current`.
  - The workspace list is cached in component state after the first load.
  - Selecting the current workspace closes the menu without navigating.

### Navigate workspace sections

- **Where:** Workspace sidebar.
- **Flow:**
  1. The sidebar links to Dashboard, Agents, Integrations & Actions, Knowledge, Conversations, Audit trail, Policies & Permissions, and Workspace settings.
  2. The active item is derived from `usePathname()`.
  3. Placeholder pages render a heading only.
- **Rules:**
  - Agents and Knowledge have implemented screens.
  - Dashboard, Integrations & Actions, Conversations, Audit trail, Policies, and Settings are placeholders.
  - The mobile layout uses a drawer with a backdrop and a close control.

### Account routes

- **Where:** Account section in the sidebar.
- **Flow:**
  1. Profile & Account links to `/account/profile`.
  2. Billing links to `/account/billing`.
- **Rules:**
  - Both routes are protected by the `(protected)` layout and `src/proxy.ts`.
  - They render outside the workspace shell, so they do not use `AppFrame` or `WorkspaceSidebar`.
  - Both are placeholder screens.

## 3. Layouts and guards

```text
src/app/
  layout.tsx                         Root document shell
  (auth)/
    layout.tsx                       SplitLayout for public auth
  (protected)/
    layout.tsx                       requireSession + instant = false
    (onboarding)/
      layout.tsx                     SplitLayout for workspace onboarding
    w/[workspaceId]/
      layout.tsx                     Workspace lookup + AppFrame + sidebar
      (workspace)/
        page.tsx                     Dashboard
        agents/                      Agents routes
        knowledge/                   Knowledge routes
        integrations/                Placeholder
        conversations/               Placeholder
        audit-trail/                 Placeholder
        policies/                    Placeholder
        settings/                    Placeholder
```

- `src/proxy.ts` performs optimistic redirects for `/w`, `/workspaces`, and `/account`.
- `requireSession()` performs a server-side expiry check before protected content renders.
- The workspace layout validates workspace access before rendering the shell.
- `AppFrame` owns the desktop sidebar, mobile drawer, backdrop, and main scroll container.
- `WorkspaceSidebar` owns workspace navigation and the sign-out control.
- `WorkspaceSwitcher` owns lazy loading and workspace switching.

## 4. Data and validation

### Types

```ts
type WorkspaceRole = "Owner" | "Admin" | "Member";

interface Workspace {
  id: number;
  name: string;
  role: WorkspaceRole;
  agentsCount: number;
  createdAt: string;
}

interface WorkspaceDto {
  id: number;
  name: string;
  role: string;
  agentsCount: number;
  createdAt: string;
}

type WorkspaceActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
```

### Validation

- `createWorkspaceSchema` requires a trimmed name of 2 to 50 characters.
- `workspaceDtoSchema` validates positive integer ids, non-empty names, non-empty roles, non-negative Agent counts, and non-empty creation timestamps.
- `normalizeWorkspaceRole()` maps `owner` to `Owner`, `admin` to `Admin`, and everything else to `Member`. The backend currently returns only `owner`.

### Services and actions

| Function | Transport | Used by |
| --- | --- | --- |
| `getWorkspaces()` | `GET /api/v1/workspaces` | `getWorkspacesAction`, workspace switcher. |
| `getWorkspaceById()` | `GET /api/v1/workspaces/{workspaceId}` | Workspace layout. |
| `createWorkspace()` | `POST /api/v1/workspaces` | `createWorkspaceAction`, create form. |
| `getWorkspacesAction()` | Server Action wrapper | Workspace list and switcher. |
| `createWorkspaceAction()` | Server Action wrapper | Create workspace form. |

All workspace requests use the session bearer token and `cache: "no-store"`. `WORKSPACES_API_URL` can override the API base URL for these services.

## 5. UI states

| Surface | Loading | Empty | Error | Success |
| --- | --- | --- | --- | --- |
| Workspace list | Skeleton cards. | Create-first-workspace card. | Error panel with Retry. | Scrollable workspace cards with name, Agent count, and role. |
| Create workspace | Submit button shows `Creating Workspace...`. | Not applicable. | Field error and general alert. | Redirect to the new workspace. |
| Workspace shell | Layout resolves before render. | Not applicable. | `notFound()` for missing or inaccessible workspace. | App shell with sidebar and page content. |
| Workspace switcher | Skeleton rows. | `No workspaces found.` | Inline error with Retry. | Workspace list with current-workspace marker. |
| Placeholder sections | Not applicable. | Not applicable. | Not applicable. | Heading only. |

## 6. Current limitations

- Dashboard, Integrations & Actions, Conversations, Audit trail, Policies, and Workspace settings are placeholders.
- Profile and Billing are placeholders.
- Workspace settings, renaming, deletion, members, invitations, and role management are not implemented.
- The workspace list is client-loaded through a Server Action rather than server-rendered.
- The backend currently supports owner-only access. Admin and Member roles are mapped for future use.
- There is no route-level error boundary.
- There is no automated test coverage.
- The client workspace-name minimum is 2 characters while the backend accepts 1.

## 7. Future work

- Build workspace settings and member management.
- Add workspace renaming and deletion.
- Replace placeholder sections with their product workflows.
- Add role-aware navigation and permissions.
- Add route-level error boundaries and not-found UI.
- Add tests for workspace creation, workspace lookup, and switcher navigation.
- Consider server-rendering the workspace list for faster onboarding.

## 8. Decisions

- **Defense in depth for auth.** `src/proxy.ts` handles optimistic redirects, while the protected layout and backend enforce real access.
- **Route groups over URL prefixes.** Layout differences are expressed with route groups without adding URL segments.
- **Workspace lookup in the layout.** The workspace is resolved once for the whole workspace shell, and inaccessible ids become not-found responses.
- **Server Action for onboarding list.** The current workspace list loads through a Server Action to keep the token server-side while still supporting client-side retry and loading states.
- **Centralized route constants.** Workspace paths are generated from `src/features/workspaces/constants.ts` instead of being duplicated across components.
