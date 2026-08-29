import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Landing from "../pages/Landing";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Invoices from "../pages/Invoices";
import InvoiceDetails from "../pages/InvoiceDetails";
import OwnerPayments from "../pages/OwnerPayments";
import Customers from "../pages/Customers";
import CreateCustomer from "../pages/CreateCustomer";
import CustomerDetails from "../pages/CustomerDetails";
import EditCustomer from "../pages/EditCustomer";
import SalesOrders from "../pages/SalesOrders";
import CreateSalesOrder from "../pages/CreateSalesOrder";
import SalesOrderDetails from "../pages/SalesOrderDetails";
import CreateInvoice from "../pages/CreateInvoice";
import Products from "../pages/Products";
import CreateProduct from "../pages/CreateProduct";
import ProductDetails from "../pages/ProductDetails";
import OwnerInventory from "../pages/OwnerInventory";
import OwnerReports from "../pages/OwnerReports";
import OwnerActivity from "../pages/owner/OwnerActivity";
import PaymentReminders from "../pages/owner/PaymentReminders";
import Expenses from "../pages/Expenses";
import CreateExpense from "../pages/CreateExpense";
import EditExpense from "../pages/EditExpense";
import CashFlow from "../pages/CashFlow";
import PurchaseOrders from "../pages/PurchaseOrders";
import CreatePurchaseOrder from "../pages/CreatePurchaseOrder";
import PurchaseOrderDetails from "../pages/PurchaseOrderDetails";
import Suppliers from "@/pages/Suppliers";
import SupplierPayments from "../pages/SupplierPayments";
import CompanySettings from "../pages/CompanySettings";
import TeamManagement from "@/pages/owner/TeamManagement";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import ManagerLayout from "../components/layout/ManagerLayout";
import OwnerLayout from "@/components/layout/OwnerLayout";
import RoleProtectedRoute from "../components/auth/RoleProtectedRoute";
import ManagerReceivables from "../pages/manager/ManagerReceivables";
import ManagerSalesOrders from "../pages/manager/ManagerSalesOrders";
import ManagerProfile from "../pages/manager/ManagerProfile";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import CustomerLayout from "../components/layout/CustomerLayout";
import CustomerOrders from "@/pages/customer/CustomerOrders";
import CustomerOrderDetails from "@/pages/customer/CustomerOrderDetails";
import CustomerInvoices from "../pages/customer/CustomerInvoices";
import CustomerInvoiceDetails from "@/pages/customer/CustomerInvoiceDetails";
import CustomerPayments from "@/pages/customer/CustomerPayments";
import CustomerProfile from "@/pages/customer/CustomerProfile";
import Categories from "@/pages/Categories";


