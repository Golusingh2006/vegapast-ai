import mongoose from 'mongoose'
import Analysis from '../models/Analysis.model.js'
import Resume from '../models/Resume.model.js'
import User from '../models/User.model.js'
import { analyzeResumeWithAi } from '../services/ai/ai.service.js'
import { extractResumeText } from '../services/resume/textExtractor.service.js'
import ApiError from '../utils/ApiError.js'
import ApiResponse from '../utils/ApiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'
import {
  persistUploadedResume,
  readBufferFromGridFS,
} from './resume.controller.js'

export const ANALYSIS_CREDIT_COST = 70

function formatAnalysisDto(doc) {
  return {
    id: doc._id,
    userId: doc.userId ?? null,
    resumeId: doc.resumeId,
    resumeName: doc.resumeName,
    fileExtension: doc.fileExtension,
    fileSize: doc.fileSize,
    targetRole: doc.targetRole,
    jobDescription: doc.jobDescription,
    atsScore: doc.atsScore,
    grade: doc.grade,
    recommendationVerdict: doc.recommendationVerdict,
    realityCheck: doc.realityCheck,
    aiProvider: doc.aiProvider,
    aiModel: doc.aiModel,
    spiralRings: doc.spiralRings,
    skills: doc.skills,
    missingSkills: doc.missingSkills,
    matchedKeywords: doc.matchedKeywords,
    missingKeywords: doc.missingKeywords,
    keywordMatchPercentage: doc.keywordMatchPercentage,
    weaknesses: doc.weaknesses,
    strengths: doc.strengths,
    improvements: doc.improvements,
    sections: doc.sections,
    contact: doc.contact,
    wordCount: doc.wordCount,
    pageCount: doc.pageCount,
    metricsCount: doc.metricsCount,
    creditsConsumed: doc.creditsConsumed ?? ANALYSIS_CREDIT_COST,
    analyzedAt: doc.createdAt,
  }
}

/**
 * Atomically checks >= 70 credits and reserves them before calling the AI service.
 * Prevents concurrent race conditions and double deductions.
 */
async function reserveAnalysisCredits(userId) {
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, credits: { $gte: ANALYSIS_CREDIT_COST } },
    { $inc: { credits: -ANALYSIS_CREDIT_COST } },
    { returnDocument: 'after' }
  )

  if (!updatedUser) {
    const existing = await User.findById(userId).select('credits')
    if (!existing) {
      throw new ApiError(401, 'Authenticated user account not found.')
    }
    throw new ApiError(
      402,
      `Insufficient credits. Each analysis costs ${ANALYSIS_CREDIT_COST} credits, and you have ${existing.credits} credits.`
    )
  }

  return updatedUser.credits
}

async function refundAnalysisCredits(userId) {
  await User.findByIdAndUpdate(userId, {
    $inc: { credits: ANALYSIS_CREDIT_COST },
  }).catch(() => {})
}

async function runAndSaveAiAnalysis({
  resumeDoc,
  fileBuffer,
  targetRole = '',
  jobDescription = '',
  userId,
}) {
  const extracted = await extractResumeText({
    buffer: fileBuffer,
    originalname: resumeDoc.originalName,
    mimetype: resumeDoc.mimeType,
  })

  const aiResult = await analyzeResumeWithAi({
    resumeText: extracted.text,
    targetRole,
    jobDescription,
  })

  const analysisDoc = await Analysis.create({
    userId,
    resumeId: resumeDoc._id,
    resumeName: resumeDoc.originalName,
    fileExtension: resumeDoc.fileExtension,
    fileSize: resumeDoc.size,
    targetRole: targetRole.trim(),
    jobDescription: jobDescription.trim(),
    atsScore: aiResult.atsScore,
    grade: aiResult.grade,
    recommendationVerdict: aiResult.recommendationVerdict,
    realityCheck: aiResult.realityCheck,
    aiProvider: aiResult.aiProvider,
    aiModel: aiResult.aiModel,
    spiralRings: aiResult.spiralRings,
    skills: aiResult.skills,
    missingSkills: aiResult.missingSkills,
    matchedKeywords: aiResult.matchedKeywords,
    missingKeywords: aiResult.missingKeywords,
    keywordMatchPercentage: aiResult.keywordMatchPercentage,
    weaknesses: aiResult.weaknesses,
    strengths: aiResult.strengths,
    improvements: aiResult.improvements,
    sections: aiResult.sections,
    contact: aiResult.contact,
    wordCount: extracted.wordCount,
    pageCount: extracted.pageCount,
    metricsCount: aiResult.metricsCount,
    creditsConsumed: ANALYSIS_CREDIT_COST,
  })

  if (resumeDoc.status !== 'analyzed') {
    resumeDoc.status = 'analyzed'
    await resumeDoc.save()
  }

  return formatAnalysisDto(analysisDoc)
}

