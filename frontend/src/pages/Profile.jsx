import React from 'react'
import { Coins, CreditCard, History, Mail, User as UserIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCredits } from '../context/CreditContext'

function Profile() {
  const { user } = useAuth()
  const { credits, analysisCost } = useCredits()

  const initial = (user?.name || user?.email || 'U').trim().charAt(0).toUpperCase()

  return (
    <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6'>
      <div className='rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm'>
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div className='flex items-center gap-4'>
            <div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-400 text-2xl font-extrabold text-white shadow-sm'>
              {initial}
            </div>
            <div>
              <h1 className='text-xl sm:text-2xl font-bold text-slate-900 m-0'>
                {user?.name}
              </h1>
              <p className='mt-1 flex items-center gap-1.5 text-sm text-slate-500'>
                <Mail className='h-4 w-4' />
                <span>{user?.email}</span>
              </p>
            </div>
          </div>

          <div className='rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3'>
            <p className='text-xs font-semibold text-indigo-600'>Available Credits</p>
            <p className='text-2xl font-extrabold text-indigo-900 flex items-center gap-1.5'>
              <Coins className='h-5 w-5 text-indigo-600' />
              <span>{credits}</span>
            </p>
            <p className='text-[11px] text-indigo-700 mt-0.5'>
              {Math.floor(credits / analysisCost)} full analyses remaining
            </p>
          </div>
        </div>

        <div className='mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3'>
          <Link
            to='/'
            className='inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100'
          >
            <UserIcon className='h-4 w-4 text-indigo-600' />
            <span>Analyze Resume</span>
          </Link>
          <Link
            to='/history'
            className='inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100'
          >
            <History className='h-4 w-4 text-indigo-600' />
            <span>Analysis History</span>
          </Link>
          <Link
            to='/payment'
            className='inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:brightness-110'
          >
            <CreditCard className='h-4 w-4' />
            <span>Buy Credits</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Profile
