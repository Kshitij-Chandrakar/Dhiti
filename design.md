# Dhiti Repository Audit and Route Planning Report

Audit date: 2026-06-05

Scope reviewed:
- Top-level docs: `PROJECT_STATUS.md`, `project_handover.md`, `dhiti_master_roadmap.md`, `PROJECT_STRUCTURE.md`, `Api_specification.md`
- Frontend routing and pages under `frontend/src`
- Backend API surface under `backend/app`

Important note:
- The repository documentation is partially stale. Docs say the admin frontend is "not started", but the codebase clearly includes live `/admin` and `/admin/users` pages.
- There is no meaningful root README. `frontend/README.md` is still the default Vite template, so project intent is described mainly in handover/status docs rather than canonical product docs.

## 1. Project Summary

Dhiti appears to be a document-aware AI assistant with:
- user authentication
- conversation history
- AI chat backed by Ollama
- optional document-grounded answers via RAG when Document Mode is enabled
- a user memory system
- a document library
- an admin area with dashboard and user management

Architecture in code:
- Frontend: React + Vite + React Router + Tailwind + React Query
- Backend: FastAPI + MongoDB/Beanie + ChromaDB + Ollama

Current product state from code:
- Public marketing/landing exists
- Core auth exists
- Main user workspace exists
- Chat, conversation history, document upload/list/delete, and memory management exist
- Account settings and appearance settings are placeholders
- Forgot-password is a UI stub only
- Admin dashboard and admin users are implemented, but several admin sub-pages are placeholders

Unclear from codebase:
- real password reset backend flow
- email verification flow
- billing/subscription model
- any production support/contact flow

## 2. Existing Webpages

Source of truth for routes: `frontend/src/app/AppRouter.jsx`

| Route path | Purpose | Current status | Important components used |
| --- | --- | --- | --- |
| `/` | Public landing / product marketing | Partial | `LandingPage`, `BrandMark`, hero/demo/CTA sections |
| `/login` | Email/password login | Complete | `LoginPage`, `AuthPageShell`, `useAuth` |
| `/register` | User signup | Partial | `RegisterPage`, `AuthPageShell`, `useAuth` |
| `/forgot-password` | Password reset request screen | Missing logic / design-only | `ForgotPasswordPage`, `AuthPageShell` |
| `/app` | Main protected chat workspace | Partial | `ProtectedRoute`, `AppShell`, `AppSidebar`, `ChatPage`, `AiMessageBubble`, `UserMessageBubble`, `TypingIndicator` |
| `/chat` | Legacy alias to workspace | Redirect-only | `Navigate` |
| `/documents` | User document library | Partial | `DocumentsPage`, `apiClient` |
| `/settings` | Account settings entry route | Design-only / placeholder | `SettingsPage`, `SettingsTabs`, `PlaceholderSettings` |
| `/settings/appearance` | Appearance settings | Design-only / placeholder | `SettingsPage`, `SettingsTabs`, `PlaceholderSettings` |
| `/settings/memory` | Memory management | Complete | `SettingsPage`, `MemorySettings`, modals, filters, export |
| `/admin` | Admin dashboard | Partial | `AdminRoute`, `AdminLayout`, `AdminDashboardPage`, `recharts`, `adminApi` |
| `/admin/users` | Admin user management | Partial | `AdminUsersPage`, `React Query`, admin mutations, delete modal |
| `/admin/analytics` | Admin analytics area | Design-only / placeholder | `AdminPlaceholderPage` |
| `/admin/documents` | Admin document oversight area | Design-only / placeholder | `AdminPlaceholderPage` |
| `/admin/settings` | Admin settings area | Design-only / placeholder | `AdminPlaceholderPage` |
| `*` | Unmatched route handling | Redirect-only | `Navigate` to `/` |

### Route-by-route notes

- `/`
  - Strong visual landing page exists.
  - Footer links are not real destinations: "Documentation", "GitHub", and "Privacy Policy" all point to section anchors.
  - Status: partial, because it looks polished but public information architecture is incomplete.

- `/login`
  - Real backend login flow is wired through `/auth/login`.
  - Session bootstrap is handled by `AuthContext` via `/auth/me`.
  - Missing obvious "Forgot password?" entry point from the page itself.

- `/register`
  - Core signup works through `/auth/register`.
  - "Terms" and "Privacy Policy" links are `#`.
  - Google and GitHub buttons are visual only.

- `/forgot-password`
  - No backend call is made.
  - It only flips local `submitted` state and shows a generic success message.
  - Also contains a visible text encoding glitch in the icon rendering.

- `/app`
  - Core logged-in user experience exists.
  - Supports conversation list, create, select, delete, optimistic send, typing indicator, and document mode toggle.
  - Voice interaction is UI-only.
  - Conversation state lives on query param `?conversation=...`, not a dedicated detail route.

