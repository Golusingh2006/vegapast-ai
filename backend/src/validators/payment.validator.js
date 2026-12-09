/**
 * Validates `POST /api/payment/order` payload (`amount`, `credits`, optional `planId`).
 * @param {import('express').Request} req
 * @returns {string[]}
 */
export function validateCreateOrder(req) {
  const errors = []
  const { planId, amount, credits } = req.body ?? {}

  if (planId !== undefined && typeof planId !== 'string') {
    errors.push('planId must be a string.')
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    errors.push('amount must be a positive number between 1 and 100000.')
  }

  if (
    typeof credits !== 'number' ||
    !Number.isInteger(credits) ||
    credits <= 0 ||
    credits > 100000
  ) {
    errors.push('credits must be a positive integer between 1 and 100000.')
  }

  return errors
}

/**
 * Validates `POST /api/payment/verify` Razorpay signature payload.
 * @param {import('express').Request} req
 * @returns {string[]}
 */
export function validateVerifyPayment(req) {
  const errors = []
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {}

  if (typeof razorpay_order_id !== 'string' || !razorpay_order_id.trim()) {
    errors.push('razorpay_order_id is required.')
  }
  if (typeof razorpay_payment_id !== 'string' || !razorpay_payment_id.trim()) {
    errors.push('razorpay_payment_id is required.')
  }
  if (typeof razorpay_signature !== 'string' || !razorpay_signature.trim()) {
    errors.push('razorpay_signature is required.')
  }

  return errors
}
