import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'
import { apiClient } from '../../lib/apiClient'
import { formatRelativeTime, getApiErrorMessage } from '../../lib/uiHelpers'
import { AppSidebar } from './AppSidebar'

const pageTitleByPath = {
  '/app': 'Chat Workspace',
  '/documents': 'Documents',
  '/settings': 'Settings',
  '/settings/appearance': 'Settings',
  '/settings/memory': 'Settings',
}

const DEFAULT_CONVERSATION_PREVIEW = 'Open conversation to continue'

function logAppShellPerf(label, durationMs, extra = '') {
  const suffix = extra ? ` ${extra}` : ''
  console.log(`FRONTEND_PERF: ${label}_ms=${durationMs.toFixed(2)}${suffix}`)
}

function sortConversationsByUpdatedAt(items) {
  return [...items].sort((first, second) => {
    const firstTime = new Date(first.updatedAt).getTime()
    const secondTime = new Date(second.updatedAt).getTime()
    return secondTime - firstTime
  })
}

function toConversationItem(conversation, previousConversation) {
  const updatedAt = conversation.updated_at || conversation.updatedAt || new Date().toISOString()
  return {
    id: conversation.conversation_id,
    title: (conversation.title || 'New Conversation').trim() || 'New Conversation',
    preview: previousConversation?.preview || DEFAULT_CONVERSATION_PREVIEW,
    updatedAt,
    updatedAtLabel: formatRelativeTime(updatedAt),
  }
}

