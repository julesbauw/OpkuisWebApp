import { collection, doc } from 'firebase/firestore'
import { db } from '../lib/firebase'

/**
 * Alle Firestore-paden op één plek. De collectienaam is met een hoofdletter,
 * zoals de bestaande database hem heeft.
 */
export const HOUSEHOLDS = 'Households'

export const householdsCol = () => collection(db, HOUSEHOLDS)
export const householdDoc = (hid: string) => doc(db, HOUSEHOLDS, hid)

export const usersCol = (hid: string) => collection(db, HOUSEHOLDS, hid, 'users')
export const userDoc = (hid: string, uid: string) => doc(db, HOUSEHOLDS, hid, 'users', uid)

export const tasksCol = (hid: string) => collection(db, HOUSEHOLDS, hid, 'tasks')
export const taskDoc = (hid: string, tid: string) => doc(db, HOUSEHOLDS, hid, 'tasks', tid)
