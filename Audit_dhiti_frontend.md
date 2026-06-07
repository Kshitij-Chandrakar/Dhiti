# Dhiti Frontend Audit

Reading this as: a mixed brand/product frontend for students, researchers, and knowledge workers, with a soft AI-assistant visual language that is strongest in the app shell and weakest on the marketing/auth side.

## Overall Verdict

The biggest redesign targets are the landing page and all auth pages.

The app workspace has a decent structure, but it is over-styled, too pastel, and inconsistent.

There is also a cross-cutting frontend debt layer:

- `frontend/src/index.css` imports Google Fonts directly.
- `frontend/src/components/app/AppShell.jsx` uses `h-screen`.
- `vite build` currently ships a large main JS bundle and several heavy auth/landing images.

## 1. Which Pages Exist

### Public / brand

- `/` -> landing page
- `/login`
- `/register`
- `/forgot-password`

### Product / authenticated

- `/app`
- `/chat` -> redirects to `/app`
- `/documents`
- `/settings`
- `/settings/appearance`
- `/settings/memory`

### Admin

- `/admin`
- `/admin/users`
- `/admin/analytics`
- `/admin/documents`
- `/admin/settings`

### Unrouted

- `frontend/src/pages/AppHomePage.jsx` exists but is not currently used in routing.

## 2. Which Pages Look Generic or AI-Generated

### Most AI-generated

- `frontend/src/pages/LandingPage.jsx`
- `frontend/src/pages/auth/LoginPage.jsx`
- `frontend/src/pages/auth/RegisterPage.jsx`
- `frontend/src/pages/auth/ForgotPasswordPage.jsx`

Why:

- heavy purple-pink gradient dependence
- soft glass cards and glow backgrounds
- default AI assistant visual language
- stock-feeling “friendly AI” composition
- repeated rounded white cards on pale gradients

### Moderately generic

- `frontend/src/pages/DocumentsPage.jsx`
- `frontend/src/pages/SettingsPage.jsx`
- `frontend/src/pages/admin/AdminDashboardPage.jsx`
- `frontend/src/pages/admin/AdminUsersPage.jsx`

Why:

- structurally solid, but still template-like
- repeated card/table/pill language
- too many soft borders, radii, and lavender accents

### Least generic

- `frontend/src/components/app/AppShell.jsx`
- `frontend/src/components/app/AppSidebar.jsx`
- `frontend/src/pages/ChatPage.jsx`

Why:

- better product structure
- clearer layout and navigation
- still needs restraint and polish, but less obviously AI-generated

## 3. Which Pages Need Redesign

### Full redesign

- `frontend/src/pages/LandingPage.jsx`
- `frontend/src/pages/auth/LoginPage.jsx`
- `frontend/src/pages/auth/RegisterPage.jsx`
- `frontend/src/pages/auth/ForgotPasswordPage.jsx`

### Redesign or major product polish

- `frontend/src/pages/SettingsPage.jsx`
- `frontend/src/pages/DocumentsPage.jsx`
- `frontend/src/pages/admin/AdminDashboardPage.jsx`

### Polish, not full redesign

- `frontend/src/pages/ChatPage.jsx`
- `frontend/src/components/app/AppShell.jsx`
- `frontend/src/components/app/AppSidebar.jsx`
- `frontend/src/pages/admin/AdminUsersPage.jsx`

### Placeholder / requirements-dependent

- `frontend/src/pages/admin/AdminPlaceholderPage.jsx`
- `frontend/src/pages/AppHomePage.jsx`

## 4. Which Components Need Polish

| Before | After | Why |
| --- | --- | --- |
| Google font `@import`, mixed font system, hard-coded lavender tokens | One owned type system and stronger token layer | Current styling causes the AI-made feeling across the whole app |
| Gradient orb brand mark and glass auth composition | Simpler, more distinctive brand and quieter auth system | Current identity feels generic and over-sweet |
| Landing hero collage, repeated feature cards, proof-by-avatars | One stronger concept with better section variety and stronger proof | The page matches the default AI SaaS template too closely |
| Over-soft app shell, gradient-heavy buttons, hidden hover actions | Stronger selected/focus states and calmer shell language | The app is usable but not yet crisp or trustworthy |
| Gradient chat bubbles and gradient headline text | Cleaner message system and tighter interaction states | Chat should feel like a tool, not a promo page |
| Repeated modal, toast, card, and table styling across settings/admin | One shared component vocabulary | The product surfaces feel assembled rather than systemized |

