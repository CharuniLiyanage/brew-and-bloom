# Day 13 — verification and security

This branch is a review and testing milestone, not a production security certification.

## 1. Automated backend checks (no live database required)

Use the project's existing Java 21+ environment. From the Windows project root:

```powershell
cd backend
.\mvnw.cmd "-Dtest=JwtServiceTest,SecurityRouteTest,InventoryLedgerTest,InventoryOrderServiceTest" test
```

The JWT tests generate isolated test signing keys. The route tests use the real Spring Security URL rules with dummy controllers and mock dependencies; they do not exercise the production service layer or a real database. The inventory tests cover the existing ledger and order-deduction logic. The default full application context test requires the configured development environment.

### Security changes

- Explicitly allow authenticated human accounts to access GET /api/auth/me.
- Deny unclassified routes by default; new route groups require an intentional authorization rule.
- Enforce ADMIN/CASHIER access at the URL layer for payment, cancellation and loyalty operations, in addition to existing controller checks.
- Validate JWT signature, subject and expiration before user lookup; check current user status without a second signature verification.
- Preserve the previous Reports error-dispatch fix and public menu, pairing, receipt and review permissions.
- Protect local configuration files from accidental commits with the root ignore rules.

JWTs remain stateless bearer credentials: client logout clears local state but does not independently revoke a copied token before expiry. Production deployment still needs HTTPS, secret management, and appropriate login rate limiting. Do not expose internal database credentials or JWT signing keys in the frontend.

## 2. Local API smoke checks — no Postman required

Start the backend normally with your development datasource and all required migrations. From the repository root in a separate PowerShell window:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\day13-security-smoke.ps1
```

The execution-policy override is scoped to this PowerShell process only. Review the script before execution. It prompts for existing local-password ADMIN and CUSTOMER test accounts, signs in, and performs read-only GET requests. Do not paste credentials or tokens into chat or Git. Status 0 indicates a connection/timeout error, not an HTTP response.

For additional CASHIER, BARISTA and WAITER test accounts:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\day13-security-smoke.ps1 -IncludeStaff
```

The script assumes localhost:8080; pass -BaseUrl for another development backend. It refuses cleartext HTTP to remote hosts. Login is the only POST. Existing business data are not intentionally modified. A disabled loyalty program can still return its wallet status; enabling loyalty requires the Day 11 SQL migration.

## 3. Frontend build and dependency checks

```powershell
cd frontend
npm ci
npm run build
npm run lint
npm audit
```

Review findings before changing dependency versions; do not automatically apply breaking dependency updates. For backend dependency inventory: run .\mvnw.cmd dependency:tree from backend. A dependency tree is not a vulnerability scan.

## 4. Manual end-to-end verification (development/test database only)

| Test | Expected result |
|---|---|
| Guest website and menu; invalid login; valid customer/admin login | Public content visible; invalid login rejected; correct role landing page |
| Google sign-in and refresh | Correct account only, no unintended logout |
| Customer reservation then second account attempts access | Only owning customer can view/cancel; staff management follows permissions |
| Confirm reservation, check in, kiosk pairing | Correct table/session, no access to another table's session |
| Select/pay for order | Server-calculated subtotal, item quantities, service charge, paid bill |
| Repeated checkout / payment request | One order/payment/stock/loyalty outcome, no duplicate charges or deductions |
| Service request send, accept, cancel, complete | Staff/customer status and repeat bell behavior correct |
| Low stock, invalid movement, tracked recipe, cancellation | Negative stock blocked; only correct stock quantities deducted/restored |
| Loyalty reward and second redemption attempt | Sufficient points required; one redemption only; customer cannot use staff API |
| Receipt QR: paid receipt, invalid token, expired token | Authorized receipt accessible; unavailable/invalid receipts blocked |
| Reports today, empty date range, invalid range | Correct amounts; zero for empty dates; 400 for invalid range without logout |
| Responsive UI | Customer phone, table kiosk and staff/admin desktop layouts work |

Use only test transactions. Do not edit or clear real business data for verification.

## 5. Release gate

- Record actual Maven test results and frontend build results.
- Record smoke-test pass/fail totals and manual workflow results; resolve all failures.
- Evaluate dependency audit results, database policies, production CORS allowlist, HTTPS, secret rotation, login rate limiting, and data backup/restore.
- Merge into develop after successful verification; do not call the branch production-ready based on source inspection alone.

The automated tests and PowerShell script were added by source review; they have not been executed against the user's local environment. No database migration or live data change is needed for the Day 13 code changes.
