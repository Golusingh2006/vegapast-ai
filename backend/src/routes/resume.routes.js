import express from 'express'
import { optionalAuth } from '../middlewares/auth.middleware.js'
import upload from '../middlewares/upload.middleware.js'
import { validateObjectIdParam } from '../middlewares/validate.middleware.js'
import {
  deleteResume,
  downloadResume,
  getResumes,
  uploadResume,
} from '../controllers/resume.controller.js'

const router = express.Router()

router.use(optionalAuth)

router.get('/', getResumes)
router.post('/upload', upload.single('resume'), uploadResume)
router.get('/:id/download', validateObjectIdParam('id', 'resume ID'), downloadResume)
router.delete('/:id', validateObjectIdParam('id', 'resume ID'), deleteResume)

export default router
