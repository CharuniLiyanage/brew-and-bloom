# Brew & Bloom
## Software Requirements Specification

**Smart Café Management and Digital Table Ordering System**

| Document control | Detail |
|---|---|
| Version | 1.1 - Release candidate requirements baseline |
| Date | 17 December 2026 |
| Project | Individual full-stack portfolio project |
| Business | Fictional single-branch Sri Lankan café |
| Source baseline | Brew_and_Bloom_Final_SRS_v1.0.pdf, 09 December 2026 |
| Implementation reference | feature/final-verification, commit 122b6ef |
| Status | Feature implementation reported complete; release verification and deployment pending |

This revision supersedes the planning scope of v1.0. The original remains an historical baseline. This specification describes required release behavior; it is not a certificate that every requirement has passed testing.

## 1. Introduction

### 1.1 Purpose and problem statement
Conventional paper menus, manual order taking, verbal kitchen communication, handwritten bills and separate reservation records can cause delays, inaccurate order details and limited operational visibility. Brew & Bloom integrates café operations through role-specific web interfaces, connected table devices and a centralized application backend.

### 1.2 Objectives
- Provide an attractive public website and authenticated online table booking.
- Let guests order directly from paired smart table screens without creating a customer account.
- Coordinate kitchen preparation, waiter service, cashier payment, and customer assistance.
- Provide centralized menu, customization, table, reservation, inventory, review, account and settings management.
- Preserve transactional integrity, prevent unauthorized access, and provide digital paid receipts and operational reports.

### 1.3 Scope and assumptions
The release targets one café in Sri Lanka. Currency is LKR and reservation and reporting time zone is Asia/Colombo. Public ordering is deliberately excluded: the public site is for browsing, account management and reservations. In-store ordering uses a paired table device and an active session. Dine-in is the supported release workflow; online takeaway and a standalone cashier takeaway workflow are not release requirements. Staff record cash or card payment outcomes; no real payment gateway integration is included. A physical touchscreen installation, native apps, multi-branch management, offline synchronization and supplier management are excluded. The project uses fictional business and test data; no stakeholder validation is claimed.

### 1.4 Revision summary
| v1.0 planning feature | v1.1 release decision |
|---|---|
| Online takeaway, walk-in counter orders, public cart | Removed from release; table-device ordering is the supported flow |
| Loyalty points, rewards and related vouchers | Removed entirely from application scope |
| Promotional discounts and promo-code management | Deferred; not part of release billing |
| Interactive floor plan and customer-selected table | Replaced by date, time and guest-count availability with table allocation |
| Separate item ratings, waiting and overall rating scores | Replaced by paid-bill food and service feedback, optional comment and public consent/moderation |
| WebSocket-specific live delivery | Replaced by automatic refresh/polling as the release mechanism; no WebSocket requirement |
| Inventory reserve then consume on preparation | Replaced by transactional stock deduction at checkout and eligible cancellation restoration |
| Billing and receipts | Add service charge setting, secure QR/public digital receipt and historical charge preservation |
| Administration | Add customer and staff account controls, booking settings and administrator profile |

## 2. System overview and users

### 2.1 Architecture
The responsive React/Vite/Tailwind frontend presents the public/customer, kiosk, staff and admin experiences. Spring Boot exposes JSON REST APIs through controllers, services and repositories using Spring Security and JPA. PostgreSQL (Supabase) persists accounts, catalog, table sessions, reservations, orders, bills, reviews and inventory. The backend is the authority for state, pricing, validation and authorization. The frontend automatically polls relevant operational endpoints and recovers current state when appropriate. The backend Maven configuration reviewed for this baseline targets Java 21; use the project build configuration and a compatible JDK. The intended deployment uses a web frontend host and a Java backend host connected to PostgreSQL; deployment is not yet verified.

### 2.2 Actors and access
| Actor | Responsibilities and restrictions |
|---|---|
| Public guest | Browse café content, menu and published reviews; register or log in. Booking requires customer authentication in the public UI. |
| CUSTOMER | Manage own profile; request, view and cancel own eligible reservations. No staff or administrative access. |
| In-store customer | Anonymous ordering, customization, cart, order tracking, staff assistance, bill request and optional eligible feedback from a paired kiosk. |
| CASHIER | Authorized order/session operations, reservation handling where permitted, bill review and payment confirmation. |
| BARISTA | View incoming orders and customization details; perform permitted preparation transitions. |
| WAITER | View orders, perform permitted serving transitions and handle customer service requests. |
| ADMIN | Admin dashboard; catalog, devices, tables, sessions, reservation administration, reviews, inventory, reports, customer/staff accounts and settings. |
| Table device | Revocable device credential tied to a table and authorized session. Not a human user or an admin. |

The backend enforces roles, account activation, device/session ownership and operation-specific authorization independently of hidden or disabled frontend controls. Staff access to an endpoint does not automatically authorize every state transition.

