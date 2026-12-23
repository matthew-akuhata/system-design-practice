# Interviewer notes: Web crawler

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 2 billion pages in each two-week crawl, about 1,650 a second on average.
- About 40 million hosts. Sizes are very uneven: a few hosts have over 10 million pages each.
- The average page is about 185 KB of HTML, or about 44 KB compressed. That is roughly 370 TB raw or 88 TB compressed per crawl.
- Around a third of URLs in a crawl have never been seen before.

## Functional scope
- Must have: start from seed URLs, follow links, store the raw HTML for an indexing team that reads it later.
- HTML only. JavaScript rendering, images and video are out of scope at first.
- Obey robots.txt.
- Important and frequently changing pages should be recrawled more often than others.
- Out of scope unless the candidate insists: building the index, ranking, pages behind a login.

## Non-functional
- Politeness matters most: at most one request at a time to a host, about one a second. At that pace a host yields at most about 1.2 million pages in two weeks, so the largest hosts cannot be fully crawled.
- Losing a few pages is fine. Losing the list of URLs to crawl is not.
- It must survive bad input: endless calendars, huge files, slow servers, malformed HTML.
- Exact duplicates should not be stored twice.

## What a strong candidate tends to ask
- What the pages are for; how many and how often; content types; politeness; freshness.

## If asked for a hint, nudge toward
- What happens if the next thousand URLs in the queue all belong to one host.
- How to know a URL has been seen when there are billions of them.
- How a crawler gets stuck on one site forever.

## Sources
The page counts are close to a real public crawl; the rest of the scenario is invented.
- Common Crawl, August 2026 (2.14 billion pages, 360 TiB uncompressed, 40.2 million hosts, 14 days): https://commoncrawl.org/blog/august-2026-crawl-archive-now-available
- Stanford IR book, "The URL frontier" (front queues for priority, back queues per host, heap of next-allowed times): https://nlp.stanford.edu/IR-book/html/htmledition/the-url-frontier-1.html
- RFC 9309 (do not use a cached robots.txt for more than 24 hours; treat a 5xx as "disallow all"; a 4xx allows crawling): https://datatracker.ietf.org/doc/html/rfc9309
