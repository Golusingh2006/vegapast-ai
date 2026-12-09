import React, { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  ArrowUpDown,
  Briefcase,
  Calendar,
  Coins,
  Eye,
  FileText,
  History as HistoryIcon,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getApiErrorMessage } from '../api/axiosInstance'
import {
  deleteAnalysisHistory,
  getAnalysisById,
  getAnalysisHistory,
} from '../api/historyApi'
import AnalysisResultDashboard from '../components/analysis/AnalysisResultDashboard'
import ConfirmModal from '../components/common/ConfirmModal'
import { CardSkeleton } from '../components/common/SkeletonLoader'

const PAGE_SIZE = 6

function getScorePill(score) {
  if (score >= 85) return 'bg-emerald-50 border-emerald-200 text-emerald-700'
  if (score >= 70) return 'bg-indigo-50 border-indigo-200 text-indigo-700'
  if (score >= 50) return 'bg-amber-50 border-amber-200 text-amber-700'
  return 'bg-rose-50 border-rose-200 text-rose-700'
}

function History() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const [referenceTime] = useState(() => Date.now())

  const [selectedReport, setSelectedReport] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    const loadHistory = async () => {
      try {
        const res = await getAnalysisHistory()
        if (active) {
          setRecords(Array.isArray(res?.data) ? res.data : [])
        }
      } catch (err) {
        if (active) {
          const msg = getApiErrorMessage(err, 'Failed to fetch resume analysis history.')
          setError(msg)
          toast.error(msg)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadHistory()
    return () => {
      active = false
    }
  }, [])

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase()

    const list = records.filter((item) => {
      const matchesQuery =
        !q ||
        (item.resumeName || '').toLowerCase().includes(q) ||
        (item.targetRole || '').toLowerCase().includes(q)

      if (!matchesQuery) return false
      if (dateFilter === 'all') return true

      const ts = item.analyzedAt ? new Date(item.analyzedAt).getTime() : 0
      const diffDays = (referenceTime - ts) / (1000 * 60 * 60 * 24)
      if (dateFilter === 'today') return diffDays <= 1
      if (dateFilter === '7d') return diffDays <= 7
      if (dateFilter === '30d') return diffDays <= 30
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'score_desc') return (b.atsScore ?? 0) - (a.atsScore ?? 0)
      if (sortBy === 'score_asc') return (a.atsScore ?? 0) - (b.atsScore ?? 0)
      return new Date(b.analyzedAt || 0).getTime() - new Date(a.analyzedAt || 0).getTime()
    })
  }, [records, search, dateFilter, sortBy, referenceTime])

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const chartData = useMemo(() => {
    return [...records]
      .slice(0, 12)
      .reverse()
      .map((item, idx) => ({
        name: item.resumeName?.slice(0, 14) || `#${idx + 1}`,
        atsScore: item.atsScore ?? 0,
      }))
  }, [records])

  const handleViewDetails = async (item) => {
    setSelectedReport(item)
    setLoadingDetails(true)
    try {
      const res = await getAnalysisById(item.id)
      if (res?.data) {
        setSelectedReport(res.data)
      }
    } catch {
      // Keep summary record if fresh fetch fails
    } finally {
      setLoadingDetails(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTargetId || isDeleting) return
    setIsDeleting(true)
    try {
      await deleteAnalysisHistory(deleteTargetId)
      setRecords((prev) => prev.filter((item) => item.id !== deleteTargetId))
      if (selectedReport?.id === deleteTargetId) {
        setSelectedReport(null)
      }
      toast.success('Analysis deleted from history')
      setDeleteTargetId(null)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete analysis record.'))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div>
          <div className='inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-1'>
            <HistoryIcon className='h-4 w-4' />
            <span>Private History</span>
          </div>
          <h1 className='text-2xl sm:text-3xl font-bold text-slate-900 m-0'>
            Resume Analysis History
          </h1>
          <p className='text-sm text-slate-500 mt-1'>
            Review past ATS scores, target job roles, and full AI diagnostics.
          </p>
        </div>

        <Link
          to='/'
          className='inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:brightness-110'
        >
          + Analyze New Resume
        </Link>
      </div>

      {/* ATS Score Trend Chart (Recharts) */}
      {!loading && chartData.length > 0 && (
        <div className='rounded-2xl bg-white border border-slate-200 p-6 shadow-sm'>
          <h2 className='text-base font-bold text-slate-900 m-0'>ATS Score Progression</h2>
          <p className='text-xs text-slate-500 mt-0.5'>
            Your recent resume analyses over time
          </p>
          <div className='mt-4 h-56 w-full'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id='atsAreaGrad' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='#4f46e5' stopOpacity={0.25} />
                    <stop offset='95%' stopColor='#4f46e5' stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='3 3' stroke='#f1f5f9' />
                <XAxis dataKey='name' tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                />
                <Area
                  type='monotone'
                  dataKey='atsScore'
                  stroke='#4f46e5'
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill='url(#atsAreaGrad)'
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Search, Date Filter & Sort Controls */}
      <div className='rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400' />
          <input
            type='search'
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder='Search by resume filename or target job role...'
            className='w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none'
          />
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <div className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2'>
            <Calendar className='h-4 w-4 text-slate-500' />
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value)
                setPage(1)
              }}
              aria-label='Filter by date'
              className='bg-transparent text-xs font-semibold text-slate-700 focus:outline-none'
            >
              <option value='all'>All Dates</option>
              <option value='today'>Last 24 Hours</option>
              <option value='7d'>Last 7 Days</option>
              <option value='30d'>Last 30 Days</option>
            </select>
          </div>

          <div className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2'>
            <ArrowUpDown className='h-4 w-4 text-slate-500' />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label='Sort analyses'
              className='bg-transparent text-xs font-semibold text-slate-700 focus:outline-none'
            >
              <option value='newest'>Newest First</option>
              <option value='score_desc'>Highest ATS Score</option>
              <option value='score_asc'>Lowest ATS Score</option>
            </select>
          </div>
        </div>
      </div>

      {/* History List / States */}
      {loading ? (
        <CardSkeleton rows={4} />
      ) : error ? (
        <div className='rounded-2xl bg-rose-50 border border-rose-200 p-6 text-sm text-rose-700'>
          {error}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className='rounded-2xl bg-white border border-slate-200 p-10 text-center shadow-sm'>
          <FileText className='h-10 w-10 text-slate-300 mx-auto mb-3' />
          <h3 className='text-base font-bold text-slate-900'>No analysis history found</h3>
          <p className='text-sm text-slate-500 mt-1'>
            {records.length === 0
              ? 'Upload and analyze your first resume to see it tracked here.'
              : 'No records match your current search or date filter.'}
          </p>
        </div>
      ) : (
        <>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            {paginatedRecords.map((item) => (
              <div
                key={item.id}
                className='rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4'
              >
                <div>
                  <div className='flex items-start justify-between gap-3'>
                    <div className='flex items-center gap-2.5 min-w-0'>
                      <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600'>
                        <FileText className='h-5 w-5' />
                      </div>
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-bold text-slate-900'>
                          {item.resumeName}
                        </p>
                        <p className='text-xs text-slate-500'>
                          {item.analyzedAt
                            ? new Date(item.analyzedAt).toLocaleDateString()
                            : 'Saved'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums ${getScorePill(
                        item.atsScore ?? 0
                      )}`}
                    >
                      {item.atsScore ?? 0}/100
                    </span>
                  </div>

                  <div className='mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600'>
                    {item.targetRole && (
                      <span className='inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium'>
                        <Briefcase className='h-3 w-3 text-indigo-600' />
                        {item.targetRole}
                      </span>
                    )}
                    <span className='inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700'>
                      <Coins className='h-3 w-3' />
                      {item.creditsConsumed ?? 70} credits
                    </span>
                  </div>
                </div>

                <div className='pt-3 border-t border-slate-100 flex items-center justify-between gap-2'>
                  <button
                    type='button'
                    onClick={() => handleViewDetails(item)}
                    className='inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100'
                  >
                    <Eye className='h-3.5 w-3.5' />
                    <span>View Details</span>
                  </button>

                  <button
                    type='button'
                    onClick={() => setDeleteTargetId(item.id)}
                    aria-label={`Delete ${item.resumeName}`}
                    className='rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                  >
                    <Trash2 className='h-4 w-4' />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className='flex items-center justify-between gap-4 pt-2'>
              <p className='text-xs text-slate-500'>
                Page {currentPage} of {totalPages} ({filteredRecords.length} total)
              </p>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className='rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50'
                >
                  Previous
                </button>
                <button
                  type='button'
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className='rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50'
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Selected Report Details Drawer/Modal */}
      {selectedReport && (
        <div
          className='fixed inset-0 z-50 overflow-y-auto bg-slate-900/55 backdrop-blur-xs p-4 sm:p-6'
          onClick={() => setSelectedReport(null)}
        >
          <div
            className='max-w-6xl mx-auto rounded-2xl bg-slate-50 border border-slate-200 shadow-2xl overflow-hidden'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between bg-white border-b border-slate-200 px-6 py-4'>
              <span className='text-sm font-bold text-slate-900'>
                {loadingDetails ? 'Refreshing details...' : 'Saved Analysis Report'}
              </span>
              <button
                type='button'
                onClick={() => setSelectedReport(null)}
                className='rounded-lg p-1.5 text-slate-500 hover:bg-slate-100'
              >
                <X className='h-5 w-5' />
              </button>
            </div>
            <div className='pt-6'>
              <AnalysisResultDashboard analysis={selectedReport} />
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title='Delete Analysis Report'
        message='This will permanently remove this analysis report from your history.'
        confirmLabel='Delete'
        isDestructive
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  )
}

export default History