export const analyzeUploadedResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF or DOCX resume file.')
  }

  const targetRole = typeof req.body?.targetRole === 'string' ? req.body.targetRole : ''
  const jobDescription =
    typeof req.body?.jobDescription === 'string' ? req.body.jobDescription : ''

  // Reserve 70 credits atomically first; refunded automatically if analysis fails
  const remainingCredits = await reserveAnalysisCredits(req.userId)

  let resumeDoc
  try {
    resumeDoc = await persistUploadedResume(req.file, {
      status: 'uploaded',
      userId: req.userId,
    })

    const dto = await runAndSaveAiAnalysis({
      resumeDoc,
      fileBuffer: req.file.buffer,
      targetRole,
      jobDescription,
      userId: req.userId,
    })

    return res.status(201).json({
      ...new ApiResponse(201, dto, 'AI job fit analysis completed and saved to history.'),
      creditsRemaining: remainingCredits,
    })
  } catch (error) {
    await refundAnalysisCredits(req.userId)
    if (resumeDoc) {
      resumeDoc.status = 'failed'
      await resumeDoc.save().catch(() => {})
    }
    throw error
  }
})

export const reanalyzeSavedResume = asyncHandler(async (req, res) => {
  const { resumeId } = req.params
  if (!mongoose.isValidObjectId(resumeId)) {
    throw new ApiError(400, 'Invalid resume ID.')
  }

  const resumeDoc = await Resume.findOne({ _id: resumeId, userId: req.userId })
  if (!resumeDoc) {
    throw new ApiError(404, 'Saved resume not found.')
  }

  const remainingCredits = await reserveAnalysisCredits(req.userId)

  try {
    const fileBuffer = await readBufferFromGridFS(resumeDoc.gridFsFileId)
    const targetRole = typeof req.body?.targetRole === 'string' ? req.body.targetRole : ''
    const jobDescription =
      typeof req.body?.jobDescription === 'string' ? req.body.jobDescription : ''

    const dto = await runAndSaveAiAnalysis({
      resumeDoc,
      fileBuffer,
      targetRole,
      jobDescription,
      userId: req.userId,
    })

    return res.status(201).json({
      ...new ApiResponse(201, dto, 'Saved resume re-analyzed by AI and saved to history.'),
      creditsRemaining: remainingCredits,
    })
  } catch (error) {
    await refundAnalysisCredits(req.userId)
    throw error
  }
})

export const getAnalysisHistory = asyncHandler(async (req, res) => {
  const records = await Analysis.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .limit(100)
  return res
    .status(200)
    .json(new ApiResponse(200, records.map(formatAnalysisDto), 'Analysis history fetched.'))
})

export const getAnalysisById = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid analysis ID.')
  }

  const record = await Analysis.findOne({ _id: id, userId: req.userId })
  if (!record) {
    throw new ApiError(404, 'Analysis report not found.')
  }

  return res
    .status(200)
    .json(new ApiResponse(200, formatAnalysisDto(record), 'Analysis report fetched.'))
})

export const deleteAnalysisHistory = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid analysis ID.')
  }

  const deleted = await Analysis.findOneAndDelete({ _id: id, userId: req.userId })
  if (!deleted) {
    throw new ApiError(404, 'Analysis record not found.')
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { id: deleted._id }, 'Analysis removed from history.'))
})
