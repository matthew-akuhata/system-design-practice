import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import type { ComponentType } from './schema/design'

export type ComponentNodeData = { type: ComponentType; label: string; tech?: string; notes?: string }
export type ComponentNodeType = Node<ComponentNodeData, 'component'>

export function ComponentNode({ data, selected }: NodeProps<ComponentNodeType>) {
  return (
    <div className={`cnode cnode-${data.type}${selected ? ' selected' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <div className="cnode-type">{data.type}</div>
      <div className="cnode-label">{data.label || 'Untitled'}</div>
      {data.tech && <div className="cnode-tech">{data.tech}</div>}
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
