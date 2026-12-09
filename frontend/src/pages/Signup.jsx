import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/vegapastLogo.svg'
import GoogleAuthButton from '../components/GoogleAuthButton'
import { useAuth } from '../context/AuthContext'

function Signup() {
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
    toast.success(`Welcome to VEGAPAST AI, ${user?.name || 'User'}!`)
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
          <span className='rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-xs font-semibold text-indigo-700 mb-2'>
            Start with 500 Free Credits
          </span>
          <h1 className='text-2xl font-bold text-slate-900'>Sign Up with Google</h1>
          <p className='text-sm text-slate-500 mt-1'>
            Create your account in one click and analyze your first resume immediately.
          </p>
        </div>

        <div className='rounded-xl border border-slate-200 bg-slate-50/80 p-4 mb-6 space-y-2 text-xs text-slate-700'>
          <div className='flex items-center gap-2'>
            <CheckCircle2 className='h-4 w-4 text-emerald-600 shrink-0' />
            <span>500 starter credits included (70 credits per analysis)</span>
          </div>
          <div className='flex items-center gap-2'>
            <CheckCircle2 className='h-4 w-4 text-emerald-600 shrink-0' />
            <span>Private resume vault &amp; ATS score history</span>
          </div>
          <div className='flex items-center gap-2'>
            <ShieldCheck className='h-4 w-4 text-indigo-600 shrink-0' />
            <span>Verified Google OAuth authentication</span>
          </div>
        </div>

        <GoogleAuthButton
          mode='signup_with'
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

        <p className='mt-6 text-center text-xs text-slate-500'>
          Already have an account?{' '}
          <Link to='/login' className='font-semibold text-indigo-600 hover:underline'>
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Signup
