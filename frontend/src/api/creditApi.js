import { getCurrentUser } from './authApi'

export const ANALYSIS_CREDIT_COST = 70

export async function fetchCurrentCredits() {
  const user = await getCurrentUser()
  return typeof user?.credits === 'number' ? user.credits : 0
}
