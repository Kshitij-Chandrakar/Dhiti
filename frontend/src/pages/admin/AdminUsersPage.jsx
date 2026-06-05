import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  UserX,
  X,
} from 'lucide-react'

import {
  deleteAdminUser,
  disableAdminUser,
  enableAdminUser,
  fetchAdminUsers,
  formatDate,
  formatFullNumber,
  getInitials,
  getUserCreatedAt,
} from '../../lib/adminApi'

const pageSize = 8

function getUserDate(user) {
  return getUserCreatedAt(user)
}

function compareValues(first, second, direction) {
  if (first < second) return direction === 'asc' ? -1 : 1
  if (first > second) return direction === 'asc' ? 1 : -1
  return 0
}

function RoleBadge({ role }) {
  const isAdmin = role === 'admin'
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${isAdmin ? 'bg-[#F4F0FF] text-[#7C3AED]' : 'bg-[#F3F4F6] text-[#374151]'}`}>
      {isAdmin ? 'Admin' : 'User'}
    </span>
  )
}

function StatusBadge({ isActive }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-semibold ${isActive ? 'text-[#15803D]' : 'text-[#DC2626]'}`}>
      <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-[#22C55E]' : 'bg-[#EF4444]'}`} />
      {isActive ? 'Active' : 'Disabled'}
    </span>
  )
}

function SelectControl({ label, value, onChange, children }) {
  return (
    <label className="relative flex h-12 min-w-[168px] items-center rounded-[18px] border border-[#E5E7EB] bg-white px-4 shadow-sm transition focus-within:ring-4 focus-within:ring-[#8B5CF6]/15">
      <span className="mr-3 text-xs font-black uppercase tracking-[0.12em] text-[#6B7280]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full appearance-none bg-transparent pr-8 text-sm font-semibold text-[#111827] outline-none"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 h-4 w-4 text-[#6B7280]" aria-hidden="true" />
    </label>
  )
}

function TableSkeleton() {
  return (
    <div className="rounded-[28px] border border-white bg-white p-5 shadow-[0_24px_70px_-54px_rgba(17,24,39,0.44)]">
      <div className="h-10 w-56 animate-pulse rounded-2xl bg-[#F3F4F6]" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-2xl bg-[#F8FAFC]" />
        ))}
      </div>
    </div>
  )
}

