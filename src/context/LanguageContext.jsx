
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

const LanguageContext = createContext(null)

const translations = {
  ID: {
    appName: 'AturUang',
    dashboard: 'Dashboard',
    transactions: 'Transaksi',
    budgets: 'Anggaran',
    categories: 'Kategori',
    savings: 'Tabungan',
    reports: 'Laporan',
    settings: 'Pengaturan',
    login: 'Masuk',
    register: 'Daftar',
    logout: 'Keluar',
    welcome: 'Selamat Datang',
    overview: 'Ringkasan Keuangan',
    totalBalance: 'Total Saldo',
    totalIncome: 'Total Pemasukan',
    totalExpense: 'Total Pengeluaran',
    totalSavings: 'Total Tabungan',
    addTransaction: 'Tambah Transaksi',
    editTransaction: 'Edit Transaksi',
    deleteTransaction: 'Hapus Transaksi',
    income: 'Pemasukan',
    expense: 'Pengeluaran',
    amount: 'Jumlah',
    category: 'Kategori',
    description: 'Deskripsi',
    date: 'Tanggal',
    title: 'Judul',
    save: 'Simpan',
    cancel: 'Batal',
    delete: 'Hapus',
    edit: 'Edit',
    search: 'Cari',
    loading: 'Memuat...',
    noData: 'Belum ada data',
    recentTransactions: 'Transaksi Terbaru',
    monthlyBudget: 'Anggaran Bulanan',
    savingsGoals: 'Target Tabungan',
    financialReport: 'Laporan Keuangan',
    language: 'Bahasa',
    profile: 'Profil',
    notifications: 'Notifikasi',
  },

  EN: {
    appName: 'AturUang',
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    budgets: 'Budgets',
    categories: 'Categories',
    savings: 'Savings',
    reports: 'Reports',
    settings: 'Settings',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    welcome: 'Welcome',
    overview: 'Financial Overview',
    totalBalance: 'Total Balance',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expenses',
    totalSavings: 'Total Savings',
    addTransaction: 'Add Transaction',
    editTransaction: 'Edit Transaction',
    deleteTransaction: 'Delete Transaction',
    income: 'Income',
    expense: 'Expense',
    amount: 'Amount',
    category: 'Category',
    description: 'Description',
    date: 'Date',
    title: 'Title',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    search: 'Search',
    loading: 'Loading...',
    noData: 'No data available',
    recentTransactions: 'Recent Transactions',
    monthlyBudget: 'Monthly Budget',
    savingsGoals: 'Savings Goals',
    financialReport: 'Financial Report',
    language: 'Language',
    profile: 'Profile',
    notifications: 'Notifications',
  },
}

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('aturuang-language') || 'ID'
  })

  useEffect(() => {
    localStorage.setItem('aturuang-language', language)
    document.documentElement.lang =
      language === 'ID' ? 'id' : 'en'
  }, [language])

  const toggleLanguage = () => {
    setLanguage((current) => current === 'ID' ? 'EN' : 'ID')
  }

  const changeLanguage = (newLanguage) => {
    if (translations[newLanguage]) {
      setLanguage(newLanguage)
    }
  }

  const t = (key) => {
    return translations[language]?.[key] || key
  }

  const value = {
    language,
    setLanguage: changeLanguage,
    toggleLanguage,
    t,
    isEnglish: language === 'EN',
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error(
      'useLanguage harus digunakan di dalam LanguageProvider'
    )
  }

  return context
}

export default LanguageContext
