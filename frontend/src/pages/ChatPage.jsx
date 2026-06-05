import { motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'

import { AiMessageBubble } from '../components/chat/AiMessageBubble'
import { TypingIndicator } from '../components/chat/TypingIndicator'
import { UserMessageBubble } from '../components/chat/UserMessageBubble'
import { apiClient } from '../lib/apiClient'
import { formatClockTime, getApiErrorMessage, truncateText } from '../lib/uiHelpers'

function logFrontendPerf(label, durationMs, extra = '') {
  const suffix = extra ? ` ${extra}` : ''
  console.log(`FRONTEND_PERF: ${label}_ms=${durationMs.toFixed(2)}${suffix}`)
}

const suggestedActions = [
  {
    title: 'Analyze Uploaded Document',
    description: 'Find the important details hidden in your files.',
    icon: 'scan',
    prompt: 'Analyze my uploaded documents and highlight the most important insights.',
  },
  {
    title: 'Summarize Document',
    description: 'Turn a long document into a clear overview.',
    icon: 'summary',
    prompt: 'Summarize the key ideas from my uploaded documents.',
  },
  {
    title: 'Ask About Documents',
    description: 'Explore your knowledge base with a question.',
    icon: 'question',
    prompt: 'What are the main topics covered in my uploaded documents?',
  },
  {
    title: 'Voice Conversation',
    description: 'Start a more natural, hands-free interaction.',
    icon: 'voice',
    prompt: '',
  },
]

function normalizeMessage(message) {
  return {
    id: message.message_id,
    role: message.role,
    content: message.content,
    timestampLabel: formatClockTime(message.timestamp),
  }
}

function WorkspaceIcon({ kind, className = 'h-4 w-4' }) {
  if (kind === 'scan') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3m5-7h8m-8 3h8m-8 3h5" />
      </svg>
    )
  }

  if (kind === 'summary') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6m-6 4h4" />
      </svg>
    )
  }

  if (kind === 'question') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.8 9a3.2 3.2 0 1 1 5.7 2c-.8.9-2.1 1.3-2.4 2.6M12 17h.01" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    )
  }

  if (kind === 'voice') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path strokeLinecap="round" d="M5 11a7 7 0 0 0 14 0m-7 7v3m-3 0h6" />
      </svg>
    )
  }

  if (kind === 'upload') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
    </svg>
  )
}

function DhitiOrb({ compact = false }) {
  return (
    <div className={`dhiti-orb ${compact ? 'dhiti-orb-compact' : ''}`} aria-hidden="true">
      <div className="dhiti-orb-halo" />
      <div className="dhiti-orb-sphere">
        <span className="dhiti-orb-shine" />
        <span className="dhiti-orb-core" />
      </div>
    </div>
  )
}

function PromptComposer({
  activeConversationId,
  composerValue,
  isSending,
  isVoiceActive,
  onComposerChange,
  onSubmit,
  onToggleVoice,
  onUpload,
}) {
  const textareaRef = useRef(null)

  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) {
      return
    }

    const maxHeight = 120
    textarea.style.height = '24px'
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
  }, [composerValue])

  return (
    <form
      onSubmit={onSubmit}
      className="workspace-composer relative z-10 rounded-[24px] border border-[#eae5ee] bg-white/94 px-4 py-2.5 shadow-[0_14px_34px_-24px_rgba(62,38,91,0.28)] transition focus-within:border-[#ceb8ef] focus-within:shadow-[0_18px_40px_-24px_rgba(139,92,246,0.28)]"
    >
      <textarea
        ref={textareaRef}
        value={composerValue}
        onChange={(event) => onComposerChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
          }
        }}
        rows={1}
        placeholder={activeConversationId ? 'Ask Dhiti anything about your documents...' : 'Create a new chat to begin...'}
        className="min-h-[24px] max-h-[120px] w-full resize-none overflow-y-auto bg-transparent px-0 py-0 text-sm leading-6 text-[#30273a] outline-none placeholder:text-[#aca3b3]"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onUpload}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#746b7d] transition hover:bg-[#f7f3fb] hover:text-[#6d45aa]"
            aria-label="Upload files"
          >
            <WorkspaceIcon kind="upload" />
            <span className="hidden sm:inline">Upload files</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={isVoiceActive}
            className={`relative z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ebe7ed] text-[#746b7d] transition hover:bg-[#f7f3fb] hover:text-[#6d45aa] ${
              isVoiceActive ? 'bg-[#f4ecff] text-[#7842bd]' : 'bg-white'
            }`}
            aria-label={isVoiceActive ? 'Stop voice input' : 'Start voice input'}
          >
            <WorkspaceIcon kind="voice" />
          </button>
          <button
            type="submit"
            disabled={isSending || !composerValue.trim()}
            className="relative z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#bd59ed] to-[#EC4899] text-white shadow-[0_8px_18px_-9px_rgba(139,92,246,0.9)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
            aria-label={isSending ? 'Sending message' : 'Send message'}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 14-7-4 14-3-6-7-1Zm7 1 3-3" />
            </svg>
          </button>
        </div>
      </div>
    </form>
  )
}

