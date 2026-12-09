import mongoose from 'mongoose'

const weaknessSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    severity: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    detail: { type: String, required: true },
  },
  { _id: false }
)

const improvementSchema = new mongoose.Schema(
  {
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    category: { type: String, required: true },
    title: { type: String, required: true },
    action: { type: String, required: true },
    example: { type: String, default: '' },
  },
  { _id: false }
)

const spiralRingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    value: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
)

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
      index: true,
    },
    resumeName: {
      type: String,
      required: true,
      trim: true,
    },
    fileExtension: {
      type: String,
      enum: ['PDF', 'DOCX'],
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    targetRole: {
      type: String,
      default: '',
      trim: true,
    },
    jobDescription: {
      type: String,
      default: '',
      trim: true,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      enum: ['Excellent', 'Strong', 'Needs Work', 'Critical'],
      required: true,
    },
    recommendationVerdict: {
      type: String,
      enum: ['Apply', 'Upskill First', 'Look Elsewhere'],
      default: 'Upskill First',
    },
    realityCheck: {
      type: String,
      default: '',
    },
    aiProvider: {
      type: String,
      default: 'openrouter',
    },
    aiModel: {
      type: String,
      default: '',
    },
    spiralRings: [spiralRingSchema],
    breakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    skills: [{ type: String }],
    missingSkills: [{ type: String }],
    matchedKeywords: [{ type: String }],
    missingKeywords: [{ type: String }],
    keywordMatchPercentage: {
      type: Number,
      default: null,
    },
    weaknesses: [weaknessSchema],
    strengths: [{ type: String }],
    improvements: [improvementSchema],
    sections: {
      detected: [{ type: String }],
      missing: [{ type: String }],
    },
    contact: {
      hasEmail: Boolean,
      hasPhone: Boolean,
      hasLinkedIn: Boolean,
      hasGitHub: Boolean,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    pageCount: {
      type: Number,
      default: null,
    },
    metricsCount: {
      type: Number,
      default: 0,
    },
    creditsConsumed: {
      type: Number,
      default: 70,
    },
  },
  {
    timestamps: true,
  }
)

const Analysis = mongoose.model('Analysis', analysisSchema)

export default Analysis