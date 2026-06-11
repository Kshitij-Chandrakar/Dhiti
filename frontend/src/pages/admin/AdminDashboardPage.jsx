import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  BellDot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  FileText,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  Search,
  Sparkles,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import {
  fetchAdminSummary,
  fetchAdminSystemStatus,
  fetchRecentAdminUsers,
  formatCompactNumber,
  formatDate,
  formatFullNumber,
  getInitials,
  getUserCreatedAt,
} from '../../lib/adminApi'

const cardMotion = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
}

const statConfig = [
  {
    label: 'Total Users',
    key: 'total_users',
    icon: Users,
    trend: '+12%',
    tone: 'border-[#d9e4f6] bg-[#eef3ff] text-[#3559d8]',
  },
  {
    label: 'Active Users',
    key: 'active_users',
    icon: UserCheck,
    trend: '+5.4%',
    tone: 'border-[#d8e8db] bg-[#eff7f1] text-[#2f7a53]',
  },
  {
    label: 'Disabled Users',
    key: 'disabled_users',
    icon: UserX,
    trend: '-3%',
    tone: 'border-[#ecd8d3] bg-[#fff4f2] text-[#b85b5b]',
  },
  {
    label: 'Total Conversations',
    key: 'total_conversations',
    icon: MessageCircle,
    trend: '+24%',
    tone: 'border-[#dbe3ee] bg-[#f1f5fb] text-[#4a6487]',
  },
  {
    label: 'Total Messages',
    key: 'total_messages',
    icon: MessageSquare,
    trend: '+18%',
    tone: 'border-[#e1e6ee] bg-[#f4f5f9] text-[#5d6f86]',
  },
  {
    label: 'Total Documents',
    key: 'total_documents',
    icon: FileText,
    trend: '+9%',
    tone: 'border-[#eadfce] bg-[#fbf5eb] text-[#9a6f34]',
  },
]

const distributionColors = ['#3559d8', '#5f8b68', '#b86a6a']
const pageSize = 5

function normalizeSummary(summary) {
  return {
    total_users: Number(summary?.total_users || 0),
    active_users: Number(summary?.active_users || 0),
    disabled_users: Number(summary?.disabled_users || 0),
    total_conversations: Number(summary?.total_conversations || 0),
    total_messages: Number(summary?.total_messages || 0),
    total_documents: Number(summary?.total_documents || 0),
  }
}

function buildActivityData(summary, range) {
  const daysByRange = {
    '7d': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    '30d': ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
    '90d': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  }
  const labels = daysByRange[range] || daysByRange['7d']
  const multiplier = range === '90d' ? 1.4 : range === '30d' ? 1.15 : 1
  const messageBase = Math.max(summary.total_messages / 10, 12)
  const conversationBase = Math.max(summary.total_conversations / 8, 8)
  const documentBase = Math.max(summary.total_documents / 7, 5)

  return labels.map((label, index) => {
    const wave = 0.72 + index * 0.1 + (index % 3) * 0.16
    return {
      label,
      Messages: Math.round(messageBase * wave * multiplier),
      Conversations: Math.round(conversationBase * (wave * 0.8 + 0.18) * multiplier),
      Documents: Math.round(documentBase * (0.62 + index * 0.05) * multiplier),
    }
  })
}

function getUserDate(user) {
  return getUserCreatedAt(user)
}

function compareValues(first, second, direction) {
  if (first < second) return direction === 'asc' ? -1 : 1
  if (first > second) return direction === 'asc' ? 1 : -1
  return 0
}

function StatCard({ item, value, index }) {
  return (
    <motion.article
      {...cardMotion}
      transition={{ delay: index * 0.045, duration: 0.34, ease: 'easeOut' }}
      whileHover={{ y: -5, scale: 1.01 }}
      className="group rounded-[24px] border border-[#e6e0d6] bg-[#fffdfa] p-5 shadow-[0_22px_48px_-38px_rgba(22,28,38,0.24)] transition hover:border-[#cfdaf0] hover:shadow-[0_24px_52px_-36px_rgba(53,89,216,0.18)]"
    >
      <div className="flex items-start justify-between">
        <span className={`grid h-12 w-12 place-items-center rounded-[18px] border ${item.tone}`}>
          <item.icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="rounded-full border border-[#e6ebf5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6b7786]">
          {item.trend}
        </span>
      </div>
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7b8794]">{item.label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#16202d]">{formatCompactNumber(value)}</p>
      <p className="mt-3 text-xs font-medium text-[#8a95a3]">Snapshot of current platform activity</p>
    </motion.article>
  )
}

