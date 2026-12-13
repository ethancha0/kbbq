import { useState } from 'react'
import type { Person } from '../lib/calc'
import { Sheet } from './Sheet'

interface Props {
  person: Person
  canRemove: boolean
  onRename: (name: string) => void
  onRemove: () => void
  onClose: () => void
}

export function PersonSheet({ person, canRemove, onRename, onRemove, onClose }: Props) {
  const [name, setName] = useState(person.name)

  const save = () => {
    onRename(name)
    onClose()
  }

  return (
    <Sheet
      title="Edit Person"
      onClose={save}
      leading={<button className="text-button" onClick={onClose}>Cancel</button>}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <ul className="group">
          <li className="row">
            <label className="row-title" htmlFor="person-name">Name</label>
            <input
              id="person-name"
              className="row-input"
              value={name}
              maxLength={20}
              autoFocus
              autoComplete="off"
              enterKeyHint="done"
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setName(e.target.value)}
            />
          </li>
        </ul>
      </form>
      {canRemove && (
        <ul className="group">
          <li className="row">
            <button
              className="row-button destructive"
              onClick={() => {
                if (confirm(`Remove ${person.name} and their pieces?`)) {
                  onRemove()
                  onClose()
                }
              }}
            >
              Remove {person.name}
            </button>
          </li>
        </ul>
      )}
    </Sheet>
  )
}
