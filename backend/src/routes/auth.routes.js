import express from 'express'
import { googleAuth, logOut } from '../controllers/auth.controller.js'
import { validate } from '../middlewares/validate.middleware.js'
import { validateGoogleAuth } from '../validators/auth.validator.js'

const authRouter = express.Router()

authRouter.post('/google', validate(validateGoogleAuth), googleAuth)
authRouter.get('/logout', logOut)

export default authRouter
