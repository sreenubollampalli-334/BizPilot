import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function ManagerReceivables() {

  const [summary, setSummary] = useState(null);

  const [receivables, setReceivables] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ==========================================
  // FETCH DATA
  // ==========================================

  const fetchReceivables = async () => {

    try {

      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");


      const config = {
        headers: {
          Authorization:
            `Bearer ${token}`
        }
      };


      // ========================================
      // SUMMARY
      // ========================================

      const summaryResponse =
        await axios.get(
          `${API_URL}/api/manager/receivables`,
          config
        );


      console.log(
        "RECEIVABLE SUMMARY:",
        summaryResponse.data
      );


      setSummary(
        summaryResponse.data
      );


      // ========================================
      // DETAILS
      // ========================================

      const detailsResponse =
        await axios.get(
          `${API_URL}/api/manager/receivables/details`,
          config
        );


      console.log(
        "RECEIVABLE DETAILS:",
        detailsResponse.data
      );


      setReceivables(
        detailsResponse.data || []
      );

    } catch (err) {

      console.error(
        "Receivables error:",
        err
      );


      if (
        err.response?.status === 403
      ) {

        setError(
          "You do not have permission to access receivables."
        );

      } else {

        setError(
          "Unable to load receivables."
        );
      }

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

    fetchReceivables();

  }, []);


  // ==========================================
  // CURRENCY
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
            Loading receivables...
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
          rounded-2xl
          border
          border-red-200
          bg-red-50
          p-8
          text-center
        ">

          <div className="
            mb-3
            text-4xl
          ">
            ⚠️
          </div>

          <h2 className="
            mb-2
            text-xl
            font-semibold
            text-red-700
          ">
            Unable to Load Receivables
          </h2>

          <p className="
            mb-5
            text-red-600
          ">
            {error}
          </p>

          <button
            onClick={fetchReceivables}
            className="
              rounded-lg
              bg-red-600
              px-5
              py-2.5
              font-medium
              text-white
              hover:bg-red-700
            "
          >
            Try Again
          </button>

        </div>

      </div>

    );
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
        hover:-translate-y-1
        hover:shadow-md
      ">

        <div className="
          mb-4
          flex
          h-11
          w-11
          items-center
          justify-center
          rounded-xl
          bg-blue-50
          text-xl
        ">
          {icon}
        </div>

        <p className="
          text-sm
          font-medium
          text-gray-500
        ">
          {title}
        </p>

        <p className="
          mt-1
          text-2xl
          font-bold
          text-gray-900
        ">
          {value}
        </p>

        <p className="
          mt-1
          text-xs
          text-gray-400
        ">
          {description}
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
          Receivables
        </h1>

        <p className="
          mt-2
          text-gray-500
        ">
          Track outstanding customer payments
          and overdue invoices.
        </p>

      </div>


      {/* =====================================
          SUMMARY CARDS
      ===================================== */}

      <div className="
        grid
        grid-cols-1
        gap-5
        sm:grid-cols-2
        lg:grid-cols-3
      ">

        <StatCard
          icon="💰"
          title="Total Receivables"
          value={formatCurrency(
            summary?.totalReceivables
          )}
          description="Total outstanding amount"
        />


        <StatCard
          icon="🔴"
          title="Unpaid Amount"
          value={formatCurrency(
            summary?.unpaidAmount
          )}
          description="Fully unpaid invoices"
        />


        <StatCard
          icon="🟡"
          title="Partially Paid"
          value={formatCurrency(
            summary?.partiallyPaidAmount
          )}
          description="Partially paid invoices"
        />


        <StatCard
          icon="⚠️"
          title="Overdue Amount"
          value={formatCurrency(
            summary?.overdueAmount
          )}
          description="Past due invoices"
        />


        <StatCard
          icon="🧾"
          title="Pending Invoices"
          value={
            summary?.totalInvoices || 0
          }
          description="Unpaid or partially paid"
        />


        <StatCard
          icon="⏰"
          title="Overdue Invoices"
          value={
            summary?.overdueInvoices || 0
          }
          description="Invoices past due date"
        />

      </div>


      {/* =====================================
          RECEIVABLE TABLE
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
              Receivable Invoices
            </h2>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              Customer invoices awaiting payment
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
            💳
          </div>

        </div>


        {receivables.length === 0 ? (

          <div className="
            rounded-xl
            bg-green-50
            py-12
            text-center
          ">

            <div className="
              mb-2
              text-4xl
            ">
              🎉
            </div>

            <p className="
              font-semibold
              text-green-700
            ">
              No outstanding receivables
            </p>

            <p className="
              mt-1
              text-sm
              text-green-600
            ">
              All customer invoices have been paid.
            </p>

          </div>

        ) : (

          <div className="
            overflow-x-auto
          ">

            <table className="
              w-full
              min-w-[1000px]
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
                    Status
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
                    Due Status
                  </th>

                </tr>

              </thead>


              <tbody>

                {receivables.map(
                  (invoice) => (

                    <tr
                      key={invoice.id}
                      className={`
                        border-b
                        border-gray-50
                        last:border-0
                        transition
                        hover:bg-gray-50
                        ${
                          invoice.overdue
                            ? "bg-red-50/40"
                            : ""
                        }
                      `}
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
                        font-medium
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
                          invoice.amount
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


                      {/* DUE STATUS */}

                      <td className="
                        px-4
                        py-4
                      ">

                        {invoice.overdue ? (

                          <span className="
                            inline-flex
                            rounded-full
                            bg-red-100
                            px-3
                            py-1
                            text-xs
                            font-semibold
                            text-red-700
                          ">
                            Overdue
                          </span>

                        ) : (

                          <span className="
                            inline-flex
                            rounded-full
                            bg-green-50
                            px-3
                            py-1
                            text-xs
                            font-medium
                            text-green-700
                          ">
                            Not Overdue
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
          INFO
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-blue-100
        bg-blue-50
        p-5
      ">

        <div className="
          flex
          gap-3
        ">

          <div className="text-xl">
            ℹ️
          </div>

          <div>

            <p className="
              font-medium
              text-blue-800
            ">
              Receivables tracking
            </p>

            <p className="
              mt-1
              text-sm
              leading-6
              text-blue-700
            ">
              Outstanding amounts currently use
              the invoice grand total. Exact remaining
              balances for partially paid invoices will
              be calculated once customer payment
              records are implemented.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}