### 2.3 External interfaces
- Public/customer web: brand homepage, menu, account/profile, reservation management and token-protected receipt page.
- Table kiosk: pairing, welcome, active-session menu, customization, cart, orders, bill and payment-success screens; digital service bell.
- Staff portal: role-appropriate order and bill interfaces; service request alerts; authorized reservation operations.
- Admin portal: dashboard, categories, products, customizations, tables, sessions, reservations, orders, bills, reviews, inventory, reports, users, staff and settings.
- External identity: Google sign-in for eligible customer accounts, in addition to local email/password authentication. Google and database credentials are private configuration.
- Data interfaces: JSON API over HTTPS in deployment; PostgreSQL accessed by the backend, not by direct public browser database access.

## 3. Functional requirements

Requirement IDs retained from v1.0 identify equivalent or revised obligations. Retired IDs are explicitly listed under 3.13; newly introduced obligations use FR-116 onward. Requirements are normative, not claims of completed test coverage.

### 3.1 Authentication and account administration
| ID | The system shall |
|---|---|
| FR-001 | Register customer accounts with valid unique email and required identity details. |
| FR-002 | Authenticate eligible active accounts and support logout using JWT-based access control. |
| FR-004 | Allow authenticated customers to view and update permitted profile information. |
| FR-005 | Enforce backend roles CUSTOMER, CASHIER, BARISTA, WAITER and ADMIN; deny unauthorized actions. |
| FR-006 | Allow ADMIN to create staff accounts with valid staff role and password. |
| FR-007 | Allow ADMIN to activate or deactivate staff accounts without deleting historical records. |
| FR-008 | Allow unauthenticated users to browse public content. |
| FR-116 | Validate Google identity tokens for eligible customer sign-in/registration without allowing privilege escalation. |
| FR-117 | Allow ADMIN to search, filter, paginate, view and activate/deactivate CUSTOMER accounts. |
| FR-118 | Allow ADMIN to search, filter, paginate, view and edit staff names, phone and permitted staff role; protect account identity and password from unintended changes. |
| FR-119 | Reject disabled accounts for protected access and prevent staff/customer management operations from modifying ADMIN accounts or creating ADMIN privileges. |

### 3.2 Public website and menu
| ID | The system shall |
|---|---|
| FR-009 | Display Brew & Bloom information and branding, including a café homepage. |
| FR-010 | Display menu categories, product information, images and LKR prices. |
| FR-011 | Support menu search and category filtering. |
| FR-012 | Display available/active menu products according to catalog rules. |
| FR-013 | Display only published, consented customer café reviews. |
| FR-015 | Show location, contact details, opening hours and café story content. |
| FR-120 | Direct reservation actions to customer login when required; expose no public ordering/cart submission flow. |

### 3.3 Smart table, session and cart
| ID | The system shall |
|---|---|
| FR-016 | Allow ADMIN to manage and pair individually identified table devices. |
| FR-017 | Resolve the assigned table from a valid device credential, not a user-entered table number. |
| FR-018 | Show a kiosk welcome screen when the device is eligible for a session. |
| FR-019 | Start or restore an independent authorized table session and prevent conflicting active sessions. |
| FR-020 | Allow anonymous in-store customers to browse the digital menu during a valid table session. |
| FR-021 | Add, remove, update and select cart items for checkout. |
| FR-022 | Link submitted orders to the authorized table session and its table. |
| FR-023 | Permit additional orders while the session is ACTIVE. |
| FR-024 | Display the accumulated session bill and its status. |
| FR-025 | Allow customers to request assistance via the digital bell and cancel eligible pending requests. |
| FR-026 | Allow customers to request a bill according to session/order eligibility. |
| FR-027 | Close/reset the kiosk experience without exposing the previous customer session or cart. |
| FR-121 | Use heartbeat and state checks to detect unavailable devices and reject access to invalid sessions. |
| FR-122 | Preserve unselected items after selective checkout; do not partially submit invalid selected items. |

### 3.4 Product customization
| ID | The system shall |
|---|---|
| FR-028 | Allow selection of customizable products with configured option groups. |
| FR-029 | Represent hot/cold drinks as configured menu products or allowed options. |
| FR-030 | Support configured product sizes and size-specific prices. |
| FR-031 | Support configured milk and sugar choices where applicable. |
| FR-032 | Support configured extras such as syrups, toppings and espresso shots. |
| FR-034 | Display updated item and cart pricing for selected options and quantities. |
| FR-035 | Reject invalid required selections, disabled options and insufficient tracked ingredients during checkout. |
| FR-036 | Persist selected customization details for the order and display them to authorized staff. |

