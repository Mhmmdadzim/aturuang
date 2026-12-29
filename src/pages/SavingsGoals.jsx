
import { useEffect, useMemo, useState } from 'react'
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
  CheckCircle2,
  Calculator,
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
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../services/supabase'

const initialForm = {
  title: '',
  target_amount: '',
  current_amount: '0',
  target_date: '',
}

const getCurrency = () =>
  localStorage.getItem('aturuang-currency') || 'IDR'

const formatMoney = (value, language = 'ID') => {
  return new Intl.NumberFormat(
    language === 'EN' ? 'en-US' : 'id-ID',
    {
      style: 'currency',
      currency: getCurrency(),
      maximumFractionDigits: 0,
    }
  ).format(Number(value) || 0)
}

const formatDate = (value, language = 'ID') => {
  if (!value) return '-'

  return new Date(value).toLocaleDateString(
    language === 'EN' ? 'en-US' : 'id-ID',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  )
}

const getRemainingMonths = (targetDate) => {
  if (!targetDate) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const deadline = new Date(`${targetDate}T00:00:00`)

  if (deadline < today) return 0

  let months =
    (deadline.getFullYear() - today.getFullYear()) * 12 +
    deadline.getMonth() -
    today.getMonth()

  if (deadline.getDate() > today.getDate()) {
    months += 1
  }

  return Math.max(1, months)
}

const getMonthlyRecommendation = (goal) => {
  const target = Number(goal.target_amount || 0)
  const saved = Number(goal.current_amount || 0)

  if (!goal.target_date || target <= saved) return null

  const months = getRemainingMonths(goal.target_date)

  if (!months) return null

  return {
    months,
    amount: Math.ceil((target - saved) / months),
  }
}

