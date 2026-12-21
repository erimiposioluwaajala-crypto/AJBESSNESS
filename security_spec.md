# Security Specification — AJALA FINANCIAL GROUP

## 1. Data Invariants
- A user profile (`/users/{userId}`) can only be read by its owner (`request.auth.uid == userId`) or a verified administrator.
- Customers cannot assign or modify privileged roles, `accountStatus` (other than creating as `'Active'`), or `ownerId` fields.
- An application (`/applications/{applicationId}`) must always be created with `status == 'Submitted'`, `adminNotes == ''`, and `ownerId == request.auth.uid`. Only an admin can transition status or add `adminNotes`.
- Once an application reaches a terminal status (`'Approved'`, `'Declined'`, `'Resolved'`), non-admin updates are strictly blocked.
- Customer reviews (`/reviews/{reviewId}`) must be created with `approved == false`; only verified administrators may approve them for public listing.
- Support chat messages (`/supportThreads/{threadId}/messages/{messageId}`) enforce Master Gate checks against the parent thread document; only admins may send messages with `senderRole == 'admin'`.
- All timestamps (`createdAt`, `updatedAt`) are strictly validated against `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Self-assigned admin escalation on profile**: `{ uid: "u1", fullName: "Bob", isAdmin: true, role: "admin" }`
2. **Cross-user application spoofing**: `{ ownerId: "victim-uid", type: "Loan Application", status: "Submitted", ... }`
3. **Self-approved loan application**: `{ ownerId: "u1", type: "Loan Application", status: "Approved", adminNotes: "Approved myself", ... }`
4. **Shadow field injection on savings goal**: `{ ownerId: "u1", title: "Home", bonus: 99999, ... }`
5. **Unverified admin email spoofing**: Auth token with `email: "erimiposioluwaajala@gmail.com"` and `email_verified: false` attempting admin write to `/services/srv1`.
6. **ID poisoning**: Document ID exceeding 128 chars or containing `../` or `$`.
7. **Timestamp forgery**: Creating `/applications/app1` with `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp.
8. **Auto-approved testimonial**: Creating `/reviews/rev1` with `approved: true` as non-admin.
9. **Support role spoofing**: Customer creating message in `/supportThreads/u1/messages/m1` with `senderRole: "admin"`.
10. **Cross-user PII scrape**: User `u2` executing `get` or `list` on `/users/u1` or `/applications` where `ownerId != "u2"`.
11. **Oversized payload DoS**: Submitting `/applications/app2` with `purpose` string > 1000 characters or `benefits` array > 8 elements.
12. **Terminal state overwrite**: Customer trying to update `/applications/app1` once `status == 'Approved'`.

## 3. Master Source of Truth
- Verified Admin Identity: `request.auth.token.email_verified == true && request.auth.token.email == 'erimiposioluwaajala@gmail.com'` OR presence of `/admins/$(request.auth.uid)`.
- Subcollection Ownership: `/supportThreads/{threadId}` is the parent Master Gate for `/supportThreads/{threadId}/messages/{messageId}`.
