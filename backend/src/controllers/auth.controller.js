import genToken from '../config/token.js'
import User from '../models/User.model.js'

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  '793220314384-gq86k34bska36gtsgm0m24qob594tv7k.apps.googleusercontent.com'

function getCookieOptions() {
  // const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)
  // return {
  //   httpOnly: true,
  //   secure: isProd,
  //   sameSite: isProd ? 'none' : 'lax',
  //   maxAge: 7 * 24 * 60 * 60 * 1000,
  // }


 const token = genToken(user._id);
const isProduction = process.env.NODE_ENV === "production";

res.cookie("token", token, {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

}

// Verify Google ID token using Google's tokeninfo endpoint when credential is sent
async function verifyGoogleCredential(credential) {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
  )
  if (!res.ok) {
    throw new Error('Invalid Google ID token.')
  }

  const info = await res.json()
  if (info.aud !== GOOGLE_CLIENT_ID) {
    throw new Error('Google token client ID mismatch.')
  }

  return {
    name: info.name || info.email?.split('@')[0] || 'Google User',
    email: info.email,
  }
}

export const googleAuth = async (req, res) => {
  try {
    let { name, email, credential } = req.body ?? {}

    if (credential) {
      const verified = await verifyGoogleCredential(credential)
      name = verified.name
      email = verified.email
    }

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required.',
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    let user = await User.findOne({ email: normalizedEmail })

    if (!user) {
      user = await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
      })
    }

    const token = genToken(user._id)
    res.cookie('token', token, getCookieOptions())

    return res.status(200).json(user)
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: `Google Auth error: ${error.message}`,
    })
  }
}

export const logOut = (_req, res) => {
  try {
    const { maxAge: _maxAge, ...clearOptions } = getCookieOptions()
    res.clearCookie('token', clearOptions)
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Logout error: ${error.message}`,
    })
  }
}
