import React, { useRef, useState } from 'react'
import { Coins, FileCheck2, Shield, Sparkles } from 'lucide-react'
import AnalysisResultDashboard from '../components/analysis/AnalysisResultDashboard'
import HeroSection from '../components/hero/HeroSection'

function Home() {
  const resultRef = useRef(null)
  const [latestAnalysis, setLatestAnalysis] = useState(null)

  const handleAnalysisComplete = (report) => {
    if (!report) return
    setLatestAnalysis(report)
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  return (
    <div>
      <HeroSection onAnalysisComplete={handleAnalysisComplete} />

      <div ref={resultRef}>
        <AnalysisResultDashboard analysis={latestAnalysis} />
      </div>

      {/* About Section */}
      <section
        id='about'
        className='border-t border-slate-200/80 bg-white py-14 sm:py-16'
      >
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-2xl'>
            <span className='inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-700'>
              <Sparkles className='h-3.5 w-3.5' />
              About VEGAPAST AI
            </span>
            <h2 className='mt-3 text-2xl sm:text-3xl font-bold text-slate-900'>
              Built to give job seekers honest, actionable resume feedback
            </h2>
            <p className='mt-3 text-sm sm:text-base text-slate-600 leading-relaxed'>
              VEGAPAST AI evaluates your resume against actual job descriptions using AI
              hiring intelligence—saving your documents securely in MongoDB GridFS and
              tracking every analysis in your private history.
            </p>
          </div>

          <div className='mt-8 grid grid-cols-1 md:grid-cols-3 gap-6'>
            <div className='rounded-2xl border border-slate-200 bg-slate-50/70 p-6'>
              <FileCheck2 className='h-6 w-6 text-indigo-600 mb-3' />
              <h3 className='text-base font-bold text-slate-900'>PDF &amp; DOCX Parsing</h3>
              <p className='mt-1.5 text-sm text-slate-600'>
                Clean text extraction up to 2MB with persisted GridFS document storage and
                instant download access.
              </p>
            </div>
            <div className='rounded-2xl border border-slate-200 bg-slate-50/70 p-6'>
              <Coins className='h-6 w-6 text-purple-600 mb-3' />
              <h3 className='text-base font-bold text-slate-900'>Transparent Credits</h3>
              <p className='mt-1.5 text-sm text-slate-600'>
                New accounts start with 500 credits. Each deep AI analysis costs 70 credits
                with automatic refund protection if a request fails.
              </p>
            </div>
            <div className='rounded-2xl border border-slate-200 bg-slate-50/70 p-6'>
              <Shield className='h-6 w-6 text-emerald-600 mb-3' />
              <h3 className='text-base font-bold text-slate-900'>Private &amp; Secure</h3>
              <p className='mt-1.5 text-sm text-slate-600'>
                Google authentication with HTTP-only JWT cookies and Razorpay signature
                verification handled entirely on the backend.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
