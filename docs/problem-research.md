# How problems 11 to 20 were chosen

Researched on 23 December 2026. Problems came from a ranking that counts how many of 11
public interview question lists include each prompt, checked against interview reports from
2025 and 2026. Being on many lists is a proxy for how often a question is asked, not a
measurement of it.

| Problem | Lists (of 11) | Also seen in |
|---|---|---|
| Search autocomplete | 9 | Named for Google, Meta and Netflix |
| API rate limiter | 9 | Reported at Stripe |
| File storage and sync | 8 | Named for Google, Meta, Amazon, Microsoft and Dropbox |
| Web crawler | 8 | Rated hard by Hello Interview |
| Notification system | 7 | Mentioned in OpenAI reports |
| Distributed cache | 6 | Reported at Stripe (engineering manager rounds) |
| Payment system | 6 | Reported at OpenAI in 2026 |
| Ad click aggregator | 5 | Rated hard by Hello Interview |
| Distributed job scheduler | 5 | Reported at OpenAI in 2026 |
| LLM chat service | 3 | Reported at OpenAI in 2026; the interview guide also lists it |

The LLM chat service is on few lists but is included because recent reports name it.

## Left out on purpose

- Nearby places, such as Yelp (7 lists): its location index overlaps with ride-hailing.
- Instagram (6): overlaps with news feed and video streaming.
- Google Maps (5): mostly routing algorithms.
- Metrics monitoring (5): overlaps with the ad click aggregator's stream and analytics store.
  It is the best next addition, since Stripe candidates also reported it.

## Sources

- [Top 30 system design questions, ranked by how often they appear](https://prachub.com/resources/top-30-system-design-questions-ranked-by-how-often-they-re-asked) (June 2026)
- [Hello Interview problem breakdowns](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns)
- [OpenAI system design interview reports](https://www.aced.io/blog/openai-system-design-interview)
- [Stripe system design interview reports](https://www.aced.io/blog/stripe-system-design-interview)
- [30 system design questions by difficulty](https://designgurus.substack.com/p/30-system-design-interview-questions)

The engineering sources behind each problem's facts are at the end of its `interviewer.md`,
which gives away hidden facts, so avoid opening it before practising.
