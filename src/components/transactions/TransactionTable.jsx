
import { useMemo, useState } from 'react'
import {
  Search,
  Pencil,
  Trash2,
  ArrowDownCircle,
  ArrowUpCircle,
  Receipt,
} from 'lucide-react'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const TransactionTable = ({
  transactions = [],
  categories = [],
  onEdit,
  onDelete,
  loading = false,
}) => {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')

  const categoryMap = useMemo(
    () =>
      Object.fromEntries(
        categories.map((category) => [
          category.id,
          category,
        ])
      ),
    [categories]
  )

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const keyword = search.toLowerCase()

      const matchesSearch =
        transaction.title?.toLowerCase().includes(keyword) ||
        transaction.description?.toLowerCase().includes(keyword)

      const matchesType =
        filterType === 'all' || transaction.type === filterType

      return matchesSearch && matchesType
    })
  }, [transactions, search, filterType])

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="font-bold text-slate-800">
            Riwayat Transaksi
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {filteredTransactions.length} transaksi ditemukan
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
            <Search size={17} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari transaksi..."
              className="w-full py-2.5 text-sm outline-none sm:w-48"
            />
          </div>

          <select
            value={filterType}
            onChange={(event) => setFilterType(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">Semua Transaksi</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </div>
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400">
          Memuat transaksi...
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="p-12 text-center">
          <Receipt
            size={38}
            className="mx-auto mb-3 text-slate-300"
          />

          <p className="font-semibold text-slate-600">
            Tidak ada transaksi
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Coba ubah kata pencarian atau filter transaksi.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Transaksi</th>
                <th className="px-5 py-4">Kategori</th>
                <th className="px-5 py-4">Tanggal</th>
                <th className="px-5 py-4">Jenis</th>
                <th className="px-5 py-4 text-right">Nominal</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((transaction) => {
                const category = categoryMap[transaction.category_id]
                const isIncome = transaction.type === 'income'

                return (
                  <tr
                    key={transaction.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`rounded-xl p-2 ${
                            isIncome
                              ? 'bg-green-50 text-green-600'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownCircle size={19} />
                          ) : (
                            <ArrowUpCircle size={19} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {transaction.title}
                          </p>

                          {transaction.description && (
                            <p className="mt-1 max-w-[180px] truncate text-xs text-slate-400">
                              {transaction.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {category
                        ? `${category.icon || ''} ${category.name}`
                        : 'Tanpa kategori'}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDate(transaction.transaction_date)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isIncome
                            ? 'bg-green-50 text-green-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                      </span>
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-right font-bold ${
                        isIncome ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatRupiah(transaction.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit?.(transaction)}
                          title="Edit transaksi"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete?.(transaction.id)}
                          title="Hapus transaksi"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default TransactionTable
