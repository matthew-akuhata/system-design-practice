import type { ProblemInfo } from '../problems'

/**
 * Copyable prompts for the Claude chat. They stay short on purpose: the rules live in
 * CLAUDE.md and problems/<id>/, so each prompt only says which role and which files.
 */

export const startPrompt = (p: ProblemInfo, sessionDir: string) =>
  `Let's run a system design mock interview. Act as the interviewer described in CLAUDE.md.

Problem: ${p.title} (problems/${p.id}/)
Session folder: ${sessionDir}/

Read CLAUDE.md and problems/${p.id}/interviewer.md, give me the prompt, then wait for my clarifying questions. Log each exchange to ${sessionDir}/transcript.md.`

export const hintPrompt = (sessionDir: string) =>
  `Hint, please. Read ${sessionDir}/design.json and design.mmd and give me one nudge toward the biggest gap, phrased as a question, without naming the answer. Log it in transcript.md as a hint.`

export const deepDivePrompt = (sessionDir: string) =>
  `I'm ready for the deep dive. Read ${sessionDir}/design.json and design.mmd, pick the two or three components that matter most or look weakest, and question me on them one at a time like a senior interviewer.`

export const assessmentPrompt = (p: ProblemInfo, sessionDir: string) =>
  `I'm done. Assess my design as described in CLAUDE.md.

Read ${sessionDir}/design.json, ${sessionDir}/transcript.md and problems/${p.id}/rubric.json. Write ${sessionDir}/assessment.json in the schema from CLAUDE.md, then give me a short spoken-style debrief here.`

export const inlineDesignPrompt = (mermaid: string, json: string) =>
  `Here is my current system design.

\`\`\`mermaid
${mermaid}\`\`\`

\`\`\`json
${json}
\`\`\``
