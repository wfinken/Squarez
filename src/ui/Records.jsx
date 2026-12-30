import Dialog from './Dialog.jsx'

export default function Records({ records, onClose }) {
  const rows = [
    ['Most applause in a night', records.best],
    ['Most dances cleared', records.furthest],
    ['Best single call', records.bestCall],
    ['Squares danced', records.squares],
    ['Nights out', records.nights],
    ['Full nights, all nine dances', records.wins],
  ]
  return (
    <Dialog title="Records" onClose={onClose}>
      <dl className="records">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value.toLocaleString()}</dd></div>
        ))}
      </dl>
      <button className="button primary" onClick={onClose}>Close</button>
    </Dialog>
  )
}
