
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Wallet,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react'

import { supabase } from '../services/supabase'

const ResetPassword = () => {
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.')
      return
    }

    try {
      setLoading(true)

      const { data, error } = await supabase.auth.getSession()

      if (error) throw error

      if (!data.session) {
        throw new Error(
          'Sesi reset tidak ditemukan. Silakan minta tautan reset password baru.'
        )
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      })

      if (updateError) throw updateError

      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Gagal memperbarui password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-5 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-blue-100/50">

        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="rounded-xl bg-blue-600 p-3 text-white">
            <Wallet size={25} />
          </div>

          <span className="text-2xl font-extrabold text-slate-900">
            Atur<span className="text-blue-600">Uang</span>
          </span>
        </Link>

        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Buat Password Baru
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Masukkan password baru untuk akun AturUang.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center">
            <CheckCircle2
              size={38}
              className="mx-auto mb-3 text-green-600"
            />

            <h2 className="font-bold text-green-800">
              Password Berhasil Diperbarui
            </h2>

            <p className="mt-2 text-sm text-green-700">
              Sekarang kamu bisa masuk menggunakan password baru.
            </p>

            <button
              onClick={() => navigate('/dashboard', { replace: true })}
              className="mt-5 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              Masuk ke AturUang
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password Baru
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                <Lock size={18} className="text-slate-400" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full py-3 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400"
                  aria-label="Tampilkan password"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Konfirmasi Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                <Lock size={18} className="text-slate-400" />

                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Ulangi password baru"
                  className="w-full py-3 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="text-slate-400"
                  aria-label="Tampilkan konfirmasi password"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Memperbarui...' : 'Simpan Password Baru'}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-7 block text-center text-sm font-semibold text-slate-500 hover:text-blue-600"
        >
          Kembali ke Login
        </Link>
      </div>
    </div>
  )
}

export default ResetPassword
