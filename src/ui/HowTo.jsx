import { Dancer } from '../art/Dancer.jsx'
import { Musician } from '../art/Musician.jsx'
import Dialog from './Dialog.jsx'

function Example({ dancers, line, size = 4 }) {
  return (
    <div className="example" style={{ '--n': size }} aria-hidden="true">
      {dancers.map(([x, y, outfit]) => (
        <div key={`${x}${y}`} className="spot" style={{ '--x': x, '--y': y }}><Dancer outfit={outfit} happy={outfit === 0} /></div>
      ))}
      <svg viewBox={`0 0 ${size} ${size}`}><polygon className="rope" points={line} /></svg>
    </div>
  )
}

export default function HowTo({ onClose }) {
  return (
    <Dialog title="How to play" onClose={onClose} className="wide">
      <div className="lessons">
        <section>
          <Example dancers={[[0, 0, 0], [3, 0, 0], [3, 3, 0], [0, 3, 0], [1, 2, 1]]} line=".5,.5 3.5,.5 3.5,3.5 .5,3.5" />
          <h3>Make squares</h3>
          <p>Put four matching dancers at the corners of a square. They dance, earn applause and leave the floor.</p>
        </section>
        <section>
          <Example dancers={[[1, 0, 0], [3, 1, 0], [2, 3, 0], [0, 2, 0], [0, 0, 2]]} line="1.5,.5 3.5,1.5 2.5,3.5 .5,2.5" />
          <h3>Any size, any tilt</h3>
          <p>Bigger squares earn far more. Chalk crosses show where your chosen dancer would finish one.</p>
        </section>
        <section>
          <div className="example band-example" aria-hidden="true"><Musician id="goose" plays="fiddle" /><Musician id="cow" plays="cowbell" /></div>
          <h3>Build a band</h3>
          <p>Reach the applause target before your calls run out, then hire a musician who changes the rules.</p>
        </section>
      </div>
      <ul className="notes">
        <li><b>Cheer</b> multiplies your points. Finish several squares at once, or finish squares on calls in a row, to raise it.</li>
        <li><b>The Mayor</b>, in the top hat, matches any outfit.</li>
        <li><b>Do-si-do</b> swaps two dancers already on the floor. You get one each dance, and it doesn’t use a call.</li>
        <li><b>The floor stays as it is</b> between dances, so squares you’re building carry on. So do up to five spare calls.</li>
        <li><b>Every third dance</b> has a twist, such as a cow on the loose.</li>
      </ul>
      <p className="keys">On a keyboard: arrow keys to move, Enter to place, 1 to 4 to choose a dancer, D to do-si-do.</p>
      <button className="button primary" onClick={onClose}>Got it</button>
    </Dialog>
  )
}
