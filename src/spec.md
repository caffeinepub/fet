# Specification

## Summary
**Goal:** Add private 1:1 direct messaging between authenticated user accounts.

**Planned changes:**
- Add backend Motoko data models and in-canister storage for direct messages, including sender/recipient Principals, text content, timestamp, message id, and a deterministic thread id per user pair.
- Implement backend methods to send a DM, list the caller’s conversations (with last-message preview metadata), and fetch messages for a thread with offset/limit pagination and consistent ordering, enforcing participant-only access and rejecting self-messaging.
- Add authenticated frontend routes/pages for an Inbox (/messages) and a Conversation view (e.g. /messages/$userId) to display message history and send new messages, using existing loading/error/empty state patterns and English UI text.
- Extend the React Query data layer with hooks to list conversations, fetch conversation messages, and send messages, including appropriate caching and invalidation after sending.
- Add UI entry points to access messages: navigation link to the inbox and a “message user” action on other users’ profile pages (hidden/disabled on own profile), using the existing TanStack Router approach.

**User-visible outcome:** Signed-in users can navigate to an inbox, start/view a private conversation with another user, see message history, and send text-only direct messages.
