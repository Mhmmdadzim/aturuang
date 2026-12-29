
import { useEffect, useState } from 'react'
import { CalendarDays, ReceiptText } from 'lucide-react'

import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

import BalanceCard from '../components/dashboard/BalanceCard'
import SummaryCard from '../components/dashboard/SummaryCard'
import FinanceChart from '../components/dashboard/FinanceChart'
import RecentTransactions from '../components/dashboard/RecentTransactions'

const Dashboard = () => {
  const { user } = useAuth()

  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return

    let active = true

    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const { data, error } = await supabase
          .from('transactions')
          .select('id, title, type, amount, transaction_date, description')
          .eq('user_id', user.id)
          .order('transaction_date', { ascending: false })

        if (error) throw error

        if (active) {
          setTransactions(data || [])
        }
      } catch (err) {
        console.error('Gagal mengambil data dashboard:', err)

        if (active) {
          setError(err.message || 'Gagal memuat data dashboard.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchDashboardData()

    return () => {
      active = false
    }
  }, [user?.id])

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const expense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const balance = income - expense

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Pengguna'

  // DATA GRAFIK ENAM BULAN TERAKHIR
  const chartData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))

    const year = date.getFullYear()
    const month = date.getMonth()

    const monthlyTransactions = transactions.filter((item) => {
      if (!item.transaction_date) return false

      const transactionDate = new Date(
        `${item.transaction_date}T00:00:00`
      )

      return (
        transactionDate.getFullYear() === year &&
        transactionDate.getMonth() === month
      )
    })

    return {
      month: date.toLocaleDateString('id-ID', {
        month: 'short',
      }),

      income: monthlyTransactions
        .filter((item) => item.type === 'income')
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        ),

      expense: monthlyTransactions
        .filter((item) => item.type === 'expense')
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        ),
    }
  })

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="text-sm text-slate-500">
            Memuat dashboard...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">
            Selamat datang kembali, {displayName} 👋
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            Ringkasan Keuangan
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Pantau kondisi keuanganmu hari ini.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
          <CalendarDays size={17} />

          {new Date().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* BALANCE */}
      <BalanceCard
        balance={balance}
        income={income}
        expense={expense}
      />

      {/* SUMMARY */}
      <section className="grid gap-4 sm:grid-cols-2">
        <SummaryCard
          title="Total Pemasukan"
          amount={income}
          type="income"
          description="Akumulasi seluruh pemasukan"
        />

        <SummaryCard
          title="Total Pengeluaran"
          amount={expense}
          type="expense"
          description="Akumulasi seluruh pengeluaran"
        />
      </section>

      {/* CHART */}
      <FinanceChart data={chartData} />

      {/* RECENT TRANSACTIONS */}
      <RecentTransactions transactions={transactions} />

      {/* TRANSACTION COUNT */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <ReceiptText size={22} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Total transaksi tercatat
          </p>

          <p className="mt-1 text-xl font-bold text-slate-800">
            {transactions.length} transaksi
          </p>
        </div>
      </div>

    </div>
  )
}

export default Dashboard

import { useEffect, useState } from 'react'
import { CalendarDays, ReceiptText } from 'lucide-react'

import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

import BalanceCard from '../components/dashboard/BalanceCard'
import SummaryCard from '../components/dashboard/SummaryCard'
import FinanceChart from '../components/dashboard/FinanceChart'
import RecentTransactions from '../components/dashboard/RecentTransactions'

const Dashboard = () => {
  const { user } = useAuth()
  const { language } = useLanguage()

  const isEnglish = language === 'EN'
  const locale = isEnglish ? 'en-US' : 'id-ID'

  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const text = {
    welcome: isEnglish ? 'Welcome back' : 'Selamat datang kembali',
    greeting: isEnglish ? 'Financial Overview' : 'Ringkasan Keuangan',
    subtitle: isEnglish
      ? 'Monitor your financial condition today.'
      : 'Pantau kondisi keuanganmu hari ini.',
    loading: isEnglish ? 'Loading dashboard...' : 'Memuat dashboard...',
    loadError: isEnglish
      ? 'Failed to load dashboard data.'
      : 'Gagal memuat data dashboard.',
    income: isEnglish ? 'Total Income' : 'Total Pemasukan',
    expense: isEnglish ? 'Total Expenses' : 'Total Pengeluaran',
    incomeDescription: isEnglish
      ? 'Accumulated total income'
      : 'Akumulasi seluruh pemasukan',
    expenseDescription: isEnglish
      ? 'Accumulated total expenses'
      : 'Akumulasi seluruh pengeluaran',
    transactionTotal: isEnglish
      ? 'Total Recorded Transactions'
      : 'Total transaksi tercatat',
    transaction: isEnglish ? 'transactions' : 'transaksi',
  }

  useEffect(() => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    let active = true

    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const { data, error } = await supabase
          .from('transactions')
          .select('id, title, type, amount, transaction_date, description')
          .eq('user_id', user.id)
          .order('transaction_date', { ascending: false })

        if (error) throw error

        if (active) {
          setTransactions(data || [])
        }
      } catch (err) {
        console.error('Gagal mengambil data dashboard:', err)

        if (active) {
          setError(err.message || text.loadError)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchDashboardData()

    return () => {
      active = false
    }
  }, [user?.id])

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const expense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const balance = income - expense

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    (isEnglish ? 'User' : 'Pengguna')

  const chartData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))

    const year = date.getFullYear()
    const month = date.getMonth()

    const monthlyTransactions = transactions.filter((item) => {
      if (!item.transaction_date) return false

      const transactionDate = new Date(
        `${item.transaction_date}T00:00:00`
      )

      return (
        transactionDate.getFullYear() === year &&
        transactionDate.getMonth() === month
      )
    })

    return {
      month: date.toLocaleDateString(locale, {
        month: 'short',
      }),

      income: monthlyTransactions
        .filter((item) => item.type === 'income')
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        ),

      expense: monthlyTransactions
        .filter((item) => item.type === 'expense')
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        ),
    }
  })

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="text-sm text-slate-500">
            {text.loading}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">
            {text.welcome}, {displayName} 👋
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            {text.greeting}
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            {text.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
          <CalendarDays size={17} />

          {new Date().toLocaleDateString(locale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* BALANCE */}
      <BalanceCard
        balance={balance}
        income={income}
        expense={expense}
      />

      {/* SUMMARY */}
      <section className="grid gap-4 sm:grid-cols-2">
        <SummaryCard
          title={text.income}
          amount={income}
          type="income"
          description={text.incomeDescription}
        />

        <SummaryCard
          title={text.expense}
          amount={expense}
          type="expense"
          description={text.expenseDescription}
        />
      </section>

      {/* CHART */}
      <FinanceChart data={chartData} />

      {/* RECENT TRANSACTIONS */}
      <RecentTransactions transactions={transactions} />

      {/* TRANSACTION COUNT */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <ReceiptText size={22} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            {text.transactionTotal}
          </p>

          <p className="mt-1 text-xl font-bold text-slate-800">
            {transactions.length} {text.transaction}
          </p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
