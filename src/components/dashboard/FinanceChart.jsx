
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

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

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
            {item.name}
          </span>

          <span className="font-bold text-slate-800">
            {formatRupiah(item.value)}
          </span>
        </div>
      ))}
    </div>
  )
}

const FinanceChart = ({ data = [] }) => {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-800">
          Grafik Keuangan
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Perbandingan pemasukan dan pengeluaran bulanan.
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          Belum ada data grafik.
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
                tickFormatter={(value) =>
                  value >= 1000000
                    ? `${(value / 1000000).toFixed(0)} jt`
                    : value >= 1000
                      ? `${(value / 1000).toFixed(0)} rb`
                      : value
                }
                tick={{ fontSize: 11, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
                width={55}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend />

              <Area
                type="monotone"
                dataKey="income"
                name="Pemasukan"
                stroke="#16A34A"
                strokeWidth={2.5}
                fill="url(#incomeGradient)"
                activeDot={{ r: 5 }}
              />

              <Area
                type="monotone"
                dataKey="expense"
                name="Pengeluaran"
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
