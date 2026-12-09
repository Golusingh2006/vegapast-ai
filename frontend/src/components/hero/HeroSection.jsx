import React, { useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Coins,
  FileSearch,
  FileText,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UploadCloud,
  X,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../../api/axiosInstance'
import { analyzeResume } from '../../api/historyApi'
import { useAuth } from '../../context/AuthContext'
import { useCredits } from '../../context/CreditContext'

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024 // Matches backend multer 2MB limit
const MAX_JOB_DESCRIPTION_WORDS = 10000
const MAX_TARGET_ROLE_LENGTH = 120
const ACCEPTED_EXTENSIONS = ['.pdf', '.docx']
const ACCEPTED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function countWords(text) {
  const trimmed = (text || '').trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

function validateResumeFile(file) {
  if (!file) return 'Please upload your resume (PDF or DOCX).'
  const lower = file.name.toLowerCase()
  const validExt = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext))
  const validMime = !file.type || ACCEPTED_MIME_TYPES.has(file.type)
  if (!validExt || !validMime) {
    return 'Only PDF and DOCX files are supported.'
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File exceeds the 2MB maximum size limit.'
  }
  return ''
}

function HeroSection({ onAnalysisComplete }) {
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const { analysisCost, refreshCredits, syncCredits } = useCredits()

  const [selectedFile, setSelectedFile] = useState(null)
  const [targetRole, setTargetRole] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [formError, setFormError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const wordCount = useMemo(() => countWords(jobDescription), [jobDescription])

  const handleFileSelected = (file) => {
    const fileError = validateResumeFile(file)
    if (fileError) {
      setFormError(fileError)
      toast.error(fileError)
      return
    }
    setFormError('')
    setSelectedFile(file)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFileSelected(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isAnalyzing) return

    // 1. Validate form inputs
    const fileErr = validateResumeFile(selectedFile)
    if (fileErr) {
      setFormError(fileErr)
      toast.error(fileErr)
      return
    }

    if (targetRole.trim().length > MAX_TARGET_ROLE_LENGTH) {
      const msg = `Target job role must not exceed ${MAX_TARGET_ROLE_LENGTH} characters.`
      setFormError(msg)
      toast.error(msg)
      return
    }

    if (!jobDescription.trim()) {
      const msg = 'Please paste the job description so we can match your resume accurately.'
      setFormError(msg)
      toast.error(msg)
      return
    }

    if (wordCount > MAX_JOB_DESCRIPTION_WORDS) {
      const msg = `Job description exceeds ${MAX_JOB_DESCRIPTION_WORDS.toLocaleString()} words.`
      setFormError(msg)
      toast.error(msg)
      return
    }

    setFormError('')

    // 2. Check authentication
    if (!isAuthenticated) {
      toast('Please sign in to analyze your resume.', { icon: '🔐' })
      navigate('/login', { state: { from: location } })
      return
    }

    // 3. Verify latest available credits from backend (>= 70)
    setIsAnalyzing(true)
    try {
      const latestCredits = await refreshCredits()
      if (latestCredits < analysisCost) {
        toast.error(
          `You have ${latestCredits} credits, but each analysis requires ${analysisCost} credits. Redirecting to payment dashboard.`
        )
        setIsAnalyzing(false)
        navigate('/payment')
        return
      }

      // 4. Submit multipart/form-data to backend
      const response = await analyzeResume({
        file: selectedFile,
        targetRole,
        jobDescription,
      })

      if (typeof response?.creditsRemaining === 'number') {
        syncCredits(response.creditsRemaining)
      } else {
        await refreshCredits()
      }

      toast.success('Resume analyzed! 70 credits deducted.')
      onAnalysisComplete?.(response?.data)
    } catch (error) {
      const status = error?.response?.status
      const message = getApiErrorMessage(error, 'Resume analysis failed.')
      setFormError(message)
      toast.error(message)

      if (status === 401) {
        navigate('/login', { state: { from: location } })
      } else if (status === 402) {
        navigate('/payment')
      } else {
        await refreshCredits()
      }
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <section className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16'>
      <div className='grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12'>
        {/* LEFT SIDE: RESUME INPUT FORM */}
        <div className='lg:col-span-6 order-2 lg:order-1'>
          <form
            onSubmit={handleSubmit}
            className='rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-sm space-y-5'
          >
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div>
                <h2 className='text-lg sm:text-xl font-bold text-slate-900 m-0'>
                  Analyze Your Resume
                </h2>
                <p className='text-xs sm:text-sm text-slate-500 mt-0.5'>
                  Upload PDF or DOCX (max 2MB) &bull; {analysisCost} credits per analysis
                </p>
              </div>
              <span className='inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-700'>
                <Coins className='h-3.5 w-3.5' />
                {analysisCost} Credits
              </span>
            </div>

            {/* 1. Resume Upload Dropzone */}
            <input
              ref={inputRef}
              type='file'
              accept='.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileSelected(file)
                e.target.value = ''
              }}
              className='hidden'
            />

            <div
              role='button'
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  inputRef.current?.click()
                }
              }}
              onDragEnter={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragOver={(e) => {
                e.preventDefault()
                if (!isDragging) setIsDragging(true)
              }}
              onDragLeave={(e) => {
                e.preventDefault()
                if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false)
              }}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 text-center transition-all cursor-pointer ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/70'
                  : 'border-slate-200 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30'
              }`}
            >
              {!selectedFile ? (
                <div className='flex flex-col items-center'>
                  <div className='mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600'>
                    <UploadCloud className='h-6 w-6' />
                  </div>
                  <p className='text-sm font-semibold text-slate-800'>
                    Drag &amp; drop your resume here
                  </p>
                  <p className='mt-1 text-xs text-slate-500'>
                    PDF or DOCX only &bull; Maximum 2MB
                  </p>
                  <button
                    type='button'
                    onClick={(e) => {
                      e.stopPropagation()
                      inputRef.current?.click()
                    }}
                    className='mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50'
                  >
                    Browse Files
                  </button>
                </div>
              ) : (
                <div
                  className='flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-white p-3.5 text-left'
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className='flex items-center gap-3 min-w-0'>
                    <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600'>
                      <FileText className='h-5 w-5' />
                    </div>
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-semibold text-slate-900'>
                        {selectedFile.name}
                      </p>
                      <p className='text-xs text-slate-500'>
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center gap-1.5 shrink-0'>
                    <button
                      type='button'
                      onClick={() => inputRef.current?.click()}
                      className='rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50'
                    >
                      Replace
                    </button>
                    <button
                      type='button'arted
                      aria-label='Remove file'
                      onClick={() => setSelectedFile(null)}
                      className='rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                    >
                      <X className='h-4 w-4' />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Target Job Role */}
            <div>
              <label
                htmlFor='hero-target-role'
                className='flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5'
              >
                <Briefcase className='h-3.5 w-3.5 text-indigo-600' />
                <span>Target Job Role</span>
                <span className='font-normal text-slate-400'>(Optional)</span>
              </label>
              <input
                id='hero-target-role'
                type='text'
                maxLength={MAX_TARGET_ROLE_LENGTH}
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder='e.g. MERN Stack Developer, Frontend Developer, Software Engineer'
                className='w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
              />
            </div>

            {/* 3. Job Description */}
            <div>
              <div className='flex items-center justify-between gap-2 mb-1.5'>
                <label
                  htmlFor='hero-jd'
                  className='flex items-center gap-1.5 text-xs font-semibold text-slate-700'
                >
                  <FileSearch className='h-3.5 w-3.5 text-purple-600' />
                  <span>Job Description</span>
                </label>
                <span
                  className={`text-xs tabular-nums ${
                    wordCount > MAX_JOB_DESCRIPTION_WORDS ? 'text-rose-600 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {wordCount.toLocaleString()} / {MAX_JOB_DESCRIPTION_WORDS.toLocaleString()} words
                </span>
              </div>
              <textarea
                id='hero-jd'
                rows={5}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder='Paste the full job description here so our AI can evaluate your skills alignment, missing keywords, and realistic interview chances...'
                className='w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
              />
            </div>

            {formError && (
              <div
                role='alert'
                className='flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700'
              >
                <AlertCircle className='h-4 w-4 shrink-0 mt-0.5' />
                <span>{formError}</span>
              </div>
            )}

            {/* 4. Analyze Resume Button */}
            <button
              type='submit'
              disabled={isAnalyzing}
              className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed'
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className='h-4 w-4 animate-spin' />
                  <span>Analyzing Resume with AI...</span>
                </>
              ) : (
                <>
                  <span>Analyze Resume</span>
                  <ArrowRight className='h-4 w-4' />
                </>
              )}
            </button>
          </form>
        </div>

        {/* RIGHT SIDE: BRANDING SECTION */}
        <div className='lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center space-y-6'>
          <div className='inline-flex w-fit items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700'>
            <Sparkles className='h-3.5 w-3.5' />
            <span>AI-Powered Career Intelligence</span>
          </div>

          <div>
            <h1 className='text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight'>
              <span className='bg-indigo-600  bg-clip-text text-transparent'>
                VEGAPAST AI
              </span>
            </h1>
            <p className='mt-2 text-lg sm:text-xl font-semibold text-slate-700'>
              Your Career. Your Potential. Powered by AI.
            </p>
            <p className='mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl'>
              Stop guessing why applications go unanswered. Benchmark your resume against real
              job descriptions, uncover critical skill gaps, and receive actionable rewrites
              to pass modern ATS filters.
            </p>
          </div>

          {/* SaaS Feature Preview Illustration Card */}
          <div className='rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4'>
            <div className='flex items-center justify-between gap-4'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>
                  Intelligent Evaluation
                </p>
                <p className='text-base font-bold text-slate-900 mt-0.5'>
                  Instant ATS &amp; Job-Fit Diagnostics
                </p>
              </div>
              <div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm'>
                <TrendingUp className='h-6 w-6' />
              </div>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
              <div className='rounded-xl bg-slate-50 border border-slate-100 p-3'>
                <ShieldCheck className='h-5 w-5 text-indigo-600 mb-1.5' />
                <p className='text-xs font-bold text-slate-800'>ATS Scoring</p>
                <p className='text-[11px] text-slate-500 mt-0.5'>
                  0–100 score with realistic hiring feedback.
                </p>
              </div>
              <div className='rounded-xl bg-slate-50 border border-slate-100 p-3'>
                <Target className='h-5 w-5 text-purple-600 mb-1.5' />
                <p className='text-xs font-bold text-slate-800'>Skill Matching</p>
                <p className='text-[11px] text-slate-500 mt-0.5'>
                  Pinpoint matched &amp; missing JD skills.
                </p>
              </div>
              <div className='rounded-xl bg-slate-50 border border-slate-100 p-3'>
                <CheckCircle2 className='h-5 w-5 text-emerald-600 mb-1.5' />
                <p className='text-xs font-bold text-slate-800'>Resume Rewrites</p>
                <p className='text-[11px] text-slate-500 mt-0.5'>
                  Step-by-step improvements &amp; examples.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
