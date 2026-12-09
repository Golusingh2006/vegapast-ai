import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { PageSkeleton } from '../components/common/SkeletonLoader'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return <PageSkeleton />
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
