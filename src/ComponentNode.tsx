import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import type { ComponentType } from './schema/design'
import { CATALOG, colorOf } from './lib/catalog'

export type ComponentNodeData = { type: ComponentType; label: string; tech?: string; notes?: string }
export type ComponentNodeType = Node<ComponentNodeData, 'component'>

export function ComponentNode({ data, selected }: NodeProps<ComponentNodeType>) {
  const meta = CATALOG[data.type]
  const Icon = meta.icon
  const color = colorOf(data.type)
  return (
    <div
      className={`cnode cnode-${meta.category}${selected ? ' selected' : ''}`}
      style={{ ['--c' as string]: `var(--${color}-9)`, ['--c-soft' as string]: `var(--${color}-a3)` }}
    >
      <Handle type="target" position={Position.Left} />
      <span className="cnode-icon">
        <Icon size={16} strokeWidth={2} />
      </span>
      <span className="cnode-text">
        <span className="cnode-type">{meta.label}</span>
        <span className={`cnode-label${data.label ? '' : ' empty'}`}>{data.label || 'Untitled'}</span>
        {data.tech && <span className="cnode-tech">{data.tech}</span>}
      </span>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
