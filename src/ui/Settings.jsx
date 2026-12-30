import Dialog from './Dialog.jsx'

const SWITCHES = [
  ['music', 'Music'],
  ['sound', 'Sound effects'],
  ['marks', 'Chalk crosses where a square can be finished'],
]

export default function Settings({ settings, onChange, onClose, onRestart }) {
  return (
    <Dialog title="Settings" onClose={onClose}>
      {SWITCHES.map(([key, label]) => (
        <label key={key} className="switch">
          <span>{label}</span>
          <input type="checkbox" role="switch" checked={settings[key]} onChange={(e) => onChange({ [key]: e.target.checked })} />
        </label>
      ))}
      <div className="buttons">
        <button className="button primary" onClick={onClose}>Done</button>
        {onRestart && <button className="button" onClick={onRestart}>Start this night over</button>}
      </div>
    </Dialog>
  )
}
