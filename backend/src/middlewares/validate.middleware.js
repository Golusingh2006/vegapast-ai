import mongoose from 'mongoose'
import ApiError from '../utils/ApiError.js'

/**
 * Wraps a validator function `(req) => string[]` into Express middleware.
 * Returns HTTP 400 with structured error details if validation fails.
 * @param {(req: import('express').Request) => string[]} validatorFn
 */
export function validate(validatorFn) {
  return (req, _res, next) => {
    const errors = validatorFn(req)
    if (Array.isArray(errors) && errors.length > 0) {
      return next(new ApiError(400, errors[0], errors))
    }
    return next()
  }
}

/**
 * Validates that a route parameter is a valid MongoDB ObjectId.
 * @param {string} [paramName]
 * @param {string} [label]
 */
export function validateObjectIdParam(paramName = 'id', label = 'ID') {
  return (req, _res, next) => {
    const value = req.params?.[paramName]
    if (!mongoose.isValidObjectId(value)) {
      return next(new ApiError(400, `Invalid ${label}.`))
    }
    return next()
  }
}

export default validate
