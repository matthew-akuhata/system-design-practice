import { useState } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { Home } from './Home'
import { Session } from './Session'
import type { ProblemInfo } from './problems'

export default function App() {
  const [active, setActive] = useState<{ problem: ProblemInfo; sessionDir: string } | null>(null)

  if (!active) {
    return (
      <Home
        onStart={(problem) => {
          const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
          setActive({ problem, sessionDir: `sessions/${problem.id}/${stamp}` })
        }}
      />
    )
  }
  return (
    <ReactFlowProvider>
      <Session problem={active.problem} sessionDir={active.sessionDir} onExit={() => setActive(null)} />
    </ReactFlowProvider>
  )
}
