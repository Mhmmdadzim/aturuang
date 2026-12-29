
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Wallet,
  Mail,
  ArrowLeft,
  Send,
  CheckCircle2,
} from 'lucide-react'

import { supabase } from '../services/supabase'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess(false)

    try {
      setLoading(true)

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      )

      if (error) throw error

      setSuccess(true)
    } catch (err) {
      setError(
        err.message || 'Gagal mengirim tautan reset password.'
      )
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
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Mail size={30} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Lupa Password?
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Masukkan email akunmu. Kami akan mengirimkan tautan
            untuk mengatur ulang password.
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
              size={35}
              className="mx-auto mb-3 text-green-600"
            />

            <h2 className="font-bold text-green-800">
              Permintaan Berhasil
            </h2>

            <p className="mt-2 text-sm leading-6 text-green-700">
              Jika email tersebut terdaftar, tautan untuk mengatur
              ulang password akan dikirim. Periksa kotak masuk
              dan folder spam.
            </p>

            <button
              onClick={() => {
                setSuccess(false)
                setEmail('')
              }}
              className="mt-4 text-sm font-semibold text-green-700 underline"
            >
              Kirim ulang
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Terdaftar
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                <Mail size={18} className="text-slate-400" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com"
                  className="w-full py-3 text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={17} />
              {loading ? 'Mengirim...' : 'Kirim Tautan Reset'}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Kembali ke Login
        </Link>
      </div>
    </div>
  )
}

export default ForgotPassword
