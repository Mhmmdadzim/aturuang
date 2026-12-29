
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const BalanceCard = ({
  balance = 0,
  income = 0,
  expense = 0,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-xl shadow-blue-200">
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="absolute -bottom-16 right-20 h-40 w-40 rounded-full bg-white/5" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-100">
              Total Saldo
            </p>
            <p className="mt-3 text-3xl font-extrabold sm:text-4xl">
              {formatRupiah(balance)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-4">
            <Wallet size={28} />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/20 pt-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-400/20 p-2">
              <TrendingUp size={19} className="text-green-200" />
            </div>
            <div>
              <p className="text-xs text-blue-100">Pemasukan</p>
              <p className="mt-1 text-sm font-bold">
                {formatRupiah(income)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-400/20 p-2">
              <TrendingDown size={19} className="text-red-200" />
            </div>
            <div>
              <p className="text-xs text-blue-100">Pengeluaran</p>
              <p className="mt-1 text-sm font-bold">
                {formatRupiah(expense)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BalanceCard