export default function AppRoutes() {

  return (

    <BrowserRouter>

      <Routes>


        {/* =====================================================
            PUBLIC ROUTES
        ===================================================== */}

        <Route
          path="/"
          element={<Landing />}
        />
        <Route
  path="/register"
  element={<Register />}
/>

        <Route
          path="/login"
          element={<Login />}
        />


        {/* =====================================================
            OWNER DASHBOARD
        ===================================================== */}

        <Route
          path="/dashboard"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <Dashboard />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            INVOICES
        ===================================================== */}

        <Route
          path="/invoices"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <Invoices />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/invoices/new"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <CreateInvoice />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/invoices/:invoiceId"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <InvoiceDetails />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            CUSTOMER MANAGEMENT
        ===================================================== */}

        <Route
          path="/customers"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <Customers />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/customers/new"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <CreateCustomer />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/customers/:customerId"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <CustomerDetails />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/customers/:customerId/edit"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <EditCustomer />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            SALES ORDERS
        ===================================================== */}

        <Route
          path="/sales-orders"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <SalesOrders />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/sales-orders/new"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <CreateSalesOrder />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/sales-orders/:orderId"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <SalesOrderDetails />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            PAYMENTS
        ===================================================== */}

        <Route
          path="/payments"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerPayments />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            PRODUCTS
        ===================================================== */}

        <Route
          path="/products"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <Products />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/products/create"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <CreateProduct />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/products/:productId"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <ProductDetails />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            INVENTORY
        ===================================================== */}

        <Route
          path="/inventory"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerInventory />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            REPORTS
        ===================================================== */}

        <Route
          path="/reports"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerReports />
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            OWNER ACTIVITY
        ===================================================== */}

        <Route
          path="/activity"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <OwnerActivity />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            PAYMENT REMINDERS
        ===================================================== */}

        <Route
          path="/payment-reminders"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <PaymentReminders />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            EXPENSES — OWNER ONLY
        ===================================================== */}

        <Route
          path="/expenses"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <Expenses />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/expenses/new"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <CreateExpense />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/expenses/:expenseId/edit"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <EditExpense />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            CASH FLOW — OWNER ONLY
        ===================================================== */}

        <Route
          path="/cash-flow"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <CashFlow />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            PURCHASE ORDERS
        ===================================================== */}

        <Route
          path="/purchase-orders"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerLayout>
                <PurchaseOrders />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/purchase-orders/new"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerLayout>
                <CreatePurchaseOrder />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/purchase-orders/:purchaseOrderId"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerLayout>
                <PurchaseOrderDetails />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            SUPPLIERS
        ===================================================== */}

        <Route
          path="/suppliers"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER", "MANAGER"]}
            >
              <OwnerLayout>
                <Suppliers />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            SUPPLIER PAYMENTS — OWNER ONLY
        ===================================================== */}

        <Route
          path="/supplier-payments"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <SupplierPayments />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            COMPANY SETTINGS — OWNER ONLY
        ===================================================== */}

        <Route
          path="/settings/company"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <CompanySettings />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            TEAM MANAGEMENT — OWNER ONLY
        ===================================================== */}

        <Route
          path="/settings/team"
          element={
            <RoleProtectedRoute
              allowedRoles={["OWNER"]}
            >
              <OwnerLayout>
                <TeamManagement />
              </OwnerLayout>
            </RoleProtectedRoute>
          }
        />


        {/* =====================================================
            MANAGER DASHBOARD
        ===================================================== */}

        <Route
          path="/manager/dashboard"
          element={
            <RoleProtectedRoute
              allowedRoles={[
                "OWNER",
                "MANAGER"
              ]}
            >
              <ManagerLayout>
                <ManagerDashboard />
              </ManagerLayout>
            </RoleProtectedRoute>
          }
        />
        <Route
  path="/manager/receivables"
  element={
    <ManagerLayout>
      <ManagerReceivables />
    </ManagerLayout>
  }
/>
<Route
  path="/manager/sales-orders"
  element={
    <ManagerLayout>
      <ManagerSalesOrders />
    </ManagerLayout>
  }
/>
<Route
  path="/manager/profile"
  element={
    <ManagerLayout>
      <ManagerProfile />
    </ManagerLayout>
  }
/>
<Route
  path="/customer/dashboard"
  element={
    <CustomerLayout>
      <CustomerDashboard />
    </CustomerLayout>
  }
/>
<Route
  path="/customer/orders"
  element={
    <CustomerLayout>
      <CustomerOrders />
    </CustomerLayout>
  }
/>
<Route
  path="/customer/orders/:orderId"
  element={
    <CustomerLayout>
      <CustomerOrderDetails />
    </CustomerLayout>
  }
/>
<Route
  path="/customer/invoices"
  element={
    <CustomerLayout>
      <CustomerInvoices />
    </CustomerLayout>
  }
/>
<Route
  path="/customer/invoices/:invoiceId"
  element={
    <CustomerLayout>
      <CustomerInvoiceDetails />
    </CustomerLayout>
  }
/>
<Route
  path="/customer/payments"
  element={
    <CustomerLayout>
      <CustomerPayments />
    </CustomerLayout>
  }
/>
<Route
  path="/customer/profile"
  element={
    <CustomerLayout>
      <CustomerProfile />
    </CustomerLayout>
  }
/>
<Route
  path="/categories"
  element={
    <RoleProtectedRoute
      allowedRoles={[
        "OWNER",
        "MANAGER"
      ]}
    >
      <Categories />
    </RoleProtectedRoute>
  }
/>

      </Routes>

    </BrowserRouter>
  );
}