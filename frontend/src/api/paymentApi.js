import axiosInstance from './axiosInstance'

export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter',
    credits: 350,
    price: 99,
    description: '5 full AI resume analyses to kickstart your applications.',
  },
  {
    id: 'basic',
    name: 'Basic',
    credits: 750,
    price: 199,
    description: '10+ tailored job-fit analyses with keyword diagnostics.',
  },
  {
    id: 'pro',
    name: 'Pro',
    credits: 2000,
    price: 499,
    popular: true,
    description: '28+ analyses for active multi-role job searches.',
  },
  {
    id: 'premium',
    name: 'Premium',
    credits: 5000,
    price: 999,
    description: '70+ analyses for intensive career sprints and coaching.',
  },
]

export async function createPaymentOrder({ planId, amount, credits }) {
  const response = await axiosInstance.post('/payment/order', {
    planId,
    amount,
    credits,
  })
  return response.data
}

export async function verifyPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  const response = await axiosInstance.post('/payment/verify', {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  })
  return response.data
}

export async function markPaymentFailed(razorpay_order_id) {
  const response = await axiosInstance.post('/payment/fail', { razorpay_order_id })
  return response.data
}

export async function getPaymentHistory() {
  const response = await axiosInstance.get('/payment/history')
  return response.data
}
