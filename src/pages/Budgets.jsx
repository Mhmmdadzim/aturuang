
import { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Wallet,
  TrendingUp,
  AlertTriangle,
  ShoppingBag,
  Gamepad2,
  Heart,
  Utensils,
  Receipt,
  Car,
  Package,
  Tag,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const currentMonth = new Date().toLocaleDateString('en-CA').slice(0, 7)

const initialForm = {
  name: '',
  category_id: '',
  amount: '',
  month: currentMonth,
}

// Mengubah nama ikon dari database menjadi ikon Lucide
const getCategoryIcon = (iconName) => {
  const normalizedName = String(iconName || '')
    .toLowerCase()
    .trim()
    .replace(/[_]+/g, '-')

  const icons = {
    'shopping bag': ShoppingBag,
    'shopping-bag': ShoppingBag,
    shopping: ShoppingBag,
    belanja: ShoppingBag,

    gamepad: Gamepad2,
    'gamepad-2': Gamepad2,
    hiburan: Gamepad2,

    heart: Heart,
    kesehatan: Heart,

    utensils: Utensils,
    food: Utensils,
    makanan: Utensils,

    receipt: Receipt,
    tagihan: Receipt,

    car: Car,
    transportasi: Car,

    package: Package,
    box: Package,

    tag: Tag,
  }

  return icons[normalizedName] || Package
}

const Budgets = () => {
  const { user } = useAuth()

  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const fetchData = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const [budgetResult, categoryResult, transactionResult] =
        await Promise.all([
          supabase
            .from('budgets')
            .select('*')
            .eq('user_id', user.id)
            .order('month', { ascending: false }),

          supabase
            .from('categories')
            .select('*')
            .eq('user_id', user.id)
            .eq('type', 'expense')
            .order('name'),

          supabase
            .from('transactions')
            .select('category_id, amount, type, transaction_date')
            .eq('user_id', user.id)
            .eq('type', 'expense'),
        ])

      if (budgetResult.error) throw budgetResult.error
      if (categoryResult.error) throw categoryResult.error
      if (transactionResult.error) throw transactionResult.error

      const categoryMap = Object.fromEntries(
        (categoryResult.data || []).map((category) => [
          category.id,
          category,
        ])
      )

      const budgetsWithUsage = (budgetResult.data || []).map((budget) => {
        const month = budget.month.slice(0, 7)

        const used = (transactionResult.data || [])
          .filter((transaction) => {
            return (
              transaction.category_id === budget.category_id &&
              transaction.transaction_date?.startsWith(month)
            )
          })
          .reduce(
            (total, transaction) =>
              total + Number(transaction.amount || 0),
            0
          )

        return {
          ...budget,
          category: categoryMap[budget.category_id],
          used,
        }
      })

      setBudgets(budgetsWithUsage)
      setCategories(categoryResult.data || [])
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal mengambil data anggaran.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [user?.id])

  const openAddModal = () => {
    setEditingId(null)
    setForm(initialForm)
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const openEditModal = (budget) => {
    setEditingId(budget.id)

    setForm({
      name: budget.name || '',
      category_id: budget.category_id || '',
      amount: String(budget.amount || ''),
      month: budget.month?.slice(0, 7) || currentMonth,
    })

    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!user?.id) return

    if (!form.name.trim()) {
      setError('Nama anggaran wajib diisi.')
      return
    }

    if (!form.category_id) {
      setError('Pilih kategori pengeluaran.')
      return
    }

    if (
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0
    ) {
      setError('Jumlah anggaran harus lebih dari nol.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        user_id: user.id,
        name: form.name.trim(),
        category_id: form.category_id,
        amount: Number(form.amount),
        month: `${form.month}-01`,
      }

      let result

      if (editingId) {
        result = await supabase
          .from('budgets')
          .update(payload)
          .eq('id', editingId)
          .eq('user_id', user.id)
      } else {
        result = await supabase
          .from('budgets')
          .insert(payload)
      }

      if (result.error) throw result.error

      const wasEditing = Boolean(editingId)

      setShowModal(false)
      setEditingId(null)
      setForm(initialForm)

      setSuccess(
        wasEditing
          ? 'Anggaran berhasil diperbarui.'
          : 'Anggaran berhasil ditambahkan.'
      )

      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal menyimpan anggaran.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Yakin ingin menghapus anggaran ini?'
    )

    if (!confirmed || !user?.id) return

    try {
      setError('')
      setSuccess('')

      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setSuccess('Anggaran berhasil dihapus.')
      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal menghapus anggaran.')
    }
  }

  const totalBudget = budgets.reduce(
    (sum, budget) => sum + Number(budget.amount || 0),
    0
  )

  const totalUsed = budgets.reduce(
    (sum, budget) => sum + budget.used,
    0
  )

  const totalRemaining = totalBudget - totalUsed

  const getPercentage = (used, amount) => {
    if (!amount) return 0
    return Math.min((used / amount) * 100, 100)
  }

  const getProgressColor = (used, amount) => {
    const percentage = amount ? (used / amount) * 100 : 0

    if (percentage >= 100) return 'bg-red-500'
    if (percentage >= 80) return 'bg-amber-500'

    return 'bg-blue-600'
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Memuat anggaran...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Anggaran
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Rencanakan dan pantau batas pengeluaranmu.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Anggaran
        </button>
      </section>

      {/* NOTIFICATION */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* SUMMARY */}
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Total Anggaran"
          amount={formatRupiah(totalBudget)}
          icon={Wallet}
          color="blue"
        />

        <SummaryCard
          title="Sudah Digunakan"
          amount={formatRupiah(totalUsed)}
          icon={TrendingUp}
          color="orange"
        />

        <SummaryCard
          title="Sisa Anggaran"
          amount={formatRupiah(totalRemaining)}
          icon={AlertTriangle}
          color="green"
        />
      </section>

      {/* BUDGET LIST */}
      <section>
        <div className="mb-4">
          <h2 className="font-bold text-slate-800">
            Daftar Anggaran
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Pantau penggunaan setiap anggaran.
          </p>
        </div>

        {budgets.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <Wallet
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-600">
              Belum ada anggaran
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Buat anggaran pertamamu untuk mulai mengatur pengeluaran.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {budgets.map((budget) => {
              const percentage = getPercentage(
                budget.used,
                Number(budget.amount)
              )

              const remaining =
                Number(budget.amount) - budget.used

              const CategoryIcon = getCategoryIcon(
                budget.category?.icon
              )

              return (
                <div
                  key={budget.id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <CategoryIcon
                          size={22}
                          strokeWidth={1.8}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-slate-800">
                          {budget.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          {budget.category?.name || 'Kategori'}
                          {' · '}
                          {new Date(
                            `${budget.month}T00:00:00`
                          ).toLocaleDateString('id-ID', {
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => openEditModal(budget)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(budget.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-400">
                        Sudah digunakan
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {formatRupiah(budget.used)}
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-slate-500">
                      {percentage.toFixed(0)}%
                    </p>
                  </div>

                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${getProgressColor(
                        budget.used,
                        Number(budget.amount)
                      )}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>

                  <div className="mt-4 flex justify-between gap-3 text-xs">
                    <span className="text-slate-400">
                      Batas: {formatRupiah(budget.amount)}
                    </span>

                    <span
                      className={
                        remaining < 0
                          ? 'font-semibold text-red-600'
                          : 'font-semibold text-green-600'
                      }
                    >
                      {remaining < 0 ? 'Melebihi: ' : 'Sisa: '}
                      {formatRupiah(Math.abs(remaining))}
                    </span>
                  </div>

                  {percentage >= 100 && (
                    <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs font-medium text-red-600">
                      Anggaran sudah mencapai atau melebihi batas.
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? 'Edit Anggaran' : 'Tambah Anggaran'}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Nama Anggaran
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Contoh: Anggaran Belanja"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Kategori Pengeluaran
                </label>

                <select
                  required
                  value={form.category_id}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category_id: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Pilih kategori</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Batas Anggaran (Rp)
                </label>

                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      amount: event.target.value,
                    })
                  }
                  placeholder="Contoh: 1000000"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Bulan Anggaran
                </label>

                <input
                  required
                  type="month"
                  value={form.month}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      month: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const SummaryCard = ({ title, amount, icon: Icon, color }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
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

export default Budgets