function ErrorState({ onRetry }) {
  return (
    <div className="rounded-[28px] border border-[#FEE2E2] bg-white p-10 text-center shadow-sm">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FEF2F2] text-[#EF4444]">
        <CircleAlert className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold text-[#111827]">Unable to load users</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#6B7280]">
        The users API did not respond. Check your admin session and retry.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#111827] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1F2937] focus:outline-none focus:ring-4 focus:ring-[#111827]/15"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Retry
      </button>
    </div>
  )
}

function Toast({ message, tone, onClose }) {
  if (!message) return null

  const isError = tone === 'error'
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      className="fixed bottom-5 right-5 z-50 max-w-sm rounded-[20px] border bg-white p-4 shadow-[0_26px_80px_-48px_rgba(17,24,39,0.55)]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <span className={`grid h-9 w-9 place-items-center rounded-2xl ${isError ? 'bg-[#FEF2F2] text-[#EF4444]' : 'bg-[#F0FDF4] text-[#22C55E]'}`}>
          {isError ? <CircleAlert className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
        </span>
        <p className="min-w-0 flex-1 text-sm font-semibold leading-6 text-[#111827]">{message}</p>
        <button type="button" onClick={onClose} className="rounded-lg p-1 text-[#6B7280] transition hover:bg-[#F3F4F6]" aria-label="Dismiss notification">
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  )
}

export function AdminUsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'email', direction: 'asc' })
  const [page, setPage] = useState(1)
  const [pendingDeleteUser, setPendingDeleteUser] = useState(null)
  const [toast, setToast] = useState({ message: '', tone: 'success' })

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: fetchAdminUsers,
  })

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone })
    window.setTimeout(() => setToast({ message: '', tone }), 2800)
  }

  const invalidateAdminData = () => {
    // These screens share the same admin data, so refresh all related queries together.
    queryClient.invalidateQueries({ queryKey: ['admin-users'] })
    queryClient.invalidateQueries({ queryKey: ['admin-summary'] })
    queryClient.invalidateQueries({ queryKey: ['admin-recent-users'] })
  }

  const enableMutation = useMutation({
    mutationFn: enableAdminUser,
    onSuccess: () => {
      showToast('User enabled successfully.')
      invalidateAdminData()
    },
    onError: () => showToast('Failed to enable user.', 'error'),
  })

  const disableMutation = useMutation({
    mutationFn: disableAdminUser,
    onSuccess: () => {
      showToast('User disabled successfully.')
      invalidateAdminData()
    },
    onError: () => showToast('Failed to disable user.', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: () => {
      setPendingDeleteUser(null)
      showToast('User deleted successfully.')
      invalidateAdminData()
    },
    onError: () => showToast('Failed to delete user.', 'error'),
  })

  const users = useMemo(() => (Array.isArray(usersQuery.data) ? usersQuery.data : []), [usersQuery.data])

  const filteredUsers = useMemo(() => {
    const loweredSearch = search.trim().toLowerCase()
    const filtered = users.filter((user) => {
      const matchesSearch = !loweredSearch || `${user.email} ${user.role} ${user.user_id}`.toLowerCase().includes(loweredSearch)
      const matchesRole = roleFilter === 'all' || user.role === roleFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && user.is_active) ||
        (statusFilter === 'disabled' && !user.is_active)
      return matchesSearch && matchesRole && matchesStatus
    })

    return [...filtered].sort((first, second) => {
      if (sort.key === 'created_at') {
        return compareValues(new Date(getUserDate(first)).getTime(), new Date(getUserDate(second)).getTime(), sort.direction)
      }
      if (sort.key === 'is_active') {
        return compareValues(Number(Boolean(first.is_active)), Number(Boolean(second.is_active)), sort.direction)
      }
      return compareValues(String(first[sort.key] || ''), String(second[sort.key] || ''), sort.direction)
    })
  }, [roleFilter, search, sort, statusFilter, users])

  const totalPages = Math.max(Math.ceil(filteredUsers.length / pageSize), 1)
  const currentPage = Math.min(page, totalPages)
  const pageUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const changeSort = (key) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const resetPage = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const isMutating = enableMutation.isPending || disableMutation.isPending || deleteMutation.isPending

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-black tracking-[-0.05em] text-[#111827] sm:text-4xl"
          >
            User Management
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="mt-3 max-w-2xl text-base leading-7 text-[#6B7280]"
          >
            Manage enterprise access and user privileges.
          </motion.p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="relative h-12 min-w-[260px] flex-1 xl:flex-none">
            <span className="sr-only">Search users</span>
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              className="h-full w-full rounded-[18px] border border-[#E5E7EB] bg-white pl-11 pr-4 text-sm font-medium text-[#111827] shadow-sm outline-none transition placeholder:text-[#9CA3AF] focus:ring-4 focus:ring-[#8B5CF6]/15"
              placeholder="Search users"
            />
          </label>
          <SelectControl label="Role" value={roleFilter} onChange={resetPage(setRoleFilter)}>
            <option value="all">All</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </SelectControl>
          <SelectControl label="Status" value={statusFilter} onChange={resetPage(setStatusFilter)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </SelectControl>
          <button
            type="button"
            onClick={() => showToast('Invite flow is ready to connect.')}
            className="inline-flex h-12 items-center gap-2 rounded-[18px] bg-[#6D28D9] px-5 text-sm font-bold text-white shadow-[0_18px_34px_-20px_rgba(109,40,217,0.78)] transition hover:bg-[#5B21B6] focus:outline-none focus:ring-4 focus:ring-[#8B5CF6]/20"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Invite User
          </button>
        </div>
      </section>

      {usersQuery.isLoading ? <TableSkeleton /> : null}
      {usersQuery.isError ? <ErrorState onRetry={() => usersQuery.refetch()} /> : null}

      {!usersQuery.isLoading && !usersQuery.isError ? (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_24px_70px_-54px_rgba(17,24,39,0.44)]"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead className="border-b border-[#F3F4F6] bg-white text-sm font-black text-[#2F293D]">
                <tr>
                  {[
                    ['email', 'Email'],
                    ['role', 'Role'],
                    ['is_active', 'Status'],
                    ['created_at', 'Created Date'],
                  ].map(([key, label]) => (
                    <th key={key} className="px-7 py-5">
                      <button type="button" onClick={() => changeSort(key)} className="transition hover:text-[#6D28D9]">
                        {label}
                      </button>
                    </th>
                  ))}
                  <th className="px-7 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {pageUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-7 py-16 text-center">
                      <p className="text-lg font-bold text-[#111827]">No users found</p>
                      <p className="mt-2 text-sm text-[#6B7280]">Adjust search or filters to see more users.</p>
                    </td>
                  </tr>
                ) : (
                  pageUsers.map((user, index) => (
                    <motion.tr
                      key={user.user_id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.035 }}
                      className="transition hover:bg-[#FAFAFF]"
                    >
                      <td className="px-7 py-6">
                        <div className="flex items-center gap-4">
                          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#F4F0FF] text-sm font-black text-[#7C3AED]">
                            {getInitials(user.email)}
                          </span>
                          <div>
                            <p className="font-bold text-[#111827]">{user.email}</p>
                            <p className="mt-1 font-mono text-xs text-[#6B7280]">#{String(user.user_id).slice(-10).toUpperCase()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-7 py-6"><RoleBadge role={user.role} /></td>
                      <td className="px-7 py-6"><StatusBadge isActive={user.is_active} /></td>
                      <td className="px-7 py-6 text-sm font-semibold text-[#6B7280]">{formatDate(getUserDate(user))}</td>
                      <td className="px-7 py-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => enableMutation.mutate(user.user_id)}
                            disabled={isMutating || user.is_active}
                            className="grid h-10 w-10 place-items-center rounded-xl text-[#6B7280] transition hover:bg-[#F0FDF4] hover:text-[#16A34A] disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label={`Enable ${user.email}`}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => disableMutation.mutate(user.user_id)}
                            disabled={isMutating || !user.is_active}
                            className="grid h-10 w-10 place-items-center rounded-xl text-[#6B7280] transition hover:bg-[#FFF7ED] hover:text-[#F59E0B] disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label={`Disable ${user.email}`}
                          >
                            <UserX className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteUser(user)}
                            disabled={isMutating}
                            className="grid h-10 w-10 place-items-center rounded-xl text-[#6B7280] transition hover:bg-[#FEF2F2] hover:text-[#EF4444] disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label={`Delete ${user.email}`}
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#F3F4F6] px-7 py-5 text-sm font-medium text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {pageUsers.length ? (currentPage - 1) * pageSize + 1 : 0}-{Math.min(currentPage * pageSize, filteredUsers.length)} of {formatFullNumber(filteredUsers.length)} users
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(current - 1, 1))}
                disabled={currentPage === 1}
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#E5E7EB] text-[#111827] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous users page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="rounded-xl bg-[#6D28D9] px-3.5 py-2.5 text-xs font-bold text-white">{currentPage}</span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#E5E7EB] text-[#111827] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next users page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.section>
      ) : null}

      <AnimatePresence>
        {pendingDeleteUser ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-[#111827]/35 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              className="w-full max-w-md rounded-[28px] border border-[#FEE2E2] bg-white p-6 shadow-[0_30px_90px_-54px_rgba(17,24,39,0.65)]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-user-title"
            >
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FEF2F2] text-[#EF4444]">
                <Trash2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 id="delete-user-title" className="mt-5 text-center text-xl font-black tracking-[-0.03em] text-[#111827]">
                Confirm deletion
              </h2>
              <p className="mt-3 text-center text-sm leading-6 text-[#6B7280]">
                Are you sure you want to permanently delete this user?
              </p>
              <p className="mt-2 truncate text-center text-sm font-bold text-[#111827]">{pendingDeleteUser.email}</p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPendingDeleteUser(null)}
                  disabled={deleteMutation.isPending}
                  className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm font-bold text-[#374151] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(pendingDeleteUser.user_id)}
                  disabled={deleteMutation.isPending}
                  className="rounded-2xl bg-[#EF4444] px-4 py-3 text-sm font-bold text-white shadow-[0_18px_34px_-20px_rgba(239,68,68,0.85)] transition hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        <Toast
          message={toast.message}
          tone={toast.tone}
          onClose={() => setToast({ message: '', tone: toast.tone })}
        />
      </AnimatePresence>
    </div>
  )
}