## 5. Which Skill Should Be Used for Each Page / Component

| Surface | Recommended skill |
| --- | --- |
| Landing page | `design-taste-frontend`, then `emil-design-eng` |
| Auth pages as a family | `design-taste-frontend` + `impeccable` + `emil-design-eng` |
| App shell | `impeccable`, then `emil-design-eng` |
| Chat page | `impeccable`, then `emil-design-eng` |
| Documents page | `impeccable` |
| Settings page | `impeccable` |
| Memory settings section | `impeccable`, then `emil-design-eng` |
| Admin dashboard | `impeccable` |
| Admin users table | `impeccable`, then `emil-design-eng` |
| Brand mark / global design language | `design-taste-frontend` + `impeccable` |

## 6. Exact Files I Would Modify

### Global design system

- `frontend/src/index.css`
- `frontend/tailwind.config.js`
- `frontend/src/components/branding/BrandMark.jsx`

### Landing

- `frontend/src/pages/LandingPage.jsx`

### Auth

- `frontend/src/components/layout/AuthPageShell.jsx`
- `frontend/src/pages/auth/LoginPage.jsx`
- `frontend/src/pages/auth/RegisterPage.jsx`
- `frontend/src/pages/auth/ForgotPasswordPage.jsx`

### Core app shell and chat

- `frontend/src/components/app/AppShell.jsx`
- `frontend/src/components/app/AppSidebar.jsx`
- `frontend/src/pages/ChatPage.jsx`
- `frontend/src/components/chat/AiMessageBubble.jsx`
- `frontend/src/components/chat/UserMessageBubble.jsx`
- `frontend/src/components/chat/TypingIndicator.jsx`

### Product utility pages

- `frontend/src/pages/DocumentsPage.jsx`
- `frontend/src/pages/SettingsPage.jsx`

### Admin

- `frontend/src/components/admin/AdminLayout.jsx`
- `frontend/src/pages/admin/AdminDashboardPage.jsx`
- `frontend/src/pages/admin/AdminUsersPage.jsx`
- `frontend/src/pages/admin/AdminPlaceholderPage.jsx`

### Route cleanup decision

- `frontend/src/pages/AppHomePage.jsx`
- `frontend/src/app/AppRouter.jsx`

## 7. Best Order To Improve The Frontend

1. Rework the global system first.
   Files: `frontend/src/index.css`, `frontend/tailwind.config.js`, `frontend/src/components/branding/BrandMark.jsx`

2. Redesign the auth family together.
   Files: `frontend/src/components/layout/AuthPageShell.jsx`, `frontend/src/pages/auth/LoginPage.jsx`, `frontend/src/pages/auth/RegisterPage.jsx`, `frontend/src/pages/auth/ForgotPasswordPage.jsx`

3. Redesign the landing page after auth so the brand and acquisition surfaces align.
   File: `frontend/src/pages/LandingPage.jsx`

4. Polish the core product shell.
   Files: `frontend/src/components/app/AppShell.jsx`, `frontend/src/components/app/AppSidebar.jsx`, `frontend/src/pages/ChatPage.jsx`

5. Upgrade the product utility pages.
   Files: `frontend/src/pages/DocumentsPage.jsx`, `frontend/src/pages/SettingsPage.jsx`

6. Polish the admin surfaces.
   Files: `frontend/src/components/admin/AdminLayout.jsx`, `frontend/src/pages/admin/AdminDashboardPage.jsx`, `frontend/src/pages/admin/AdminUsersPage.jsx`

7. Decide whether to remove or repurpose the unused route candidate.
   Files: `frontend/src/pages/AppHomePage.jsx`, `frontend/src/app/AppRouter.jsx`

## Notes

- No frontend source files were changed as part of this audit.
- This audit is based on the current codebase plus existing local screenshots in `frontend/screenshots`.
- `frontend/src/index.css` and `frontend/tailwind.config.js` are the highest leverage files because they shape the visual language everywhere else.
