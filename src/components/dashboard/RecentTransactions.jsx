
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Receipt,
  ArrowRight,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'

const RecentTransactions = ({ transactions = [] }) => {
  const { language } = useLanguage()

  const isEnglish = language === 'EN'
  const locale = isEnglish ? 'en-US' : 'id-ID'

  const currency =
    localStorage.getItem('aturuang-currency') || 'IDR'

  const text = {
    title: isEnglish ? 'Recent Transactions' : 'Transaksi Terbaru',
    subtitle: isEnglish
      ? 'Your latest financial activities.'
      : 'Aktivitas keuangan terakhir.',
    viewAll: isEnglish ? 'View All' : 'Lihat Semua',
    emptyTitle: isEnglish
      ? 'No transactions yet'
      : 'Belum ada transaksi',
    emptyDescription: isEnglish
      ? 'Transactions you add will appear here.'
      : 'Transaksi yang kamu tambahkan akan muncul di sini.',
    income: isEnglish ? 'Income' : 'Pemasukan',
    expense: isEnglish ? 'Expense' : 'Pengeluaran',
  }

  const formatCurrency = (value) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0)

  const recentItems = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.transaction_date) -
        new Date(a.transaction_date)
    )
    .slice(0, 5)

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      locale,
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }
    )
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            {text.title}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {text.subtitle}
          </p>
        </div>

        <Link
          to="/transactions"
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          {text.viewAll}
          <ArrowRight size={15} />
        </Link>
      </div>

      {recentItems.length === 0 ? (
        <div className="py-10 text-center">
          <Receipt
            size={38}
            className="mx-auto mb-3 text-slate-300"
          />

          <p className="text-sm font-semibold text-slate-600">
            {text.emptyTitle}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {text.emptyDescription}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {recentItems.map((transaction) => {
            const isIncome = transaction.type === 'income'

            return (
              <div
                key={transaction.id}
                className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`shrink-0 rounded-xl p-3 ${
                      isIncome
                        ? 'bg-green-50 text-green-600'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownCircle size={21} />
                    ) : (
                      <ArrowUpCircle size={21} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {transaction.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(transaction.transaction_date)}
                    </p>

                    <p className={`mt-1 text-[11px] font-medium ${
                      isIncome ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {isIncome ? text.income : text.expense}
                    </p>
                  </div>
                </div>

                <p
                  className={`shrink-0 text-right text-sm font-bold ${
                    isIncome ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default RecentTransactions
