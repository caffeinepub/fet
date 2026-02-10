# Specification

## Summary
**Goal:** Let authenticated users browse a global/public posts feed (in addition to the existing followed-only feed) and fix Search user navigation so profiles open reliably.

**Planned changes:**
- Backend: add a new query to fetch posts from all users in reverse-chronological order with offset/limit pagination, while keeping the existing followed-only home feed unchanged.
- Frontend: update the Feed screen to provide a clear switch between followed-only and global feeds, with pagination state resetting when switching and “Load More” behavior consistent with the current UX.
- Frontend/Backend: ensure creating a post invalidates/refetches both feed modes so new posts appear appropriately.
- Backend: ensure user search results include the user identifier (Principal text) needed to load a profile.
- Frontend: update Search result navigation to route to `/profile/$userId` using the returned Principal text so the Profile page loads without erroneous “Failed to load profile” errors.

**User-visible outcome:** Signed-in users can switch between a followed-only feed and a global feed of all posts (with pagination), and tapping a user from Search reliably opens that user’s profile page.
