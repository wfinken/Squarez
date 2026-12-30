import { useEffect, useRef } from 'react'

export default function Dialog({ title, button, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <h2>{title}</h2>
      {children}
      <button className="button loud" onClick={onClose}>{button}</button>
    </dialog>
  )
}
