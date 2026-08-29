import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CustomerInvoiceDetails() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // =========================================================
  // FETCH INVOICE
  // =========================================================

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice();
    }
  }, [invoiceId]);

  const fetchInvoice = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Your session has expired. Please login again.");
        return null;
      }

      const response = await axios.get(
        `${API_URL}/api/customer/invoices/${invoiceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            _t: Date.now(),
          },
        }
      );

      setInvoice(response.data);

      console.log("Latest invoice:", {
        invoiceId: response.data?.id,
        paymentStatus: response.data?.paymentStatus,
        status: response.data?.status,
      });

      return response.data;
    } catch (err) {
      console.error("Invoice loading error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to view this invoice.");
      } else if (err.response?.status === 404) {
        setError("Invoice not found.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load invoice details."
        );
      }

      return null;
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  // =========================================================
  // FORMAT CURRENCY
  // =========================================================

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value || 0));
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================================================
  // INVOICE STATUS
  // =========================================================

  const getInvoiceStatusClass = (status) => {
    switch (status) {
      case "ISSUED":
        return "bg-blue-50 text-blue-700 border-blue-100";

      case "CANCELLED":
        return "bg-red-50 text-red-700 border-red-100";

      case "DRAFT":
        return "bg-slate-100 text-slate-600 border-slate-200";

      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  // =========================================================
  // PAYMENT STATUS
  // =========================================================

  const getPaymentStatusClass = (status) => {
    switch (status) {
      case "PAID":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "PARTIALLY_PAID":
        return "bg-yellow-50 text-yellow-700 border-yellow-100";

      case "UNPAID":
        return "bg-red-50 text-red-700 border-red-100";

      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  // =========================================================
  // LOAD RAZORPAY
  // =========================================================

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const existingScript = document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );

      if (existingScript) {
        existingScript.addEventListener("load", () => {
          resolve(true);
        });

        existingScript.addEventListener("error", () => {
          resolve(false);
        });

        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.async = true;

      script.onload = () => {
        resolve(true);
      };

      script.onerror = () => {
        resolve(false);
      };

      document.body.appendChild(script);
    });
  };

  // =========================================================
  // REFRESH AFTER PAYMENT
  // =========================================================

  const refreshInvoiceAfterPayment = async () => {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const latestInvoice = await fetchInvoice(false);

      if (
        latestInvoice?.paymentStatus === "PAID" ||
        latestInvoice?.paymentStatus === "PARTIALLY_PAID"
      ) {
        return latestInvoice;
      }

      if (attempt < 3) {
        await new Promise((resolve) =>
          setTimeout(resolve, 700)
        );
      }
    }

    return null;
  };

  // =========================================================
  // PAY NOW
  // =========================================================

  const handlePayNow = async () => {
    if (!invoice) {
      return;
    }

    try {
      setPaying(true);
      setPaymentMessage("");
      setPaymentSuccess(false);

      const token = localStorage.getItem("token");

      if (!token) {
        setPaymentMessage(
          "Your session has expired. Please login again."
        );

        setPaying(false);
        return;
      }

      // -------------------------------------------------------
      // VALIDATE INVOICE
      // -------------------------------------------------------

      if (invoice.paymentStatus === "PAID") {
        setPaymentMessage(
          "This invoice has already been paid."
        );

        setPaying(false);
        return;
      }

      if (invoice.status !== "ISSUED") {
        setPaymentMessage(
          "Only issued invoices can be paid."
        );

        setPaying(false);
        return;
      }

      // -------------------------------------------------------
      // LOAD RAZORPAY
      // -------------------------------------------------------

      setPaymentMessage(
        "Loading secure payment..."
      );

      const razorpayLoaded =
        await loadRazorpay();

      if (!razorpayLoaded || !window.Razorpay) {
        setPaymentMessage(
          "Unable to load Razorpay Checkout. Please check your internet connection and try again."
        );

        setPaying(false);
        return;
      }

      // -------------------------------------------------------
      // RAZORPAY KEY
      // -------------------------------------------------------

      const razorpayKey =
        import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        console.error(
          "VITE_RAZORPAY_KEY_ID is not configured."
        );

        setPaymentMessage(
          "Razorpay is not configured. Please contact the administrator."
        );

        setPaying(false);
        return;
      }

      // -------------------------------------------------------
      // CREATE RAZORPAY ORDER
      // -------------------------------------------------------

      setPaymentMessage(
        "Preparing secure payment..."
      );

      console.log(
        "Creating Razorpay order for:",
        {
          companyId: invoice.companyId,
          invoiceId: invoice.id,
        }
      );

      const orderResponse =
  await axios.post(
    `${API_URL}/api/customer/razorpay/invoices/${invoice.id}/order`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

      console.log(
        "Razorpay order response:",
        orderResponse.data
      );

      const order =
        orderResponse.data;

      // -------------------------------------------------------
      // VALIDATE ORDER
      // -------------------------------------------------------

      if (!order) {
        throw new Error(
          "Backend returned an empty payment order."
        );
      }

      if (!order.razorpayOrderId) {
        console.error(
          "Unexpected Razorpay order response:",
          order
        );

        throw new Error(
          "Backend did not return a Razorpay order ID."
        );
      }

      if (!order.amount) {
        throw new Error(
          "Backend did not return a payment amount."
        );
      }

      // -------------------------------------------------------
      // RAZORPAY OPTIONS
      // -------------------------------------------------------

      const options = {
        key: razorpayKey,

        amount: order.amount,

        currency:
          order.currency || "INR",

        name: "BizPilot",

        description:
          `Payment for ${invoice.invoiceNumber}`,

        order_id:
          order.razorpayOrderId,

        prefill: {
          name:
            invoice.customerName || "",
        },

        notes: {
          invoiceId:
            String(invoice.id),

          invoiceNumber:
            invoice.invoiceNumber,
        },

        theme: {
          color: "#2563eb",
        },

        modal: {
          ondismiss: () => {
            setPaying(false);

            setPaymentMessage(
              "Payment window was closed."
            );
          },
        },

        // -----------------------------------------------------
        // PAYMENT SUCCESS
        // -----------------------------------------------------

        handler: async (response) => {
          try {
            console.log(
              "Razorpay payment response:",
              response
            );

            setPaymentMessage(
              "Payment received. Verifying payment..."
            );

            // -------------------------------------------------
            // VERIFY PAYMENT
            // -------------------------------------------------

           const verifyResponse =
  await axios.post(
    `${API_URL}/api/customer/razorpay/invoices/${invoice.id}/verify`,
                {
                  invoiceId:
                    invoice.id,

                  razorpayOrderId:
                    response.razorpay_order_id,

                  razorpayPaymentId:
                    response.razorpay_payment_id,

                  razorpaySignature:
                    response.razorpay_signature,
                },
                {
                  headers: {
                    Authorization:
                      `Bearer ${token}`,

                    "Content-Type":
                      "application/json",
                  },
                }
              );

            console.log(
              "Payment verification response:",
              verifyResponse.data
            );

            // -------------------------------------------------
            // SUCCESS
            // -------------------------------------------------

            setPaymentSuccess(true);

            setPaymentMessage(
              "Payment successful! Your invoice has been updated."
            );

            // -------------------------------------------------
            // REFRESH INVOICE
            // -------------------------------------------------

            await refreshInvoiceAfterPayment();
          } catch (verifyError) {
            console.error(
              "Payment verification error:",
              verifyError
            );

            if (
              verifyError.response?.status === 401
            ) {
              setPaymentMessage(
                "Your session has expired. Please login again."
              );
            } else if (
              verifyError.response?.status === 403
            ) {
              setPaymentMessage(
                "You are not authorized to complete this payment."
              );
            } else {
              setPaymentMessage(
                verifyError.response?.data?.message ||
                  "Payment was received but verification failed. Please contact support."
              );
            }
          } finally {
            setPaying(false);
          }
        },
      };

      // -------------------------------------------------------
      // CREATE CHECKOUT
      // -------------------------------------------------------

      const razorpay =
        new window.Razorpay(options);

      // -------------------------------------------------------
      // PAYMENT FAILED
      // -------------------------------------------------------

      razorpay.on(
        "payment.failed",
        (response) => {
          console.error(
            "Razorpay payment failed:",
            response
          );

          const description =
            response?.error?.description ||
            "Payment failed. Please try again.";

          setPaymentSuccess(false);

          setPaymentMessage(
            description
          );

          setPaying(false);
        }
      );

      // -------------------------------------------------------
      // OPEN RAZORPAY
      // -------------------------------------------------------

      razorpay.open();
    } catch (err) {
      console.error(
        "Razorpay payment error:",
        err
      );

      if (err.response?.status === 400) {
        setPaymentMessage(
          err.response?.data?.message ||
            "Invalid payment request."
        );
      } else if (err.response?.status === 401) {
        setPaymentMessage(
          "Your session has expired. Please login again."
        );
      } else if (err.response?.status === 403) {
        setPaymentMessage(
          "You are not authorized to pay this invoice."
        );
      } else if (err.response?.status === 404) {
        setPaymentMessage(
          "Invoice or company payment information was not found."
        );
      } else {
        setPaymentMessage(
          err.response?.data?.message ||
            err.message ||
            "Unable to start payment."
        );
      }

      setPaying(false);
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center">

          <div
            className="
              mx-auto
              h-11
              w-11
              animate-spin
              rounded-full
              border-4
              border-slate-200
              border-t-blue-600
            "
          />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading invoice details...
          </p>

        </div>
      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="mx-auto max-w-3xl py-10">

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">

          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-xl
              bg-red-100
              text-xl
              font-bold
              text-red-600
            "
          >
            !
          </div>

          <h2 className="mt-4 text-lg font-bold text-red-800">
            Unable to load invoice
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={fetchInvoice}
              className="
                rounded-xl
                bg-red-600
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                hover:bg-red-700
              "
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/customer/invoices")
              }
              className="
                rounded-xl
                border
                border-slate-200
                bg-white
                px-4
                py-2.5
                text-sm
                font-semibold
                text-slate-700
                hover:bg-slate-50
              "
            >
              Back to Invoices
            </button>

          </div>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return null;
  }

  const canPay =
    invoice.status === "ISSUED" &&
    invoice.paymentStatus !== "PAID";

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* =====================================================
          BREADCRUMB
      ===================================================== */}

      <div className="flex flex-wrap items-center gap-2 text-sm">

        <Link
          to="/customer/dashboard"
          className="text-slate-400 hover:text-blue-600"
        >
          Dashboard
        </Link>

        <span className="text-slate-300">
          /
        </span>

        <Link
          to="/customer/invoices"
          className="text-slate-400 hover:text-blue-600"
        >
          My Invoices
        </Link>

        <span className="text-slate-300">
          /
        </span>

        <span className="font-medium text-slate-700">
          {invoice.invoiceNumber}
        </span>

      </div>

      {/* =====================================================
          HERO
      ===================================================== */}

      <div
        className="
          overflow-hidden
          rounded-3xl
          border
          border-indigo-100
          bg-gradient-to-br
          from-indigo-600
          via-blue-600
          to-blue-700
          p-6
          text-white
          shadow-xl
          lg:p-8
        "
      >

        <div
          className="
            flex
            flex-col
            gap-6
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >

          <div>

            <span
              className="
                inline-flex
                rounded-lg
                bg-white/10
                px-3
                py-1
                text-xs
                font-bold
                uppercase
                tracking-wider
                text-blue-100
              "
            >
              Invoice
            </span>

            <h1 className="mt-3 text-3xl font-black lg:text-4xl">
              {invoice.invoiceNumber}
            </h1>

            <p className="mt-2 text-sm text-blue-100">
              Invoice date: {formatDate(invoice.invoiceDate)}
            </p>

          </div>

          <div className="flex flex-wrap gap-2">

            <span
              className={`
                rounded-full
                border
                px-4
                py-2
                text-xs
                font-bold
                ${getInvoiceStatusClass(invoice.status)}
              `}
            >
              {invoice.status}
            </span>

            <span
              className={`
                rounded-full
                border
                px-4
                py-2
                text-xs
                font-bold
                ${getPaymentStatusClass(
                  invoice.paymentStatus
                )}
              `}
            >
              {invoice.paymentStatus}
            </span>

          </div>

        </div>
      </div>

      {/* =====================================================
          PAYMENT MESSAGE
      ===================================================== */}

      {paymentMessage && (
        <div
          className={`
            rounded-2xl
            border
            p-4
            ${
              paymentSuccess
                ? "border-emerald-200 bg-emerald-50"
                : "border-blue-100 bg-blue-50"
            }
          `}
        >

          <div className="flex items-start gap-3">

            <div
              className={`
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                text-sm
                font-bold
                ${
                  paymentSuccess
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-blue-100 text-blue-700"
                }
              `}
            >
              {paymentSuccess ? "✓" : "i"}
            </div>

            <div>

              <p
                className={`
                  text-sm
                  font-bold
                  ${
                    paymentSuccess
                      ? "text-emerald-800"
                      : "text-blue-800"
                  }
                `}
              >
                {paymentSuccess
                  ? "Payment Successful"
                  : "Payment Information"}
              </p>

              <p
                className={`
                  mt-1
                  text-sm
                  ${
                    paymentSuccess
                      ? "text-emerald-700"
                      : "text-blue-700"
                  }
                `}
              >
                {paymentMessage}
              </p>

            </div>

          </div>
        </div>
      )}

      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Customer
          </p>

          <p className="mt-3 truncate text-lg font-bold text-slate-900">
            {invoice.customerName}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Customer #{invoice.customerId}
          </p>

        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Sales Order
          </p>

          <Link
            to={`/customer/orders/${invoice.salesOrderId}`}
            className="
              mt-3
              block
              text-lg
              font-bold
              text-blue-600
              hover:text-blue-800
            "
          >
            {invoice.salesOrderNumber}
          </Link>

          <p className="mt-1 text-xs text-slate-400">
            Order #{invoice.salesOrderId}
          </p>

        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Due Date
          </p>

          <p className="mt-3 text-lg font-bold text-slate-900">
            {formatDate(invoice.dueDate)}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Payment deadline
          </p>

        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 shadow-sm">

          <p className="text-xs font-bold uppercase tracking-wider text-blue-500">
            Grand Total
          </p>

          <p className="mt-3 text-xl font-black text-blue-700">
            {formatCurrency(invoice.grandTotal)}
          </p>

          <p className="mt-1 text-xs text-blue-400">
            Invoice amount
          </p>

        </div>

      </div>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">

        {/* ===================================================
            ITEMS
        =================================================== */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

            <div>

              <h2 className="text-lg font-bold text-slate-900">
                Invoice Items
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Products billed on this invoice
              </p>

            </div>

            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {invoice.items?.length || 0} items
            </span>

          </div>

          {/* DESKTOP */}

          <div className="hidden overflow-x-auto md:block">

            <table className="min-w-full">

              <thead className="border-b border-slate-100 bg-slate-50">

                <tr>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Product
                  </th>

                  <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
                    Qty
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-400">
                    Unit Price
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-400">
                    Tax
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {invoice.items?.map((item) => (

                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="px-6 py-5">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg">
                          📦
                        </div>

                        <div>

                          <p className="font-semibold text-slate-900">
                            {item.productName}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Product #{item.productId}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="px-6 py-5 text-center">

                      <span className="inline-flex min-w-10 justify-center rounded-lg bg-slate-100 px-2 py-1.5 text-sm font-bold text-slate-700">
                        {item.quantity}
                      </span>

                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-right text-sm font-medium text-slate-700">
                      {formatCurrency(item.unitPrice)}
                    </td>

                    <td className="px-6 py-5 text-right">

                      <p className="text-sm font-semibold text-slate-700">
                        {formatCurrency(item.taxAmount)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.taxRate ?? 0}%
                      </p>

                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-right text-sm font-bold text-slate-900">
                      {formatCurrency(item.totalAmount)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* MOBILE */}

          <div className="divide-y divide-slate-100 md:hidden">

            {invoice.items?.map((item) => (

              <div
                key={item.id}
                className="p-5"
              >

                <div className="flex items-start justify-between gap-4">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                      📦
                    </div>

                    <div className="min-w-0">

                      <p className="truncate font-semibold text-slate-900">
                        {item.productName}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Product #{item.productId}
                      </p>

                    </div>

                  </div>

                  <p className="whitespace-nowrap font-bold text-slate-900">
                    {formatCurrency(item.totalAmount)}
                  </p>

                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Quantity
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {item.quantity}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Price
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {formatCurrency(item.unitPrice)}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Tax
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {item.taxRate ?? 0}%
                    </p>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* ===================================================
            SUMMARY
        =================================================== */}

        <div className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 px-6 py-5">

            <h2 className="text-lg font-bold text-slate-900">
              Invoice Summary
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Financial breakdown
            </p>

          </div>

          <div className="p-6">

            <div className="flex items-center justify-between text-sm">

              <span className="text-slate-500">
                Subtotal
              </span>

              <span className="font-semibold text-slate-800">
                {formatCurrency(invoice.subtotal)}
              </span>

            </div>

            <div className="mt-4 flex items-center justify-between text-sm">

              <span className="text-slate-500">
                Discount
              </span>

              <span className="font-semibold text-emerald-600">
                - {formatCurrency(invoice.discountAmount)}
              </span>

            </div>

            <div className="mt-4 flex items-center justify-between text-sm">

              <span className="text-slate-500">
                Tax
              </span>

              <span className="font-semibold text-slate-800">
                {formatCurrency(invoice.taxAmount)}
              </span>

            </div>

            <div className="my-5 border-t border-dashed border-slate-200" />

            <div className="rounded-2xl bg-blue-50 p-4">

              <div className="flex items-center justify-between">

                <span className="text-sm font-semibold text-blue-700">
                  Grand Total
                </span>

                <span className="text-xl font-black text-blue-700">
                  {formatCurrency(invoice.grandTotal)}
                </span>

              </div>

            </div>

            {/* PAYMENT STATUS */}

            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">

              <div className="flex items-center justify-between">

                <span className="text-sm text-slate-500">
                  Payment Status
                </span>

                <span
                  className={`
                    rounded-full
                    border
                    px-2.5
                    py-1
                    text-xs
                    font-bold
                    ${getPaymentStatusClass(
                      invoice.paymentStatus
                    )}
                  `}
                >
                  {invoice.paymentStatus}
                </span>

              </div>

            </div>

            {/* =================================================
                PAY NOW
            ================================================= */}

            {canPay && (

              <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-5">

                <div className="flex items-start gap-3">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
                    ₹
                  </div>

                  <div>

                    <p className="text-sm font-bold text-slate-900">
                      Payment Due
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Complete your payment securely using Razorpay.
                    </p>

                  </div>

                </div>

                <div className="mt-4 rounded-xl bg-white p-4">

                  <p className="text-xs font-medium text-slate-400">
                    Amount
                  </p>

                  <p className="mt-1 text-2xl font-black text-slate-900">
                    {formatCurrency(invoice.grandTotal)}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={paying}
                  className="
                    mt-4
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-gradient-to-r
                    from-blue-600
                    to-indigo-600
                    px-5
                    py-3.5
                    text-sm
                    font-bold
                    text-white
                    shadow-lg
                    shadow-blue-500/20
                    transition
                    hover:from-blue-700
                    hover:to-indigo-700
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >

                  {paying ? (
                    <>
                      <span
                        className="
                          h-4
                          w-4
                          animate-spin
                          rounded-full
                          border-2
                          border-white/40
                          border-t-white
                        "
                      />

                      Processing Payment...
                    </>
                  ) : (
                    <>
                      🔒 Pay Securely
                    </>
                  )}

                </button>

                <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                  <span>🔐</span>
                  <span>
                    Secure payment powered by Razorpay
                  </span>
                </div>

              </div>

            )}

            {/* =================================================
                PAID
            ================================================= */}

            {invoice.paymentStatus === "PAID" && (

              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-lg font-black text-emerald-700">
                    ✓
                  </div>

                  <div>

                    <p className="text-sm font-bold text-emerald-800">
                      Payment Completed
                    </p>

                    <p className="mt-1 text-xs text-emerald-600">
                      This invoice has been fully paid.
                    </p>

                  </div>

                </div>

              </div>

            )}

            {/* =================================================
                NOTES
            ================================================= */}

            {invoice.notes && (

              <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4">

                <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Notes
                </p>

                <p className="mt-2 text-sm leading-6 text-amber-800">
                  {invoice.notes}
                </p>

              </div>

            )}

          </div>
        </div>

      </div>

      {/* =====================================================
          ACTIONS
      ===================================================== */}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">

        <Link
          to="/customer/invoices"
          className="
            inline-flex
            items-center
            justify-center
            rounded-xl
            border
            border-slate-200
            bg-white
            px-5
            py-3
            text-sm
            font-semibold
            text-slate-700
            shadow-sm
            hover:border-blue-200
            hover:bg-blue-50
            hover:text-blue-700
          "
        >
          ← Back to Invoices
        </Link>

        <Link
          to={`/customer/orders/${invoice.salesOrderId}`}
          className="
            inline-flex
            items-center
            justify-center
            rounded-xl
            bg-gradient-to-r
            from-blue-600
            to-indigo-600
            px-5
            py-3
            text-sm
            font-semibold
            text-white
            shadow-lg
            shadow-blue-500/20
            hover:from-blue-700
            hover:to-indigo-700
          "
        >
          View Related Order →
        </Link>

      </div>

    </div>
  );
}