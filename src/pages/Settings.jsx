
import { useState } from 'react'
import {
  User,
  Globe,
  Wallet,
  LogOut,
  Save,
  Settings as SettingsIcon,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../services/supabase'

const Settings = () => {
  const { user, logout } = useAuth()
  const { language, setLanguage } = useLanguage()

  const [fullName, setFullName] = useState(
    user?.user_metadata?.full_name || ''
  )
  const [currency, setCurrency] = useState(
    localStorage.getItem('aturuang-currency') || 'IDR'
  )
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSaveProfile = async (event) => {
    event.preventDefault()

    if (!fullName.trim()) {
      setError('Nama pengguna tidak boleh kosong.')
      setMessage('')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
        },
      })

      if (error) throw error

      setMessage('Profil berhasil diperbarui.')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal memperbarui profil.')
    } finally {
      setSaving(false)
    }
  }

  const handleCurrencyChange = (value) => {
    setCurrency(value)
    localStorage.setItem('aturuang-currency', value)
    setMessage('Mata uang tampilan berhasil diubah.')
    setError('')
  }

  const handleLogout = async () => {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin keluar dari akun?'
    )

    if (!confirmed) return

    try {
      await logout()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal keluar dari akun.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* HEADER */}
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <SettingsIcon size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Pengaturan
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Kelola profil dan preferensi aplikasi AturUang.
            </p>
          </div>
        </div>
      </section>

      {/* NOTIFICATION */}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* PROFILE */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <User size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Profil Pengguna
            </h2>

            <p className="text-xs text-slate-400">
              Informasi akun yang digunakan untuk masuk.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Nama Lengkap
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Masukkan nama lengkap"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
            />

            <p className="mt-2 text-xs text-slate-400">
              Email akun tidak dapat diubah melalui pengaturan ini.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </form>
      </section>

      {/* LANGUAGE */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Globe size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Bahasa Aplikasi
            </h2>

            <p className="text-xs text-slate-400">
              Pilih bahasa yang ingin digunakan.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLanguage('id')}
            className={`rounded-xl border p-4 text-left transition ${
              language === 'id'
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <p className="font-semibold text-slate-800">
              🇮🇩 Bahasa Indonesia
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Gunakan bahasa Indonesia.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`rounded-xl border p-4 text-left transition ${
              language === 'en'
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <p className="font-semibold text-slate-800">
              🇬🇧 English
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Use English language.
            </p>
          </button>
        </div>
      </section>

      {/* CURRENCY */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <Wallet size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Mata Uang
            </h2>

            <p className="text-xs text-slate-400">
              Pilih mata uang untuk tampilan nominal.
            </p>
          </div>
        </div>

        <select
          value={currency}
          onChange={(event) => handleCurrencyChange(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:max-w-sm"
        >
          <option value="IDR">IDR - Rupiah Indonesia</option>
          <option value="USD">USD - US Dollar</option>
        </select>

        <p className="mt-3 text-xs text-slate-400">
          Pengaturan ini menyimpan preferensi mata uang di browser.
          Konversi nilai tukar otomatis belum diterapkan.
        </p>
      </section>

      {/* ACCOUNT */}
      <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="font-bold text-slate-800">
            Akun
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Keluar dari akun AturUang pada perangkat ini.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={17} />
          Keluar dari Akun
        </button>
      </section>
    </div>
  )
}

export default Settings
