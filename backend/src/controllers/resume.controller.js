import path from 'node:path'
import mongoose from 'mongoose'
import Resume from '../models/Resume.model.js'
import ApiError from '../utils/ApiError.js'
import ApiResponse from '../utils/ApiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

const RESUME_BUCKET_NAME = 'resumes'

/**
 * Returns an initialized MongoDB GridFSBucket for storing resume files.
 */
export function getResumeBucket() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new ApiError(503, 'Database connection is not ready.')
  }

  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: RESUME_BUCKET_NAME,
  })
}

/**
 * Streams an in-memory file buffer into GridFS and resolves with the stored file ObjectId.
 */
function saveBufferToGridFS(bucket, file) {
  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(file.originalname, {
      metadata: {
        originalName: file.originalname,
        contentType: file.mimetype,
        size: file.size,
      },
    })

    uploadStream.on('error', reject)
    uploadStream.on('finish', () => resolve(uploadStream.id))
    uploadStream.end(file.buffer)
  })
}

/**
 * Reads a stored resume file buffer from GridFS by its GridFS ObjectId.
 * @param {mongoose.Types.ObjectId} gridFsFileId
 * @returns {Promise<Buffer>}
 */
export function readBufferFromGridFS(gridFsFileId) {
  const bucket = getResumeBucket()
  return new Promise((resolve, reject) => {
    const chunks = []
    const stream = bucket.openDownloadStream(gridFsFileId)
    stream.on('data', (chunk) => chunks.push(chunk))
    stream.on('error', reject)
    stream.on('end', () => resolve(Buffer.concat(chunks)))
  })
}

/**
 * Persists an uploaded resume file in GridFS and creates a Resume document in MongoDB.
 */
export async function persistUploadedResume(file, { status = 'uploaded', userId = null } = {}) {
  const bucket = getResumeBucket()
  const ext = path.extname(file.originalname || '').toLowerCase()
  const fileExtension = ext === '.docx' ? 'DOCX' : 'PDF'
  const mimeType =
    file.mimetype ||
    (fileExtension === 'DOCX'
      ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : 'application/pdf')

  const gridFsFileId = await saveBufferToGridFS(bucket, {
    ...file,
    mimetype: mimeType,
  })

  try {
    return await Resume.create({
      userId: userId || null,
      originalName: file.originalname,
      mimeType,
      fileExtension,
      size: file.size,
      gridFsFileId,
      bucketName: RESUME_BUCKET_NAME,
      status,
    })
  } catch (dbError) {
    await bucket.delete(gridFsFileId).catch(() => {})
    throw dbError
  }
}

function formatResumeDto(doc) {
  return {
    id: doc._id,
    userId: doc.userId ?? null,
    fileId: doc.gridFsFileId,
    originalName: doc.originalName,
    mimeType: doc.mimeType,
    fileExtension: doc.fileExtension,
    size: doc.size,
    status: doc.status,
    uploadedAt: doc.createdAt,
  }
}

/**
 * POST /api/resume/upload
 */
export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF or DOCX resume file.')
  }

  const resumeDoc = await persistUploadedResume(req.file, {
    status: 'uploaded',
    userId: req.userId || null,
  })
  const dto = formatResumeDto(resumeDoc)

  return res.status(201).json({
    ...new ApiResponse(201, dto, 'Resume uploaded and saved to database successfully.'),
    fileId: dto.fileId,
  })
})

/**
 * GET /api/resume
 */
export const getResumes = asyncHandler(async (req, res) => {
  const filter = req.userId ? { userId: req.userId } : {}
  const resumes = await Resume.find(filter).sort({ createdAt: -1 }).limit(20)
  return res
    .status(200)
    .json(new ApiResponse(200, resumes.map(formatResumeDto), 'Resumes fetched successfully.'))
})

/**
 * GET /api/resume/:id/download
 */
export const downloadResume = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid resume ID.')
  }

  const resumeDoc = await Resume.findOne({
    $or: [{ _id: id }, { gridFsFileId: id }],
  })

  if (!resumeDoc) {
    throw new ApiError(404, 'Resume not found.')
  }

  const bucket = getResumeBucket()
  res.setHeader('Content-Type', resumeDoc.mimeType)
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${encodeURIComponent(resumeDoc.originalName)}"`
  )

  const downloadStream = bucket.openDownloadStream(resumeDoc.gridFsFileId)
  downloadStream.on('error', () => {
    if (!res.headersSent) {
      res.status(404).json({ success: false, message: 'Stored file not found in GridFS.' })
    } else {
      res.end()
    }
  })
  downloadStream.pipe(res)
})

/**
 * DELETE /api/resume/:id
 */
export const deleteResume = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid resume ID.')
  }

  const resumeDoc = await Resume.findById(id)
  if (!resumeDoc) {
    throw new ApiError(404, 'Resume not found.')
  }

  const bucket = getResumeBucket()
  await bucket.delete(resumeDoc.gridFsFileId).catch(() => {})
  await resumeDoc.deleteOne()

  return res
    .status(200)
    .json(new ApiResponse(200, { id: resumeDoc._id }, 'Resume deleted successfully.'))
})
