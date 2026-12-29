
import { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Target,
  Wallet,
  TrendingUp,
  CalendarDays,
  History,
  Clock,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const formatDate = (value) => {
  if (!value) return '-'

  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const initialForm = {
  title: '',
  target_amount: '',
  current_amount: '0',
  target_date: '',
}

const SavingsGoals = () => {
  const { user } = useAuth()

  const [goals, setGoals] = useState([])
  const [contributions, setContributions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [showContributionModal, setShowContributionModal] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [selectedGoal, setSelectedGoal] = useState(null)

  const [form, setForm] = useState(initialForm)
  const [contributionAmount, setContributionAmount] = useState('')

  // AMBIL TARGET DAN RIWAYAT SETORAN
  const fetchData = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const [goalsResult, contributionsResult] = await Promise.all([
        supabase
          .from('savings_goals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),

        supabase
          .from('savings_contributions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
      ])

      if (goalsResult.error) throw goalsResult.error
      if (contributionsResult.error) throw contributionsResult.error

      setGoals(goalsResult.data || [])
      setContributions(contributionsResult.data || [])
    } catch (err) {
      console.error(err)
      setError(
        err.message || 'Gagal mengambil data target dan riwayat tabungan.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [user?.id])

  // MODAL TAMBAH TARGET
  const openAddModal = () => {
    setEditingId(null)
    setForm(initialForm)
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  // MODAL EDIT TARGET
  const openEditModal = (goal) => {
    setEditingId(goal.id)

    setForm({
      title: goal.title || '',
      target_amount: String(goal.target_amount || ''),
      current_amount: String(goal.current_amount || 0),
      target_date: goal.target_date || '',
    })

    setError('')
    setSuccess('')
    setShowModal(true)
  }

  // SIMPAN TARGET
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!user?.id) return

    const target = Number(form.target_amount)
    const current = Number(form.current_amount)

    if (!form.title.trim()) {
      setError('Nama target tabungan wajib diisi.')
      return
    }

    if (!Number.isFinite(target) || target <= 0) {
      setError('Nominal target harus lebih dari nol.')
      return
    }

    if (!Number.isFinite(current) || current < 0) {
      setError('Jumlah tabungan tidak boleh negatif.')
      return
    }

    if (current > target) {
      setError('Jumlah tabungan tidak boleh melebihi target.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        user_id: user.id,
        title: form.title.trim(),
        target_amount: target,
        current_amount: current,
        target_date: form.target_date || null,
      }

      let result

      if (editingId) {
        result = await supabase
          .from('savings_goals')
          .update(payload)
          .eq('id', editingId)
          .eq('user_id', user.id)
      } else {
        result = await supabase
          .from('savings_goals')
          .insert(payload)
      }

      if (result.error) throw result.error

      const wasEditing = Boolean(editingId)

      setShowModal(false)
      setEditingId(null)
      setForm(initialForm)

      setSuccess(
        wasEditing
          ? 'Target tabungan berhasil diperbarui.'
          : 'Target tabungan berhasil ditambahkan.'
      )

      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal menyimpan target tabungan.')
    } finally {
      setSaving(false)
    }
  }

  // MODAL TAMBAH SALDO
  const openContributionModal = (goal) => {
    setSelectedGoal(goal)
    setContributionAmount('')
    setError('')
    setSuccess('')
    setShowContributionModal(true)
  }

  // TAMBAH SALDO DAN SIMPAN RIWAYAT
  const handleAddContribution = async (event) => {
    event.preventDefault()

    if (!user?.id || !selectedGoal) return

    const amount = Number(contributionAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Nominal tambahan harus lebih dari nol.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const { data: latestGoal, error: fetchError } = await supabase
        .from('savings_goals')
        .select('id, current_amount, target_amount')
        .eq('id', selectedGoal.id)
        .eq('user_id', user.id)
        .single()

      if (fetchError) throw fetchError

      const currentAmount = Number(latestGoal.current_amount || 0)
      const targetAmount = Number(latestGoal.target_amount || 0)
      const newAmount = currentAmount + amount

      if (newAmount > targetAmount) {
        throw new Error(
          `Nominal melebihi sisa target ${formatRupiah(
            targetAmount - currentAmount
          )}.`
        )
      }

      // SIMPAN RIWAYAT SETORAN
      const { data: newContribution, error: insertError } = await supabase
        .from('savings_contributions')
        .insert({
          user_id: user.id,
          goal_id: selectedGoal.id,
          amount,
        })
        .select()
        .single()

      if (insertError) throw insertError

      // PERBARUI SALDO TARGET
      const { error: updateError } = await supabase
        .from('savings_goals')
        .update({
          current_amount: newAmount,
        })
        .eq('id', selectedGoal.id)
        .eq('user_id', user.id)

      if (updateError) {
        await supabase
          .from('savings_contributions')
          .delete()
          .eq('id', newContribution.id)
          .eq('user_id', user.id)

        throw updateError
      }

      setShowContributionModal(false)
      setSelectedGoal(null)
      setContributionAmount('')

      setSuccess(
        `Setoran ${formatRupiah(amount)} berhasil disimpan dan dicatat.`
      )

      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal menambahkan saldo tabungan.')
    } finally {
      setSaving(false)
    }
  }

  // HAPUS TARGET
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Yakin ingin menghapus target tabungan ini beserta riwayat setorannya?'
    )

    if (!confirmed || !user?.id) return

    try {
      setError('')
      setSuccess('')

      const { error } = await supabase
        .from('savings_goals')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setSuccess('Target tabungan berhasil dihapus.')
      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || 'Gagal menghapus target tabungan.')
    }
  }

  // RINGKASAN
  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.target_amount || 0),
    0
  )

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.current_amount || 0),
    0
  )

  const overallProgress = totalTarget
    ? Math.min((totalSaved / totalTarget) * 100, 100)
    : 0

  const getProgress = (goal) => {
    const target = Number(goal.target_amount || 0)

    if (!target) return 0

    return Math.min(
      (Number(goal.current_amount || 0) / target) * 100,
      100
    )
  }

  // RIWAYAT PER TARGET
  const getGoalContributions = (goalId) =>
    contributions.filter((item) => item.goal_id === goalId)

  // DATA GRAFIK SETORAN 6 BULAN TERAKHIR
  const monthlyChartData = (() => {
    const now = new Date()

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      )

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        label: date.toLocaleDateString('id-ID', {
          month: 'short',
        }),
        amount: 0,
      }
    })

    contributions.forEach((item) => {
      const date = new Date(item.created_at)

      const monthData = months.find(
        (month) =>
          month.year === date.getFullYear() &&
          month.month === date.getMonth()
      )

      if (monthData) {
        monthData.amount += Number(item.amount || 0)
      }
    })

    return months
  })()

  const totalMonthlyContributions = monthlyChartData.reduce(
    (sum, month) => sum + month.amount,
    0
  )

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">
          Memuat target tabungan...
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
            Target Tabungan
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Wujudkan tujuan finansialmu dengan perencanaan tabungan.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Target
        </button>
      </section>

      {/* NOTIFIKASI */}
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

      {/* RINGKASAN */}
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Total Target"
          amount={formatRupiah(totalTarget)}
          icon={Target}
          color="blue"
        />

        <SummaryCard
          title="Total Terkumpul"
          amount={formatRupiah(totalSaved)}
          icon={Wallet}
          color="green"
        />

        <SummaryCard
          title="Target Keseluruhan"
          amount={`${overallProgress.toFixed(1)}%`}
          icon={TrendingUp}
          color="purple"
        />
      </section>

      {/* PROGRES KESELURUHAN */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-800">
              Progres Tabungan Keseluruhan
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Akumulasi seluruh target tabungan.
            </p>
          </div>

          <span className="font-bold text-blue-600">
            {overallProgress.toFixed(1)}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-400">
          <span>{formatRupiah(totalSaved)}</span>
          <span>{formatRupiah(totalTarget)}</span>
        </div>
      </section>

      {/* GRAFIK PERKEMBANGAN TABUNGAN */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Grafik Perkembangan Tabungan
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Total setoran tabungan selama 6 bulan terakhir.
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-slate-400">
              Total Setoran Periode Ini
            </p>

            <p className="mt-1 font-bold text-blue-600">
              {formatRupiah(totalMonthlyContributions)}
            </p>
          </div>
        </div>

        {contributions.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
            <TrendingUp size={36} className="mb-3 text-slate-300" />

            <p className="font-semibold text-slate-600">
              Belum ada data setoran
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Tambahkan saldo tabungan untuk melihat perkembangan grafik.
            </p>
          </div>
        ) : (
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyChartData}
                margin={{
                  top: 10,
                  right: 10,
                  left: 10,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />

                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={75}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickFormatter={(value) =>
                    new Intl.NumberFormat('id-ID', {
                      notation: 'compact',
                      maximumFractionDigits: 1,
                    }).format(value)
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    formatRupiah(value),
                    'Total Setoran',
                  ]}
                  labelFormatter={(label) => `Bulan ${label}`}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />

                <Bar
                  dataKey="amount"
                  name="Total Setoran"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* DAFTAR TARGET */}
      <section>
        <div className="mb-4">
          <h2 className="font-bold text-slate-800">
            Daftar Target Tabungan
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Kelola target dan pantau perkembangan setiap tabungan.
          </p>
        </div>

        {goals.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <Target
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-600">
              Belum ada target tabungan
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Mulai buat target untuk merencanakan tabunganmu.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {goals.map((goal) => {
              const progress = getProgress(goal)

              const remaining =
                Number(goal.target_amount) -
                Number(goal.current_amount || 0)

              const goalHistory = getGoalContributions(goal.id)

              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  {/* HEADER KARTU */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Target size={23} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-slate-800">
                          {goal.title}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <CalendarDays size={13} />

                          {goal.target_date
                            ? formatDate(`${goal.target_date}T00:00:00`)
                            : 'Tanpa batas tanggal'}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => openEditModal(goal)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="Edit target"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title="Hapus target"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  {/* SALDO */}
                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-400">
                        Sudah terkumpul
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {formatRupiah(goal.current_amount)}
                      </p>
                    </div>

                    <p className="text-sm font-bold text-blue-600">
                      {progress.toFixed(1)}%
                    </p>
                  </div>

                  {/* PROGRES */}
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* SISA TARGET */}
                  <div className="mt-4 flex justify-between gap-3 text-xs">
                    <span className="text-slate-400">
                      Target: {formatRupiah(goal.target_amount)}
                    </span>

                    <span className="font-semibold text-green-600">
                      Sisa: {formatRupiah(remaining)}
                    </span>
                  </div>

                  {/* TOMBOL TAMBAH SALDO */}
                  <button
                    onClick={() => openContributionModal(goal)}
                    disabled={remaining <= 0}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={17} />
                    {remaining <= 0
                      ? 'Target Tercapai'
                      : 'Tambah Saldo Tabungan'}
                  </button>

                  {progress >= 100 && (
                    <p className="mt-3 rounded-lg bg-green-50 p-2 text-xs font-semibold text-green-700">
                      Selamat! Target tabungan berhasil tercapai.
                    </p>
                  )}

                  {/* RIWAYAT SETORAN */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-3 flex items-center gap-2">
                      <History size={17} className="text-blue-600" />

                      <h4 className="text-sm font-bold text-slate-800">
                        Riwayat Setoran
                      </h4>

                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600">
                        {goalHistory.length}
                      </span>
                    </div>

                    {goalHistory.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-400">
                        Belum ada riwayat setoran. Tambahkan saldo untuk mulai mencatat tabungan.
                      </p>
                    ) : (
                      <div className="max-h-48 space-y-2 overflow-y-auto">
                        {goalHistory.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <div className="rounded-lg bg-green-50 p-2 text-green-600">
                                <Wallet size={16} />
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-700">
                                  Setoran tabungan
                                </p>

                                <p className="flex items-center gap-1 text-xs text-slate-400">
                                  <Clock size={11} />
                                  {formatDate(item.created_at)}
                                </p>
                              </div>
                            </div>

                            <p className="shrink-0 text-sm font-bold text-green-600">
                              +{formatRupiah(item.amount)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* MODAL TAMBAH / EDIT TARGET */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId
                  ? 'Edit Target Tabungan'
                  : 'Tambah Target Tabungan'}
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
                  Nama Target
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  placeholder="Contoh: Beli Laptop"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Nominal Target (Rp)
                </label>

                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={form.target_amount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      target_amount: event.target.value,
                    })
                  }
                  placeholder="Contoh: 10000000"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Jumlah Sudah Ditabung (Rp)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.current_amount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      current_amount: event.target.value,
                    })
                  }
                  placeholder="Contoh: 2000000"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                {editingId && (
                  <p className="mt-1 text-xs text-slate-400">
                    Mengubah angka ini tidak membuat riwayat setoran baru. Gunakan tombol Tambah Saldo untuk mencatat setoran.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tanggal Target
                </label>

                <input
                  type="date"
                  value={form.target_date}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      target_date: event.target.value,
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

      {/* MODAL TAMBAH SALDO */}
      {showContributionModal && selectedGoal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Tambah Saldo Tabungan
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedGoal.title}
                </p>
              </div>

              <button
                onClick={() => setShowContributionModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-blue-50 p-4">
              <p className="text-xs text-slate-500">
                Saldo saat ini
              </p>

              <p className="mt-1 text-lg font-bold text-slate-800">
                {formatRupiah(selectedGoal.current_amount)}
              </p>

              <div className="mt-3 flex justify-between text-xs">
                <span className="text-slate-500">
                  Sisa target
                </span>

                <span className="font-semibold text-blue-600">
                  {formatRupiah(
                    Number(selectedGoal.target_amount) -
                    Number(selectedGoal.current_amount || 0)
                  )}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleAddContribution}
              className="space-y-4"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Nominal Tambahan (Rp)
                </label>

                <input
                  autoFocus
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={contributionAmount}
                  onChange={(event) =>
                    setContributionAmount(event.target.value)
                  }
                  placeholder="Contoh: 500000"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowContributionModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Tambah Saldo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// KOMPONEN RINGKASAN
const SummaryCard = ({ title, amount, icon: Icon, color }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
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

export default SavingsGoals
