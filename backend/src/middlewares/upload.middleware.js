import multer from 'multer'
import ApiError from '../utils/ApiError.js'
import {
  MAX_RESUME_FILE_SIZE_BYTES,
  validateUploadedResume,
} from '../utils/fileValidator.js'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const result = validateUploadedResume(file)
    if (!result.valid) {
      return cb(new ApiError(400, result.error))
    }
    return cb(null, true)
  },
})

export default upload
