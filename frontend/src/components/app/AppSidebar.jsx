import { AnimatePresence, motion } from 'framer-motion'
import { Shield } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'

import { BrandMark } from '../branding/BrandMark'

const utilityLinks = [
  { to: '/app', label: 'Workspace', icon: 'spark' },
  { to: '/documents', label: 'Documents', icon: 'doc' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
]

function SidebarIcon({ kind }) {
  if (kind === 'spark') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6.5 13 .7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z" />
      </svg>
    )
  }

  if (kind === 'doc') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h6" />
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
  userEmail,
  userRole,
}) {
  const [openMenuConversationId, setOpenMenuConversationId] = useState(null)
  const menuRef = useRef(null)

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

  return (
    <aside className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[1.7rem] border border-white/70 bg-[#f7f7f8]/94 p-3.5 shadow-sm backdrop-blur md:rounded-none md:border-0 md:bg-transparent md:shadow-none">
      <div className="flex items-center justify-between">
        <BrandMark compact />
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-full border border-[#e5d4ff] p-2 text-[#6f5a9d] transition hover:bg-[#f8f3ff] md:hidden"
          aria-label="Close sidebar"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <button
        type="button"
        disabled={isCreatingConversation}
        onClick={onNewChat}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1c1920] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#29242e] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className="text-base font-normal">+</span>
        {isCreatingConversation ? 'Creating...' : 'New chat'}
      </button>

      <nav className="mt-5 space-y-1 border-b border-[#e9e6eb] pb-4">
        {utilityLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? 'bg-white text-[#3d3151] shadow-sm' : 'text-[#6f6878] hover:bg-white/75 hover:text-[#473b58]'
              }`
            }
          >
            <SidebarIcon kind={link.icon} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5 flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a19aa8]">Recent conversations</h2>
          <span className="rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-[#8a7a9e] shadow-sm">
            {conversations.length}
          </span>
        </div>

        {errorMessage ? (
          <div className="mt-3 rounded-xl border border-[#f8bfd7] bg-[#fff4f8] p-3">
            <p className="text-xs font-medium text-[#a63768]">{errorMessage}</p>
            <button
              type="button"
              onClick={() => onRetryConversations({ showLoader: true })}
              className="mt-2 rounded-lg border border-[#f1a9c8] bg-white px-2.5 py-1 text-xs font-semibold text-[#924267] transition hover:bg-[#fff9fc]"
            >
              Retry
            </button>
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-3 space-y-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={`loading-${index + 1}`} className="h-20 animate-pulse rounded-2xl bg-[#f4edff]" />
            ))}
          </div>
        ) : null}

        {!isLoading && conversations.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-[#dcc8ff] bg-[#fbf8ff] px-3 py-4 text-center">
            <p className="text-xs text-[#7e6fa0]">No conversations yet. Start a new chat.</p>
          </div>
        ) : null}

        {!isLoading && conversations.length > 0 ? (
          <ul className="mt-3 space-y-1 overflow-y-auto pr-1 app-scrollbar">
            <AnimatePresence initial={false}>
            {conversations.map((conversation) => {
              const isActive = activeConversationId === conversation.id
              return (
                <motion.li
                  key={conversation.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="group relative"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenuConversationId(null)
                      onConversationSelect(conversation.id)
                    }}
                    className={`w-full rounded-xl border px-3 py-2.5 pr-11 text-left transition ${
                      isActive
                        ? 'border-[#e2d7f2] bg-white shadow-sm'
                        : 'border-transparent hover:bg-white/80'
                    }`}
                  >
                    <p className="truncate text-xs font-semibold text-[#453a51]">{conversation.title}</p>
                    <p className="mt-1 truncate text-[11px] text-[#8b8491]">{conversation.preview}</p>
                    <p className="mt-1.5 text-[10px] font-medium text-[#aaa2af]">{conversation.updatedAtLabel}</p>
                  </button>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      setOpenMenuConversationId((current) => (current === conversation.id ? null : conversation.id))
                    }}
                    className={`absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ece5f3] bg-white/92 text-[#7d7289] shadow-sm transition hover:border-[#dcc8f5] hover:bg-[#fbf8ff] hover:text-[#5f4c76] ${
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
                        className="absolute right-2 top-11 z-20 min-w-[144px] rounded-2xl border border-[#ece5f3] bg-white p-1.5 shadow-[0_18px_40px_-24px_rgba(42,24,66,0.4)]"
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
            </AnimatePresence>
          </ul>
        ) : null}
      </div>

      <div className="mt-3 rounded-2xl border border-[#ebe7ed] bg-white/80 p-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-xs font-bold text-white">
            {(userEmail || 'D').slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.12em] text-[#a19aa8]">Signed in</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-[#453a51]">{userEmail || 'Unknown user'}</p>
          </div>
        </div>
        {userRole === 'admin' ? (
          <NavLink
            to="/admin"
            onClick={onCloseMobile}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#e3d8f4] bg-[#fbf8ff] px-3 py-2 text-xs font-semibold text-[#6d3bd7] transition hover:-translate-y-0.5 hover:border-[#cdb8ef] hover:bg-white hover:text-[#5227a4] hover:shadow-sm focus:outline-none focus:ring-4 focus:ring-[#8B5CF6]/15"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Panel
          </NavLink>
        ) : null}
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-[#ebe7ed] bg-white px-3 py-2 text-xs font-semibold text-[#6f6878] transition hover:border-[#ddcfef] hover:bg-[#fbf9ff] hover:text-[#59436f]"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}
