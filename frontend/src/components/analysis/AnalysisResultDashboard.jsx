import React, { useState } from 'react'
import toast from 'react-hot-toast'
import {
  AlertOctagon,
  AlertTriangle,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  History,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getResumeDownloadUrl } from '../../api/resumeApi'

function getScoreColors(score) {
  if (score >= 85) {
    return {
      stroke: '#059669',
      badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      label: 'Excellent Match',
    }
  }
  if (score >= 70) {
    return {
      stroke: '#4f46e5',
      badge: 'border-indigo-200 bg-indigo-50 text-indigo-700',
      label: 'Strong Contender',
    }
  }
  if (score >= 50) {
    return {
      stroke: '#d97706',
      badge: 'border-amber-200 bg-amber-50 text-amber-700',
      label: 'Needs Tailoring',
    }
  }
  return {
    stroke: '#e11d48',
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
    label: 'Critical Gaps',
  }
}

function getVerdictStyle(verdict) {
  if (verdict === 'Apply') return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (verdict === 'Upskill First') return 'border-amber-200 bg-amber-50 text-amber-700'
  return 'border-rose-200 bg-rose-50 text-rose-700'
}

function AnalysisResultDashboard({ analysis }) {
  const [copied, setCopied] = useState(false)

  if (!analysis) return null

  const atsScore = typeof analysis.atsScore === 'number' ? analysis.atsScore : 0
  const scoreColor = getScoreColors(atsScore)
  const radius = 64
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, atsScore)) / 100)

  const skills = Array.isArray(analysis.skills) ? analysis.skills : []
  const matchedKeywords = Array.isArray(analysis.matchedKeywords) ? analysis.matchedKeywords : []
  const missingSkills = Array.isArray(analysis.missingSkills) ? analysis.missingSkills : []
  const missingKeywords = Array.isArray(analysis.missingKeywords) ? analysis.missingKeywords : []
  const strengths = Array.isArray(analysis.strengths) ? analysis.strengths : []
  const weaknesses = Array.isArray(analysis.weaknesses) ? analysis.weaknesses : []
  const improvements = Array.isArray(analysis.improvements) ? analysis.improvements : []
  const spiralRings = Array.isArray(analysis.spiralRings) ? analysis.spiralRings : []
  const verdict = analysis.recommendationVerdict || 'Upskill First'

  const handleCopyReport = async () => {
    const lines = [
      `VEGAPAST AI Analysis — ${analysis.resumeName || 'Resume'}`,
      `ATS Score: ${atsScore}/100 (${analysis.grade || scoreColor.label})`,
      `Recommendation: ${verdict}`,
      analysis.realityCheck ? `Reality Check: ${analysis.realityCheck}` : '',
      `Matched Skills: ${skills.join(', ') || 'None'}`,
      `Missing Skills: ${missingSkills.join(', ') || 'None'}`,
    ].filter(Boolean)

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      toast.success('Summary copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Clipboard permission denied')
    }
  }

  return (
    <section
      aria-label='Analysis Result Dashboard'
      className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-6'
    >
      {/* Top Action Bar */}
      <div className='rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4'>
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-700'>
              <Sparkles className='h-3.5 w-3.5' />
              AI Analysis Result
            </span>
            {analysis.targetRole && (
              <span className='inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700'>
                <Briefcase className='h-3 w-3' />
                {analysis.targetRole}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getVerdictStyle(
                verdict
              )}`}
            >
              <Compass className='h-3.5 w-3.5' />
              Verdict: {verdict}
            </span>
          </div>
          <h2 className='mt-2 truncate text-xl sm:text-2xl font-bold text-slate-900 m-0'>
            {analysis.resumeName || 'Analyzed Resume'}
          </h2>
          <p className='mt-1 text-xs sm:text-sm text-slate-500'>
            {analysis.wordCount ?? 0} words
            {analysis.pageCount ? ` • ${analysis.pageCount} page(s)` : ''}
            {analysis.creditsConsumed ? ` • ${analysis.creditsConsumed} credits used` : ''}
            {analysis.analyzedAt
              ? ` • ${new Date(analysis.analyzedAt).toLocaleString()}`
              : ''}
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2.5 shrink-0'>
          <button
            type='button'
            onClick={handleCopyReport}
            className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50'
          >
            {copied ? <Check className='h-4 w-4 text-emerald-600' /> : <Copy className='h-4 w-4' />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {analysis.resumeId && (
            <a
              href={getResumeDownloadUrl(analysis.resumeId)}
              download={analysis.resumeName}
              className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50'
            >
              <Download className='h-4 w-4' />
              <span>Download</span>
            </a>
          )}

          <Link
            to='/history'
            className='inline-flex items-center gap-1.5 rounded-xl bg-sky-600 to-purple-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:brightness-110'
          >
            <History className='h-4 w-4' />
            <span>Resume Analysis History</span>
          </Link>
        </div>
      </div>

      {/* A. ATS SCORE + SUB-METRICS CHART */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
        <div className='lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-center text-center'>
          <div className='flex w-full items-center justify-between mb-4'>
            <h3 className='text-base font-bold text-slate-900 m-0'>ATS Score</h3>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${scoreColor.badge}`}>
              {analysis.grade || scoreColor.label}
            </span>
          </div>

          <div className='relative flex items-center justify-center w-44 h-44'>
            <svg viewBox='0 0 160 160' className='w-full h-full -rotate-90'>
              <circle
                cx='80'
                cy='80'
                r={radius}
                fill='none'
                stroke='#e2e8f0'
                strokeWidth='12'
              />
              <circle
                cx='80'
                cy='80'
                r={radius}
                fill='none'
                stroke={scoreColor.stroke}
                strokeWidth='12'
                strokeLinecap='round'
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </svg>
            <div className='absolute inset-0 flex flex-col items-center justify-center'>
              <span className='text-3xl font-extrabold text-slate-900'>{atsScore}</span>
              <span className='text-xs font-semibold text-slate-400'>/ 100</span>
            </div>
          </div>

          <p className='mt-4 text-xs sm:text-sm text-slate-600 leading-relaxed'>
            {analysis.realityCheck ||
              'ATS compatibility score generated by AI based on your resume and target job requirements.'}
          </p>
        </div>

        {/* Sub-metrics Chart (Recharts) */}
        <div className='lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between'>
          <div>
            <h3 className='text-base font-bold text-slate-900 m-0'>Dimension Breakdown</h3>
            <p className='text-xs text-slate-500 mt-0.5'>
              Backend AI breakdown across job fit dimensions
            </p>
          </div>

          {spiralRings.length > 0 ? (
            <div className='mt-4 h-60 w-full'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart data={spiralRings} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray='3 3' stroke='#f1f5f9' />
                  <XAxis dataKey='label' tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey='value' fill='#4f46e5' radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className='text-sm text-slate-500 py-10 text-center'>
              Dimension metrics were not returned for this analysis.
            </p>
          )}
        </div>
      </div>

      {/* B. SKILLS MATCHED & C. MISSING SKILLS */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
        <div className='lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm'>
          <div className='flex items-center justify-between gap-2 mb-4'>
            <div className='flex items-center gap-2'>
              <CheckCircle2 className='h-5 w-5 text-emerald-600' />
              <h3 className='text-base font-bold text-slate-900 m-0'>
                Skills Matched with Job Description
              </h3>
            </div>
            {typeof analysis.keywordMatchPercentage === 'number' && (
              <span className='rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700'>
                {analysis.keywordMatchPercentage}% Match
              </span>
            )}
          </div>

          {skills.length === 0 && matchedKeywords.length === 0 ? (
            <p className='text-sm text-slate-500'>No matched skills reported.</p>
          ) : (
            <div className='space-y-4'>
              {skills.length > 0 && (
                <div>
                  <p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2'>
                    Resume Skills Found
                  </p>
                  <div className='flex flex-wrap gap-2'>
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className='rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700'
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {matchedKeywords.length > 0 && (
                <div>
                  <p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2'>
                    Matched JD Keywords
                  </p>
                  <div className='flex flex-wrap gap-2'>
                    {matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className='rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700'
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm'>
          <div className='flex items-center justify-between gap-2 mb-4'>
            <div className='flex items-center gap-2'>
              <AlertTriangle className='h-5 w-5 text-amber-600' />
              <h3 className='text-base font-bold text-slate-900 m-0'>Missing Skills</h3>
            </div>
            <span className='rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700'>
              {missingSkills.length} missing
            </span>
          </div>

          {missingSkills.length === 0 && missingKeywords.length === 0 ? (
            <p className='text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3'>
              No critical missing skills identified for this job description.
            </p>
          ) : (
            <div className='space-y-4'>
              {missingSkills.length > 0 && (
                <div className='flex flex-wrap gap-2'>
                  {missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className='rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800'
                    >
                      + {skill}
                    </span>
                  ))}
                </div>
              )}

              {missingKeywords.length > 0 && (
                <div>
                  <p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2'>
                    Missing Job Description Keywords
                  </p>
                  <div className='flex flex-wrap gap-1.5'>
                    {missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className='rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600'
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* D. RESUME STRENGTHS & E. IMPROVEMENT SUGGESTIONS */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
        <div className='lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm'>
          <div className='flex items-center gap-2 mb-4'>
            <CheckCircle2 className='h-5 w-5 text-indigo-600' />
            <h3 className='text-base font-bold text-slate-900 m-0'>Resume Strengths</h3>
          </div>

          {strengths.length === 0 ? (
            <p className='text-sm text-slate-500'>No strengths summary returned.</p>
          ) : (
            <ul className='space-y-2.5 text-sm text-slate-700'>
              {strengths.map((str, idx) => (
                <li key={idx} className='flex items-start gap-2.5'>
                  <CheckCircle2 className='h-4 w-4 text-emerald-600 shrink-0 mt-1' />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          )}

          {(analysis.sections?.detected?.length > 0 || analysis.sections?.missing?.length > 0) && (
            <div className='mt-5 pt-4 border-t border-slate-100'>
              <p className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2'>
                Section Coverage
              </p>
              <div className='flex flex-wrap gap-1.5'>
                {(analysis.sections.detected || []).map((s) => (
                  <span
                    key={s}
                    className='rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs text-emerald-700'
                  >
                    {s}
                  </span>
                ))}
                {(analysis.sections.missing || []).map((s) => (
                  <span
                    key={s}
                    className='rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-xs text-rose-700'
                  >
                    Missing: {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className='lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5'>
          <div>
            <div className='flex items-center gap-2 mb-3'>
              <ShieldAlert className='h-5 w-5 text-rose-600' />
              <h3 className='text-base font-bold text-slate-900 m-0'>
                Weaknesses &amp; Critical Gaps
              </h3>
            </div>
            {weaknesses.length === 0 ? (
              <p className='text-sm text-slate-500'>No major weaknesses flagged.</p>
            ) : (
              <div className='space-y-2.5'>
                {weaknesses.map((w, idx) => (
                  <div
                    key={idx}
                    className='rounded-xl border border-rose-100 bg-rose-50/50 p-3.5'
                  >
                    <p className='flex items-center gap-1.5 text-sm font-semibold text-rose-900'>
                      <AlertOctagon className='h-4 w-4 text-rose-600 shrink-0' />
                      {w.title}
                    </p>
                    <p className='mt-1 text-xs sm:text-sm text-slate-700'>{w.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='pt-4 border-t border-slate-100'>
            <div className='flex items-center gap-2 mb-3'>
              <Wrench className='h-5 w-5 text-indigo-600' />
              <h3 className='text-base font-bold text-slate-900 m-0'>
                Improvement Suggestions
              </h3>
            </div>
            {improvements.length === 0 ? (
              <p className='text-sm text-slate-500'>No extra improvement suggestions returned.</p>
            ) : (
              <div className='space-y-3'>
                {improvements.map((imp, idx) => (
                  <div
                    key={idx}
                    className='rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2'
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <span className='text-xs font-bold text-indigo-700'>
                        {idx + 1}. {imp.category || 'Improvement'}
                      </span>
                      <span className='rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600'>
                        {imp.priority || 'Medium'} Priority
                      </span>
                    </div>
                    <p className='text-sm font-semibold text-slate-900'>{imp.title}</p>
                    <p className='text-xs sm:text-sm text-slate-600'>{imp.action}</p>
                    {imp.example && (
                      <div className='rounded-lg bg-white border border-slate-200 p-2.5 text-xs text-slate-700'>
                        <span className='inline-flex items-center gap-1 font-semibold text-amber-700 mr-1.5'>
                          <Lightbulb className='h-3.5 w-3.5' />
                          Example:
                        </span>
                        {imp.example}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AnalysisResultDashboard
