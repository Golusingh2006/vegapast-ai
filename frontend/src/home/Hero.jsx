import React, { useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileSearch,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react'

import image from '../assets/vegapastLogo.svg'

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024
const ACCEPTED_EXTENSIONS = ['.pdf', '.docx']
const ACCEPTED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

/**
 * Validates that a selected resume file is PDF or DOCX and within the 2MB limit.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
function validateResumeFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' }
  }

  const lowerName = file.name.toLowerCase()
  const hasValidExtension = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
  const hasValidMime = !file.type || ACCEPTED_MIME_TYPES.has(file.type)

  if (!hasValidExtension || !hasValidMime) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a PDF or DOCX file.',
    }
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 2MB limit. Please choose a smaller file.',
    }
  }

  return { valid: true }
}

/**
 * Formats byte counts into a human-readable file size string.
 * @param {number} bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const FEATURE_HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'ATS Score Check' },
  { icon: Target, label: 'Skill Gap Insights' },
  { icon: Zap, label: 'Instant Feedback' },
]

const ROLE_SUGGESTIONS = [
  'Full-Stack Developer',
  'Chemical Engineer',
  'Backend Engineer',
  'Data Analyst',
  'AI / ML Engineer',
  'Mechanical Engineer',
]

function Hero({
  onFileSelect,
  onAnalyze,
  isAnalyzing = false,
  serverError = '',
  serverStatus = '',
}) {
  const inputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [targetRole, setTargetRole] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = (file) => {
    const result = validateResumeFile(file)
    if (!result.valid) {
      setError(result.error ?? 'Invalid file.')
      setStatusMessage('')
      return
    }

    setError('')
    setStatusMessage('')
    setSelectedFile(file)
    onFileSelect?.(file)
  }

  const handleInputChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      handleFile(file)
    }
    event.target.value = ''
  }

  const handleDragEnter = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(true)
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)

    const file = event.dataTransfer.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  const openFilePicker = () => {
    inputRef.current?.click()
  }

  const handleDropzoneKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openFilePicker()
    }
  }

  const clearSelectedFile = (event) => {
    event.stopPropagation()
    setSelectedFile(null)
    setError('')
    setStatusMessage('')
    onFileSelect?.(null)
  }

  const handleAnalyzeClick = async (event) => {
    event.stopPropagation();

    if (!selectedFile || isAnalyzing) return;

    if (onAnalyze) {
        try {
            setError("");
            setStatusMessage("");

            const result = await onAnalyze({
              file: selectedFile,
              targetRole,
              jobDescription,
            });

            setStatusMessage(
                result?.message || "Resume analyzed successfully!"
            );
        } catch (err) {
            setError(err?.message || "Resume upload failed");
        }

        return;
    }

    setStatusMessage(`${selectedFile.name} is ready for analysis.`);
};

  const fileExtension = selectedFile?.name.split('.').pop()?.toUpperCase() ?? ''
  const activeError = error || serverError
  const activeStatus = statusMessage || serverStatus

  return (
    <section
      aria-label='Resume Analyzer Hero'
      className='w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-8 sm:py-12 md:py-16 lg:py-24'
    >
      <div className='grid grid-cols-1 lg:grid-cols-12 items-center gap-10 sm:gap-12 lg:gap-10 xl:gap-16'>
        {/* Brand Identity & Value Proposition (First on mobile, Right on desktop) */}
        <div className='order-1 lg:order-2 lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left'>
          <div className='inline-flex items-center gap-2 rounded-full border border-[#1fc4ed]/30 bg-slate-950/70 backdrop-blur-md px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#1fc4ed] shadow-[0_0_20px_-6px_rgba(31,196,237,0.45)] mb-5 sm:mb-6'>
            <Sparkles className='w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0' />
            <span className=' select-none'>AI-Powered Resume Intelligence</span>
          </div>

          <div className='group flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 sm:gap-5 md:gap-6 min-w-0'>
            <img
              className='w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-28 lg:h-28 xl:w-32 xl:h-32 shrink-0 object-contain drop-shadow-[0_0_24px_rgba(31,196,237,0.35)] transition-transform duration-300 group-hover:scale-105'
              src={image}
              alt='Vegapast Resume Analyzer Logo'
            />
            <div className='flex flex-col justify-center min-w-0'>
              <h1 className='text-[#1fc4ed] text-4xl sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl font-extrabold tracking-tight leading-none  select-none'>
                VEGAPAST
              </h1>
              <span className='bg-gradient-to-r from-[#7270e8] via-[#7270e8] to-[#7270e8] bg-clip-text text-transparent text-lg sm:text-2xl md:text-3xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-bold tracking-wider mt-1.5 sm:mt-2  select-none'>
                RESUME ANALYZER
              </span>
            </div>
          </div>

          <p className='mt-5 sm:mt-6 text-[tomato]/70 font-bold text-sm sm:text-base md:text-lg max-w-xl leading-relaxed  select-none'>
            Benchmark your resume against modern ATS filters in seconds. Detect missing keywords,
            quantify impact, and get clear recommendations tailored to your target role.
          </p>

          <div className='mt-6 sm:mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3'>
            {FEATURE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.label}
                  className='inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/65 backdrop-blur-md px-3 py-2 text-xs sm:text-sm font-medium text-slate-200'
                >
                  <Icon className='w-4 h-4 text-[#1fc4ed] shrink-0  select-none' />
                  <span>{item.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Interactive Upload Dropzone Card (Second on mobile, Left on desktop) */}
        <div className='order-2 lg:order-1 lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none'>
          <div className='relative rounded-2xl border border-[#1fc4ed]/25 bg-slate-950/75 backdrop-blur-xl p-5 sm:p-7 md:p-8 shadow-[0_0_50px_-14px_rgba(31,196,237,0.3)]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#1fc4ed]/70 to-transparent'
            />

            <div className='flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5'>
              <div>
                <h2 className='text-base sm:text-lg md:text-xl font-semibold text-white tracking-tight  select-none'>
                  Upload Your Resume
                </h2>
                <p className='text-xs sm:text-sm text-slate-400 mt-0.5  select-none'>
                  Instant parsing &amp; structured ATS diagnostics
                </p>
              </div>
              <span className='inline-flex items-center rounded-lg border border-[#4c4ab0]/50 bg-[#4c4ab0]/20 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-indigo-200  select-none'>
                PDF &bull; DOCX &bull; 2MB Max
              </span>
            </div>

            <input
              ref={inputRef}
              type='file'
              accept='.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              onChange={handleInputChange}
              className='hidden'
              aria-label='Upload resume file'
            />

            <div
              role='button'
              tabIndex={0}
              onClick={openFilePicker}
              onKeyDown={handleDropzoneKeyDown}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              aria-label='Drop your resume here or press Enter to choose a file'
              className={`group/drop relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 sm:px-6 sm:py-10 text-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1fc4ed] ${
                isDragging
                  ? 'border-[#1fc4ed] bg-[#1fc4ed]/10 scale-[1.01]'
                  : 'border-slate-700/80 bg-slate-900/55 hover:border-[#1fc4ed]/60 hover:bg-slate-900/75'
              }`}
            >
              {!selectedFile ? (
                <>
                  <div className='mb-4 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-[#1fc4ed]/30 bg-[#1fc4ed]/10 text-[#1fc4ed] transition-transform duration-200 group-hover/drop:scale-105'>
                    <UploadCloud className='h-6 w-6 sm:h-7 sm:w-7' />
                  </div>

                  <p className='text-sm sm:text-base font-semibold text-slate-100 select-none'>
                    Drop your resume here, or{' '}
                    <span className='text-[#1fc4ed] underline decoration-[#1fc4ed]/50 underline-offset-4'>
                      browse
                    </span>
                  </p>
                  <p className='mt-1.5 text-xs sm:text-sm text-slate-400  select-none'>
                    PDF &amp; DOCX only. Maximum file size 2MB.
                  </p>

                  <button
                    type='button'
                    onClick={(event) => {
                      event.stopPropagation()
                      openFilePicker()
                    }}
                    className='mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r bg-[#1fc4ed] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:brightness-110 active:scale-[0.98]  select-none'
                  >
                    <span className='cursor-pointer select-none'>Choose File</span>
                    <ArrowRight className='h-4 w-4' />
                  </button>
                </>
              ) : (
                <div className='w-full space-y-4' onClick={(event) => event.stopPropagation()}>
                  <div className='flex items-center justify-between gap-3 rounded-xl border border-[#1fc4ed]/35 bg-slate-950/80 p-3 sm:p-4 text-left'>
                    <div className='flex items-center gap-3 min-w-0'>
                      <div className='flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg bg-[#1fc4ed]/15 text-[#1fc4ed]'>
                        <FileText className='h-5 w-5' />
                      </div>
                      <div className='min-w-0'>
                        <p className='truncate text-sm sm:text-base font-semibold text-slate-100'>
                          {selectedFile.name}
                        </p>
                        <div className='mt-0.5 flex items-center gap-2 text-xs text-slate-400'>
                          <span className='rounded bg-slate-800 px-1.5 py-0.5 font-semibold text-[#1fc4ed]'>
                            {fileExtension}
                          </span>
                          <span>{formatFileSize(selectedFile.size)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type='button'
                      onClick={clearSelectedFile}
                      aria-label='Remove selected file'
                      className='rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white'
                    >
                      <X className='h-4 w-4 sm:h-5 sm:w-5' />
                    </button>
                  </div>

                  <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3'>
                    <button
                      type='button'
                      onClick={(event) => {
                        event.stopPropagation()
                        openFilePicker()
                      }}
                      className='inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800'
                    >
                      Replace File
                    </button>
                    <button
                      type='button'
                      disabled={isAnalyzing}
                      onClick={handleAnalyzeClick}
                      className='inline-flex items-center justify-center gap-2 rounded-xl bg-sky-800 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed'
                    >
                      <span>{isAnalyzing ? 'Analyzing with AI...' : 'Analyze Resume'}</span>
                      <ArrowRight className='h-4 w-4' />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Targeted Role & Job Description Inputs */}
            <div className='mt-4 space-y-3 rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5 sm:p-4'>
              <div>
                <label
                  htmlFor='target-role-input'
                  className='flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5'
                >
                  <Briefcase className='h-3.5 w-3.5 text-[#1fc4ed]' />
                  <span>Target Role</span>
                  <span className='font-normal text-slate-400'>(Optional)</span>
                </label>
                <input
                  id='target-role-input'
                  type='text'
                  value={targetRole}
                  onChange={(event) => setTargetRole(event.target.value)}
                  placeholder='e.g. Senior Full-Stack Developer, Data Analyst'
                  className='w-full rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#1fc4ed] focus:outline-none focus:ring-1 focus:ring-[#1fc4ed]'
                />
                <div className='mt-2 flex flex-wrap gap-1.5'>
                  {ROLE_SUGGESTIONS.map((role) => (
                    <button
                      key={role}
                      type='button'
                      onClick={() => setTargetRole(role)}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        targetRole.toLowerCase() === role.toLowerCase()
                          ? 'border-[#1fc4ed] bg-[#1fc4ed]/15 text-[#1fc4ed]'
                          : 'border-slate-700/80 bg-slate-950/60 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor='job-description-input'
                  className='flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1.5'
                >
                  <FileSearch className='h-3.5 w-3.5 text-[#7270e8]' />
                  <span>Job Description</span>
                  <span className='font-normal text-slate-400'>(Paste JD for brutal fit check)</span>
                </label>
                <textarea
                  id='job-description-input'
                  rows={3}
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder='Paste the job description or requirements here for an honest AI job-fit assessment...'
                  className='w-full resize-y rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#1fc4ed] focus:outline-none focus:ring-1 focus:ring-[#1fc4ed]'
                />
              </div>
            </div>

            {activeError && (
              <div
                role='alert'
                className='mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-200'
              >
                <AlertCircle className='h-4 w-4 shrink-0 text-rose-400 mt-0.5' />
                <span>{activeError}</span>
              </div>
            )}

            {activeStatus && !activeError && (
              <div
                role='status'
                className='mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-200'
              >
                <CheckCircle2 className='h-4 w-4 shrink-0 text-emerald-400 mt-0.5' />
                <span>{activeStatus}</span>
              </div>
            )}

            <div className='mt-4 flex items-center justify-center sm:justify-between gap-2 text-[11px] sm:text-xs text-slate-400  select-none'>
              <span className='inline-flex items-center gap-1.5'>
                <Lock className='h-3.5 w-3.5 text-[#1fc4ed]/80 shrink-0' />
                <span>We Ensure Your Data will be Private &amp; encrypted </span>
              </span>
              <span className='hidden sm:inline text-slate-500'>ATS-ready parser</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
