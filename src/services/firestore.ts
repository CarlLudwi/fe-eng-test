import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
  type QuerySnapshot,
  type DocumentData
} from 'firebase/firestore'
import { db } from '../config/firebase'
import type { User } from '../types'

const USERS_COLLECTION = 'users'

export class FirestoreService {
  static async getUsers(): Promise<User[]> {
    try {
      const usersQuery = query(collection(db, USERS_COLLECTION), orderBy('createdAt', 'desc'))
      const querySnapshot = await getDocs(usersQuery)
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || doc.data().updatedAt,
      })) as User[]
    } catch (error) {
      console.error('Error getting users:', error)
      throw error
    }
  }

  static async getUserById(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId))
      
      if (userDoc.exists()) {
        const data = userDoc.data()
        return {
          id: userDoc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
        } as User
      }
      
      return null
    } catch (error) {
      console.error('Error getting user:', error)
      throw error
    }
  }

  static async addUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    try {
      const now = Timestamp.now()
      const userToAdd = {
        ...userData,
        createdAt: now,
        updatedAt: now,
      }

      const docRef = await addDoc(collection(db, USERS_COLLECTION), userToAdd)
      
      return {
        id: docRef.id,
        ...userData,
        createdAt: now.toDate().toISOString(),
        updatedAt: now.toDate().toISOString(),
      }
    } catch (error) {
      console.error('Error adding user:', error)
      throw error
    }
  }

  static async updateUser(userId: string, userData: Partial<User>): Promise<User | null> {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId)
      const updateData = {
        ...userData,
        updatedAt: Timestamp.now(),
      }
      
      delete updateData.id
      delete updateData.createdAt
      
      await updateDoc(userRef, updateData)
      
      return await this.getUserById(userId)
    } catch (error) {
      console.error('Error updating user:', error)
      throw error
    }
  }

  static async deleteUser(userId: string): Promise<boolean> {
    try {
      await deleteDoc(doc(db, USERS_COLLECTION, userId))
      return true
    } catch (error) {
      console.error('Error deleting user:', error)
      throw error
    }
  }

  static subscribeToUsers(callback: (users: User[]) => void): () => void {
    const usersQuery = query(collection(db, USERS_COLLECTION), orderBy('createdAt', 'desc'))
    
    return onSnapshot(usersQuery, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const users = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
        updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || doc.data().updatedAt,
      })) as User[]
      
      callback(users)
    }, (error) => {
      console.error('Error in users subscription:', error)
    })
  }

  static async clearAllUsers(): Promise<void> {
    try {
      const querySnapshot = await getDocs(collection(db, USERS_COLLECTION))
      const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref))
      await Promise.all(deletePromises)
    } catch (error) {
      console.error('Error clearing users:', error)
      throw error
    }
  }
}