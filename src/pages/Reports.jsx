
import { useEffect, useMemo, useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  FileBarChart,
  Download,
  FileSpreadsheet,
  Printer,
  CalendarDays,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

const COLORS = [
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#9333ea',
  '#ef4444',
  '#0891b2',
  '#db2777',
  '#64748b',
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const formatDate = (value) => {
  if (!value) return '-'

  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const getToday = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const Reports = () => {
  const { user } = useAuth()

  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])

  const [period, setPeriod] = useState('6')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // AMBIL DATA SUPABASE
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) {
        setTransactions([])
        setCategories([])
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const [transactionResult, categoryResult] = await Promise.all([
          supabase
            .from('transactions')
            .select('*')
            .eq('user_id', user.id)
            .order('transaction_date', { ascending: true }),

          supabase
            .from('categories')
            .select('*')
            .eq('user_id', user.id),
        ])

        if (transactionResult.error) throw transactionResult.error
        if (categoryResult.error) throw categoryResult.error

        setTransactions(transactionResult.data || [])
        setCategories(categoryResult.data || [])
      } catch (err) {
        console.error(err)
        setError(err.message || 'Gagal mengambil laporan keuangan.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user?.id])

  // FILTER TRANSAKSI
  const filteredTransactions = useMemo(() => {
    let result = [...transactions]

    // Filter tanggal khusus
    if (startDate) {
      result = result.filter(
        (item) => item.transaction_date >= startDate
      )
    }

    if (endDate) {
      result = result.filter(
        (item) => item.transaction_date <= endDate
      )
    }

    // Jika tidak menggunakan tanggal khusus, gunakan periode
    if (!startDate && !endDate && period !== 'all') {
      const months = Number(period)
      const now = new Date()

      const start = new Date(
        now.getFullYear(),
        now.getMonth() - months + 1,
        1
      )

      const startString = [
        start.getFullYear(),
        String(start.getMonth() + 1).padStart(2, '0'),
        String(start.getDate()).padStart(2, '0'),
      ].join('-')

      const today = getToday()

      result = result.filter(
        (item) =>
          item.transaction_date >= startString &&
          item.transaction_date <= today
      )
    }

    return result
  }, [transactions, period, startDate, endDate])

  // RINGKASAN KEUANGAN
  const totalIncome = filteredTransactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const totalExpense = filteredTransactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const netBalance = totalIncome - totalExpense

  const totalTransactions = filteredTransactions.length

  // GRAFIK BULANAN
  const monthlyData = useMemo(() => {
    const grouped = {}

    filteredTransactions.forEach((transaction) => {
      const date = new Date(
        `${transaction.transaction_date}T00:00:00`
      )

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`

      if (!grouped[key]) {
        grouped[key] = {
          month: date.toLocaleDateString('id-ID', {
            month: 'short',
            year: '2-digit',
          }),
          income: 0,
          expense: 0,
        }
      }

      if (transaction.type === 'income') {
        grouped[key].income += Number(transaction.amount || 0)
      }

      if (transaction.type === 'expense') {
        grouped[key].expense += Number(transaction.amount || 0)
      }
    })

    return Object.keys(grouped)
      .sort()
      .map((key) => grouped[key])
  }, [filteredTransactions])

  // PENGELUARAN PER KATEGORI
  const expenseByCategory = useMemo(() => {
    const grouped = {}

    filteredTransactions
      .filter((item) => item.type === 'expense')
      .forEach((transaction) => {
        const category = categories.find(
          (item) => item.id === transaction.category_id
        )

        const name = category?.name || 'Tanpa kategori'

        grouped[name] =
          (grouped[name] || 0) + Number(transaction.amount || 0)
      })

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [filteredTransactions, categories])

  const topCategory = expenseByCategory[0]

  // FILTER TANGGAL
  const clearDateFilter = () => {
    setStartDate('')
    setEndDate('')
    setPeriod('6')
  }

  // EKSPOR EXCEL-COMPATIBLE CSV
  const handleExportCSV = () => {
    if (!filteredTransactions.length) {
      alert('Tidak ada transaksi untuk diekspor.')
      return
    }

    const rows = [
      ['LAPORAN KEUANGAN ATURUANG'],
      ['Pengguna', user?.email || '-'],
      ['Tanggal Ekspor', getToday()],
      ['Total Pemasukan', totalIncome],
      ['Total Pengeluaran', totalExpense],
      ['Saldo Bersih', netBalance],
      [],
      ['Tanggal', 'Nama Transaksi', 'Jenis', 'Kategori', 'Nominal', 'Deskripsi'],
      ...filteredTransactions.map((transaction) => {
        const category = categories.find(
          (item) => item.id === transaction.category_id
        )

        return [
          transaction.transaction_date,
          transaction.title || '',
          transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
          category?.name || 'Tanpa kategori',
          Number(transaction.amount || 0),
          transaction.description || '',
        ]
      }),
    ]

    const csvContent = rows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? '')
            return `"${text.replace(/"/g, '""')}"`
          })
          .join(',')
      )
      .join('\r\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `laporan-aturuang-${getToday()}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  // CETAK / SIMPAN SEBAGAI PDF
  const handleExportPDF = () => {
    if (!filteredTransactions.length) {
      alert('Tidak ada transaksi untuk dicetak.')
      return
    }

    window.print()
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Memuat laporan...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 reports-page">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Laporan Keuangan
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analisis pemasukan dan pengeluaran keuanganmu.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 report-actions">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-700 hover:bg-green-50"
          >
            <FileSpreadsheet size={17} />
            Ekspor Excel
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-100 hover:bg-blue-700"
          >
            <Printer size={17} />
            Simpan PDF
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* FILTER PERIODE */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm report-filter">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={19} className="text-blue-600" />

          <h2 className="font-bold text-slate-800">
            Filter Laporan
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              Periode
            </label>

            <select
              value={period}
              onChange={(event) => {
                setPeriod(event.target.value)
                setStartDate('')
                setEndDate('')
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="3">3 Bulan Terakhir</option>
              <option value="6">6 Bulan Terakhir</option>
              <option value="12">12 Bulan Terakhir</option>
              <option value="all">Semua Data</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              Dari Tanggal
            </label>

            <input
              type="date"
              value={startDate}
              max={endDate || getToday()}
              onChange={(event) => {
                setStartDate(event.target.value)
                setPeriod('all')
              }}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              Sampai Tanggal
            </label>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              max={getToday()}
              onChange={(event) => {
                setEndDate(event.target.value)
                setPeriod('all')
              }}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            {startDate || endDate
              ? `Filter tanggal: ${startDate ? formatDate(startDate) : 'Awal'} – ${endDate ? formatDate(endDate) : 'Sekarang'}`
              : period === 'all'
                ? 'Menampilkan seluruh transaksi.'
                : `Menampilkan transaksi ${period} bulan terakhir.`}
          </p>

          <button
            onClick={clearDateFilter}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Reset Filter
          </button>
        </div>

        {startDate && endDate && startDate > endDate && (
          <p className="mt-3 text-sm text-red-600">
            Tanggal awal tidak boleh melewati tanggal akhir.
          </p>
        )}
      </section>

      {/* SUMMARY */}
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Total Pemasukan"
          amount={formatRupiah(totalIncome)}
          icon={TrendingUp}
          color="green"
        />

        <SummaryCard
          title="Total Pengeluaran"
          amount={formatRupiah(totalExpense)}
          icon={TrendingDown}
          color="red"
        />

        <SummaryCard
          title="Saldo Bersih"
          amount={formatRupiah(netBalance)}
          icon={Wallet}
          color="blue"
        />
      </section>

      {/* GRAFIK BULANAN */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="font-bold text-slate-800">
            Pemasukan vs Pengeluaran
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Perbandingan transaksi berdasarkan bulan.
          </p>
        </div>

        {monthlyData.length === 0 ? (
          <EmptyChart />
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />

                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />

                <YAxis
                  tickFormatter={(value) =>
                    `${(value / 1000000).toFixed(1)} jt`
                  }
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />

                <Tooltip
                  formatter={(value) => formatRupiah(value)}
                />

                <Legend />

                <Bar
                  dataKey="income"
                  name="Pemasukan"
                  fill="#16a34a"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="expense"
                  name="Pengeluaran"
                  fill="#ef4444"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* KATEGORI DAN ANALISIS */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">
            Pengeluaran Berdasarkan Kategori
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Distribusi pengeluaran dalam periode terpilih.
          </p>

          {expenseByCategory.length === 0 ? (
            <EmptyChart />
          ) : (
            <>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={({ percent }) =>
                        `${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {expenseByCategory.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatRupiah(value)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {expenseByCategory.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor:
                            COLORS[index % COLORS.length],
                        }}
                      />

                      <span className="text-slate-600">
                        {item.name}
                      </span>
                    </div>

                    <span className="font-semibold text-slate-800">
                      {formatRupiah(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ANALISIS */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <FileBarChart size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Ringkasan Analisis
              </h2>

              <p className="text-xs text-slate-400">
                Informasi dari transaksi yang tercatat.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <InsightRow
              label="Jumlah Transaksi"
              value={`${totalTransactions} transaksi`}
            />

            <InsightRow
              label="Rata-rata Pemasukan"
              value={formatRupiah(
                filteredTransactions.filter(
                  (item) => item.type === 'income'
                ).length
                  ? totalIncome /
                      filteredTransactions.filter(
                        (item) => item.type === 'income'
                      ).length
                  : 0
              )}
            />

            <InsightRow
              label="Rata-rata Pengeluaran"
              value={formatRupiah(
                filteredTransactions.filter(
                  (item) => item.type === 'expense'
                ).length
                  ? totalExpense /
                      filteredTransactions.filter(
                        (item) => item.type === 'expense'
                      ).length
                  : 0
              )}
            />

            <InsightRow
              label="Kategori Pengeluaran Terbesar"
              value={topCategory?.name || '-'}
            />

            <InsightRow
              label="Nilai Pengeluaran Terbesar"
              value={formatRupiah(topCategory?.value || 0)}
            />

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-800">
                {netBalance >= 0
                  ? 'Pemasukan lebih besar daripada pengeluaran.'
                  : 'Pengeluaran lebih besar daripada pemasukan.'}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-blue-600">
                {filteredTransactions.length
                  ? 'Gunakan laporan ini untuk mengevaluasi dan merencanakan keuangan.'
                  : 'Tambahkan transaksi terlebih dahulu untuk mendapatkan analisis keuangan.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TABEL TRANSAKSI */}
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-800">
            Riwayat Transaksi
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {filteredTransactions.length} transaksi dalam periode laporan terpilih.
          </p>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Belum ada transaksi pada periode ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Tanggal</th>
                  <th className="px-5 py-4">Nama Transaksi</th>
                  <th className="px-5 py-4">Kategori</th>
                  <th className="px-5 py-4">Jenis</th>
                  <th className="px-5 py-4 text-right">Nominal</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {[...filteredTransactions]
                  .sort(
                    (a, b) =>
                      new Date(b.transaction_date) -
                      new Date(a.transaction_date)
                  )
                  .map((transaction) => {
                    const category = categories.find(
                      (item) => item.id === transaction.category_id
                    )

                    return (
                      <tr key={transaction.id}>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(transaction.transaction_date)}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-800">
                          {transaction.title}
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {category?.name || 'Tanpa kategori'}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={
                              transaction.type === 'income'
                                ? 'rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600'
                                : 'rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600'
                            }
                          >
                            {transaction.type === 'income'
                              ? 'Pemasukan'
                              : 'Pengeluaran'}
                          </span>
                        </td>

                        <td
                          className={`whitespace-nowrap px-5 py-4 text-right font-semibold ${
                            transaction.type === 'income'
                              ? 'text-green-600'
                              : 'text-red-600'
                          }`}
                        >
                          {transaction.type === 'income' ? '+' : '-'}
                          {formatRupiah(transaction.amount)}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* CSS CETAK PDF */}
      <style>{`
        @media print {
          body {
            background: white !important;
          }

          aside,
          nav,
          header,
          .report-actions,
          .report-filter {
            display: none !important;
          }

          .reports-page {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }

          .reports-page section {
            break-inside: avoid;
            box-shadow: none !important;
          }

          button {
            display: none !important;
          }

          * {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  )
}

// KOMPONEN RINGKASAN
const SummaryCard = ({ title, amount, icon: Icon, color }) => {
  const colors = {
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-blue-50 text-blue-600',
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-800">
        {amount}
      </h2>
    </div>
  )
}

const InsightRow = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
    <span className="text-sm text-slate-500">{label}</span>

    <span className="text-right text-sm font-semibold text-slate-800">
      {value}
    </span>
  </div>
)

const EmptyChart = () => (
  <div className="flex h-64 items-center justify-center text-sm text-slate-400">
    Belum ada data untuk ditampilkan.
  </div>
)

export default Reports
