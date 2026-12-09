import express from 'express'
import isAuth from '../middlewares/auth.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import {
  validateCreateOrder,
  validateVerifyPayment,
} from '../validators/payment.validator.js'
import {
  createOrder,
  getPaymentHistory,
  markPaymentFailed,
  razorpayWebhook,
  verifyPayment,
} from '../controllers/payment.controller.js'

const paymentRouter = express.Router()

paymentRouter.post('/webhook', razorpayWebhook)
paymentRouter.get('/history', isAuth, getPaymentHistory)
paymentRouter.post('/order', isAuth, validate(validateCreateOrder), createOrder)
paymentRouter.post('/verify', isAuth, validate(validateVerifyPayment), verifyPayment)
paymentRouter.post('/fail', isAuth, markPaymentFailed)

export default paymentRouter
