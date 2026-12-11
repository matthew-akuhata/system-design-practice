import { z } from 'zod'

/** The fixed component palette. Grading relies on these types, so keep the list closed. */
export const COMPONENT_TYPES = [
  'client',
  'dns',
  'cdn',
  'load-balancer',
  'api-gateway',
  'service',
  'worker',
  'database',
  'cache',
  'queue',
  'stream',
  'blob-store',
  'search-index',
  'vector-index',
  'model-gateway',
  'llm',
  'sandbox',
  'scheduler',
  'external-api',
  'note',
] as const

export const ComponentType = z.enum(COMPONENT_TYPES)
export type ComponentType = z.infer<typeof ComponentType>

export const STAGES = [
  'requirements',
  'estimates',
  'api',
  'data-model',
  'high-level',
  'deep-dive',
  'tradeoffs',
  'wrap-up',
] as const

export const Component = z.object({
  id: z.string().min(1),
  type: ComponentType,
  label: z.string(),
  tech: z.string().optional(),
  notes: z.string().optional(),
})
export type Component = z.infer<typeof Component>

export const Connection = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  /** true = synchronous call (solid arrow); false = async message (dotted arrow). */
  sync: z.boolean().default(true),
})
export type Connection = z.infer<typeof Connection>

export const Design = z.object({
  schemaVersion: z.literal(1),
  problemId: z.string(),
  stage: z.enum(STAGES).default('requirements'),
  requirements: z
    .object({
      functional: z.array(z.string()).default([]),
      nonFunctional: z.array(z.string()).default([]),
      outOfScope: z.array(z.string()).default([]),
    })
    .default({ functional: [], nonFunctional: [], outOfScope: [] }),
  estimates: z
    .array(z.object({ label: z.string(), value: z.string(), working: z.string().optional() }))
    .default([]),
  api: z
    .array(
      z.object({
        method: z.string(),
        path: z.string(),
        in: z.string().optional(),
        out: z.string().optional(),
      }),
    )
    .default([]),
  dataModel: z
    .array(
      z.object({
        entity: z.string(),
        key: z.string(),
        fields: z.array(z.string()).default([]),
        access: z.string().optional(),
      }),
    )
    .default([]),
  components: z.array(Component).default([]),
  connections: z.array(Connection).default([]),
  tradeoffs: z
    .array(z.object({ choice: z.string(), alternative: z.string(), gaveUp: z.string() }))
    .default([]),
  /** Canvas positions by component id. Optional: auto layout fills gaps. Claude can ignore it. */
  layout: z.record(z.string(), z.tuple([z.number(), z.number()])).default({}),
})
export type Design = z.infer<typeof Design>

export const emptyDesign = (problemId: string): Design => Design.parse({ schemaVersion: 1, problemId })
