import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CustomerInvoices() {

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {

    try {

      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError(
          "Your session has expired. Please login again."
        );
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/customer/invoices`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setInvoices(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {

      console.error(
        "Customer invoices error:",
        err
      );

      if (err.response?.status === 401) {

        setError(
          "Your session has expired. Please login again."
        );

      } else if (err.response?.status === 403) {

        setError(
          "You do not have permission to view invoices."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load invoices."
        );
      }

    } finally {

      setLoading(false);

    }
  };


  // =========================================================
  // CURRENCY
  // =========================================================

  const formatCurrency = (value) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(value || 0);

  };


  // =========================================================
  // DATE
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
  // INVOICE STATUS
  // =========================================================

  const getStatusClasses = (status) => {

    switch (status) {

      case "ISSUED":
        return "bg-blue-50 text-blue-700";

      case "PAID":
        return "bg-emerald-50 text-emerald-700";

      case "CANCELLED":
        return "bg-red-50 text-red-700";

      case "DRAFT":
      default:
        return "bg-slate-100 text-slate-600";

    }

  };


  // =========================================================
  // PAYMENT STATUS
  // =========================================================

  const getPaymentClasses = (status) => {

    switch (status) {

      case "PAID":
        return "bg-emerald-50 text-emerald-700";

      case "PARTIALLY_PAID":
        return "bg-yellow-50 text-yellow-700";

      case "UNPAID":
      default:
        return "bg-red-50 text-red-700";

    }

  };


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <div className="
        flex
        min-h-[450px]
        items-center
        justify-center
      ">

        <div className="text-center">

          <div className="
            mx-auto
            h-11
            w-11
            animate-spin
            rounded-full
            border-4
            border-slate-200
            border-t-blue-600
          " />

          <p className="
            mt-4
            text-sm
            text-slate-500
          ">
            Loading your invoices...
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
      <div className="
        rounded-2xl
        border
        border-red-200
        bg-red-50
        p-6
      ">

        <h2 className="
          text-lg
          font-bold
          text-red-800
        ">
          Unable to load invoices
        </h2>

        <p className="
          mt-2
          text-sm
          text-red-600
        ">
          {error}
        </p>

        <button
          onClick={fetchInvoices}
          className="
            mt-5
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

      </div>
    );
  }


  return (
    <div className="space-y-6">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div>

        <p className="
          text-sm
          font-semibold
          text-blue-600
        ">
          Customer Portal
        </p>

        <div className="
          mt-1
          flex
          flex-col
          gap-3
          sm:flex-row
          sm:items-center
          sm:justify-between
        ">

          <div>

            <h1 className="
              text-3xl
              font-black
              tracking-tight
              text-slate-900
            ">
              My Invoices
            </h1>

            <p className="
              mt-2
              text-sm
              text-slate-500
            ">
              View your invoices, payment status
              and transaction history.
            </p>

          </div>

          <div className="
            rounded-xl
            bg-blue-50
            px-4
            py-2
            text-sm
            font-semibold
            text-blue-700
          ">
            {invoices.length}
            {" "}
            {invoices.length === 1
              ? "Invoice"
              : "Invoices"}
          </div>

        </div>

      </div>


      {/* =====================================================
          EMPTY STATE
      ===================================================== */}

      {invoices.length === 0 ? (

        <div className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          px-6
          py-20
          text-center
          shadow-sm
        ">

          <div className="
            mx-auto
            flex
            h-16
            w-16
            items-center
            justify-center
            rounded-2xl
            bg-blue-50
            text-3xl
          ">
            🧾
          </div>

          <h2 className="
            mt-5
            text-xl
            font-bold
            text-slate-900
          ">
            No invoices yet
          </h2>

          <p className="
            mx-auto
            mt-2
            max-w-md
            text-sm
            leading-6
            text-slate-500
          ">
            Your invoices will appear here once
            an invoice has been created for one
            of your orders.
          </p>

          <Link
            to="/customer/orders"
            className="
              mt-6
              inline-flex
              rounded-xl
              bg-blue-600
              px-5
              py-3
              text-sm
              font-semibold
              text-white
              shadow-lg
              shadow-blue-500/20
              hover:bg-blue-700
            "
          >
            View My Orders
          </Link>

        </div>

      ) : (

        <div className="
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-sm
        ">

          {/* =================================================
              DESKTOP TABLE
          ================================================= */}

          <div className="hidden overflow-x-auto md:block">

            <table className="min-w-full">

              <thead className="
                border-b
                border-slate-100
                bg-slate-50
              ">

                <tr>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Invoice
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Date
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Due Date
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Status
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Payment
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-right
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Amount
                  </th>

                </tr>

              </thead>

              <tbody className="
                divide-y
                divide-slate-100
              ">

                {invoices.map((invoice) => (

                  <tr
                    key={invoice.id}
                    className="
                      transition
                      hover:bg-slate-50
                    "
                  >

                    <td className="px-6 py-5">

                      <Link
                        to={`/customer/invoices/${invoice.id}`}
                        className="
                          font-bold
                          text-blue-600
                          hover:text-blue-800
                          hover:underline
                        "
                      >
                        {invoice.invoiceNumber}
                      </Link>

                      <p className="
                        mt-1
                        text-xs
                        text-slate-400
                      ">
                        Order: {invoice.salesOrderNumber}
                      </p>

                    </td>

                    <td className="
                      whitespace-nowrap
                      px-6
                      py-5
                      text-sm
                      text-slate-600
                    ">
                      {formatDate(
                        invoice.invoiceDate
                      )}
                    </td>

                    <td className="
                      whitespace-nowrap
                      px-6
                      py-5
                      text-sm
                      text-slate-600
                    ">
                      {formatDate(
                        invoice.dueDate
                      )}
                    </td>

                    <td className="px-6 py-5">

                      <span className={`
                        inline-flex
                        rounded-full
                        px-3
                        py-1
                        text-xs
                        font-bold
                        ${getStatusClasses(
                          invoice.status
                        )}
                      `}>
                        {invoice.status}
                      </span>

                    </td>

                    <td className="px-6 py-5">

                      <span className={`
                        inline-flex
                        rounded-full
                        px-3
                        py-1
                        text-xs
                        font-bold
                        ${getPaymentClasses(
                          invoice.paymentStatus
                        )}
                      `}>
                        {invoice.paymentStatus}
                      </span>

                    </td>

                    <td className="
                      whitespace-nowrap
                      px-6
                      py-5
                      text-right
                      text-sm
                      font-bold
                      text-slate-900
                    ">
                      {formatCurrency(
                        invoice.grandTotal
                      )}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>


          {/* =================================================
              MOBILE CARDS
          ================================================= */}

          <div className="
            divide-y
            divide-slate-100
            md:hidden
          ">

            {invoices.map((invoice) => (

              <div
                key={invoice.id}
                className="p-5"
              >

                <div className="
                  flex
                  items-start
                  justify-between
                  gap-4
                ">

                  <div>

                    <Link
                      to={`/customer/invoices/${invoice.id}`}
                      className="
                        font-bold
                        text-blue-600
                      "
                    >
                      {invoice.invoiceNumber}
                    </Link>

                    <p className="
                      mt-1
                      text-xs
                      text-slate-400
                    ">
                      {formatDate(
                        invoice.invoiceDate
                      )}
                    </p>

                  </div>

                  <p className="
                    text-lg
                    font-black
                    text-slate-900
                  ">
                    {formatCurrency(
                      invoice.grandTotal
                    )}
                  </p>

                </div>

                <div className="
                  mt-4
                  flex
                  flex-wrap
                  gap-2
                ">

                  <span className={`
                    rounded-full
                    px-3
                    py-1
                    text-xs
                    font-bold
                    ${getStatusClasses(
                      invoice.status
                    )}
                  `}>
                    {invoice.status}
                  </span>

                  <span className={`
                    rounded-full
                    px-3
                    py-1
                    text-xs
                    font-bold
                    ${getPaymentClasses(
                      invoice.paymentStatus
                    )}
                  `}>
                    {invoice.paymentStatus}
                  </span>

                </div>

                <div className="
                  mt-4
                  flex
                  items-center
                  justify-between
                  border-t
                  border-slate-100
                  pt-4
                ">

                  <div>

                    <p className="
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-wider
                      text-slate-400
                    ">
                      Due Date
                    </p>

                    <p className="
                      mt-1
                      text-sm
                      font-semibold
                      text-slate-700
                    ">
                      {formatDate(
                        invoice.dueDate
                      )}
                    </p>

                  </div>

                  <Link
                    to={`/customer/invoices/${invoice.id}`}
                    className="
                      font-semibold
                      text-blue-600
                    "
                  >
                    View Details →
                  </Link>

                </div>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>
  );
}