### 3.5 Order management and service coordination
| ID | The system shall |
|---|---|
| FR-037 | Support in-store dine-in orders from an active kiosk session. |
| FR-038 | Generate unique order identifiers/numbers. |
| FR-041 | Validate current catalog prices, options, quantities, session eligibility and tracked stock on the backend. |
| FR-042 | Persist current order status and applicable operational timestamps. |
| FR-043 | Permit cancellation only for authorized actors and eligible order states, with appropriate stock restoration. |
| FR-045 | Show current session orders and preparation state on the kiosk. |
| FR-046 | Display incoming orders to authorized staff. |
| FR-047 | Display table/order identifiers and item information. |
| FR-048 | Show selected sizes and customization instructions to staff. |
| FR-049 | Allow authorized staff to confirm pending orders. |
| FR-050 | Allow authorized staff to start preparation of eligible confirmed orders. |
| FR-051 | Allow authorized staff to mark prepared orders ready. |
| FR-052 | Display ready orders so waiters can identify orders awaiting service. |
| FR-053 | Allow authorized staff to mark eligible ready orders served. |
| FR-054 | Refresh current order state automatically on relevant screens using polling/state reconciliation. |
| FR-055 | Show pending assistance requests; allow permitted staff to accept and resolve them. |
| FR-123 | Default staff bell preference to enabled; unlock browser audio on supported user interaction if needed; play a 5-second alert for pending requests, repeating approximately every 10 seconds while pending. |
| FR-124 | Let staff toggle alert sound off/on; persist the local preference; stop sound when disabled, no pending requests remain or the staff session ends. |

### 3.6 Reservations
| ID | The system shall |
|---|---|
| FR-056 | Allow ADMIN to manage table identity, capacity and operational availability. |
| FR-058 | Allow authenticated customers to choose a booking date, time slot and guest count. |
| FR-059 | Calculate suitable available booking slots from table capacity, settings and conflicting reservations. |
| FR-060 | Allow authenticated customers to create, view and cancel their own eligible reservations. |
| FR-061 | Prevent overlapping active reservations for the same table, including concurrent submissions. |
| FR-062 | Show table and session occupancy/availability in authorized operational views. |
| FR-063 | Support authorized reservation check-in and link the assigned table with its dining session. |
| FR-064 | Complete or close eligible sessions and maintain the linked reservation lifecycle consistently. |
| FR-125 | Allow ADMIN to search/filter bookings by date, customer and status, view detail, confirm, reject, reassign or cancel eligible bookings. |
| FR-126 | Support configured manual or automatic confirmation and reservation expiry/no-show handling. |
| FR-127 | Allow ADMIN to update booking enablement, opening/closing times, duration, slot interval, advance booking days, minimum notice, pending expiry, late arrival and guest limit. |
| FR-128 | Display date-scoped reservation statistics accurately and refresh operational state when bookings change. |
| FR-129 | Integrate check-in and reservation session/payment completion with the kiosk; reject conflicting walk-in use where applicable. |

### 3.7 Billing, payments and receipts
| ID | The system shall |
|---|---|
| FR-065 | Calculate an eligible dining session's subtotal, service charge and total on the backend. |
| FR-066 | Show requested bills to authorized cashier operations. |
| FR-068 | Support recording cash and card payment results without integrating a live payment processor. |
| FR-069 | Allow authorized CASHIER/ADMIN to confirm an eligible payment and prevent duplicate settlement. |
| FR-070 | Present a paid digital receipt via a QR code or secure public receipt link after payment. |
| FR-071 | Persist payment records and bill status, amount, currency and appropriate timestamps. |
| FR-130 | Use service charge 5% capped at LKR 250 when enabled; use zero when disabled. |
| FR-131 | Allow ADMIN to toggle the service charge for newly created bills only; save the setting in the database. |
| FR-132 | Preserve historical bill subtotal, service charge, original rate and final amount when settings or menu prices change. |
| FR-133 | Prevent access to receipt data without a valid receipt access credential and expose no unnecessary customer information. |
| FR-134 | Notify the kiosk of successful payment through completion checks, display the payment-success screen and permit session completion. |

### 3.8 Inventory management
| ID | The system shall |
|---|---|
| FR-072 | Allow ADMIN to create, search and manage inventory items and active status. |
| FR-073 | Store valid measurement units and enforce whole-number quantities for count-based items. |
| FR-074 | Configure recipes for products and product sizes, with option recipe scope/overrides where supported. |
| FR-075 | Determine tracked ingredient usage from selected products, sizes, options and quantities. |
| FR-076 | Deduct required tracked stock transactionally at checkout, rather than reserve it for later preparation. |
| FR-078 | Record stock-in, stock-out, waste and adjustment operations through the stock movement ledger. |
| FR-079 | Display low-stock items using configured reorder thresholds. |
| FR-080 | Reject order checkout if required tracked stock is insufficient, preserving selected cart items; catalog availability display remains subject to configured active/available flags. |
| FR-081 | Maintain inventory movement history, including before/after quantities and order/user references where applicable. |
| FR-082 | Restore the original stock deducted for orders cancelled in eligible states, once only. |
| FR-135 | Use transaction-safe locking and idempotency protections to avoid overselling, duplicate deduction or duplicate restoration. |

