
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
  heart: Heart,
  kesehatan: Heart,
  utensils: Utensils,
  makanan: Utensils,
  food: Utensils,
  receipt: Receipt,
  tagihan: Receipt,
  car: Car,
  transportasi: Car,
  package: Package,
  box: Package,
  wallet: Wallet,
  keuangan: Wallet,
  briefcase: Briefcase,
  pekerjaan: Briefcase,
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

const Categories = () => {
  const { user } = useAuth()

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
      setError(err.message || 'Gagal mengambil kategori.')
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
      setError('Nama kategori wajib diisi.')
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

      let result

      if (editingId) {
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

      const wasEditing = Boolean(editingId)

      setShowModal(false)
      setForm(initialForm)
      setEditingId(null)

      setSuccess(
        wasEditing
          ? 'Kategori berhasil diperbarui.'
          : 'Kategori berhasil ditambahkan.'
      )

      await fetchCategories()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal menyimpan kategori.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Yakin ingin menghapus kategori ini?'
    )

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

      setSuccess('Kategori berhasil dihapus.')
      await fetchCategories()
    } catch (err) {
      console.error(err)
      setError(
        err.message ||
          'Gagal menghapus kategori. Periksa apakah kategori masih digunakan transaksi.'
      )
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
          Memuat kategori...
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
            Kategori
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelompokkan pemasukan dan pengeluaran keuanganmu.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Kategori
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
              <ArrowUpCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Kategori Pemasukan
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
                Kategori Pengeluaran
              </p>
              <h2 className="text-2xl font-bold text-slate-800">
                {expenseCount}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* TABS */}
      <section className="flex gap-2 rounded-xl border border-slate-100 bg-white p-2">
        <button
          onClick={() => setActiveTab('expense')}
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'expense'
              ? 'bg-blue-600 text-white'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Pengeluaran ({expenseCount})
        </button>

        <button
          onClick={() => setActiveTab('income')}
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'income'
              ? 'bg-blue-600 text-white'
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Pemasukan ({incomeCount})
        </button>
      </section>

      {/* CATEGORY LIST */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Tag size={19} className="text-blue-600" />
          <h2 className="font-bold text-slate-800">
            Daftar Kategori
          </h2>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="py-12 text-center">
            <Tag
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />
            <p className="font-semibold text-slate-600">
              Belum ada kategori
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Tambahkan kategori pertamamu.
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
                        {category.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {category.type === 'income'
                          ? 'Pemasukan'
                          : 'Pengeluaran'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => openEditModal(category)}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      title="Edit kategori"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => handleDelete(category.id)}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      title="Hapus kategori"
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

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? 'Edit Kategori' : 'Tambah Kategori'}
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
                  Nama Kategori
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Contoh: Transportasi"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Jenis Kategori
                </label>
                <select
                  value={form.type}
                  onChange={(event) =>
                    setForm({ ...form, type: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="expense">Pengeluaran</option>
                  <option value="income">Pemasukan</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Pilih Ikon
                </label>

                <select
                  value={form.icon}
                  onChange={(event) =>
                    setForm({ ...form, icon: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="shopping bag">Belanja</option>
                  <option value="gamepad">Hiburan</option>
                  <option value="heart">Kesehatan</option>
                  <option value="utensils">Makanan</option>
                  <option value="receipt">Tagihan</option>
                  <option value="car">Transportasi</option>
                  <option value="wallet">Keuangan</option>
                  <option value="briefcase">Pekerjaan</option>
                  <option value="graduation">Pendidikan</option>
                  <option value="coffee">Kopi</option>
                  <option value="gift">Hadiah</option>
                  <option value="plane">Perjalanan</option>
                  <option value="home">Rumah</option>
                  <option value="music">Musik</option>
                  <option value="smartphone">Teknologi</option>
                  <option value="book">Buku</option>
                  <option value="investment">Investasi</option>
                  <option value="package">Lainnya</option>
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
                      Pratinjau ikon
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {form.name || 'Nama Kategori'}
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

export default Categories
