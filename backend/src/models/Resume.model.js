import mongoose from 'mongoose'

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileExtension: {
      type: String,
      enum: ['PDF', 'DOCX'],
      required: true,
    },
    size: {
      type: Number,
      required: true,
      min: 1,
    },
    gridFsFileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    bucketName: {
      type: String,
      default: 'resumes',
    },
    status: {
      type: String,
      enum: ['uploaded', 'analyzed', 'failed'],
      default: 'uploaded',
    },
  },
  {
    timestamps: true,
  }
)

const Resume = mongoose.model('Resume', resumeSchema)

export default Resume