### 3.9 Customer feedback and reviews
| ID | The system shall |
|---|---|
| FR-090 | Allow eligible paid-bill customers to submit an overall food rating, representing their dining purchase. |
| FR-092 | Allow eligible paid-bill customers to submit a service rating. |
| FR-095 | Validate supported rating scores as integers between 1 and 5. |
| FR-096 | Support optional written comments and allow feedback to be skipped. |
| FR-097 | Associate feedback with an eligible paid bill and its session, rejecting invalid access. |
| FR-098 | Prevent duplicate customer reviews for the same bill. |
| FR-100 | Present supported aggregate customer feedback to administrators. |
| FR-101 | Allow ADMIN to view, search/filter and manage review publication state. |
| FR-102 | Publish only eligible reviews with customer publication consent and approved publication status. |
| FR-136 | Preserve original customer rating scores when administrative publication moderation is performed. |

### 3.10 Administration and reporting
| ID | The system shall |
|---|---|
| FR-104 | Provide a centralized ADMIN dashboard and navigation. |
| FR-105 | Allow ADMIN to create/update and manage menu categories and active status. |
| FR-106 | Allow ADMIN to create/update/deactivate products and configure customizations. |
| FR-107 | Allow ADMIN to manage product imagery, pricing, sizes and availability. |
| FR-109 | Display sales summaries over a user-selected date range using local café dates. |
| FR-110 | Report paid revenue, paid bill count, average bill and current order-status counts. |
| FR-111 | Report popular products from eligible completed-order item sales. |
| FR-112 | Display current low-stock inventory indicators and inventory movement information in appropriate admin views. |
| FR-114 | Display supported customer feedback summaries from persisted reviews. |
| FR-115 | Record responsible users and timestamps in supported stock movements, reservation transitions, payments and billing setting updates. |
| FR-137 | Display reservation-status counts using the booking start date and correct selected report period. |
| FR-138 | Export daily paid sales in CSV where provided by the reports interface. |

### 3.11 Admin settings
| ID | The system shall |
|---|---|
| FR-139 | Show business name, currency, reservation time zone and configured opening hours in the admin settings page. |
| FR-140 | Reuse the reservation settings editor for booking policy changes and refresh saved configuration. |
| FR-141 | Show the current billing policy and allow the administrator to save the service charge on/off setting. |
| FR-142 | Allow the signed-in ADMIN to edit their own first name, last name and phone number; email, role and password remain protected from edits in this form. |
| FR-143 | Protect all admin settings endpoints with ADMIN authorization and show loading, error and saved-state feedback. |

### 3.12 Release defaults
| Setting | Initial/default policy |
|---|---|
| Business identity | Brew & Bloom (fixed) |
| Currency / time zone | LKR / Asia/Colombo (fixed) |
| Online reservations | Enabled |
| Confirmation | Manual approval |
| Opening hours | 08:00-22:00 |
| Duration / slot interval | 90 min / 30 min |
| Advance booking / minimum notice | 30 days / 60 min |
| Pending expiry / late arrival | 60 min / 15 min |
| Maximum guests | 20, subject to actual suitable table capacity |
| Service charge | Enabled; 5% of subtotal, capped at LKR 250 |
| Staff audio | Enabled by default; 5-second sound; repeat every 10 seconds while pending |

Opening hours and booking defaults derive from the reservation settings singleton; an existing installation may have administrator-defined values. Business identity and monetary policy limits are not general editable branding or multi-currency controls.

### 3.13 Retired or deferred requirements
The following planning IDs are not obligations for this release. They remain traceable to v1.0, not silently deleted.
| IDs | Reason |
|---|---|
| FR-003 | Password recovery is not established in the reviewed release; deferred. |
| FR-014, FR-067, FR-108 | Promotional offers/discounts and promotion administration are outside release scope. |
| FR-033 | Interactive visual drink preview is not a verified release obligation; configured customization and price are retained. |
| FR-039, FR-040, FR-044 | Public takeaway, standalone walk-in counter order and online customer purchase history excluded. |
| FR-057 | Interactive floor plan not required; slot-based table allocation instead. |
| FR-077 | Deferred preparation-time deduction replaced by checkout-time deduction (FR-076). |
| FR-083-FR-089 | Loyalty points, rewards and redemption removed. |
| FR-091, FR-093, FR-094, FR-099, FR-103 | Separate beverage/item, waiting, overall score and product-specific/satisfaction-trend analytics not required; food and service review model retained. |
| FR-113 | Separate historical table-occupancy analytics not established; current occupancy remains FR-062. |

## 4. Non-functional requirements

Targets below are acceptance objectives, not measured guarantees. Polling intervals can differ by screen and browser; alert cadence is separate from update latency.

