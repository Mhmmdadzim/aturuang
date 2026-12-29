
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

import { useLanguage } from '../../context/LanguageContext'

const FinanceChart = ({ data = [] }) => {
  const { language } = useLanguage()
  const isEnglish = language === 'EN'

  const currency =
    localStorage.getItem('aturuang-currency') || 'IDR'

  const locale = isEnglish ? 'en-US' : 'id-ID'

  const text = {
    title: isEnglish ? 'Financial Chart' : 'Grafik Keuangan',
    subtitle: isEnglish
      ? 'Monthly income and expense comparison.'
      : 'Perbandingan pemasukan dan pengeluaran bulanan.',
    noData: isEnglish
      ? 'No chart data available.'
      : 'Belum ada data grafik.',
    income: isEnglish ? 'Income' : 'Pemasukan',
    expense: isEnglish ? 'Expenses' : 'Pengeluaran',
  }

  const formatCurrency = (value) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0)

  const formatAxis = (value) => {
    const number = Number(value) || 0

    if (number >= 1000000000) {
      return `${(number / 1000000000).toLocaleString(locale, {
        maximumFractionDigits: 1,
      })}B`
    }

    if (number >= 1000000) {
      return `${(number / 1000000).toLocaleString(locale, {
        maximumFractionDigits: 1,
      })}M`
    }

    if (number >= 1000) {
      return `${(number / 1000).toLocaleString(locale, {
        maximumFractionDigits: 1,
      })}K`
    }

    return number.toLocaleString(locale)
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null

    return (
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-lg">
        <p className="mb-3 text-sm font-bold text-slate-700">
          {label}
        </p>

        {payload.map((item) => (
          <div
            key={item.dataKey}
            className="mb-2 flex items-center justify-between gap-5 text-xs"
          >
            <span className="text-slate-500">
              {item.dataKey === 'income'
                ? text.income
                : text.expense}
            </span>

            <span className="font-bold text-slate-800">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-800">
          {text.title}
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          {text.subtitle}
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          {text.noData}
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: 5, bottom: 0 }}
            >
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                </linearGradient>

                <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tickFormatter={formatAxis}
                tick={{ fontSize: 11, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
                width={55}
              />

              <Tooltip content={<CustomTooltip />} />

              <Legend
                formatter={(value) =>
                  value === 'income' ? text.income : text.expense
                }
              />

              <Area
                type="monotone"
                dataKey="income"
                name="income"
                stroke="#16A34A"
                strokeWidth={2.5}
                fill="url(#incomeGradient)"
                activeDot={{ r: 5 }}
              />

              <Area
                type="monotone"
                dataKey="expense"
                name="expense"
                stroke="#EF4444"
                strokeWidth={2.5}
                fill="url(#expenseGradient)"
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default FinanceChart
