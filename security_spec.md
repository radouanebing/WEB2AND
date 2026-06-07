# Firestore Security Specification

## Data Invariants
1. A ConversionJob must always have a valid `userId` field matching the authenticated user.
2. A user can only read, write, or query their own conversion builds.
3. ID fields must conform to standard sizes and characters to prevent Denial of Wallet and Resource Poisoning attacks.

## The "Dirty Dozen" Payloads
1. Create a job without being signed in -> Expected: DENIED
2. Create a job belonging to a different user Uid -> Expected: DENIED
3. Read a job belonging to high-privilege admin without being an admin -> Expected: DENIED
4. Update terminal status of completed job to pending -> Expected: DENIED
5. Update immutable fields like `id` or `userId` after creation -> Expected: DENIED
6. List all jobs across databases without querying by user Uid -> Expected: DENIED
7. Write extra massive (>1MB) payload spoof strings into properties -> Expected: DENIED
8. Spoof an admin email credential without having email_verified as true -> Expected: DENIED
9. Delete another user's job -> Expected: DENIED
10. Update static fields using arbitrary key paths not in allowed keys -> Expected: DENIED
11. Inject scripts or SQL characters inside ID paths -> Expected: DENIED
12. Fetch child collection without checking parent reference -> Expected: DENIED
