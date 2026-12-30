import { useEffect, useRef } from 'react'

export default function Dialog({ title, onClose, children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    // Start at the title, not at the first button, which may be off the screen.
    dialog.focus()
    dialog.scrollTop = 0
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className={`dialog ${className}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose?.()
      }}
      onClick={(e) => e.target === ref.current && onClose?.()}
    >
      <div className="dialog-body">
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
