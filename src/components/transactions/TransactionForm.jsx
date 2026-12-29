
import { useEffect, useState } from 'react'
import { X, Save, Plus, Tag } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

const getInitialForm = () => ({
  title: '',
  type: 'expense',
  amount: '',
  category_id: '',
  description: '',
  transaction_date: new Date().toLocaleDateString('en-CA'),
})

const TransactionForm = ({
  categories = [],
  initialData = null,
  onSubmit,
  onAddCategory,
  onCancel,
  loading = false,
}) => {
  const { language } = useLanguage()
  const isEnglish = language === 'EN'

  const text = {
    editTitle: isEnglish ? 'Edit Transaction' : 'Edit Transaksi',
    addTitle: isEnglish ? 'Add Transaction' : 'Tambah Transaksi',
    close: isEnglish ? 'Close form' : 'Tutup formulir',
    transactionType: isEnglish ? 'Transaction Type' : 'Jenis Transaksi',
    income: isEnglish ? 'Income' : 'Pemasukan',
    expense: isEnglish ? 'Expense' : 'Pengeluaran',
    transactionName: isEnglish ? 'Transaction Name' : 'Nama Transaksi',
    transactionNamePlaceholder: isEnglish
      ? 'Example: Monthly salary'
      : 'Contoh: Gaji bulanan',
    amount: isEnglish ? 'Amount' : 'Nominal',
    amountPlaceholder: isEnglish
      ? 'Example: 500000'
      : 'Contoh: 500000',
    category: isEnglish ? 'Category' : 'Kategori',
    addCategory: isEnglish ? 'Add category' : 'Tambah kategori',
    selectCategory: isEnglish ? 'Select category' : 'Pilih kategori',
    noCategory: isEnglish
      ? 'No categories available for this transaction type. Please add a new category.'
      : 'Belum ada kategori untuk jenis transaksi ini. Silakan tambahkan kategori baru.',
    createCategory: isEnglish ? 'Create New Category' : 'Buat kategori baru',
    categoryPlaceholder: isEnglish
      ? 'Example: College Expenses'
      : 'Contoh: Kebutuhan Kuliah',
    date: isEnglish ? 'Transaction Date' : 'Tanggal Transaksi',
    description: isEnglish
      ? 'Description (Optional)'
      : 'Deskripsi (Opsional)',
    descriptionPlaceholder: isEnglish
      ? 'Add transaction details...'
      : 'Tambahkan keterangan transaksi...',
    cancel: isEnglish ? 'Cancel' : 'Batal',
    save: isEnglish ? 'Save' : 'Simpan',
    saveCategory: isEnglish ? 'Save Category' : 'Simpan Kategori',
    saving: isEnglish ? 'Saving...' : 'Menyimpan...',
    saveChanges: isEnglish ? 'Save Changes' : 'Simpan Perubahan',
    saveTransaction: isEnglish
      ? 'Save Transaction'
      : 'Simpan Transaksi',
    enterCategory: isEnglish
      ? 'Please enter a category name first.'
      : 'Masukkan nama kategori terlebih dahulu.',
    categoryUnavailable: isEnglish
      ? 'Add category feature is unavailable.'
      : 'Fitur tambah kategori belum tersedia.',
    categoryError: isEnglish
      ? 'Failed to add category.'
      : 'Gagal menambahkan kategori.',
    nameRequired: isEnglish
      ? 'Transaction name is required.'
      : 'Nama transaksi wajib diisi.',
    invalidAmount: isEnglish
      ? 'Transaction amount must be greater than zero.'
      : 'Nominal transaksi harus lebih dari nol.',
    dateRequired: isEnglish
      ? 'Transaction date is required.'
      : 'Tanggal transaksi wajib diisi.',
    categoryRequired: isEnglish
      ? 'Please select or create a transaction category.'
      : 'Silakan pilih atau buat kategori transaksi.',
  }

  const [form, setForm] = useState(getInitialForm())
  const [error, setError] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [savingCategory, setSavingCategory] = useState(false)

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        type: initialData.type || 'expense',
        amount: String(initialData.amount || ''),
        category_id: initialData.category_id || '',
        description: initialData.description || '',
        transaction_date:
          initialData.transaction_date ||
          new Date().toLocaleDateString('en-CA'),
      })
    } else {
      setForm(getInitialForm())
    }

    setError('')
    setCategoryName('')
    setShowCategoryForm(false)
  }, [initialData])

  const availableCategories = categories.filter(
    (category) => category.type === form.type
  )

  const handleTypeChange = (type) => {
    setForm((current) => ({
      ...current,
      type,
      category_id: '',
    }))

    setError('')
  }

  const handleCreateCategory = async () => {
    if (!categoryName.trim()) {
      setError(text.enterCategory)
      return
    }

    if (!onAddCategory) {
      setError(text.categoryUnavailable)
      return
    }

    try {
      setSavingCategory(true)
      setError('')

      const newCategory = await onAddCategory({
        name: categoryName.trim(),
        type: form.type,
      })

      setForm((current) => ({
        ...current,
        category_id: newCategory.id,
      }))

      setCategoryName('')
      setShowCategoryForm(false)
    } catch (err) {
      setError(err.message || text.categoryError)
    } finally {
      setSavingCategory(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    if (!form.title.trim()) {
      setError(text.nameRequired)
      return
    }

    if (
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0
    ) {
      setError(text.invalidAmount)
      return
    }

    if (!form.transaction_date) {
      setError(text.dateRequired)
      return
    }

    if (!form.category_id) {
      setError(text.categoryRequired)
      return
    }

    onSubmit?.({
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount),
      category_id: form.category_id,
      description: form.description.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">
          {initialData ? text.editTitle : text.addTitle}
        </h2>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label={text.close}
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* TRANSACTION TYPE */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {text.transactionType}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
              form.type === 'income'
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {text.income}
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
              form.type === 'expense'
                ? 'border-red-500 bg-red-50 text-red-700'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {text.expense}
          </button>
        </div>
      </div>

      {/* TRANSACTION NAME */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {text.transactionName}
        </label>

        <input
          required
          value={form.title}
          onChange={(event) =>
            setForm({ ...form, title: event.target.value })
          }
          placeholder={text.transactionNamePlaceholder}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* AMOUNT */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {text.amount} (Rp)
        </label>

        <input
          required
          type="number"
          min="1"
          step="1"
          value={form.amount}
          onChange={(event) =>
            setForm({ ...form, amount: event.target.value })
          }
          placeholder={text.amountPlaceholder}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* CATEGORY */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-slate-700">
            {text.category}
          </label>

          <button
            type="button"
            onClick={() => {
              setShowCategoryForm(!showCategoryForm)
              setError('')
            }}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <Plus size={15} />
            {text.addCategory}
          </button>
        </div>

        <select
          value={form.category_id}
          onChange={(event) =>
            setForm({ ...form, category_id: event.target.value })
          }
          required
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="">{text.selectCategory}</option>

          {availableCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon ? `${category.icon} ` : ''}
              {category.name}
            </option>
          ))}
        </select>

        {availableCategories.length === 0 && (
          <p className="mt-2 text-xs text-amber-600">
            {text.noCategory}
          </p>
        )}

        {showCategoryForm && (
          <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Tag size={16} className="text-blue-600" />
              {text.createCategory}
            </div>

            <input
              value={categoryName}
              onChange={(event) =>
                setCategoryName(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleCreateCategory()
                }
              }}
              placeholder={text.categoryPlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowCategoryForm(false)
                  setCategoryName('')
                  setError('')
                }}
                disabled={savingCategory}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600"
              >
                {text.cancel}
              </button>

              <button
                type="button"
                onClick={handleCreateCategory}
                disabled={savingCategory}
                className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {savingCategory
                  ? text.saving
                  : text.saveCategory}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DATE */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {text.date}
        </label>

        <input
          required
          type="date"
          value={form.transaction_date}
          onChange={(event) =>
            setForm({
              ...form,
              transaction_date: event.target.value,
            })
          }
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* DESCRIPTION */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {text.description}
        </label>

        <textarea
          rows={3}
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
          placeholder={text.descriptionPlaceholder}
          className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* BUTTONS */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading || savingCategory}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            {text.cancel}
          </button>
        )}

        <button
          type="submit"
          disabled={loading || savingCategory}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Save size={17} />

          {loading
            ? text.saving
            : initialData
              ? text.saveChanges
              : text.saveTransaction}
        </button>
      </div>
    </form>
  )
}

export default TransactionForm
