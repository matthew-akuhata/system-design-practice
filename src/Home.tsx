import { PROBLEMS, isReady, type ProblemInfo } from './problems'

export function Home({ onStart }: { onStart: (p: ProblemInfo) => void }) {
  return (
    <main className="home">
      <h1>System design practice</h1>
      <p className="muted">
        Pick a system. The app holds the canvas and the clock; Claude in the chat is the interviewer and grader.
      </p>
      <div className="grid">
        {PROBLEMS.map((p, i) => (
          <button key={p.id} className="card" onClick={() => onStart(p)}>
            <div className="card-head">
              <span className="num">{i + 1}</span>
              <span className={`level level-${p.level.toLowerCase()}`}>{p.level}</span>
            </div>
            <h2>{p.title}</h2>
            <p>{p.prompt}</p>
            <p className="muted small">{p.concepts}</p>
            {!isReady(p.id) && <p className="badge">Interviewer content not written yet</p>}
          </button>
        ))}
      </div>
    </main>
  )
}
