
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Wallet,
} from 'lucide-react'

import { useLanguage } from '../../context/LanguageContext'

const formatCurrency = (value, currency = 'IDR', locale = 'id-ID') =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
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
  title,
  amount = 0,
  type = 'balance',
  description,
}) => {
  const { language } = useLanguage()
  const isEnglish = language === 'EN'
  const locale = isEnglish ? 'en-US' : 'id-ID'

  const currency =
    localStorage.getItem('aturuang-currency') || 'IDR'

  const defaultTitles = {
    income: isEnglish ? 'Total Income' : 'Total Pemasukan',
    expense: isEnglish ? 'Total Expenses' : 'Total Pengeluaran',
    savings: isEnglish ? 'Total Savings' : 'Total Tabungan',
    balance: isEnglish ? 'Total Balance' : 'Total Saldo',
  }

  const defaultDescriptions = {
    income: isEnglish
      ? 'Accumulated income'
      : 'Akumulasi seluruh pemasukan',
    expense: isEnglish
      ? 'Accumulated expenses'
      : 'Akumulasi seluruh pengeluaran',
    savings: isEnglish
      ? 'Accumulated savings'
      : 'Akumulasi seluruh tabungan',
    balance: isEnglish
      ? 'Your current financial balance'
      : 'Saldo keuangan saat ini',
  }

  const Icon = iconMap[type] || Wallet
  const color = colorMap[type] || colorMap.balance

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title || defaultTitles[type] || defaultTitles.balance}
          </p>

          <h3 className="mt-3 break-words text-xl font-bold text-slate-800">
            {formatCurrency(amount, currency, locale)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description || defaultDescriptions[type] || defaultDescriptions.balance}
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
