import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useHousehold } from '../hooks/useHousehold'
import { useWriteGate } from '../hooks/useWriteGate'
import * as repo from '../data/householdRepo'
import type { Task, User } from '../domain/types'
import { Screen } from '../components/ui/Screen'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Stepper } from '../components/ui/Stepper'
import { Sheet } from '../components/ui/Dialog'
import { TakHeading, TakPicker } from '../components/ui/TakPicker'
import { ErrorNote, Loading } from '../components/ui/States'
import { groupByTak, type Tak } from '../domain/tak'

/**
 * Beheer van users en taken, zoals images/user_task_managment.png — maar dan met
 * alles wat CLAUDE.MD vraagt: toevoegen, verwijderen, hernoemen, priority en de
 * tellers bijstellen.
 */
export function ManageScreen() {
  const { hid = '' } = useParams()
  const { users, tasks, loading, error } = useHousehold(hid)
  const { guard, busy } = useWriteGate()

  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [adding, setAdding] = useState<'user' | 'task' | null>(null)

  return (
    <Screen
      title="Beheer"
      back
      footer={
        <Link to={`/household/${hid}/schema`}>
          <Button full disabled={users.length === 0 || tasks.length === 0}>
            Schema maken
          </Button>
        </Link>
      }
    >
      {error && <ErrorNote message={error} />}
      {loading && <Loading />}

      {!loading && (
        <div className="space-y-6">
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Users ({users.length})</h2>
              <Button variant="secondary" onClick={() => setAdding('user')}>
                + User
              </Button>
            </div>
            {groupByTak(users).map((group) => (
              <div key={group.label}>
                <TakHeading label={group.label} count={group.items.length} />
                <div className="space-y-2">
                  {group.items.map((u) => (
                    <Card key={u.id}>
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="flex w-full items-center justify-between gap-3 text-left"
                      >
                        <span className="truncate font-semibold">{u.name}</span>
                        <span className="shrink-0 text-sm text-ink-soft">
                          {totalDone(u)}× · aanpassen ›
                        </span>
                      </button>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Taken ({tasks.length})</h2>
              <Button variant="secondary" onClick={() => setAdding('task')}>
                + Taak
              </Button>
            </div>
            <p className="mb-2 text-sm text-ink-soft">
              Hogere priority wordt eerst toegewezen.
            </p>
            <div className="space-y-2">
              {tasks.map((t) => (
                <Card key={t.id}>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingTask(t)}
                      className="min-w-0 flex-1 truncate text-left font-semibold"
                    >
                      {t.name} ›
                    </button>
                    <Stepper
                      label={`priority van ${t.name}`}
                      value={t.priority}
                      onChange={(n) => guard(() => repo.setTaskPriority(hid, t.id, n))}
                    />
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}

      {adding && (
        <AddSheet
          kind={adding}
          busy={busy}
          onClose={() => setAdding(null)}
          onAdd={async (name, tak) => {
            await guard(() =>
              adding === 'user' ? repo.addUser(hid, name, tak) : repo.addTask(hid, name, 0),
            )
            setAdding(null)
          }}
        />
      )}

      {editingUser && (
        <EditUserSheet
          user={users.find((u) => u.id === editingUser.id) ?? editingUser}
          tasks={tasks}
          busy={busy}
          onClose={() => setEditingUser(null)}
          onRename={(name) => guard(() => repo.renameUser(hid, editingUser.id, name))}
          onSetCount={(taskName, n) =>
            guard(() => repo.setUserTaskCount(hid, editingUser.id, taskName, n))
          }
          onSetTak={(tak) => guard(() => repo.setUserTak(hid, editingUser.id, tak))}
          onDelete={async () => {
            await guard(() => repo.deleteUser(hid, editingUser.id))
            setEditingUser(null)
          }}
        />
      )}

      {editingTask && (
        <EditTaskSheet
          task={tasks.find((t) => t.id === editingTask.id) ?? editingTask}
          busy={busy}
          onClose={() => setEditingTask(null)}
          onRename={(name) =>
            guard(() => repo.renameTask(hid, editingTask.id, editingTask.name, name))
          }
          onDelete={async () => {
            await guard(() => repo.deleteTask(hid, editingTask.id, editingTask.name))
            setEditingTask(null)
          }}
        />
      )}
    </Screen>
  )
}

const totalDone = (u: User) => Object.values(u.taskCounts).reduce((a, b) => a + b, 0)

function AddSheet({
  kind,
  busy,
  onClose,
  onAdd,
}: {
  kind: 'user' | 'task'
  busy: boolean
  onClose: () => void
  onAdd: (name: string, tak: Tak | null) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [tak, setTak] = useState<Tak | null>(null)

  return (
    <Sheet title={kind === 'user' ? 'Nieuwe user' : 'Nieuwe taak'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) void onAdd(name, tak)
        }}
      >
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Naam"
          className="mb-3 w-full rounded-xl border border-slate-300 px-4 py-3
            outline-none focus:border-accent"
        />
        {kind === 'user' && (
          <>
            <label className="mb-1 block text-sm font-medium text-ink-soft">Tak</label>
            <div className="mb-3">
              <TakPicker value={tak} onChange={setTak} disabled={busy} />
            </div>
          </>
        )}
        <div className="flex gap-2">
          <Button type="button" variant="secondary" full onClick={onClose}>
            Annuleer
          </Button>
          <Button type="submit" full disabled={!name.trim() || busy}>
            Voeg toe
          </Button>
        </div>
      </form>
    </Sheet>
  )
}

function EditUserSheet({
  user,
  tasks,
  busy,
  onClose,
  onRename,
  onSetCount,
  onSetTak,
  onDelete,
}: {
  user: User
  tasks: Task[]
  busy: boolean
  onClose: () => void
  onRename: (name: string) => Promise<void>
  onSetCount: (taskName: string, n: number) => Promise<void>
  onSetTak: (tak: Tak | null) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [name, setName] = useState(user.name)
  const [confirming, setConfirming] = useState(false)

  return (
    <Sheet title={user.name} onClose={onClose}>
      <label className="mb-1 block text-sm font-medium text-ink-soft">Naam</label>
      <div className="mb-4 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3
            outline-none focus:border-accent"
        />
        <Button
          disabled={busy || !name.trim() || name.trim() === user.name}
          onClick={() => void onRename(name)}
        >
          Bewaar
        </Button>
      </div>

      <label className="mb-1 block text-sm font-medium text-ink-soft">Tak</label>
      <div className="mb-4">
        <TakPicker value={user.tak} onChange={(t) => void onSetTak(t)} disabled={busy} />
      </div>

      <p className="mb-1 text-sm font-medium text-ink-soft">Aantal keer gedaan</p>
      <div className="mb-4 max-h-64 space-y-1 overflow-y-auto">
        {tasks.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-2">
            <span className="truncate">{t.name}</span>
            <Stepper
              label={`${t.name} voor ${user.name}`}
              value={user.taskCounts[t.name] ?? 0}
              onChange={(n) => void onSetCount(t.name, n)}
            />
          </div>
        ))}
      </div>

      {confirming ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3">
          <p className="mb-2 text-sm text-red-700">
            {user.name} definitief verwijderen? De tellers gaan mee verloren.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" full onClick={() => setConfirming(false)}>
              Nee
            </Button>
            <Button variant="danger" full disabled={busy} onClick={() => void onDelete()}>
              Verwijder
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" full onClick={() => setConfirming(true)}>
          Verwijder user
        </Button>
      )}
    </Sheet>
  )
}

function EditTaskSheet({
  task,
  busy,
  onClose,
  onRename,
  onDelete,
}: {
  task: Task
  busy: boolean
  onClose: () => void
  onRename: (name: string) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [name, setName] = useState(task.name)
  const [confirming, setConfirming] = useState(false)

  return (
    <Sheet title={task.name} onClose={onClose}>
      <label className="mb-1 block text-sm font-medium text-ink-soft">Naam</label>
      <div className="mb-2 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3
            outline-none focus:border-accent"
        />
        <Button
          disabled={busy || !name.trim() || name.trim() === task.name}
          onClick={() => void onRename(name)}
        >
          Bewaar
        </Button>
      </div>
      <p className="mb-4 text-sm text-ink-soft">
        Hernoemen houdt de tellers intact: de naam wordt bij elke user meegeschreven.
      </p>

      {confirming ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3">
          <p className="mb-2 text-sm text-red-700">
            Taak {task.name} verwijderen? De tellers ervan verdwijnen bij alle users.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" full onClick={() => setConfirming(false)}>
              Nee
            </Button>
            <Button variant="danger" full disabled={busy} onClick={() => void onDelete()}>
              Verwijder
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" full onClick={() => setConfirming(true)}>
          Verwijder taak
        </Button>
      )}
    </Sheet>
  )
}
