import React from 'react'
import { LogIn, LogOut, UserPlus } from 'lucide-react'
import logo from '../assets/vegapastLogo.svg'

function Navbar({ user, onLoginClick, onSignupClick, onLogout }) {
  return (
    <header className='sticky top-0 z-40 w-full border-b border-[#1fc4ed]/20 bg-slate-950/75 backdrop-blur-xl'>
      <nav className='max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 h-16 flex items-center justify-between gap-4'>
        <div className='flex items-center gap-2.5'>
          <img src={logo} alt='Vegapast Logo' className='h-9 w-9 object-contain' />
          <div className='flex flex-col leading-none'>
            <span className='text-sm sm:text-base font-extrabold text-[#1fc4ed]'>
              VEGAPAST
            </span>
            <span className='text-[10px] font-semibold tracking-wider text-indigo-300'>
              RESUME ANALYZER
            </span>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          {user ? (
            <>
              <span className='hidden sm:inline-block rounded-lg border border-[#1fc4ed]/30 bg-[#1fc4ed]/10 px-2.5 py-1 text-xs font-semibold text-[#1fc4ed]'>
                {user.credits ?? 0} Credits
              </span>
              <span className='max-w-[140px] truncate rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200'>
                {user.name}
              </span>
              <button
                type='button'
                onClick={onLogout}
                className='inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-rose-500/50 hover:text-rose-300'
              >
                <LogOut className='h-3.5 w-3.5' />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <button
                type='button'
                onClick={onLoginClick}
                className='inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-[#1fc4ed]/60 hover:text-[#1fc4ed]'
              >
                <LogIn className='h-4 w-4' />
                <span>Login</span>
              </button>
              <button
                type='button'
                onClick={onSignupClick}
                className='inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1fc4ed] to-[#4c4ab0] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:brightness-110'
              >
                <UserPlus className='h-4 w-4' />
                <span>Sign Up</span>
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
