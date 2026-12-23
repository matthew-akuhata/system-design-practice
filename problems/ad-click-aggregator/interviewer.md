# Interviewer notes: Ad click aggregator

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 1 billion clicks a day, about 12,000 a second on average and 100,000 a second at peak.
- 10 million active ads from 500,000 advertisers.
- A click event is about 200 bytes, so about 200 GB a day.
- Very skewed: during a major event one ad can receive 20% of all clicks.

## Functional scope
- Must have: record a click and send the user on to the advertiser's page; report clicks per ad per minute over any time range.
- Reports can be filtered by country and device type.
- Advertisers are billed per click from this data.
- Clicks repeated by a double tap or a retry count once. The ad server can attach a unique id to each time an ad is shown.
- Out of scope unless the candidate insists: choosing which ad to show, detecting organised fraud, counting impressions (about 100 times the volume).

## Non-functional
- A click shows in reports within 1 minute. Report queries return in under 1 second at p95.
- The redirect must be fast (p99 under 100 ms) and work even if reporting is down.
- A click must not be lost once received. Dashboards may be slightly off; bills may not.
- 99% of events arrive within a minute. Some from phones arrive up to 24 hours late.
- Raw clicks are kept for 30 days, per-minute totals for 2 years. Bills are finalised a day after the day closes.

## What a strong candidate tends to ask
- Freshness; accuracy for billing versus dashboards; duplicates; late events; query shapes; retention.

## If asked for a hint, nudge toward
- What a one-year report reads if only raw clicks are stored.
- What happens to the totals when the counting job restarts halfway through a minute.
- What happens to the partition that holds the most popular ad.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Uber, "Real-time exactly-once ad event processing" (one-minute windows in Flink, deduplication in keyed state, transactional Kafka writes, record ids for upserts in Pinot): https://www.uber.com/us/en/blog/real-time-exactly-once-ad-event-processing/
