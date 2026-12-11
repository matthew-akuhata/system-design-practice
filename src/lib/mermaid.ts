import type { Component, ComponentType, Design } from '../schema/design'

const safeId = (id: string) => id.replace(/[^A-Za-z0-9_]/g, '_')
const safeText = (s: string) => s.replace(/["[\]{}()<>|]/g, ' ').trim()

/** Mermaid node shape per component type, so stores and queues read differently at a glance. */
const shape = (type: ComponentType, text: string): string => {
  switch (type) {
    case 'client':
      return `([${text}])`
    case 'database':
    case 'cache':
    case 'blob-store':
    case 'search-index':
    case 'vector-index':
      return `[(${text})]`
    case 'queue':
    case 'stream':
      return `>${text}]`
    case 'llm':
    case 'model-gateway':
      return `{{${text}}}`
    case 'note':
      return `[/${text}/]`
    default:
      return `[${text}]`
  }
}

const nodeText = (c: Component) => safeText(c.tech ? `${c.label} - ${c.tech}` : c.label) || c.id

/** Render the design as a Mermaid flowchart. Solid arrows are sync calls, dotted are async. */
export function toMermaid(design: Design): string {
  const lines = ['flowchart LR']
  for (const c of design.components) {
    lines.push(`  ${safeId(c.id)}${shape(c.type, `"${nodeText(c)}"`)}`)
  }
  for (const e of design.connections) {
    const arrow = e.sync ? '-->' : '-.->'
    const label = e.label ? `|${safeText(e.label)}|` : ''
    lines.push(`  ${safeId(e.from)} ${arrow}${label} ${safeId(e.to)}`)
  }
  return lines.join('\n') + '\n'
}
