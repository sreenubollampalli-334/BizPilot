import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";
import { getSalesOrders } from "../services/salesOrderService";

// =========================================================
// GET LOGGED-IN COMPANY ID
// =========================================================

const getCompanyId = () => {

  // First preference: companyId saved during login
  const storedCompanyId =
    localStorage.getItem("companyId");

  if (storedCompanyId) {

    const id =
      Number(storedCompanyId);

    if (
      Number.isInteger(id) &&
      id > 0
    ) {
      return id;
    }
  }

  // Fallback: get companyId from stored user
  try {

    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {

      const user =
        JSON.parse(storedUser);

      const id =
        Number(user?.companyId);

      if (
        Number.isInteger(id) &&
        id > 0
      ) {
        return id;
      }
    }

  } catch (error) {

    console.error(
      "Unable to read logged-in user:",
      error
    );

  }

  return null;
};


export default function SalesOrders() {

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [paymentFilter, setPaymentFilter] =
    useState("ALL");


  // =========================================================
  // LOAD SALES ORDERS
  // =========================================================

  const loadOrders = async () => {

    try {

      setLoading(true);
      setError("");

      const companyId =
        getCompanyId();

      // -----------------------------------------------------
      // COMPANY ID VALIDATION
      // -----------------------------------------------------

      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        setOrders([]);

        return;
      }


      console.log(
        "Loading sales orders for company:",
        companyId
      );


      // -----------------------------------------------------
      // API
      // -----------------------------------------------------

      const data =
        await getSalesOrders(
          companyId
        );


      setOrders(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {

      console.error(
        "Failed to load sales orders:",
        error
      );


      // -----------------------------------------------------
      // AUTHENTICATION ERROR
      // -----------------------------------------------------

      if (
        error?.response?.status === 401
      ) {

        setError(
          "Your session has expired. Please login again."
        );

      }

      // -----------------------------------------------------
      // AUTHORIZATION ERROR
      // -----------------------------------------------------

      else if (
        error?.response?.status === 403
      ) {

        setError(
          "You do not have permission to access this company's sales orders."
        );

      }

      // -----------------------------------------------------
      // OTHER ERROR
      // -----------------------------------------------------

      else {

        setError(
          error.response?.data?.message ||
          "Unable to load sales orders."
        );

      }

    } finally {

      setLoading(false);

    }

  };


  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {

    loadOrders();

  }, []);


  // =========================================================
  // FILTER ORDERS
  // =========================================================

  const filteredOrders = useMemo(() => {

    return orders.filter(order => {

      const text =
        search.trim().toLowerCase();


      const matchesSearch =
        !text ||
        order.orderNumber
          ?.toLowerCase()
          .includes(text) ||
        order.customerName
          ?.toLowerCase()
          .includes(text);


      const matchesStatus =
        statusFilter === "ALL" ||
        order.status === statusFilter;


      const matchesPayment =
        paymentFilter === "ALL" ||
        order.paymentStatus === paymentFilter;


      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment
      );

    });

  }, [
    orders,
    search,
    statusFilter,
    paymentFilter
  ]);


  // =========================================================
  // FORMAT CURRENCY
  // =========================================================

  const formatCurrency = (amount) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(
      Number(amount || 0)
    );

  };


  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {

    if (!date) return "-";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );

  };


  // =========================================================
  // SUMMARY VALUES
  // =========================================================

  const totalValue =
    orders.reduce(
      (sum, order) =>
        sum +
        Number(
          order.grandTotal || 0
        ),
      0
    );


  const draftCount =
    orders.filter(
      order =>
        order.status === "DRAFT"
    ).length;


  const confirmedCount =
    orders.filter(
      order =>
        order.status === "CONFIRMED"
    ).length;


  const completedCount =
    orders.filter(
      order =>
        order.status === "COMPLETED"
    ).length;


  return (

    <OwnerLayout>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8">

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <p className="text-sm font-semibold tracking-wide text-blue-600">
              SALES
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Sales Orders
            </h1>

            <p className="mt-2 text-slate-500">
              Manage orders, fulfillment and customer purchases.
            </p>

          </div>


          <Link
            to="/sales-orders/new"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            + Create Sales Order
          </Link>

        </div>

      </div>


      {/* =====================================================
          SUMMARY
      ===================================================== */}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Total Orders"
          value={orders.length}
          description="All sales orders"
        />

        <SummaryCard
          title="Order Value"
          value={formatCurrency(totalValue)}
          description="Total order value"
        />

        <SummaryCard
          title="Confirmed"
          value={confirmedCount}
          description={`${draftCount} draft orders`}
        />

        <SummaryCard
          title="Completed"
          value={completedCount}
          description="Successfully completed"
        />

      </div>


      {/* =====================================================
          FILTERS
      ===================================================== */}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="grid gap-4 lg:grid-cols-[1fr_220px_220px]">

          <div className="relative">

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search order or customer..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 pl-11 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />

            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              ⌕
            </span>

          </div>


          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          >

            <option value="ALL">
              All Order Status
            </option>

            <option value="DRAFT">
              Draft
            </option>

            <option value="CONFIRMED">
              Confirmed
            </option>

            <option value="DELIVERED">
              Delivered
            </option>

            <option value="COMPLETED">
              Completed
            </option>

            <option value="CANCELLED">
              Cancelled
            </option>

          </select>


          <select
            value={paymentFilter}
            onChange={(e) =>
              setPaymentFilter(e.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          >

            <option value="ALL">
              All Payment Status
            </option>

            <option value="UNPAID">
              Unpaid
            </option>

            <option value="PARTIALLY_PAID">
              Partially Paid
            </option>

            <option value="PAID">
              Paid
            </option>

          </select>

        </div>

      </div>


      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">

          <p className="text-sm font-medium text-red-700">
            {error}
          </p>

          <button
            onClick={loadOrders}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>

        </div>

      )}


      {/* =====================================================
          TABLE
      ===================================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-6 py-5">

          <h2 className="font-bold text-slate-900">
            Order List
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {filteredOrders.length} order
            {filteredOrders.length !== 1
              ? "s"
              : ""}
          </p>

        </div>


        {loading ? (

          <div className="flex min-h-[300px] items-center justify-center">

            <div className="text-center">

              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

              <p className="mt-4 text-sm text-slate-500">
                Loading sales orders...
              </p>

            </div>

          </div>

        ) : filteredOrders.length === 0 ? (

          <div className="p-12 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
              📦
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No sales orders found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first sales order to get started.
            </p>

            <Link
              to="/sales-orders/new"
              className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create Sales Order
            </Link>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[950px]">

              <thead className="bg-slate-50">

                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">

                  <th className="px-6 py-4">
                    Order
                  </th>

                  <th className="px-6 py-4">
                    Customer
                  </th>

                  <th className="px-6 py-4">
                    Date
                  </th>

                  <th className="px-6 py-4">
                    Amount
                  </th>

                  <th className="px-6 py-4">
                    Order Status
                  </th>

                  <th className="px-6 py-4">
                    Payment
                  </th>

                  <th className="px-6 py-4 text-right">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody className="divide-y divide-slate-100">

                {filteredOrders.map(
                  order => (

                    <tr
                      key={order.id}
                      className="transition hover:bg-slate-50"
                    >

                      <td className="px-6 py-5">

                        <p className="font-bold text-slate-900">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Order #{order.id}
                        </p>

                      </td>


                      <td className="px-6 py-5">

                        <p className="font-medium text-slate-800">
                          {order.customerName || "-"}
                        </p>

                      </td>


                      <td className="px-6 py-5 text-sm text-slate-500">

                        {formatDate(
                          order.orderDate
                        )}

                      </td>


                      <td className="px-6 py-5">

                        <p className="font-bold text-slate-900">
                          {formatCurrency(
                            order.grandTotal
                          )}
                        </p>

                      </td>


                      <td className="px-6 py-5">

                        <StatusBadge
                          status={order.status}
                          type="order"
                        />

                      </td>


                      <td className="px-6 py-5">

                        <StatusBadge
                          status={
                            order.paymentStatus
                          }
                          type="payment"
                        />

                      </td>


                      <td className="px-6 py-5 text-right">

                        <Link
                          to={`/sales-orders/${order.id}`}
                          className="inline-flex rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                        >
                          View →
                        </Link>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </OwnerLayout>

  );
}


/* =========================================================
   SUMMARY CARD
========================================================= */

function SummaryCard({
  title,
  value,
  description
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>

    </div>

  );

}


/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
  type
}) {

  let classes =
    "bg-slate-100 text-slate-600";


  if (type === "order") {

    switch (status) {

      case "DRAFT":

        classes =
          "bg-slate-100 text-slate-600";

        break;

      case "CONFIRMED":

        classes =
          "bg-blue-50 text-blue-700";

        break;

      case "DELIVERED":

        classes =
          "bg-violet-50 text-violet-700";

        break;

      case "COMPLETED":

        classes =
          "bg-emerald-50 text-emerald-700";

        break;

      case "CANCELLED":

        classes =
          "bg-red-50 text-red-700";

        break;

      default:
        break;

    }

  }


  if (type === "payment") {

    switch (status) {

      case "PAID":

        classes =
          "bg-emerald-50 text-emerald-700";

        break;

      case "PARTIALLY_PAID":

        classes =
          "bg-amber-50 text-amber-700";

        break;

      case "UNPAID":

        classes =
          "bg-red-50 text-red-700";

        break;

      default:
        break;

    }

  }


  return (

    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
    >
      {status
        ? status.replaceAll("_", " ")
        : "-"}
    </span>

  );

}