| ID | Requirement |
|---|---|
| NFR-001 | Target ordinary API responses within 2 seconds under documented normal test conditions; measure representative menu and reservation queries. |
| NFR-002 | Operational views refresh automatically within their configured polling interval plus network/processing latency; do not claim a universal 2-second SLA. |
| NFR-003 | Store password hashes, never plaintext passwords. |
| NFR-004 | Authenticate and authorize protected backend endpoints; validate JWT claims and session/device ownership. |
| NFR-005 | Require HTTPS for deployed frontend/API traffic, with explicitly configured allowed origins. |
| NFR-006 | Issue revocable table credentials and protect them from public exposure. |
| NFR-007 | Provide readable touch-friendly kiosk interfaces and error/loading states. |
| NFR-008 | Support responsive public and management views across mobile, tablet and desktop where appropriate. |
| NFR-009 | Target WCAG 2.2 AA practices; verify keyboard access, labels, contrast and focus rather than claiming certification. |
| NFR-010 | Use transactions and relevant database constraints for critical multi-record operations. |
| NFR-011 | Avoid duplicate orders, payments, stock changes and feedback when requests repeat. |
| NFR-012 | Prevent inventory from becoming negative. |
| NFR-013 | Do not expose a previous customer's private information on shared screens. |
| NFR-014 | Maintain modular frontend, layered backend and reusable services/components. |
| NFR-015 | Target at least ten concurrent table devices for the intended prototype; capacity must be load-tested. |
| NFR-016 | Test core workflows on modern Chrome, Edge, Firefox and Safari; audio behavior may vary. |
| NFR-017 | Reconcile current valid application state after temporary disconnection without accepting stale device/session data. |
| NFR-018 | Provide actionable validation and server errors; a server failure must not masquerade as an authentication failure. |
| NFR-019 | Maintain setup, backup, restore and migration procedures with secrets excluded from Git. |
| NFR-020 | Retain actor and timestamp records for supported critical entities; comprehensive auditing of every action is not claimed. |
| NFR-021 | Reduce unnecessary database round trips, route bundle loading and oversized image payloads; regression-test API results after optimization. |
| NFR-022 | Protect reservation and billing settings tables from anonymous/client database access using appropriate privileges and RLS, while allowing the backend to operate. |

## 5. Business rules

| ID | Rule |
|---|---|
| BR-001-BR-003 | Table number is unique; each active device is bound to one table; only one open dining session per table. |
| BR-004-BR-007 | Anonymous kiosk ordering is allowed only with valid device/session credentials. Multiple orders may share a session. Unsettled charges must not be silently discarded; reset shared state after closure. |
| BR-008-BR-010 | Orders contain valid positive-quantity selected products. Backend recomputes price; unavailable/invalid products or insufficient tracked stock cannot be ordered. |
| BR-011-BR-014 | Only authorized operations may transition orders or cancel eligible states. Customers may access only authorized booking/session resources. |
| BR-015-BR-017 | Inventory units and recipes must be valid; size and scoped customization recipes determine tracked usage without double counting. |
| BR-018-BR-022 | Checkout deducts tracked stock atomically. Stock cannot be negative. Eligible cancellation restores original deductions once; preparation/served orders do not automatically restore consumed ingredients. |
| BR-023-BR-027 | Reservation slots must be within configured hours and allowable dates/notice; guest count fits assigned capacity; active reservations may not overlap, and cancellations release future availability. |
| BR-028 | Check-in is linked to the reserved table's session. Session completion and reservation completion agree. |
| BR-029 | Payment belongs to a valid eligible dining-session bill; successful settlement cannot be repeated. |
| BR-030 | Historical bill monetary amounts remain immutable; service charge is calculated from policy at bill creation, not recalculated using later settings. |
| BR-035-BR-044 | Food/service ratings use supported 1-5 scores; at most one review per paid bill. Feedback is optional, comment is optional, public visibility requires consent and approved status; administrators must not alter rating scores. |
| BR-045 | Enabled service charge = min(5% of subtotal, LKR 250). Disabled service charge = 0. Monetary values use decimal arithmetic and stored rounding rules. |
| BR-046 | Customer and staff account status is separate from historical records; no hard deletion or administrator-role escalation through staff management. |
| BR-047 | Pending reservations and confirmed reservations follow configured expiry/late arrival rules; cancellation, rejection and no-show are terminal for the original booking. |
| BR-048 | Bell audio is a staff browser preference; turning it off does not cancel service requests or prevent staff from handling them. |
| BR-049 | Business identity, LKR and Asia/Colombo are fixed release settings. |
| BR-050 | Reports use selected inclusive local date bounds; paid revenue includes service charge, completed item sales use eligible order records, and status counts are not historical snapshots. |

BR-031-BR-034 (loyalty) are retired; formerly separate item/online-order rating rules are superseded by the bill-level review rules.

## 6. Core workflows and use cases

### 6.1 State models
| Workflow | Release states / transitions |
|---|---|
| Order | PENDING -> CONFIRMED -> PREPARING -> READY -> SERVED -> COMPLETED, with eligible cancellation to CANCELLED. State transitions must be validated by the backend. |
| Table session | Start ACTIVE; eligible bill request transitions to BILL_REQUESTED; payment/closure completes the dining experience. Device validity and session ownership are checked throughout. |
| Reservation | PENDING or auto-CONFIRMED; manual approval/rejection; CONFIRMED -> CHECKED_IN -> COMPLETED; eligible CANCELLED, REJECTED, NO_SHOW and EXPIRED outcomes. |
| Bill | UNPAID -> PAID, or eligible CANCELLED. Payment success triggers receipt access and completion checks. |
| Staff assistance | PENDING -> staff acknowledgement/acceptance -> resolution, or eligible customer cancellation. Pending absence stops repeated alerts. |