- `/documents`
  - Upload/list/delete is real.
  - No preview, metadata detail, download action, search, filter, or delete confirmation dialog.
  - Backend supports document metadata and download, but the UI does not expose them.

- `/settings`
  - Account and appearance are placeholders.
  - Memory is the only settings area that is truly implemented.

- `/admin`
  - Real dashboard data loads from `/admin/dashboard/summary` and `/admin/dashboard/recent-users`.
  - Some dashboard behavior is still stubbed:
    - stat card trend text is placeholder
    - export action is toast-only
    - "View Profile" is toast-only
    - chart data is partly synthetic/derived, not true analytics time-series

- `/admin/users`
  - Real list/filter/sort/paginate/enable/disable/delete behavior exists.
  - "Invite User" is toast-only.
  - No user detail page exists.

- `/admin/analytics`, `/admin/documents`, `/admin/settings`
  - Present in nav and routing, but placeholder-only.

### Non-routed page file

- `frontend/src/pages/AppHomePage.jsx`
  - Exists but is not registered in the router.
  - Treat as dead/unused UI unless reintroduced intentionally.

## 3. Missing Webpages Needed

Below are the pages that should exist to make Dhiti feel complete and professional, based on the current product direction and the codebase.

| Route path | Page name | Why it is needed | Priority | Main sections/components required |
| --- | --- | --- | --- | --- |
| `/reset-password` | Reset Password | `/forgot-password` has no completion step; the auth flow is incomplete without an actual reset destination | Must-have | token validation state, new password form, success state, invalid/expired token state |
| `/settings` or `/settings/account` | Account Settings | Current account settings route is placeholder-only | Must-have | profile fields, username/email controls, save state, error/success feedback |
| `/settings/security` | Security Settings | Password/session management is missing from the product | Must-have | change password form, session/device sign-out, disabled/validation states |
| `/documents/:documentId` | Document Detail / Preview | Backend supports metadata and download, but UI exposes neither | Must-have | file metadata, preview/download action, delete confirmation, source usage info |
| `/privacy` | Privacy Policy | Signup page references privacy and the product stores user/chat/document data | Must-have | privacy content, data handling summary, contact details |
| `/terms` | Terms of Service | Signup page references terms but no page exists | Must-have | terms content, acceptable use, account responsibilities |
| `/support` | Help / Support | Disabled-account modal tells users to contact support, but no route exists | Should-have | contact method, FAQ, account help, document upload/help topics |
| `/settings/appearance` | Appearance Settings | Route exists but is placeholder-only | Should-have | theme selection, density/display preferences, language if product wants it |
| `/admin/analytics` | Admin Analytics | Nav route exists; admin experience looks unfinished without it | Should-have | usage charts, message/doc trends, filters, export |
| `/admin/documents` | Admin Documents | Nav route exists; admins need visibility into uploaded content footprint | Should-have | document inventory, owner linkage, search/filter, moderation/delete actions |
| `/admin/settings` | Admin Settings | Nav route exists but is placeholder-only | Should-have | system config summary, guardrails, service status, admin preferences |
| `/admin/users/:userId` | Admin User Detail | Dashboard has "View Profile" intent but no destination | Should-have | user profile, activity summary, documents/conversations counts, actions |
| `/404` | Not Found | Current wildcard silently redirects to landing, which hides errors | Should-have | message, return actions, context-aware next step |
| `/forbidden` | Access Denied | Admin access currently uses an inline temporary state only | Should-have | permission explanation, return to workspace CTA |
| `/app/conversations/:conversationId` | Canonical Conversation Detail | Current query-param routing works, but a canonical detail route is cleaner for deep linking and state restoration | Nice-to-have | same chat workspace, routed conversation context, route recovery |

## 4. Navigation Structure

### Public pages
- `/` Landing
- `/privacy`
- `/terms`
- `/support`

