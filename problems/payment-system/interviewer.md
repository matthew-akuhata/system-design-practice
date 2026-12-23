# Interviewer notes: Payment system

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 10 million payments a day, about 120 a second on average and 2,000 a second in a holiday peak.
- 1 million merchants. The largest makes 5% of all payments.
- Records are kept for 7 years, about 25 billion payments.

## Functional scope
- Must have: charge a card, refund in full or part, show payment status, pay merchants out daily.
- Merchants are told about results by webhook as well as in the API response.
- An outside card processor moves the money. We do not connect to card networks directly.
- Several currencies, but no conversion at first.
- Card numbers must never reach the merchant's servers, and as few of our own as possible.
- Out of scope unless the candidate insists: subscriptions, tax, building the fraud model (assume a service that answers in 100 ms).

## Non-functional
- Never charge twice for one purchase, and never lose track of money. Correctness beats latency.
- 99.99% availability for accepting payments.
- Every cent must be explainable to an auditor. Records are corrected by adding, never by editing.

## Processor facts
- It usually answers in 1 second, but can take 30, and sometimes the connection drops with no answer.
- After a dropped connection the charge may or may not have happened. It offers a lookup by our reference.
- It sends a settlement file each morning listing what really moved.

## What a strong candidate tends to ask
- Who moves the money; what happens on a timeout; refunds and payouts; audit needs; card data rules.

## If asked for a hint, nudge toward
- What the customer's second click on "Pay" does.
- What state a payment is in when the processor never answered.
- How they would find out tomorrow that today's records are wrong.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Stripe, "Designing robust and predictable APIs with idempotency" (three ways a call fails, backoff with jitter): https://stripe.com/blog/idempotency
- Stripe API reference, "Idempotent requests" (stored first response, error if parameters differ, keys kept at least 24 hours): https://docs.stripe.com/api/idempotent_requests
- Stripe, "Ledger" (immutable log, double-entry, clearing accounts that should net to zero): https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement
