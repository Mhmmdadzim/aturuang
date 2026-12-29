
import { supabase } from './supabase'

// BASE URL APLIKASI
const APP_URL = (
  import.meta.env.VITE_APP_URL || window.location.origin
).replace(/\/$/, '')

// REGISTER
export const registerUser = async ({
  fullName,
  email,
  password,
}) => {
  if (!fullName?.trim()) {
    throw new Error('Nama lengkap wajib diisi.')
  }

  if (!email?.trim()) {
    throw new Error('Email wajib diisi.')
  }

  if (!password || password.length < 8) {
    throw new Error('Password minimal 8 karakter.')
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
      emailRedirectTo: `${APP_URL}/login`,
    },
  })

  if (error) throw error

  return data
}

// LOGIN
export const loginUser = async ({ email, password }) => {
  if (!email?.trim() || !password) {
    throw new Error('Email dan password wajib diisi.')
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) throw error

  return data
}

// LOGOUT
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut()

  if (error) throw error

  return true
}

// GET CURRENT SESSION
export const getCurrentSession = async () => {
  const { data, error } = await supabase.auth.getSession()

  if (error) throw error

  return data.session
}

// GET CURRENT USER
export const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser()

  if (error) throw error

  return data.user
}

// LISTEN AUTH CHANGES
export const listenAuthChanges = (callback) => {
  const { data } = supabase.auth.onAuthStateChange(
    (event, session) => {
      callback(event, session)
    }
  )

  return data.subscription
}

// SEND PASSWORD RESET EMAIL
export const sendPasswordResetEmail = async (email) => {
  if (!email?.trim()) {
    throw new Error('Email wajib diisi.')
  }

  const { data, error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    {
      redirectTo: `${APP_URL}/reset-password`,
    }
  )

  if (error) throw error

  return data
}

// UPDATE PASSWORD
export const updatePassword = async (newPassword) => {
  if (!newPassword || newPassword.length < 8) {
    throw new Error('Password minimal 8 karakter.')
  }

  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (error) throw error

  return data
}