export function ChatPage() {
  const navigate = useNavigate()
  const {
    activeConversationId,
    isConversationsLoading,
    refreshConversations,
    refreshConversationTimestamp,
    setConversationPreview,
  } = useOutletContext()

  const [composerValue, setComposerValue] = useState('')
  const [isMessagesLoading, setIsMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isVoiceActive, setIsVoiceActive] = useState(false)
  const [documentMode, setDocumentMode] = useState(false)
  const [isUpdatingDocumentMode, setIsUpdatingDocumentMode] = useState(false)
  const [conversationTitle, setConversationTitle] = useState('Chat')
  const [conversationSubtitle, setConversationSubtitle] = useState('Select a conversation from the sidebar.')
  const [messages, setMessages] = useState([])
  const chatMessagesRef = useRef(null)
  const lastScrollTriggerRef = useRef('')
  const shouldAutoScrollRef = useRef(true)
  const forceAutoScrollRef = useRef(false)

  const scrollChatToBottom = useCallback((reason) => {
    const container = chatMessagesRef.current
    if (!container) {
      return
    }

    console.log(`CHAT_SCROLL_TRIGGERED reason=${reason}`)
    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      })
    })
  }, [])

  const isNearBottom = useCallback(() => {
    const container = chatMessagesRef.current
    if (!container) {
      return true
    }

    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight
    return distanceFromBottom <= 120
  }, [])

  const loadConversation = useCallback(
    async (conversationId, { showLoader = true } = {}) => {
      if (!conversationId) {
        setConversationTitle('Chat')
        setConversationSubtitle('Create a new conversation to get started.')
        setDocumentMode(false)
        setMessages([])
        lastScrollTriggerRef.current = ''
        return
      }

      if (showLoader) {
        setIsMessagesLoading(true)
      }
      setMessagesError('')
      const requestStartedAt = performance.now()

      try {
        // Load one conversation with its full message history.
        const response = await apiClient.get(`/conversations/${conversationId}`)
        const payload = response.data || {}
        const conversation = payload.conversation || {}
        const normalizedMessages = Array.isArray(payload.messages) ? payload.messages.map(normalizeMessage) : []

        setConversationTitle((conversation.title || 'New Conversation').trim() || 'New Conversation')
        setDocumentMode(Boolean(conversation.document_mode))
        setConversationSubtitle(
          normalizedMessages.length > 0
            ? `${normalizedMessages.length} message${normalizedMessages.length > 1 ? 's' : ''}`
            : 'No messages yet. Ask anything to begin.',
        )
        setMessages(normalizedMessages)

        const lastMessage = normalizedMessages[normalizedMessages.length - 1]
        setConversationPreview(conversationId, truncateText(lastMessage?.content || 'No messages yet.'))
        logFrontendPerf('conversation_refresh_request', performance.now() - requestStartedAt, `path=/conversations/${conversationId}`)
      } catch (error) {
        if (showLoader) {
          setMessages([])
        }
        setMessagesError(getApiErrorMessage(error, 'Unable to load messages for this conversation.'))
      } finally {
        if (showLoader) {
          setIsMessagesLoading(false)
        }
      }
    },
    [setConversationPreview],
  )

  useEffect(() => {
    if (isConversationsLoading) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      loadConversation(activeConversationId)
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [activeConversationId, isConversationsLoading, loadConversation])

  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    const lastMessageId = lastMessage?.id || ''
    if (!lastMessageId) {
      return
    }

    const triggerKey = isSending && lastMessage?.role === 'user' ? `${lastMessageId}:typing` : `${lastMessageId}:message`
    if (lastScrollTriggerRef.current === triggerKey) {
      return
    }

    console.log(`CHAT_SCROLL_NEW_MESSAGE trigger=${triggerKey}`)

    const canAutoScroll = forceAutoScrollRef.current || shouldAutoScrollRef.current
    if (!canAutoScroll) {
      console.log('CHAT_SCROLL_SKIPPED_USER_READING_HISTORY')
      lastScrollTriggerRef.current = triggerKey
      return
    }

    lastScrollTriggerRef.current = triggerKey
    forceAutoScrollRef.current = false
    scrollChatToBottom(isSending && lastMessage?.role === 'user' ? 'typing-indicator' : 'new-message')
  }, [isSending, messages, scrollChatToBottom])

  const handleMessagesScroll = useCallback(() => {
    shouldAutoScrollRef.current = isNearBottom()
  }, [isNearBottom])

  const messageCountLabel = useMemo(() => {
    if (isMessagesLoading) {
      return 'Loading messages...'
    }
    if (messages.length === 0) {
      return 'No messages yet'
    }
    return `${messages.length} message${messages.length > 1 ? 's' : ''}`
  }, [isMessagesLoading, messages.length])

  const submitMessage = async (event) => {
    event.preventDefault()
    const content = composerValue.trim()
    if (!content || isSending) {
      return
    }

    setSubmitError('')
    setIsSending(true)
    setComposerValue('')
    forceAutoScrollRef.current = true
    const optimisticMessageId = `optimistic-${Date.now()}`
    const frontendRequestStartedAt = performance.now()

    console.log(`FRONTEND_PERF: chat_request_start_at=${new Date().toISOString()}`)

    try {
      let conversationId = activeConversationId

      if (!conversationId) {
        // If the user types before selecting a chat, create one automatically.
        const createResponse = await apiClient.post('/conversations', { title: 'New Conversation' })
        conversationId = createResponse.data?.conversation_id
        if (!conversationId) {
          throw new Error('Unable to create a conversation for this message.')
        }
        navigate(`/app?conversation=${conversationId}`, { replace: true })
        await refreshConversations({ showLoader: false })
      }

      setMessages((current) => [
        ...current,
        {
          id: optimisticMessageId,
          role: 'user',
          content,
          timestampLabel: formatClockTime(new Date().toISOString()),
        },
      ])

      // The backend saves both user and assistant messages, so reload after the request completes.
      await apiClient.post('/chat/complete', {
        conversation_id: conversationId,
        message: content,
      })
      logFrontendPerf('chat_response_received', performance.now() - frontendRequestStartedAt, 'path=/chat/complete')

      const conversationRefreshStartedAt = performance.now()
      await loadConversation(conversationId, { showLoader: false })
      logFrontendPerf('post_chat_load_conversation', performance.now() - conversationRefreshStartedAt, `path=/conversations/${conversationId}`)

      refreshConversationTimestamp(conversationId)
      const conversationsRefreshStartedAt = performance.now()
      await refreshConversations({ showLoader: false })
      logFrontendPerf('post_chat_refresh_conversations', performance.now() - conversationsRefreshStartedAt, 'path=/conversations')
    } catch (error) {
      setMessages((current) => current.filter((message) => message.id !== optimisticMessageId))
      setSubmitError(getApiErrorMessage(error, 'Unable to send message right now.'))
    } finally {
      logFrontendPerf('chat_total_submit_flow', performance.now() - frontendRequestStartedAt)
      setIsSending(false)
    }
  }

  const handleSuggestedAction = (action) => {
    if (action.icon === 'voice') {
      setIsVoiceActive((current) => !current)
      return
    }
    setComposerValue(action.prompt)
  }

  const toggleDocumentMode = async () => {
    if (!activeConversationId || isUpdatingDocumentMode) {
      return
    }

    // Document mode tells the backend to include RAG context from uploaded files.
    const nextValue = !documentMode
    setIsUpdatingDocumentMode(true)
    setDocumentMode(nextValue)

    try {
      const response = await apiClient.patch(`/conversations/${activeConversationId}/document-mode`, {
        document_mode: nextValue,
      })
      setDocumentMode(Boolean(response.data?.document_mode))
    } catch (error) {
      setDocumentMode((current) => !current)
      setSubmitError(getApiErrorMessage(error, 'Unable to update Document Mode right now.'))
    } finally {
      setIsUpdatingDocumentMode(false)
    }
  }

  const composer = (
    <PromptComposer
      activeConversationId={activeConversationId}
      composerValue={composerValue}
      isSending={isSending}
      isVoiceActive={isVoiceActive}
      onComposerChange={setComposerValue}
      onSubmit={submitMessage}
      onToggleVoice={() => setIsVoiceActive((current) => !current)}
      onUpload={() => navigate('/documents')}
    />
  )

  if (isMessagesLoading || isConversationsLoading) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center px-6">
        <div className="text-center">
          <DhitiOrb compact />
          <p className="mt-5 text-sm font-semibold text-[#7c6a91]">Preparing your workspace...</p>
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="workspace-empty-state relative flex h-full min-h-0 overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="workspace-glow workspace-glow-left" />
          <span className="workspace-glow workspace-glow-right" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative m-auto w-full max-w-[920px]"
        >
          <div className="text-center">
            <DhitiOrb />
            <p className="mt-6 bg-gradient-to-r from-[#8B5CF6] via-[#cf62df] to-[#EC4899] bg-clip-text font-display text-lg font-semibold text-transparent">
              Hello, welcome back
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.045em] text-[#211b27] sm:text-4xl">
              How can Dhiti assist you today?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#8c8492]">
              Bring your documents into focus, uncover useful context, and continue the conversation naturally.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-[760px]">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={toggleDocumentMode}
                disabled={!activeConversationId || isUpdatingDocumentMode}
                className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                  documentMode
                    ? 'border-[#d7c6f7] bg-[#f7f1ff] text-[#7c42bd]'
                    : 'border-[#eee9f3] bg-[#fcfbfd] text-[#94899e]'
                } disabled:cursor-not-allowed disabled:opacity-60`}
                aria-pressed={documentMode}
              >
                {isUpdatingDocumentMode ? 'Saving...' : `Document Mode ${documentMode ? 'ON' : 'OFF'}`}
              </button>
            </div>
            {composer}
            {!activeConversationId ? (
              <p className="mt-3 text-center text-xs font-medium text-[#a59baa]">
                Create a new chat from the sidebar to begin your workspace session.
              </p>
            ) : null}
            {submitError ? (
              <p className="mt-3 rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{submitError}</p>
            ) : null}
            {messagesError ? (
              <p className="mt-3 rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{messagesError}</p>
            ) : null}
          </div>

          <div className="mx-auto mt-4 grid max-w-[760px] gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {suggestedActions.map((action, index) => (
              <motion.button
                key={action.title}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * index + 0.12, duration: 0.35 }}
                onClick={() => handleSuggestedAction(action)}
                className="group rounded-2xl border border-[#efebf1] bg-white/80 p-3.5 text-left shadow-[0_12px_30px_-24px_rgba(58,42,73,0.42)] transition hover:-translate-y-1 hover:border-[#dbc8f5] hover:bg-white hover:shadow-[0_18px_34px_-22px_rgba(116,76,165,0.34)]"
              >
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#f8f4fc] text-[#8055ae] transition group-hover:bg-[#f3ebff] group-hover:text-[#7c42bd]">
                  <WorkspaceIcon kind={action.icon} />
                </span>
                <span className="mt-3 block text-xs font-semibold leading-5 text-[#42394b]">{action.title}</span>
                <span className="mt-1 block text-[10px] leading-4 text-[#99919f]">{action.description}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#f2eff4] px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold tracking-tight text-[#332a3c]">{conversationTitle}</p>
          <p className="mt-0.5 text-[11px] font-medium text-[#a199a5]">{conversationSubtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDocumentMode}
            disabled={!activeConversationId || isUpdatingDocumentMode}
            className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
              documentMode
                ? 'border-[#d7c6f7] bg-[#f7f1ff] text-[#7c42bd]'
                : 'border-[#eee9f3] bg-[#fcfbfd] text-[#94899e]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
            aria-pressed={documentMode}
          >
            {isUpdatingDocumentMode ? 'Saving...' : `Document Mode ${documentMode ? 'ON' : 'OFF'}`}
          </button>
          <span className="rounded-full border border-[#eee9f3] bg-[#fcfbfd] px-2.5 py-1 text-[10px] font-semibold text-[#94899e]">
            {messageCountLabel}
          </span>
        </div>
      </div>

      <div ref={chatMessagesRef} onScroll={handleMessagesScroll} className="flex-1 min-h-0 overflow-y-auto px-4 py-5 app-scrollbar sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[860px]">
          {messagesError ? (
            <div className="rounded-2xl border border-[#f8bfd7] bg-[#fff4f8] px-4 py-3 text-sm text-[#a63768]">{messagesError}</div>
          ) : null}
          <div className="space-y-5">
            {messages.map((message) =>
              message.role === 'user' ? (
                <UserMessageBubble key={message.id} content={message.content} timestamp={message.timestampLabel} />
              ) : (
                <AiMessageBubble key={message.id} content={message.content} timestamp={message.timestampLabel} />
              ),
            )}
            {isSending ? <TypingIndicator /> : null}
          </div>
        </div>
      </div>

      <div className="flex-none border-t border-[#f2eff4] bg-white/90 px-4 py-4 backdrop-blur sm:px-6">
        <div className="mx-auto max-w-[760px]">
          {composer}
          {submitError ? (
            <p className="mt-2 rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{submitError}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
