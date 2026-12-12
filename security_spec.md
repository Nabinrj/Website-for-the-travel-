# Security Specification & Payload TDD

## 1. Data Invariants
1. All traveller enquiries must originate with an initial `status` of `"new"`, server-supplied `createdAt == request.time`, and explicit `consentAccepted == true`.
2. Traveller PII (`email`, `phone`, `fullName`, `notes`) inside `/enquiries/{enquiryId}` is write-only for public visitors (`allow create`) and strictly readable/manageable only by verified Kathmandu operator admins (`isAdmin()`).
3. Document IDs must match `^[a-zA-Z0-9_-]{3,128}$` to prevent path poisoning.
4. No arbitrary extra shadow keys (`hasOnly`) or unbounded arrays (`cartItems.size() <= 12`) may be written.
5. Currency, departure mode, source, and status must match declared allowlisted enums matching `firebase-blueprint.json`.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Shadow key injection (`{ ..., isVerified: true }`) on `/enquiries/{id}` create.
2. Status escalation (`{ ..., status: "reviewed" }`) on `/enquiries/{id}` create.
3. Forged client timestamp (`{ ..., createdAt: "2020-01-01T00:00:00Z" }`) instead of server timestamp.
4. Consent bypass (`{ ..., consentAccepted: false }`).
5. Public `get` or `list` query against `/enquiries` by an unauthenticated or non-admin user (PII leak test).
6. Oversized `notes` field (> 1500 characters) or oversized `fullName` (> 100 characters).
7. Invalid email format (`email: "not-an-email"`).
8. Out-of-bounds `travellers` (`0` or `99` or string `"2"`).
9. Unbounded `cartItems` array (> 12 items) or non-map first element (`cartItems: ["bad"]`).
10. Invalid `departureMode` (`"luxury-vip"`) or `currency` (`"BTC"`).
11. Poisoned document ID (`enquiries/${'a'.repeat(300)}`).
12. Non-admin update/delete attempt on an existing enquiry or write to `/admins/{uid}`.
