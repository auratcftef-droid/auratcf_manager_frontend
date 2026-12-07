# AURA Manager Application

The manager frontend is the operational client for manager roles within the AURA French-learning platform. It is a TypeScript/React Next.js App Router application that consumes shared `@aura/core`, `@aura/ui`, and `@aura/types` packages and communicates with the platform backend.

The manager interface is distinct from the student learning client and the administrator console. This README describes the manager application source; its pages depend on backend APIs, role permissions, and any external services enabled in a target environment.

## Responsibilities represented in the application

The route tree includes manager dashboards and analytics; student lists; live-session scheduling and session details; course and content workflows; question banks and test creation/corrections; file/content upload and processing; marketplace; posts and announcements; messages, notifications, profiles, settings, and junior/senior manager sections. Components also include manager group and one-to-one session interfaces, shared messaging, AI assistant elements, file tools, and analytics visualizations.

The route structure and components document intended UI capabilities. Whether an operation is available to a specific role is determined by backend authorization and the currently wired API behavior.

## Architecture

```mermaid
flowchart LR
  Manager[Manager / junior / senior role] --> Next[Next.js App Router]
  Next --> Routes[Manager route group and layouts]
  Routes --> Features[Dashboard, students, sessions, content, marketplace]
  Features --> Hooks[Auth, analytics, messaging, upload and session hooks]
  Hooks --> Services[Shared @aura/core services and API client]
  Services --> API[Express backend]
  Features --> RTC[Agora session client where enabled]
  API --> DB[(PostgreSQL / Prisma)]
```

The root layout composes language, theme, and authentication contexts and an error boundary. Route-specific pages are organized under `(manager)`, with additional nested junior/senior paths. Shared feature components and client services support consistent behavior across the AURA applications.

## Technology stack

| Concern | Evidence in package/source configuration |
|---|---|
| Framework | Next.js 16 with App Router |
| Runtime/language | React 19 and TypeScript |
| Styling/UI | Tailwind CSS, Radix UI components, shared `@aura/ui` |
| Shared app code | `@aura/core`, `@aura/types` |
| Forms/validation | React Hook Form and Zod |
| API/fetching | Axios, SWR and shared client services |
| Authentication | Auth context/hooks, Firebase client dependency, token/role helpers |
| Realtime/meetings | Socket.IO, Pusher and Agora RTC dependencies |
| Charts | Chart.js, Recharts and React wrappers |

The presence of dependencies does not imply each is active in every manager workflow.

## Structure

```text
src/
├── app/(manager)/        # Manager dashboard and operational route groups
├── components/           # Shared and manager-specific UI, including session/video UI
├── contexts/             # Auth and study-session providers
├── hooks/                # Auth, dashboard, messaging, file and realtime hooks
└── lib/
    ├── api-client.ts     # API request boundary
    ├── services/         # Auth, analytics, file, live-session, messaging and related services
    └── utils/            # Backend URL and shared client utilities
```

Routes reveal the broad feature surface; individual route implementations and backend handlers remain the source of truth for request payloads and operation semantics.

## Data flow and role boundary

The manager UI obtains identity and role context, renders the matching page, and delegates requests through hooks/services. The backend remains responsible for authorization, business rules, and persistence. Operational screens may consume student, course, assessment, content, messaging, and session records; modifications should be understood as API operations rather than direct database access from the browser.

```mermaid
sequenceDiagram
  actor Manager
  participant UI as Manager app
  participant Service as Shared hook/service
  participant API as Backend API
  participant DB as PostgreSQL
  Manager->>UI: Open dashboard or management workflow
  UI->>Service: Load role-scoped data
  Service->>API: Authenticated API request
  API->>DB: Read or mutate permitted records
  DB-->>API: Result
  API-->>Service: Response
  Service-->>UI: Render/update state
  Manager->>UI: Submit content/session/user action
  UI->>Service: Validate and send mutation
  Service->>API: Request with session credentials
  API->>API: Enforce role and domain rules
  API->>DB: Persist change
  API-->>UI: Success or structured error
```

## Authentication and security

The application includes auth contexts/hooks, protected routes/role guards, and token/session utilities. These are client-side access and navigation mechanisms. The API's authentication and role checks are the authoritative control for sensitive actions. Review server route middleware and service authorization before relying on any UI-level permission behavior.

## Local development

### Through the parent workspace

```bash
git clone --recurse-submodules https://github.com/auratcftef-droid/aura-platform.git
cd aura-platform
npm install
npm run manager:dev
```

The root workspace maps the manager application to port `3002`. For standalone work, the manifest provides:

```bash
npm run dev
npm run lint
npm run build
npm start
```

Node.js/npm, shared workspace packages, backend access, and any needed provider configuration are required for an integrated workflow. Keep credentials in local untracked environment settings or deployment secrets.

## Deployment and quality

The repository contains Vercel configuration and a Vercel install helper. These are deployment configuration artifacts, not proof of a currently healthy deployment. The package manifest defines lint/build/start scripts; no test coverage or CI result is asserted here. Validate manager role scenarios, API failures, session lifecycle, content operations, and realtime features against a controlled environment.

## Related repositories

- [Platform superproject](https://github.com/auratcftef-droid/aura-platform)
- [Student frontend](https://github.com/auratcftef-droid/auratcf_student_frontend)
- [Admin frontend](https://github.com/auratcftef-droid/auratcf_admin_frontend)
- [Backend API](https://github.com/auratcftef-droid/auratcftef_backend)
