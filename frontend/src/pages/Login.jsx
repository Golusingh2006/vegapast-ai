import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/vegapastLogo.svg'
import GoogleAuthButton from '../components/GoogleAuthButton'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()

  const redirectTo = location.state?.from?.pathname || '/'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true })
    }
  }, [isAuthenticated, navigate, redirectTo])

  const handleSuccess = (user) => {
    toast.success(`Welcome back, ${user?.name || 'User'}!`)
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className='min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12'>
      <div className='w-full max-w-md rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 shadow-sm'>
        <Link
          to='/'
          className='inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 mb-6'
        >
          <ArrowLeft className='h-4 w-4' />
          <span>Back to Home</span>
        </Link>

        <div className='flex flex-col items-center text-center mb-6'>
          <div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 p-2 shadow-sm mb-3'>
            <img src={logo} alt='VEGAPAST AI Logo' className='h-full w-full object-contain' />
          </div>
          <h1 className='text-2xl font-bold text-slate-900'>Sign in to VEGAPAST AI</h1>
          <p className='text-sm text-slate-500 mt-1'>
            Access your resume analyses, ATS score history, and credit balance.
          </p>
        </div>

        <GoogleAuthButton
          mode='signin_with'
          onSuccess={handleSuccess}
          onError={(msg) => {
            setError(msg)
            if (msg) toast.error(msg)
          }}
        />

        {error && (
          <div
            role='alert'
            className='mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 text-center'
          >
            {error}
          </div>
        )}

        <div className='mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500'>
          <ShieldCheck className='h-4 w-4 text-indigo-600' />
          <span>Protected by Google OAuth &amp; HTTP-only JWT cookies</span>
        </div>

        <p className='mt-4 text-center text-xs text-slate-500'>
          New to VEGAPAST AI?{' '}
          <Link to='/signup' className='font-semibold text-indigo-600 hover:underline'>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
