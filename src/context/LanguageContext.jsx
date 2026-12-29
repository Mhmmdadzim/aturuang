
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
    savings: 'Target Tabungan',
    reports: 'Laporan',
    settings: 'Pengaturan',
    login: 'Masuk',
    register: 'Daftar',
    logout: 'Keluar',
    welcome: 'Selamat datang',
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
    add: 'Tambah',
    update: 'Perbarui',
    name: 'Nama',
    email: 'Email',
    password: 'Kata Sandi',
    confirmPassword: 'Konfirmasi Kata Sandi',
    descriptionToday: 'Pantau kondisi keuanganmu hari ini.',
    totalRecordedTransactions: 'Total transaksi tercatat',
    noTransactions: 'Belum ada transaksi.',
    all: 'Semua',
    monthly: 'Bulanan',
    yearly: 'Tahunan',
    target: 'Target',
    collected: 'Terkumpul',
    remaining: 'Sisa',
    progress: 'Progres',
    currency: 'Mata Uang',
    applicationLanguage: 'Bahasa Aplikasi',
    saveProfile: 'Simpan Profil',
    account: 'Akun',
    welcomeBack: 'Selamat datang kembali',
  },

  EN: {
    appName: 'AturUang',
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    budgets: 'Budgets',
    categories: 'Categories',
    savings: 'Savings Goals',
    reports: 'Reports',
    settings: 'Settings',
    login: 'Login',
    register: 'Sign Up',
    logout: 'Log Out',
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
    add: 'Add',
    update: 'Update',
    name: 'Name',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    descriptionToday: 'Monitor your financial condition today.',
    totalRecordedTransactions: 'Total Recorded Transactions',
    noTransactions: 'No transactions yet.',
    all: 'All',
    monthly: 'Monthly',
    yearly: 'Yearly',
    target: 'Target',
    collected: 'Collected',
    remaining: 'Remaining',
    progress: 'Progress',
    currency: 'Currency',
    applicationLanguage: 'Application Language',
    saveProfile: 'Save Profile',
    account: 'Account',
    welcomeBack: 'Welcome back',
  },
}

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('aturuang-language')
    return saved?.toUpperCase() === 'EN' ? 'EN' : 'ID'
  })

  useEffect(() => {
    localStorage.setItem('aturuang-language', language)
    document.documentElement.lang =
      language === 'ID' ? 'id' : 'en'
  }, [language])

  const setLanguage = (newLanguage) => {
    const normalized = String(newLanguage).toUpperCase()

    if (normalized === 'ID' || normalized === 'EN') {
      setLanguageState(normalized)
    }
  }

  const toggleLanguage = () => {
    setLanguageState((current) =>
      current === 'ID' ? 'EN' : 'ID'
    )
  }

  const t = (key) => {
    return translations[language]?.[key] ?? key
  }

  const value = {
    language,
    setLanguage,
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
