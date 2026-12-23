# Interviewer notes: Distributed cache

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 10 million operations a second at peak, about 30 reads for every write.
- 10 billion items of about 1 KB each, so 10 TB before copies and overhead.
- Assume a node has about 100 GB of usable memory and handles about 250,000 operations a second.
- The hottest single key can reach 500,000 reads a second.

## Functional scope
- Must have: get, set with an expiry, delete.
- Values up to 1 MB. Keys up to 250 bytes.
- It sits in front of databases that remain the source of truth.
- About 50 internal services share it. One team's traffic should not evict everyone else's data.
- Nice to have: atomic increment, compare-and-set, fetching many keys at once.
- Out of scope unless the candidate insists: queries, transactions, durable storage.

## Non-functional
- p99 under 2 ms within a region.
- Losing a node may lose its cached data, but must not take down the database behind it.
- A few seconds of stale data is acceptable. Data that stays stale until it expires is not.
- Nodes can be added or removed without a large drop in the hit rate.

## What a strong candidate tends to ask
- Read/write ratio; item size; whether data may be lost; how stale is acceptable; multi-tenancy.

## If asked for a hint, nudge toward
- How many keys move when one node is added.
- What the database sees in the second after a popular item expires.
- How a slow reader could put an old value back after a write.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Facebook, "Scaling Memcache at Facebook" (a lease per key at most every 10 seconds cut peak database queries from 17,000 to 1,300 a second for stampede-prone keys; about 1% spare "gutter" servers absorb node failures; delete instead of update): https://pdos.csail.mit.edu/6.824/papers/memcache-fb.pdf
- MIT 6.824 notes on the same paper (why late writes leave stale values): https://pdos.csail.mit.edu/6.824/papers/memcache-faq.txt
