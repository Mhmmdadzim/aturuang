
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Tags,
  Target,
  Calculator,
  ChartNoAxesCombined,
  Settings,
  X,
  LogOut
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

const Sidebar = ({ isOpen = false, onClose }) => {
  const { logout } = useAuth()
  const { language } = useLanguage()
  const navigate = useNavigate()

  const isEnglish = language === 'EN'

  const text = {
    dashboard: 'Dashboard',
    transactions: isEnglish ? 'Transactions' : 'Transaksi',
    budgets: isEnglish ? 'Budgets' : 'Anggaran',
    categories: isEnglish ? 'Categories' : 'Kategori',
    savings: isEnglish ? 'Savings Goals' : 'Target Tabungan',
    calculator: isEnglish ? 'Savings Calculator' : 'Kalkulator Tabungan',
    reports: isEnglish ? 'Reports' : 'Laporan',
    mainMenu: isEnglish ? 'Main Menu' : 'Menu Utama',
    preferences: isEnglish ? 'Preferences' : 'Preferensi',
    settings: isEnglish ? 'Settings' : 'Pengaturan',
    logout: isEnglish ? 'Logout' : 'Keluar Akun',
    close: isEnglish ? 'Close navigation' : 'Tutup navigasi',
    logoutConfirm: isEnglish
      ? 'Are you sure you want to log out?'
      : 'Yakin ingin keluar dari akun?',
    logoutError: isEnglish
      ? 'Failed to log out.'
      : 'Gagal keluar dari akun.',
    description: isEnglish
      ? 'Manage your finances more easily and effectively.'
      : 'Kelola keuanganmu dengan lebih mudah dan terencana.',
  }

  const menuItems = [
    {
      label: text.dashboard,
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: text.transactions,
      path: '/transactions',
      icon: ArrowLeftRight,
    },
    {
      label: text.budgets,
      path: '/budgets',
      icon: PiggyBank,
    },
    {
      label: text.categories,
      path: '/categories',
      icon: Tags,
    },
    {
      label: text.savings,
      path: '/savings',
      icon: Target,
    },
    {
      label: text.calculator,
      path: '/savings-calculator',
      icon: Calculator,
    },
    {
      label: text.reports,
      path: '/reports',
      icon: ChartNoAxesCombined,
    },
  ]

  const closeSidebar = () => {
    onClose?.()
  }

  const handleLogout = async () => {
    const confirmed = window.confirm(text.logoutConfirm)

    if (!confirmed) return

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error(error)
      window.alert(error.message || text.logoutError)
    }
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
        : 'text-slate-500 hover:bg-blue-50 hover:text-blue-600'
    }`

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label={text.close}
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-100 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white shadow-lg shadow-blue-200">
              <Wallet size={24} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Atur<span className="text-blue-600">Uang</span>
              </h1>

              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">
                Personal Finance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label={text.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
            {text.mainMenu}
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={navLinkClass}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          <div className="mb-4 mt-9">
            <p className="px-3 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
              {text.preferences}
            </p>
          </div>

          <NavLink
            to="/settings"
            onClick={closeSidebar}
            className={navLinkClass}
          >
            <Settings size={19} />
            {text.settings}
          </NavLink>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-2xl bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-blue-700">
              <Wallet size={18} />
              <span className="text-sm font-bold">AturUang</span>
            </div>

            <p className="mt-2 text-xs leading-5 text-blue-600">
              {text.description}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            {text.logout}
          </button>

          <p className="mt-3 text-center text-[10px] text-slate-400">
            © {new Date().getFullYear()} AturUang
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
