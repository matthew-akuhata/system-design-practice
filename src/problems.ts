export type Level = 'Warm-up' | 'Medium' | 'Hard'

export const LEVEL_COLOR: Record<Level, 'green' | 'amber' | 'tomato'> = {
  'Warm-up': 'green',
  Medium: 'amber',
  Hard: 'tomato',
}

export interface ProblemInfo {
  id: string
  title: string
  level: Level
  prompt: string
  concepts: string
  source: string
}

/**
 * The 10 practice systems. Per-problem content (interviewer facts, rubric, example
 * solution) lives in problems/<id>/; a problem is playable once that folder exists.
 */
export const PROBLEMS: ProblemInfo[] = [
  {
    id: 'url-shortener',
    title: 'URL shortener',
    level: 'Warm-up',
    prompt: 'Design a service like bit.ly that turns long URLs into short links and redirects visitors.',
    concepts: 'ID generation, key-value store, caching, read-heavy scaling, analytics',
    source: 'New',
  },
  {
    id: 'chat-messaging',
    title: 'Chat messaging',
    level: 'Medium',
    prompt: 'Design a chat application like WhatsApp or Slack.',
    concepts: 'WebSockets, stateful tier, ordering, fan-out, offline delivery, presence',
    source: 'Guide, Design 1',
  },
  {
    id: 'ticket-booking',
    title: 'Ticket booking',
    level: 'Medium',
    prompt:
      'Design a ticket booking system like Ticketmaster. People browse events, pick seats and pay. Popular events sell out in minutes.',
    concepts: 'Contention, seat holds, idempotent payments, queues for on-sale spikes',
    source: 'Guide, Design 4',
  },
  {
    id: 'news-feed',
    title: 'News feed',
    level: 'Medium',
    prompt: 'Design the home timeline for a social network like Twitter or X.',
    concepts: 'Fan-out on write vs read, celebrity problem, ranking, timeline cache',
    source: 'New',
  },
  {
    id: 'ride-hailing',
    title: 'Ride-hailing',
    level: 'Hard',
    prompt: 'Design a ride-hailing service like Uber that matches riders with nearby drivers.',
    concepts: 'Geospatial index, high-rate location updates, matching, trip state',
    source: 'New',
  },
  {
    id: 'video-streaming',
    title: 'Video streaming',
    level: 'Hard',
    prompt: 'Design a video platform like YouTube where people upload and watch videos.',
    concepts: 'Blob storage, transcoding pipeline, CDN, adaptive bitrate, view counts',
    source: 'New',
  },
  {
    id: 'collaborative-editor',
    title: 'Collaborative editor',
    level: 'Hard',
    prompt: 'Design a collaborative document editor like Google Docs.',
    concepts: 'OT vs CRDT, real-time sync, versioning, presence, offline edits',
    source: 'New',
  },
  {
    id: 'ai-support-agent',
    title: 'AI customer support agent',
    level: 'Medium',
    prompt: 'Design an AI agent that handles customer support for an online retailer.',
    concepts: 'Agent loop, tools, retrieval, guardrails, human handoff, evaluation',
    source: 'Guide, Design 2',
  },
  {
    id: 'company-docs-qa',
    title: 'Q&A over company documents',
    level: 'Medium',
    prompt: "Design a system that answers employee questions using the company's internal documents.",
    concepts: 'Ingestion, chunking, hybrid search, per-document permissions, retrieval evals',
    source: 'Guide, other prompts table',
  },
  {
    id: 'coding-agent',
    title: 'Background coding agent',
    level: 'Hard',
    prompt:
      "Design a coding agent platform like Cursor's background agents or Claude Code running in the cloud. A developer assigns a task; the agent works on the repository on its own and opens a pull request.",
    concepts: 'Sandboxes, long-running durable runs, cost control, prompt injection',
    source: 'Guide, Design 3',
  },
]

/** Problems whose content folder exists (problems/<id>/interviewer.md). */
const ready = import.meta.glob('/problems/*/interviewer.md', { query: '?raw', import: 'default' })
export const isReady = (id: string) => `/problems/${id}/interviewer.md` in ready