### 6.2 User stories
| Persona | Need / outcome |
|---|---|
| Guest | Explore the café, menu and published reviews before visiting. |
| Customer | Log in, find a suitable time slot, create a booking and manage own reservations. |
| In-store customer | Start an authorized table experience, customize drinks, select items to order and follow status without account registration. |
| In-store customer | Request assistance, receive the bill, pay through staff, optionally review the experience and scan a paid receipt. |
| Cashier | View requested bills, verify totals and record valid cash/card payment. |
| Barista | View incoming orders and customizations, update preparation state. |
| Waiter | Identify ready orders and service requests, serve items and resolve requests. |
| Administrator | Manage catalog, tables, paired devices, reservations, inventory, staff/customer access, reviews and configuration; analyze business reports. |

The v1.0 stories for takeaway, loyalty, floor-plan choice and individual product ratings are superseded by the stories above.

### 6.3 Use case catalogue
| ID / actor | Preconditions, main flow and outcome |
|---|---|
| UC-01 / Guest | Public site available; browse menu/search, view product information and eligible reviews. |
| UC-02 / Customer | Valid account or registration; local/Google authentication; authorized customer session established. |
| UC-03 / In-store customer | Valid active kiosk session; select product, size and allowed options; review calculated price; add to cart. |
| UC-04 / In-store customer | Valid cart/session; select items, submit; backend validates price and stock; create order and deduct tracked stock; unselected cart items remain. |
| UC-06 / Barista | Eligible order; confirm, prepare and mark ready using authorized transitions. |
| UC-07 / In-store customer | Valid session; automatically refresh current order and bill information; reconcile after reconnect. |
| UC-08 / Waiter | Ready order; identify table, deliver and mark served. |
| UC-09 / In-store customer and staff | Active session; submit assistance request; staff alert sounds if enabled; authorized staff accept/resolve or customer cancels eligible request. |
| UC-10 / Customer | Authenticated; choose date, guests and available slot; backend allocates suitable table and rechecks conflict; store pending/confirmed booking. |
| UC-11 / Authorized operator | Valid booked or available table; check in/open session; link reservation when applicable; close after valid settlement. |
| UC-12 / Customer and cashier | Valid eligible orders; request bill, calculate stored charge, confirm payment, show paid receipt and optional feedback. |
| UC-13 / Admin | Authorized admin; manage inventory items, stock movements and product/size/option recipes. |
| UC-14 / Backend | Valid selected order; deduct stock in transaction; cancellation in eligible states restores original deduction only once. |
| UC-16 / In-store customer | Eligible paid bill; provide food and service ratings, optional comment/consent or skip. |
| UC-18 / Admin | Valid admin; manage catalog categories, products, sizes and option groups. |
| UC-19 / Admin | List/customer and staff accounts; create staff; change permitted staff fields/status; deactivate or reactivate customer/staff accounts. |
| UC-20 / Admin | Select dates; view paid sales, order/reservation counts, item sales and low-stock indicators; export daily sales CSV. |
| UC-21 / Admin | View feedback; moderate publication status without editing original score. |
| UC-22 / Admin | Manage table/device and pair or revoke credentials. |
| UC-23 / Admin | View booking policy and settings; change validated booking rules or service charge; update own administrator profile. |
| UC-24 / Receipt holder | Valid receipt access credential from paid kiosk flow; open digital receipt showing stored paid bill information. |

UC-05 and UC-15 (online takeaway and loyalty) are retired. UC-17 (separate service rating) is consolidated into UC-16. For all write use cases, reject unauthorized, invalid, stale, conflicting or duplicate requests without unintended partial side effects and provide understandable errors.

## 7. Data requirements

The following logical model reflects reviewed implementation modules, not a substitute for the full physical schema or migration scripts. Attribute names are illustrative where not stated explicitly. IDs in reviewed entities are UUIDs rather than the proposed BIGINT baseline.

| Data group | Main entities / persisted information |
|---|---|
| Accounts | users: UUID, first/last name, email, hashed password, phone, role, active status, auth provider, Google subject where applicable, timestamps. |
| Menu | Categories, products, product sizes, customization groups/options and product-group mappings; active/available indicators and pricing. |
| Tables / kiosk | Café tables, paired devices and credentials, table_sessions and service_requests; session/table/device relation, status and timestamps. |
| Cart / orders | Session-bound cart items and choices; orders, order_items and order_item_customizations; status, quantity, price and historical item/option details. |
| Reservations | reservations: unique reference, access-token hash, customer, assigned table, contact details, guest count, start/end instants, status, lifecycle actors/times and linked table session; reservation_settings singleton. |
| Billing | bills: session, unique bill number, status, subtotal, service_charge, service_charge_rate, total, paid amount, currency and times; payments and secure receipt access information. |
| Billing policy | cafe_billing_settings: singleton id=1, service_charge_enabled, updated_by, updated_at. |
| Inventory | inventory_items, product/size/customization option recipe item mappings, inventory_stock_movements; unit, quantity, threshold, signed change, before/after and associated order/actor. |
| Customer reviews | customer_reviews: bill, food rating, service rating, comment, publication consent, publication status and created time. |

