import { useEffect, useId, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  /** Optional control in the top-left (e.g. Cancel). */
  leading?: ReactNode
  doneLabel?: string
}

/** iOS-style bottom sheet with a grabber, title and Done button. */
export function Sheet({ title, onClose, children, leading, doneLabel = 'Done' }: Props) {
  const titleId = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="sheet-root">
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="sheet-grabber" />
        <header className="sheet-header">
          <div className="sheet-header-side">{leading}</div>
          <h2 id={titleId} className="sheet-title">{title}</h2>
          <div className="sheet-header-side end">
            <button className="text-button bold" onClick={onClose}>{doneLabel}</button>
          </div>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}
