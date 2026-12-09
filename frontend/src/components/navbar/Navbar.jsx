import React, { useState } from 'react'
import { Coins, History, LogIn, LogOut, Menu, Sparkles, User as UserIcon, UserPlus, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/vegapastLogo.svg'
import { useAuth } from '../../context/AuthContext'
import { useCredits } from '../../context/CreditContext'

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const { credits } = useCredits()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleAboutClick = () => {
    setMobileOpen(false)
    if (location.pathname !== '/') {
      navigate('/#about')
      setTimeout(() => {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return
    }
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleLogout = async () => {
    setMobileOpen(false)
    await logout()
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`

  const userInitial = (user?.name || user?.email || 'U').trim().charAt(0).toUpperCase()

  return (
    <header className='sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md'>
      <nav
        aria-label='Primary Navigation'
        className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4'
      >
        {/* Brand */}
        <Link
          to='/'
          onClick={() => setMobileOpen(false)}
          className='flex items-center gap-2.5 group'
        >
          <div className='flex h-12 w-14 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105'>
            <img src={logo} alt='VEGAPAST AI Logo' className='h-full w-full object-contain' />
          </div>
          <div className='flex flex-col leading-none'>
            <span className='text-base font-extrabold tracking-tight bg-indigo-600 bg-clip-text text-transparent'>
              VEGAPAST AI
            </span>
            <span className='text-[10px] font-semibold tracking-wider text-slate-500'>
              RESUME ANALYZER
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className='hidden md:flex items-center gap-1'>
          <NavLink to='/' end className={linkClass}>
            Home
          </NavLink>

          {isAuthenticated && (
            <NavLink to='/history' className={linkClass}>
              Resume Analysis History
            </NavLink>
          )}

          <button
            type='button'
            onClick={handleAboutClick}
            className='rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900'
          >
            About
          </button>
        </div>

        {/* Desktop Auth / Credits Controls */}
        <div className='hidden md:flex items-center gap-2.5'>
          {isAuthenticated ? (
            <>
              <Link
                to='/payment'
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all hover:shadow-xs ${
                  credits < 70
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <Coins className='h-3.5 w-3.5' />
                <span>Available Credits: {credits}</span>
              </Link>

              <Link
                to='/profile'
                className='inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-200 hover:bg-white'
              >
                <span className='flex h-6 w-6 items-center justify-center rounded-full shadow-sm bg-blue-700 text-[11px] font-bold text-white'>
                  {userInitial}
                </span>
                <span className='max-w-[120px] truncate'>{user?.name}</span>
              </Link>

              <button
                type='button'
                onClick={handleLogout}
                className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700'
              >
                <LogOut className='h-3.5 w-3.5' />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to='/login'
                className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50'
              >
                <LogIn className='h-4 w-4' />
                <span>Login</span>
              </Link>
              <Link
                to='/signup'
                className='inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110'
              >
                <Sparkles className='h-4 w-4' />
                <span>Get Started</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className='flex md:hidden items-center gap-2'>
          {isAuthenticated && (
            <Link
              to='/payment'
              className='inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700'
            >
              <Coins className='h-3.5 w-3.5' />
              <span>{credits}</span>
            </Link>
          )}
          <button
            type='button'
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label='Toggle navigation menu'
            className='rounded-xl border border-slate-200 bg-white p-2 text-slate-700'
          >
            {mobileOpen ? <X className='h-5 w-5' /> : <Menu className='h-5 w-5' />}
          </button>
        </div>
      </nav>

      {/* Mobile Collapsible Drawer */}
      {mobileOpen && (
        <div className='md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2'>
          <Link
            to='/'
            onClick={() => setMobileOpen(false)}
            className='block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
          >
            Home
          </Link>

          {isAuthenticated && (
            <>
              <Link
                to='/history'
                onClick={() => setMobileOpen(false)}
                className='flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
              >
                <History className='h-4 w-4 text-indigo-600' />
                <span>Resume Analysis History</span>
              </Link>
              <Link
                to='/payment'
                onClick={() => setMobileOpen(false)}
                className='flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
              >
                <span className='inline-flex items-center gap-2'>
                  <Coins className='h-4 w-4 text-indigo-600' />
                  <span>Available Credits</span>
                </span>
                <span className='font-bold text-indigo-700'>{credits}</span>
              </Link>
              <Link
                to='/profile'
                onClick={() => setMobileOpen(false)}
                className='flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
              >
                <UserIcon className='h-4 w-4 text-indigo-600' />
                <span>Profile ({user?.name})</span>
              </Link>
            </>
          )}

          <button
            type='button'
            onClick={handleAboutClick}
            className='w-full text-left rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
          >
            About
          </button>

          <div className='pt-2 border-t border-slate-200 flex gap-2'>
            {isAuthenticated ? (
              <button
                type='button'
                onClick={handleLogout}
                className='w-full inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700'
              >
                <LogOut className='h-4 w-4' />
                <span>Logout</span>
              </button>
            ) : (
              <>
                <Link
                  to='/login'
                  onClick={() => setMobileOpen(false)}
                  className='flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700'
                >
                  <LogIn className='h-4 w-4' />
                  <span>Login</span>
                </Link>
                <Link
                  to='/signup'
                  onClick={() => setMobileOpen(false)}
                  className='flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white'
                >
                  <UserPlus className='h-4 w-4' />
                  <span>Sign Up</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
