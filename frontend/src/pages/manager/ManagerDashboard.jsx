import { useEffect, useState } from "react";
import axios from "axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const API_URL = "http://localhost:8080";

export default function ManagerDashboard() {

  const [dashboard, setDashboard] = useState(null);

  const [salesPerformance, setSalesPerformance] =
    useState(null);

  const [orderStatus, setOrderStatus] =
    useState(null);

  // ==========================================
  // LOW STOCK PRODUCTS
  // ==========================================

  const [lowStockProducts, setLowStockProducts] =
    useState([]);

  // ==========================================
  // PENDING INVOICES
  // ==========================================

  const [pendingInvoices, setPendingInvoices] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ==========================================
  // FETCH DASHBOARD
  // ==========================================

  const fetchDashboard = async () => {

    try {

      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");


      // ========================================
      // MAIN DASHBOARD
      // ========================================

      const response =
        await axios.get(
          `${API_URL}/api/manager/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );


      console.log(
        "MANAGER DASHBOARD:",
        response.data
      );


      setDashboard(
        response.data
      );


      // ========================================
      // SALES PERFORMANCE
      // ========================================

      const salesResponse =
        await axios.get(
          `${API_URL}/api/manager/dashboard/sales-performance`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );


      console.log(
        "SALES PERFORMANCE:",
        salesResponse.data
      );


      setSalesPerformance(
        salesResponse.data
      );


      // ========================================
      // ORDER STATUS
      // ========================================

      const orderStatusResponse =
        await axios.get(
          `${API_URL}/api/manager/dashboard/order-status`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );


      console.log(
        "ORDER STATUS:",
        orderStatusResponse.data
      );


      setOrderStatus(
        orderStatusResponse.data
      );


      // ========================================
      // LOW STOCK PRODUCTS
      // ========================================

      const lowStockResponse =
        await axios.get(
          `${API_URL}/api/manager/dashboard/low-stock`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );


      console.log(
        "LOW STOCK PRODUCTS:",
        lowStockResponse.data
      );


      setLowStockProducts(
        lowStockResponse.data || []
      );


      // ========================================
      // PENDING INVOICES
      // ========================================

      const pendingInvoicesResponse =
        await axios.get(
          `${API_URL}/api/manager/dashboard/pending-invoices`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );


      console.log(
        "PENDING INVOICES:",
        pendingInvoicesResponse.data
      );


      setPendingInvoices(
        pendingInvoicesResponse.data || []
      );

    } catch (error) {

      console.error(
        "Manager dashboard error:",
        error
      );


      if (
        error.response?.status === 403
      ) {

        setError(
          "You do not have permission to access the Manager Dashboard."
        );

      } else {

        setError(
          "Unable to load manager dashboard."
        );
      }

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // LOAD DASHBOARD
  // ==========================================

  useEffect(() => {

    fetchDashboard();

  }, []);


  // ==========================================
  // FORMAT CURRENCY
  // ==========================================

  const formatCurrency = (amount) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(amount || 0);
  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="
        flex
        min-h-[70vh]
        items-center
        justify-center
      ">

        <div className="text-center">

          <div className="
            mx-auto
            mb-4
            h-10
            w-10
            animate-spin
            rounded-full
            border-4
            border-blue-200
            border-t-blue-600
          " />

          <p className="text-gray-500">
            Loading manager dashboard...
          </p>

        </div>

      </div>

    );
  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error) {

    return (

      <div className="
        flex
        min-h-[70vh]
        items-center
        justify-center
      ">

        <div className="
          max-w-md
          rounded-xl
          border
          border-red-200
          bg-red-50
          p-8
          text-center
        ">

          <div className="mb-3 text-4xl">
            ⚠️
          </div>

          <h2 className="
            mb-2
            text-xl
            font-semibold
            text-red-700
          ">
            Unable to Load Dashboard
          </h2>

          <p className="
            mb-5
            text-red-600
          ">
            {error}
          </p>

          <button
            onClick={fetchDashboard}
            className="
              rounded-lg
              bg-red-600
              px-5
              py-2.5
              font-medium
              text-white
              transition
              hover:bg-red-700
            "
          >
            Try Again
          </button>

        </div>

      </div>

    );
  }


  if (!dashboard) {
    return null;
  }


  // ==========================================
  // STAT CARD
  // ==========================================

  const StatCard = ({
    icon,
    title,
    value,
    description
  }) => {

    return (

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
        transition
        duration-200
        hover:-translate-y-1
        hover:shadow-lg
      ">

        <div className="
          mb-4
          flex
          items-center
          justify-between
        ">

          <div className="
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-xl
            bg-blue-50
            text-2xl
          ">
            {icon}
          </div>

        </div>

        <p className="
          text-sm
          font-medium
          text-gray-500
        ">
          {title}
        </p>

        <h2 className="
          mt-1
          text-2xl
          font-bold
          text-gray-900
        ">
          {value}
        </h2>

        {description && (

          <p className="
            mt-1
            text-xs
            text-gray-400
          ">
            {description}
          </p>

        )}

      </div>

    );
  };


  // ==========================================
  // PREPARE CHART DATA
  // ==========================================

  const chartData =
    salesPerformance?.labels?.map(
      (label, index) => ({

        month: label,

        sales:
          Number(
            salesPerformance.values?.[index]
          ) || 0

      })
    ) || [];


  // ==========================================
  // CUSTOM TOOLTIP
  // ==========================================

  const CustomTooltip = ({
    active,
    payload,
    label
  }) => {

    if (
      !active ||
      !payload ||
      !payload.length
    ) {
      return null;
    }


    return (

      <div className="
        rounded-xl
        border
        border-gray-200
        bg-white
        px-4
        py-3
        shadow-lg
      ">

        <p className="
          mb-1
          text-sm
          font-medium
          text-gray-600
        ">
          {label}
        </p>

        <p className="
          text-lg
          font-bold
          text-blue-600
        ">
          {formatCurrency(
            payload[0].value
          )}
        </p>

      </div>

    );
  };


  return (

    <div className="space-y-8">


      {/* =====================================
          HEADER
      ===================================== */}

      <div>

        <p className="
          text-sm
          font-medium
          text-blue-600
        ">
          Manager Portal
        </p>

        <h1 className="
          mt-1
          text-3xl
          font-bold
          text-gray-900
        ">
          Manager Dashboard
        </h1>

        <p className="
          mt-2
          text-gray-500
        ">
          Monitor your company's
          day-to-day operations.
        </p>

      </div>


      {/* =====================================
          STATS
      ===================================== */}

      <div className="
        grid
        grid-cols-1
        gap-5
        sm:grid-cols-2
        lg:grid-cols-4
      ">

        <StatCard
          icon="👥"
          title="Total Customers"
          value={
            dashboard.totalCustomers
          }
          description="Active business customers"
        />

        <StatCard
          icon="🧾"
          title="Pending Invoices"
          value={
            dashboard.pendingInvoices
          }
          description="Invoices awaiting payment"
        />

        <StatCard
          icon="🛒"
          title="Pending Orders"
          value={
            dashboard.pendingOrders
          }
          description="Orders requiring attention"
        />

        <StatCard
          icon="📦"
          title="Low Stock Products"
          value={
            dashboard.lowStockProducts
          }
          description="Products below minimum stock"
        />

        <StatCard
          icon="🏭"
          title="Purchase Orders"
          value={
            dashboard.pendingPurchaseOrders
          }
          description="Purchase orders in draft"
        />

        <StatCard
          icon="💰"
          title="Receivables"
          value={
            formatCurrency(
              dashboard.totalReceivables
            )
          }
          description="Outstanding customer amount"
        />

        <StatCard
          icon="📈"
          title="Total Sales"
          value={
            formatCurrency(
              dashboard.totalSales
            )
          }
          description="Sales generated this year"
        />

      </div>


      {/* =====================================
          SALES PERFORMANCE
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
      ">

        <div className="
          mb-6
          flex
          items-center
          justify-between
        ">

          <div>

            <h2 className="
              text-lg
              font-semibold
              text-gray-900
            ">
              Sales Performance
            </h2>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              Monthly sales performance
              for the current year
            </p>

          </div>


          <div className="
            rounded-xl
            bg-blue-50
            px-4
            py-2
          ">

            <p className="
              text-xs
              text-gray-500
            ">
              Total Sales
            </p>

            <p className="
              text-lg
              font-bold
              text-blue-600
            ">
              {formatCurrency(
                salesPerformance?.totalSales ??
                dashboard.totalSales
              )}
            </p>

          </div>

        </div>


        {salesPerformance &&
        chartData.length > 0 ? (

          <div className="
            h-[350px]
            w-full
          ">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <LineChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 10,
                  bottom: 10
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="month"
                  tick={{
                    fontSize: 12
                  }}
                />

                <YAxis
                  tick={{
                    fontSize: 12
                  }}
                  tickFormatter={(value) =>
                    `₹${Number(value) / 1000}k`
                  }
                />

                <Tooltip
                  content={
                    <CustomTooltip />
                  }
                />

                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{
                    r: 4
                  }}
                  activeDot={{
                    r: 7
                  }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        ) : (

          <div className="
            flex
            h-[350px]
            items-center
            justify-center
            rounded-xl
            bg-gray-50
          ">

            <div className="text-center">

              <div className="
                mb-2
                text-4xl
              ">
                📈
              </div>

              <p className="
                font-medium
                text-gray-600
              ">
                No sales data available
              </p>

              <p className="
                mt-1
                text-sm
                text-gray-400
              ">
                Sales performance will
                appear here.
              </p>

            </div>

          </div>

        )}

      </div>


      {/* =====================================
          ORDER STATUS OVERVIEW
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
      ">

        <div className="
          mb-6
          flex
          items-center
          justify-between
        ">

          <div>

            <h2 className="
              text-lg
              font-semibold
              text-gray-900
            ">
              Order Status Overview
            </h2>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              Current sales order distribution
            </p>

          </div>


          <div className="
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-xl
            bg-blue-50
            text-xl
          ">
            🛒
          </div>

        </div>


        {orderStatus ? (

          <div className="
            grid
            grid-cols-2
            gap-4
            md:grid-cols-5
          ">

            <div className="
              rounded-xl
              border
              border-gray-100
              bg-gray-50
              p-4
            ">

              <p className="
                text-sm
                text-gray-500
              ">
                Draft
              </p>

              <p className="
                mt-2
                text-2xl
                font-bold
                text-gray-900
              ">
                {orderStatus.draft}
              </p>

            </div>


            <div className="
              rounded-xl
              border
              border-gray-100
              bg-gray-50
              p-4
            ">

              <p className="
                text-sm
                text-gray-500
              ">
                Confirmed
              </p>

              <p className="
                mt-2
                text-2xl
                font-bold
                text-gray-900
              ">
                {orderStatus.confirmed}
              </p>

            </div>


            <div className="
              rounded-xl
              border
              border-gray-100
              bg-gray-50
              p-4
            ">

              <p className="
                text-sm
                text-gray-500
              ">
                Delivered
              </p>

              <p className="
                mt-2
                text-2xl
                font-bold
                text-gray-900
              ">
                {orderStatus.delivered}
              </p>

            </div>


            <div className="
              rounded-xl
              border
              border-gray-100
              bg-gray-50
              p-4
            ">

              <p className="
                text-sm
                text-gray-500
              ">
                Completed
              </p>

              <p className="
                mt-2
                text-2xl
                font-bold
                text-gray-900
              ">
                {orderStatus.completed}
              </p>

            </div>


            <div className="
              rounded-xl
              border
              border-gray-100
              bg-gray-50
              p-4
            ">

              <p className="
                text-sm
                text-gray-500
              ">
                Cancelled
              </p>

              <p className="
                mt-2
                text-2xl
                font-bold
                text-gray-900
              ">
                {orderStatus.cancelled}
              </p>

            </div>

          </div>

        ) : (

          <div className="
            rounded-xl
            bg-gray-50
            py-10
            text-center
          ">

            <div className="
              mb-2
              text-3xl
            ">
              🛒
            </div>

            <p className="
              font-medium
              text-gray-600
            ">
              No order data available
            </p>

            <p className="
              mt-1
              text-sm
              text-gray-400
            ">
              Order statistics will appear here.
            </p>

          </div>

        )}

      </div>


      {/* =====================================
          INVENTORY ALERTS
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
      ">

        <div className="
          mb-6
          flex
          items-center
          justify-between
        ">

          <div>

            <h2 className="
              text-lg
              font-semibold
              text-gray-900
            ">
              Inventory Alerts
            </h2>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              Products that need stock attention
            </p>

          </div>


          <div className="
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-xl
            bg-orange-50
            text-xl
          ">
            ⚠️
          </div>

        </div>


        {lowStockProducts.length === 0 ? (

          <div className="
            rounded-xl
            bg-green-50
            py-10
            text-center
          ">

            <div className="
              mb-2
              text-3xl
            ">
              ✅
            </div>

            <p className="
              font-medium
              text-green-700
            ">
              Inventory looks good
            </p>

            <p className="
              mt-1
              text-sm
              text-green-600
            ">
              No products are currently below
              the minimum stock level.
            </p>

          </div>

        ) : (

          <div className="
            overflow-x-auto
          ">

            <table className="
              w-full
              min-w-[700px]
            ">

              <thead>

                <tr className="
                  border-b
                  border-gray-100
                  text-left
                ">

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Product
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    SKU
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Category
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Current Stock
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Minimum
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Status
                  </th>

                </tr>

              </thead>


              <tbody>

                {lowStockProducts.map(
                  (product) => (

                    <tr
                      key={product.id}
                      className="
                        border-b
                        border-gray-50
                        last:border-0
                        hover:bg-gray-50
                      "
                    >

                      <td className="
                        px-4
                        py-4
                      ">

                        <div className="
                          font-medium
                          text-gray-900
                        ">
                          {product.name}
                        </div>

                        <div className="
                          text-xs
                          text-gray-400
                        ">
                          {product.unit}
                        </div>

                      </td>


                      <td className="
                        px-4
                        py-4
                        text-sm
                        text-gray-600
                      ">
                        {product.sku}
                      </td>


                      <td className="
                        px-4
                        py-4
                        text-sm
                        text-gray-600
                      ">
                        {product.category || "—"}
                      </td>


                      <td className="
                        px-4
                        py-4
                      ">

                        <span className="
                          font-semibold
                          text-red-600
                        ">
                          {product.currentStock}
                        </span>

                        <span className="
                          ml-1
                          text-xs
                          text-gray-400
                        ">
                          {product.unit}
                        </span>

                      </td>


                      <td className="
                        px-4
                        py-4
                        text-sm
                        text-gray-600
                      ">
                        {product.minimumStock}
                      </td>


                      <td className="
                        px-4
                        py-4
                      ">

                        <span className="
                          inline-flex
                          items-center
                          rounded-full
                          bg-red-50
                          px-3
                          py-1
                          text-xs
                          font-medium
                          text-red-600
                        ">
                          Low Stock
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =====================================
          PENDING INVOICES
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
      ">

        <div className="
          mb-6
          flex
          items-center
          justify-between
        ">

          <div>

            <h2 className="
              text-lg
              font-semibold
              text-gray-900
            ">
              Pending Invoices
            </h2>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              Invoices awaiting customer payment
            </p>

          </div>


          <div className="
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-xl
            bg-yellow-50
            text-xl
          ">
            🧾
          </div>

        </div>


        {pendingInvoices.length === 0 ? (

          <div className="
            rounded-xl
            bg-green-50
            py-10
            text-center
          ">

            <div className="
              mb-2
              text-3xl
            ">
              ✅
            </div>

            <p className="
              font-medium
              text-green-700
            ">
              No pending invoices
            </p>

            <p className="
              mt-1
              text-sm
              text-green-600
            ">
              All customer invoices are paid.
            </p>

          </div>

        ) : (

          <div className="
            overflow-x-auto
          ">

            <table className="
              w-full
              min-w-[900px]
            ">

              <thead>

                <tr className="
                  border-b
                  border-gray-100
                  text-left
                ">

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Invoice
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Customer
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Invoice Date
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Due Date
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Amount
                  </th>

                  <th className="
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Payment
                  </th>

                </tr>

              </thead>


              <tbody>

                {pendingInvoices.map(
                  (invoice) => (

                    <tr
                      key={invoice.id}
                      className="
                        border-b
                        border-gray-50
                        last:border-0
                        hover:bg-gray-50
                      "
                    >

                      {/* INVOICE */}

                      <td className="
                        px-4
                        py-4
                      ">

                        <p className="
                          font-medium
                          text-gray-900
                        ">
                          {invoice.invoiceNumber}
                        </p>

                        <p className="
                          text-xs
                          text-gray-400
                        ">
                          #{invoice.id}
                        </p>

                      </td>


                      {/* CUSTOMER */}

                      <td className="
                        px-4
                        py-4
                        text-sm
                        text-gray-700
                      ">
                        {invoice.customerName}
                      </td>


                      {/* INVOICE DATE */}

                      <td className="
                        px-4
                        py-4
                        text-sm
                        text-gray-600
                      ">
                        {invoice.invoiceDate || "—"}
                      </td>


                      {/* DUE DATE */}

                      <td className="
                        px-4
                        py-4
                        text-sm
                        text-gray-600
                      ">
                        {invoice.dueDate || "—"}
                      </td>


                      {/* AMOUNT */}

                      <td className="
                        px-4
                        py-4
                        font-semibold
                        text-gray-900
                      ">
                        {formatCurrency(
                          invoice.outstandingAmount
                        )}
                      </td>


                      {/* PAYMENT STATUS */}

                      <td className="
                        px-4
                        py-4
                      ">

                        {invoice.paymentStatus ===
                        "PARTIALLY_PAID" ? (

                          <span className="
                            inline-flex
                            rounded-full
                            bg-yellow-50
                            px-3
                            py-1
                            text-xs
                            font-medium
                            text-yellow-700
                          ">
                            Partially Paid
                          </span>

                        ) : (

                          <span className="
                            inline-flex
                            rounded-full
                            bg-red-50
                            px-3
                            py-1
                            text-xs
                            font-medium
                            text-red-600
                          ">
                            Unpaid
                          </span>

                        )}

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =====================================
          OPERATIONS
      ===================================== */}

      <div className="
        grid
        grid-cols-1
        gap-6
        lg:grid-cols-2
      ">


        {/* SALES OVERVIEW */}

        <div className="
          rounded-2xl
          border
          border-gray-100
          bg-white
          p-6
          shadow-sm
        ">

          <div className="
            mb-5
            flex
            items-center
            justify-between
          ">

            <div>

              <h2 className="
                text-lg
                font-semibold
                text-gray-900
              ">
                Sales Overview
              </h2>

              <p className="
                text-sm
                text-gray-500
              ">
                Current year performance
              </p>

            </div>

            <div className="text-2xl">
              📈
            </div>

          </div>

          <div className="
            rounded-xl
            bg-gray-50
            p-5
          ">

            <p className="
              text-sm
              text-gray-500
            ">
              Total Sales
            </p>

            <p className="
              mt-2
              text-3xl
              font-bold
              text-gray-900
            ">
              {formatCurrency(
                dashboard.totalSales
              )}
            </p>

          </div>

        </div>


        {/* RECEIVABLES */}

        <div className="
          rounded-2xl
          border
          border-gray-100
          bg-white
          p-6
          shadow-sm
        ">

          <div className="
            mb-5
            flex
            items-center
            justify-between
          ">

            <div>

              <h2 className="
                text-lg
                font-semibold
                text-gray-900
              ">
                Outstanding Receivables
              </h2>

              <p className="
                text-sm
                text-gray-500
              ">
                Amount to be collected
              </p>

            </div>

            <div className="text-2xl">
              💳
            </div>

          </div>

          <div className="
            rounded-xl
            bg-gray-50
            p-5
          ">

            <p className="
              text-sm
              text-gray-500
            ">
              Total Receivables
            </p>

            <p className="
              mt-2
              text-3xl
              font-bold
              text-gray-900
            ">
              {formatCurrency(
                dashboard.totalReceivables
              )}
            </p>

          </div>

        </div>

      </div>


      {/* =====================================
          QUICK ACTIONS
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
      ">

        <h2 className="
          text-lg
          font-semibold
          text-gray-900
        ">
          Quick Actions
        </h2>

        <p className="
          mt-1
          text-sm
          text-gray-500
        ">
          Frequently used manager operations
        </p>


        <div className="
          mt-5
          grid
          grid-cols-2
          gap-4
          md:grid-cols-4
        ">


          {/* CUSTOMERS */}

          <a
            href="/customers"
            className="
              rounded-xl
              border
              border-gray-200
              p-4
              text-center
              transition
              hover:border-blue-400
              hover:bg-blue-50
            "
          >

            <div className="text-2xl">
              👥
            </div>

            <p className="
              mt-2
              text-sm
              font-medium
            ">
              Customers
            </p>

          </a>


          {/* SALES ORDERS */}

          <a
            href="/sales-orders"
            className="
              rounded-xl
              border
              border-gray-200
              p-4
              text-center
              transition
              hover:border-blue-400
              hover:bg-blue-50
            "
          >

            <div className="text-2xl">
              🛒
            </div>

            <p className="
              mt-2
              text-sm
              font-medium
            ">
              Sales Orders
            </p>

          </a>


          {/* INVOICES */}

          <a
            href="/invoices"
            className="
              rounded-xl
              border
              border-gray-200
              p-4
              text-center
              transition
              hover:border-blue-400
              hover:bg-blue-50
            "
          >

            <div className="text-2xl">
              🧾
            </div>

            <p className="
              mt-2
              text-sm
              font-medium
            ">
              Invoices
            </p>

          </a>


          {/* INVENTORY */}

          <a
            href="/inventory"
            className="
              rounded-xl
              border
              border-gray-200
              p-4
              text-center
              transition
              hover:border-blue-400
              hover:bg-blue-50
            "
          >

            <div className="text-2xl">
              📦
            </div>

            <p className="
              mt-2
              text-sm
              font-medium
            ">
              Inventory
            </p>

          </a>

        </div>

      </div>


      {/* =====================================
          RECENT ACTIVITY
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-6
        shadow-sm
      ">

        <div className="mb-5">

          <h2 className="
            text-lg
            font-semibold
            text-gray-900
          ">
            Recent Activity
          </h2>

          <p className="
            text-sm
            text-gray-500
          ">
            Latest business activity
          </p>

        </div>


        {dashboard.recentActivities?.length === 0 ? (

          <div className="
            rounded-xl
            bg-gray-50
            py-10
            text-center
          ">

            <div className="
              mb-2
              text-3xl
            ">
              📋
            </div>

            <p className="
              font-medium
              text-gray-600
            ">
              No recent activity
            </p>

            <p className="
              mt-1
              text-sm
              text-gray-400
            ">
              Business activity will appear here.
            </p>

          </div>

        ) : (

          <div className="space-y-3">

            {dashboard.recentActivities?.map(
              (activity, index) => (

                <div
                  key={index}
                  className="
                    flex
                    items-center
                    justify-between
                    rounded-xl
                    border
                    border-gray-100
                    p-4
                  "
                >

                  <div>

                    <p className="
                      font-medium
                      text-gray-800
                    ">
                      {activity.description}
                    </p>

                    <p className="
                      text-xs
                      text-gray-400
                    ">
                      {activity.type}
                    </p>

                  </div>

                  <p className="
                    text-xs
                    text-gray-400
                  ">
                    {activity.timestamp}
                  </p>

                </div>

              )
            )}

          </div>

        )}

      </div>

    </div>

  );
}