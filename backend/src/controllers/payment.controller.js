import crypto from 'node:crypto'
import Payment from '../models/payment.model.js'
import User from '../models/User.model.js'
import razorpay from '../services/razorpay.service.js'

export const createOrder = async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay keys are not configured.',
      })
    }

    const { planId, amount, credits } = req.body
    if (!amount || !credits) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan data',
      })
    }

    const options = {
      amount: amount * 100, // convert INR to paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    }

    const order = await razorpay.orders.create(options)

    await Payment.create({
      userId: req.userId,
      planId: planId || 'custom',
      amount,
      credits,
      razorpayOrderId: order.id,
      status: 'created',
    })

    return res.status(200).json({
      ...order,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Failed to create Razorpay order: ${error.message}`,
    })
  }
}

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    const body = `${razorpay_order_id}|${razorpay_payment_id}`
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id, userId: req.userId, status: 'created' },
        { $set: { status: 'failed' } }
      ).catch(() => {})
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
      })
    }

    // Atomic state transition prevents duplicate credits on concurrent calls
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, userId: req.userId, status: 'created' },
      { $set: { status: 'paid', razorpayPaymentId: razorpay_payment_id } },
      { returnDocument: 'after' }
    )

    if (!payment) {
      const existing = await Payment.findOne({
        razorpayOrderId: razorpay_order_id,
        userId: req.userId,
      })

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found',
        })
      }

      if (existing.status === 'paid') {
        const user = await User.findById(req.userId)
        return res.status(200).json({
          success: true,
          message: 'Already processed',
          user,
        })
      }

      return res.status(400).json({
        success: false,
        message: 'Payment cannot be verified in its current state.',
      })
    }

    const updatedUser = await User.findByIdAndUpdate(
      payment.userId,
      { $inc: { credits: payment.credits } },
      { returnDocument: 'after' }
    )

    return res.status(200).json({
      success: true,
      message: 'Payment verified and credits added',
      user: updatedUser,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Failed to verify Razorpay payment: ${error.message}`,
    })
  }
}

export const markPaymentFailed = async (req, res) => {
  try {
    const { razorpay_order_id } = req.body ?? {}
    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'razorpay_order_id is required.' })
    }

    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, userId: req.userId, status: 'created' },
      { $set: { status: 'failed' } },
      { returnDocument: 'after' }
    )

    return res.status(200).json({
      success: true,
      data: payment,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Failed to update payment status: ${error.message}`,
    })
  }
}

export const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50)

    return res.status(200).json({
      success: true,
      data: payments,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Failed to fetch payment history: ${error.message}`,
    })
  }
}

export const razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET
    const signature = req.headers['x-razorpay-signature']

    if (!webhookSecret || !signature) {
      return res.status(400).json({ success: false, message: 'Missing webhook signature.' })
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex')

    if (expected !== signature) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' })
    }

    const event = req.body?.event
    const paymentEntity = req.body?.payload?.payment?.entity
    const orderId = paymentEntity?.order_id

    if (orderId && event === 'payment.captured') {
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId: orderId, status: 'created' },
        { $set: { status: 'paid', razorpayPaymentId: paymentEntity.id } },
        { returnDocument: 'after' }
      )
      if (payment) {
        await User.findByIdAndUpdate(payment.userId, {
          $inc: { credits: payment.credits },
        })
      }
    } else if (orderId && event === 'payment.failed') {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: orderId, status: 'created' },
        { $set: { status: 'failed' } }
      )
    }

    return res.status(200).json({ received: true })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Webhook error: ${error.message}`,
    })
  }
}
