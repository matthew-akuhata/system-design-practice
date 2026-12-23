# Interviewer notes: File storage and sync

Hidden facts. Reveal one only when the candidate asks about it (or something close).
Never volunteer them, and never suggest a design.

## Scale
- 100 million users, 20 million active daily, with about 3 devices each.
- 10 GB stored per user on average, so about 1 exabyte before replication.
- About 2,000 files per user, so roughly 200 billion file records.
- Each active user changes about 10 files a day, about 2,300 changes a second on average.
- About 30 million devices are connected at once.

## Functional scope
- Must have: upload, download, and automatic sync to the user's other devices.
- Files up to 50 GB. Uploads must resume after a dropped connection.
- Shared folders with view or edit access, usually under 100 members.
- Edits made offline sync later. If two people changed the same file, neither version may be lost.
- Version history for 30 days, including deleted files.
- Out of scope unless the candidate insists: editing documents in the browser together, full-text search.

## Non-functional
- A small change on one device appears on another online device within about 5 seconds.
- Never lose a file once the upload is confirmed. This matters more than availability.
- Users must never see a file listed whose contents are not there yet.
- Bandwidth is expensive: changing 1 MB of a 1 GB file should not upload 1 GB again.

## What a strong candidate tends to ask
- File sizes; sharing; offline edits; conflict handling; version history; how fast sync must be.

## If asked for a hint, nudge toward
- What is sent when one paragraph changes in a very large file.
- What order the file contents and the file record are written in.
- How a device that was off for a week finds out what changed.

## Sources
The scale figures above are invented for the exercise. The behaviour is modelled on:
- Dropbox, "Streaming file synchronization" (4 MB blocks, SHA-256 hashes, separate metadata and block servers, "need blocks" commit, per-namespace journal with a cursor, long poll): https://dropbox.tech/infrastructure/streaming-file-synchronization
- Dropbox, "Inside the Magic Pocket" (immutable blocks, replication first and erasure coding later): https://dropbox.tech/infrastructure/inside-the-magic-pocket
