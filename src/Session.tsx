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
import { CATALOG, CATEGORIES } from './lib/catalog'
import { toMermaid } from './lib/mermaid'
import { listDir, onFilesChanged, readFile, writeFile } from './lib/files'
import { assessmentPrompt, deepDivePrompt, hintPrompt, inlineDesignPrompt, startPrompt } from './lib/prompts'
import { LEVEL_COLOR, isReady, type ProblemInfo } from './problems'
import {
  Badge,
  Box,
  Button,
  Callout,
  Checkbox,
  Code,
  Flex,
  Heading,
  IconButton,
  ScrollArea,
  Select,
  Separator,
  Tabs,
  Text,
  TextArea,
  TextField,
  Tooltip,
  useThemeContext,
} from '@radix-ui/themes'
import { ArrowLeft, Check, ClipboardCheck, Copy, Lightbulb, Microscope, Play, TriangleAlert } from 'lucide-react'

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
  const [tab, setTab] = useState('details')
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
  const stepEnd = stepIndex === -1 ? 45 : STEPS[stepIndex][1]
  const isDark = useThemeContext().appearance === 'dark'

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

  const fieldLabel = (text: string) => (
    <Text as="div" size="1" weight="medium" color="gray" mb="1">
      {text}
    </Text>
  )

  return (
    <Flex direction="column" className="session">
      <Flex align="center" gap="4" px="4" py="3" className="topbar">
        <Tooltip content="All systems">
          <IconButton variant="ghost" color="gray" onClick={onExit} aria-label="All systems">
            <ArrowLeft size={18} />
          </IconButton>
        </Tooltip>
        <Box flexGrow="1" minWidth="0">
          <Flex align="center" gap="2">
            <Heading size="3" truncate>
              {problem.title}
            </Heading>
            <Badge color={LEVEL_COLOR[problem.level]} variant="soft" radius="full" size="1">
              {problem.level}
            </Badge>
          </Flex>
          <Text as="p" size="2" color="gray" truncate>
            {problem.prompt}
          </Text>
        </Box>

        <Flex direction="column" align="end" gap="1" className="clock">
          <Text size="5" weight="bold" className="mono" color={minutes > 45 ? 'red' : undefined}>
            {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
          </Text>
          <Text size="1" color="gray">
            {step}
            {stepIndex !== -1 && ` · by ${stepEnd} min`}
          </Text>
          <div className="steps" aria-hidden>
            {STEPS.map(([name], i) => (
              <span key={name} className={i < stepIndex || stepIndex === -1 ? 'done' : i === stepIndex ? 'now' : ''} />
            ))}
          </div>
        </Flex>

        <Separator orientation="vertical" size="2" />

        <Flex gap="2">
          <Button variant="soft" onClick={() => copy('Start prompt', startPrompt(problem, sessionDir))}>
            <Play size={15} /> Start
          </Button>
          <Button variant="soft" color="gray" onClick={() => copy('Hint prompt', hintPrompt(sessionDir))}>
            <Lightbulb size={15} /> Hint
          </Button>
          <Button variant="soft" color="gray" onClick={() => copy('Deep dive prompt', deepDivePrompt(sessionDir))}>
            <Microscope size={15} /> Deep dive
          </Button>
          <Button onClick={() => copy('Assessment prompt', assessmentPrompt(problem, sessionDir))}>
            <ClipboardCheck size={15} /> Assess
          </Button>
        </Flex>
      </Flex>

      {!isReady(problem.id) && (
        <Callout.Root color="amber" size="1" variant="surface" className="banner">
          <Callout.Icon>
            <TriangleAlert size={14} />
          </Callout.Icon>
          <Callout.Text>
            No interviewer notes for this system yet, so Claude will improvise the hidden facts.
          </Callout.Text>
        </Callout.Root>
      )}

      <Flex flexGrow="1" minHeight="0">
        <ScrollArea type="hover" scrollbars="vertical" className="palette">
          <Box p="3">
            {CATEGORIES.map((cat) => (
              <Box key={cat.id} mb="4">
                <Text as="div" size="1" weight="medium" color="gray" mb="2" className="eyebrow">
                  {cat.label}
                </Text>
                <Flex direction="column" gap="1">
                  {COMPONENT_TYPES.filter((t) => CATALOG[t].category === cat.id).map((t) => {
                    const Icon = CATALOG[t].icon
                    return (
                      <button
                        key={t}
                        className={`pal pal-${t}`}
                        style={{ ['--c' as string]: `var(--${cat.color}-11)`, ['--c-soft' as string]: `var(--${cat.color}-a3)` }}
                        onClick={() => addComponent(t)}
                      >
                        <span className="pal-icon">
                          <Icon size={14} />
                        </span>
                        {CATALOG[t].label}
                      </button>
                    )
                  })}
                </Flex>
              </Box>
            ))}
          </Box>
        </ScrollArea>

        <Box flexGrow="1" minWidth="0" className="canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onSelectionChange={({ nodes: n, edges: e }) => {
              if (n.length || e.length) setTab('details')
            }}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
            forceColorMode={isDark ? 'dark' : 'light'}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={20} size={1.2} />
            <Controls showInteractive={false} />
          </ReactFlow>
          {nodes.length === 0 && (
            <Flex className="empty" direction="column" align="center" gap="1">
              <Text size="3" weight="medium">
                Start with requirements, then add components
              </Text>
              <Text size="2" color="gray">
                Click a component on the left. Drag from a box's right dot to connect it.
              </Text>
            </Flex>
          )}
        </Box>

        <Tabs.Root value={tab} onValueChange={setTab} className="side">
          <Tabs.List size="2" className="side-tabs">
            <Tabs.Trigger value="details">Details</Tabs.Trigger>
            <Tabs.Trigger value="transcript">
              Transcript
            </Tabs.Trigger>
            <Tabs.Trigger value="assessment">
              Grade{assessment && <span className="dot" />}
            </Tabs.Trigger>
            <Tabs.Trigger value="claude">Claude</Tabs.Trigger>
          </Tabs.List>

          <ScrollArea type="hover" scrollbars="vertical" className="side-body">
            <Box p="4">
              <Tabs.Content value="details">
                <Text as="div" size="1" weight="medium" color="gray" mb="3" className="eyebrow">
                  {selectedNode ? 'Component' : selectedEdge ? 'Connection' : 'Requirements'}
                </Text>
                {selectedNode ? (
                  <Flex direction="column" gap="4">
                    <Box>
                      {fieldLabel('Type')}
                      <Select.Root
                        value={selectedNode.data.type}
                        onValueChange={(v) => updateNode(selectedNode.id, { type: v as ComponentType })}
                      >
                        <Select.Trigger style={{ width: '100%' }} />
                        <Select.Content position="popper">
                          {CATEGORIES.map((cat) => (
                            <Select.Group key={cat.id}>
                              <Select.Label>{cat.label}</Select.Label>
                              {COMPONENT_TYPES.filter((t) => CATALOG[t].category === cat.id).map((t) => (
                                <Select.Item key={t} value={t}>
                                  {CATALOG[t].label}
                                </Select.Item>
                              ))}
                            </Select.Group>
                          ))}
                        </Select.Content>
                      </Select.Root>
                    </Box>
                    <Box>
                      {fieldLabel('Label')}
                      <TextField.Root
                        autoFocus
                        placeholder="e.g. Link API"
                        value={selectedNode.data.label}
                        onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                      />
                    </Box>
                    <Box>
                      {fieldLabel('Technology')}
                      <TextField.Root
                        placeholder="e.g. Postgres, Redis, Kafka"
                        value={selectedNode.data.tech ?? ''}
                        onChange={(e) => updateNode(selectedNode.id, { tech: e.target.value })}
                      />
                    </Box>
                    <Box>
                      {fieldLabel('Notes')}
                      <TextArea
                        rows={5}
                        placeholder="Why it's here, partition key, how it scales…"
                        value={selectedNode.data.notes ?? ''}
                        onChange={(e) => updateNode(selectedNode.id, { notes: e.target.value })}
                      />
                    </Box>
                  </Flex>
                ) : selectedEdge ? (
                  <Flex direction="column" gap="4">
                    <Box>
                      {fieldLabel('What flows')}
                      <TextField.Root
                        autoFocus
                        placeholder="e.g. POST /links, click event"
                        value={typeof selectedEdge.label === 'string' ? selectedEdge.label : ''}
                        onChange={(e) => updateEdge(selectedEdge.id, e.target.value, selectedEdge.data?.sync ?? true)}
                      />
                    </Box>
                    <Text as="label" size="2">
                      <Flex gap="2" align="center">
                        <Checkbox
                          checked={!(selectedEdge.data?.sync ?? true)}
                          onCheckedChange={(c) =>
                            updateEdge(
                              selectedEdge.id,
                              typeof selectedEdge.label === 'string' ? selectedEdge.label : '',
                              c !== true,
                            )
                          }
                        />
                        Asynchronous (queue or event)
                      </Flex>
                    </Text>
                  </Flex>
                ) : (
                  <Flex direction="column" gap="4">
                    <Text size="2" color="gray">
                      One per line. Select a box or arrow on the canvas to edit it instead.
                    </Text>
                    <Box>
                      {fieldLabel('Functional')}
                      <TextArea rows={4} placeholder="Create a short link" value={functional} onChange={(e) => setFunctional(e.target.value)} />
                    </Box>
                    <Box>
                      {fieldLabel('Non-functional')}
                      <TextArea rows={4} placeholder="p99 redirect under 50 ms" value={nonFunctional} onChange={(e) => setNonFunctional(e.target.value)} />
                    </Box>
                    <Box>
                      {fieldLabel('Out of scope')}
                      <TextArea rows={3} placeholder="User accounts" value={outOfScope} onChange={(e) => setOutOfScope(e.target.value)} />
                    </Box>
                  </Flex>
                )}
              </Tabs.Content>

              <Tabs.Content value="transcript">
                {transcript ? (
                  <pre className="code">{transcript}</pre>
                ) : (
                  <Text size="2" color="gray">
                    Copy the start prompt into the chat. Claude logs each question and answer here.
                  </Text>
                )}
              </Tabs.Content>

              <Tabs.Content value="assessment">
                {assessment ? (
                  <pre className="code">{assessment}</pre>
                ) : (
                  <Text size="2" color="gray">
                    When you're done, press Assess and paste the prompt. Claude's grade appears here.
                  </Text>
                )}
              </Tabs.Content>

              <Tabs.Content value="claude">
                <Flex direction="column" gap="3">
                  <Flex align="center" gap="2">
                    <Badge color={saveState === 'error' ? 'red' : 'green'} variant="soft">
                      {saveState === 'error' ? 'Not saved' : saveState === 'saving' ? 'Saving…' : 'Saved'}
                    </Badge>
                    <Code size="1" variant="ghost" color="gray" truncate>
                      {sessionDir}/
                    </Code>
                  </Flex>
                  <Button variant="soft" color="gray" onClick={() => copy('Design', inlineDesignPrompt(mermaid, designJson))}>
                    <Copy size={14} /> Copy design as text
                  </Button>
                  <Box>
                    {fieldLabel('design.mmd')}
                    <pre className="code" data-for-claude="mermaid">{mermaid}</pre>
                  </Box>
                  <Box>
                    {fieldLabel('design.json')}
                    <pre className="code" data-for-claude="json">{designJson}</pre>
                  </Box>
                </Flex>
              </Tabs.Content>
            </Box>
          </ScrollArea>
        </Tabs.Root>
      </Flex>

      {toast && (
        <Flex className="toast" align="center" gap="2">
          <Check size={16} />
          <Text size="2">{toast}</Text>
        </Flex>
      )}
    </Flex>
  )
}
