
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

  if (!user) {
    throw new Error('Silakan login terlebih dahulu.')
  }

  return user
}

// ==========================================
// VALIDATE AMOUNT
// ==========================================
const validatePositiveAmount = (value, label) => {
  if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
    throw new Error(`${label} harus lebih dari 0.`)
  }
}

const validateNonNegativeAmount = (value, label) => {
  if (!Number.isFinite(Number(value)) || Number(value) < 0) {
    throw new Error(`${label} tidak valid.`)
  }
}

// ==========================================
// VALIDATE DATE
// ==========================================
const validateTargetDate = (date) => {
  if (!date) return null

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Format tanggal target tidak valid.')
  }

  const parsed = new Date(`${date}T00:00:00`)

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error('Tanggal target tidak valid.')
  }

  return date
}

// ==========================================
// GET ALL SAVINGS GOALS
// ==========================================
export const getSavingsGoals = async () => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data || []
}

// ==========================================
// GET SAVINGS GOAL BY ID
// ==========================================
export const getSavingsGoalById = async (id) => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) throw error

  return data
}

// ==========================================
// ADD SAVINGS GOAL
// ==========================================
export const addSavingsGoal = async ({
  title,
  target_amount,
  current_amount = 0,
  target_date = null,
}) => {
  const user = await getUser()

  if (!title?.trim()) {
    throw new Error('Nama target tabungan wajib diisi.')
  }

  validatePositiveAmount(target_amount, 'Target tabungan')
  validateNonNegativeAmount(current_amount, 'Jumlah tabungan')

  if (Number(current_amount) > Number(target_amount)) {
    throw new Error('Jumlah tabungan tidak boleh melebihi target.')
  }

  const validDate = validateTargetDate(target_date)

  const { data, error } = await supabase
    .from('savings_goals')
    .insert({
      user_id: user.id,
      title: title.trim(),
      target_amount: Number(target_amount),
      current_amount: Number(current_amount),
      target_date: validDate,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// UPDATE SAVINGS GOAL
// ==========================================
export const updateSavingsGoal = async (id, updates) => {
  const user = await getUser()
  const payload = {}

  if (updates.title !== undefined) {
    if (!updates.title?.trim()) {
      throw new Error('Nama target wajib diisi.')
    }

    payload.title = updates.title.trim()
  }

  if (updates.target_amount !== undefined) {
    validatePositiveAmount(updates.target_amount, 'Target tabungan')
    payload.target_amount = Number(updates.target_amount)
  }

  if (updates.current_amount !== undefined) {
    validateNonNegativeAmount(updates.current_amount, 'Jumlah tabungan')
    payload.current_amount = Number(updates.current_amount)
  }

  if (updates.target_date !== undefined) {
    payload.target_date = validateTargetDate(updates.target_date)
  }

  if (Object.keys(payload).length === 0) {
    throw new Error('Tidak ada perubahan data.')
  }

  // Pastikan saldo tidak melebihi target
  const { data: currentGoal, error: fetchError } = await supabase
    .from('savings_goals')
    .select('target_amount, current_amount')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (fetchError) throw fetchError

  const finalTarget = Number(
    payload.target_amount ?? currentGoal.target_amount
  )

  const finalCurrent = Number(
    payload.current_amount ?? currentGoal.current_amount
  )

  if (finalCurrent > finalTarget) {
    throw new Error('Jumlah tabungan tidak boleh melebihi target.')
  }

  const { data, error } = await supabase
    .from('savings_goals')
    .update(payload)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// ADD SAVINGS AMOUNT
// ==========================================
export const addSavingsAmount = async (id, amount) => {
  validatePositiveAmount(amount, 'Jumlah setoran')

  const user = await getUser()

  const { data: goal, error } = await supabase
    .from('savings_goals')
    .select('current_amount, target_amount')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error) throw error

  const newAmount =
    Number(goal.current_amount || 0) + Number(amount)

  if (newAmount > Number(goal.target_amount)) {
    throw new Error('Setoran melebihi sisa target tabungan.')
  }

  return updateSavingsGoal(id, {
    current_amount: newAmount,
  })
}

// ==========================================
// DELETE SAVINGS GOAL
// ==========================================
export const deleteSavingsGoal = async (id) => {
  const user = await getUser()

  const { error } = await supabase
    .from('savings_goals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error

  return true
}

// ==========================================
// CALCULATE SAVINGS PROGRESS
// ==========================================
export const calculateSavingsProgress = (goal) => {
  const target = Number(goal?.target_amount || 0)
  const current = Number(goal?.current_amount || 0)

  const percentage = target > 0
    ? (current / target) * 100
    : 0

  return {
    target,
    current,
    remaining: Math.max(target - current, 0),
    percentage: Number(percentage.toFixed(2)),
    completed: target > 0 && current >= target,
  }
}
