# BizFlow OS — Technical Design Document
### Version 1.1 · Companion to PRD v1.0 · Phase 2: Architecture, Data Model & API Plan
**Stack: Java (Spring Boot) · React · MySQL**

---

## 1. Purpose of This Document

The PRD defined **what** we're building and **why**. This document defines **how**:
system architecture, database schema, and the API contract for every MVP module,
built on the chosen stack — **Java/Spring Boot, React, and MySQL**.

This is the blueprint the engineering team will scaffold code from in Phase 3.

---

## 2. High-Level Architecture

BizFlow OS is a **multi-tenant SaaS** — many businesses (tenants) share the same
application and database infrastructure, but their data is fully isolated.

```
                                ┌─────────────────────┐
                                │   Web Client (SPA)   │
                                │      React (Vite)     │
                                └──────────┬───────────┘
                                           │ HTTPS (REST/JSON)
                                           ▼
                                ┌─────────────────────┐
                                │   Nginx / API GW     │
                                │  (reverse proxy,      │
                                │   load balancer, TLS)│
                                └──────────┬───────────┘
                                           │
                                           ▼
                                ┌─────────────────────┐
                                │   Spring Boot App     │
                                │  ──────────────────   │
                                │  • Spring Security     │
                                │    (JWT + RBAC)        │
                                │  • Spring Web (REST)   │
                                │  • Spring Data JPA     │
                                │    (Hibernate → MySQL) │
                                │  • Razorpay Java SDK   │
                                └──────────┬───────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    ▼                                             ▼
          ┌──────────────────┐                         ┌──────────────────────┐
          │     MySQL 8        │                         │  Object Storage        │
          │  (primary DB,      │                         │  (S3-compatible —      │
          │  multi-tenant)     │                         │  invoice PDFs, images) │
          └──────────────────┘                         └──────────────────────┘
                    │
                    ▼
          ┌──────────────────────┐
          │  Async / Scheduled Jobs │
          │  (Spring @Async,         │
          │   @Scheduled, or Quartz) │
          │  — invoice PDF gen,       │
          │    email, report export   │
          └──────────────────────┘
```

**Key architectural decisions for MVP:**

| Decision | Choice | Why |
|---|---|---|
| Architecture style | **Modular monolith** (single Spring Boot app, package-by-feature: `auth`, `inventory`, `orders`, `billing`, `reports`, etc.) | Faster to build and deploy/debug for MVP scale. Split into microservices later only if a specific module (e.g. billing) needs to scale independently |
| Backend framework | **Java 17+ / Spring Boot 3.x** | Mature ecosystem; Spring Security handles JWT/RBAC cleanly; Spring Data JPA maps directly onto the schema below |
| Frontend | **React (Vite)** SPA consuming the REST API | Decoupled from the backend, so a future mobile app can reuse the same API |
| Database | **MySQL 8 (InnoDB)** | Transactional (needed for order-creation + stock-decrement consistency); wide hosting support |
| Multi-tenancy model | **Shared DB, `business_id` on every table (row-level isolation)** | Simplest to implement and scale for MVP. Enforced centrally via a Hibernate filter or a base `Repository`/`Specification` pattern — not left to per-query discipline |
| API style | **REST + JSON** | Straightforward tooling, matches MVP needs |
| Auth | **JWT (access + refresh token pattern)** via Spring Security | Stateless, scales horizontally, pairs with `@PreAuthorize`-based RBAC annotations |
| File storage | **Object storage (S3-compatible)** for invoice PDFs, product images | Keeps MySQL lean; cheap; CDN-friendly |
| PDF generation | **iText / OpenPDF** (Java libraries) | Native to the Java stack for GST invoice generation, no extra service needed |
| Background jobs | **Spring `@Async` / `@Scheduled`**, upgrade to Quartz if scheduling needs grow | Invoice PDF generation, report exports, and email sending shouldn't block the request thread |

---

## 3. Multi-Tenancy & RBAC Model

Every business that signs up is a **tenant**. Every core table carries a `business_id`
foreign key, and every JPA repository query is scoped to the logged-in user's
business — enforced via a shared base specification/filter, not left to each
controller to remember.

**Roles (from PRD personas):**

| Role | Scope |
|---|---|
| `OWNER` | Full access — billing, employees, all reports, settings |
| `MANAGER` | Operations — inventory, orders, customers, vendors, reports (no billing/subscription settings) |
| `EMPLOYEE` | Day-to-day — create orders/invoices, view stock, view customers (no reports, no settings) |

