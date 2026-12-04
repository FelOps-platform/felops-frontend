# Agents

Agents are workspace-scoped configurations that combine instructions, Workspace Actions, and Knowledge sources. This page documents the current frontend implementation.

> **Status:** Agent listing and creation are integrated with the backend. Agent detail and edit screens are placeholders. Workspace Actions and Knowledge sources used by the creation wizard are mock data, and configuration status is derived from the agent id.

## Routes

| Route | UI | Status |
| --- | --- | --- |
| `/w/[workspaceId]/agents` | Agent list with search, status filter, and pagination. | Integrated. |
| `/w/[workspaceId]/agents/new` | Four-step Agent creation wizard. | Integrated. |
| `/w/[workspaceId]/agents/[agentId]` | Agent detail. | Placeholder. |
| `/w/[workspaceId]/agents/[agentId]/edit` | Agent edit. | Placeholder. |

## 1. Workflows

### Browse Agents

- **Where:** Agents page.
- **Flow:**
  1. The server page reads `page`, `q`, and `status` from the URL.
  2. It calls `getAgents(workspaceId, page, search)`.
  3. The service sends `GET /api/v1/workspaces/{workspaceId}/agents?page={page}&limit=20&search={search}` with the session bearer token.
  4. The response is validated against `agentListResponseSchema` and passed to `AgentsView`.
  5. The Client Component renders the table, search field, status menu, empty states, and pagination.
- **Rules:**
  - `page` defaults to `1`. Invalid values fall back to `1`.
  - `q` is trimmed and capped at 100 characters.
  - The list request uses `limit=20` and `cache: "no-store"`.
  - Search updates the `q` URL parameter after a 350 ms debounce and resets the page.
  - Pagination links preserve `q` and `status`.
  - The status filter is applied client-side to the current page. It is not sent to the API.
  - Configuration status is currently derived with `getMockAgentConfigurationStatus()`: agents whose id is divisible by 4 are shown as `Draft`; all others are `Configured`.
- **Errors:**
  - A failed list request throws from the server page. There is no dedicated route-level error boundary yet.
  - A malformed response throws `Unexpected agents response.`
- **Empty states:**
  - No agents and no active filters: first-agent empty state with a create link.
  - Active search or status filter with no matches: filtered-empty state with a clear-filters action.

### Create an Agent

- **Where:** Create Agent wizard.
- **Flow:**
  1. **Basic information.** The user enters Agent name and Instructions. Both fields are required by `agentFormSchema`.
  2. **Assign Actions.** The wizard loads mock Workspace Actions from `workspace-actions.mock.ts`. Unavailable Actions remain visible but cannot be selected.
  3. The user selects Actions. Selected ids are stored in `actionIds`.
  4. **Configure Knowledge.** The wizard loads mock Knowledge sources from the Knowledge service. Only sources with status `Ready` can be selected.
  5. The user can search, select individual sources, or select all ready sources. Selected ids are stored in `knowledgeIds`.
  6. **Review & save.** The wizard reloads Action and Knowledge details, displays the selected configuration, and allows the user to jump back to earlier steps.
  7. The user submits. The client maps `actionIds` to `toolKeys` and `knowledgeIds` to positive integer `sourceIds`.
  8. `createAgentAction(workspaceId, input)` calls `createAgent()` and sends `POST /api/v1/workspaces/{workspaceId}/agents` with `{ name, instructions, toolKeys, sourceIds }`.
  9. A `201 Created` response redirects to the Agents list and refreshes the route.
- **Rules:**
  - Wizard progress is held in React Hook Form state and is not persisted. Reloading or closing the browser restarts the flow.
  - Step 1 validates name and instructions. Steps 2 and 3 do not require a selection, so an Agent can be created without Actions or Knowledge.
  - The approval toggle in the Actions step is local UI state. Approval requirements are not included in the create payload.
  - Knowledge source ids are parsed from mock string ids. If the id is not a positive integer, the trailing numeric suffix is used. Values must be positive and within the PostgreSQL `int4` range.
  - Because Actions and Knowledge are mocked, the backend may reject the selected `toolKeys` or `sourceIds` with `422 VALIDATION_ERROR`.
  - The request is not retried automatically.
- **Errors:**

| Condition | User-facing message |
| --- | --- |
| `409 DUPLICATE_NAME` | An agent with this name already exists in this workspace. |
| `422 VALIDATION_ERROR` | Some selected Actions or Knowledge sources are invalid. Please review your selections and try again. |
| `404 NOT_FOUND` | This workspace could not be found. Please refresh the page and try again. |
| `401` or `UNAUTHENTICATED` | Your session has expired. Please sign in again. |
| `413` | The request is too large. Please remove some selections and try again. |
| `5xx` | The server is unavailable right now. Please try again in a moment. |
| Network failure | Unable to reach the server. Please check your connection and try again. |
| Invalid source id | One or more selected Knowledge sources are invalid. Please go back to Configure Knowledge and reselect them. |
| Missing name or instructions | Inline field validation from `agentFormSchema`. |

### View an Agent

- **Where:** Agent detail.
- **Flow:**
  1. Selecting an Agent row navigates to `/w/[workspaceId]/agents/[agentId]`.
  2. The route currently renders `AgentDetailsView`.
  3. `AgentDetailsView` displays a placeholder heading only. It does not call the backend.
- **Rules:**
  - The route exists so list navigation works, but no detail data is loaded.
  - Agent detail, assigned Actions, assigned Knowledge, and conversation history are not implemented on the frontend yet.

### Edit an Agent

