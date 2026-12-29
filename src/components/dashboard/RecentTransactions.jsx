
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Receipt,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const RecentTransactions = ({ transactions = [] }) => {
  const recentItems = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.transaction_date) -
        new Date(a.transaction_date)
    )
    .slice(0, 5)

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Transaksi Terbaru
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Aktivitas keuangan terakhir.
          </p>
        </div>

        <Link
          to="/transactions"
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          Lihat Semua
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
            Belum ada transaksi
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Transaksi yang kamu tambahkan akan muncul di sini.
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
                  </div>
                </div>

                <p
                  className={`shrink-0 text-right text-sm font-bold ${
                    isIncome ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatRupiah(transaction.amount)}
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
