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
 * The practice systems. Per-problem content (interviewer facts, rubric, example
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
  {
    id: 'rate-limiter',
    title: 'API rate limiter',
    level: 'Warm-up',
    prompt:
      "Design a rate limiter for a public API like Stripe's or GitHub's that stops any one customer from overwhelming the service.",
    concepts: 'Token bucket, shared counters, atomicity, fail open vs closed, multi-region',
    source: 'Research, December 2026',
  },
  {
    id: 'search-autocomplete',
    title: 'Search autocomplete',
    level: 'Medium',
    prompt:
      'Design the suggestions that appear under a search box as someone types, like Google or Amazon search.',
    concepts: 'Prefix index, precomputed top-k, layered caching, trending freshness, content filtering',
    source: 'Research, December 2026',
  },
  {
    id: 'notification-system',
    title: 'Notification system',
    level: 'Medium',
    prompt:
      'Design a service that sends push, email and SMS notifications to users on behalf of many internal teams.',
    concepts: 'Fan-out, priority queues, deduplication, provider limits, user preferences',
    source: 'Research, December 2026',
  },
  {
    id: 'web-crawler',
    title: 'Web crawler',
    level: 'Medium',
    prompt: 'Design a web crawler that downloads billions of pages to build a search index.',
    concepts: 'URL frontier, politeness, deduplication, crawler traps, recrawl scheduling',
    source: 'Research, December 2026',
  },
  {
    id: 'file-sync',
    title: 'File storage and sync',
    level: 'Medium',
    prompt:
      "Design a file storage service like Dropbox or Google Drive that keeps a person's files in sync across their devices.",
    concepts: 'Chunking, content hashing, metadata vs blocks, change notification, conflicts',
    source: 'Research, December 2026',
  },
  {
    id: 'distributed-cache',
    title: 'Distributed cache',
    level: 'Medium',
    prompt:
      'Design a distributed in-memory cache like Memcached or Redis Cluster that many services share.',
    concepts: 'Consistent hashing, eviction, replication, hot keys, stampedes, invalidation',
    source: 'Research, December 2026',
  },
  {
    id: 'job-scheduler',
    title: 'Distributed job scheduler',
    level: 'Medium',
    prompt:
      'Design a service that runs jobs at a set time or on a repeating schedule, like a company-wide cron.',
    concepts: 'Due-job index, leases, at-least-once execution, idempotency, load spikes',
    source: 'Research, December 2026',
  },
  {
    id: 'payment-system',
    title: 'Payment system',
    level: 'Hard',
    prompt:
      'Design a payment system like Stripe that lets online merchants charge customers and receive payouts.',
    concepts: 'Idempotency, state machines, double-entry ledger, webhooks, reconciliation',
    source: 'Research, December 2026',
  },
  {
    id: 'ad-click-aggregator',
    title: 'Ad click aggregator',
    level: 'Hard',
    prompt:
      'Design a system that counts clicks on ads and shows advertisers near real-time reports.',
    concepts: 'Stream processing, windowing, deduplication, late events, reconciliation, OLAP',
    source: 'Research, December 2026',
  },
  {
    id: 'llm-chat-service',
    title: 'LLM chat service',
    level: 'Hard',
    prompt:
      'Design a consumer AI chat service like ChatGPT or Claude, including how the models are served.',
    concepts: 'Token streaming, GPU scheduling, batching, prefix caching, context limits, cost control',
    source: 'Research, December 2026',
  },
]

/** Problems whose content folder exists (problems/<id>/interviewer.md). */
const ready = import.meta.glob('/problems/*/interviewer.md', { query: '?raw', import: 'default' })
export const isReady = (id: string) => `/problems/${id}/interviewer.md` in ready