### Auth pages
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`

### Protected app pages
- `/app` Chat workspace
- `/documents`
- `/documents/:documentId`
- `/settings` or `/settings/account`
- `/settings/security`
- `/settings/appearance`
- `/settings/memory`

### Settings pages
- Account
- Security
- Appearance
- Memory

### Admin pages
- `/admin` Overview dashboard
- `/admin/users`
- `/admin/users/:userId`
- `/admin/analytics`
- `/admin/documents`
- `/admin/settings`

## 5. Feature-to-Page Mapping

| Core feature | Where it lives now / should live |
| --- | --- |
| Product explanation and marketing | `/` |
| Login | `/login` |
| Signup | `/register` |
| Password reset request | `/forgot-password` |
| Password reset completion | `/reset-password` |
| Conversation list and new chat | `/app` via `AppShell` sidebar |
| Conversation detail and chat thread | `/app` today, ideally also `/app/conversations/:conversationId` |
| Document-grounded Q&A | `/app` with Document Mode, supported by `/documents` |
| User document library | `/documents` |
| Document metadata / preview / download | `/documents/:documentId` |
| Account/profile preferences | `/settings` or `/settings/account` |
| Password/security management | `/settings/security` |
| Appearance preferences | `/settings/appearance` |
| User memory CRUD | `/settings/memory` |
| Admin platform overview | `/admin` |
| Admin user management | `/admin/users` |
| Admin user detail / profile | `/admin/users/:userId` |
| Admin analytics | `/admin/analytics` |
| Admin document oversight | `/admin/documents` |
| Admin configuration | `/admin/settings` |
| Legal/compliance | `/privacy`, `/terms` |
| Support/help | `/support` |

## 6. UX Gaps

### Loading states
- Present in many places: auth bootstrap, sidebar conversations, chat, documents, memory settings, admin tables/dashboard.
- Missing or weak:
  - forgot-password submit has no real async loading state
  - landing page public links do not lead to real pages
  - account and appearance settings have no loading states because they are placeholders

### Empty states
- Good:
  - conversations empty state
  - documents empty state
  - chat empty state
  - memory empty state
- Missing:
  - no empty state for admin analytics/documents/settings because those pages do not exist yet
  - no document detail empty/error state because there is no detail page

### Error states
- Good:
  - login/register inline error messaging
  - chat/documents/admin/settings memory error surfaces
  - admin access denied inline state
- Missing:
  - no dedicated 404 page
  - no dedicated unauthorized/forbidden page
  - forgot-password does not represent real API failure because it has no backend call

### Confirmation dialogs
- Present:
  - delete conversation
  - delete memory
  - delete admin user
- Missing:
  - delete document confirmation
  - account deletion / dangerous security actions

### Success messages
- Present:
  - memory CRUD toasts
  - admin user action toasts
- Missing:
  - document upload success
  - document delete success
  - login/register success
  - document-mode save success
  - forgot-password real delivery confirmation tied to backend

### Mobile responsiveness
- Positives:
  - app sidebar has a mobile drawer
  - admin layout has a mobile nav row
  - landing sections are responsive
- Risks:
  - auth screens override the shared shell with fixed card widths and large type; they may be fragile on smaller widths
  - conversation URLs are query-based, which is workable but brittle when restoring state on mobile/share flows

### Accessibility issues
- Positives:
  - many icon-only buttons have `aria-label`
  - some dialogs include `role="dialog"` / `aria-modal`
- Gaps:
  - modal focus trapping is not implemented
  - charts in admin have no obvious text summary fallback
  - signup legal links are fake
  - landing/footer links are misleading
  - there are visible encoding glitches in user-facing UI text/icons

### Navigation consistency
- Public nav suggests documentation/privacy depth that does not actually exist.
- Login does not surface forgot-password even though the route exists.
- Settings nav is inconsistent in maturity: Memory is real, Account and Appearance are placeholders.
- Admin nav exposes three routes that are placeholders, which makes the admin area feel unfinished.

## 7. Recommended Implementation Order

1. Make auth recovery complete:
   - wire `/forgot-password`
   - add `/reset-password`
   - add entry from `/login`

2. Replace placeholder user settings:
   - real `/settings` account page
   - `/settings/security`
   - then complete `/settings/appearance`

3. Expand document workflow:
   - add `/documents/:documentId`
   - expose preview/download
   - add delete confirmation and success feedback

4. Add missing public/legal pages:
   - `/privacy`
   - `/terms`
   - `/support`

5. Finish exposed admin routes:
   - `/admin/analytics`
   - `/admin/documents`
   - `/admin/settings`

6. Add admin user drill-down:
   - `/admin/users/:userId`

7. Add route quality pages:
   - `/404`
   - `/forbidden`

8. Add routing polish:
   - canonical conversation route under `/app/conversations/:conversationId`

## 8. Final Page Checklist

### Public
- [x] `/`
- [ ] `/privacy`
- [ ] `/terms`
- [ ] `/support`

### Auth
- [x] `/login`
- [x] `/register`
- [x] `/forgot-password` (UI only; backend flow incomplete)
- [ ] `/reset-password`

### Protected app
- [x] `/app`
- [x] `/documents`
- [ ] `/documents/:documentId`
- [x] `/settings`
- [x] `/settings/appearance`
- [x] `/settings/memory`
- [ ] `/settings/security`

### Admin
- [x] `/admin`
- [x] `/admin/users`
- [ ] `/admin/users/:userId`
- [x] `/admin/analytics` (placeholder only)
- [x] `/admin/documents` (placeholder only)
- [x] `/admin/settings` (placeholder only)

### System
- [ ] `/404`
- [ ] `/forbidden`

## Bottom Line

Dhiti is already beyond a raw MVP. The codebase has a real user workspace, real chat flow, real document upload flow, real memory management, and a partially real admin console.

The biggest gaps are not the core AI flow anymore. They are:
- auth completion
- settings completion
- document detail/preview completeness
- legal/support/public information pages
- removing placeholder routes from surfaced navigation
