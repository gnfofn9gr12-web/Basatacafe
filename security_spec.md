# Basata Cafe Firestore Security Specification

## 1. Data Invariants
1. Public visitors can read (`get` and `list`) public cafe showcase collections (`menuItems`, `offers`, `banners`, `contactInfo`) because this is a public digital menu website with zero user PII in those collections.
2. Only verified administrators (`request.auth != null && request.auth.token.email_verified == true` AND either bootstrapped owner email `gnfofn9gr12@gmail.com` or an existing document in `/admins/$(request.auth.uid)`) can create, update, or delete any document in `menuItems`, `offers`, `banners`, or `contactInfo`.
3. `admins/{uid}` is strictly isolated: only the user themselves (`request.auth.uid == uid`) or a bootstrapped admin can read it; only the bootstrapped admin can write/delete admin entries, preventing self-privilege escalation.
4. Every document ID must match `^[a-zA-Z0-9_\-]+$` (length 1..128). `banners` only allows document ID `main` and `contactInfo` only allows document ID `main`.
5. Every string field has strict `.size()` bounds, every numeric price is bounded (`0 <= price <= 100000`), arrays (`galleryImages`) are strictly bounded (`size <= 8`) with element type checks, timestamps use `request.time`, and `createdAt` is immutable on update.
6. Every write enforces strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) to prevent shadow fields.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated create on `/menuItems/item-1` (fails auth gate).
2. Authenticated non-admin create on `/menuItems/item-1` (fails `isAdmin()`).
3. Email spoofing: admin email with `email_verified: false` attempting update on `/menuItems/item-1` (fails `isVerified()`).
4. Self-privilege escalation: non-admin creating `/admins/{ownUid}` (fails `isBootstrapAdmin()`).
5. Shadow field injection on `/menuItems/item-1` create (`{ ..., isSuperAdmin: true }`) (fails `hasOnly`).
6. Negative price poisoning on `/menuItems/item-1` (`price: -50`) (fails `price >= 0`).
7. Invalid category enum on `/menuItems/item-1` (`category: "alcohol"`) (fails category enum check).
8. Path ID poisoning on `/menuItems/bad$id%with spaces` (fails `isValidId`).
9. Client timestamp forgery on `/offers/offer-1` (`createdAt: 2020-01-01`) (fails `createdAt == request.time`).
10. Immutable `createdAt` mutation on `/menuItems/item-1` update (fails `incoming().createdAt == existing().createdAt`).
11. Unbounded array poisoning on `/banners/main` (`galleryImages` with 25 items) (fails `size() <= 8`).
12. Ghost field injection on `/contactInfo/main` update (`{ ..., secretKey: "x" }`) (fails `affectedKeys().hasOnly`).
