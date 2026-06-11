import { AnimatePresence, motion } from 'framer-motion'
import { Shield } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'

import { SkeletonConversationItem } from '../chat/SkeletonConversationItem'

function SidebarIcon({ kind }) {
  if (kind === 'doc') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h6" />
      </svg>
    )
  }

  if (kind === 'more') {
    return (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="5" r="1.8" />
        <circle cx="12" cy="12" r="1.8" />
        <circle cx="12" cy="19" r="1.8" />
      </svg>
    )
  }

  if (kind === 'chat') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7 5.5h10a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3H11l-4.5 3v-3H7a3 3 0 0 1-3-3V8.5a3 3 0 0 1 3-3Z"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m9.6 4.2.5 1.8a7.9 7.9 0 0 1 3.8 0l.5-1.8a1 1 0 0 1 1.3-.7l1.8.7a1 1 0 0 1 .6 1.2l-.6 1.8c.6.6 1.1 1.2 1.5 1.9l1.9-.2a1 1 0 0 1 1.1.9l.2 2a1 1 0 0 1-.8 1.1l-1.9.5c-.2.8-.5 1.5-.9 2.2l1.2 1.5a1 1 0 0 1-.1 1.3l-1.5 1.3a1 1 0 0 1-1.3 0l-1.5-1.2c-.7.4-1.4.7-2.2.9l-.5 1.9a1 1 0 0 1-1.1.8l-2-.2a1 1 0 0 1-.9-1.1l.2-1.9a8.7 8.7 0 0 1-1.9-1.5l-1.8.6a1 1 0 0 1-1.2-.6l-.7-1.8a1 1 0 0 1 .7-1.3l1.8-.5c-.1-.6-.1-1.2-.1-1.9s0-1.3.1-1.9l-1.8-.5a1 1 0 0 1-.7-1.3l.7-1.8a1 1 0 0 1 1.2-.6l1.8.6c.5-.7 1.1-1.3 1.9-1.9l-.2-1.9a1 1 0 0 1 .9-1.1l2-.2a1 1 0 0 1 1.1.8Z"
      />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  )
}

function getConversationBucket(updatedAt) {
  const date = new Date(updatedAt)
  if (Number.isNaN(date.getTime())) {
    return 'EARLIER'
  }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)

  if (date >= today) {
    return 'TODAY'
  }

  if (date >= yesterday) {
    return 'YESTERDAY'
  }

  return 'EARLIER'
}