Implemented with Spring Security's `@PreAuthorize("hasRole('OWNER')")` style
annotations at the controller/service method level, backed by a `role` enum column
on `users`.

---

## 4. Database Schema (MVP)

Relational schema, **MySQL 8 / InnoDB**. Primary keys are `BIGINT AUTO_INCREMENT`
(idiomatic for JPA/Hibernate entities and slightly cheaper to index than UUIDs at
this scale). All business-scoped tables include `business_id` and standard
`created_at` / `updated_at` timestamps.

### 4.1 Core / Auth

**businesses**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| name | VARCHAR(255) | |
| business_type | VARCHAR(50) | grocery, electronics, medical, etc. |
| gst_number | VARCHAR(20) | nullable |
| address | VARCHAR(500) | |
| phone | VARCHAR(20) | |
| created_at | DATETIME | |

**users**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| business_id | BIGINT FK → businesses(id) | indexed |
| name | VARCHAR(255) | |
| email | VARCHAR(255) | unique index |
| password_hash | VARCHAR(255) | BCrypt via Spring Security |
| role | ENUM('OWNER','MANAGER','EMPLOYEE') | |
| is_email_verified | BOOLEAN | default false |
| status | ENUM('ACTIVE','INVITED','DISABLED') | |
| created_at | DATETIME | |

**refresh_tokens**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| user_id | BIGINT FK → users(id) | |
| token_hash | VARCHAR(255) | |
| expires_at | DATETIME | |
| revoked | BOOLEAN | default false |

### 4.2 Inventory

**categories**
| Column | Type |
|---|---|
| id | BIGINT PK, AUTO_INCREMENT |
| business_id | BIGINT FK |
| name | VARCHAR(255) |

**products**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| business_id | BIGINT FK | indexed |
| category_id | BIGINT FK → categories(id) | nullable |
| name | VARCHAR(255) | |
| sku | VARCHAR(100) | |
| description | TEXT | |
| unit_price | DECIMAL(12,2) | |
| tax_rate | DECIMAL(5,2) | for GST calc |
| unit | VARCHAR(20) | e.g. pcs, kg, litre |
| reorder_threshold | INT | for low-stock alerts |
| status | ENUM('ACTIVE','ARCHIVED') | |

**inventory_stock**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| product_id | BIGINT FK → products(id) | unique index (1:1) |
| quantity_on_hand | INT | |
| last_updated_at | DATETIME | |

**inventory_movements** *(audit trail for every stock change)*
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| product_id | BIGINT FK | indexed |
| change_type | ENUM('PURCHASE','SALE','ADJUSTMENT','RETURN') | |
| quantity_delta | INT | +/- |
| reference_id | BIGINT | order_id or purchase_order_id |
| created_at | DATETIME | |

### 4.3 Customers & Vendors

**customers**
| Column | Type |
|---|---|
| id | BIGINT PK, AUTO_INCREMENT |
| business_id | BIGINT FK |
| name | VARCHAR(255) |
| phone | VARCHAR(20) |
| email | VARCHAR(255) |
| address | VARCHAR(500) |
| created_at | DATETIME |

**vendors**
| Column | Type |
|---|---|
| id | BIGINT PK, AUTO_INCREMENT |
| business_id | BIGINT FK |
| name | VARCHAR(255) |
| contact_phone | VARCHAR(20) |
| contact_email | VARCHAR(255) |
| address | VARCHAR(500) |

**purchase_orders**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| business_id | BIGINT FK | |
| vendor_id | BIGINT FK | |
| status | ENUM('DRAFT','ORDERED','RECEIVED','CANCELLED') | |
| total_amount | DECIMAL(12,2) | |
| created_at | DATETIME | |

**purchase_order_items**
| Column | Type |
|---|---|
| id | BIGINT PK, AUTO_INCREMENT |
| purchase_order_id | BIGINT FK |
| product_id | BIGINT FK |
| quantity | INT |
| unit_cost | DECIMAL(12,2) |

### 4.4 Orders & Billing

**orders**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| business_id | BIGINT FK | indexed |
| customer_id | BIGINT FK | nullable (walk-in) |
| created_by | BIGINT FK → users(id) | |
| status | ENUM('PENDING','COMPLETED','CANCELLED') | |
| subtotal | DECIMAL(12,2) | |
| tax_total | DECIMAL(12,2) | |
| grand_total | DECIMAL(12,2) | |
| created_at | DATETIME | |

