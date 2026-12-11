import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection as FlowConnection,
  type Edge,
} from '@xyflow/react'
import { ComponentNode, type ComponentNodeType } from './ComponentNode'
import { COMPONENT_TYPES, Design, type ComponentType } from './schema/design'
import { toMermaid } from './lib/mermaid'
import { listDir, onFilesChanged, readFile, writeFile } from './lib/files'
import { assessmentPrompt, deepDivePrompt, hintPrompt, inlineDesignPrompt, startPrompt } from './lib/prompts'
import { isReady, type ProblemInfo } from './problems'

type EdgeData = { sync: boolean }
type DesignEdge = Edge<EdgeData>

const nodeTypes = { component: ComponentNode }

/** The guide's 45-minute framework: step name and cumulative minute it should end by. */
const STEPS: [string, number][] = [
  ['Clarify requirements', 5],
  ['Estimate scale', 8],
  ['Define the API', 11],
  ['Sketch the data model', 15],
  ['High-level design', 23],
  ['Deep dive', 35],
  ['Bottlenecks and trade-offs', 41],
  ['Wrap up', 45],
]

const lines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

const edgeStyle = (sync: boolean) => ({
  markerEnd: { type: MarkerType.ArrowClosed },
  style: sync ? undefined : { strokeDasharray: '6 4' },
  animated: !sync,
})

