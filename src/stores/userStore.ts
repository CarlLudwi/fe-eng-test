import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '../types'
import { v4 as uuidv4 } from 'uuid'

export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const editingUser = ref<User | null>(null)

  const getUserById = (id: string) => {
    return users.value.find(user => user.id === id)
  }

  const totalUsers = () => {
    return users.value.length
  }

  const addUser = (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    const newUser: User = {
      id: uuidv4(),
      ...userData,
      createdAt: now,
      updatedAt: now,
    }
    users.value.unshift(newUser)
    return newUser
  }

  const updateUser = (userId: string, userData: Partial<User>) => {
    const index = users.value.findIndex(user => user.id === userId)
    if (index !== -1) {
      const existingUser = users.value[index]
      if (existingUser) {
        users.value[index] = {
          ...existingUser,
          ...userData,
          id: existingUser.id,
          updatedAt: new Date().toISOString(),
        }
        return users.value[index]
      }
    }
    return null
  }

  const deleteUser = (userId: string) => {
    const index = users.value.findIndex(user => user.id === userId)
    if (index !== -1) {
      users.value.splice(index, 1)
      return true
    }
    return false
  }

  const setEditingUser = (user: User | null) => {
    editingUser.value = user ? { ...user } : null
  }

  const cancelEdit = () => {
    editingUser.value = null
  }

  const saveUser = (userData: Partial<User>) => {
    if (editingUser.value?.id) {
      const updatedUser = updateUser(editingUser.value.id, userData)
      editingUser.value = null
      return updatedUser
    } else {
      const newUser = addUser(userData as Omit<User, 'id' | 'createdAt' | 'updatedAt'>)
      return newUser
    }
  }

  const clearAllUsers = () => {
    users.value = []
    editingUser.value = null
  }

  return {
    users,
    editingUser,
    getUserById,
    totalUsers,
    addUser,
    updateUser,
    deleteUser,
    setEditingUser,
    cancelEdit,
    saveUser,
    clearAllUsers,
  }
})