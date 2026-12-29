
import { useState, useEffect, useCallback } from 'react'

import {
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService'

export const useTransactions = () => {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ========================================
  // FETCH TRANSACTIONS
  // ========================================
  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await getTransactions()

      setTransactions(data)
    } catch (err) {
      console.error('Gagal mengambil transaksi:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // ========================================
  // INITIAL FETCH
  // ========================================
  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  // ========================================
  // ADD TRANSACTION
  // ========================================
  const createTransaction = async (transaction) => {
    try {
      setError(null)

      const newTransaction = await addTransaction(transaction)

      setTransactions((prev) =>
        [newTransaction, ...prev]
      )

      return newTransaction
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // ========================================
  // EDIT TRANSACTION
  // ========================================
  const editTransaction = async (id, updates) => {
    try {
      setError(null)

      const updated = await updateTransaction(id, updates)

      setTransactions((prev) =>
        prev.map((item) =>
          item.id === id ? updated : item
        )
      )

      return updated
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // ========================================
  // REMOVE TRANSACTION
  // ========================================
  const removeTransaction = async (id) => {
    try {
      setError(null)

      await deleteTransaction(id)

      setTransactions((prev) =>
        prev.filter((item) => item.id !== id)
      )

      return true
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // ========================================
  // REFRESH DATA
  // ========================================
  const refreshTransactions = () => {
    return fetchTransactions()
  }

  // ========================================
  // RETURN
  // ========================================
  return {
    transactions,
    loading,
    error,

    fetchTransactions,
    refreshTransactions,

    createTransaction,
    editTransaction,
    removeTransaction,
  }
}

export default useTransactions