export function Session({
  problem,
  sessionDir,
  onExit,
}: {
  problem: ProblemInfo
  sessionDir: string
  onExit: () => void
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<ComponentNodeType>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<DesignEdge>([])
  const [functional, setFunctional] = useState('')
  const [nonFunctional, setNonFunctional] = useState('')
  const [outOfScope, setOutOfScope] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [transcript, setTranscript] = useState<string | null>(null)
  const [assessment, setAssessment] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const idCounter = useRef(1)
  const { screenToFlowPosition } = useReactFlow()

  // Clock
  useEffect(() => {
    const started = Date.now()
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
    return () => clearInterval(t)
  }, [])
  const minutes = elapsed / 60
  const stepIndex = STEPS.findIndex(([, end]) => minutes < end)
  const step = stepIndex === -1 ? 'Over time' : STEPS[stepIndex][0]

  // Design document derived from the canvas and panels
  const design: Design = useMemo(
    () =>
      Design.parse({
        schemaVersion: 1,
        problemId: problem.id,
        stage: 'high-level',
        requirements: {
          functional: lines(functional),
          nonFunctional: lines(nonFunctional),
          outOfScope: lines(outOfScope),
        },
        components: nodes.map((n) => ({
          id: n.id,
          type: n.data.type,
          label: n.data.label,
          ...(n.data.tech ? { tech: n.data.tech } : {}),
          ...(n.data.notes ? { notes: n.data.notes } : {}),
        })),
        connections: edges.map((e) => ({
          from: e.source,
          to: e.target,
          ...(typeof e.label === 'string' && e.label ? { label: e.label } : {}),
          sync: e.data?.sync ?? true,
        })),
        layout: Object.fromEntries(
          nodes.map((n) => [n.id, [Math.round(n.position.x), Math.round(n.position.y)]]),
        ),
      }),
    [problem.id, functional, nonFunctional, outOfScope, nodes, edges],
  )
  const designJson = useMemo(() => JSON.stringify(design, null, 2), [design])
  const mermaid = useMemo(() => toMermaid(design), [design])

  // Debounced save to disk so Claude can read the files
  useEffect(() => {
    const t = setTimeout(async () => {
      setSaveState('saving')
      try {
        await writeFile(`${sessionDir}/design.json`, designJson + '\n')
        await writeFile(`${sessionDir}/design.mmd`, mermaid)
        setSaveState('saved')
      } catch {
        setSaveState('error')
      }
    }, 600)
    return () => clearTimeout(t)
  }, [designJson, mermaid, sessionDir])

  // Pick up files Claude writes into the session folder
  useEffect(() => {
    const load = async () => {
      const present = new Set((await listDir(sessionDir)).map((f) => f.name))
      if (present.has('transcript.md')) setTranscript(await readFile(`${sessionDir}/transcript.md`))
      if (present.has('assessment.json')) setAssessment(await readFile(`${sessionDir}/assessment.json`))
    }
    void load()
    return onFilesChanged((path) => {
      if (path.startsWith(sessionDir + '/') && !path.includes('/design.')) void load()
    })
  }, [sessionDir])

  const copy = useCallback(async (label: string, text: string) => {
    await navigator.clipboard.writeText(text)
    setToast(`${label} copied. Paste it into the Claude chat.`)
    setTimeout(() => setToast(null), 2500)
  }, [])

  const addComponent = (type: ComponentType) => {
    const id = `${type}-${idCounter.current++}`
    // Drop new boxes on a loose grid in view so they don't overlap; drag them into place after.
    const n = nodes.length
    const position = screenToFlowPosition({ x: 260 + (n % 4) * 190, y: 160 + Math.floor(n / 4) * 110 })
    setNodes((ns) => [
      ...ns.map((n) => ({ ...n, selected: false })),
      { id, type: 'component', position, selected: true, data: { type, label: '' } },
    ])
  }

  const onConnect = useCallback(
    (c: FlowConnection) =>
      setEdges((es) => addEdge({ ...c, label: '', data: { sync: true }, ...edgeStyle(true) }, es)),
    [setEdges],
  )

  const selectedNode = nodes.find((n) => n.selected)
  const selectedEdge = edges.find((e) => e.selected)

  const updateNode = (id: string, patch: Partial<ComponentNodeType['data']>) =>
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)))
  const updateEdge = (id: string, label: string, sync: boolean) =>
    setEdges((es) =>
      es.map((e) => (e.id === id ? { ...e, label, data: { sync }, ...edgeStyle(sync) } : e)),
    )

  return (
    <div className="session">
      <header className="topbar">
        <button className="link" onClick={onExit}>
          ← All systems
        </button>
        <div className="prompt">
          <strong>{problem.title}</strong>
          <span>{problem.prompt}</span>
        </div>
        <div className="clock" title="Suggested step from the 45-minute framework">
          <span className={minutes > 45 ? 'over' : ''}>
            {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
          </span>
          <small>{step}</small>
        </div>
        <div className="actions">
          <button onClick={() => copy('Start prompt', startPrompt(problem, sessionDir))}>Copy start prompt</button>
          <button onClick={() => copy('Hint prompt', hintPrompt(sessionDir))}>Ask for a hint</button>
          <button onClick={() => copy('Deep dive prompt', deepDivePrompt(sessionDir))}>Ask for a deep dive</button>
          <button className="primary" onClick={() => copy('Assessment prompt', assessmentPrompt(problem, sessionDir))}>
            Copy assessment prompt
          </button>
        </div>
      </header>

      {!isReady(problem.id) && (
        <div className="warn">
          problems/{problem.id}/ has no interviewer content yet, so Claude will improvise the hidden facts.
        </div>
      )}

      <div className="body">
        <aside className="palette">
          <h3>Components</h3>
          {COMPONENT_TYPES.map((t) => (
            <button key={t} className={`pal pal-${t}`} onClick={() => addComponent(t)}>
              {t}
            </button>
          ))}
        </aside>

        <section className="canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          >
            <Background />
            <Controls />
          </ReactFlow>
        </section>

        <aside className="side">
          {selectedNode ? (
            <div className="panel">
              <h3>Component</h3>
              <label>
                Type
                <select
                  value={selectedNode.data.type}
                  onChange={(e) => updateNode(selectedNode.id, { type: e.target.value as ComponentType })}
                >
                  {COMPONENT_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Label
                <input
                  autoFocus
                  value={selectedNode.data.label}
                  onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                />
              </label>
              <label>
                Technology
                <input
                  placeholder="e.g. Postgres, Redis, Kafka"
                  value={selectedNode.data.tech ?? ''}
                  onChange={(e) => updateNode(selectedNode.id, { tech: e.target.value })}
                />
              </label>
              <label>
                Notes
                <textarea
                  rows={4}
                  placeholder="Why it is here, partition key, scaling..."
                  value={selectedNode.data.notes ?? ''}
                  onChange={(e) => updateNode(selectedNode.id, { notes: e.target.value })}
                />
              </label>
            </div>
          ) : selectedEdge ? (
            <div className="panel">
              <h3>Connection</h3>
              <label>
                What flows
                <input
                  autoFocus
                  placeholder="e.g. POST /links, click event"
                  value={typeof selectedEdge.label === 'string' ? selectedEdge.label : ''}
                  onChange={(e) => updateEdge(selectedEdge.id, e.target.value, selectedEdge.data?.sync ?? true)}
                />
              </label>
              <label className="row">
                <input
                  type="checkbox"
                  checked={!(selectedEdge.data?.sync ?? true)}
                  onChange={(e) =>
                    updateEdge(
                      selectedEdge.id,
                      typeof selectedEdge.label === 'string' ? selectedEdge.label : '',
                      !e.target.checked,
                    )
                  }
                />
                Asynchronous (queue or event)
              </label>
            </div>
          ) : (
            <div className="panel">
              <h3>Requirements</h3>
              <p className="muted small">One per line. Select a box or arrow on the canvas to edit it.</p>
              <label>
                Functional
                <textarea rows={4} value={functional} onChange={(e) => setFunctional(e.target.value)} />
              </label>
              <label>
                Non-functional
                <textarea rows={4} value={nonFunctional} onChange={(e) => setNonFunctional(e.target.value)} />
              </label>
              <label>
                Out of scope
                <textarea rows={3} value={outOfScope} onChange={(e) => setOutOfScope(e.target.value)} />
              </label>
            </div>
          )}

          <details className="panel" open={!!assessment}>
            <summary>Assessment {assessment ? '' : '(not yet)'}</summary>
            {assessment && <pre>{assessment}</pre>}
          </details>

          <details className="panel">
            <summary>Transcript {transcript ? '' : '(empty)'}</summary>
            {transcript && <pre>{transcript}</pre>}
          </details>

          <details className="panel" id="for-claude">
            <summary>For Claude</summary>
            <p className="muted small">
              Saved to {sessionDir}/ ({saveState}).{' '}
              <button className="link" onClick={() => copy('Design', inlineDesignPrompt(mermaid, designJson))}>
                Copy design for a chat without folder access
              </button>
            </p>
            <pre data-for-claude="mermaid">{mermaid}</pre>
            <pre data-for-claude="json">{designJson}</pre>
          </details>
        </aside>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