- **Where:** Agent edit.
- **Flow:**
  1. `/w/[workspaceId]/agents/[agentId]/edit` renders `EditAgentView`.
  2. The view displays a placeholder heading only.
- **Rules:**
  - No `PATCH` request is made.
  - Basic information, Action assignment, and Knowledge assignment editing are not wired yet.

## 2. API integration

| Endpoint | Frontend use | Status |
| --- | --- | --- |
| `GET /api/v1/workspaces/{workspaceId}/agents` | Agent list with `page`, `limit`, and `search`. | Integrated. |
| `POST /api/v1/workspaces/{workspaceId}/agents` | Create an Agent. | Integrated. |
| `GET /api/v1/workspaces/{workspaceId}/agents/{agentId}` | Agent detail. | Not wired. |
| `PATCH /api/v1/workspaces/{workspaceId}/agents/{agentId}` | Edit basic information. | Not wired. |
| `PUT /api/v1/workspaces/{workspaceId}/agents/{agentId}/actions` | Replace assigned Actions. | Not wired. |
| `PUT /api/v1/workspaces/{workspaceId}/agents/{agentId}/knowledge` | Replace assigned Knowledge sources. | Not wired. |
| `DELETE /api/v1/workspaces/{workspaceId}/agents/{agentId}` | Delete an Agent. | Not wired. |
| Workspace Actions API | Populate the Actions step. | Mock. |
| Workspace Knowledge API | Populate the Knowledge step. | Mock. |

The backend owns the full Agent contract. Frontend wiring for detail, edit, assignment, and delete workflows remains to be added.

## 3. Data and validation

### Domain types

```ts
interface Agent {
  id: number;
  name: string;
  instructionSummary: string;
  assignedActionsCount: number;
  createdAt: string;
  updatedAt: string;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedAgents {
  data: Agent[];
  meta: PaginationMeta;
}

interface CreateAgentInput {
  name: string;
  instructions: string;
  toolKeys: string[];
  sourceIds: number[];
}
```

### Form schema

`agentFormSchema` validates:

- `name`: trimmed, required.
- `instructions`: trimmed, required.
- `actionIds`: array of strings.
- `knowledgeIds`: array of strings.

### API response schema

`agentDtoSchema` validates and normalizes:

- `id` as a positive integer.
- `name` as a non-empty string.
- `instructionSummary` as a string, defaulting to `""`.
- `assignedActionsCount` as a non-negative integer, defaulting to `0`.
- `createdAt` and `updatedAt` as strings, defaulting to `""`.

`agentListResponseSchema` validates `{ data, meta }`.

### Creation mapping

| Form field | API field | Mapping |
| --- | --- | --- |
| `name` | `name` | Sent unchanged after form validation. |
| `instructions` | `instructions` | Sent unchanged after form validation. |
| `actionIds` | `toolKeys` | Sent as the selected mock Action ids. |
| `knowledgeIds` | `sourceIds` | Converted to positive integers. |

## 4. UI states

| Surface | Loading | Empty | Error | Success |
| --- | --- | --- | --- | --- |
| Agent list | Inline Suspense pulse. | First-agent empty state or filtered-empty state. | Server fetch failure bubbles to Next.js; no route-level error UI yet. | Table with Agent name, instruction summary, assigned Action count, configuration badge, and row link. |
| Actions step | Skeleton cards. | Empty state linking to Integrations & Actions. | Mock loader has no explicit error state. | Searchable, selectable Action cards. |
| Knowledge step | Skeleton cards. | Empty state linking to Add Knowledge Source. | Error panel with retry. | Searchable, selectable Knowledge cards. |
| Review step | Section skeletons while details load. | Copy explains when no Actions or Knowledge were selected. | Inline notice when details cannot be loaded; inline submit alert on failure. | Read-only summary with Edit actions and Create Agent submission. |
| Detail/edit | None. | None. | None. | Placeholder heading. |

## 5. Accessibility

- Search inputs have accessible labels.
- The status menu uses `aria-haspopup="listbox"`, `aria-expanded`, and `role="option"` with `aria-selected`.
- Pagination uses a labelled navigation landmark.
- Wizard step navigation uses `aria-current="step"` and disables future steps.
- Form fields use labels, focus styles, and inline error messages.
- Submit errors use `role="alert"` and `aria-live="polite"`.
- Row links are keyboard-focusable and have visible focus treatment.

## 6. Current limitations

- Workspace Actions are mocked.
- Knowledge sources are mocked.
- Configuration status is derived from the agent id.
- The status filter only filters the current page.
- The Actions approval toggle is display-only and is not persisted.
- Agent detail and edit routes are placeholders.
- There is no route-level error boundary.
- There is no automated test coverage.

## 7. Future work

- Replace mock Workspace Actions with the backend Actions API.
- Replace mock Knowledge sources with the backend Knowledge API.
- Wire Agent detail, edit, Action assignment, Knowledge assignment, and delete.
- Read configuration status from the backend when the API exposes it.
- Add a route-level error boundary and retry behavior for the Agent list.
- Add tests for search, pagination, create mapping, and error mapping.
- Add optimistic list updates after creation if the product requires them.

## 8. Decisions

- **Server-rendered list.** The Agent list is fetched on the server so the bearer token stays out of the browser.
- **URL-backed filters.** Search, status, and page are stored in URL parameters for predictable navigation.
- **Server Action for creation.** The create flow uses `createAgentAction` and a typed result union.
- **Normalized source ids.** The mock Knowledge domain uses string ids while the Agent API requires positive integers, so the Review step normalizes ids before submission.