export function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [conversations, setConversations] = useState([])
  const [isConversationsLoading, setIsConversationsLoading] = useState(true)
  const [conversationsError, setConversationsError] = useState('')
  const [isCreatingConversation, setIsCreatingConversation] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [pendingDeleteConversation, setPendingDeleteConversation] = useState(null)
  const [isDeletingConversation, setIsDeletingConversation] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [skipAutoSelectConversation, setSkipAutoSelectConversation] = useState(false)

  const selectedConversationId = searchParams.get('conversation')
  const activeConversationId = location.pathname === '/app' ? selectedConversationId : null

  const loadConversations = useCallback(async ({ showLoader = true } = {}) => {
    if (showLoader) {
      setIsConversationsLoading(true)
    }
    setConversationsError('')
    const requestStartedAt = performance.now()

    try {
      const response = await apiClient.get('/conversations')
      const payload = Array.isArray(response.data) ? response.data : []
      setConversations((current) => {
        const previousById = new Map(current.map((item) => [item.id, item]))
        const mapped = payload.map((conversation) =>
          toConversationItem(conversation, previousById.get(conversation.conversation_id)),
        )
        return sortConversationsByUpdatedAt(mapped)
      })
      logAppShellPerf('sidebar_conversations_get', performance.now() - requestStartedAt, 'path=/conversations')
    } catch (error) {
      setConversationsError(getApiErrorMessage(error, 'Unable to load conversations.'))
    } finally {
      if (showLoader) {
        setIsConversationsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    // Keep the sidebar list ready as soon as the app shell opens.
    const timeoutId = window.setTimeout(() => {
      loadConversations({ showLoader: true })
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [loadConversations])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setIsMobileSidebarOpen(false)
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [location.pathname, location.search])

  useEffect(() => {
    // Auto-select the latest conversation when the user lands on /app without a query param.
    if (skipAutoSelectConversation && !selectedConversationId) {
      return
    }

    if (location.pathname !== '/app' || isConversationsLoading) {
      return
    }

    if (conversations.length === 0) {
      return
    }

    if (!selectedConversationId) {
      navigate(`/app?conversation=${conversations[0].id}`, { replace: true })
      return
    }

    const conversationExists = conversations.some((conversation) => conversation.id === selectedConversationId)
    if (!conversationExists) {
      navigate(`/app?conversation=${conversations[0].id}`, { replace: true })
    }

    if (skipAutoSelectConversation && selectedConversationId) {
      const timeoutId = window.setTimeout(() => {
        setSkipAutoSelectConversation(false)
      }, 0)
      return () => window.clearTimeout(timeoutId)
    }
  }, [conversations, isConversationsLoading, location.pathname, navigate, selectedConversationId, skipAutoSelectConversation])

  useEffect(() => {
    if (!toastMessage) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage('')
    }, 2400)

    return () => window.clearTimeout(timeoutId)
  }, [toastMessage])

  const setConversationPreview = useCallback((conversationId, previewText) => {
    if (!conversationId) {
      return
    }

    setConversations((current) =>
      current.map((conversation) => {
        if (conversation.id !== conversationId) {
          return conversation
        }
        return {
          ...conversation,
          preview: previewText || conversation.preview || DEFAULT_CONVERSATION_PREVIEW,
        }
      }),
    )
  }, [])

  const refreshConversationTimestamp = useCallback((conversationId) => {
    if (!conversationId) {
      return
    }

    setConversations((current) => {
      const nowIso = new Date().toISOString()
      const next = current.map((conversation) => {
        if (conversation.id !== conversationId) {
          return conversation
        }
        return {
          ...conversation,
          updatedAt: nowIso,
          updatedAtLabel: formatRelativeTime(nowIso),
        }
      })
      return sortConversationsByUpdatedAt(next)
    })
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  const handleConversationSelect = (conversationId) => {
    navigate(`/app?conversation=${conversationId}`)
  }

  const handleConversationDeleteRequest = (conversation) => {
    setPendingDeleteConversation(conversation)
  }

  const handleDeleteConversationConfirm = async () => {
    if (!pendingDeleteConversation || isDeletingConversation) {
      return
    }

    const conversationId = pendingDeleteConversation.id
    const isDeletingActiveConversation = activeConversationId === conversationId

    setIsDeletingConversation(true)
    setConversationsError('')

    try {
      await apiClient.delete(`/conversations/${conversationId}`)
      setConversations((current) => current.filter((conversation) => conversation.id !== conversationId))
      setPendingDeleteConversation(null)
      setToastMessage('Conversation deleted.')

      if (isDeletingActiveConversation) {
        setSkipAutoSelectConversation(true)
        navigate('/app', { replace: true })
      }
    } catch (error) {
      setConversationsError(getApiErrorMessage(error, 'Unable to delete conversation.'))
    } finally {
      setIsDeletingConversation(false)
    }
  }

  const handleNewChat = async () => {
    setIsCreatingConversation(true)
    setConversationsError('')

    try {
      // Create the conversation first, then navigate to it so ChatPage can send messages.
      const response = await apiClient.post('/conversations', { title: 'New Conversation' })
      const createdConversation = response.data
      setConversations((current) => {
        const existing = current.find((item) => item.id === createdConversation.conversation_id)
        const normalized = toConversationItem(createdConversation, existing)
        return sortConversationsByUpdatedAt([
          normalized,
          ...current.filter((item) => item.id !== normalized.id),
        ])
      })
      navigate(`/app?conversation=${createdConversation.conversation_id}`)
    } catch (error) {
      setConversationsError(getApiErrorMessage(error, 'Unable to create conversation.'))
    } finally {
      setIsCreatingConversation(false)
    }
  }

  const activePageTitle = pageTitleByPath[location.pathname] ?? 'Workspace'
  const outletContext = useMemo(
    () => ({
      activeConversationId,
      conversations,
      conversationsError,
      isConversationsLoading,
      refreshConversations: loadConversations,
      refreshConversationTimestamp,
      setConversationPreview,
    }),
    [
      activeConversationId,
      conversations,
      conversationsError,
      isConversationsLoading,
      loadConversations,
      refreshConversationTimestamp,
      setConversationPreview,
    ],
  )

  useEffect(() => {
    // Lock page scrolling because the app shell manages its own scroll areas.
    const { body, documentElement } = document
    const previousBodyOverflow = body.style.overflow
    const previousHtmlOverflow = documentElement.style.overflow

    body.style.overflow = 'hidden'
    documentElement.style.overflow = 'hidden'

    return () => {
      body.style.overflow = previousBodyOverflow
      documentElement.style.overflow = previousHtmlOverflow
    }
  }, [])

  return (
    <div className="workspace-shell h-screen overflow-hidden bg-[#f4f4f6]">
      <div className="mx-auto flex h-full w-full max-w-[1680px] gap-2 p-2 sm:p-3 lg:gap-3 lg:p-4">
        <div className="hidden shrink-0 md:sticky md:top-2 md:block md:h-[calc(100vh-1rem)] md:w-[248px] lg:top-4 lg:h-[calc(100vh-2rem)]">
          <AppSidebar
            activeConversationId={activeConversationId}
            conversations={conversations}
            errorMessage={conversationsError}
            isCreatingConversation={isCreatingConversation}
            isDeletingConversation={isDeletingConversation}
            isLoading={isConversationsLoading}
            onConversationSelect={handleConversationSelect}
            onDeleteConversation={handleConversationDeleteRequest}
            onLogout={handleLogout}
            onNewChat={handleNewChat}
            onRetryConversations={loadConversations}
            userEmail={user?.email}
            userRole={user?.role}
          />
        </div>

        <main className="workspace-panel-shadow relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[1.7rem] border border-white bg-white/95">
          <header className="flex min-h-[64px] items-center justify-between border-b border-[#f0edf4] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="inline-flex rounded-xl border border-[#e7e2ee] p-2 text-[#665d73] transition hover:border-[#d7c6f7] hover:bg-[#faf8ff] md:hidden"
                aria-label="Open sidebar"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#eee9f5] bg-white px-3 py-1.5 shadow-sm">
                <span className="relative h-5 w-5 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#c45ff3] to-[#EC4899]">
                  <span className="absolute inset-[5px] rounded-full bg-white/90" />
                </span>
                <span className="text-xs font-semibold text-[#352d42]">Dhiti workspace</span>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#8e849c]" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8 10 4 4 4-4" />
                </svg>
              </div>
              <span className="hidden text-xs font-medium text-[#a197ac] sm:inline">{activePageTitle}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#e8f3ed] bg-[#fbfffc] px-2.5 py-1.5 text-[11px] font-semibold text-[#53826a] sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#62c98d]" />
                Ready
              </span>
              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="hidden items-center gap-1.5 rounded-xl border border-[#ebe6f0] bg-white px-3 py-2 text-xs font-semibold text-[#5e5569] transition hover:border-[#d6c4f2] hover:bg-[#fbf9ff] sm:inline-flex"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h6" />
                </svg>
                Documents
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-hidden">
            <Outlet context={outletContext} />
          </div>
        </main>
      </div>

      {isMobileSidebarOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="h-full w-[86%] max-w-[320px] p-2">
            <AppSidebar
              activeConversationId={activeConversationId}
              conversations={conversations}
              errorMessage={conversationsError}
              isCreatingConversation={isCreatingConversation}
              isDeletingConversation={isDeletingConversation}
              isLoading={isConversationsLoading}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              onConversationSelect={handleConversationSelect}
              onDeleteConversation={handleConversationDeleteRequest}
              onLogout={handleLogout}
              onNewChat={handleNewChat}
              onRetryConversations={loadConversations}
              userEmail={user?.email}
              userRole={user?.role}
            />
          </div>
          <button
            type="button"
            className="h-full flex-1 bg-[#26183c]/20 backdrop-blur-[2px]"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
        </div>
      ) : null}

      <AnimatePresence>
        {pendingDeleteConversation ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241538]/22 px-4 backdrop-blur-[3px]"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="w-full max-w-[420px] rounded-[1.5rem] border border-[#eee8f3] bg-white p-6 shadow-[0_24px_60px_-28px_rgba(39,25,58,0.4)]"
            >
              <h2 className="font-display text-xl font-semibold tracking-tight text-[#30263d]">Delete this conversation?</h2>
              <p className="mt-2 text-sm leading-6 text-[#847b8e]">This action cannot be undone.</p>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPendingDeleteConversation(null)}
                  disabled={isDeletingConversation}
                  className="rounded-xl border border-[#e9e3ef] bg-white px-4 py-2.5 text-sm font-semibold text-[#6d6478] transition hover:border-[#d9c8f3] hover:bg-[#fbf9ff] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConversationConfirm}
                  disabled={isDeletingConversation}
                  className="rounded-xl bg-[#201b25] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c2534] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isDeletingConversation ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed bottom-5 right-5 z-50 rounded-2xl border border-[#ece4f3] bg-white px-4 py-3 text-sm font-semibold text-[#4d4358] shadow-[0_18px_40px_-24px_rgba(48,35,66,0.38)]"
          >
            {toastMessage}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