### 7.1 Data integrity and privacy
| ID | Validation |
|---|---|
| DR-001-DR-005 | Unique normalized account email, table numbers and order/bill identifiers as applicable; nonnegative prices, positive cart quantities. |
| DR-006-DR-007 | Nonnegative physical stock; transaction-safe inventory updates replace the original separate reserved-stock model. |
| DR-008-DR-012 | Valid 1-5 scores; one active session per table; end after start; reservation exclusion constraint prevents overlapping active bookings; no duplicate paid-bill review. |
| DR-014-DR-019 | Preserve historical prices and references; no plaintext secrets; bill linked to a valid table session; review linked to eligible bill; device/session ownership enforced. |
| DR-020 | Require valid score inputs according to the supported food/service feedback form. |
| DR-021 | Verify reservation guest counts (1-20), valid customer contact fields, token hash, status lifecycle fields and session/table consistency. |
| DR-022 | Reservation configuration singleton and booking policy bounds; opening before closing, valid duration/slot/notice and time zone. |
| DR-023 | Store service charge policy as boolean singleton; preserve the bill's original rate; do not recompute historical amounts. |
| DR-024 | Apply RLS/privilege restrictions on sensitive new tables; limit public receipt/review response fields to authorized display needs. |

DR-013 (loyalty balance) is retired. A complete physical ERD and final schema export can be produced from the applied database, not inferred from this logical catalogue.

## 8. Acceptance criteria and traceability

Run the following checks against a development/test database. User-reported earlier successful checks are noted where available; all other rows remain criteria for release verification, not assertions of passed tests.

| ID | Acceptance criteria |
|---|---|
| AC-01 / FR-001-008, 116-119 | Register/local or Google login; deny invalid or inactive access; correct roles; ADMIN lists staff/customers, creates staff, edits permitted fields and toggles activation; prevent role escalation. |
| AC-02 / FR-009-015, 120 | Public menu and reviews display correctly; responsive layout; no ordering paths; reservation login requirement. |
| AC-03 / FR-016-027, 121-122 | Pair correct device; restore only valid session; add/edit/select cart items; unselected items persist; unauthorized device denied; reset after payment. |
| AC-04 / FR-028-036 | Required options, size and quantity validation; price and instructions match; invalid product/option cannot be submitted. |
| AC-05 / FR-037-055 | Unique order; authorized staff transitions; correct table and customization; invalid transition and duplicate submission rejected; kiosk updates automatically. |
| AC-06 / FR-123-124 | Bell enabled by default; unlock if required; 5-second ring with approximately 10-second repetition; toggle off suppresses new alerts; preference persists; accept/resolve/cancel/logout stops when appropriate. |
| AC-07 / FR-056-064, 125-129 | Available slots match capacity and policy; reject overlapping bookings even concurrently; admin date counts match selected date; approval, cancellation, reassignment and check-in; session/payment lifecycle completes booking. |
| AC-08 / FR-065-071, 130-134 | Correct combined bill; 2,500 subtotal -> 125 charge enabled; 10,000 -> 250 cap; disabled -> 0 for new bills; old bills remain unchanged; validate payment and receipt access. |
| AC-09 / FR-072-082, 135 | Valid recipes, size and option precedence; stock movements and low stock; insufficient stock preserves cart; concurrent checkout cannot oversell; cancellation restores original amount only once. |
| AC-11 / FR-090-102, 136 | Optional eligible feedback; 1-5 validation; duplicate denied; consent and approval govern public publication; original score unchanged. |
| AC-12 / FR-104-115, 137-138 | Admin catalog/table operations; selected report date and totals match paid data; empty periods and CSV behavior; unauthorized requests denied. |
| AC-13 / FR-139-143 | Settings page opens; booking rules and billing switch persist on refresh; fixed business identity; admin profile fields save; unprivileged requests denied. |

AC-10 (loyalty) is retired. Acceptance identifiers from v1.0 are kept where practical.

