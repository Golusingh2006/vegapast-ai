import React from 'react'
import { Toaster } from 'react-hot-toast'
import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Navbar from './components/navbar/Navbar'
import { AuthProvider } from './context/AuthContext'
import { CreditProvider } from './context/CreditContext'
import History from './pages/History'
import Home from './pages/Home'
import Login from './pages/Login'
import PaymentDashboard from './pages/PaymentDashboard'
import Profile from './pages/Profile'
import Signup from './pages/Signup'
import ProtectedRoute from './routes/ProtectedRoute'

const CURRENT_YEAR = new Date().getFullYear()

function App() {
  return (
    <AuthProvider>
      <CreditProvider>
        <div className='min-h-screen flex flex-col bg-slate-50 text-slate-900'>
          <Navbar />

          <main className='flex-1'>
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/login' element={<Login />} />
              <Route path='/signup' element={<Signup />} />
              <Route
                path='/history'
                element={
                  <ProtectedRoute>
                    <History />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/payment'
                element={
                  <ProtectedRoute>
                    <PaymentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/profile'
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route path='*' element={<Navigate to='/' replace />} />
            </Routes>
          </main>

          <footer className='border-t border-slate-200 bg-white py-6'>
            <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500'>
              <span>
                &copy; {CURRENT_YEAR} VEGAPAST AI. All rights reserved.
              </span>
              <span>AI Resume Analyzer &bull; 70 credits per analysis</span>
            </div>
          </footer>

          <Toaster position='top-right' toastOptions={{ duration: 3500 }} />
        </div>
      </CreditProvider>
    </AuthProvider>
  )
}

export default App