**order_items**
| Column | Type |
|---|---|
| id | BIGINT PK, AUTO_INCREMENT |
| order_id | BIGINT FK |
| product_id | BIGINT FK |
| quantity | INT |
| unit_price | DECIMAL(12,2) |
| tax_rate | DECIMAL(5,2) |
| line_total | DECIMAL(12,2) |

**invoices**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| order_id | BIGINT FK | unique index (1:1) |
| invoice_number | VARCHAR(50) | sequential, per business per financial year |
| pdf_url | VARCHAR(500) | object storage link |
| gst_details | JSON | CGST/SGST/IGST breakdown |
| issued_at | DATETIME | |

**payments**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT PK, AUTO_INCREMENT | |
| invoice_id | BIGINT FK | |
| razorpay_payment_id | VARCHAR(100) | |
| amount | DECIMAL(12,2) | |
| status | ENUM('PENDING','SUCCESS','FAILED','REFUNDED') | |
| method | VARCHAR(30) | card, upi, cash, etc. |
| paid_at | DATETIME | |

### 4.5 Employees

**attendance** *(MVP-lite; PRD lists this under employee tracking)*
| Column | Type |
|---|---|
| id | BIGINT PK, AUTO_INCREMENT |
| user_id | BIGINT FK |
| date | DATE |
| check_in | DATETIME |
| check_out | DATETIME |

### 4.6 Entity Relationship Summary

```
businesses 1──* users
businesses 1──* products ──1 categories
products 1──1 inventory_stock
products 1──* inventory_movements
businesses 1──* customers
businesses 1──* vendors ──* purchase_orders ──* purchase_order_items
businesses 1──* orders ──* order_items ──1 products
orders 1──1 invoices ──1..* payments
users 1──* attendance
```

**JPA note:** each table above maps to a Spring Data JPA `@Entity`. Relationships
use `@ManyToOne`/`@OneToMany` with `FetchType.LAZY` by default to avoid
over-fetching, and `business_id` scoping is applied through a shared
`@Filter`/`Specification` base class so no repository method can accidentally
query across tenants.

---

## 5. API Plan (REST)

Base path: `/api/v1`. All routes except auth require `Authorization: Bearer <JWT>`
and are scoped to the caller's `business_id` automatically via the Spring Security
context. Controllers stay thin; business logic and tenant-scoping live in the
service layer.

### 5.1 Auth
| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create business + owner account |
| POST | `/auth/login` | Returns access + refresh token |
| POST | `/auth/refresh` | Rotate access token |
| POST | `/auth/logout` | Revoke refresh token |
| POST | `/auth/forgot-password` | Sends reset email |
| POST | `/auth/reset-password` | Sets new password |
| GET | `/auth/verify-email/{token}` | Confirms email |

### 5.2 Users & RBAC
| Method | Route | Description |
|---|---|---|
| GET | `/users` | List team members (owner/manager) |
| POST | `/users/invite` | Invite employee/manager |
| PATCH | `/users/{id}/role` | Change role (owner only) |
| PATCH | `/users/{id}/status` | Disable/enable user |

