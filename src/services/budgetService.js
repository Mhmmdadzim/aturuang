
import { supabase } from './supabase'

// ==========================================
// GET CURRENT USER
// ==========================================
const getUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) throw error
  if (!user) throw new Error('Silakan login terlebih dahulu.')

  return user
}

// ==========================================
// VALIDATE MONTH
// ==========================================
const formatMonth = (month) => {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    throw new Error('Format bulan tidak valid.')
  }

  const [year, monthNumber] = month.split('-').map(Number)

  if (monthNumber < 1 || monthNumber > 12) {
    throw new Error('Bulan tidak valid.')
  }

  return `${month}-01`
}

// ==========================================
// GET ALL BUDGETS
// ==========================================
export const getBudgets = async () => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('budgets')
    .select('*')
    .eq('user_id', user.id)
    .order('month', { ascending: false })

  if (error) throw error

  return data || []
}

// ==========================================
// GET BUDGET BY ID
// ==========================================
export const getBudgetById = async (id) => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('budgets')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) throw error

  return data
}

// ==========================================
// ADD BUDGET
// ==========================================
export const addBudget = async ({
  category_id,
  name,
  amount,
  month,
}) => {
  const user = await getUser()

  if (!name?.trim()) {
    throw new Error('Nama anggaran wajib diisi.')
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new Error('Jumlah anggaran harus lebih dari 0.')
  }

  const formattedMonth = formatMonth(month)

  const { data, error } = await supabase
    .from('budgets')
    .insert({
      user_id: user.id,
      category_id: category_id || null,
      name: name.trim(),
      amount: Number(amount),
      month: formattedMonth,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// UPDATE BUDGET
// ==========================================
export const updateBudget = async (id, updates) => {
  const user = await getUser()
  const payload = {}

  if (updates.name !== undefined) {
    if (!updates.name?.trim()) {
      throw new Error('Nama anggaran wajib diisi.')
    }

    payload.name = updates.name.trim()
  }

  if (updates.amount !== undefined) {
    if (
      !Number.isFinite(Number(updates.amount)) ||
      Number(updates.amount) <= 0
    ) {
      throw new Error('Jumlah anggaran tidak valid.')
    }

    payload.amount = Number(updates.amount)
  }

  if (updates.category_id !== undefined) {
    payload.category_id = updates.category_id || null
  }

  if (updates.month !== undefined) {
    payload.month = formatMonth(updates.month)
  }

  if (Object.keys(payload).length === 0) {
    throw new Error('Tidak ada perubahan anggaran.')
  }

  const { data, error } = await supabase
    .from('budgets')
    .update(payload)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// DELETE BUDGET
// ==========================================
export const deleteBudget = async (id) => {
  const user = await getUser()

  const { error } = await supabase
    .from('budgets')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error

  return true
}

// ==========================================
// GET BUDGET USAGE
// ==========================================
export const getBudgetUsage = async (budget) => {
  const user = await getUser()

  if (!budget?.month || !budget?.amount) {
    throw new Error('Data anggaran tidak lengkap.')
  }

  const startDate = budget.month.slice(0, 7)

  const formattedStart = formatMonth(startDate)

  const [year, month] = startDate.split('-').map(Number)

  // Hitung bulan berikutnya tanpa masalah timezone
  const nextMonthDate = new Date(Date.UTC(year, month, 1))

  const nextMonth = nextMonthDate.toISOString().slice(0, 10)

  let query = supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', user.id)
    .eq('type', 'expense')
    .gte('transaction_date', formattedStart)
    .lt('transaction_date', nextMonth)

  if (budget.category_id) {
    query = query.eq('category_id', budget.category_id)
  }

  const { data, error } = await query

  if (error) throw error

  const used = (data || []).reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  const limit = Number(budget.amount)
  const remaining = Math.max(limit - used, 0)

  return {
    used,
    limit,
    remaining,
    percentage: limit > 0
      ? (used / limit) * 100
      : 0,
    isOverBudget: used > limit,
  }
}
