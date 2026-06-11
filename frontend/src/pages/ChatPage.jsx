import { motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'

import { AiMessageBubble } from '../components/chat/AiMessageBubble'
import { SkeletonMessage } from '../components/chat/SkeletonMessage'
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
    title: 'Continue with Memory',
    description: 'Ask Dhiti to build on past context and preferences.',
    icon: 'memory',
    prompt: 'Use what you remember about me and continue from that context.',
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

function normalizeChatDocument(document) {
  return {
    id: document.document_id,
    name: document.original_filename || document.filename || 'Untitled document',
    fileType: (document.file_type || '').replace('.', '').toUpperCase() || 'FILE',
  }
}

function WorkspaceIcon({ kind, className = 'h-4 w-4' }) {
  if (kind === 'doc') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h6" />
      </svg>
    )
  }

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

  if (kind === 'memory') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4a7 7 0 1 0 7 7c0-1.2-.3-2.4-.9-3.4L16 10V6.5A2.5 2.5 0 0 0 13.5 4H12Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l2.5 1.5" />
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

function getSelectedDocumentSummary(selectedDocuments) {
  if (selectedDocuments.length === 0) {
    return 'No document selected'
  }

  if (selectedDocuments.length === 1) {
    return `Answering from: ${selectedDocuments[0].name}`
  }

  return `Answering from: ${selectedDocuments.length} documents`
}

