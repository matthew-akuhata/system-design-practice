# Interviewer notes: LLM chat service

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 100 million daily users send 500 million messages a day, about 5,800 a second on average and 15,000 at peak.
- An average reply is 400 tokens. The average input is 3,000 tokens, because earlier turns are sent again.
- That is 200 billion output tokens a day, and about 6 million a second at peak.
- Assume one 8-GPU server produces about 20,000 output tokens a second in total for the main model. Peak then needs about 300 servers for output alone.
- 95% of users are on the free plan.

## Functional scope
- Must have: send a message, see the reply appear as it is written, stop it, continue old conversations on any device.
- Two models: a large one for paying users and a small one that is about 10 times cheaper.
- Free users have usage limits, which may tighten at busy times.
- Unsafe requests and replies must be caught.
- Out of scope unless the candidate insists: training, image or voice input, web search, tools.

## Non-functional
- The first token appears within 1 second at p95 for paying users and 3 seconds for free users. After that, at least 30 tokens a second.
- GPUs are the main cost and cannot be added quickly: new capacity takes weeks, and loading a model onto a spare server takes minutes.
- If the phone loses its connection during a reply, the reply should be there on return.
- History is never lost. Deleting a conversation really deletes it, within 30 days.

## What a strong candidate tends to ask
- Reply and context length; which latency matters; free versus paid; GPU capacity; whether models are self-hosted (they are); retention.

## If asked for a hint, nudge toward
- What a GPU does while one long reply and ten short ones are in the same batch.
- Which work is repeated on every turn of a long conversation.
- Who waits, and who is refused, when all GPUs are busy.

## Sources
The scale figures above are invented for the exercise. For comparison, ChatGPT reported 900 million weekly users in February 2026: https://techcrunch.com/2026/02/27/chatgpt-reaches-900m-weekly-active-users
- vLLM paper, "Efficient memory management for LLM serving with PagedAttention" (attention cache memory limits batch size; 2 to 4 times the throughput at the same latency): https://arxiv.org/abs/2309.06180
- PrefixBench-H100 (reusing an 8,192-token shared prefix cut median time to first token from 345 ms to 53 ms on vLLM with one request at a time; the benefit falls when the cache is too small): https://arxiv.org/pdf/2609.19657
