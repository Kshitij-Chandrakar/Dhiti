import {
  Brain,
  BriefcaseBusiness,
  Download,
  GraduationCap,
  Heart,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import { apiClient } from '../lib/apiClient'
import { getApiErrorMessage } from '../lib/uiHelpers'

const CATEGORY_OPTIONS = [
  { value: 'identity', label: 'Identity', icon: UserRound },
  { value: 'preference', label: 'Preference', icon: Heart },
  { value: 'goal', label: 'Goal', icon: Target },
  { value: 'education', label: 'Education', icon: GraduationCap },
  { value: 'occupation', label: 'Occupation', icon: BriefcaseBusiness },
  { value: 'location', label: 'Location', icon: MapPin },
  { value: 'relationship', label: 'Relationship', icon: UsersRound },
  { value: 'custom', label: 'Custom', icon: Sparkles },
]

const FILTER_OPTIONS = [{ value: 'all', label: 'All' }, ...CATEGORY_OPTIONS.map(({ value, label }) => ({ value, label }))]

const DEFAULT_MEMORY_FORM = {
  content: '',
  memory_type: 'custom',
  importance_score: 0.5,
}

function categoryLabel(value) {
  return CATEGORY_OPTIONS.find((option) => option.value === value)?.label || 'Custom'
}

function categoryIcon(value) {
  return CATEGORY_OPTIONS.find((option) => option.value === value)?.icon || Sparkles
}

function normalizeMemory(memory) {
  return {
    id: memory.id || memory.memory_id,
    content: memory.content || '',
    memoryType: memory.memory_type || 'custom',
    importanceScore: Number(memory.importance_score ?? 0),
    createdAt: memory.created_at || '',
  }
}

function formatCreatedDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Recently'
  }

  return date.toLocaleDateString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatImportance(value) {
  if (!Number.isFinite(value)) {
    return '0.00'
  }
  return value.toFixed(2)
}

function Toast({ message, tone }) {
  if (!message) {
    return null
  }

  const toneClass =
    tone === 'error'
      ? 'border-[#ead9d4] bg-[#fff7f5] text-[#a45454]'
      : 'border-[#d7e1f4] bg-white text-[#3559d8]'

  return (
    <div className={`fixed bottom-5 right-5 z-50 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-[0_18px_40px_-30px_rgba(22,28,38,0.22)] ${toneClass}`}>
      {message}
    </div>
  )
}