function DocumentModePill({ enabled, isBusy = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${
        enabled
          ? 'border-[#c7d6f5] bg-[#f3f7ff] text-[#3559d8]'
          : 'border-[#e4e7ed] bg-white text-[#7a8798]'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${enabled ? 'bg-[#3559d8]' : 'bg-[#9aa5b3]'}`} />
      {isBusy ? 'Saving...' : 'Document Mode'}
    </span>
  )
}

function PromptComposer({
  activeConversationId,
  composerValue,
  isSending,
  isVoiceActive,
  isDocumentModeEnabled,
  hasSelectedDocuments,
  onComposerChange,
  onSubmit,
  onToggleVoice,
  onUpload,
  onOpenDocuments,
}) {
  const textareaRef = useRef(null)

  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) {
      return
    }

    const maxHeight = 120
    // Resize the composer as the user types, but keep it from taking over the page.
    textarea.style.height = '24px'
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
  }, [composerValue])

  return (
    <form
      onSubmit={onSubmit}
      className="relative z-10 rounded-[24px] border border-[#e1e7ee] bg-white px-3 py-2.5 shadow-[0_18px_38px_-30px_rgba(22,28,38,0.18)] transition focus-within:border-[#bfd0f4] focus-within:shadow-[0_20px_44px_-30px_rgba(53,89,216,0.14)]"
    >
      <div className="flex items-end gap-2">
        <button
          type="button"
          onClick={onUpload}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e1e6ed] bg-[#fbfcfe] text-[#5d6b7d] transition hover:border-[#cad4e3] hover:bg-white hover:text-[#2b3b4f]"
          aria-label="Attach document"
        >
          <WorkspaceIcon kind="upload" />
        </button>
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
          placeholder="Ask Dhiti about your documents..."
          className="min-h-[44px] max-h-[128px] flex-1 resize-none overflow-y-auto bg-transparent px-1 py-2.5 text-[14px] leading-6 text-[#16202d] outline-none placeholder:text-[#8d98a7]"
        />
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenDocuments}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e1e6ed] bg-[#fbfcfe] px-2.5 text-[11px] font-semibold text-[#5d6b7d] transition hover:border-[#cad4e3] hover:bg-white hover:text-[#2b3b4f]"
            aria-label="Open documents"
          >
            <WorkspaceIcon kind="doc" className="h-3.5 w-3.5" />
            <span>Doc</span>
          </button>
          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={isVoiceActive}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border text-[#667486] transition ${
              isVoiceActive
                ? 'border-[#c7d6f5] bg-[#f3f7ff] text-[#3559d8]'
                : 'border-[#e1e6ed] bg-white hover:border-[#cad4e3] hover:bg-[#fbfcfe] hover:text-[#2b3b4f]'
            }`}
            aria-label={isVoiceActive ? 'Stop voice input' : 'Start voice input'}
          >
            <WorkspaceIcon kind="voice" />
          </button>
          <button
            type="submit"
            disabled={isSending || !composerValue.trim() || (isDocumentModeEnabled && !hasSelectedDocuments)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#3559d8] text-white shadow-[0_14px_28px_-18px_rgba(53,89,216,0.72)] transition hover:translate-y-[-1px] hover:bg-[#2848b8] disabled:cursor-not-allowed disabled:bg-[#c3cedd] disabled:text-white/70 disabled:shadow-none disabled:hover:translate-y-0"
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
    openMobileSidebar,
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
  const [documents, setDocuments] = useState([])
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(false)
  const [isUploadingDocument, setIsUploadingDocument] = useState(false)
  // Each conversation keeps its own selected document list for Document Mode.
  const [selectedDocumentIdsByConversation, setSelectedDocumentIdsByConversation] = useState({})
  const [conversationTitle, setConversationTitle] = useState('Chat')
  const [conversationSubtitle, setConversationSubtitle] = useState('Select a conversation from the sidebar.')
  const [messages, setMessages] = useState([])
  const chatMessagesRef = useRef(null)
  const fileInputRef = useRef(null)
  const documentPickerRef = useRef(null)
  const documentChipRef = useRef(null)
  const lastScrollTriggerRef = useRef('')
  const shouldAutoScrollRef = useRef(true)
  const forceAutoScrollRef = useRef(false)
  const [isDocumentPickerOpen, setIsDocumentPickerOpen] = useState(false)

  // Keep document selections scoped per conversation so switching chats feels consistent.
  const selectedDocumentIds = useMemo(() => {
    if (!activeConversationId) {
      return []
    }

    return selectedDocumentIdsByConversation[activeConversationId] || []
  }, [activeConversationId, selectedDocumentIdsByConversation])
  const selectedDocuments = useMemo(
    () => documents.filter((document) => selectedDocumentIds.includes(document.id)),
    [documents, selectedDocumentIds],
  )
  const selectedDocumentSummary = useMemo(() => getSelectedDocumentSummary(selectedDocuments), [selectedDocuments])
  const selectedDocumentBadge = selectedDocuments[0]?.name || selectedDocumentSummary
  const isUsingDocumentSearch = documentMode && selectedDocumentIds.length > 0
  const typingLabel = isUsingDocumentSearch ? 'Searching selected documents...' : 'Dhiti is thinking...'
  const helpButton = (
    <button
      type="button"
      className="fixed bottom-4 right-4 z-30 grid h-11 w-11 place-items-center rounded-full border border-[#dfe4ea] bg-white text-[#5d6b7d] shadow-[0_12px_24px_-18px_rgba(22,28,38,0.28)] transition hover:border-[#c7d6f5] hover:text-[#3559d8]"
      aria-label="Help"
    >
      <span className="text-[1rem] leading-none">?</span>
    </button>
  )

  const selectedDocumentControl = (
    <div className="relative">
      {documents.length > 0 ? (
        <button
          ref={documentChipRef}
          type="button"
          onClick={() => setIsDocumentPickerOpen((current) => !current)}
          className={`inline-flex max-w-[48vw] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium ${
            selectedDocuments.length > 0
              ? 'border-[#c7d6f5] bg-[#f3f7ff] text-[#3559d8]'
              : 'border-[#e2e7ef] bg-white text-[#7a8798]'
          }`}
          aria-expanded={isDocumentPickerOpen}
          aria-label="Select documents"
        >
          <WorkspaceIcon kind="doc" className={`h-3.5 w-3.5 ${selectedDocuments.length > 0 ? '' : 'text-[#7a8798]'}`} />
          <span className="truncate">{selectedDocuments.length > 0 ? selectedDocumentBadge : 'Select document'}</span>
        </button>
      ) : null}

      {isDocumentPickerOpen && documents.length > 0 ? (
        <div
          ref={documentPickerRef}
          className="absolute left-0 top-[calc(100%+10px)] z-30 w-[280px] overflow-hidden rounded-[18px] border border-[#e4e8ef] bg-white p-2 shadow-[0_18px_42px_-26px_rgba(19,30,52,0.24)]"
        >
          <div className="px-2 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f98a6]">Documents</p>
            <p className="mt-1 text-xs text-[#687689]">Select one or more documents for grounded answers.</p>
          </div>
          <div className="max-h-56 overflow-y-auto pr-1 app-scrollbar">
            {documents.map((document) => {
              const isSelected = selectedDocumentIds.includes(document.id)
              return (
                <button
                  key={document.id}
                  type="button"
                  onClick={() => toggleSelectedDocument(document.id)}
                  className={`flex w-full items-center gap-2 rounded-[14px] px-3 py-2 text-left transition ${
                    isSelected ? 'bg-[#f3f7ff] text-[#244184]' : 'text-[#314055] hover:bg-[#f8fbff]'
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-semibold ${
                      isSelected ? 'border-[#bfd0f4] bg-white text-[#3559d8]' : 'border-[#e3e7ee] bg-white text-[#708094]'
                    }`}
                  >
                    {document.fileType.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{document.name}</span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-[0.14em] text-[#8f9aaa]">{document.fileType}</span>
                  </span>
                  <span
                    className={`ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                      isSelected ? 'border-[#3559d8] bg-[#3559d8] text-white' : 'border-[#d9e2ec] bg-white text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setIsDocumentPickerOpen(false)
              navigate('/documents')
            }}
            className="mt-2 flex w-full items-center justify-center rounded-[14px] border border-[#e2e7ef] bg-white px-3 py-2 text-xs font-semibold text-[#556274] transition hover:border-[#cad4e3] hover:bg-[#fbfcfe]"
          >
            Open Documents
          </button>
        </div>
      ) : null}
    </div>
  )

  useEffect(() => {
    if (!isDocumentPickerOpen) {
      return undefined
    }

    const handlePointerDown = (event) => {
      const target = event.target
      const clickedInChip = documentChipRef.current && documentChipRef.current.contains(target)
      const clickedInMenu = documentPickerRef.current && documentPickerRef.current.contains(target)

      if (!clickedInChip && !clickedInMenu) {
        setIsDocumentPickerOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsDocumentPickerOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDocumentPickerOpen])

  const loadDocuments = useCallback(async () => {
    setIsDocumentsLoading(true)

    try {
      const response = await apiClient.get('/documents')
      const payload = Array.isArray(response.data) ? response.data : []
      const normalizedDocuments = payload.map(normalizeChatDocument)
      const validDocumentIds = new Set(normalizedDocuments.map((document) => document.id))

      setDocuments(normalizedDocuments)
      setSelectedDocumentIdsByConversation((current) => {
        const nextEntries = Object.entries(current).map(([conversationId, documentIds]) => [
          conversationId,
          documentIds.filter((documentId) => validDocumentIds.has(documentId)),
        ])

        return Object.fromEntries(nextEntries)
      })
    } catch (error) {
      setSubmitError((current) => current || getApiErrorMessage(error, 'Unable to load your uploaded documents.'))
    } finally {
      setIsDocumentsLoading(false)
    }
  }, [])

  const setSelectedDocumentsForConversation = useCallback((conversationId, updater) => {
    if (!conversationId) {
      return
    }

    setSelectedDocumentIdsByConversation((current) => {
      const previousIds = current[conversationId] || []
      const nextIds = typeof updater === 'function' ? updater(previousIds) : updater

      return {
        ...current,
        [conversationId]: Array.from(new Set(nextIds.filter(Boolean))),
      }
    })
  }, [])

  const toggleSelectedDocument = useCallback(
    (documentId) => {
      if (!activeConversationId) {
        return
      }

      setSelectedDocumentsForConversation(activeConversationId, (current) => {
        if (current.includes(documentId)) {
          return current.filter((id) => id !== documentId)
        }

        return [...current, documentId]
      })
    },
    [activeConversationId, setSelectedDocumentsForConversation],
  )

  const triggerDocumentUpload = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleDocumentUpload = useCallback(
    async (event) => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (!file) {
        return
      }

      setIsUploadingDocument(true)
      setSubmitError('')

      try {
        const formData = new FormData()
        formData.append('file', file)
        const response = await apiClient.post('/documents/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        const uploadedDocumentId = response.data?.document_id
        await loadDocuments()

        if (documentMode && activeConversationId && uploadedDocumentId) {
          setSelectedDocumentsForConversation(activeConversationId, (current) => [uploadedDocumentId, ...current])
        }
      } catch (error) {
        setSubmitError(getApiErrorMessage(error, 'Unable to upload the selected document.'))
      } finally {
        setIsUploadingDocument(false)
      }
    },
    [activeConversationId, documentMode, loadDocuments, setSelectedDocumentsForConversation],
  )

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
        console.log(`[Document Mode] enabled=${Boolean(conversation.document_mode)}`)
        console.log(
          `[Document Mode] selected_document_ids=${JSON.stringify(selectedDocumentIdsByConversation[conversationId] || [])}`,
        )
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
    [selectedDocumentIdsByConversation, setConversationPreview],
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
    const timeoutId = window.setTimeout(() => {
      loadDocuments()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [loadDocuments])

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
    // Stop auto-scrolling if the user moved up to read older messages.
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

    if (documentMode && selectedDocumentIds.length === 0) {
      setSubmitError('Select a document first, then ask your question in Document Mode.')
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
      console.log(`[Chat Payload] document_mode=${documentMode}`)
      console.log(`[Chat Payload] document_ids=${JSON.stringify(documentMode ? selectedDocumentIds : [])}`)
      await apiClient.post('/chat/complete', {
        conversation_id: conversationId,
        message: content,
        document_mode: documentMode,
        document_ids: documentMode ? selectedDocumentIds : [],
      })
      logFrontendPerf('chat_response_received', performance.now() - frontendRequestStartedAt, 'path=/chat/complete')

      const conversationRefreshStartedAt = performance.now()
      await loadConversation(conversationId, { showLoader: false })
      logFrontendPerf(
        'post_chat_load_conversation',
        performance.now() - conversationRefreshStartedAt,
        `path=/conversations/${conversationId}`,
      )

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
    console.log(`[Document Mode] enabled=${nextValue}`)
    console.log(`[Document Mode] selected_document_ids=${JSON.stringify(selectedDocumentIds)}`)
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
      isDocumentModeEnabled={documentMode}
      hasSelectedDocuments={selectedDocumentIds.length > 0}
      onComposerChange={setComposerValue}
      onSubmit={submitMessage}
      onToggleVoice={() => setIsVoiceActive((current) => !current)}
      onUpload={() => (activeConversationId ? triggerDocumentUpload() : navigate('/documents'))}
      onOpenDocuments={() => navigate('/documents')}
    />
  )

  if (isMessagesLoading || isConversationsLoading) {
    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#f8f8f6]">
        <div className="flex-1 overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex h-full w-full max-w-[860px] flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#e7ebf0] pb-3">
              <div>
                <p className="text-[13px] font-semibold tracking-[-0.02em] text-[#16202d]">Loading conversation</p>
                <p className="mt-1 text-[11px] text-[#7e8897]">Preparing the latest messages and document context.</p>
              </div>
              <span className="rounded-full border border-[#e3ebf6] bg-[#f8fbff] px-2.5 py-1 text-[10.5px] font-semibold text-[#4a5f7b]">
                Loading
              </span>
            </div>
            <div className="space-y-4 pb-2">
              <SkeletonMessage role="assistant" lines={3} />
              <SkeletonMessage role="user" lines={2} />
              <SkeletonMessage role="assistant" lines={4} />
            </div>
          </div>
        </div>
        <div className="flex-none border-t border-[#e7ebf0] bg-[#f8f8f6]/92 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[860px]">
            <div className="rounded-[20px] border border-[#e2e7ee] bg-white/96 px-3 py-2.5 shadow-[0_14px_36px_-28px_rgba(22,28,38,0.12)]">
              <div className="space-y-2">
                <div className="chat-skeleton h-4 w-32 rounded-full" />
                <div className="chat-skeleton h-4 w-3/4 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#f8f8f6]">
        <div className="sticky top-0 z-20 border-b border-[#e7ebf0] bg-[#f8f8f6]/92 backdrop-blur">
          <div className="flex w-full items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={openMobileSidebar}
                className="inline-flex rounded-full border border-[#e1e6ed] bg-white p-1.5 text-[#5f6c7d] transition hover:border-[#cad4e3] hover:bg-[#fbfcfe] md:hidden"
                aria-label="Open sidebar"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
              {selectedDocumentControl}
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border border-[#dfe6ef] bg-[#f8fbff] px-2.5 py-1 text-[10.5px] font-semibold text-[#4a5f7b]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                Ready
              </span>
              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e7ef] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#556274] transition hover:border-[#cad4e3] hover:bg-[#fbfcfe]"
              >
                <WorkspaceIcon kind="doc" className="h-3.5 w-3.5" />
                Documents
              </button>
              <button
                type="button"
                onClick={toggleDocumentMode}
                disabled={!activeConversationId || isUpdatingDocumentMode}
                className="disabled:cursor-not-allowed disabled:opacity-60"
                aria-pressed={documentMode}
              >
                <DocumentModePill enabled={documentMode} isBusy={isUpdatingDocumentMode} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden px-4 py-3 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="mx-auto flex h-full w-full max-w-[900px] flex-col items-center justify-center"
          >
            <div className="mx-auto max-w-[640px] text-center">
              <span
                className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#3559d8] text-[1.2rem] font-semibold text-white shadow-[0_14px_28px_-18px_rgba(53,89,216,0.46)]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                D
              </span>
              <h2
                className="mt-5 text-[1.8rem] font-semibold tracking-[-0.04em] text-[#16202d] sm:text-[2.45rem]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Ask Dhiti anything from your documents.
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-[14px] leading-6 text-[#5d697a]">
                Upload a document, enable Document Mode, and get grounded answers with evidence.
              </p>
            </div>

            <div className="mx-auto mt-7 grid w-full max-w-[560px] gap-2.5 sm:grid-cols-2">
              {suggestedActions.map((action, index) => (
                <motion.button
                  key={action.title}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * index + 0.08, duration: 0.28 }}
                  onClick={() => handleSuggestedAction(action)}
                  className="group flex items-start gap-2.5 rounded-[14px] border border-[#e4e8ee] bg-white/84 px-3.5 py-3 text-left transition hover:-translate-y-0.5 hover:border-[#cad4e3] hover:bg-white"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[12px] bg-[#f4f7fb] text-[#3559d8] transition group-hover:bg-[#edf3ff] group-hover:text-[#2848b8]">
                    <WorkspaceIcon kind={action.icon} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold leading-5 text-[#1f2d3d]">{action.title}</span>
                    <span className="mt-1 block text-[11px] leading-5 text-[#6d7888]">{action.description}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="flex-none border-t border-[#e7ebf0] bg-[#f8f8f6]/92 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[860px] space-y-2.5">
            {composer}
            <p className="text-center text-[11px] font-medium leading-5 text-[#8c97a4]">
              Dhiti grounds answers in your documents. Always verify important details.
            </p>
            {submitError ? (
              <p className="rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{submitError}</p>
            ) : null}
            {messagesError ? (
              <p className="rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{messagesError}</p>
            ) : null}
          </div>
        </div>

        {helpButton}

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={handleDocumentUpload}
        />
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#f8f8f6]">
      <div className="sticky top-0 z-20 border-b border-[#e7ebf0] bg-[#f8f8f6]/92 backdrop-blur">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={openMobileSidebar}
              className="inline-flex rounded-full border border-[#e1e6ed] bg-white p-2 text-[#5f6c7d] transition hover:border-[#cad4e3] hover:bg-[#fbfcfe] md:hidden"
              aria-label="Open sidebar"
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            {selectedDocumentControl}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-[#dfe6ef] bg-[#f8fbff] px-2.5 py-1 text-[11px] font-semibold text-[#4a5f7b]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
              Ready
            </span>
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e7ef] bg-white px-3 py-1.5 text-xs font-semibold text-[#556274] transition hover:border-[#cad4e3] hover:bg-[#fbfcfe]"
            >
              <WorkspaceIcon kind="doc" className="h-3.5 w-3.5" />
              Documents
            </button>
            <button
              type="button"
              onClick={toggleDocumentMode}
              disabled={!activeConversationId || isUpdatingDocumentMode}
              className="disabled:cursor-not-allowed disabled:opacity-60"
              aria-pressed={documentMode}
            >
              <DocumentModePill enabled={documentMode} isBusy={isUpdatingDocumentMode} />
            </button>
          </div>
        </div>
      </div>

      <div ref={chatMessagesRef} onScroll={handleMessagesScroll} className="flex-1 min-h-0 overflow-y-auto px-4 py-6 app-scrollbar sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[860px]">
          {messagesError ? (
            <div className="mb-4 rounded-2xl border border-[#f8bfd7] bg-[#fff4f8] px-4 py-3 text-sm text-[#a63768]">{messagesError}</div>
          ) : null}
          <div className="space-y-6 pb-4">
            {messages.map((message) =>
              message.role === 'user' ? (
                <UserMessageBubble key={message.id} content={message.content} timestamp={message.timestampLabel} />
              ) : (
                <AiMessageBubble key={message.id} content={message.content} timestamp={message.timestampLabel} />
              ),
            )}
            {isSending ? <TypingIndicator label={typingLabel} /> : null}
          </div>
        </div>
      </div>

      <div className="flex-none border-t border-[#e7ebf0] bg-[#f8f8f6]/92 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[860px] space-y-3">
          {composer}
          <p className="text-center text-[11px] font-medium leading-5 text-[#8c97a4]">
            Dhiti grounds answers in your documents. Always verify important details.
          </p>
          {submitError ? (
            <p className="rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{submitError}</p>
          ) : null}
        </div>
      </div>

      {helpButton}

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        className="hidden"
        onChange={handleDocumentUpload}
      />
    </div>
  )
}
