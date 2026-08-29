import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getInvoice,
  issueInvoice,
  cancelInvoice
} from "../services/invoiceService";

import {
  createRazorpayOrder,
  verifyRazorpayPayment
} from "../services/razorpayService";

import {
  getInvoicePayments
} from "../services/paymentService";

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

export default function InvoiceDetails() {

  const { invoiceId } = useParams();
  const COMPANY_ID = getCurrentCompanyId();

    // ==========================================
  // STATE
  // ==========================================

  const [invoice, setInvoice] = useState(null);

  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(true);

  const [issuing, setIssuing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");


  // ==========================================
  // LOAD INVOICE
  // ==========================================

  const loadInvoice = async () => {

    try {

      setLoading(true);
      setError("");

      if (!COMPANY_ID) {
        setError(
          "Company information not found. Please login again."
        );
        return;
      }

      const data = await getInvoice(
        COMPANY_ID,
        invoiceId
      );

      console.log(
        "Invoice loaded:",
        data
      );

      setInvoice(data);

    } catch (err) {

      console.error(
        "Failed to load invoice:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load invoice"
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // LOAD PAYMENT HISTORY
  // ==========================================

  const loadPayments = async () => {

    try {

      setPaymentsLoading(true);
      setPaymentError("");

      if (!COMPANY_ID) {
        setPaymentError(
          "Company information not found. Please login again."
        );
        return;
      }

      const data =
        await getInvoicePayments(
          COMPANY_ID,
          invoiceId
        );

      console.log(
        "Invoice payments:",
        data
      );

      setPayments(data || []);

    } catch (err) {

      console.error(
        "Failed to load payment history:",
        err
      );

      setPaymentError(
        err.response?.data?.message ||
        "Unable to load payment history"
      );

      setPayments([]);

    } finally {

      setPaymentsLoading(false);

    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadInvoice();
    loadPayments();

  }, [invoiceId, COMPANY_ID]);


  // ==========================================
  // ISSUE INVOICE
  // ==========================================

  const handleIssueInvoice = async () => {

    if (!invoice) return;

    if (!COMPANY_ID) {
      setError("Company information not found. Please login again.");
      return;
    }

    const confirmed =
      window.confirm(
        "Are you sure you want to issue this invoice?"
      );

    if (!confirmed) {
      return;
    }

    try {

      setIssuing(true);
      setError("");

      console.log(
        "Issuing invoice:",
        invoice.id
      );

      const updatedInvoice =
        await issueInvoice(
          COMPANY_ID,
          invoice.id
        );

      console.log(
        "Invoice issued:",
        updatedInvoice
      );

      setInvoice(updatedInvoice);

      alert(
        "Invoice issued successfully!"
      );

    } catch (err) {

      console.error(
        "Issue invoice failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to issue invoice"
      );

    } finally {

      setIssuing(false);

    }
  };


  // ==========================================
  // CANCEL INVOICE
  // ==========================================

  const handleCancelInvoice = async () => {

    if (!invoice) return;

    if (!COMPANY_ID) {
      setError("Company information not found. Please login again.");
      return;
    }

    const confirmed =
      window.confirm(
        "Are you sure you want to cancel this invoice?"
      );

    if (!confirmed) {
      return;
    }

    try {

      setCancelling(true);
      setError("");

      const updatedInvoice =
        await cancelInvoice(
          COMPANY_ID,
          invoice.id
        );

      console.log(
        "Invoice cancelled:",
        updatedInvoice
      );

      setInvoice(updatedInvoice);

      alert(
        "Invoice cancelled successfully!"
      );

    } catch (err) {

      console.error(
        "Cancel invoice failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to cancel invoice"
      );

    } finally {

      setCancelling(false);

    }
  };


  // ==========================================
  // PAYMENT
  // ==========================================

  const handlePayment = async () => {

    if (!invoice) return;

    if (!COMPANY_ID) {
      setError("Company information not found. Please login again.");
      return;
    }

    try {

      setPaying(true);
      setError("");

      const token =
        localStorage.getItem("token");

      if (!token) {

        alert(
          "Please login first."
        );

        return;
      }

      console.log(
        "Creating Razorpay order..."
      );

      const order =
        await createRazorpayOrder(
          COMPANY_ID,
          invoice.id,
          token
        );

      console.log(
        "Razorpay order:",
        order
      );

      const options = {

        // Keep the Razorpay key that is
        // already working in your project.
        key: "rzp_test_TR8raUwv4L8n3E",

        amount: order.amount,

        currency: order.currency,

        name: "BizPilot",

        description:
          `Payment for ${order.invoiceNumber}`,

        order_id:
          order.razorpayOrderId,

        prefill: {
          name: invoice.customerName
        },

        theme: {
          color: "#2563eb"
        },

        handler: async function (
          response
        ) {

          try {

            console.log(
              "Razorpay response:",
              response
            );

            const result =
              await verifyRazorpayPayment(
                COMPANY_ID,
                invoice.id,
                response,
                token
              );

            console.log(
              "Payment verified:",
              result
            );

            alert(
              "Payment successful!"
            );

            // Reload invoice
            await loadInvoice();

            // Reload payment history
            await loadPayments();

          } catch (err) {

            console.error(
              "Payment verification failed:",
              err
            );

            setError(
              err.response?.data?.message ||
              "Payment verification failed."
            );

          }

        }

      };

      // Make sure Razorpay script exists
      if (!window.Razorpay) {

        throw new Error(
          "Razorpay SDK is not loaded"
        );

      }

      const razorpay =
        new window.Razorpay(
          options
        );

      razorpay.open();

    } catch (err) {

      console.error(
        "Payment failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Payment failed"
      );

    } finally {

      setPaying(false);

    }
  };


  // ==========================================
  // FORMAT CURRENCY
  // ==========================================

  const formatCurrency = (
    amount
  ) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    ).format(
      Number(amount || 0)
    );

  };


  // ==========================================
  // FORMAT PAYMENT METHOD
  // ==========================================

  const formatPaymentMethod = (
    method
  ) => {

    if (!method) {
      return "—";
    }

    return method
      .replaceAll("_", " ");

  };


  // ==========================================
  // STATUS
  // ==========================================

  if (loading) {

    return (

      <div className="min-h-screen bg-gray-50">

        <header className="border-b bg-white px-8 py-4">

          <h1 className="text-2xl font-bold text-blue-600">
            BizPilot
          </h1>

        </header>

        <div className="flex min-h-[500px] items-center justify-center">

          <div className="rounded-xl bg-white px-8 py-6 shadow">

            <div className="flex items-center gap-3">

              <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />

              <span className="text-gray-600">
                Loading invoice...
              </span>

            </div>

          </div>

        </div>

      </div>

    );

  }


  // ==========================================
  // INVOICE NOT FOUND
  // ==========================================

  if (!invoice) {

    return (

      <div className="min-h-screen bg-gray-50 p-8">

        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">

          <p className="text-red-600">
            {error || "Invoice not found"}
          </p>

          <Link
            to="/invoices"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            ← Back to invoices
          </Link>

        </div>

      </div>

    );

  }


  // ==========================================
  // STATUS FLAGS
  // ==========================================

  const isDraft =
    invoice.status === "DRAFT";

  const isIssued =
    invoice.status === "ISSUED";

  const isCancelled =
    invoice.status === "CANCELLED";

  const isPaid =
    invoice.paymentStatus === "PAID";

  const canPay =
    isIssued &&
    !isPaid &&
    Number(invoice.grandTotal) > 0;


  // ==========================================
  // TOTAL PAYMENTS
  // ==========================================

  const totalPaid =
    payments.reduce(
      (total, payment) =>
        total +
        Number(payment.amount || 0),
      0
    );

  const outstandingAmount =
    Math.max(
      Number(invoice.grandTotal || 0) -
      totalPaid,
      0
    );


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="min-h-screen bg-gray-50">

      {/* =====================================
          HEADER
      ====================================== */}

      <header className="border-b bg-white px-8 py-4">

        <div className="mx-auto flex max-w-6xl items-center justify-between">

          <Link
            to="/invoices"
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            ← Back to Invoices
          </Link>

          <h1 className="text-2xl font-bold text-blue-600">
            BizPilot
          </h1>

        </div>

      </header>


      {/* =====================================
          MAIN
      ====================================== */}

      <main className="mx-auto max-w-6xl p-6 md:p-8">


        {/* ===================================
            ERROR
        ==================================== */}

        {error && (

          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            <span>
              {error}
            </span>

            <button
              onClick={() => setError("")}
              className="font-bold"
            >
              ×
            </button>

          </div>

        )}


        {/* ===================================
            TITLE
        ==================================== */}

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <p className="text-sm font-medium text-gray-500">
              Invoice
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-3">

              <h2 className="text-3xl font-bold text-gray-900">
                {invoice.invoiceNumber}
              </h2>

              <span
                className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                  isDraft
                    ? "bg-yellow-100 text-yellow-700"
                    : isIssued
                    ? "bg-blue-100 text-blue-700"
                    : isPaid
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {isPaid
                  ? "PAID"
                  : invoice.status}
              </span>

            </div>

            <p className="mt-2 text-gray-500">
              Manage invoice, payment and customer information.
            </p>

          </div>

        </div>


        {/* ===================================
            CUSTOMER + INVOICE INFORMATION
        ==================================== */}

        <div className="mb-6 grid gap-6 md:grid-cols-2">


          {/* CUSTOMER */}

          <div className="rounded-xl bg-white p-6 shadow-sm">

            <h3 className="mb-5 text-lg font-semibold text-gray-900">
              Customer
            </h3>

            <p className="text-xl font-semibold text-gray-900">
              {invoice.customerName}
            </p>

            {invoice.customerId && (

              <p className="mt-1 text-sm text-gray-500">
                Customer ID #{invoice.customerId}
              </p>

            )}

          </div>


          {/* INFORMATION */}

          <div className="rounded-xl bg-white p-6 shadow-sm">

            <h3 className="mb-5 text-lg font-semibold text-gray-900">
              Invoice Information
            </h3>

            <div className="space-y-3 text-sm">

              <div className="flex justify-between gap-4">

                <span className="text-gray-500">
                  Invoice Date
                </span>

                <strong>
                  {invoice.invoiceDate}
                </strong>

              </div>


              <div className="flex justify-between gap-4">

                <span className="text-gray-500">
                  Due Date
                </span>

                <strong>
                  {invoice.dueDate || "Not set"}
                </strong>

              </div>


              <div className="flex justify-between gap-4">

                <span className="text-gray-500">
                  Invoice Status
                </span>

                <strong>
                  {invoice.status}
                </strong>

              </div>


              <div className="flex justify-between gap-4">

                <span className="text-gray-500">
                  Payment Status
                </span>

                <strong>
                  {invoice.paymentStatus}
                </strong>

              </div>

            </div>

          </div>

        </div>


        {/* ===================================
            PAYMENT SUMMARY
        ==================================== */}

        <div className="rounded-xl bg-white p-6 shadow-sm">

          <h3 className="mb-6 text-xl font-semibold text-gray-900">
            Payment Summary
          </h3>

          <div className="space-y-4">


            <div className="flex justify-between text-gray-600">

              <span>
                Subtotal
              </span>

              <span>
                {formatCurrency(
                  invoice.subtotal
                )}
              </span>

            </div>


            <div className="flex justify-between text-gray-600">

              <span>
                Discount
              </span>

              <span>
                {formatCurrency(
                  invoice.discountAmount
                )}
              </span>

            </div>


            <div className="flex justify-between text-gray-600">

              <span>
                Tax
              </span>

              <span>
                {formatCurrency(
                  invoice.taxAmount
                )}
              </span>

            </div>


            <div className="flex justify-between border-t pt-4 text-xl font-bold text-gray-900">

              <span>
                Grand Total
              </span>

              <span>
                {formatCurrency(
                  invoice.grandTotal
                )}
              </span>

            </div>


            {/* TOTAL PAID */}

            <div className="flex justify-between text-green-600">

              <span>
                Total Paid
              </span>

              <span className="font-semibold">
                {formatCurrency(
                  totalPaid
                )}
              </span>

            </div>


            {/* OUTSTANDING */}

            <div className="flex justify-between rounded-lg bg-gray-50 p-4 text-lg font-bold">

              <span>
                Outstanding
              </span>

              <span
                className={
                  outstandingAmount > 0
                    ? "text-orange-600"
                    : "text-green-600"
                }
              >
                {formatCurrency(
                  outstandingAmount
                )}
              </span>

            </div>

          </div>

        </div>


        {/* ===================================
            PAYMENT HISTORY
        ==================================== */}

        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <h3 className="text-xl font-semibold text-gray-900">
                Payment History
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                All payments recorded against this invoice.
              </p>

            </div>


            <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600">

              {payments.length}{" "}

              {payments.length === 1
                ? "payment"
                : "payments"}

            </span>

          </div>


          {/* PAYMENT ERROR */}

          {paymentError && (

            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

              {paymentError}

            </div>

          )}


          {/* LOADING */}

          {paymentsLoading ? (

            <div className="flex justify-center py-10">

              <div className="flex items-center gap-3 text-gray-500">

                <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />

                Loading payment history...

              </div>

            </div>

          ) : payments.length === 0 ? (

            /* EMPTY */

            <div className="rounded-xl bg-gray-50 p-10 text-center">

              <div className="text-4xl">
                💳
              </div>

              <p className="mt-4 font-semibold text-gray-900">
                No payments yet
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Payments made against this invoice will appear here.
              </p>

            </div>

          ) : (

            /* TABLE */

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="border-b bg-gray-50">

                  <tr>

                    <th className="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold text-gray-600">
                      Payment
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold text-gray-600">
                      Date
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold text-gray-600">
                      Method
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold text-gray-600">
                      Reference
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold text-gray-600">
                      Amount
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {payments.map(
                    (payment) => (

                      <tr
                        key={payment.id}
                        className="border-b last:border-0 hover:bg-gray-50"
                      >

                        {/* PAYMENT */}

                        <td className="px-4 py-4">

                          <p className="font-semibold text-gray-900">
                            {payment.paymentNumber}
                          </p>

                          {payment.notes && (

                            <p className="mt-1 max-w-xs text-xs text-gray-500">
                              {payment.notes}
                            </p>

                          )}

                        </td>


                        {/* DATE */}

                        <td className="px-4 py-4 text-sm text-gray-600">

                          {payment.paymentDate || "—"}

                        </td>


                        {/* METHOD */}

                        <td className="px-4 py-4">

                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">

                            {formatPaymentMethod(
                              payment.paymentMethod
                            )}

                          </span>

                        </td>


                        {/* REFERENCE */}

                        <td className="px-4 py-4">

                          <span className="text-sm text-gray-600">

                            {payment.referenceNumber ||
                              "—"}

                          </span>

                        </td>


                        {/* AMOUNT */}

                        <td className="px-4 py-4 text-right font-semibold text-green-600">

                          {formatCurrency(
                            payment.amount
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


        {/* ===================================
            ACTIONS
        ==================================== */}

        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

          <h3 className="mb-4 text-xl font-semibold text-gray-900">
            Actions
          </h3>


          {/* DRAFT */}

          {isDraft && (

            <div className="flex flex-wrap gap-3">

              <button
                onClick={handleIssueInvoice}
                disabled={
                  issuing ||
                  cancelling
                }
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {issuing
                  ? "Issuing..."
                  : "Issue Invoice"}

              </button>


              <button
                onClick={handleCancelInvoice}
                disabled={
                  cancelling ||
                  issuing
                }
                className="rounded-lg bg-red-600 px-6 py-3 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {cancelling
                  ? "Cancelling..."
                  : "Cancel Invoice"}

              </button>

            </div>

          )}


          {/* ISSUED */}

          {isIssued && !isPaid && (

            <div>

              <p className="mb-4 text-gray-500">
                This invoice has been issued and is ready for payment.
              </p>


              {canPay && (

                <button
                  onClick={handlePayment}
                  disabled={paying}
                  className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {paying
                    ? "Opening Payment..."
                    : `Pay ${formatCurrency(
                        outstandingAmount > 0
                          ? outstandingAmount
                          : invoice.grandTotal
                      )}`}

                </button>

              )}

            </div>

          )}


          {/* PAID */}

          {isPaid && (

            <div className="rounded-xl border border-green-200 bg-green-50 p-5">

              <div className="flex items-start gap-3">

                <div className="text-2xl">
                  ✓
                </div>

                <div>

                  <p className="font-semibold text-green-800">
                    Payment Completed
                  </p>

                  <p className="mt-1 text-sm text-green-700">
                    This invoice has been completely paid.
                  </p>

                </div>

              </div>

            </div>

          )}


          {/* CANCELLED */}

          {isCancelled && (

            <div className="rounded-xl border border-red-200 bg-red-50 p-5">

              <div className="flex items-start gap-3">

                <div className="text-2xl">
                  ×
                </div>

                <div>

                  <p className="font-semibold text-red-800">
                    Invoice Cancelled
                  </p>

                  <p className="mt-1 text-sm text-red-700">
                    This invoice cannot be paid.
                  </p>

                </div>

              </div>

            </div>

          )}

        </div>

      </main>

    </div>

  );

}