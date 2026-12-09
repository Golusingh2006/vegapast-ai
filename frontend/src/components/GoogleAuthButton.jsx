import React, { useEffect, useRef, useState } from 'react'
import { getApiErrorMessage } from '../api/axiosInstance'
import { useAuth } from '../context/AuthContext'

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '793220314384-gq86k34bska36gtsgm0m24qob594tv7k.apps.googleusercontent.com'

function decodeGoogleToken(token) {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join('')
  )
  return JSON.parse(jsonPayload)
}

function GoogleAuthButton({ mode = 'signup_with', onSuccess, onError }) {
  const buttonRef = useRef(null)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const { loginWithGoogle } = useAuth()
  const [loading, setLoading] = useState(false)
  const [sdkReady, setSdkReady] = useState(false)
  const [sdkTimedOut, setSdkTimedOut] = useState(false)

  useEffect(() => {
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
  }, [onSuccess, onError])

  useEffect(() => {
    let active = true

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) {
        return false
      }

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) {
            onErrorRef.current?.('Google did not return a login credential.')
            return
          }

          setLoading(true)
          onErrorRef.current?.('')

          try {
            const payload = decodeGoogleToken(response.credential)
            const user = await loginWithGoogle({
              name: payload.name,
              email: payload.email,
              credential: response.credential,
            })

            if (active) {
              onSuccessRef.current?.(user)
            }
          } catch (err) {
            if (active) {
              onErrorRef.current?.(getApiErrorMessage(err, 'Google authentication failed.'))
            }
          } finally {
            if (active) {
              setLoading(false)
            }
          }
        },
      })

      buttonRef.current.innerHTML = ''
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        text: mode,
        shape: 'pill',
        width: 320,
      })

      setSdkReady(true)
      setSdkTimedOut(false)
      return true
    }

    if (!initGoogleButton()) {
      const timer = setInterval(() => {
        if (initGoogleButton()) {
          clearInterval(timer)
        }
      }, 200)

      const stopTimer = setTimeout(() => {
        clearInterval(timer)
        if (active && !window.google?.accounts?.id) {
          setSdkTimedOut(true)
        }
      }, 8000)

      return () => {
        active = false
        clearInterval(timer)
        clearTimeout(stopTimer)
      }
    }

    return () => {
      active = false
    }
  }, [mode, loginWithGoogle])

  return (
    <div className='flex flex-col items-center justify-center gap-3'>
      <div
        ref={buttonRef}
        className={`flex justify-center ${loading ? 'opacity-60 pointer-events-none' : ''}`}
      />
      {!sdkReady && !sdkTimedOut && (
        <p className='text-xs text-slate-400'>Loading Google Sign-In button...</p>
      )}
      {!sdkReady && sdkTimedOut && (
        <p className='text-xs text-rose-600 text-center'>
          Google Sign-In failed to load. Check internet connection or disable ad-blockers for accounts.google.com.
        </p>
      )}
      {loading && (
        <p className='text-xs font-medium text-indigo-600'>
          Verifying your Google account with server...
        </p>
      )}
    </div>
  )
}

export default GoogleAuthButton
