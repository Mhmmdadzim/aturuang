
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  Bell,
  Languages,
  LogOut,
  User,
  ChevronDown,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

const Navbar = ({ onMenuClick, title = 'Dashboard' }) => {
  const { user, logout } = useAuth()
  const { language, setLanguage } = useLanguage()
  const navigate = useNavigate()

  const [profileOpen, setProfileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const isEnglish = language === 'EN'

  const text = {
    subtitle: isEnglish
      ? 'Manage your finances with better planning.'
      : 'Kelola keuangan dengan lebih terencana.',
    openMenu: isEnglish ? 'Open navigation menu' : 'Buka menu navigasi',
    changeLanguage: isEnglish ? 'Change language' : 'Ganti bahasa',
    notifications: isEnglish ? 'Notifications' : 'Notifikasi',
    noNotifications: isEnglish
      ? 'No notifications yet.'
      : 'Belum ada notifikasi.',
    closeProfile: isEnglish
      ? 'Close profile menu'
      : 'Tutup menu profil',
    profileSettings: isEnglish
      ? 'Profile Settings'
      : 'Pengaturan Profil',
    logout: isEnglish ? 'Logout' : 'Keluar',
    processing: isEnglish ? 'Processing...' : 'Memproses...',
    logoutConfirm: isEnglish
      ? 'Are you sure you want to log out?'
      : 'Yakin ingin keluar dari akun?',
    logoutError: isEnglish
      ? 'Failed to log out.'
      : 'Gagal keluar dari akun.',
    user: isEnglish ? 'User' : 'Pengguna',
  }

  const fullName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    text.user

  const handleLogout = async () => {
    const confirmed = window.confirm(text.logoutConfirm)

    if (!confirmed) return

    try {
      setLoggingOut(true)
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error(error)
      window.alert(error.message || text.logoutError)
    } finally {
      setLoggingOut(false)
    }
  }

  const toggleLanguage = () => {
    setLanguage(isEnglish ? 'ID' : 'EN')
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-100 bg-white/95 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label={text.openMenu}
        >
          <Menu size={23} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-slate-800 sm:text-xl">
            {title}
          </h1>

          <p className="hidden text-xs text-slate-400 sm:block">
            {text.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={toggleLanguage}
          title={text.changeLanguage}
          aria-label={text.changeLanguage}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Languages size={17} />
          {isEnglish ? 'EN' : 'ID'}
        </button>

        <button
          type="button"
          title={text.notifications}
          aria-label={text.notifications}
          onClick={() => window.alert(text.noNotifications)}
          className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={20} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {fullName.charAt(0).toUpperCase()}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                {fullName}
              </p>

              <p className="max-w-32 truncate text-xs text-slate-400">
                {user?.email}
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-slate-400 sm:block"
            />
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                aria-label={text.closeProfile}
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 z-30 cursor-default"
              />

              <div className="absolute right-0 top-full z-40 mt-3 w-60 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-3">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {fullName}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-400">
                    {user?.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/settings')
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <User size={17} />
                  {text.profileSettings}
                </button>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={17} />
                  {loggingOut ? text.processing : text.logout}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