### 8.1 End-to-end scenarios
| ID | Scenario and expected outcome |
|---|---|
| E2E-01 | Pair table -> start session -> customize/order -> preparation -> serve -> request bill -> record payment -> optional feedback -> reset; all records consistent. |
| E2E-02 | Checkout one tracked sized drink with extra option; verify exact configured ingredient deductions, one order, remaining cart items and eligible cancellation restoration. |
| E2E-03 | Staff updates order and receives new assistance request; kiosk refreshes status; sound adheres to preference and stops when appropriate; reconnect retrieves valid state. |
| E2E-04 | Book valid slot; verify duplicate/concurrent overlap is rejected; confirm/check in, then settle linked session; cancelled bookings no longer block slots. |
| E2E-05 | Paid-bill review; verify duplicate and invalid rating rejection; opt-in consent and admin approval determine public visibility. |
| E2E-06 | ADMIN creates staff and deactivates/reactivates accounts; non-admin CRUD denied; verify inactive authorization and historical references. |
| E2E-07 | Change reservation rules and billing switch; refresh/restart; verify new bill 0% vs 5% capped; existing bill retains prior rate and receipt labels/totals. |
| E2E-08 | Compare reports to test bills/orders/reservations across date boundaries in Asia/Colombo; verify CSV and server error handling without erroneous logout. |
| E2E-09 | Deploy a test instance with HTTPS/private configuration; exercise login, kiosk, reservations and secure receipts from supported devices and browsers. |

### 8.2 Non-functional release checks
| ID | Condition |
|---|---|
| NFAC-01-NFAC-03 | Measure menu/reservation API latency, polling freshness and ten simultaneous table devices under documented test conditions. |
| NFAC-04-NFAC-06 | Unauthorized operations rejected; no plaintext credentials in Git/responses; closed sessions expose no prior customer information. |
| NFAC-07-NFAC-09 | Check responsive widths 360, 768, 1024 and 1440 px; touch controls approximately 44 px where feasible; keyboard/contrast/accessible labels. |
| NFAC-10-NFAC-12 | Retry avoids duplicate order/settlement, concurrent inventory cannot go negative, reconnect restores only authorized state. |
| NFAC-13-NFAC-15 | Cross-browser workflows; backup restoration test; deployment HTTPS and exact CORS configuration. |

### 8.3 Available verification evidence
| Evidence | Recorded result / boundary |
|---|---|
| Staff bell checks | User reported 11/11 automatic sound checks passed (login, audio unlock, request, 5-second ringing, 10-second repeat, sound off/on, persistence, acceptance and logout). |
| Reservation database integrity | User provided SQL verification of validated checks/foreign keys/exclusion constraint and RLS; reported 8/8 post-constraint checks passed. |
| Billing policy | Seven standalone billing policy checks passed in the editing environment; local integrated settings and receipt behavior require release regression. |
| Admin account management and settings | User reported successful operation; exact full test output not captured here. |
| Performance work | User reported slow-loading issues resolved after repository/availability, route and image optimization; no final repeatable latency benchmark supplied. |
| Source control | Backend/database commit 30de456, frontend commit a233739 and documentation commit 122b6ef pushed to origin/feature/final-verification. |
| Full release acceptance | Not yet documented as passed across all modules and target browsers; main merge, deployment and final regression remain pending at this baseline. |

## 9. Deployment and release constraints
- Run the backend and frontend builds using the committed project configuration; run targeted and environment-configured integration tests before release.
- Apply required historical SQL migrations to a backed-up test database in dependency order. Apply reservation integrity constraints, inventory schema and café billing settings as required. Remove obsolete loyalty schema only via the guarded cleanup migration; preserve data if the script refuses to drop nonempty tables.
- Use one frontend API base URL appropriate to local or hosted operation. Configure exact allowed frontend origins, database credentials, JWT secret and Google OAuth configuration privately.
- Serve the deployed application through HTTPS. Protect Supabase access, monitor connections/error logs, and verify device pairing/heartbeat with the intended hosted API.
- Verify receipt URLs from a phone, admin report authorization, service charge labels for both settings, booking date boundaries and a complete in-store session.
- Release only after critical defects are resolved, versioned source and documentation are reviewed, migrations and rollback/backup plans are ready, and verified results are recorded.

## 10. Open items and exclusions
Feature development is reported complete for the revised scope. Outstanding release tasks are full integration/regression verification, repository merge into develop and main, deployment, configuration/backup checks, and release documentation. Formal performance/load targets, accessibility conformance, cross-browser coverage and production readiness have not yet been established by complete test evidence.

Excluded from this version: loyalty/rewards, promotion discounts, standalone takeaway/online ordering, payment gateway, dynamic multi-currency/time-zone/brand configuration, interactive venue floor plan, individual product-rating analytics, supplier management, native mobile apps, multi-branch and physical table hardware installation.

The expected repository release tag is v1.0.0 after release gates are satisfied; this document's independent revision number is 1.1.

## 11. References
- Brew & Bloom Software Requirements Specification v1.0, dated 09 December 2026 (planning baseline).
- Brew & Bloom project completion documentation and reviewed source/implementation packages for reservation optimization, routes, inventory, loyalty removal, administrator accounts and settings.
- Git output supplied by project author for feature/final-verification, commits 30de456, a233739 and 122b6ef, 17 December 2026.
- User-reported functional verification and SQL constraint results from the development project.

The implementation reference is a reported local/pushed Git state. This revision was prepared from the supplied baseline, reviewed source excerpts and developer status; it is not an independent audit of the entire current repository.
