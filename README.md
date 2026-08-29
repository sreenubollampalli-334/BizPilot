🚀 BizPilot — Multi-Tenant Business Management Platform
> **Run your business from one place. Manage customers, products, inventory, invoices, sales orders, payments, and business operations through a secure, role-based platform.**
BizPilot is a full-stack multi-tenant business management platform built to help businesses centralize their day-to-day operations in one application.
Instead of managing customers, products, inventory, invoices, and payments across disconnected tools, BizPilot brings these workflows together while maintaining company-level data isolation, role-based access control, secure authentication, and backend-controlled business operations.
---
🎯 Why BizPilot?
As a business grows, managing operations across spreadsheets and disconnected applications becomes difficult.
Common problems include:
Customer information spread across different systems
Difficult inventory tracking
Manual invoice and payment management
Different access requirements for owners, managers, and customers
Lack of a centralized customer portal
Risk of exposing one company's data to another company
BizPilot was designed to solve these problems through one centralized platform.
The application is built around three fundamental questions:
```text
Who are you?
     ↓
Which company do you belong to?
     ↓
What are you allowed to do?
```
These principles drive the application's authentication, authorization, and data-access architecture.
---
✨ Key Features
🔐 Authentication & Authorization
User registration
User login
JWT-based authentication
Password hashing
Current authenticated-user endpoint
Role-based authorization
Protected routes
Active/inactive account handling
Backend authorization
---
👥 Role-Based Dashboards
BizPilot provides different experiences depending on the user's role.
Role	Purpose
👑 OWNER	Business administration
🧑‍💼 MANAGER	Business operations
👤 CUSTOMER	Customer self-service portal
Frontend routing provides the correct user experience, while backend authorization provides the actual security boundary.
---
🏢 Multi-Tenant Architecture
One of the most important architectural concepts in BizPilot is multi-tenancy.
Multiple companies can use the same application while keeping their business data isolated.
```text
                         BIZPILOT
                            |
             ┌──────────────┴──────────────┐
             ↓                             ↓
         COMPANY A                     COMPANY B
             |                             |
       ┌─────┼─────┐                 ┌─────┼─────┐
       ↓     ↓     ↓                 ↓     ↓     ↓
    Customers Products Inventory   Customers Products Inventory
       ↓     ↓     ↓                 ↓     ↓     ↓
    Invoices Payments Orders       Invoices Payments Orders
```
A user belonging to Company A must never be able to access Company B's business data.
Tenant relationship
```text
User
 ↓
CompanyMembership
 ↓
Company
 ↓
Company-owned resources
```
The backend validates the user's relationship with the requested company before allowing access to company-specific resources.
Important security principle
> **`companyId` received from the frontend is not treated as a security mechanism.**
The backend remains responsible for verifying company access.
For example:
```text
Company A User

/api/companies/1/customers
        ↓
       ALLOWED

/api/companies/2/customers
        ↓
Backend checks membership
        ↓
REJECTED if user does not belong to Company 2
```
This prevents cross-company data access.
---
👤 Customer Management
Businesses can manage their customers through BizPilot.
Customer capabilities
Create customers
View customers
Search customers
Filter customers
Update customers
Deactivate customers
Reactivate customers
Create customer login accounts
Customer information
Customer name
Business name
Email
Phone
Alternate phone
Address
City
State
Postal code
Country
GSTIN
Customer type
Customer status
---
🔑 Customer Portal
A key architectural decision in BizPilot is separating the Customer business entity from the User authentication entity.
```text
Customer
   |
   | Business information
   |
   ↓
User
   |
   | Authentication
   |
   ↓
CompanyMembership
   |
   | CUSTOMER role
   |
   ↓
Customer Dashboard
```
A business can create a customer record without automatically giving that customer login access.
When portal access is required:
```text
Business creates Customer
        ↓
Customer record
        ↓
Create Customer Account
        ↓
User created
        ↓
User linked to Customer
        ↓
CUSTOMER role assigned
        ↓
Customer Login
        ↓
Customer Dashboard
```
This provides a clean separation between:
Business data
Authentication
Authorization
---
📦 Categories & Products
Products are organized using categories.
```text
Company
   ↓
Category
   ↓
Product
   ↓
Inventory
```
Category Management
Create category
View categories
Update category
Deactivate category
Reactivate category
Each category belongs to a specific company.
Product Management
Create product
View products
View individual product
Update product
Deactivate product
Reactivate product
Associate products with categories
---
📊 Inventory Management
Inventory is designed as more than simple CRUD.
BizPilot supports:
Stock increases
Stock decreases
Stock adjustments
Stock movement history
Low-stock detection
Product-level inventory tracking
Example:
```text
Opening Stock
      ↓
Stock Increase
      ↓
Sales
      ↓
Stock Decrease
      ↓
Stock Adjustment
      ↓
Current Stock
```
Stock-changing operations should be handled transactionally and movement history provides visibility into inventory changes.
---
🧾 Sales Orders
BizPilot supports the sales-order lifecycle.
```text
Created
   ↓
Confirmed
   ↓
Delivered
   ↓
Completed
```
Orders can also be cancelled where permitted.
Supported operations
Create order
View orders
View individual order
Update order
Confirm order
Deliver order
Complete order
Cancel order
Retrieve customer-specific orders
---
💳 Razorpay Payment Integration
BizPilot integrates Razorpay for online invoice payments.
The payment architecture is designed so that the frontend does not independently decide whether a payment was successful.
```text
Invoice
   ↓
Backend creates Razorpay Order
   ↓
Razorpay Checkout
   ↓
Customer completes payment
   ↓
Backend verifies payment
   ↓
Database updated
   ↓
Frontend refreshes
```
Payment security principle
> **The backend is the source of truth for payment status.**
The application does not simply trust a browser message such as:
```text
"Payment Successful"
```
Instead, the backend verifies the payment before updating business records.
This approach helps protect financial state from client-side manipulation.
---
🐛 Real Engineering Challenges Solved
BizPilot was developed as a real full-stack application, and several practical engineering problems were encountered during development.
---
1️⃣ Hardcoded Company ID Problem
Problem
Some frontend modules initially used:
```javascript
const companyId = 1;
```
This worked for the first company but failed when another company logged in.
Solution
The company ID is obtained from the authenticated user's information returned by the backend.
The backend additionally verifies company membership and company ownership of requested resources.
Lesson
> **Frontend companyId is a convenience. Backend authorization is the security boundary.**
---
2️⃣ Customer Payments Blank Page
Problem
Clicking:
```text
Customer → Payments
```
resulted in a blank page.
Investigation
The browser console showed:
```text
No routes matched location "/customer/payments"
```
Root Cause
The problem was with the React Router configuration rather than the payment API.
Solution
The missing route was identified and corrected.
Lesson
> **Identify the failing layer before changing code.**
---
3️⃣ Payment State Synchronization
Problem
The payment provider showed a successful payment while BizPilot still displayed the invoice as unpaid.
Debugging approach
The complete flow was traced:
```text
Razorpay
   ↓
Payment Verification API
   ↓
Backend Service
   ↓
Database
   ↓
Frontend State
```
Solution
The backend payment state was treated as authoritative and the frontend refreshed invoice/payment information after successful verification.
Lesson
> **When an integration appears broken, trace the complete data flow instead of changing random parts of the application.**
---
🔒 Security Architecture
Security is implemented across multiple layers.
Authentication
```text
Login
  ↓
Credentials verified
  ↓
JWT generated
  ↓
Frontend stores token
  ↓
Bearer token sent with requests
  ↓
Backend authenticates request
```
Authorization
```text
JWT
 ↓
Authenticated User
 ↓
Company Membership
 ↓
Role
 ↓
Resource Authorization
```
Security principles
JWT authentication
Password hashing
Role-based authorization
Company-level access control
Company-aware queries
Request validation
Protected APIs
Backend authorization
No reliance on frontend authorization alone
> **Hiding a button in React is not security.**
Even if the frontend hides an Owner-only feature from a Manager, the Manager could still attempt to call the API directly.
Therefore, authorization must be enforced by the backend.
---
🏗️ System Architecture
```text
                         ┌────────────────────┐
                         │       React        │
                         │      Frontend      │
                         └─────────┬──────────┘
                                   │
                              Axios / REST
                                   │
                                   ↓
                         ┌────────────────────┐
                         │    Spring Boot     │
                         │        API         │
                         └─────────┬──────────┘
                                   │
               ┌───────────────────┼───────────────────┐
               ↓                   ↓                   ↓
       Spring Security       Business Services       JWT
               │                   │
               └───────────────────┼───────────────────┘
                                   ↓
                         ┌────────────────────┐
                         │  JPA / Hibernate   │
                         └─────────┬──────────┘
                                   │
                                   ↓
                         ┌────────────────────┐
                         │       MySQL        │
                         └────────────────────┘

                                   │
                                   ↓
                            Razorpay API
```
---
🧩 Technology Stack
Frontend
React
React Router
Axios
Tailwind CSS
JavaScript
Backend
Java
Spring Boot
Spring Security
JWT
Spring Data JPA
Hibernate
Jakarta Validation
Lombok
OpenAPI / Swagger
Database
MySQL
Payment Integration
Razorpay
---
🗂️ Major Modules
```text
BizPilot
│
├── Authentication
│   ├── Registration
│   ├── Login
│   ├── JWT
│   └── Authorization
│
├── Company
│   ├── Company
│   ├── Membership
│   └── Roles
│
├── Customers
│   ├── Customer CRUD
│   ├── Customer Account
│   └── Customer Portal
│
├── Categories
│   └── Category Management
│
├── Products
│   └── Product Management
│
├── Inventory
│   ├── Stock
│   ├── Adjustments
│   ├── Movements
│   └── Low Stock
│
├── Sales Orders
│   └── Order Lifecycle
│
├── Invoices
│   └── Invoice Management
│
├── Payments
│   └── Razorpay Integration
│
└── Notifications
    └── Business Alerts
```
---
🔄 Typical Owner Flow
```text
Landing Page
      ↓
Registration
      ↓
Company Created
      ↓
Owner Account
      ↓
Login
      ↓
Owner Dashboard
      ↓
Categories
      ↓
Products
      ↓
Inventory
      ↓
Customers
      ↓
Invoices
      ↓
Payments
```
---
🔄 Typical Customer Flow
```text
Customer Created by Business
          ↓
Customer Account Created
          ↓
User + Customer Relationship
          ↓
CUSTOMER Membership
          ↓
Customer Login
          ↓
Customer Dashboard
          ↓
Profile
Invoices
Payments
Orders
```
---
🧪 Testing Strategy
Important test scenarios include:
Authentication
Valid registration
Duplicate email
Invalid password
Invalid login
Inactive user
Valid JWT
Invalid JWT
Multi-Tenancy
```text
Company A Login
      ↓
Company A Data → ALLOWED

Company B Data → MUST BE REJECTED
```
Authorization
Test:
Owner access
Manager access
Customer access
Unauthorized API requests
Direct URL manipulation
Manual API requests
Payments
Test:
Successful payment
Invalid signature
Duplicate verification
Incorrect payment information
Database update
Frontend refresh
Frontend
Test:
Protected routes
Direct URL access
Browser refresh
Missing routes
API failures
Loading states
---
🚀 Local Development
Backend
Configure the database and application properties.
Example environment variables:
```text
DB_URL=...
DB_USERNAME=...
DB_PASSWORD=...
JWT_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
```
Run the backend:
```bash
mvn spring-boot:run
```
Backend:
```text
http://localhost:8080
```
---
Frontend
Install dependencies:
```bash
npm install
```
Start the development server:
```bash
npm run dev
```
Frontend:
```text
http://localhost:5173
```
---
🔐 Production Security Checklist
Before deploying BizPilot to production:
[ ] Remove hardcoded company IDs
[ ] Audit company-scoped queries
[ ] Verify all role permissions
[ ] Use HTTPS
[ ] Store secrets in environment variables
[ ] Never commit JWT secrets
[ ] Never commit Razorpay secrets
[ ] Configure production CORS
[ ] Add centralized exception handling
[ ] Add payment idempotency
[ ] Add payment webhooks
[ ] Add audit logging
[ ] Add automated integration tests
[ ] Add database migrations
[ ] Add monitoring
[ ] Add database backups
---
📈 Future Improvements
Potential production enhancements include:
Customer email invitations
Password reset
Email verification
Two-factor authentication
Razorpay webhooks
Payment idempotency
Advanced analytics
Business reports
PDF/Excel exports
Pagination
Advanced search
Audit logs
Activity timelines
Automated invoice reminders
Email/SMS notifications
Cloud deployment
CI/CD pipeline
Automated test coverage
Application monitoring
---
💡 Engineering Lessons
The biggest lesson from BizPilot is that a real application is much more than CRUD.
Authentication vs Authorization
```text
Authentication
     ↓
Who are you?

Authorization
     ↓
What are you allowed to do?
```
Multi-Tenancy
```text
Who are you?
      +
Which company?
      +
Which resource?
      ↓
Should access be allowed?
```
Payment Security
```text
Frontend says payment succeeded
              ↓
          Don't trust it
              ↓
Backend verifies payment
              ↓
Database becomes source of truth
```
Debugging
Instead of randomly changing code:
```text
Browser
   ↓
React
   ↓
Router
   ↓
Axios
   ↓
Controller
   ↓
Service
   ↓
Repository
   ↓
Database
```
The goal is to identify exactly which layer is failing before making a change.
---
🏆 Why This Project Is Interesting
BizPilot demonstrates practical experience with:
Full-stack development
REST API development
React
Spring Boot
Spring Security
JWT authentication
Role-based access control
Multi-tenancy
Database design
JPA/Hibernate
Customer portals
Inventory management
Sales-order workflows
Invoice management
Payment gateway integration
API integration
Frontend routing
Debugging
Security architecture
Business workflow design
> **BizPilot was built not just to demonstrate that I can create CRUD applications, but to demonstrate that I can reason about security, data isolation, integrations, failures, and real-world business workflows.**
---
👨‍💻 Architecture Philosophy
The core engineering principle behind BizPilot is:
> **“The frontend creates the experience. The backend protects the business.”**
The frontend provides the user experience.
The backend determines what the user is actually allowed to do.
The database maintains persistent business state.
External services such as Razorpay are integrated through controlled backend workflows.
---
📌 Project Summary
Area	Implementation
Architecture	Full-Stack Multi-Tenant SaaS
Frontend	React
Backend	Spring Boot
Security	Spring Security + JWT
Database	MySQL
ORM	JPA / Hibernate
Validation	Jakarta Validation
Payments	Razorpay
Roles	Owner / Manager / Customer
Authorization	Company Membership + Role
API Style	REST
API Documentation	OpenAPI / Swagger
---
🎯 Recruiter Quick View
BizPilot is a full-stack multi-tenant SaaS business management platform built using React and Spring Boot.
The platform enables businesses to manage customers, products, inventory, sales orders, invoices and payments through role-specific Owner, Manager and Customer experiences.
The application focuses on secure authentication, company-level tenant isolation, role-based authorization, customer portal access, inventory workflows and Razorpay payment verification.
The most challenging engineering areas were multi-tenant data isolation, dynamic company identification, customer authentication, payment-state synchronization and debugging frontend/backend integration issues.
---
⭐ Final Takeaway
> **BizPilot represents my approach to building software beyond CRUD — starting from a business problem, designing the architecture, implementing the features, handling security and multi-tenancy, debugging real integration issues, and thinking about how the system can evolve toward production.**
---
👨‍💻 Built With
React • Java • Spring Boot • Spring Security • JWT • JPA • Hibernate • MySQL • Razorpay • REST APIs
