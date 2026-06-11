# Frontend Audit

## Summary

Dhiti’s frontend is a React + Vite application with authenticated app routes, public landing/auth flows, a document-aware chat interface, a memory settings view, and an admin dashboard. The UI direction is more polished than a default starter app and already supports the core MVP flows.

## Current Structure

- `frontend/src/app/AppRouter.jsx`
  - Defines public, protected, and admin routes
- `frontend/src/contexts/AuthContext.jsx`
  - Manages auth session state
- `frontend/src/components/`
  - Shared auth, admin, app-shell, chat, branding, layout, and landing components
- `frontend/src/pages/`
  - Main route pages
- `frontend/src/lib/`
  - API and admin API helpers

## Important Pages and Areas

## Landing page

- `LandingPage.jsx`
- Markets Dhiti before login
- Uses a custom design direction rather than a plain template

## Auth pages

- `LoginPage.jsx`
- `RegisterPage.jsx`
- `ForgotPasswordPage.jsx`
- Wrapped with an auth-specific shell and redirect logic

## Chat page

- `ChatPage.jsx`
- Core workspace for conversation
- Supports:
  - loading conversation history
  - optimistic user messages
  - document uploads from the chat flow
  - document selection
  - document mode toggle
  - assistant typing state
  - conversation auto-creation when a user sends a first message

## Documents page

- `DocumentsPage.jsx`
- Lists uploaded documents
- Handles upload and delete actions
- Supports PDF, DOCX, and TXT selection

## Settings page

- `SettingsPage.jsx`
- Includes placeholder account and appearance areas
- Includes a real memory management view with:
  - memory listing
  - filtering
  - manual create/edit/delete
  - memory export

## Admin pages

- `AdminDashboardPage.jsx`
- `AdminUsersPage.jsx`
- `AdminPlaceholderPage.jsx`
- Admin dashboard includes summary cards, charts, recent users, and live system-status panel

## Chat UI State Assessment

- Authenticated chat workflow is implemented
- Conversation refresh and message reload patterns are present
- Typing state is surfaced in the UI
- Document mode state is conversation-specific
- Selected documents are tracked per conversation
- A voice toggle is present in the chat composer, but voice interaction is not complete end-to-end

## Document Mode UI Assessment

- Users can upload documents
- Users can select one or more documents
- Users can toggle document mode
- Chat requests send `document_mode` and selected `document_ids` to the backend
- The UI communicates grounded-answer expectations

## Admin Panel UI Assessment

- Admin summary and recent-user flows are wired to backend endpoints
- System-status panel polls live backend health
- Some admin sections remain placeholders rather than full operational tools

## Known UI Limitations

- Voice interaction is not fully implemented
- Some settings areas are placeholders
- Some admin pages are placeholders
- The documents and memory pages still show a stronger purple tint than the preferred final design direction
- Frontend runtime screenshots and design-export folders are not needed for final submission packaging

## Build Status

- `npm run build`: passed on June 11, 2026
- Build note: Vite reported a large-chunk warning for the production bundle, but the build completed successfully
