# Interviewer notes: API rate limiter

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 1 million API requests a second at peak, across about 500 API servers.
- 10 million API keys, of which about 200,000 are active in any minute.
- Three regions. A customer's traffic usually lands in one region, but can move during a failover.
- One large customer sends 50,000 requests a second under a negotiated limit.

## Functional scope
- Must have: limit requests per API key, with a different limit for each plan. The default is 100 a second.
- Short bursts above the limit are fine (up to about 2 times for a few seconds, such as a flash sale).
- Some endpoints are far more expensive than others and need their own, lower limit.
- Rejected callers must be told that they were limited and when to try again.
- Limits can be changed without a deploy and take effect within a minute.
- Out of scope unless the candidate insists: network-level DDoS protection, billing for usage.

## Non-functional
- The check may add at most 5 ms at p99.
- Small overshoot is acceptable (about 5%). Rejecting a customer who is under their limit is worse.
- If the limiter's own storage is down, the API must keep serving.

## What a strong candidate tends to ask
- What a limit is keyed on; whether bursts are allowed; how exact the count must be; what happens when the limiter fails.

## If asked for a hint, nudge toward
- What happens when two API servers read the same counter at the same moment.
- What the API should do when the counter store does not answer.
- How they would switch a new limit on without breaking existing customers.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Stripe, "Scaling your API with rate limiters" (token bucket in Redis, four limiter types, fail open, dark launch): https://stripe.com/blog/rate-limiters
- GitHub, "How we scaled the GitHub API with a sharded, replicated rate limiter in Redis" (atomic Lua scripts, wrong answers from lagging replicas): https://github.blog/engineering/infrastructure/how-we-scaled-github-api-sharded-replicated-rate-limiter-redis/