// KALKULATOR TARGET TABUNGAN
const SavingsCalculator = ({ isEnglish, money }) => {
  const [target, setTarget] = useState('400000000')
  const [saved, setSaved] = useState('100000')
  const [months, setMonths] = useState(12)

  const targetAmount = Math.max(0, Number(target) || 0)
  const savedAmount = Math.max(0, Number(saved) || 0)

  const remaining = Math.max(0, targetAmount - savedAmount)

  const monthly = remaining > 0
    ? Math.ceil(remaining / months)
    : 0

  const achieved = targetAmount > 0 && savedAmount >= targetAmount

  const text = {
    title: isEnglish
      ? 'Savings Goal Calculator'
      : 'Kalkulator Target Tabungan',
    subtitle: isEnglish
      ? 'Calculate how much you need to save every month.'
      : 'Hitung berapa banyak uang yang perlu kamu tabung setiap bulan.',
    target: isEnglish ? 'Target Amount' : 'Target Dana',
    saved: isEnglish ? 'Already Saved' : 'Sudah Terkumpul',
    duration: isEnglish ? 'Available Time' : 'Waktu Tersedia',
    remaining: isEnglish ? 'Remaining Target' : 'Sisa Target',
    recommendation: isEnglish
      ? 'Recommended Monthly Savings'
      : 'Rekomendasi Tabungan Per Bulan',
    note: isEnglish
      ? 'Amount rounded up to reach your target.'
      : 'Nominal dibulatkan ke atas agar target tercapai.',
    achieved: isEnglish ? 'Goal Achieved!' : 'Target Tercapai!',
    months: isEnglish ? 'months' : 'bulan',
    example: isEnglish ? 'Example' : 'Contoh',
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Calculator size={22} />
        </div>

        <div>
          <h2 className="font-bold text-slate-800">
            {text.title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {text.subtitle}
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            {text.target} ({getCurrency()})
          </label>

          <input
            type="number"
            min="0"
            step="1"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder={`${text.example}: 400000000`}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            {text.saved} ({getCurrency()})
          </label>

          <input
            type="number"
            min="0"
            step="1"
            value={saved}
            onChange={(e) => setSaved(e.target.value)}
            placeholder={`${text.example}: 100000`}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="mb-3 block text-sm font-semibold text-slate-700">
          <CalendarDays size={16} className="mr-2 inline text-blue-600" />
          {text.duration}
        </label>

        <div className="grid grid-cols-4 gap-2">
          {[12, 24, 36, 60].map((duration) => (
            <button
              key={duration}
              type="button"
              onClick={() => setMonths(duration)}
              className={`rounded-xl border px-2 py-3 text-sm font-semibold transition ${
                months === duration
                  ? 'border-blue-600 bg-blue-600 text-white shadow-md'
                  : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              {duration}
              <span className="mt-1 block text-[10px] font-normal">
                {text.months}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
        <p className="text-xs font-medium text-slate-500">
          {text.remaining}
        </p>

        <h3 className="mt-1 break-words text-2xl font-bold text-slate-900">
          {money(remaining)}
        </h3>

        <div className="mt-4 grid gap-4 border-t border-blue-100 pt-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">{text.saved}</p>
            <p className="mt-1 font-bold text-slate-800">
              {money(savedAmount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">{text.duration}</p>
            <p className="mt-1 font-bold text-slate-800">
              {months} {text.months}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-blue-700">
            {text.recommendation}
          </p>

          <h3 className="mt-2 break-words text-2xl font-extrabold text-blue-700 sm:text-3xl">
            {money(monthly)}
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            {achieved ? text.achieved : text.note}
          </p>
        </div>
      </div>
    </section>
  )
}

const SavingsGoals = () => {
  const { user } = useAuth()
  const { isEnglish } = useLanguage()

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

  const money = (value) =>
    formatMoney(value, isEnglish ? 'EN' : 'ID')

  const date = (value) =>
    formatDate(value, isEnglish ? 'EN' : 'ID')

  const text = {
    title: isEnglish ? 'Savings Goals' : 'Target Tabungan',
    subtitle: isEnglish
      ? 'Achieve your financial goals with a savings plan.'
      : 'Wujudkan tujuan finansialmu dengan perencanaan tabungan.',
    addGoal: isEnglish ? 'Add Goal' : 'Tambah Target',
    totalTarget: isEnglish ? 'Total Goals' : 'Total Target',
    totalSaved: isEnglish ? 'Total Saved' : 'Total Terkumpul',
    overallTarget: isEnglish ? 'Overall Progress' : 'Target Keseluruhan',
    overallProgress: isEnglish
      ? 'Overall Savings Progress'
      : 'Progres Tabungan Keseluruhan',
    accumulated: isEnglish
      ? 'Accumulated savings across all goals.'
      : 'Akumulasi seluruh target tabungan.',
    chartTitle: isEnglish
      ? 'Savings Growth Chart'
      : 'Grafik Perkembangan Tabungan',
    chartSubtitle: isEnglish
      ? 'Total contributions over the last 6 months.'
      : 'Total setoran tabungan selama 6 bulan terakhir.',
    periodTotal: isEnglish
      ? 'Total Contributions This Period'
      : 'Total Setoran Periode Ini',
    noContributions: isEnglish
      ? 'No contributions yet'
      : 'Belum ada data setoran',
    addToChart: isEnglish
      ? 'Add savings to see your progress chart.'
      : 'Tambahkan saldo tabungan untuk melihat perkembangan grafik.',
    goalList: isEnglish ? 'Savings Goals List' : 'Daftar Target Tabungan',
    goalListSubtitle: isEnglish
      ? 'Manage your goals and track each savings progress.'
      : 'Kelola target dan pantau perkembangan setiap tabungan.',
    noGoals: isEnglish
      ? 'No savings goals yet'
      : 'Belum ada target tabungan',
    startGoal: isEnglish
      ? 'Create a goal to start planning your savings.'
      : 'Mulai buat target untuk merencanakan tabunganmu.',
    noDeadline: isEnglish ? 'No deadline' : 'Tanpa batas tanggal',
    edit: isEnglish ? 'Edit goal' : 'Edit target',
    delete: isEnglish ? 'Delete goal' : 'Hapus target',
    saved: isEnglish ? 'Already saved' : 'Sudah terkumpul',
    target: isEnglish ? 'Target' : 'Target',
    remaining: isEnglish ? 'Remaining' : 'Sisa',
    addBalance: isEnglish ? 'Add Savings' : 'Tambah Saldo Tabungan',
    achieved: isEnglish ? 'Goal Achieved' : 'Target Tercapai',
    congratulations: isEnglish
      ? 'Congratulations! Your savings goal has been achieved.'
      : 'Selamat! Target tabungan berhasil tercapai.',
    monthlyPlan: isEnglish
      ? 'Recommended Monthly Savings'
      : 'Rekomendasi Tabungan Per Bulan',
    monthlyNote: isEnglish
      ? 'Save this amount every month to reach your goal on time.'
      : 'Sisihkan nominal ini setiap bulan agar target tercapai tepat waktu.',
    deadlinePassed: isEnglish
      ? 'Deadline has passed. Update your target date.'
      : 'Tenggat sudah lewat. Perbarui tanggal target.',
    monthsLeft: isEnglish ? 'months remaining' : 'bulan tersisa',
    history: isEnglish ? 'Contribution History' : 'Riwayat Setoran',
    noHistory: isEnglish
      ? 'No contribution history. Add savings to start recording.'
      : 'Belum ada riwayat setoran. Tambahkan saldo untuk mulai mencatat tabungan.',
    contribution: isEnglish ? 'Savings contribution' : 'Setoran tabungan',
    loading: isEnglish ? 'Loading savings goals...' : 'Memuat target tabungan...',
    addTitle: isEnglish ? 'Add Savings Goal' : 'Tambah Target Tabungan',
    editTitle: isEnglish ? 'Edit Savings Goal' : 'Edit Target Tabungan',
    name: isEnglish ? 'Goal Name' : 'Nama Target',
    targetAmount: isEnglish ? 'Target Amount' : 'Nominal Target',
    currentAmount: isEnglish
      ? 'Amount Already Saved'
      : 'Jumlah Sudah Ditabung',
    deadline: isEnglish ? 'Target Date (Optional)' : 'Tanggal Target (Opsional)',
    optional: isEnglish
      ? 'Leave empty if there is no deadline.'
      : 'Kosongkan jika tidak memiliki tenggat waktu.',
    editNote: isEnglish
      ? 'Changing this amount does not create a new contribution history. Use Add Savings to record a contribution.'
      : 'Mengubah angka ini tidak membuat riwayat setoran baru. Gunakan tombol Tambah Saldo untuk mencatat setoran.',
    cancel: isEnglish ? 'Cancel' : 'Batal',
    save: isEnglish ? 'Save' : 'Simpan',
    saving: isEnglish ? 'Saving...' : 'Menyimpan...',
    addContribution: isEnglish
      ? 'Add Savings'
      : 'Tambah Saldo Tabungan',
    currentBalance: isEnglish ? 'Current Balance' : 'Saldo Saat Ini',
    additionalAmount: isEnglish
      ? 'Additional Amount'
      : 'Nominal Tambahan',
    example: isEnglish ? 'Example' : 'Contoh',
    invalidName: isEnglish
      ? 'Goal name is required.'
      : 'Nama target tabungan wajib diisi.',
    invalidTarget: isEnglish
      ? 'Target amount must be greater than zero.'
      : 'Nominal target harus lebih dari nol.',
    invalidSaved: isEnglish
      ? 'Saved amount cannot be negative.'
      : 'Jumlah tabungan tidak boleh negatif.',
    exceedsTarget: isEnglish
      ? 'Saved amount cannot exceed the target.'
      : 'Jumlah tabungan tidak boleh melebihi target.',
    invalidContribution: isEnglish
      ? 'Additional amount must be greater than zero.'
      : 'Nominal tambahan harus lebih dari nol.',
    successAdd: isEnglish
      ? 'Savings goal successfully added.'
      : 'Target tabungan berhasil ditambahkan.',
    successUpdate: isEnglish
      ? 'Savings goal successfully updated.'
      : 'Target tabungan berhasil diperbarui.',
    successDelete: isEnglish
      ? 'Savings goal successfully deleted.'
      : 'Target tabungan berhasil dihapus.',
    confirmDelete: isEnglish
      ? 'Are you sure you want to delete this goal and its contribution history?'
      : 'Yakin ingin menghapus target tabungan ini beserta riwayat setorannya?',
    confirmAmount: isEnglish
      ? 'Savings contribution saved successfully.'
      : 'Setoran tabungan berhasil disimpan dan dicatat.',
    errorFetch: isEnglish
      ? 'Failed to load savings goals and history.'
      : 'Gagal mengambil data target dan riwayat tabungan.',
    errorSave: isEnglish
      ? 'Failed to save savings goal.'
      : 'Gagal menyimpan target tabungan.',
    errorContribution: isEnglish
      ? 'Failed to add savings.'
      : 'Gagal menambahkan saldo tabungan.',
    errorDelete: isEnglish
      ? 'Failed to delete savings goal.'
      : 'Gagal menghapus target tabungan.',
    totalContribution: isEnglish
      ? 'Total Contributions'
      : 'Total Setoran',
    month: isEnglish ? 'Month' : 'Bulan',
  }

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
      setError(err.message || text.errorFetch)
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

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!user?.id) return

    const target = Number(form.target_amount)
    const current = Number(form.current_amount)

    if (!form.title.trim()) {
      setError(text.invalidName)
      return
    }

    if (!Number.isFinite(target) || target <= 0) {
      setError(text.invalidTarget)
      return
    }

    if (!Number.isFinite(current) || current < 0) {
      setError(text.invalidSaved)
      return
    }

    if (current > target) {
      setError(text.exceedsTarget)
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

      setSuccess(wasEditing ? text.successUpdate : text.successAdd)

      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || text.errorSave)
    } finally {
      setSaving(false)
    }
  }

  const openContributionModal = (goal) => {
    setSelectedGoal(goal)
    setContributionAmount('')
    setError('')
    setSuccess('')
    setShowContributionModal(true)
  }

  const handleAddContribution = async (event) => {
    event.preventDefault()

    if (!user?.id || !selectedGoal) return

    const amount = Number(contributionAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setError(text.invalidContribution)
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
          `${isEnglish ? 'Amount exceeds remaining target' : 'Nominal melebihi sisa target'} ${money(
            targetAmount - currentAmount
          )}.`
        )
      }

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
      setSuccess(`${text.confirmAmount} ${money(amount)}`)

      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || text.errorContribution)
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
        .from('savings_goals')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setSuccess(text.successDelete)
      await fetchData()
    } catch (err) {
      console.error(err)
      setError(err.message || text.errorDelete)
    }
  }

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

  const getGoalContributions = (goalId) =>
    contributions.filter((item) => item.goal_id === goalId)

  const monthlyChartData = useMemo(() => {
    const now = new Date()

    const months = Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      )

      return {
        year: monthDate.getFullYear(),
        month: monthDate.getMonth(),
        label: monthDate.toLocaleDateString(
          isEnglish ? 'en-US' : 'id-ID',
          { month: 'short' }
        ),
        amount: 0,
      }
    })

    contributions.forEach((item) => {
      const contributionDate = new Date(item.created_at)

      const monthData = months.find(
        (month) =>
          month.year === contributionDate.getFullYear() &&
          month.month === contributionDate.getMonth()
      )

      if (monthData) {
        monthData.amount += Number(item.amount || 0)
      }
    })

    return months
  }, [contributions, isEnglish])

  const totalMonthlyContributions = monthlyChartData.reduce(
    (sum, month) => sum + month.amount,
    0
  )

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
      {/* HEADER */}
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
          {text.addGoal}
        </button>
      </section>

      {/* NOTIFICATIONS */}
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

      {/* KALKULATOR TARGET TABUNGAN */}
      <SavingsCalculator
        isEnglish={isEnglish}
        money={money}
      />

      {/* SUMMARY */}
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title={text.totalTarget}
          amount={money(totalTarget)}
          icon={Target}
          color="blue"
        />

        <SummaryCard
          title={text.totalSaved}
          amount={money(totalSaved)}
          icon={Wallet}
          color="green"
        />

        <SummaryCard
          title={text.overallTarget}
          amount={`${overallProgress.toFixed(1)}%`}
          icon={TrendingUp}
          color="purple"
        />
      </section>

      {/* OVERALL PROGRESS */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-800">
              {text.overallProgress}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {text.accumulated}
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
          <span>{money(totalSaved)}</span>
          <span>{money(totalTarget)}</span>
        </div>
      </section>

      {/* CONTRIBUTION CHART */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              {text.chartTitle}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {text.chartSubtitle}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-slate-400">
              {text.periodTotal}
            </p>

            <p className="mt-1 font-bold text-blue-600">
              {money(totalMonthlyContributions)}
            </p>
          </div>
        </div>

        {contributions.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
            <TrendingUp size={36} className="mb-3 text-slate-300" />

            <p className="font-semibold text-slate-600">
              {text.noContributions}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {text.addToChart}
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
                    new Intl.NumberFormat(
                      isEnglish ? 'en-US' : 'id-ID',
                      {
                        notation: 'compact',
                        maximumFractionDigits: 1,
                      }
                    ).format(value)
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    money(value),
                    text.totalContribution,
                  ]}
                  labelFormatter={(label) =>
                    `${text.month} ${label}`
                  }
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />

                <Bar
                  dataKey="amount"
                  name={text.totalContribution}
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* GOAL LIST */}
      <section>
        <div className="mb-4">
          <h2 className="font-bold text-slate-800">
            {text.goalList}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {text.goalListSubtitle}
          </p>
        </div>

        {goals.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <Target
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-600">
              {text.noGoals}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {text.startGoal}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {goals.map((goal) => {
              const progress = getProgress(goal)

              const target = Number(goal.target_amount || 0)
              const saved = Number(goal.current_amount || 0)
              const remaining = Math.max(0, target - saved)

              const achieved = saved >= target
              const recommendation = getMonthlyRecommendation(goal)

              const monthsRemaining = goal.target_date
                ? getRemainingMonths(goal.target_date)
                : null

              const goalHistory = getGoalContributions(goal.id)

              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  {/* GOAL HEADER */}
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
                            ? date(`${goal.target_date}T00:00:00`)
                            : text.noDeadline}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => openEditModal(goal)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title={text.edit}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title={text.delete}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  {/* SAVED AMOUNT */}
                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-400">
                        {text.saved}
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {money(saved)}
                      </p>
                    </div>

                    <p className="text-sm font-bold text-blue-600">
                      {progress.toFixed(1)}%
                    </p>
                  </div>

                  {/* PROGRESS BAR */}
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        achieved ? 'bg-green-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* REMAINING */}
                  <div className="mt-4 flex justify-between gap-3 text-xs">
                    <span className="text-slate-400">
                      {text.target}: {money(target)}
                    </span>

                    <span className="font-semibold text-green-600">
                      {text.remaining}: {money(remaining)}
                    </span>
                  </div>

                  {/* ACHIEVED */}
                  {achieved ? (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                      <CheckCircle2
                        size={24}
                        className="shrink-0 text-green-600"
                      />

                      <div>
                        <p className="font-bold text-green-700">
                          {text.achieved}
                        </p>

                        <p className="mt-1 text-xs text-green-600">
                          {text.congratulations}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* MONTHLY RECOMMENDATION */}
                      {recommendation && (
                        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                          <div className="flex items-center gap-2 text-blue-700">
                            <Calculator size={18} />

                            <p className="text-sm font-bold">
                              {text.monthlyPlan}
                            </p>
                          </div>

                          <p className="mt-2 text-xl font-bold text-blue-700">
                            {money(recommendation.amount)}
                            <span className="ml-1 text-xs font-medium">
                              / {isEnglish ? 'month' : 'bulan'}
                            </span>
                          </p>

                          <p className="mt-1 text-xs text-blue-600">
                            {text.monthlyNote}
                          </p>

                          <p className="mt-2 text-xs text-blue-500">
                            {recommendation.months} {text.monthsLeft}
                          </p>
                        </div>
                      )}

                      {goal.target_date && monthsRemaining === 0 && (
                        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-700">
                          {text.deadlinePassed}
                        </div>
                      )}

                      <button
                        onClick={() => openContributionModal(goal)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                      >
                        <Plus size={17} />
                        {text.addBalance}
                      </button>
                    </>
                  )}

                  {/* CONTRIBUTION HISTORY */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-3 flex items-center gap-2">
                      <History
                        size={17}
                        className="text-blue-600"
                      />

                      <h4 className="text-sm font-bold text-slate-800">
                        {text.history}
                      </h4>

                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600">
                        {goalHistory.length}
                      </span>
                    </div>

                    {goalHistory.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-400">
                        {text.noHistory}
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
                                  {text.contribution}
                                </p>

                                <p className="flex items-center gap-1 text-xs text-slate-400">
                                  <Clock size={11} />
                                  {date(item.created_at)}
                                </p>
                              </div>
                            </div>

                            <p className="shrink-0 text-sm font-bold text-green-600">
                              +{money(item.amount)}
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

      {/* ADD / EDIT GOAL MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? text.editTitle : text.addTitle}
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
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  placeholder={
                    isEnglish ? 'Example: Buy a Laptop' : 'Contoh: Beli Laptop'
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.targetAmount} ({getCurrency()})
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
                  placeholder={`${text.example}: 10000000`}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.currentAmount} ({getCurrency()})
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
                  placeholder={`${text.example}: 2000000`}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                {editingId && (
                  <p className="mt-1 text-xs text-slate-400">
                    {text.editNote}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {text.deadline}
                </label>

                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.target_date}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      target_date: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-slate-400">
                  {text.optional}
                </p>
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

      {/* ADD CONTRIBUTION MODAL */}
      {showContributionModal && selectedGoal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {text.addContribution}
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
                {text.currentBalance}
              </p>

              <p className="mt-1 text-lg font-bold text-slate-800">
                {money(selectedGoal.current_amount)}
              </p>

              <div className="mt-3 flex justify-between text-xs">
                <span className="text-slate-500">
                  {text.remaining}
                </span>

                <span className="font-semibold text-blue-600">
                  {money(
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
                  {text.additionalAmount} ({getCurrency()})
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
                  placeholder={`${text.example}: 500000`}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowContributionModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  {text.cancel}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? text.saving : text.addBalance}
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
