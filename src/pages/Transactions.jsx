
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  ArrowUpCircle,
  ArrowDownCircle,
  X,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../services/supabase'

import TransactionForm from '../components/transactions/TransactionForm'
import TransactionTable from '../components/transactions/TransactionTable'

const Transactions = () => {
  const { user } = useAuth()
  const { language } = useLanguage()

  const isEnglish = language === 'EN'
  const locale = isEnglish ? 'en-US' : 'id-ID'

  const currency =
    localStorage.getItem('aturuang-currency') || 'IDR'

  const text = {
    title: isEnglish ? 'Transactions' : 'Transaksi',
    description: isEnglish
      ? 'Manage all your income and expenses.'
      : 'Kelola seluruh pemasukan dan pengeluaranmu.',
    addTransaction: isEnglish
      ? 'Add Transaction'
      : 'Tambah Transaksi',
    totalIncome: isEnglish ? 'Total Income' : 'Total Pemasukan',
    totalExpense: isEnglish ? 'Total Expenses' : 'Total Pengeluaran',
    loginRequired: isEnglish
      ? 'Please log in first.'
      : 'Silakan login terlebih dahulu.',
    categoryRequired: isEnglish
      ? 'Category name is required.'
      : 'Nama kategori wajib diisi.',
    invalidCategory: isEnglish
      ? 'Invalid category type.'
      : 'Jenis kategori tidak valid.',
    categoryExists: isEnglish
      ? 'This category already exists.'
      : 'Kategori tersebut sudah tersedia.',
    fetchError: isEnglish
      ? 'Failed to fetch transaction data.'
      : 'Gagal mengambil data transaksi.',
    saveError: isEnglish
      ? 'Failed to save transaction.'
      : 'Gagal menyimpan transaksi.',
    deleteError: isEnglish
      ? 'Failed to delete transaction.'
      : 'Gagal menghapus transaksi.',
    updateSuccess: isEnglish
      ? 'Transaction updated successfully.'
      : 'Transaksi berhasil diperbarui.',
    addSuccess: isEnglish
      ? 'Transaction added successfully.'
      : 'Transaksi berhasil ditambahkan.',
    deleteSuccess: isEnglish
      ? 'Transaction deleted successfully.'
      : 'Transaksi berhasil dihapus.',
    deleteConfirm: isEnglish
      ? 'Are you sure you want to delete this transaction?'
      : 'Apakah kamu yakin ingin menghapus transaksi ini?',
    closeForm: isEnglish ? 'Close form' : 'Tutup formulir',
  }

  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)

  const formatCurrency = (value) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0)

  // AMBIL DATA TRANSAKSI DAN KATEGORI
  const fetchData = useCallback(async () => {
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
          .order('transaction_date', { ascending: false }),

        supabase
          .from('categories')
          .select('*')
          .eq('user_id', user.id)
          .order('name', { ascending: true }),
      ])

      if (transactionResult.error) {
        throw transactionResult.error
      }

      if (categoryResult.error) {
        throw categoryResult.error
      }

      setTransactions(transactionResult.data || [])
      setCategories(categoryResult.data || [])
    } catch (err) {
      console.error('Gagal mengambil data:', err)
      setError(err.message || text.fetchError)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // BUKA FORM TAMBAH
  const openAddModal = () => {
    setEditingTransaction(null)
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  // BUKA FORM EDIT
  const openEditModal = (transaction) => {
    setEditingTransaction(transaction)
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  // TAMBAH KATEGORI BARU
  const handleAddCategory = async ({ name, type }) => {
    if (!user?.id) {
      throw new Error(text.loginRequired)
    }

    const categoryName = name.trim()

    if (!categoryName) {
      throw new Error(text.categoryRequired)
    }

    if (!['income', 'expense'].includes(type)) {
      throw new Error(text.invalidCategory)
    }

    const { data: existingCategory, error: checkError } =
      await supabase
        .from('categories')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', type)
        .ilike('name', categoryName)
        .limit(1)
        .maybeSingle()

    if (checkError) throw checkError

    if (existingCategory) {
      throw new Error(text.categoryExists)
    }

    const { data, error } = await supabase
      .from('categories')
      .insert({
        user_id: user.id,
        name: categoryName,
        type,
      })
      .select()
      .single()

    if (error) throw error

    setCategories((current) =>
      [...current, data].sort((a, b) =>
        a.name.localeCompare(b.name)
      )
    )

    return data
  }

  // SIMPAN TRANSAKSI
  const handleSubmit = async (formData) => {
    if (!user?.id) return

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        user_id: user.id,
        title: formData.title.trim(),
        type: formData.type,
        amount: Number(formData.amount),
        category_id: formData.category_id,
        description: formData.description?.trim() || '',
        transaction_date: formData.transaction_date,
      }

      let result

      if (editingTransaction) {
        result = await supabase
          .from('transactions')
          .update(payload)
          .eq('id', editingTransaction.id)
          .eq('user_id', user.id)
      } else {
        result = await supabase
          .from('transactions')
          .insert(payload)
      }

      if (result.error) {
        throw result.error
      }

      setShowModal(false)
      setEditingTransaction(null)

      setSuccess(
        editingTransaction
          ? text.updateSuccess
          : text.addSuccess
      )

      await fetchData()
    } catch (err) {
      console.error('Gagal menyimpan transaksi:', err)
      setError(err.message || text.saveError)
    } finally {
      setSaving(false)
    }
  }

  // HAPUS TRANSAKSI
  const handleDelete = async (id) => {
    const confirmed = window.confirm(text.deleteConfirm)

    if (!confirmed || !user?.id) return

    try {
      setError('')
      setSuccess('')

      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setSuccess(text.deleteSuccess)

      await fetchData()
    } catch (err) {
      console.error('Gagal menghapus transaksi:', err)
      setError(err.message || text.deleteError)
    }
  }

  // HITUNG TOTAL
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const totalExpense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {text.title}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {text.description}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
        >
          <Plus size={18} />
          {text.addTransaction}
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
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <ArrowUpCircle size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                {text.totalIncome}
              </p>

              <h2 className="mt-1 text-xl font-bold text-green-600">
                {formatCurrency(totalIncome)}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <ArrowDownCircle size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                {text.totalExpense}
              </p>

              <h2 className="mt-1 text-xl font-bold text-orange-600">
                {formatCurrency(totalExpense)}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* TRANSACTION TABLE */}
      <TransactionTable
        transactions={transactions}
        categories={categories}
        onEdit={openEditModal}
        onDelete={handleDelete}
        loading={loading}
      />

      {/* MODAL FORM */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowModal(false)
                  setEditingTransaction(null)
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label={text.closeForm}
              >
                <X size={20} />
              </button>
            </div>

            <TransactionForm
              categories={categories}
              initialData={editingTransaction}
              onSubmit={handleSubmit}
              onAddCategory={handleAddCategory}
              onCancel={() => {
                setShowModal(false)
                setEditingTransaction(null)
              }}
              loading={saving}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default Transactions
