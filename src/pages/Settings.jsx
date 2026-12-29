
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

  const isEnglish = language === 'EN'

  const text = {
    title: isEnglish ? 'Settings' : 'Pengaturan',
    subtitle: isEnglish
      ? 'Manage your AturUang profile and preferences.'
      : 'Kelola profil dan preferensi aplikasi AturUang.',
    profile: isEnglish ? 'User Profile' : 'Profil Pengguna',
    profileInfo: isEnglish
      ? 'Account information used to sign in.'
      : 'Informasi akun yang digunakan untuk masuk.',
    fullName: isEnglish ? 'Full Name' : 'Nama Lengkap',
    email: 'Email',
    emailInfo: isEnglish
      ? 'Account email cannot be changed here.'
      : 'Email akun tidak dapat diubah melalui pengaturan ini.',
    namePlaceholder: isEnglish
      ? 'Enter your full name'
      : 'Masukkan nama lengkap',
    save: isEnglish ? 'Save Profile' : 'Simpan Profil',
    saving: isEnglish ? 'Saving...' : 'Menyimpan...',
    language: isEnglish ? 'Application Language' : 'Bahasa Aplikasi',
    languageInfo: isEnglish
      ? 'Choose your preferred language.'
      : 'Pilih bahasa yang ingin digunakan.',
    indonesia: 'Indonesian',
    english: 'English',
    currency: isEnglish ? 'Currency' : 'Mata Uang',
    currencyInfo: isEnglish
      ? 'Choose the currency used to display amounts.'
      : 'Pilih mata uang untuk tampilan nominal.',
    currencyNote: isEnglish
      ? 'Exchange rate conversion is not enabled yet.'
      : 'Konversi nilai tukar otomatis belum diterapkan.',
    account: isEnglish ? 'Account' : 'Akun',
    accountInfo: isEnglish
      ? 'Sign out of AturUang on this device.'
      : 'Keluar dari akun AturUang pada perangkat ini.',
    logout: isEnglish ? 'Sign Out' : 'Keluar dari Akun',
    profileSuccess: isEnglish
      ? 'Profile updated successfully.'
      : 'Profil berhasil diperbarui.',
    currencySuccess: isEnglish
      ? 'Currency preference updated.'
      : 'Preferensi mata uang berhasil diubah.',
    nameError: isEnglish
      ? 'Name cannot be empty.'
      : 'Nama pengguna tidak boleh kosong.',
    logoutConfirm: isEnglish
      ? 'Are you sure you want to sign out?'
      : 'Apakah kamu yakin ingin keluar dari akun?',
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()

    if (!fullName.trim()) {
      setError(text.nameError)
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

      setMessage(text.profileSuccess)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal memperbarui profil.')
    } finally {
      setSaving(false)
    }
  }

  const handleLanguageChange = (value) => {
    setLanguage(value)
    setMessage(
      value === 'EN'
        ? 'Language preference updated.'
        : 'Bahasa aplikasi berhasil diubah.'
    )
    setError('')
  }

  const handleCurrencyChange = (value) => {
    setCurrency(value)
    localStorage.setItem('aturuang-currency', value)

    window.dispatchEvent(
      new CustomEvent('currencyChanged', {
        detail: { currency: value },
      })
    )

    setMessage(
      value === 'USD'
        ? 'Currency preference updated to USD.'
        : text.currencySuccess
    )
    setError('')
  }

  const handleLogout = async () => {
    if (!window.confirm(text.logoutConfirm)) return

    try {
      await logout()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal keluar dari akun.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <SettingsIcon size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {text.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {text.subtitle}
            </p>
          </div>
        </div>
      </section>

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

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <User size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              {text.profile}
            </h2>
            <p className="text-xs text-slate-400">
              {text.profileInfo}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {text.fullName}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder={text.namePlaceholder}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {text.email}
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
            />
            <p className="mt-2 text-xs text-slate-400">
              {text.emailInfo}
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? text.saving : text.save}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Globe size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              {text.language}
            </h2>
            <p className="text-xs text-slate-400">
              {text.languageInfo}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleLanguageChange('ID')}
            className={`rounded-xl border p-4 text-left transition ${
              language === 'ID'
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <p className="font-semibold text-slate-800">
              🇮🇩 {text.indonesia}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Gunakan bahasa Indonesia.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleLanguageChange('EN')}
            className={`rounded-xl border p-4 text-left transition ${
              language === 'EN'
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <p className="font-semibold text-slate-800">
              🇬🇧 {text.english}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Use English language.
            </p>
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <Wallet size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              {text.currency}
            </h2>
            <p className="text-xs text-slate-400">
              {text.currencyInfo}
            </p>
          </div>
        </div>

        <select
          value={currency}
          onChange={(event) =>
            handleCurrencyChange(event.target.value)
          }
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:max-w-sm"
        >
          <option value="IDR">IDR - Rupiah Indonesia</option>
          <option value="USD">USD - US Dollar</option>
        </select>

        <p className="mt-3 text-xs text-slate-400">
          {text.currencyNote}
        </p>
      </section>

      <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="font-bold text-slate-800">
            {text.account}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {text.accountInfo}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={17} />
          {text.logout}
        </button>
      </section>
    </div>
  )
}

export default Settings
