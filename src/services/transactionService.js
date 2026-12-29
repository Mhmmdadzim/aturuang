
import { supabase } from './supabase'

// ==========================================
// GET CURRENT USER
// ==========================================
const getUser = async () => {
  const { data: { user }, error } =
    await supabase.auth.getUser()

  if (error) throw error
  if (!user) throw new Error('Silakan login terlebih dahulu')

  return user
}

// ==========================================
// GET ALL TRANSACTIONS
// ==========================================
export const getTransactions = async () => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('transaction_date', { ascending: false })

  if (error) throw error

  return data || []
}

// ==========================================
// GET TRANSACTION BY ID
// ==========================================
export const getTransactionById = async (id) => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) throw error

  return data
}

// ==========================================
// ADD TRANSACTION
// ==========================================
export const addTransaction = async (transaction) => {
  const user = await getUser()

  const {
    category_id,
    title,
    type,
    amount,
    description,
    transaction_date,
  } = transaction

  if (!title?.trim()) {
    throw new Error('Judul transaksi wajib diisi')
  }

  if (!['income', 'expense'].includes(type)) {
    throw new Error('Jenis transaksi tidak valid')
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new Error('Jumlah transaksi harus lebih dari 0')
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert([{
      user_id: user.id,
      category_id: category_id || null,
      title: title.trim(),
      type,
      amount: Number(amount),
      description: description || '',
      transaction_date:
        transaction_date ||
        new Date().toISOString().slice(0, 10),
    }])
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// UPDATE TRANSACTION
// ==========================================
export const updateTransaction = async (id, updates) => {
  const user = await getUser()

  const allowedFields = [
    'category_id',
    'title',
    'type',
    'amount',
    'description',
    'transaction_date',
  ]

  const payload = {}

  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      payload[field] = updates[field]
    }
  })

  if (payload.amount !== undefined) {
    if (
      !Number.isFinite(Number(payload.amount)) ||
      Number(payload.amount) <= 0
    ) {
      throw new Error('Jumlah transaksi tidak valid')
    }

    payload.amount = Number(payload.amount)
  }

  if (
    payload.type !== undefined &&
    !['income', 'expense'].includes(payload.type)
  ) {
    throw new Error('Jenis transaksi tidak valid')
  }

  if (payload.title !== undefined) {
    if (!payload.title.trim()) {
      throw new Error('Judul transaksi wajib diisi')
    }

    payload.title = payload.title.trim()
  }

  const { data, error } = await supabase
    .from('transactions')
    .update(payload)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// DELETE TRANSACTION
// ==========================================
export const deleteTransaction = async (id) => {
  const user = await getUser()

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error

  return true
}

// ==========================================
// GET TRANSACTIONS BY TYPE
// ==========================================
export const getTransactionsByType = async (type) => {
  const user = await getUser()

  if (!['income', 'expense'].includes(type)) {
    throw new Error('Jenis transaksi tidak valid')
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', type)
    .order('transaction_date', { ascending: false })

  if (error) throw error

  return data || []
}
