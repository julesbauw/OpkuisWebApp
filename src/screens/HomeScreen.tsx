import { Link } from 'react-router-dom'
import { useHouseholds } from '../hooks/useHouseholds'
import { Screen } from '../components/ui/Screen'
import { Empty, ErrorNote, Loading } from '../components/ui/States'

/** Tegelgrid om een household te kiezen, zoals images/homescreen.png. */
export function HomeScreen() {
  const { households, loading, error } = useHouseholds()

  return (
    <Screen title="Opkuis">
      {error && <ErrorNote message={error} />}
      {loading && <Loading />}

      {!loading && !error && households.length === 0 && (
        <Empty
          message="Nog geen households gevonden. Maak in Firestore een document aan onder
            Households met een veld 'name'."
        />
      )}

      <div className="grid grid-cols-2 gap-4">
        {households.map((h) => (
          <Link
            key={h.id}
            to={`/household/${h.id}`}
            className="flex aspect-square flex-col items-center justify-center gap-2
              rounded-3xl bg-chip p-4 text-center font-semibold shadow-sm
              active:brightness-95"
          >
            <span className="text-4xl" aria-hidden>
              🧹
            </span>
            <span className="text-lg leading-tight">{h.name}</span>
          </Link>
        ))}
      </div>
    </Screen>
  )
}
