# Interviewer notes: URL shortener

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 100 million new short links a month.
- Reads to writes about 10 to 1, so roughly 1 billion redirects a month on average.
- Traffic is spiky: a link shared by a celebrity can get 50,000 redirects a second for a few minutes.
- Global users; most traffic from North America and Europe.

## Functional scope
- Must have: create a short link from a long URL; redirect a short link to the long URL.
- Nice to have: custom aliases (for example /launch-2026), link expiry set by the user.
- Analytics: total click count per link is required; per-country breakdown is a nice-to-have.
  Counts may lag by a few minutes.
- Out of scope unless the candidate insists: user accounts beyond an API key, link editing, QR codes.

## Non-functional
- Redirect latency: p99 under 50 ms at the edge region.
- Availability: redirects must keep working even if link creation is down (99.99% for redirects).
- Links are kept for 5 years by default.
- Short codes should not be easy to enumerate (sequential codes are a concern for privacy).
- The same long URL submitted twice may get two different codes; that is fine.

## What a strong candidate tends to ask
- Scale and read/write ratio; retention; custom aliases; analytics freshness; 301 versus 302.

## If asked for a hint, nudge toward
- Separating the redirect read path from the write path.
- How codes are generated without collisions across many servers.
- Caching hot links, and what happens to analytics on a cache hit.
