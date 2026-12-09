import express from 'express'
import isAuth from '../middlewares/auth.middleware.js'
import upload from '../middlewares/upload.middleware.js'
import { validate, validateObjectIdParam } from '../middlewares/validate.middleware.js'
import {
  validateAnalyzeInput,
  validateReanalyzeInput,
} from '../validators/resume.validator.js'
import {
  analyzeUploadedResume,
  deleteAnalysisHistory,
  getAnalysisById,
  getAnalysisHistory,
  reanalyzeSavedResume,
} from '../controllers/analysis.controller.js'

const router = express.Router()

router.use(isAuth)

router.get('/history', getAnalysisHistory)
router.get('/:id', validateObjectIdParam('id', 'analysis ID'), getAnalysisById)
router.post(
  '/analyze',
  upload.single('resume'),
  validate(validateAnalyzeInput),
  analyzeUploadedResume
)
router.post(
  '/reanalyze/:resumeId',
  validateObjectIdParam('resumeId', 'resume ID'),
  validate(validateReanalyzeInput),
  reanalyzeSavedResume
)
router.delete('/:id', validateObjectIdParam('id', 'analysis ID'), deleteAnalysisHistory)

export default router
