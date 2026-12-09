import React, { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Loader2,
  Receipt,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { getApiErrorMessage } from '../api/axiosInstance'
import {
  CREDIT_PACKAGES,
  createPaymentOrder,
  getPaymentHistory,
  markPaymentFailed,
  verifyPayment,
} from '../api/paymentApi'
import { CardSkeleton } from '../components/common/SkeletonLoader'
import { useAuth } from '../context/AuthContext'
import { useCredits } from '../context/CreditContext'

function loadRazorpayCheckoutScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

function getStatusBadge(status) {
  if (status === 'paid') {
    return (
      <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700'>
        <CheckCircle2 className='h-3.5 w-3.5' />
        Paid
      </span>
    )
  }
  if (status === 'failed') {
    return (
      <span className='inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700'>
        <XCircle className='h-3.5 w-3.5' />
        Failed
      </span>
    )
  }
  return (
    <span className='inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700'>
      <Clock className='h-3.5 w-3.5' />
      Pending
    </span>
  )
}

function PaymentDashboard() {
  const { user, setUser } = useAuth()
  const { credits, analysisCost, refreshCredits } = useCredits()

  const [processingId, setProcessingId] = useState(null)
  const [payments, setPayments] = useState([])
  const [loadingPayments, setLoadingPayments] = useState(true)
  const [paymentError, setPaymentError] = useState('')

  const loadPayments = useCallback(async () => {
    try {
      const res = await getPaymentHistory()
      setPayments(Array.isArray(res?.data) ? res.data : [])
    } catch {
      // Handled silently if none yet
    } finally {
      setLoadingPayments(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const fetchInitialPayments = async () => {
      try {
        const res = await getPaymentHistory()
        if (active) {
          setPayments(Array.isArray(res?.data) ? res.data : [])
        }
      } catch {
        // Handled silently if none yet
      } finally {
        if (active) {
          setLoadingPayments(false)
        }
      }
    }

    fetchInitialPayments()
    return () => {
      active = false
    }
  }, [])

  const handleBuyCredits = async (pkg) => {
    if (processingId) return
    setProcessingId(pkg.id)
    setPaymentError('')

    try {
      const order = await createPaymentOrder({
        planId: pkg.id,
        amount: pkg.price,
        credits: pkg.credits,
      })

      const loaded = await loadRazorpayCheckoutScript()
      const keyId = order.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID || ''

      if (!loaded || !window.Razorpay || !keyId) {
        const msg =
          'Razorpay checkout script or Key ID is unavailable. Order created as pending.'
        setPaymentError(msg)
        toast.error(msg)
        await loadPayments()
        return
      }

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'VEGAPAST AI',
        description: `${pkg.name} Plan (+${pkg.credits} credits)`,
        order_id: order.id,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#4f46e5' },
        handler: async (rzpResponse) => {
          try {
            const verified = await verifyPayment(rzpResponse)
            if (verified?.user) {
              setUser(verified.user)
            } else {
              await refreshCredits()
            }
            await loadPayments()
            toast.success(`Payment successful! +${pkg.credits} credits added.`)
          } catch (verifyErr) {
            const msg = getApiErrorMessage(verifyErr, 'Payment verification failed.')
            setPaymentError(msg)
            toast.error(msg)
            await loadPayments()
          }
        },
        modal: {
          ondismiss: async () => {
            await markPaymentFailed(order.id).catch(() => {})
            await loadPayments()
            toast('Payment cancelled. You can retry anytime.')
          },
        },
      })

      rzp.on('payment.failed', async () => {
        await markPaymentFailed(order.id).catch(() => {})
        await loadPayments()
        toast.error('Payment failed. Please try again.')
      })

      rzp.open()
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to initialize Razorpay order.')
      setPaymentError(msg)
      toast.error(msg)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8'>
      {/* Header & Current Balance Card */}
      <div className='rounded-2xl bg-blue-600 p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div>
          <span className='inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold'>
            <CreditCard className='h-3.5 w-3.5' />
            Razorpay Credits Billing
          </span>
          <h1 className='mt-2 text-2xl sm:text-3xl font-bold m-0'>
            Credit Packs &amp; Payment Dashboard
          </h1>
          <p className='mt-1 text-sm text-indigo-100'>
            Each AI resume analysis costs exactly {analysisCost} credits.
          </p>
        </div>

        <div className='rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 px-6 py-4 text-left sm:text-right shrink-0'>
          <p className='text-xs uppercase tracking-wider text-indigo-100 font-semibold'>
            Available Credits
          </p>
          <p className='text-3xl font-extrabold mt-0.5 flex items-center sm:justify-end gap-2'>
            <Coins className='h-6 w-6 text-amber-300' />
            <span>{credits}</span>
          </p>
        </div>
      </div>

      {paymentError && (
        <div
          role='alert'
          className='flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700'
        >
          <AlertCircle className='h-4 w-4 shrink-0 mt-0.5' />
          <span>{paymentError}</span>
        </div>
      )}

      {/* Credit Purchase Packages */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
        {CREDIT_PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className={`rounded-2xl bg-white p-6 shadow-sm flex flex-col justify-between gap-5 transition-all hover:shadow-md ${
              pkg.popular
                ? 'border-2 border-indigo-600 ring-4 ring-indigo-50'
                : 'border border-slate-200'
            }`}
          >
            <div>
              <div className='flex items-center justify-between gap-2'>
                <h2 className='text-base font-bold text-slate-900 m-0'>{pkg.name}</h2>
                {pkg.popular && (
                  <span className='inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700'>
                    <Sparkles className='h-3 w-3' />
                    Best Value
                  </span>
                )}
              </div>

              <div className='mt-3 flex items-baseline gap-1'>
                <span className='text-3xl font-extrabold text-slate-900'>₹{pkg.price}</span>
                <span className='text-xs text-slate-400'>INR</span>
              </div>

              <p className='mt-1 text-sm font-semibold text-indigo-600'>
                {pkg.credits.toLocaleString()} Credits
              </p>
              <p className='mt-2 text-xs text-slate-500 leading-relaxed'>
                {pkg.description}
              </p>
            </div>

            <button
              type='button'
              disabled={processingId === pkg.id}
              onClick={() => handleBuyCredits(pkg)}
              className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60'
            >
              {processingId === pkg.id ? (
                <>
                  <Loader2 className='h-4 w-4 animate-spin' />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Buy Credits</span>
              )}
            </button>
          </div>
        ))}
      </div>

      <div className='flex items-center gap-2 text-xs text-slate-500'>
        <ShieldCheck className='h-4 w-4 text-emerald-600 shrink-0' />
        <span>
          Payments are processed securely via Razorpay Checkout and verified via HMAC-SHA256
          signature on the backend before credits are added.
        </span>
      </div>

      {/* Payment History Table */}
      <div className='rounded-2xl bg-white border border-slate-200 p-6 shadow-sm'>
        <div className='flex items-center gap-2 mb-4'>
          <Receipt className='h-5 w-5 text-indigo-600' />
          <h2 className='text-lg font-bold text-slate-900 m-0'>Payment History</h2>
        </div>

        {loadingPayments ? (
          <CardSkeleton rows={3} />
        ) : payments.length === 0 ? (
          <p className='text-sm text-slate-500 py-6 text-center'>
            No payment transactions recorded yet.
          </p>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-400'>
                  <th className='py-3 pr-4'>Date</th>
                  <th className='py-3 pr-4'>Package</th>
                  <th className='py-3 pr-4'>Credits</th>
                  <th className='py-3 pr-4'>Amount</th>
                  <th className='py-3 pr-4'>Order ID</th>
                  <th className='py-3'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {payments.map((p) => (
                  <tr key={p._id} className='hover:bg-slate-50/70'>
                    <td className='py-3 pr-4 text-xs text-slate-600 whitespace-nowrap'>
                      {p.createdAt ? new Date(p.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className='py-3 pr-4 font-semibold text-slate-800 capitalize'>
                      {p.planId || 'Credit Pack'}
                    </td>
                    <td className='py-3 pr-4 font-semibold text-indigo-600'>
                      +{p.credits}
                    </td>
                    <td className='py-3 pr-4 font-medium text-slate-900'>₹{p.amount}</td>
                    <td className='py-3 pr-4 font-mono text-xs text-slate-500'>
                      {p.razorpayOrderId}
                    </td>
                    <td className='py-3'>{getStatusBadge(p.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default PaymentDashboard