function MemoryModal({ mode, form, isSaving, onClose, onSubmit, onChange }) {
  if (!mode) {
    return null
  }

  const title = mode === 'edit' ? 'Edit memory' : 'Add memory'
  const submitLabel = mode === 'edit' ? 'Save Changes' : 'Add Memory'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2937]/14 px-4 backdrop-blur-[3px]">
      <div className="w-full max-w-[520px] rounded-[1.5rem] border border-[#e6e0d6] bg-[#fffdfa] p-5 shadow-[0_24px_52px_-34px_rgba(22,28,38,0.22)]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-[#16202d]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#e6e0d6] text-[#6b7786] transition hover:bg-[#f8fafc]"
            aria-label="Close memory modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a95a3]">Category</span>
            <select
              value={form.memory_type}
              onChange={(event) => onChange({ memory_type: event.target.value })}
              className="mt-2 w-full rounded-2xl border border-[#e6e0d6] bg-white px-3 py-3 text-sm font-medium text-[#253042] outline-none transition focus:border-[#bfd0f4] focus:ring-4 focus:ring-[#3559d8]/12"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a95a3]">Memory Content</span>
            <textarea
              value={form.content}
              onChange={(event) => onChange({ content: event.target.value })}
              rows={4}
              className="mt-2 w-full resize-none rounded-2xl border border-[#e6e0d6] bg-white px-3 py-3 text-sm font-medium leading-6 text-[#253042] outline-none transition focus:border-[#bfd0f4] focus:ring-4 focus:ring-[#3559d8]/12"
              required
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a95a3]">Importance Score</span>
            <input
              type="number"
              min="0"
              max="1"
              step="0.05"
              value={form.importance_score}
              onChange={(event) => onChange({ importance_score: Number(event.target.value) })}
              className="mt-2 w-full rounded-2xl border border-[#e6e0d6] bg-white px-3 py-3 text-sm font-medium text-[#253042] outline-none transition focus:border-[#bfd0f4] focus:ring-4 focus:ring-[#3559d8]/12"
              required
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-[#e6e0d6] bg-white px-4 py-2.5 text-sm font-semibold text-[#667281] transition hover:border-[#d7e1f4] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3559d8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2848b8] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {isSaving ? 'Saving...' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DeleteModal({ memory, isDeleting, onClose, onConfirm }) {
  if (!memory) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2937]/14 px-4 backdrop-blur-[3px]">
      <div className="w-full max-w-[420px] rounded-[1.5rem] border border-[#e6e0d6] bg-[#fffdfa] p-6 shadow-[0_24px_52px_-34px_rgba(22,28,38,0.22)]">
        <h2 className="text-xl font-semibold tracking-tight text-[#16202d]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Delete this memory?</h2>
        <p className="mt-2 text-sm leading-6 text-[#667281]">This action cannot be undone.</p>
        <div className="mt-4 rounded-2xl border border-[#ece4dd] bg-[#fbfaf7] px-3 py-3 text-sm font-medium text-[#4f5d6c]">
          {memory.content}
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-[#e6e0d6] bg-white px-4 py-2.5 text-sm font-semibold text-[#667281] transition hover:border-[#d7e1f4] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#b86a6a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a45454] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

function SettingsTabs() {
  const tabs = [
    { to: '/settings', label: 'Account' },
    { to: '/settings/appearance', label: 'Appearance' },
    { to: '/settings/memory', label: 'Memory' },
  ]

  return (
    <nav className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === '/settings'}
          className={({ isActive }) =>
            `rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? 'border-[#d7e1f4] bg-[#eef3ff] text-[#3559d8]'
                : 'border-[#e6e0d6] bg-white text-[#667281] hover:border-[#d7e1f4] hover:bg-[#f8fafc]'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}

function PlaceholderSettings({ title, subtitle }) {
  return (
    <section className="rounded-3xl border border-[#e6e0d6] bg-[#fffdfa] p-5 shadow-[0_18px_40px_-34px_rgba(22,28,38,0.18)]">
      <SettingsTabs />
      <div className="mt-6 rounded-2xl border border-[#ece7de] bg-[#fbfaf7] p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a95a3]">Workspace Settings</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#16202d]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#667281]">{subtitle}</p>
      </div>
    </section>
  )
}

function OverviewCard({ label, value, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-[#e6e0d6] bg-[#fffdfa] p-4 shadow-[0_16px_34px_-30px_rgba(22,28,38,0.16)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a95a3]">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#16202d]">{value}</p>
        </div>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eef3ff] text-[#3559d8]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}

function MemorySkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={`memory-stat-loading-${index + 1}`} className="h-28 animate-pulse rounded-2xl border border-[#ebe5da] bg-[#fffdfa]" />
        ))}
      </div>
      <div className="space-y-2 rounded-2xl border border-[#e6e0d6] bg-[#fffdfa] p-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={`memory-row-loading-${index + 1}`} className="h-14 animate-pulse rounded-xl bg-[#f7f8fa]" />
        ))}
      </div>
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d7e1f4] bg-[#fbfaf7] px-4 py-10 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-[#3559d8] shadow-[0_14px_28px_-24px_rgba(22,28,38,0.18)]">
        <Brain className="h-8 w-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#16202d]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>No memories yet</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#667281]">
        Dhiti will automatically remember important details from your conversations.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#3559d8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2848b8]"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add Memory
      </button>
    </div>
  )
}

function MemoryActions({ memory, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onEdit(memory)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#d7e1f4] bg-white text-[#3559d8] transition hover:bg-[#eef3ff]"
        aria-label={`Edit memory ${memory.content}`}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(memory)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ead9d4] bg-[#fff7f5] text-[#a45454] transition hover:bg-white"
        aria-label={`Delete memory ${memory.content}`}
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

function MemoryTable({ memories, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e6e0d6] bg-[#fffdfa] shadow-[0_16px_34px_-30px_rgba(22,28,38,0.16)]">
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-[#ece7de]">
          <thead className="bg-[#f8f6f1]">
            <tr>
              {['Category', 'Memory', 'Importance Score', 'Created Date', 'Actions'].map((column) => (
                <th key={column} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#8a95a3]">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece7de]">
            {memories.map((memory) => {
              const Icon = categoryIcon(memory.memoryType)
              return (
                <tr key={memory.id} className="transition hover:bg-[#f8fafc]">
                  <td className="whitespace-nowrap px-4 py-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#d7e1f4] bg-[#eef3ff] px-3 py-1 text-xs font-semibold text-[#3559d8]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {categoryLabel(memory.memoryType)}
                    </span>
                  </td>
                  <td className="max-w-[520px] px-4 py-4 text-sm font-medium leading-6 text-[#253042]">
                    {memory.content}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-[#4f5d6c]">
                    {formatImportance(memory.importanceScore)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-[#667281]">
                    {formatCreatedDate(memory.createdAt)}
                  </td>
                  <td className="px-4 py-4">
                    <MemoryActions memory={memory} onEdit={onEdit} onDelete={onDelete} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 lg:hidden">
        {memories.map((memory) => {
          const Icon = categoryIcon(memory.memoryType)
          return (
            <article key={memory.id} className="rounded-2xl border border-[#e6e0d6] bg-[#fffdfa] p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d7e1f4] bg-[#eef3ff] px-3 py-1 text-xs font-semibold text-[#3559d8]">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {categoryLabel(memory.memoryType)}
                </span>
                <MemoryActions memory={memory} onEdit={onEdit} onDelete={onDelete} />
              </div>
              <p className="mt-3 text-sm font-medium leading-6 text-[#253042]">{memory.content}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-[#667281]">
                <span className="rounded-full bg-[#f7f8fa] px-2.5 py-1">Score {formatImportance(memory.importanceScore)}</span>
                <span className="rounded-full bg-[#f7f8fa] px-2.5 py-1">{formatCreatedDate(memory.createdAt)}</span>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function MemorySettings() {
  const [memories, setMemories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [modalMode, setModalMode] = useState('')
  const [editingMemoryId, setEditingMemoryId] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(DEFAULT_MEMORY_FORM)
  const [toast, setToast] = useState({ message: '', tone: 'success' })

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone })
  }, [])

  useEffect(() => {
    if (!toast.message) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setToast({ message: '', tone: 'success' })
    }, 2600)

    return () => window.clearTimeout(timeoutId)
  }, [toast.message])

  const loadMemories = useCallback(async () => {
    setIsLoading(true)
    try {
      // Load the user's structured memories for the settings page table.
      const response = await apiClient.get('/memory')
      const payload = Array.isArray(response.data) ? response.data : []
      setMemories(payload.map(normalizeMemory))
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to load memories'), 'error')
    } finally {
      setIsLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadMemories()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [loadMemories])

  const overview = useMemo(() => {
    const countByType = memories.reduce((accumulator, memory) => {
      accumulator[memory.memoryType] = (accumulator[memory.memoryType] || 0) + 1
      return accumulator
    }, {})

    return {
      total: memories.length,
      identity: countByType.identity || 0,
      goals: countByType.goal || 0,
      preferences: countByType.preference || 0,
      educationOccupation: (countByType.education || 0) + (countByType.occupation || 0),
    }
  }, [memories])

  const filteredMemories = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()
    return memories.filter((memory) => {
      const matchesSearch = !normalizedSearch || memory.content.toLowerCase().includes(normalizedSearch)
      const matchesCategory = categoryFilter === 'all' || memory.memoryType === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [categoryFilter, memories, searchTerm])

  const openAddModal = () => {
    setEditingMemoryId('')
    setForm(DEFAULT_MEMORY_FORM)
    setModalMode('add')
  }

  const openEditModal = (memory) => {
    setEditingMemoryId(memory.id)
    setForm({
      content: memory.content,
      memory_type: memory.memoryType,
      importance_score: memory.importanceScore,
    })
    setModalMode('edit')
  }

  const closeMemoryModal = () => {
    if (isSaving) {
      return
    }
    setModalMode('')
    setEditingMemoryId('')
    setForm(DEFAULT_MEMORY_FORM)
  }

  const updateForm = (patch) => {
    setForm((current) => ({ ...current, ...patch }))
  }

  const handleSubmitMemory = async (event) => {
    event.preventDefault()
    const trimmedContent = form.content.trim()
    if (!trimmedContent) {
      return
    }

    const payload = {
      content: trimmedContent,
      memory_type: form.memory_type,
      importance_score: Math.min(1, Math.max(0, Number(form.importance_score))),
    }

    setIsSaving(true)
    try {
      if (modalMode === 'edit') {
        const response = await apiClient.patch(`/memory/${editingMemoryId}`, payload)
        const updated = normalizeMemory(response.data)
        setMemories((current) => current.map((memory) => (memory.id === updated.id ? updated : memory)))
        showToast('Memory updated successfully')
      } else {
        const response = await apiClient.post('/memory', payload)
        const created = normalizeMemory(response.data)
        setMemories((current) => [created, ...current])
        showToast('Memory created successfully')
      }
      setModalMode('')
      setEditingMemoryId('')
      setForm(DEFAULT_MEMORY_FORM)
    } catch (error) {
      showToast(getApiErrorMessage(error, modalMode === 'edit' ? 'Failed to update memory' : 'Failed to create memory'), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return
    }

    setIsDeleting(true)
    try {
      await apiClient.delete(`/memory/${deleteTarget.id}`)
      setMemories((current) => current.filter((memory) => memory.id !== deleteTarget.id))
      setDeleteTarget(null)
      showToast('Memory deleted successfully')
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to delete memory'), 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleExportMemories = () => {
    // Export what is currently loaded in the table as a simple JSON file.
    const blob = new Blob([JSON.stringify(memories, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'dhiti-memories.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const hasNoMemories = !isLoading && memories.length === 0
  const hasNoFilteredResults = !isLoading && memories.length > 0 && filteredMemories.length === 0

  return (
    <section className="rounded-3xl border border-[#e6e0d6] bg-[#fffdfa] p-5 shadow-[0_18px_40px_-34px_rgba(22,28,38,0.18)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SettingsTabs />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportMemories}
            disabled={memories.length === 0}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#e6e0d6] bg-white px-4 py-2 text-sm font-semibold text-[#4f5d6c] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Memories
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#3559d8] bg-[#3559d8] px-4 py-2 text-sm font-semibold text-white transition hover:border-[#2848b8] hover:bg-[#2848b8]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Memory
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a95a3]">Settings</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#16202d]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Memory Management</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667281]">
            Review, edit, and remove information Dhiti remembers about you.
          </p>
        </div>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <MemorySkeleton />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <OverviewCard label="Total Memories" value={overview.total} icon={Brain} />
              <OverviewCard label="Identity Memories" value={overview.identity} icon={UserRound} />
              <OverviewCard label="Goals" value={overview.goals} icon={Target} />
              <OverviewCard label="Preferences" value={overview.preferences} icon={Heart} />
              <OverviewCard label="Education / Occupation" value={overview.educationOccupation} icon={GraduationCap} />
            </div>

            {hasNoMemories ? (
              <EmptyState onAdd={openAddModal} />
            ) : (
              <>
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <label className="relative block">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a95a3]" aria-hidden="true" />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Search memories..."
                      className="h-12 w-full rounded-2xl border border-[#e6e0d6] bg-white pl-10 pr-3 text-sm font-medium text-[#253042] outline-none transition placeholder:text-[#8a95a3] focus:border-[#bfd0f4] focus:ring-4 focus:ring-[#3559d8]/12"
                    />
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="h-12 rounded-2xl border border-[#e6e0d6] bg-white px-3 text-sm font-semibold text-[#4f5d6c] outline-none transition focus:border-[#bfd0f4] focus:ring-4 focus:ring-[#3559d8]/12"
                  >
                    {FILTER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {hasNoFilteredResults ? (
                  <div className="rounded-2xl border border-[#ece7de] bg-[#fbfaf7] px-4 py-8 text-center text-sm font-medium text-[#667281]">
                    No memories match your search.
                  </div>
                ) : (
                  <MemoryTable memories={filteredMemories} onEdit={openEditModal} onDelete={setDeleteTarget} />
                )}
              </>
            )}
          </div>
        )}
      </div>

      <MemoryModal
        mode={modalMode}
        form={form}
        isSaving={isSaving}
        onClose={closeMemoryModal}
        onSubmit={handleSubmitMemory}
        onChange={updateForm}
      />
      <DeleteModal
        memory={deleteTarget}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) {
            setDeleteTarget(null)
          }
        }}
        onConfirm={handleConfirmDelete}
      />
      <Toast message={toast.message} tone={toast.tone} />
    </section>
  )
}

export function SettingsPage() {
  const location = useLocation()

  let content = (
    <PlaceholderSettings
      title="Account"
      subtitle="Account preferences and profile controls will live here as Dhiti grows."
    />
  )

  if (location.pathname === '/settings/appearance') {
    content = (
      <PlaceholderSettings
        title="Appearance"
        subtitle="Theme and display preferences will live here as Dhiti grows."
      />
    )
  }

  if (location.pathname === '/settings/memory') {
    content = <MemorySettings />
  }

  return (
    <div className="h-full overflow-y-auto bg-[#f8f8f6] px-4 py-5 sm:px-6 app-scrollbar">
      {content}
    </div>
  )
}
