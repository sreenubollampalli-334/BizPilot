import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams
} from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getSalesOrder,
  confirmSalesOrder,
  deliverSalesOrder,
  completeSalesOrder,
  cancelSalesOrder
} from "../services/salesOrderService";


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


  // Fallback: companyId from stored user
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


export default function SalesOrderDetails() {

  const {
    orderId
  } = useParams();

  const navigate =
    useNavigate();


  const [order, setOrder] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");


  // =========================================================
  // LOAD ORDER
  // =========================================================

  const loadOrder = async () => {

    try {

      setLoading(true);
      setError("");

      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        setOrder(null);

        return;
      }


      console.log(
        "Loading sales order:",
        orderId,
        "Company:",
        companyId
      );


      const data =
        await getSalesOrder(
          companyId,
          orderId
        );


      setOrder(data);

    } catch (err) {

      console.error(
        "Failed to load sales order:",
        err
      );


      if (
        err?.response?.status === 401
      ) {

        setError(
          "Your session has expired. Please login again."
        );

      } else if (
        err?.response?.status === 403
      ) {

        setError(
          "You do not have permission to access this sales order."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load sales order."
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

    loadOrder();

  }, [orderId]);


  // =========================================================
  // ORDER ACTION HANDLER
  // =========================================================

  const executeAction = async (
    action,
    successMessage,
    confirmationMessage
  ) => {

    if (confirmationMessage) {

      const confirmed =
        window.confirm(
          confirmationMessage
        );

      if (!confirmed) {
        return;
      }

    }


    try {

      setActionLoading(true);
      setError("");
      setSuccess("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;
      }


      console.log(
        "Executing order action:",
        {
          companyId,
          orderId
        }
      );


      const updatedOrder =
        await action(
          companyId,
          orderId
        );


      setOrder(
        updatedOrder
      );


      setSuccess(
        successMessage
      );

    } catch (err) {

      console.error(
        "Sales order action failed:",
        err
      );


      if (
        err?.response?.status === 401
      ) {

        setError(
          "Your session has expired. Please login again."
        );

      } else if (
        err?.response?.status === 403
      ) {

        setError(
          "You do not have permission to modify this sales order."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to update sales order."
        );

      }

    } finally {

      setActionLoading(false);

    }

  };


  // =========================================================
  // FORMAT CURRENCY
  // =========================================================

  const formatCurrency = (amount) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(
      Number(amount || 0)
    );

  };


  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }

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
  // LOADING
  // =========================================================

  if (loading) {

    return (

      <OwnerLayout>

        <div className="flex min-h-[500px] items-center justify-center">

          <div className="text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading sales order...
            </p>

          </div>

        </div>

      </OwnerLayout>

    );

  }


  // =========================================================
  // ORDER NOT FOUND
  // =========================================================

  if (!order) {

    return (

      <OwnerLayout>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

          <h2 className="text-xl font-bold text-red-700">
            Sales order not found
          </h2>

          <Link
            to="/sales-orders"
            className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Sales Orders
          </Link>

        </div>

      </OwnerLayout>

    );

  }


  // =========================================================
  // ORDER STATUS
  // =========================================================

  const isDraft =
    order.status === "DRAFT";

  const isConfirmed =
    order.status === "CONFIRMED";

  const isDelivered =
    order.status === "DELIVERED";

  const isCompleted =
    order.status === "COMPLETED";

  const isCancelled =
    order.status === "CANCELLED";


  return (

    <OwnerLayout>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8">

        <Link
          to="/sales-orders"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Sales Orders
        </Link>


        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <p className="text-sm font-semibold tracking-wide text-blue-600">
              SALES ORDER
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {order.orderNumber}
            </h1>

            <p className="mt-2 text-slate-500">
              Created for {order.customerName}
            </p>

          </div>


          <StatusBadge
            status={order.status}
          />

        </div>

      </div>


      {/* =====================================================
          ALERTS
      ===================================================== */}

      {success && (

        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

          <p className="text-sm font-semibold text-emerald-700">
            ✓ {success}
          </p>

        </div>

      )}


      {error && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">

          <p className="text-sm font-semibold text-red-700">
            {error}
          </p>

        </div>

      )}


      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">

        {/* ===================================================
            LEFT CONTENT
        =================================================== */}

        <div className="space-y-6">

          {/* ORDER INFORMATION */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-slate-900">
              Order Information
            </h2>


            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

              <InfoItem
                label="Order Number"
                value={order.orderNumber}
              />

              <InfoItem
                label="Customer"
                value={order.customerName}
              />

              <InfoItem
                label="Order Date"
                value={formatDate(
                  order.orderDate
                )}
              />

              <InfoItem
                label="Payment Status"
                value={order.paymentStatus}
              />

            </div>

          </section>


          {/* ITEMS */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 px-6 py-5">

              <h2 className="font-bold text-slate-900">
                Order Items
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Products included in this sales order.
              </p>

            </div>


            <div className="overflow-x-auto">

              <table className="w-full min-w-[700px]">

                <thead className="bg-slate-50">

                  <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">

                    <th className="px-6 py-4">
                      Product
                    </th>

                    <th className="px-6 py-4">
                      Quantity
                    </th>

                    <th className="px-6 py-4">
                      Price
                    </th>

                    <th className="px-6 py-4">
                      Tax
                    </th>

                    <th className="px-6 py-4 text-right">
                      Total
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-slate-100">

                  {(order.items || []).map(
                    (item, index) => (

                      <tr
                        key={
                          item.id ||
                          index
                        }
                      >

                        <td className="px-6 py-5">

                          <p className="font-semibold text-slate-900">

                            {item.productName ||
                              item.name ||
                              `Product #${item.productId}`}

                          </p>


                          {item.sku && (

                            <p className="mt-1 text-xs text-slate-400">
                              SKU: {item.sku}
                            </p>

                          )}

                        </td>


                        <td className="px-6 py-5 text-sm text-slate-600">
                          {item.quantity}
                        </td>


                        <td className="px-6 py-5 text-sm text-slate-600">

                          {formatCurrency(
                            item.unitPrice ||
                            item.sellingPrice ||
                            0
                          )}

                        </td>


                        <td className="px-6 py-5 text-sm text-slate-600">

                          {item.taxRate != null
                            ? `${item.taxRate}%`
                            : "-"}

                        </td>


                        <td className="px-6 py-5 text-right font-semibold text-slate-900">

                          {formatCurrency(
                            item.total ||
                            item.totalAmount ||
                            item.grandTotal ||
                            0
                          )}

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </section>


          {/* NOTES */}

          {order.notes && (

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="font-bold text-slate-900">
                Notes
              </h2>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {order.notes}
              </p>

            </section>

          )}

        </div>


        {/* ===================================================
            RIGHT SIDEBAR
        =================================================== */}

        <div>

          <div className="sticky top-6 space-y-6">

            {/* SUMMARY */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Order Summary
              </h2>


              <div className="mt-6 space-y-4">

                <SummaryRow
                  label="Subtotal"
                  value={formatCurrency(
                    order.subtotal
                  )}
                />

                <SummaryRow
                  label="Discount"
                  value={`-${formatCurrency(
                    order.discountAmount
                  )}`}
                />

                <SummaryRow
                  label="Tax"
                  value={formatCurrency(
                    order.taxAmount
                  )}
                />


                <div className="border-t border-slate-200 pt-5">

                  <div className="flex items-center justify-between">

                    <span className="font-semibold text-slate-700">
                      Grand Total
                    </span>

                    <span className="text-2xl font-bold text-slate-900">

                      {formatCurrency(
                        order.grandTotal
                      )}

                    </span>

                  </div>

                </div>


                <div className="rounded-xl bg-slate-50 p-4">

                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Payment Status
                  </p>

                  <p className="mt-1 font-bold text-slate-800">

                    {order.paymentStatus
                      ?.replaceAll(
                        "_",
                        " "
                      )}

                  </p>

                </div>

              </div>

            </section>


            {/* WORKFLOW */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Order Workflow
              </h2>


              <p className="mt-1 text-sm text-slate-500">
                Manage the fulfillment lifecycle.
              </p>


              <div className="mt-6 space-y-3">

                {/* CONFIRM */}

                {isDraft && (

                  <button
                    disabled={actionLoading}
                    onClick={() =>
                      executeAction(
                        confirmSalesOrder,
                        "Sales order confirmed successfully.",
                        "Confirm this order? Inventory will be deducted for the ordered products."
                      )
                    }
                    className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {actionLoading
                      ? "Processing..."
                      : "✓ Confirm Order"}
                  </button>

                )}


                {/* DELIVER */}

                {isConfirmed && (

                  <button
                    disabled={actionLoading}
                    onClick={() =>
                      executeAction(
                        deliverSalesOrder,
                        "Sales order marked as delivered."
                      )
                    }
                    className="w-full rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                  >
                    {actionLoading
                      ? "Processing..."
                      : "✓ Mark as Delivered"}
                  </button>

                )}


                {/* COMPLETE */}

                {isDelivered && (

                  <button
                    disabled={actionLoading}
                    onClick={() =>
                      executeAction(
                        completeSalesOrder,
                        "Sales order completed successfully."
                      )
                    }
                    className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {actionLoading
                      ? "Processing..."
                      : "✓ Complete Order"}
                  </button>

                )}


                {/* CANCEL */}

                {(isDraft ||
                  isConfirmed) && (

                  <button
                    disabled={actionLoading}
                    onClick={() =>
                      executeAction(
                        cancelSalesOrder,
                        "Sales order cancelled successfully.",
                        "Are you sure you want to cancel this sales order?"
                      )
                    }
                    className="w-full rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Cancel Order
                  </button>

                )}


                {/* COMPLETED */}

                {isCompleted && (

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                    <p className="font-semibold text-emerald-700">
                      ✓ Order Completed
                    </p>

                    <p className="mt-1 text-sm text-emerald-600">
                      This sales order has completed its fulfillment lifecycle.
                    </p>

                  </div>

                )}


                {/* CANCELLED */}

                {isCancelled && (

                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">

                    <p className="font-semibold text-red-700">
                      Order Cancelled
                    </p>

                    <p className="mt-1 text-sm text-red-600">
                      No further workflow actions are available.
                    </p>

                  </div>

                )}

              </div>

            </section>


            {/* INVOICE */}

            {isCompleted && (

              <section className="rounded-2xl border border-blue-200 bg-blue-50 p-6">

                <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
                  Next Step
                </p>

                <h3 className="mt-2 text-lg font-bold text-blue-900">
                  Create Customer Invoice
                </h3>

                <p className="mt-2 text-sm leading-6 text-blue-700">
                  Generate an invoice from this completed sales order.
                </p>

                <button
                  onClick={() =>
                    navigate(
                      `/invoices/new?salesOrderId=${order.id}`
                    )
                  }
                  className="mt-4 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Create Invoice →
                </button>

              </section>

            )}

          </div>

        </div>

      </div>

    </OwnerLayout>

  );

}


/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  label,
  value
}) {

  return (

    <div>

      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-2 font-semibold text-slate-800">
        {value || "-"}
      </p>

    </div>

  );

}


/* =========================================================
   SUMMARY ROW
========================================================= */

function SummaryRow({
  label,
  value
}) {

  return (

    <div className="flex items-center justify-between">

      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-800">
        {value}
      </span>

    </div>

  );

}


/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status
}) {

  let classes =
    "bg-slate-100 text-slate-600";


  switch (status) {

    case "DRAFT":

      classes =
        "bg-slate-100 text-slate-700";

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


  return (

    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${classes}`}
    >
      {status || "-"}
    </span>

  );

}