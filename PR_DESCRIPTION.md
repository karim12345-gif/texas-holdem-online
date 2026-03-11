# PR: Auth → /play Redirect & UX Polish

## Summary

Ensures users are redirected to `/play` after a successful login or registration, and adds inline error feedback on the auth forms.

---

## What Changed

### Post-login / post-registration redirect
Both `Login.js` and `Register.js` now navigate to `/play` on success using a declarative `<Navigate>` component driven by local state. The redirect is triggered from the component's `handleSubmit` (not inside the async auth hook) to avoid React 18 timing issues.

### UX improvement — inline error messages
API errors (wrong email, duplicate account, validation failures) now appear directly on the form above the submit button. Raw server messages are sanitised into user-friendly strings. Previously errors were only shown in a blocking modal.

### Success toast
A brief top-right toast on successful login/registration replaces the blocking modal. Uses `sweetalert2` which was already installed in the project — no new dependencies added.

---

## Route Guards Added

| Component | Wraps | Behaviour |
|---|---|---|
| `PrivateRoute` | `/play` | No token → `/login` |
| `PublicRoute` | `/login`, `/register` | Has token → `/play` |

---

## Bug Fixes (discovered during implementation)

- **`leaveTable()` bounce** — `GameState.leaveTable` called `navigate('/')` unconditionally and was registered on `beforeunload`, causing every React Router navigation to bounce the user back to the landing page. Fixed by making redirect optional and emitting only the socket event on page unload.

- **Cleanup effect running on socket change** — `Play.js` had `socket` in the dependency array of its cleanup `useEffect`, causing `leaveTable()` to fire each time the socket connected (not just on unmount). Fixed with a stable ref so cleanup runs only on actual unmount.

- **Stale wallet address after logout** — `useAuth.logout()` was only clearing the JWT token but not `playWalletAddress` from localStorage. A second user logging in on the same browser would load the previous user's wallet. Fixed by clearing both keys on logout.

- **Re-login after logout broken** — `WebsocketProvider.cleanUp()` was not resetting `lobbyReady`, so returning to `/play` after logout would skip player registration. Fixed.

- **`CS_DISCONNECT` not emitted on leave** — Server was relying on socket timeout to clean up a player's lobby slot after they left. `leaveTable()` now emits `CS_DISCONNECT` immediately for faster server-side cleanup.

- **Button text turning blue on click** — Buttons rendered as `<Link>` (anchor tags) were inheriting the browser's default blue/purple link colour on `:visited` and `:focus`. Fixed by explicitly setting `color: white` on all interactive states.

---

## No New Backend Endpoints

All changes are client-side only, using the existing `/api/auth` (POST and GET) endpoints.

---

## Test Credentials

```
Email:    player1@demo.com  
Password: demo123
```

> **To test a fresh session:** Open DevTools → Application → Local Storage → clear `token` and `playWalletAddress`, then refresh. This simulates logout.
