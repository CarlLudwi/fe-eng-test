import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '../types'
import { FirestoreService } from '../services/firestore'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const editingUser = ref<User | null>(null)
  const viewMode = ref<'table' | 'grid'>('table')
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  let unsubscribe: (() => void) | null = null

  const getUserById = (id: string) => {
    return users.value.find(user => user.id === id)
  }

  const totalUsers = () => {
    return users.value.length
  }

  const initializeSubscription = () => {
    if (unsubscribe) {
      unsubscribe()
    }
    
    unsubscribe = FirestoreService.subscribeToUsers((updatedUsers) => {
      users.value = updatedUsers
      loading.value = false
    })
  }

  const loadUsers = async () => {
    try {
      loading.value = true
      error.value = null
      users.value = await FirestoreService.getUsers()
    } catch (err) {
      error.value = 'Failed to load users'
      console.error('Error loading users:', err)
    } finally {
      loading.value = false
    }
  }

  const addUser = async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      loading.value = true
      error.value = null
      const newUser = await FirestoreService.addUser(userData)
      return newUser
    } catch (err) {
      error.value = 'Failed to add user'
      console.error('Error adding user:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateUser = async (userId: string, userData: Partial<User>) => {
    try {
      loading.value = true
      error.value = null
      const updatedUser = await FirestoreService.updateUser(userId, userData)
      return updatedUser
    } catch (err) {
      error.value = 'Failed to update user'
      console.error('Error updating user:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteUser = async (userId: string) => {
    try {
      loading.value = true
      error.value = null
      const success = await FirestoreService.deleteUser(userId)
      return success
    } catch (err) {
      error.value = 'Failed to delete user'
      console.error('Error deleting user:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const setEditingUser = (user: User | null) => {
    editingUser.value = user ? { ...user } : null
  }

  const cancelEdit = () => {
    editingUser.value = null
  }

  const saveUser = async (userData: Partial<User>) => {
    if (editingUser.value?.id) {
      const updatedUser = await updateUser(editingUser.value.id, userData)
      editingUser.value = null
      return updatedUser
    } else {
      const newUser = await addUser(userData as Omit<User, 'id' | 'createdAt' | 'updatedAt'>)
      return newUser
    }
  }

  const clearAllUsers = async () => {
    try {
      loading.value = true
      error.value = null
      await FirestoreService.clearAllUsers()
      editingUser.value = null
    } catch (err) {
      error.value = 'Failed to clear users'
      console.error('Error clearing users:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const cleanup = () => {
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
  }

  return {
    users,
    editingUser,
    viewMode,
    loading,
    error,
    getUserById,
    totalUsers,
    loadUsers,
    initializeSubscription,
    addUser,
    updateUser,
    deleteUser,
    setEditingUser,
    cancelEdit,
    saveUser,
    clearAllUsers,
    cleanup,
  }
})