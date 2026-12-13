import type { Person } from '../lib/calc'
import { PlusIcon } from './Icons'

interface Props {
  people: Person[]
  activeId: string
  onSelect: (id: string) => void
  onEdit: (id: string) => void
  onAdd: () => void
}

/** Horizontal row of person chips. Tap to switch; tap the active one to edit. */
export function PeopleBar({ people, activeId, onSelect, onEdit, onAdd }: Props) {
  return (
    <div className="people-bar" role="tablist" aria-label="Who's eating">
      {people.map((p) => {
        const active = p.id === activeId
        return (
          <button
            key={p.id}
            role="tab"
            aria-selected={active}
            className={`chip${active ? ' active' : ''}`}
            onClick={() => (active ? onEdit(p.id) : onSelect(p.id))}
          >
            {p.name}
          </button>
        )
      })}
      <button className="chip add" onClick={onAdd} aria-label="Add person">
        <PlusIcon size={16} />
      </button>
    </div>
  )
}
