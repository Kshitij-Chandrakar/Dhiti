# PROJECT_STATUS.md

Last Updated: 2026-06-04

## Current Snapshot

- Backend implementation is complete through Phase 7F.3, including admin dashboard support.
- Frontend is implemented through a Phase 8.2 workspace MVP: landing, auth, protected shell, chat, documents, and settings placeholder.
- Current priority is verification cleanup: backend tests have stale mocks, frontend lint has React rule failures, and full live MongoDB + Ollama validation is still needed.

---

## Latest Verification Evidence

| Area | Command | Result | Date | Notes |
| --- | --- | --- | --- | --- |
| Backend tests | `python -m pytest -q backend\tests -rs` | `15 passed, 8 skipped, 21 failed` | 2026-06-04 | Failures are primarily stale test monkeypatches for RAG service wiring plus Beanie model setup in RBAC tests. |
| Frontend build | `npm run build` | Passed | 2026-06-04 | Vite production build completed successfully. |
| Frontend lint | `npm run lint` | Failed, 6 errors | 2026-06-04 | React ESLint rules: `set-state-in-effect` and `only-export-components`. |

---

## Implemented / Passing Evidence

| Phase | Feature Name | Status | Date | Notes |
| --- | --- | --- | --- | --- |
| Phase 1 | Authentication | Implemented | 2026-06-04 | Backend endpoints and frontend login/register wiring are present. Current full suite has unrelated failures, so this is not marked fully green today. |
| Phase 2 | JWT | Implemented | 2026-06-04 | Access/refresh flow and role claims are implemented. |
| Phase 5 | Document Upload | Implemented | 2026-06-04 | Upload/list/delete UI and backend exist. Current upload size tests fail because tests patch old `RAGService` symbol. |
| Phase 7F.2 | Admin APIs | Implemented & Tested (Pass) | 2026-06-04 | Existing admin API tests pass in current backend run. |
| Phase 7F.3 | Admin Dashboard Backend | Implemented & Tested (Pass) | 2026-06-04 | `test_admin_dashboard_summary.py` and `test_admin_dashboard_recent_users.py` pass in current backend run. |
| Phase 8.1 | Landing + Auth UI | Implemented & Build Verified | 2026-06-04 | Included in successful Vite production build. |
| Phase 8.2 | Workspace UI | Implemented & Build Verified | 2026-06-04 | App shell, chat, documents, and settings placeholder included in successful Vite production build. |

---

## Implemented but Currently Needs Test/Lint Cleanup

| Phase | Feature Name | Status | Date | Notes |
| --- | --- | --- | --- | --- |
| Phase 3 | Conversations | Implemented, integration tests skipped | 2026-06-04 | Phase 3 integration tests skip because MongoDB is unavailable at `localhost:27017`. |
| Phase 3 | Messages | Implemented, integration tests skipped | 2026-06-04 | Covered by skipped Mongo-backed integration tests and by frontend build only. |
| Phase 3 | Document Mode | Implemented, not isolated in tests | 2026-06-04 | Backend route and frontend toggle are present. Needs targeted tests. |
| Phase 4 | Memory System | Implemented, needs refreshed coverage | 2026-06-04 | CRUD layer and chat memory/name shortcut exist. Needs dedicated current tests. |
| Phase 6 + 7C | RAG Integration | Implemented, tests stale | 2026-06-04 | Routers now use `get_rag_service()`, while tests still monkeypatch `RAGService`. |
| Phase 7E.1 | Prompt Size Protection | Implemented, tests stale | 2026-06-04 | Test failure is due stale RAG monkeypatch, not the assertion itself. |
| Phase 7E.2 | History Window | Implemented, tests stale | 2026-06-04 | Test failure is due stale RAG monkeypatch. |
| Phase 7E.3 | Rate Limiting | Implemented, tests stale | 2026-06-04 | Test failure is due stale RAG monkeypatch. |
| Phase 7E.4 | Similarity Threshold | Implemented, tests stale | 2026-06-04 | Test failure is due stale RAG monkeypatch. |
| Phase 7E.5 | Prompt Injection Protection | Implemented, tests stale | 2026-06-04 | Test failure is due stale RAG monkeypatch. |
| Phase 7F.1 | RBAC Foundation | Implemented, tests need setup fix | 2026-06-04 | Runtime behavior exists; direct Beanie `User` instantiation tests fail without initialized collection settings. |
| Phase 8.2 | Frontend Lint | Needs cleanup | 2026-06-04 | Build passes, lint fails with 6 React ESLint errors. |

