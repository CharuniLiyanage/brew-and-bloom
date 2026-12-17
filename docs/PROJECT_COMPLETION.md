# Brew & Bloom — completion branch

This branch extends the inventory foundation, reservations, kiosk, ordering, billing, review management and service bell features already present on the inventory branch. It is a review branch, not a production release.

## Database and local startup

1. Back up your Supabase development database before schema changes. Use a test database for destructive tests.
2. Confirm that all previous SQL files required by your project are applied, including `database/day10_inventory_schema.sql`.
3. Apply `database/day11_loyalty.sql` in the Supabase SQL Editor. It creates the loyalty tables and disables public Supabase API access to them. The Spring datasource must have access as the backend database role.
4. For local backend, use your existing datasource/JWT/Google settings; do not copy credentials into Git. Set `LOYALTY_ENABLED=true` only after step 3. Loyalty defaults to disabled to preserve existing payment functionality before migration.
5. Set a single frontend `VITE_API_BASE_URL=http://localhost:8080/api` in your ignored local environment file. For a LAN kiosk use the backend machine's actual LAN IP and add the exact frontend origin to `CORS_ALLOWED_ORIGINS`.
6. In PowerShell from the project root:
   - `cd backend; .\mvnw.cmd -Dtest=InventoryLedgerTest,InventoryOrderServiceTest test`
   - `.\mvnw.cmd spring-boot:run`
   - In another terminal: `cd frontend; npm ci; npm run build; npm run dev`
   - If no lockfile is present use `npm install` rather than `npm ci`.
   - Java 21 is the version specified in the backend pom.

## Day 10 — inventory

Open Admin → Inventory. Create ingredients with an immutable unit. Record opening stock using Stock in (this creates a ledger movement). Set reorder thresholds. Define each unsized product's base recipe or a complete recipe for each available size. For customization options define a global recipe first, then optional whole-recipe overrides for products or sizes. Enable tracking on each relevant product and option after recipe configuration. Do not count a variable option both in a base recipe and in an option recipe. Ingredients for an untracked product are not deducted; tracked options still deduct independently.

Checkout deducts tracked ingredients in the order transaction, using a shared transaction-scoped recipe lock and stable pessimistic inventory row locks. Cancellation while PENDING or CONFIRMED restores the original quantities, not today's recipes. Insufficient stock rejects checkout and preserves the selected cart items. Historical orders with no deduction do not gain stock upon cancellation. Inventory is not automatically adjusted in reviews, menu browsing or unsubmitted carts. Menu edits that add a new size to a tracked product require its own recipe before ordering.

## Day 11 — loyalty

Default proposed business policy: one point per LKR 100 of menu subtotal (excluding service charge), rounded down per paid bill; 100 points buys one regular coffee voucher. No retroactive awards. Only a paid table session tied to a CUSTOMER account earns points; anonymous walk-ins do not. No claiming points from public digital receipts. Customers view their wallet via Profile → Loyalty Rewards; the ADMIN or CASHIER checks and consumes the private voucher code from Staff → Reward redemption. A voucher is a non-cash, in-store reward; it is not an automatic bill discount or menu order. Staff should record the complimentary drink's ingredient usage manually in Inventory until a promotional-order workflow is implemented. The proposed business policy needs owner approval.

## Day 12 — reports

Admin → Reports shows paid bill revenue (including service charge), paid bill count, average bill, daily revenue, completed-order item sales, order status by creation date, reservation status by booked start date, and current low stock. Date range is inclusive, Asia/Colombo; CSV exports daily paid sales. Current status counts are not historical snapshots.

## Verification checklist (run against a development database)

- All previously verified login, reservations, kiosk check-in, cart, orders, bell, billing, payment and public receipt flows still work.
- Admin inventory CRUD, search and low-stock thresholds; duplicate names rejected; piece quantities are whole numbers.
- Stock in/out/waste/adjustment writes an audit row; negative stock is impossible.
- Untracked checkout works; tracked simple and sized products deduct exactly; customization scope precedence obeyed.
- A repeated checkout request deducts once; two parallel orders cannot oversell the last stock.
- Insufficient stock aborts order and leaves cart unchanged; cancellation restores original stock once even after changing recipes.
- Inventory API denies customers and all non-admin staff.
- Loyalty disabled leaves previous payments intact; after migration and enablement, an identified customer gets rounded-down points once per bill.
- Anonymous payment earns no points; another customer's wallet/voucher cannot be read using customer endpoints.
- Insufficient points, retry of voucher creation, and double redemption are handled; BARISTA and WAITER cannot consume vouchers.
- Sales report agrees with selected paid bills, handles empty dates and CSV; customers/staff cannot access it.
- Run the two inventory unit test classes and frontend production build. These tests are supplied but were not executed in the editing environment.
- Perform responsive checks at phone/tablet/desktop sizes and verify customer/operator browser workflows. Do not consider this branch production-tested until those pass.

## Deployment checklist

- Choose a backend host with Java 21 (or a compatible Docker image) and PostgreSQL connectivity. Configure the existing environment variables privately; use the managed PostgreSQL datasource and a strong JWT secret. Do not expose a JDBC connection or secrets in Vercel.
- Apply SQL scripts in order before enabling new features. Use a separate hosted test database first. Confirm connection pool and existing security settings suit the host.
- On frontend host set project root to `frontend`, build command `npm run build`, and output directory `dist`. A Vercel SPA route rewrite is included.
- Set frontend `VITE_API_BASE_URL` to the deployed HTTPS backend URL plus `/api`; set backend `CORS_ALLOWED_ORIGINS` to the deployed frontend origin exactly (no trailing slash). Configure Google OAuth for the production origin in the existing Google Cloud console.
- Set `LOYALTY_ENABLED=true` only after migration. Confirm login, payment, loyalty and kiosk flows on the hosted environment. Do not turn on live payment processing until the complete checklist passes.
- Take a database backup, review production logs, and merge only after successful testing.

Unverified scope: This is implementation source plus a local verification/deployment procedure. It has not been built or run against your Windows project or Supabase database, and it does not provision Render/Vercel or merge any existing branch.
