class ApiError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {Array} [errors]
   */
  constructor(statusCode, message = 'Something went wrong', errors = []) {
    super(message)
    this.statusCode = statusCode
    this.errors = errors
    this.success = false
  }
}

export default ApiError