---

## Not Started / Placeholder

| Phase | Feature Name | Status | Date | Notes |
| --- | --- | --- | --- | --- |
| Phase 8.x | Admin Dashboard Frontend | Not Started | 2026-06-04 | Backend dashboard endpoints exist; no frontend admin view yet. |
| Phase 8.x | Settings Account Controls | Placeholder | 2026-06-04 | Settings route exists but only shows placeholder content. |
| Phase 9 | Avatar Layer | Not Started | 2026-06-04 | No production avatar interaction layer beyond current visual assets/typing indicator. |
| Future | Voice Input/Output | Not Started | 2026-06-04 | UI has a voice button state only; no actual voice capture/transcription/speech pipeline. |

---

## Bugs / Gaps Discovered and Fixes Applied

| Bug ID | Phase | Bug / Gap | Status | Date | Fix Applied / Next Action |
| --- | --- | --- | --- | --- | --- |
| BUG-7F2-001 | 7F.2 | `GET /api/v1/admin/users` returned `500` when legacy user docs missed `password_hash` due full `User` hydration. | Fixed | 2026-05-31 | Replaced model hydration path with projection-based raw collection read. |
| BUG-7F2-002 | 7F.2 | `AttributeError: get_motor_collection` in `/admin/users` for current Beanie version. | Fixed | 2026-05-31 | Switched to `User.get_pymongo_collection()`. |
| BUG-7F1-003 | 7F.1 | `test_rbac_foundation.py` fails with `CollectionWasNotInitialized` during direct local `User` instantiation. | Open | 2026-06-04 | Fix test setup or use a non-Beanie test double/model path. |
| BUG-TEST-004 | 6/7E | Chat and document tests fail because they patch `chat_router.RAGService` / `documents_router.RAGService`, but routers now use `get_rag_service()`. | Open | 2026-06-04 | Update tests to monkeypatch `get_rag_service()` or the module-level service instance. |
| BUG-FE-LINT-005 | 8.2 | Frontend lint fails on `react-hooks/set-state-in-effect`. | Open | 2026-06-04 | Refactor effects or tune lint config intentionally. |
| BUG-FE-LINT-006 | 8.1/8.2 | `AuthContext.jsx` exports hook/context helper from same module as component, failing `react-refresh/only-export-components`. | Open | 2026-06-04 | Move shared exports to a separate module or adjust lint config intentionally. |

---

## Current Backend API Status

| Area | Endpoints | Status |
| --- | --- | --- |
| Auth | `/api/v1/auth/register`, `/login`, `/me`, `/refresh`, `/logout` | Implemented |
| Conversations | create/list/detail/delete/document-mode | Implemented |
| Chat | message CRUD helpers, `/ollama-test`, `/complete` | Implemented |
| Memory | CRUD | Implemented |
| Documents | upload/list/detail/download/delete | Implemented |
| RAG | `/api/v1/rag/search` | Implemented |
| Admin | stats/users/enable/disable/delete | Implemented |
| Admin Dashboard | summary/recent-users | Implemented |
| Health | `/api/v1/health` | Implemented |

---

## Current Frontend Status

| Area | Status | Notes |
| --- | --- | --- |
| Landing page | Implemented | Uses Dhiti visual assets and product sections. |
| Login/Register | Implemented | Connected to backend auth through `AuthContext`. |
| Forgot Password | Placeholder UI | Route exists; no backend reset flow documented. |
| Protected Routes | Implemented | Session bootstrap via `/auth/me`. |
| Workspace Shell | Implemented | Sidebar, mobile drawer, conversation actions, logout. |
| Chat | Implemented | Conversation detail, send message, completion refresh, Document Mode toggle. |
| Documents | Implemented | List/upload/delete/refresh. |
| Settings | Placeholder | No backend-connected settings yet. |
| Admin Dashboard | Not Started | Backend endpoints are ready. |

---

## Next Phase

Immediate next phase: **Verification Stabilization**

1. Fix stale backend tests for `get_rag_service()`.
2. Fix RBAC Beanie test setup.
3. Fix or intentionally configure frontend ESLint issues.
4. Re-run:
   - `python -m pytest -q backend\tests -rs`
   - `npm run lint`
   - `npm run build`
5. Run live full-stack validation with MongoDB and Ollama:
   - register/login
   - upload PDF/DOCX/TXT
   - enable Document Mode
   - ask a document-grounded question
   - verify persisted messages and conversation refresh
