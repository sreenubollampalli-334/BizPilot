import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import { getSalesOrder } from "../services/salesOrderService";
import { createInvoice } from "../services/invoiceService";

// ==========================================
// CURRENT COMPANY ID
// ==========================================
// The company ID is taken from the authenticated
// user's login session. No company is hardcoded.
const getCurrentCompanyId = () => {
  const storedCompanyId = localStorage.getItem("companyId");

  if (
    storedCompanyId &&
    Number.isInteger(Number(storedCompanyId)) &&
    Number(storedCompanyId) > 0
  ) {
    return Number(storedCompanyId);
  }

  const storedUser = localStorage.getItem("user");

  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);

      const companyId =
        user?.companyId ??
        user?.company?.id;

      if (
        companyId !== null &&
        companyId !== undefined &&
        Number.isInteger(Number(companyId)) &&
        Number(companyId) > 0
      ) {
        return Number(companyId);
      }
    } catch (err) {
      console.error("Unable to read logged-in user:", err);
    }
  }

  return null;
};

export default function CreateInvoice() {

  const COMPANY_ID = getCurrentCompanyId();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const salesOrderId =
    searchParams.get("salesOrderId");

  const [salesOrder, setSalesOrder] = useState(null);

  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");


  // =========================================
  // LOAD SALES ORDER
  // =========================================

  useEffect(() => {

    const loadSalesOrder = async () => {

      if (!COMPANY_ID) {

        setError(
          "Company information not found. Please login again."
        );

        setLoading(false);

        return;
      }

      if (!COMPANY_ID) {

      setError(
        "Company information not found. Please login again."
      );

      return;
    }

    if (!salesOrderId) {

        setError(
          "Sales Order ID is missing."
        );

        setLoading(false);

        return;
      }

      try {

        setLoading(true);
        setError("");

        const data =
          await getSalesOrder(
            COMPANY_ID,
            salesOrderId
          );

        setSalesOrder(data);

      } catch (err) {

        console.error(
          "Failed to load sales order:",
          err
        );

        setError(
          err.response?.data?.message ||
          "Unable to load sales order."
        );

      } finally {

        setLoading(false);

      }

    };

    loadSalesOrder();

  }, [salesOrderId, COMPANY_ID]);


  // =========================================
  // CREATE INVOICE
  // =========================================

  const handleCreateInvoice = async (e) => {

    e.preventDefault();

    if (!salesOrderId) {

      setError(
        "Sales Order ID is missing."
      );

      return;
    }

    try {

      setSaving(true);
      setError("");

      const request = {

        salesOrderId:
          Number(salesOrderId),

        dueDate:
          dueDate || null,

        notes:
          notes.trim() || null

      };

      console.log(
        "Creating invoice:",
        request
      );

      const invoice =
        await createInvoice(
          COMPANY_ID,
          request
        );

      console.log(
        "Invoice created:",
        invoice
      );

      navigate(
        `/invoices/${invoice.id}`
      );

    } catch (err) {

      console.error(
        "Create invoice failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to create invoice."
      );

    } finally {

      setSaving(false);

    }

  };


  // =========================================
  // FORMAT CURRENCY
  // =========================================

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


  // =========================================
  // FORMAT DATE
  // =========================================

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


  // =========================================
  // LOADING
  // =========================================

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


  // =========================================
  // ERROR / NO ORDER
  // =========================================

  if (!salesOrder) {

    return (

      <OwnerLayout>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

          <h2 className="text-xl font-bold text-red-700">
            Unable to create invoice
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Sales order not found."}
          </p>

          <Link
            to="/sales-orders"
            className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Sales Orders
          </Link>

        </div>

      </OwnerLayout>

    );

  }


  return (

    <OwnerLayout>

      {/* =====================================
          HEADER
      ===================================== */}

      <div className="mb-8">

        <Link
          to={`/sales-orders/${salesOrder.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Sales Order
        </Link>


        <div className="mt-5">

          <p className="text-sm font-semibold tracking-wide text-blue-600">
            BILLING
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Create Invoice
          </h1>

          <p className="mt-2 text-slate-500">
            Generate an invoice from the completed sales order.
          </p>

        </div>

      </div>


      {/* =====================================
          ERROR
      ===================================== */}

      {error && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">

          <p className="text-sm font-semibold text-red-700">
            {error}
          </p>

        </div>

      )}


      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">


        {/* =====================================
            LEFT
        ===================================== */}

        <div className="space-y-6">


          {/* CUSTOMER */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-slate-900">
              Customer
            </h2>

            <div className="mt-5 grid gap-5 md:grid-cols-2">

              <InfoItem
                label="Customer"
                value={
                  salesOrder.customerName
                }
              />

              <InfoItem
                label="Sales Order"
                value={
                  salesOrder.orderNumber
                }
              />

              <InfoItem
                label="Order Date"
                value={
                  formatDate(
                    salesOrder.orderDate
                  )
                }
              />

              <InfoItem
                label="Order Status"
                value={
                  salesOrder.status
                }
              />

            </div>

          </section>


          {/* ITEMS */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 px-6 py-5">

              <h2 className="font-bold text-slate-900">
                Invoice Items
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Items copied from the sales order.
              </p>

            </div>


            <div className="overflow-x-auto">

              <table className="w-full min-w-[650px]">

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

                  {(salesOrder.items || []).map(
                    (item, index) => {

                      const unitPrice =
                        item.unitPrice ??
                        item.sellingPrice ??
                        0;

                      const quantity =
                        Number(
                          item.quantity || 0
                        );

                      const taxRate =
                        Number(
                          item.taxRate || 0
                        );

                      const itemDiscount =
                        Number(
                          item.discountAmount || 0
                        );

                      const base =
                        unitPrice * quantity;

                      const taxable =
                        Math.max(
                          base - itemDiscount,
                          0
                        );

                      const tax =
                        taxable *
                        taxRate /
                        100;

                      const total =
                        taxable + tax;


                      return (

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
                            {quantity}
                          </td>


                          <td className="px-6 py-5 text-sm text-slate-600">
                            {formatCurrency(
                              unitPrice
                            )}
                          </td>


                          <td className="px-6 py-5 text-sm text-slate-600">
                            {taxRate}%
                          </td>


                          <td className="px-6 py-5 text-right font-semibold text-slate-900">
                            {formatCurrency(
                              total
                            )}
                          </td>

                        </tr>

                      );

                    }
                  )}

                </tbody>

              </table>

            </div>

          </section>


          {/* NOTES */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-slate-900">
              Invoice Notes
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add any information that should appear on the invoice.
            </p>

            <textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              rows="5"
              placeholder="Example: Payment due within 30 days."
              className="mt-5 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            />

          </section>

        </div>


        {/* =====================================
            RIGHT
        ===================================== */}

        <div>

          <div className="sticky top-6 space-y-6">


            {/* SUMMARY */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Invoice Summary
              </h2>


              <div className="mt-6 space-y-4">

                <SummaryRow
                  label="Subtotal"
                  value={formatCurrency(
                    salesOrder.subtotal
                  )}
                />

                <SummaryRow
                  label="Discount"
                  value={`-${formatCurrency(
                    salesOrder.discountAmount
                  )}`}
                />

                <SummaryRow
                  label="Tax"
                  value={formatCurrency(
                    salesOrder.taxAmount
                  )}
                />


                <div className="border-t border-slate-200 pt-5">

                  <div className="flex items-center justify-between">

                    <span className="font-semibold text-slate-700">
                      Grand Total
                    </span>

                    <span className="text-2xl font-bold text-slate-900">
                      {formatCurrency(
                        salesOrder.grandTotal
                      )}
                    </span>

                  </div>

                </div>

              </div>

            </section>


            {/* INVOICE SETTINGS */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Invoice Settings
              </h2>


              <div className="mt-5">

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Due Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) =>
                    setDueDate(
                      e.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Leave empty if the backend should use its default.
                </p>

              </div>

            </section>


            {/* STATUS */}

            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Invoice Status
              </p>

              <p className="mt-2 font-bold text-amber-800">
                DRAFT
              </p>

              <p className="mt-2 text-sm leading-6 text-amber-700">
                The invoice will initially be created as a draft.
                You can issue it from the invoice details page.
              </p>

            </section>


            {/* CREATE */}

            <button
              onClick={handleCreateInvoice}
              disabled={saving}
              className="w-full rounded-xl bg-blue-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Creating Invoice..."
                : "Create Invoice"}
            </button>


            <Link
              to={`/sales-orders/${salesOrder.id}`}
              className="block w-full rounded-xl border border-slate-200 px-5 py-3.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

          </div>

        </div>

      </div>

    </OwnerLayout>
  );
}


// =========================================
// INFO ITEM
// =========================================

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


// =========================================
// SUMMARY ROW
// =========================================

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