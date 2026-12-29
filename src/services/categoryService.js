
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
// VALIDATE CATEGORY TYPE
// ==========================================
const validateType = (type) => {
  if (!['income', 'expense'].includes(type)) {
    throw new Error('Jenis kategori tidak valid.')
  }
}

// ==========================================
// GET ALL CATEGORIES
// ==========================================
export const getCategories = async () => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .order('name', { ascending: true })

  if (error) throw error

  return data || []
}

// ==========================================
// GET CATEGORIES BY TYPE
// ==========================================
export const getCategoriesByType = async (type) => {
  const user = await getUser()

  validateType(type)

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', type)
    .order('name', { ascending: true })

  if (error) throw error

  return data || []
}

// ==========================================
// GET CATEGORY BY ID
// ==========================================
export const getCategoryById = async (id) => {
  const user = await getUser()

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) throw error

  return data
}

// ==========================================
// ADD CATEGORY
// ==========================================
export const addCategory = async ({
  name,
  type,
  icon = 'wallet',
}) => {
  const user = await getUser()

  if (!name?.trim()) {
    throw new Error('Nama kategori wajib diisi.')
  }

  validateType(type)

  const { data, error } = await supabase
    .from('categories')
    .insert({
      user_id: user.id,
      name: name.trim(),
      type,
      icon,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// UPDATE CATEGORY
// ==========================================
export const updateCategory = async (id, updates) => {
  const user = await getUser()
  const payload = {}

  if (updates.name !== undefined) {
    if (!updates.name?.trim()) {
      throw new Error('Nama kategori wajib diisi.')
    }

    payload.name = updates.name.trim()
  }

  if (updates.type !== undefined) {
    validateType(updates.type)
    payload.type = updates.type
  }

  if (updates.icon !== undefined) {
    payload.icon = updates.icon
  }

  if (Object.keys(payload).length === 0) {
    throw new Error('Tidak ada perubahan kategori.')
  }

  const { data, error } = await supabase
    .from('categories')
    .update(payload)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error

  return data
}

// ==========================================
// DELETE CATEGORY
// ==========================================
export const deleteCategory = async (id) => {
  const user = await getUser()

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error

  return true
}

export default {
  getCategories,
  getCategoriesByType,
  getCategoryById,
  addCategory,
  updateCategory,
  deleteCategory,
}
