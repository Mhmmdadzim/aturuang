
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
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../services/supabase'

const currentMonth = new Date().toLocaleDateString('en-CA').slice(0, 7)

const initialForm = {
  name: '',
  category_id: '',
  amount: '',
  month: currentMonth,
}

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
  const { language } = useLanguage()

  const isEnglish = language === 'EN'
  const locale = isEnglish ? 'en-US' : 'id-ID'

  const currency =
    localStorage.getItem('aturuang-currency') || 'IDR'

  const money = (value) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0)

  const text = {
    loading: isEnglish ? 'Loading budgets...' : 'Memuat anggaran...',
    title: isEnglish ? 'Budgets' : 'Anggaran',
    subtitle: isEnglish
      ? 'Plan and monitor your spending limits.'
      : 'Rencanakan dan pantau batas pengeluaranmu.',
    add: isEnglish ? 'Add Budget' : 'Tambah Anggaran',
    total: isEnglish ? 'Total Budget' : 'Total Anggaran',
    used: isEnglish ? 'Already Used' : 'Sudah Digunakan',
    remaining: isEnglish ? 'Remaining Budget' : 'Sisa Anggaran',
    list: isEnglish ? 'Budget List' : 'Daftar Anggaran',
    listDescription: isEnglish
      ? 'Monitor the usage of each budget.'
      : 'Pantau penggunaan setiap anggaran.',
    emptyTitle: isEnglish ? 'No budgets yet' : 'Belum ada anggaran',
    emptyDescription: isEnglish
      ? 'Create your first budget to start managing expenses.'
      : 'Buat anggaran pertamamu untuk mulai mengatur pengeluaran.',
    category: isEnglish ? 'Category' : 'Kategori',
    edit: isEnglish ? 'Edit' : 'Edit',
    delete: isEnglish ? 'Delete' : 'Hapus',
    spent: isEnglish ? 'Amount Used' : 'Sudah digunakan',
    limit: isEnglish ? 'Limit' : 'Batas',
    over: isEnglish ? 'Exceeded: ' : 'Melebihi: ',
    left: isEnglish ? 'Remaining: ' : 'Sisa: ',
    exceeded: isEnglish
      ? 'Budget has reached or exceeded its limit.'
      : 'Anggaran sudah mencapai atau melebihi batas.',
    editBudget: isEnglish ? 'Edit Budget' : 'Edit Anggaran',
    addBudget: isEnglish ? 'Add Budget' : 'Tambah Anggaran',
    budgetName: isEnglish ? 'Budget Name' : 'Nama Anggaran',
    budgetPlaceholder: isEnglish
      ? 'Example: Shopping Budget'
      : 'Contoh: Anggaran Belanja',
    expenseCategory: isEnglish
      ? 'Expense Category'
      : 'Kategori Pengeluaran',
    selectCategory: isEnglish
      ? 'Select category'
      : 'Pilih kategori',
    budgetLimit: isEnglish
      ? 'Budget Limit'
      : 'Batas Anggaran',
    amountPlaceholder: isEnglish
      ? 'Example: 1000000'
      : 'Contoh: 1000000',
    budgetMonth: isEnglish ? 'Budget Month' : 'Bulan Anggaran',
    cancel: isEnglish ? 'Cancel' : 'Batal',
    save: isEnglish ? 'Save' : 'Simpan',
    saving: isEnglish ? 'Saving...' : 'Menyimpan...',
    confirmDelete: isEnglish
      ? 'Are you sure you want to delete this budget?'
      : 'Yakin ingin menghapus anggaran ini?',
    nameRequired: isEnglish
      ? 'Budget name is required.'
      : 'Nama anggaran wajib diisi.',
    categoryRequired: isEnglish
      ? 'Please select an expense category.'
      : 'Pilih kategori pengeluaran.',
    amountRequired: isEnglish
      ? 'Budget amount must be greater than zero.'
      : 'Jumlah anggaran harus lebih dari nol.',
    loadError: isEnglish
      ? 'Failed to load budget data.'
      : 'Gagal mengambil data anggaran.',
    saveError: isEnglish
      ? 'Failed to save budget.'
      : 'Gagal menyimpan anggaran.',
    deleteError: isEnglish
      ? 'Failed to delete budget.'
      : 'Gagal menghapus anggaran.',
    updateSuccess: isEnglish
      ? 'Budget successfully updated.'
      : 'Anggaran berhasil diperbarui.',
    addSuccess: isEnglish
      ? 'Budget successfully added.'
      : 'Anggaran berhasil ditambahkan.',
    deleteSuccess: isEnglish
      ? 'Budget successfully deleted.'
      : 'Anggaran berhasil dihapus.',
  }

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
      setError(text.loadError)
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
      setError(text.nameRequired)
      return
    }

    if (!form.category_id) {
      setError(text.categoryRequired)
      return
    }

    if (
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0
    ) {
      setError(text.amountRequired)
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

      const wasEditing = Boolean(editingId)

      let result

      if (wasEditing) {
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

      setShowModal(false)
      setEditingId(null)
      setForm(initialForm)

      setSuccess(
        wasEditing ? text.updateSuccess : text.addSuccess
      )

      await fetchData()
    } catch (err) {
      console.error(err)
      setError(text.saveError)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(text.confirmDelete)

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

      setSuccess(text.deleteSuccess)
      await fetchData()
    } catch (err) {
      console.error(err)
      setError(text.deleteError)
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
          {text.loading}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {text.title}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {text.subtitle}
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
        >
          <Plus size={18} />
          {text.add}
        </button>
      </section>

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

      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title={text.total}
          amount={money(totalBudget)}
          icon={Wallet}
          color="blue"
        />

        <SummaryCard
          title={text.used}
          amount={money(totalUsed)}
          icon={TrendingUp}
          color="orange"
        />

        <SummaryCard
          title={text.remaining}
          amount={money(totalRemaining)}
          icon={AlertTriangle}
          color="green"
        />
      </section>

      <section>
        <div className="mb-4">
          <h2 className="font-bold text-slate-800">
            {text.list}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {text.listDescription}
          </p>
        </div>

        {budgets.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <Wallet
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-600">
              {text.emptyTitle}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {text.emptyDescription}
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
                        <CategoryIcon size={22} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-slate-800">
                          {budget.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          {budget.category?.name || text.category}
                          {' · '}
                          {new Date(
                            `${budget.month}T00:00:00`
                          ).toLocaleDateString(locale, {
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
                        title={text.edit}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(budget.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title={text.delete}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-400">
                        {text.spent}
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {money(budget.used)}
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
                      {text.limit}: {money(budget.amount)}
                    </span>

                    <span
                      className={
                        remaining < 0
                          ? 'font-semibold text-red-600'
                          : 'font-semibold text-green-600'
                      }
                    >
                      {remaining < 0 ? text.over : text.left}
                      {money(Math.abs(remaining))}
                    </span>
                  </div>

                  {percentage >= 100 && (
                    <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs font-medium text-red-600">
                      {text.exceeded}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? text.editBudget : text.addBudget}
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
                  {text.budgetName}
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
                  placeholder={text.budgetPlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.expenseCategory}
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
                  <option value="">
                    {text.selectCategory}
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.budgetLimit} ({currency})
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
                  placeholder={text.amountPlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.budgetMonth}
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
                  {text.cancel}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? text.saving : text.save}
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