### 5.3 Dashboard
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard/summary` | Revenue, orders today, low-stock count |
| GET | `/dashboard/sales-chart?range=` | Time-series sales data |
| GET | `/dashboard/low-stock` | Products under reorder threshold |
| GET | `/dashboard/recent-orders` | Last N orders |

### 5.4 Inventory
| Method | Route | Description |
|---|---|---|
| GET | `/products` | List, with search/filter/pagination (Spring Data `Pageable`) |
| POST | `/products` | Create product |
| GET | `/products/{id}` | Get product detail |
| PATCH | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Archive/delete product |
| GET | `/categories` | List categories |
| POST | `/categories` | Create category |
| PATCH | `/products/{id}/stock` | Manual stock adjustment |
| GET | `/products/{id}/movements` | Stock movement history |

### 5.5 Customers
| Method | Route | Description |
|---|---|---|
| GET | `/customers` | List/search customers |
| POST | `/customers` | Add customer |
| GET | `/customers/{id}` | Detail + purchase history |
| PATCH | `/customers/{id}` | Update contact info |

### 5.6 Vendors & Purchase Orders
| Method | Route | Description |
|---|---|---|
| GET | `/vendors` | List vendors |
| POST | `/vendors` | Add vendor |
| PATCH | `/vendors/{id}` | Update vendor |
| GET | `/purchase-orders` | List POs |
| POST | `/purchase-orders` | Create PO |
| PATCH | `/purchase-orders/{id}/status` | Mark ordered/received |

### 5.7 Orders & Billing
| Method | Route | Description |
|---|---|---|
| GET | `/orders` | List orders, filter by status/date |
| POST | `/orders` | Create order (transactional — auto-decrements stock) |
| GET | `/orders/{id}` | Order detail |
| PATCH | `/orders/{id}/status` | Update status |
| POST | `/orders/{id}/invoice` | Generate GST invoice (PDF via iText, async job) |
| GET | `/invoices/{id}` | Get invoice metadata + PDF link |

### 5.8 Payments
| Method | Route | Description |
|---|---|---|
| POST | `/payments/create-order` | Create Razorpay order (Razorpay Java SDK) |
| POST | `/payments/webhook` | Razorpay webhook (payment confirmation) |
| GET | `/payments` | Payment history, filterable |

### 5.9 Reports
| Method | Route | Description |
|---|---|---|
| GET | `/reports/sales?from=&to=` | Sales report data |
| GET | `/reports/inventory` | Inventory valuation/status report |
| GET | `/reports/sales/export?format=pdf\|xlsx` | Export sales report |
| GET | `/reports/inventory/export?format=pdf\|xlsx` | Export inventory report |

### 5.10 Attendance (lightweight, MVP)
| Method | Route | Description |
|---|---|---|
| POST | `/attendance/check-in` | Mark check-in |
| POST | `/attendance/check-out` | Mark check-out |
| GET | `/attendance?user_id=&date=` | View records |

---

## 6. Non-Functional Design Notes

| Requirement (from PRD) | How the architecture addresses it |
|---|---|
| **Secure** | Spring Security + JWT + method-level RBAC (`@PreAuthorize`); BCrypt password hashing; row-level tenant isolation enforced centrally; HTTPS everywhere; Razorpay handles PCI-sensitive card data — we never store it |
| **Fast** | MySQL indexes on `business_id`, `product_id`, `order_id`; PDF generation & report exports run as `@Async` background jobs, not inline in the request thread |
| **Scalable** | Stateless Spring Boot app instances behind Nginx/load balancer scale horizontally; JWT auth means no server-side session state |
| **Responsive / Mobile Friendly** | Frontend concern — handled via responsive design in the React SPA; API is UI-agnostic so a future mobile app reuses the same endpoints |
| **Reliable** | `@Transactional` boundaries around order creation + stock decrement (prevents overselling); webhook retries for payment confirmation |

---

## 7. Suggested Project Structure (Backend)

```
bizflow-backend/
├── src/main/java/com/bizflow/
│   ├── auth/            → controllers, services, JWT filter
│   ├── users/
│   ├── inventory/        → products, categories, stock
│   ├── customers/
│   ├── vendors/          → vendors, purchase orders
│   ├── orders/
│   ├── billing/          → invoices, GST calc, PDF generation
│   ├── payments/         → Razorpay integration
│   ├── reports/
│   ├── attendance/
│   ├── common/           → base entities, tenant-scoping filter, exceptions
│   └── config/           → Spring Security config, CORS, Swagger/OpenAPI
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/     → Flyway migration scripts (recommended over JPA auto-DDL)
└── pom.xml
```

**Recommendation:** use **Flyway** (or Liquibase) for MySQL schema migrations
rather than relying on Hibernate's `ddl-auto`, so schema changes are versioned
and reviewable — important once the team grows past one developer.

---

## 8. Open Questions to Resolve Before Coding

1. **Hosting/infra**: Cloud provider (AWS/GCP/Azure) and region (India-based recommended for latency + GST/data residency)? EC2/App Runner vs. containerized on ECS/EKS?
2. **File storage provider**: AWS S3 vs. Cloudflare R2 vs. others, for invoice PDFs and product images?
3. **Invoice numbering rule**: Sequential per business, reset per financial year? (Common GST requirement — needs confirming with your accounting/compliance side.)
4. **Email provider**: For verification/reset emails — SES, SendGrid, or similar, called from a Spring `@Async` mail service?
5. **Multi-currency?**: Assuming INR-only for MVP given the GST focus — confirm.
6. **Build/deploy**: Docker for the Spring Boot app + MySQL, or a managed MySQL (RDS/Cloud SQL)?

---

## 9. Next Steps (Phase 3)

Once the open questions above are settled, Phase 3 will scope:
- Repo structure & environment setup (Spring Boot + React, monorepo or two repos)
- Flyway migrations from this schema
- Auth module implementation (JWT + Spring Security + RBAC)
- First vertical slice (e.g., Products + Inventory end-to-end) as a walking skeleton
