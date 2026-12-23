# System design practice

A local canvas app for practising system design interviews with Claude as the interviewer
and grader. Built to run in the Claude desktop app's Browser pane.

- Draw a design with typed components (service, database, cache, queue, ...).
- The app saves it as `design.json` plus a Mermaid diagram in `sessions/`.
- Copy-prompt buttons start the interview, ask for hints or a deep dive, and request an
  assessment. Claude reads the files and writes back the transcript and assessment.

## Run

```
npm install
npm run dev     # http://localhost:5180
```

In the Claude desktop app, the Browser pane can start it from `.claude/launch.json`.

## The 20 systems

1. URL shortener (warm-up)
2. Chat messaging
3. Ticket booking
4. News feed
5. Ride-hailing
6. Video streaming
7. Collaborative editor
8. AI customer support agent
9. Q&A over company documents
10. Background coding agent
11. API rate limiter (warm-up)
12. Search autocomplete
13. Notification system
14. Web crawler
15. File storage and sync
16. Distributed cache
17. Distributed job scheduler
18. Payment system
19. Ad click aggregator
20. LLM chat service

The URL shortener and systems 11 to 20 have interviewer notes and a rubric; 2 to 10 do not
yet. [docs/problem-research.md](docs/problem-research.md) says why 11 to 20 were chosen.

See `CLAUDE.md` for how the pieces fit together and [the plan](https://claude.ai/artifact/U9uPxaAhGqKA1oWDMfEcB3).
