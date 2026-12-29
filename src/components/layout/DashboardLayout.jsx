
import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import { useLanguage } from '../../context/LanguageContext'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const location = useLocation()
  const { language, t } = useLanguage()

  const isEnglish = language === 'EN'

  const navigation = [
    { path: '/dashboard', key: 'dashboard' },
    { path: '/transactions', key: 'transactions' },
    { path: '/budgets', key: 'budgets' },
    { path: '/categories', key: 'categories' },
    { path: '/savings', key: 'savings' },
    { path: '/reports', key: 'reports' },
    { path: '/settings', key: 'settings' },
  ]

  const currentPage = navigation.find(
    (item) => item.path === location.pathname
  )

  const pageTitle = currentPage
    ? t(currentPage.key)
    : 'Dashboard'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 lg:flex">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <Navbar
          title={pageTitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="mx-auto w-full max-w-7xl p-5 md:p-8">
          {children}
        </div>

        <footer className="px-5 pb-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} AturUang.{' '}
          {isEnglish ? 'All rights reserved.' : 'Hak cipta dilindungi.'}
        </footer>
      </main>
    </div>
  )
}

export default DashboardLayout
