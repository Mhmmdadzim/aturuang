
import { useEffect, useState } from 'react'
import { X, Save, Plus, Tag } from 'lucide-react'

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
          initialData.transaction_date || new Date().toLocaleDateString('en-CA'),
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
      setError('Masukkan nama kategori terlebih dahulu.')
      return
    }

    if (!onAddCategory) {
      setError('Fitur tambah kategori belum tersedia.')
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
      setError(err.message || 'Gagal menambahkan kategori.')
    } finally {
      setSavingCategory(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    if (!form.title.trim()) {
      setError('Nama transaksi wajib diisi.')
      return
    }

    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Nominal transaksi harus lebih dari nol.')
      return
    }

    if (!form.transaction_date) {
      setError('Tanggal transaksi wajib diisi.')
      return
    }

    if (!form.category_id) {
      setError('Silakan pilih atau buat kategori transaksi.')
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
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">
          {initialData ? 'Edit Transaksi' : 'Tambah Transaksi'}
        </h2>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Tutup formulir"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* JENIS TRANSAKSI */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Jenis Transaksi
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
            Pemasukan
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
            Pengeluaran
          </button>
        </div>
      </div>

      {/* NAMA TRANSAKSI */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Nama Transaksi
        </label>

        <input
          required
          value={form.title}
          onChange={(event) =>
            setForm({ ...form, title: event.target.value })
          }
          placeholder="Contoh: Gaji bulanan"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* NOMINAL */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Nominal (Rp)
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
          placeholder="Contoh: 500000"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* KATEGORI */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-slate-700">
            Kategori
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
            Tambah kategori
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
          <option value="">Pilih kategori</option>

          {availableCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon ? `${category.icon} ` : ''}
              {category.name}
            </option>
          ))}
        </select>

        {availableCategories.length === 0 && (
          <p className="mt-2 text-xs text-amber-600">
            Belum ada kategori untuk jenis transaksi ini. Silakan tambahkan kategori baru.
          </p>
        )}

        {showCategoryForm && (
          <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Tag size={16} className="text-blue-600" />
              Buat kategori baru
            </div>

            <input
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleCreateCategory()
                }
              }}
              placeholder="Contoh: Kebutuhan Kuliah"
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
                Batal
              </button>

              <button
                type="button"
                onClick={handleCreateCategory}
                disabled={savingCategory}
                className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {savingCategory ? 'Menyimpan...' : 'Simpan Kategori'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TANGGAL */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Tanggal Transaksi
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

      {/* DESKRIPSI */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Deskripsi (Opsional)
        </label>

        <textarea
          rows={3}
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
          placeholder="Tambahkan keterangan transaksi..."
          className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* TOMBOL */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading || savingCategory}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Batal
          </button>
        )}

        <button
          type="submit"
          disabled={loading || savingCategory}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Save size={17} />
          {loading
            ? 'Menyimpan...'
            : initialData
              ? 'Simpan Perubahan'
              : 'Simpan Transaksi'}
        </button>
      </div>
    </form>
  )
}

export default TransactionForm
