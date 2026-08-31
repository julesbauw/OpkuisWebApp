import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

/**
 * Web-config van Firebase-project opkuisapp-3789e.
 *
 * Deze waarden mogen publiek zijn — dat is bij Firebase zo ontworpen. De
 * beveiliging zit in firestore.rules: lezen mag iedereen, schrijven vereist een
 * ingelogde sessie.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyADVHr-HVX2Rrb5F4Uk2ZeqiOo8cxILp54',
  authDomain: 'opkuisapp-3789e.firebaseapp.com',
  projectId: 'opkuisapp-3789e',
  storageBucket: 'opkuisapp-3789e.firebasestorage.app',
  messagingSenderId: '69173495324',
  appId: '1:69173495324:web:d02d07826e9b165f9981d9',
}

const app = initializeApp(firebaseConfig)

export const db = getFirestore(app)
export const auth = getAuth(app)

/**
 * Het gedeelde account waarmee geschreven wordt. Het wachtwoord kent enkel de
 * gebruiker; Firebase bewaart het gehasht en remt brute-force zelf af.
 */
export const WRITE_ACCOUNT_EMAIL = 'opkuis@opkuisapp.local'
