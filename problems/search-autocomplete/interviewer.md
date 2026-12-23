# Interviewer notes: Search autocomplete

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 5 billion searches a day, about 58,000 a second on average.
- About 6 suggestion requests per search after the client waits for pauses in typing, so roughly 350,000 a second on average and 700,000 at peak.
- 100 million distinct queries are popular enough to suggest. The average query is 25 characters.
- Very skewed: one- and two-letter prefixes are a large share of requests.

## Functional scope
- Must have: up to 10 suggestions for a prefix, ranked mainly by popularity.
- Suggestions depend on language and country (20 languages).
- A breaking news topic should appear within 10 minutes.
- Offensive or dangerous suggestions must never be shown, and a reported one must be gone within 5 minutes.
- Nice to have: the person's own recent searches first; tolerance of small typos.
- Out of scope unless the candidate insists: the search results themselves.

## Non-functional
- p99 under 100 ms as the user sees it, or suggestions arrive after the next keystroke.
- If suggestions fail, the search box must still work.
- Slightly stale or different results between servers are fine.

## What a strong candidate tends to ask
- How suggestions are ranked; how fresh they must be; whether they are personalised; languages; what must be blocked.

## If asked for a hint, nudge toward
- How much work the server does for the prefix "a", and whether it has to be done per request.
- Whether one pipeline can serve both all-time popularity and this morning's news.
- How a bad suggestion is removed from every cache.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Twitter, "Fast Data in the Era of Big Data" (ten-minute target, why an hourly batch job missed it, in-memory engine plus a slower background model): https://arxiv.org/abs/1210.7350
- Google, "How Google autocomplete predictions work" (language, location, trending interest, removals): https://blog.google/products/search/how-google-autocomplete-predictions-work/
