import React, { useEffect, useRef, useState } from 'react'
import AnalysisDashboard from '../components/AnalysisDashboard'
import AnalysisHistory from '../components/AnalysisHistory'
import {
  analyzeResume,
  deleteAnalysisHistory,
  getAnalysisHistory,
  reanalyzeSavedResume,
} from '../services/analysis.api'
import { getApiErrorMessage } from '../services/resume.api'
import Hero from './Hero'
import Navbar from './Navbar'

function Home({ user, onLoginClick, onSignupClick, onLogout }) {
  const dashboardRef = useRef(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const [analysisStatus, setAnalysisStatus] = useState('')
  const [activeAnalysis, setActiveAnalysis] = useState(null)
  const [history, setHistory] = useState([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)

  useEffect(() => {
    let active = true

    const fetchHistory = async () => {
      try {
        const response = await getAnalysisHistory()
        const records = Array.isArray(response?.data) ? response.data : []
        if (active) {
          setHistory(records)
          if (records.length > 0) {
            setActiveAnalysis((prev) => prev ?? records[0])
          }
        }
      } catch {
        // Keep UI functional even if backend isn't running yet
      } finally {
        if (active) {
          setIsLoadingHistory(false)
        }
      }
    }

    fetchHistory()
    return () => {
      active = false
    }
  }, [])

  const scrollToDashboard = () => {
    setTimeout(() => {
      dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const handleFileSelect = () => {
    setAnalysisError('')
    setAnalysisStatus('')
  }

  const handleAnalyze = async ({ file, targetRole, jobDescription }) => {
    if (!file || isAnalyzing) return

    setIsAnalyzing(true)
    setAnalysisError('')
    setAnalysisStatus('')

    try {
      const response = await analyzeResume({ file, targetRole, jobDescription })
      const report = response?.data
      const message = `"${file.name}" analyzed by AI (Fit Score: ${report?.atsScore ?? '--'}%) & saved to history.`

      setAnalysisStatus(message)
      if (report) {
        setActiveAnalysis(report)
        setHistory((prev) => [report, ...prev.filter((item) => item.id !== report.id)])
        scrollToDashboard()
      }

      return { ...response, message }
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to analyze resume.')
      setAnalysisError(message)
      throw new Error(message)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleReanalyze = async ({ resumeId, targetRole, jobDescription }) => {
    if (!resumeId || isAnalyzing) return

    setIsAnalyzing(true)
    setAnalysisError('')
    setAnalysisStatus('')

    try {
      const response = await reanalyzeSavedResume({
        resumeId,
        targetRole,
        jobDescription,
      })
      const report = response?.data
      if (report) {
        setActiveAnalysis(report)
        setHistory((prev) => [report, ...prev.filter((item) => item.id !== report.id)])
        setAnalysisStatus(
          `Re-analyzed "${report.resumeName}" by AI (Fit Score: ${report.atsScore}%).`
        )
      }
    } catch (error) {
      setAnalysisError(getApiErrorMessage(error, 'Failed to re-analyze resume.'))
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSelectHistory = (record) => {
    setActiveAnalysis(record)
    scrollToDashboard()
  }

  const handleDeleteHistory = async (id) => {
    try {
      await deleteAnalysisHistory(id)
      setHistory((prev) => {
        const remaining = prev.filter((item) => item.id !== id)
        if (activeAnalysis?.id === id) {
          setActiveAnalysis(remaining[0] ?? null)
        }
        return remaining
      })
    } catch (error) {
      setAnalysisError(getApiErrorMessage(error, 'Failed to delete analysis history item.'))
    }
  }

  return (
    <div>
      <div>
        <Navbar
          user={user}
          onLoginClick={onLoginClick}
          onSignupClick={onSignupClick}
          onLogout={onLogout}
        />
      </div>

      <div>
        <Hero
          onFileSelect={handleFileSelect}
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
          serverError={analysisError}
          serverStatus={analysisStatus}
        />
      </div>

      <div ref={dashboardRef}>
        <AnalysisDashboard
          analysis={activeAnalysis}
          onReanalyze={handleReanalyze}
          isReanalyzing={isAnalyzing}
        />
      </div>

      <AnalysisHistory
        history={history}
        activeAnalysisId={activeAnalysis?.id}
        isLoading={isLoadingHistory}
        onSelectAnalysis={handleSelectHistory}
        onDeleteAnalysis={handleDeleteHistory}
      />
    </div>
  )
}

export default Home
