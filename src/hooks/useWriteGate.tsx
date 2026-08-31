import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth, WRITE_ACCOUNT_EMAIL } from '../lib/firebase'
import { PasswordDialog } from '../components/PasswordDialog'

/*
 * Elke schrijfactie loopt via deze gate.
 *
 * Lezen mag iedereen; schrijven vereist een ingelogde sessie (zie
 * firestore.rules). Is er nog geen sessie, dan vraagt de gate het wachtwoord en
 * logt in met het gedeelde account. Firebase bewaart de sessie daarna zelf in
 * localStorage, dus dat gebeurt één keer per toestel.
 */

type Gate = {
  /** Voert `action` uit, na eerst het wachtwoord te vragen als dat nodig is. */
  guard: (action: () => Promise<void>) => Promise<void>
  unlocked: boolean
  lock: () => Promise<void>
  /** Loopt er een schrijfactie? Om knoppen te blokkeren. */
  busy: boolean
}

const GateContext = createContext<Gate | null>(null)

export function WriteGateProvider({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(() => auth.currentUser !== null)
  const [asking, setAsking] = useState(false)
  const [pwError, setPwError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // De actie die wacht tot het wachtwoord ingegeven is.
  const pending = useRef<(() => Promise<void>) | null>(null)

  useEffect(() => onAuthStateChanged(auth, (u) => setUnlocked(u !== null)), [])

  const run = useCallback(async (action: () => Promise<void>) => {
    setBusy(true)
    try {
      await action()
    } finally {
      setBusy(false)
    }
  }, [])

  const guard = useCallback(
    async (action: () => Promise<void>) => {
      if (auth.currentUser) return run(action)
      pending.current = action
      setPwError(null)
      setAsking(true)
    },
    [run],
  )

  const submitPassword = useCallback(
    async (password: string) => {
      setPwError(null)
      try {
        await signInWithEmailAndPassword(auth, WRITE_ACCOUNT_EMAIL, password)
      } catch (e) {
        setPwError(passwordErrorText(e))
        return
      }
      setAsking(false)
      const action = pending.current
      pending.current = null
      if (action) await run(action)
    },
    [run],
  )

  const cancel = useCallback(() => {
    pending.current = null
    setAsking(false)
    setPwError(null)
  }, [])

  const lock = useCallback(async () => {
    await signOut(auth)
  }, [])

  return (
    <GateContext.Provider value={{ guard, unlocked, lock, busy }}>
      {children}
      {asking && (
        <PasswordDialog onSubmit={submitPassword} onCancel={cancel} error={pwError} />
      )}
    </GateContext.Provider>
  )
}

export function useWriteGate(): Gate {
  const gate = useContext(GateContext)
  if (!gate) throw new Error('useWriteGate moet binnen een WriteGateProvider staan')
  return gate
}

/** Firebase-foutcodes omzetten naar iets dat je aan een huisgenoot kan tonen. */
function passwordErrorText(e: unknown): string {
  const code = (e as { code?: string })?.code ?? ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/invalid-email':
    case 'auth/user-not-found':
      return 'Verkeerd wachtwoord.'
    case 'auth/too-many-requests':
      return 'Te veel pogingen. Wacht even en probeer opnieuw.'
    case 'auth/network-request-failed':
      return 'Geen verbinding.'
    case 'auth/operation-not-allowed':
      return 'E-mail/wachtwoord-login staat nog niet aan in Firebase.'
    default:
      return 'Inloggen mislukt. Probeer opnieuw.'
  }
}
