import {
  Plug,
  Boxes,
  Cloud,
  Cog,
  Container,
  Database,
  Globe,
  HardDrive,
  Layers,
  ListOrdered,
  Monitor,
  Network,
  Route,
  Search,
  Server,
  Sparkles,
  StickyNote,
  Timer,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentType } from '../schema/design'

export type Category = 'edge' | 'compute' | 'data' | 'messaging' | 'ai' | 'other'

/** Display metadata for each component type. Colours are Radix Themes colour scale names. */
export const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: 'edge', label: 'Clients and edge', color: 'blue' },
  { id: 'compute', label: 'Compute', color: 'iris' },
  { id: 'data', label: 'Storage', color: 'teal' },
  { id: 'messaging', label: 'Messaging', color: 'amber' },
  { id: 'ai', label: 'AI', color: 'plum' },
  { id: 'other', label: 'Other', color: 'gray' },
]

export const CATALOG: Record<ComponentType, { label: string; category: Category; icon: LucideIcon }> = {
  client: { label: 'Client', category: 'edge', icon: Monitor },
  dns: { label: 'DNS', category: 'edge', icon: Globe },
  cdn: { label: 'CDN', category: 'edge', icon: Cloud },
  'load-balancer': { label: 'Load balancer', category: 'edge', icon: Network },
  'api-gateway': { label: 'API gateway', category: 'edge', icon: Route },
  service: { label: 'Service', category: 'compute', icon: Server },
  worker: { label: 'Worker', category: 'compute', icon: Cog },
  scheduler: { label: 'Scheduler', category: 'compute', icon: Timer },
  sandbox: { label: 'Sandbox', category: 'compute', icon: Container },
  database: { label: 'Database', category: 'data', icon: Database },
  cache: { label: 'Cache', category: 'data', icon: Zap },
  'blob-store': { label: 'Blob store', category: 'data', icon: HardDrive },
  'search-index': { label: 'Search index', category: 'data', icon: Search },
  'vector-index': { label: 'Vector index', category: 'data', icon: Layers },
  queue: { label: 'Queue', category: 'messaging', icon: ListOrdered },
  stream: { label: 'Stream', category: 'messaging', icon: Waves },
  'model-gateway': { label: 'Model gateway', category: 'ai', icon: Boxes },
  llm: { label: 'LLM', category: 'ai', icon: Sparkles },
  'external-api': { label: 'External API', category: 'other', icon: Plug },
  note: { label: 'Note', category: 'other', icon: StickyNote },
}

export const colorOf = (type: ComponentType) =>
  CATEGORIES.find((c) => c.id === CATALOG[type].category)!.color