export function AppSidebar({
  conversations,
  activeConversationId,
  errorMessage,
  isLoading,
  isCreatingConversation,
  isDeletingConversation,
  onConversationSelect,
  onDeleteConversation,
  onNewChat,
  onLogout,
  onRetryConversations,
  onCloseMobile,
  onToggleCollapse,
  isCollapsed = false,
  userEmail,
  userRole,
}) {
  const [openMenuConversationId, setOpenMenuConversationId] = useState(null)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const userMenuRef = useRef(null)
  const userRowRef = useRef(null)

  const groupedConversations = useMemo(() => {
    // Group conversations the same way a chat app would show recent history.
    const buckets = [
      { label: 'TODAY', items: [] },
      { label: 'YESTERDAY', items: [] },
      { label: 'EARLIER', items: [] },
    ]

    conversations.forEach((conversation) => {
      const bucket = buckets.find((entry) => entry.label === getConversationBucket(conversation.updatedAt))
      bucket?.items.push(conversation)
    })

    return buckets.filter((bucket) => bucket.items.length > 0)
  }, [conversations])

  useEffect(() => {
    if (!openMenuConversationId) {
      return undefined
    }

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuConversationId(null)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [openMenuConversationId])

  useEffect(() => {
    if (!isUserMenuOpen) {
      return undefined
    }

    // Close the profile menu when the user clicks away or presses Escape.
    const handlePointerDown = (event) => {
      const target = event.target
      const clickedInRow = userRowRef.current && userRowRef.current.contains(target)
      const clickedInMenu = userMenuRef.current && userMenuRef.current.contains(target)

      if (!clickedInRow && !clickedInMenu) {
        setIsUserMenuOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isUserMenuOpen])

  return (
    <aside className="relative flex h-full min-h-0 w-full flex-col overflow-hidden border-r border-[#e5e7eb] bg-[#f2f2f0] p-3 shadow-none">
      <div className={`flex items-center ${isCollapsed ? 'justify-between gap-2' : 'justify-between gap-2 pr-1'}`}>
        <div className="min-w-0 pt-0.5">
          {isCollapsed ? (
            <div className="flex items-center gap-1.5">
              <span
                className="block text-[1.08rem] font-semibold leading-none text-[#182332]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                D
              </span>
              <button
                type="button"
                onClick={onToggleCollapse}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#8a96a6] transition hover:bg-white/80 hover:text-[#3559d8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12"
                aria-label="Expand sidebar"
                aria-pressed={isCollapsed}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="block text-[1.08rem] font-semibold tracking-tight text-[#182332] sm:text-[1.16rem]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Dhiti
              </span>
              <span className="mt-1 block h-0.5 w-10 rounded-full bg-[#3559d8]" />
            </div>
          )}
        </div>
        {!isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#8a96a6] transition hover:bg-white/80 hover:text-[#3559d8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12"
            aria-label="Collapse sidebar"
            aria-pressed={isCollapsed}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 6l-6 6 6 6" />
            </svg>
          </button>
        ) : null}
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-full border border-[#d9e2ec] p-2 text-[#6c7887] transition hover:border-[#bfd0f4] hover:bg-[#f7f9fd] hover:text-[#3559d8] md:hidden"
          aria-label="Close sidebar"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {isCollapsed ? (
        <button
          type="button"
          disabled={isCreatingConversation}
          onClick={onNewChat}
          className="mt-5 mx-auto flex h-10 w-10 items-center justify-center rounded-[16px] bg-[#3559d8] text-white shadow-[0_12px_22px_-18px_rgba(53,89,216,0.5)] transition hover:-translate-y-0.5 hover:bg-[#2848b8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12 disabled:cursor-not-allowed disabled:opacity-70"
          aria-label="New chat"
        >
          <span className="text-lg leading-none">+</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={isCreatingConversation}
          onClick={onNewChat}
          className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#bfd0f4] bg-[#3559d8] px-4 text-sm font-semibold text-white shadow-[0_14px_26px_-20px_rgba(53,89,216,0.5)] transition hover:-translate-y-0.5 hover:bg-[#2848b8] hover:shadow-[0_16px_30px_-18px_rgba(53,89,216,0.56)] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <span className="text-base font-normal leading-none">+</span>
          {isCreatingConversation ? 'Creating...' : 'New chat'}
        </button>
      )}

      <div className="mt-5 flex min-h-0 flex-1 flex-col overflow-hidden">
        {!isCollapsed && errorMessage ? (
          <div className="mt-3 rounded-[16px] border border-[#f2c6d9] bg-[#fff7fa] p-3">
            <p className="text-xs font-medium leading-5 text-[#a63768]">{errorMessage}</p>
            <button
              type="button"
              onClick={() => onRetryConversations({ showLoader: true })}
              className="mt-2 rounded-lg border border-[#eab6cf] bg-white px-2.5 py-1 text-xs font-semibold text-[#924267] transition hover:bg-[#fff9fc] hover:text-[#7f3559]"
            >
              Retry
            </button>
          </div>
        ) : null}

        {!isCollapsed && isLoading ? (
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: 3 }).map((_, index) => (
              <SkeletonConversationItem key={`loading-${index + 1}`} />
            ))}
          </div>
        ) : null}

        {!isCollapsed && !isLoading && conversations.length === 0 ? (
          <div className="mt-4 rounded-[20px] border border-dashed border-[#d8e0eb] bg-[#fcfcfa] px-4 py-5 text-center">
            <p className="text-sm font-medium text-[#69788c]">No conversations yet. Start a new chat.</p>
          </div>
        ) : null}

        {!isCollapsed && !isLoading && conversations.length > 0 ? (
          <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1 app-scrollbar">
            <AnimatePresence initial={false}>
              {groupedConversations.map((group) => (
                <motion.section
                  key={group.label}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  <h2 className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f98a6]">
                    {group.label}
                  </h2>
                  <ul className="mt-2 space-y-1.5">
                    {group.items.map((conversation) => {
                      const isActive = activeConversationId === conversation.id
                      return (
                        <motion.li key={conversation.id} layout className="group relative">
                          {/* The whole row selects the conversation. The small menu button handles delete actions. */}
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuConversationId(null)
                              setIsUserMenuOpen(false)
                              onConversationSelect(conversation.id)
                            }}
                            className={`group relative flex w-full items-center gap-2 rounded-[16px] border px-3 py-2.5 pr-10 text-left transition ${
                              isActive
                                ? 'border-[#cfd9ef] bg-[#f6f8fe] shadow-[0_10px_22px_-20px_rgba(19,30,52,0.18)]'
                                : 'border-transparent hover:border-[#e2e8f1] hover:bg-white/[0.82]'
                            }`}
                          >
                            {isActive ? <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#3559d8]" /> : null}
                            <span
                              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[#5d6c7f] transition ${
                                isActive ? 'border-[#d7e2f4] bg-white text-[#3559d8]' : 'border-[#e5e9f0] bg-white'
                              }`}
                            >
                              <SidebarIcon kind="chat" />
                            </span>
                            <p className={`min-w-0 flex-1 truncate text-sm font-medium ${isActive ? 'text-[#16202d]' : 'text-[#314055]'}`}>
                              {conversation.title}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              setIsUserMenuOpen(false)
                              setOpenMenuConversationId((current) => (current === conversation.id ? null : conversation.id))
                            }}
                            className={`absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#728095] transition hover:bg-[#f3f6fb] hover:text-[#314055] ${
                              openMenuConversationId === conversation.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                            aria-label={`Open menu for ${conversation.title}`}
                          >
                            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                              <circle cx="12" cy="5" r="1.8" />
                              <circle cx="12" cy="12" r="1.8" />
                              <circle cx="12" cy="19" r="1.8" />
                            </svg>
                          </button>

                          <AnimatePresence>
                            {openMenuConversationId === conversation.id ? (
                              <motion.div
                                ref={menuRef}
                                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                                transition={{ duration: 0.16, ease: 'easeOut' }}
                                className="absolute right-2 top-11 z-20 min-w-[144px] rounded-[18px] border border-[#e4e8ef] bg-white p-1.5 shadow-[0_18px_40px_-24px_rgba(19,30,52,0.26)]"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuConversationId(null)
                                    onDeleteConversation(conversation)
                                  }}
                                  disabled={isDeletingConversation}
                                  className="flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#8c3458] transition hover:bg-[#fff4f8] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  Delete Chat
                                </button>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </motion.li>
                      )
                    })}
                  </ul>
                </motion.section>
              ))}
            </AnimatePresence>
          </div>
        ) : null}
      </div>

      {isCollapsed ? (
        <div className="mt-4 flex items-end justify-center">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#3559d8] text-[0.7rem] font-bold text-white shadow-[0_10px_18px_-16px_rgba(53,89,216,0.4)]">
            {(userEmail || 'D').slice(0, 1).toUpperCase()}
          </span>
        </div>
      ) : (
        <div className="mt-4 rounded-full border border-[#e4e8ee] bg-white/[0.9] px-1.5 py-1 shadow-[0_8px_16px_-24px_rgba(19,30,52,0.12)]">
          <div
            ref={userRowRef}
            className="relative flex h-[36px] items-center gap-1"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#3559d8] text-[0.6rem] font-bold text-white shadow-[0_5px_10px_-10px_rgba(53,89,216,0.4)]">
              {(userEmail || 'D').slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 leading-none">
              <p className="text-[8px] font-medium uppercase tracking-[0.12em] text-[#9aa3af]">Signed in</p>
              <p className="truncate text-[11px] font-semibold text-[#253042]">{userEmail || 'Unknown user'}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpenMenuConversationId(null)
                setIsUserMenuOpen((current) => !current)
              }}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#e1e7ef] bg-white text-[#667286] transition hover:border-[#bfd0f4] hover:bg-[#f7f9fd] hover:text-[#3559d8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12"
              aria-label="Open account menu"
              aria-expanded={isUserMenuOpen}
            >
              <SidebarIcon kind="more" />
            </button>

            <AnimatePresence>
              {isUserMenuOpen ? (
                <motion.div
                  ref={userMenuRef}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="absolute bottom-[calc(100%+10px)] right-0 z-30 min-w-[188px] rounded-[18px] border border-[#e4e8ef] bg-white p-1.5 shadow-[0_18px_42px_-26px_rgba(19,30,52,0.24)]"
                >
                  <NavLink
                    to="/documents"
                    onClick={() => {
                      setIsUserMenuOpen(false)
                      onCloseMobile()
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#314055] transition hover:bg-[#f7f9fd] hover:text-[#223044]"
                  >
                    <SidebarIcon kind="doc" />
                    Documents
                  </NavLink>
                  <NavLink
                    to="/settings"
                    onClick={() => {
                      setIsUserMenuOpen(false)
                      onCloseMobile()
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#314055] transition hover:bg-[#f7f9fd] hover:text-[#223044]"
                  >
                    <SidebarIcon kind="settings" />
                    Settings
                  </NavLink>
                  {userRole === 'admin' ? (
                    <NavLink
                      to="/admin"
                      onClick={() => {
                        setIsUserMenuOpen(false)
                        onCloseMobile()
                      }}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#3559d8] transition hover:bg-[#f7f9fd] hover:text-[#2848b8]"
                    >
                      <Shield className="h-4 w-4" aria-hidden="true" />
                      Admin Panel
                    </NavLink>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false)
                      onLogout()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#7f3559] transition hover:bg-[#fff4f8] hover:text-[#6d2d4a]"
                  >
                    <span className="h-4 w-4 rounded-full border border-current" aria-hidden="true" />
                    Logout
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      )}
    </aside>
  )
}
