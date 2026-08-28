---
name: EcoHoops API auth approach
description: How authentication works across the EcoHoops API server and mobile app
---

## Rule
JWT tokens signed with SESSION_SECRET (`jsonwebtoken`, 30-day expiry). Mobile stores token in AsyncStorage under key `eco_jwt_token`. Token is passed as `Authorization: Bearer <token>` on every API call. The API client's `setAuthTokenGetter` reads from AsyncStorage so generated hooks also attach auth automatically.

**Why:** Mobile Expo app can't use HTTP-only cookies. JWT in AsyncStorage is the standard for Expo apps. SESSION_SECRET was already provisioned.

**How to apply:**
- New protected routes: use `requireAuth` middleware from `artifacts/api-server/src/middleware/auth.ts`
- Admin-only routes: use `requireAdmin` middleware
- Mobile fetch calls: pass `token` from `useAuth()` as Bearer header
- `req.jwtPayload.userId` and `req.jwtPayload.role` are available after `requireAuth`