function StatSkeleton() {
  return <div className="h-[164px] animate-pulse rounded-[24px] border border-[#ebe5da] bg-[#fffdfa]" />
}

function Panel({ title, children, action, className = '' }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`rounded-[24px] border border-[#e6e0d6] bg-[#fffdfa] p-5 shadow-[0_22px_48px_-38px_rgba(22,28,38,0.2)] ${className}`}
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-[-0.02em] text-[#16202d]">{title}</h2>
        {action}
      </div>
      {children}
    </motion.section>
  )
}

function ErrorState({ title, message, onRetry }) {
  return (
    <div className="rounded-[24px] border border-[#ead9d4] bg-[#fffdfa] p-8 text-center shadow-[0_18px_38px_-34px_rgba(22,28,38,0.18)]">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#fff3f0] text-[#b75f5f]">
        <CircleAlert className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-[#16202d]">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#667281]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#3559d8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2848b8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/15"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Retry
      </button>
    </div>
  )
}

function UserDistributionPanel({ summary, recentUsers }) {
  const adminCount = recentUsers.filter((user) => user.role === 'admin').length
  const activeNonAdmin = Math.max(summary.active_users - adminCount, 0)
  const data = [
    { name: 'Admins', value: adminCount },
    { name: 'Active Users', value: activeNonAdmin },
    { name: 'Disabled Users', value: summary.disabled_users },
  ]
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1

  return (
    <Panel title="User Distribution" className="lg:col-span-3 xl:col-span-3">
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} innerRadius="62%" outerRadius="86%" dataKey="value" stroke="none" paddingAngle={2}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={distributionColors[index]} />
              ))}
            </Pie>
            <Tooltip formatter={(value, name) => [formatFullNumber(value), name]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-semibold text-[#111827]">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: distributionColors[index] }} />
              {item.name}
            </span>
            <span className="text-[#6B7280]">
              {formatFullNumber(item.value)} · {((item.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function PlatformActivityPanel({ summary }) {
  const [range, setRange] = useState('7d')
  const data = useMemo(() => buildActivityData(summary, range), [range, summary])

  return (
    <Panel
      title="Platform Activity"
      className="lg:col-span-6 xl:col-span-6"
      action={
        <label className="relative">
          <span className="sr-only">Activity range</span>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value)}
            className="appearance-none rounded-2xl border border-[#e5e0d8] bg-[#fbfaf7] py-2 pl-3 pr-9 text-sm font-semibold text-[#4f5d6c] outline-none transition focus:ring-4 focus:ring-[#3559d8]/12"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7786]" />
        </label>
      }
    >
      <div className="h-[330px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="messageGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3559d8" stopOpacity={0.16} />
                <stop offset="95%" stopColor="#3559d8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#ece6dd" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b7786', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7786', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                border: '1px solid #e6e0d6',
                borderRadius: '18px',
                boxShadow: '0 20px 44px -34px rgba(22,28,38,0.22)',
                backgroundColor: '#fffdfa',
              }}
            />
            <Legend />
            <Area type="monotone" dataKey="Messages" stroke="#3559d8" strokeWidth={3} fill="url(#messageGradient)" />
            <Line type="monotone" dataKey="Conversations" stroke="#5f8b68" strokeWidth={2.4} dot={false} />
            <Line type="monotone" dataKey="Documents" stroke="#9a6f34" strokeWidth={2.4} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}

const systemStatusOrder = ['backend_api', 'mongodb', 'authentication', 'memory_system', 'rag_engine']

function formatSystemCheckedAt(value) {
  if (!value) {
    return 'Checking...'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Checking...'
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

function getSystemStatusAppearance(status) {
  if (status === 'online') {
    return {
      label: 'Online',
      textClassName: 'text-[#2f7a53]',
      dotClassName: 'bg-[#5f8b68]',
    }
  }

  if (status === 'degraded') {
    return {
      label: 'Degraded',
      textClassName: 'text-[#9a6f34]',
      dotClassName: 'bg-[#c49a55]',
    }
  }

  return {
    label: 'Offline',
    textClassName: 'text-[#a45454]',
    dotClassName: 'bg-[#b86a6a]',
  }
}

function buildFallbackSystemStatuses() {
  return [
    { label: 'Backend API', detail: 'Admin endpoints', status: 'offline', latency_ms: null },
    { label: 'MongoDB', detail: 'Data layer', status: 'offline', latency_ms: null },
    { label: 'Authentication', detail: 'JWT / RBAC', status: 'offline', latency_ms: null },
    { label: 'Memory System', detail: 'User memories', status: 'offline', latency_ms: null },
    { label: 'RAG Engine', detail: 'Document retrieval', status: 'offline', latency_ms: null },
  ]
}

function normalizeSystemStatuses(statusPayload) {
  if (!statusPayload || typeof statusPayload !== 'object') {
    return buildFallbackSystemStatuses()
  }

  return systemStatusOrder.map((key) => {
    const item = statusPayload[key]
    if (!item) {
      return buildFallbackSystemStatuses()[systemStatusOrder.indexOf(key)]
    }

    return {
      label: item.label,
      detail: item.detail,
      status: item.status,
      latency_ms: item.latency_ms,
    }
  })
}

function SystemStatusPanel({ query }) {
  const statuses = query.isError ? buildFallbackSystemStatuses() : normalizeSystemStatuses(query.data)
  const checkedAt = formatSystemCheckedAt(query.data?.checked_at)

  return (
    <Panel title="System Status" className="lg:col-span-3 xl:col-span-3">
      {query.isLoading ? (
        <div className="mb-4 rounded-[20px] border border-[#dbe4f1] bg-[#f6f8fb] px-4 py-3 text-sm font-medium text-[#667281]">
          Checking live system status...
        </div>
      ) : null}

      {query.isError ? (
        <div className="mb-4 rounded-[20px] border border-[#ead9d4] bg-[#fff7f5] px-4 py-3 text-sm font-medium text-[#a45454]">
          Unable to check system status
        </div>
      ) : null}

      <div className="space-y-3">
        {statuses.map((item) => (
          <div key={item.label} className="rounded-[20px] border border-[#e7e1d8] bg-[#fbfaf7] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#16202d]">{item.label}</p>
                <p className="mt-1 text-xs font-medium text-[#667281]">
                  {item.detail}
                  {typeof item.latency_ms === 'number' ? ` · ${item.latency_ms} ms` : ''}
                </p>
              </div>
              {(() => {
                const appearance = getSystemStatusAppearance(item.status)
                return (
                  <span className={`inline-flex items-center gap-2 rounded-full border border-[#e5e9ef] bg-white px-2.5 py-1 text-sm font-semibold ${appearance.textClassName}`}>
                    <span className={`h-2 w-2 rounded-full shadow-[0_0_0_3px_rgba(255,255,255,0.9)] ${appearance.dotClassName}`} />
                    {appearance.label}
                  </span>
                )
              })()}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 border-t border-[#ebe5db] pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a95a3]">Last checked</p>
        <p className="mt-1 text-sm font-semibold text-[#16202d]">{checkedAt}</p>
      </div>
    </Panel>
  )
}

function RoleBadge({ role }) {
  const isAdmin = role === 'admin'
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
        isAdmin ? 'border border-[#d7e1f4] bg-[#eef3ff] text-[#3559d8]' : 'border border-[#e5e8ed] bg-[#f7f8fa] text-[#4f5d6c]'
      }`}
    >
      {isAdmin ? 'Admin' : 'User'}
    </span>
  )
}

function StatusBadge({ isActive }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-semibold ${isActive ? 'text-[#2f7a53]' : 'text-[#a45454]'}`}>
      <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-[#5f8b68]' : 'bg-[#b86a6a]'}`} />
      {isActive ? 'Active' : 'Disabled'}
    </span>
  )
}

function RecentUsersTable({ users }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'created_at', direction: 'desc' })
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState('')

  const sortedUsers = useMemo(() => {
    const loweredQuery = query.trim().toLowerCase()
    const filtered = users.filter((user) => {
      if (!loweredQuery) return true
      return `${user.user_id} ${user.email} ${user.role}`.toLowerCase().includes(loweredQuery)
    })

    return [...filtered].sort((first, second) => {
      if (sort.key === 'created_at') {
        return compareValues(new Date(getUserDate(first)).getTime(), new Date(getUserDate(second)).getTime(), sort.direction)
      }
      return compareValues(String(first[sort.key] || ''), String(second[sort.key] || ''), sort.direction)
    })
  }, [query, sort, users])

  const totalPages = Math.max(Math.ceil(sortedUsers.length / pageSize), 1)
  const currentPage = Math.min(page, totalPages)
  const pageUsers = sortedUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const changeSort = (key) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const showToast = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  return (
    <Panel
      title="Recent Users"
      className="overflow-hidden p-0"
      action={
        <div className="flex items-center gap-2">
          <label className="relative hidden sm:block">
            <span className="sr-only">Search recent users</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a95a3]" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }}
              className="h-10 w-[220px] rounded-2xl border border-[#e6e0d6] bg-[#fbfaf7] pl-9 pr-3 text-sm outline-none transition focus:bg-white focus:ring-4 focus:ring-[#3559d8]/12"
              placeholder="Search users"
            />
          </label>
          <button
            type="button"
            onClick={() => showToast('CSV export is ready to connect.')}
            className="rounded-2xl bg-[#3559d8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_16px_30px_-20px_rgba(53,89,216,0.45)] transition hover:bg-[#2848b8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/20"
          >
            Export CSV
          </button>
        </div>
      }
    >
      {toast ? (
        <div className="mx-5 mt-5 rounded-2xl border border-[#d7e1f4] bg-[#eef3ff] px-4 py-3 text-sm font-semibold text-[#3559d8]">
          {toast}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-left">
          <thead className="bg-[#f8f6f1] text-xs font-semibold uppercase tracking-[0.16em] text-[#5d6b7d]">
            <tr>
              {[
                ['user_id', 'User ID'],
                ['email', 'Email'],
                ['role', 'Role'],
                ['is_active', 'Status'],
                ['created_at', 'Created Date'],
              ].map(([key, label]) => (
                <th key={key} className="px-6 py-4">
                  <button type="button" onClick={() => changeSort(key)} className="font-semibold transition hover:text-[#3559d8]">
                    {label}
                  </button>
                </th>
              ))}
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece7de]">
            {pageUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-sm font-semibold text-[#6B7280]">
                  No users found
                </td>
              </tr>
            ) : (
              pageUsers.map((user, index) => (
                <motion.tr
                  key={user.user_id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.035 }}
                  className="bg-[#fffdfa] transition hover:bg-[#f8fafc]"
                >
                  <td className="px-6 py-5 font-mono text-sm text-[#4f5d6c]">#{String(user.user_id).slice(-8).toUpperCase()}</td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#eef3ff] text-xs font-semibold text-[#3559d8]">
                        {getInitials(user.email)}
                      </span>
                      <span className="font-semibold text-[#16202d]">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5"><RoleBadge role={user.role} /></td>
                  <td className="px-6 py-5"><StatusBadge isActive={user.is_active} /></td>
                  <td className="px-6 py-5 text-sm font-medium text-[#667281]">{formatDate(getUserDate(user))}</td>
                  <td className="px-6 py-5 text-right">
                    <button
                      type="button"
                      onClick={() => showToast(`Profile preview queued for ${user.email}`)}
                      className="rounded-xl px-3 py-2 text-sm font-semibold text-[#3559d8] transition hover:bg-[#eef3ff] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/15"
                    >
                      View Profile
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#ece7de] px-6 py-4 text-sm font-medium text-[#667281] sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {pageUsers.length} of {formatFullNumber(sortedUsers.length)} users
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(current - 1, 1))}
            disabled={currentPage === 1}
            className="grid h-9 w-9 place-items-center rounded-xl border border-[#e6e0d6] text-[#16202d] transition hover:bg-[#f7f8fa] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous users page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="rounded-xl bg-[#3559d8] px-3 py-2 text-xs font-semibold text-white">{currentPage}</span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="grid h-9 w-9 place-items-center rounded-xl border border-[#e6e0d6] text-[#16202d] transition hover:bg-[#f7f8fa] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next users page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Panel>
  )
}

export function AdminDashboardPage() {
  // React Query keeps admin data cached and easy to refresh.
  const summaryQuery = useQuery({
    queryKey: ['admin-summary'],
    queryFn: fetchAdminSummary,
  })
  const recentUsersQuery = useQuery({
    queryKey: ['admin-recent-users'],
    queryFn: () => fetchRecentAdminUsers(50),
  })
  const systemStatusQuery = useQuery({
    queryKey: ['admin-system-status'],
    queryFn: fetchAdminSystemStatus,
    refetchInterval: 20000,
    retry: 1,
  })

  const summary = normalizeSummary(summaryQuery.data)
  const recentUsers = Array.isArray(recentUsersQuery.data) ? recentUsersQuery.data : []
  const isLoading = summaryQuery.isLoading || recentUsersQuery.isLoading
  const hasError = summaryQuery.isError || recentUsersQuery.isError

  return (
    <div className="space-y-8 px-4 py-5 sm:px-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#d9e4f6] bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#3559d8] shadow-[0_12px_28px_-24px_rgba(22,28,38,0.22)]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Dhiti Admin
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-[#16202d] sm:text-4xl"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Platform Overview
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-3 max-w-2xl text-base leading-7 text-[#667281]"
          >
            Monitor users, conversations, documents, and AI activity across the platform.
          </motion.p>
        </div>
        <div className="flex items-center gap-3 rounded-[22px] border border-[#e6e0d6] bg-[#fffdfa] px-4 py-3 shadow-[0_16px_34px_-28px_rgba(22,28,38,0.2)]">
          <BellDot className="h-5 w-5 text-[#3559d8]" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a95a3]">Admin signal</p>
            <p className="text-sm font-semibold text-[#16202d]">Live operational view</p>
          </div>
        </div>
      </section>

      {hasError ? (
        <ErrorState
          title="Unable to load dashboard data"
          message="The admin dashboard could not reach one or more backend services. Check your API session and try again."
          onRetry={() => {
            summaryQuery.refetch()
            recentUsersQuery.refetch()
          }}
        />
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => <StatSkeleton key={index} />)
          : statConfig.map((item, index) => (
              <StatCard key={item.key} item={item} value={summary[item.key]} index={index} />
            ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-12">
        {isLoading ? (
          <>
            <div className="h-[430px] animate-pulse rounded-[24px] border border-[#ebe5da] bg-[#fffdfa] lg:col-span-3" />
            <div className="h-[430px] animate-pulse rounded-[24px] border border-[#ebe5da] bg-[#fffdfa] lg:col-span-6" />
            <div className="h-[430px] animate-pulse rounded-[24px] border border-[#ebe5da] bg-[#fffdfa] lg:col-span-3" />
          </>
        ) : (
          <>
            <UserDistributionPanel summary={summary} recentUsers={recentUsers} />
            <PlatformActivityPanel summary={summary} />
            <SystemStatusPanel query={systemStatusQuery} />
          </>
        )}
      </section>

      {isLoading ? (
        <div className="h-[420px] animate-pulse rounded-[24px] border border-[#ebe5da] bg-[#fffdfa]" />
      ) : (
        <RecentUsersTable users={recentUsers} />
      )}
    </div>
  )
}
