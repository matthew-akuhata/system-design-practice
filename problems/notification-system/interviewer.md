# Interviewer notes: Notification system

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 50 million daily users; 300 million notifications a day: 200 million push, 90 million email, 10 million SMS.
- About 3,500 a second on average.
- Marketing campaigns go to 20 million users by push and should finish in 30 minutes, about 670,000 a minute.
- 30 internal teams send through the service.

## Functional scope
- Must have: send to a user by push, email or SMS; user preferences per category and channel; templates with languages.
- Two kinds of message: transactional (login codes, order updates) and marketing.
- Scheduled sends, including "9 AM in the user's time zone".
- Quiet hours apply to marketing, never to login codes.
- Senders want to know whether a message was sent, delivered or failed. Opens are nice to have.
- Out of scope unless the candidate insists: an in-app inbox, writing campaign content.

## Non-functional
- Login codes: 99% handed to the provider within 5 seconds, even during a campaign.
- Never lose an accepted transactional message. A rare duplicate is tolerable; duplicate SMS costs money.
- An unsubscribe must be honoured before the next marketing send.

## Provider facts
- All push goes through Firebase Cloud Messaging (FCM), including to iPhones. The default quota is 600,000 messages a minute for the project, so the campaign above does not fit without a higher quota or slower pacing.
- Providers return 429 with a retry-after time, and return a specific error for device tokens that no longer exist.
- There are two SMS providers. Each has an outage a few times a year.

## What a strong candidate tends to ask
- Channels; message kinds and their urgency; campaign size; duplicates versus losses; provider limits; preferences.

## If asked for a hint, nudge toward
- What happens to a login code that arrives behind 20 million marketing messages.
- What happens when a worker crashes just after the provider accepts a message.
- Who sets the pace of a campaign.

## Sources
The scale figures above are invented for the exercise. Provider behaviour comes from:
- Firebase, "FCM throttling and quotas" (600,000 a minute by default, per-device limits): https://firebase.google.com/docs/cloud-messaging/throttling-and-quotas
- Firebase, "Best practices when sending FCM messages at scale" (retry-after, backoff with jitter, ramping up, avoiding the top of the hour): https://firebase.google.com/docs/cloud-messaging/scale-fcm
