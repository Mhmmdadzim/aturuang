
import { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Tag,
  ArrowUpCircle,
  ArrowDownCircle,
  ShoppingBag,
  Gamepad2,
  Heart,
  Utensils,
  Receipt,
  Car,
  Package,
  Wallet,
  Briefcase,
  GraduationCap,
  Coffee,
  Gift,
  Plane,
  Home,
  Music,
  Smartphone,
  BookOpen,
  CircleDollarSign,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../services/supabase'

const initialForm = {
  name: '',
  type: 'expense',
  icon: 'shopping bag',
}

const categoryIcons = {
  'shopping bag': ShoppingBag,
  'shopping-bag': ShoppingBag,
  shopping: ShoppingBag,
  belanja: ShoppingBag,
  gamepad: Gamepad2,
  'gamepad-2': Gamepad2,
  hiburan: Gamepad2,
  entertainment: Gamepad2,
  heart: Heart,
  kesehatan: Heart,
  health: Heart,
  utensils: Utensils,
  makanan: Utensils,
  food: Utensils,
  receipt: Receipt,
  tagihan: Receipt,
  bills: Receipt,
  car: Car,
  transportasi: Car,
  transportation: Car,
  package: Package,
  box: Package,
  wallet: Wallet,
  keuangan: Wallet,
  finance: Wallet,
  briefcase: Briefcase,
  pekerjaan: Briefcase,
  work: Briefcase,
  gaji: Briefcase,
  graduation: GraduationCap,
  education: GraduationCap,
  pendidikan: GraduationCap,
  coffee: Coffee,
  gift: Gift,
  hadiah: Gift,
  plane: Plane,
  travel: Plane,
  perjalanan: Plane,
  home: Home,
  rumah: Home,
  music: Music,
  musik: Music,
  smartphone: Smartphone,
  teknologi: Smartphone,
  technology: Smartphone,
  book: BookOpen,
  buku: BookOpen,
  investment: CircleDollarSign,
  investasi: CircleDollarSign,
}

const getCategoryIcon = (iconName) => {
  const normalizedName = String(iconName || '')
    .toLowerCase()
    .trim()
    .replace(/[_]+/g, '-')

  return categoryIcons[normalizedName] || Package
}

// Terjemahan nama kategori tanpa mengubah database
const categoryTranslations = {
  belanja: 'Shopping',
  shopping: 'Belanja',
  hiburan: 'Entertainment',
  entertainment: 'Hiburan',
  kesehatan: 'Health',
  health: 'Kesehatan',
  makanan: 'Food',
  food: 'Makanan',
  tagihan: 'Bills',
  bills: 'Tagihan',
  transportasi: 'Transportation',
  transportation: 'Transportasi',
  keuangan: 'Finance',
  finance: 'Keuangan',
  pekerjaan: 'Work',
  work: 'Pekerjaan',
  gaji: 'Salary',
  salary: 'Gaji',
  pendidikan: 'Education',
  education: 'Pendidikan',
  kopi: 'Coffee',
  coffee: 'Kopi',
  hadiah: 'Gift',
  gift: 'Hadiah',
  perjalanan: 'Travel',
  travel: 'Perjalanan',
  rumah: 'Home',
  home: 'Rumah',
  musik: 'Music',
  music: 'Musik',
  teknologi: 'Technology',
  technology: 'Teknologi',
  buku: 'Books',
  books: 'Buku',
  investasi: 'Investment',
  investment: 'Investasi',
  lainnya: 'Other',
  other: 'Lainnya',
}

const getDisplayCategoryName = (name, isEnglish) => {
  const originalName = String(name || '')
  const normalizedName = originalName.trim().toLowerCase()

  const translatedName = categoryTranslations[normalizedName]

  if (!translatedName) return originalName

  if (isEnglish) {
    // Jika nama asli Indonesia, tampilkan bahasa Inggris
    const englishNames = {
      belanja: 'Shopping',
      hiburan: 'Entertainment',
      kesehatan: 'Health',
      makanan: 'Food',
      tagihan: 'Bills',
      transportasi: 'Transportation',
      keuangan: 'Finance',
      pekerjaan: 'Work',
      gaji: 'Salary',
      pendidikan: 'Education',
      kopi: 'Coffee',
      hadiah: 'Gift',
      perjalanan: 'Travel',
      rumah: 'Home',
      musik: 'Music',
      teknologi: 'Technology',
      buku: 'Books',
      investasi: 'Investment',
      lainnya: 'Other',
    }

    return englishNames[normalizedName] || originalName
  }

  // Jika nama asli Inggris, tampilkan bahasa Indonesia
  const indonesianNames = {
    shopping: 'Belanja',
    entertainment: 'Hiburan',
    health: 'Kesehatan',
    food: 'Makanan',
    bills: 'Tagihan',
    transportation: 'Transportasi',
    finance: 'Keuangan',
    work: 'Pekerjaan',
    salary: 'Gaji',
    education: 'Pendidikan',
    coffee: 'Kopi',
    gift: 'Hadiah',
    travel: 'Perjalanan',
    home: 'Rumah',
    music: 'Musik',
    technology: 'Teknologi',
    books: 'Buku',
    investment: 'Investasi',
    other: 'Lainnya',
  }

  return indonesianNames[normalizedName] || originalName
}

const Categories = () => {
  const { user } = useAuth()
  const { language } = useLanguage()

  const isEnglish = language === 'EN'

  const text = {
    loading: isEnglish ? 'Loading categories...' : 'Memuat kategori...',
    title: isEnglish ? 'Categories' : 'Kategori',
    subtitle: isEnglish
      ? 'Organize your income and expenses.'
      : 'Kelompokkan pemasukan dan pengeluaran keuanganmu.',
    add: isEnglish ? 'Add Category' : 'Tambah Kategori',
    incomeCategory: isEnglish ? 'Income Categories' : 'Kategori Pemasukan',
    expenseCategory: isEnglish ? 'Expense Categories' : 'Kategori Pengeluaran',
    expense: isEnglish ? 'Expenses' : 'Pengeluaran',
    income: isEnglish ? 'Income' : 'Pemasukan',
    list: isEnglish ? 'Category List' : 'Daftar Kategori',
    emptyTitle: isEnglish ? 'No categories yet' : 'Belum ada kategori',
    emptyDescription: isEnglish
      ? 'Add your first category.'
      : 'Tambahkan kategori pertamamu.',
    edit: isEnglish ? 'Edit Category' : 'Edit Kategori',
    delete: isEnglish ? 'Delete Category' : 'Hapus Kategori',
    addTitle: isEnglish ? 'Add Category' : 'Tambah Kategori',
    name: isEnglish ? 'Category Name' : 'Nama Kategori',
    namePlaceholder: isEnglish
      ? 'Example: Transportation'
      : 'Contoh: Transportasi',
    type: isEnglish ? 'Category Type' : 'Jenis Kategori',
    selectIcon: isEnglish ? 'Choose Icon' : 'Pilih Ikon',
    preview: isEnglish ? 'Icon Preview' : 'Pratinjau Ikon',
    previewName: isEnglish ? 'Category Name' : 'Nama Kategori',
    cancel: isEnglish ? 'Cancel' : 'Batal',
    save: isEnglish ? 'Save' : 'Simpan',
    saving: isEnglish ? 'Saving...' : 'Menyimpan...',
    confirmDelete: isEnglish
      ? 'Are you sure you want to delete this category?'
      : 'Yakin ingin menghapus kategori ini?',
    nameRequired: isEnglish
      ? 'Category name is required.'
      : 'Nama kategori wajib diisi.',
    addSuccess: isEnglish
      ? 'Category successfully added.'
      : 'Kategori berhasil ditambahkan.',
    updateSuccess: isEnglish
      ? 'Category successfully updated.'
      : 'Kategori berhasil diperbarui.',
    deleteSuccess: isEnglish
      ? 'Category successfully deleted.'
      : 'Kategori berhasil dihapus.',
    loadError: isEnglish
      ? 'Failed to load categories.'
      : 'Gagal mengambil kategori.',
    saveError: isEnglish
      ? 'Failed to save category.'
      : 'Gagal menyimpan kategori.',
    deleteError: isEnglish
      ? 'Failed to delete category. Check whether it is still used in transactions.'
      : 'Gagal menghapus kategori. Periksa apakah kategori masih digunakan transaksi.',
  }

  const iconOptions = [
    { value: 'shopping bag', id: 'shopping' },
    { value: 'gamepad', id: 'entertainment' },
    { value: 'heart', id: 'health' },
    { value: 'utensils', id: 'food' },
    { value: 'receipt', id: 'bills' },
    { value: 'car', id: 'transport' },
    { value: 'wallet', id: 'finance' },
    { value: 'briefcase', id: 'work' },
    { value: 'graduation', id: 'education' },
    { value: 'coffee', id: 'coffee' },
    { value: 'gift', id: 'gift' },
    { value: 'plane', id: 'travel' },
    { value: 'home', id: 'home' },
    { value: 'music', id: 'music' },
    { value: 'smartphone', id: 'technology' },
    { value: 'book', id: 'book' },
    { value: 'investment', id: 'investment' },
    { value: 'package', id: 'other' },
  ]

  const iconLabels = {
    shopping: isEnglish ? 'Shopping' : 'Belanja',
    entertainment: isEnglish ? 'Entertainment' : 'Hiburan',
    health: isEnglish ? 'Health' : 'Kesehatan',
    food: isEnglish ? 'Food' : 'Makanan',
    bills: isEnglish ? 'Bills' : 'Tagihan',
    transport: isEnglish ? 'Transportation' : 'Transportasi',
    finance: isEnglish ? 'Finance' : 'Keuangan',
    work: isEnglish ? 'Work' : 'Pekerjaan',
    education: isEnglish ? 'Education' : 'Pendidikan',
    coffee: isEnglish ? 'Coffee' : 'Kopi',
    gift: isEnglish ? 'Gift' : 'Hadiah',
    travel: isEnglish ? 'Travel' : 'Perjalanan',
    home: isEnglish ? 'Home' : 'Rumah',
    music: isEnglish ? 'Music' : 'Musik',
    technology: isEnglish ? 'Technology' : 'Teknologi',
    book: isEnglish ? 'Books' : 'Buku',
    investment: isEnglish ? 'Investment' : 'Investasi',
    other: isEnglish ? 'Other' : 'Lainnya',
  }

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [activeTab, setActiveTab] = useState('expense')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const fetchCategories = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .order('name', { ascending: true })

      if (error) throw error

      setCategories(data || [])
    } catch (err) {
      console.error(err)
      setError(text.loadError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [user?.id])

  const openAddModal = () => {
    setEditingId(null)
    setForm(initialForm)
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const openEditModal = (category) => {
    setEditingId(category.id)

    setForm({
      name: category.name || '',
      type: category.type || 'expense',
      icon: category.icon || 'package',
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

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        user_id: user.id,
        name: form.name.trim(),
        type: form.type,
        icon: form.icon,
      }

      const wasEditing = Boolean(editingId)

      let result

      if (wasEditing) {
        result = await supabase
          .from('categories')
          .update(payload)
          .eq('id', editingId)
          .eq('user_id', user.id)
      } else {
        result = await supabase
          .from('categories')
          .insert(payload)
      }

      if (result.error) throw result.error

      setShowModal(false)
      setForm(initialForm)
      setEditingId(null)

      setSuccess(
        wasEditing ? text.updateSuccess : text.addSuccess
      )

      await fetchCategories()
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
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setSuccess(text.deleteSuccess)
      await fetchCategories()
    } catch (err) {
      console.error(err)
      setError(text.deleteError)
    }
  }

  const filteredCategories = categories.filter(
    (category) => category.type === activeTab
  )

  const incomeCount = categories.filter(
    (category) => category.type === 'income'
  ).length

  const expenseCount = categories.filter(
    (category) => category.type === 'expense'
  ).length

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
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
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

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <ArrowUpCircle size={24} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                {text.incomeCategory}
              </p>

              <h2 className="text-2xl font-bold text-slate-800">
                {incomeCount}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <ArrowDownCircle size={24} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                {text.expenseCategory}
              </p>

              <h2 className="text-2xl font-bold text-slate-800">
                {expenseCount}
              </h2>
            </div>
          </div>
        </div>
      </section>

      <section className="flex gap-2 rounded-xl border border-slate-100 bg-white p-2">
        <button
          onClick={() => setActiveTab('expense')}
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'expense'
              ? 'bg-blue-600 text-white'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {text.expense} ({expenseCount})
        </button>

        <button
          onClick={() => setActiveTab('income')}
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'income'
              ? 'bg-blue-600 text-white'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          {text.income} ({incomeCount})
        </button>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Tag size={19} className="text-blue-600" />

          <h2 className="font-bold text-slate-800">
            {text.list}
          </h2>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="py-12 text-center">
            <Tag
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
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category) => {
              const CategoryIcon = getCategoryIcon(category.icon)

              return (
                <div
                  key={category.id}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-blue-200 hover:bg-blue-50/30"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <CategoryIcon size={22} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-slate-800">
                        {getDisplayCategoryName(category.name, isEnglish)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {category.type === 'income'
                          ? text.income
                          : text.expense}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => openEditModal(category)}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      title={text.edit}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => handleDelete(category.id)}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      title={text.delete}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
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
                {editingId ? text.edit : text.addTitle}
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
                  {text.name}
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
                  placeholder={text.namePlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.type}
                </label>

                <select
                  value={form.type}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      type: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="expense">{text.expense}</option>
                  <option value="income">{text.income}</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.selectIcon}
                </label>

                <select
                  value={form.icon}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      icon: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {iconOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {iconLabels[option.id]}
                    </option>
                  ))}
                </select>

                <div className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50 p-3">
                  {(() => {
                    const PreviewIcon = getCategoryIcon(form.icon)

                    return (
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600">
                        <PreviewIcon size={23} />
                      </div>
                    )
                  })()}

                  <div>
                    <p className="text-xs text-slate-500">
                      {text.preview}
                    </p>

                    <p className="text-sm font-semibold text-slate-700">
                      {form.name || text.previewName}
                    </p>
                  </div>
                </div>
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

export default Categories
