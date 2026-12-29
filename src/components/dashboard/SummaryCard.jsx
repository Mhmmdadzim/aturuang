
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Wallet,
} from 'lucide-react'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const iconMap = {
  income: TrendingUp,
  expense: TrendingDown,
  savings: PiggyBank,
  balance: Wallet,
}

const colorMap = {
  income: 'bg-green-50 text-green-600',
  expense: 'bg-red-50 text-red-600',
  savings: 'bg-purple-50 text-purple-600',
  balance: 'bg-blue-50 text-blue-600',
}

const SummaryCard = ({
  title = 'Ringkasan',
  amount = 0,
  type = 'balance',
  description = 'Ringkasan keuangan',
}) => {
  const Icon = iconMap[type] || Wallet
  const color = colorMap[type] || colorMap.balance

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 break-words text-xl font-bold text-slate-800">
            {formatRupiah(amount)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

export default SummaryCard
