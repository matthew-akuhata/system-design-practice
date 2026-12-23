# Interviewer notes: Distributed job scheduler

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 20 million schedules registered. 100 million runs a day, about 1,200 a second on average.
- Very spiky: 2 million runs are due in the minute after midnight UTC, about 33,000 a second.
- Most runs take a few seconds. The longest take 6 hours.
- 200 teams share the service.

## Functional scope
- Must have: run once at a time, or repeat on a cron expression; cancel; pause; see the status and history of runs.
- A job is a container image or an HTTP call, with parameters. The scheduler does not look inside it.
- Retries with backoff, set by the job's owner.
- A schedule may say what to do if runs were missed during an outage: skip them, or run once to catch up.
- History is kept for 90 days.
- Out of scope unless the candidate insists: jobs that depend on other jobs.

## Non-functional
- 99% of runs start within 10 seconds of their time on a normal minute. During the midnight spike, high-priority jobs keep that target and others may wait up to 5 minutes.
- A due run must never be silently lost.
- Running twice is tolerable if it is rare and the job can detect it. Some teams (payroll, newsletters) would rather skip than run twice.
- One team's million jobs must not delay everyone else.

## What a strong candidate tends to ask
- Start-time accuracy; run lengths; missed and duplicate runs; retries; isolation between teams.

## If asked for a hint, nudge toward
- How the service finds the jobs due now without reading 20 million rows.
- How it tells a slow worker from a dead one.
- What a scheduler that takes over can know about a run its predecessor was starting.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Google SRE book, "Distributed periodic scheduling with cron" (skipping is usually safer than running twice, recording each launch, names that include the scheduled time, spreading midnight load): https://sre.google/sre-book/distributed-periodic-scheduling/
- Amazon SQS visibility timeout (12-hour maximum, extending it with heartbeats, at-least-once delivery): https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html
