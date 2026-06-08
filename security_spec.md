# Security Rules Specification & Threat Matrix (TDD)

This document maps out the data security invariants and tests for the e-commerce store's Firestore Rules.

## 1. Data Invariants

1. **User Identity Isolation**: A customer can only read or write their own user profile document.
2. **Admin Supremacy**: Only verified administrators (including the bootstrapped owner `sankarmass387@gmail.com`) can list user profiles, manage products, or view all orders.
3. **Product Catalog Public Reads**: Anyone (including guest users) can search, list, and read product documents.
4. **Product Mutation Lockdown**: Only admins can create, edit, or delete products.
5. **Customer Order Security**:
   - Order creation requires a signed-in user who matches the `userId` in the payload.
   - Users can only read/list their own orders.
   - Orders can only be created with state `pending`.
   - Customers can only update their own order to `cancelled` and only if the current status is `pending`. No other fields can be updated by the customer once placed.
   - Admins have full write/update capability.
   - Once an order is `delivered` or `cancelled`, it enters a terminal state and cannot be modified by customers.

---

## 2. The "Dirty Dozen" Security Violating Payloads

These 12 scenarios must be strictly rejected (`PERMISSION_DENIED`) by the Firestore security rules:

### Pillar 1: User / Identity Spoofing & Escalation
1. **Unauthenticated User Registration**: An anonymous caller tries to create a user profile document inside `/users/attackerId`.
2. **Role Hijacking (Self-Promote to Admin)**: A regular customer tries to register their profile with `"role": "admin"`.
3. **Profile Takeover**: An authenticated user `user_A` attempts to modify `user_B`'s user document (`/users/user_B`).
4. **PII Harvesting**: A regular user tries to query/list all user profiles (`/users/` collection).

### Pillar 2: Product Integrity & Catalogs
5. **Unauthorized Product Insertion**: A regular user tries to create a new product document under `/products/newProd`.
6. **Malicious Catalog Alteration**: A non-admin tries to update the price of an existing laptop product to `$0.01` or set stock to `999999`.
7. **Catalog Deletion Attack**: An authenticated customer trying to execute `deleteDoc` on a product item.

### Pillar 3: Order Flow & State Shortcutting
8. **Impersonated Purchase**: User `user_A` attempts to create an order document under `/orders/ord_123` with `userId` set to `user_B`.
9. **Price/Discount Forgery**: A user submits an order with a pre-discounted `total` of `0.00` while purchasing an expensive laptop. Or sets order status directly to `shipped` or `delivered`.
10. **Order Interception (List Harvesting)**: User `user_A` attempts to pull up a list of all orders in the system, bypassing user-specific filters.
11. **Locked-State Tampering**: A user attempts to update a `delivered` or `cancelled` order back to `pending` or edit its items list.
12. **Foreign Order Hijack / Price Reductions**: An attacker attempts to cancel or modify someone else's order by calling `updateDoc` on `/orders/order_xyz`.

---

## 3. Test Cases Verification Strategy

Each of the "Dirty Dozen" cases must fail with permission denied. The Firestore Rules will implement specific helpers, static schema validation, and relational gates to protect against all of these vulnerabilities.
