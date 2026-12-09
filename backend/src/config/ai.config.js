/**
 * Resolves LLM provider configuration from environment variables.
 * Supports OpenRouter (`sk-or-...`) and Google Gemini (`AIza...` / `AQ....`) keys seamlessly.
 */
export function getAiConfig() {
  const openRouterKey = (process.env.OPENROUTER_API_KEY || '').trim()
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim()
  const explicitProvider = (process.env.AI_PROVIDER || '').trim().toLowerCase()

  const apiKey =
    explicitProvider === 'gemini'
      ? geminiKey || openRouterKey
      : openRouterKey || geminiKey

  let provider = explicitProvider
  if (!provider) {
    if (apiKey.startsWith('AIza') || apiKey.startsWith('AQ.')) {
      provider = 'gemini'
    } else {
      provider = 'openrouter'
    }
  }

  const defaultModel =
    provider === 'gemini'
      ? process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite'
      : process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini'

  return {
    provider,
    apiKey,
    model: (process.env.AI_MODEL || defaultModel).trim(),
    openRouterBaseUrl:
      process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions',
    siteUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    appName: 'Vegapast Resume Analyzer',
  }
}
