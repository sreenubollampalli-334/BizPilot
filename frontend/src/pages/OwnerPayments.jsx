import { useEffect, useMemo, useState } from "react";
import OwnerLayout from "../components/layout/OwnerLayout";
import { getCompanyPayments } from "../services/companyService";


// =========================================================
// GET LOGGED-IN COMPANY ID
// =========================================================

const getCompanyId = () => {

  // -------------------------------------------------------
  // First preference:
  // companyId stored directly in localStorage
  // -------------------------------------------------------

  const storedCompanyId =
    localStorage.getItem("companyId");

  if (storedCompanyId) {

    const companyId =
      Number(storedCompanyId);

    if (
      Number.isInteger(companyId) &&
      companyId > 0
    ) {

      return companyId;

    }

  }


  // -------------------------------------------------------
  // Fallback:
  // companyId stored inside user object
  // -------------------------------------------------------

  try {

    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {

      const user =
        JSON.parse(storedUser);

      const companyId =
        Number(user?.companyId);

      if (
        Number.isInteger(companyId) &&
        companyId > 0
      ) {

        // Save it for future requests
        localStorage.setItem(
          "companyId",
          String(companyId)
        );

        return companyId;

      }

    }

  } catch (error) {

    console.error(
      "Unable to read user/company information:",
      error
    );

  }


  return null;

};


export default function OwnerPayments() {

  const [payments, setPayments] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [method, setMethod] =
    useState("ALL");


  // =====================================================
  // LOAD PAYMENTS
  // =====================================================

  const loadPayments = async () => {

    try {

      setLoading(true);
      setError("");


      // ---------------------------------------------------
      // GET CURRENT COMPANY
      // ---------------------------------------------------

      const companyId =
        getCompanyId();


      console.log(
        "========================================"
      );

      console.log(
        "       BIZPILOT PAYMENTS LOAD"
      );

      console.log(
        "========================================"
      );

      console.log(
        "Logged-in Company ID:",
        companyId
      );


      // ---------------------------------------------------
      // COMPANY ID NOT FOUND
      // ---------------------------------------------------

      if (!companyId) {

        setPayments([]);

        setError(
          "Company information not found. Please login again."
        );

        return;

      }


      // ---------------------------------------------------
      // GET PAYMENTS FOR CURRENT COMPANY
      // ---------------------------------------------------

      const data =
        await getCompanyPayments(
          companyId
        );


      console.log(
        "Payments loaded for company:",
        companyId
      );

      console.log(
        "Payment count:",
        Array.isArray(data)
          ? data.length
          : 0
      );


      setPayments(
        Array.isArray(data)
          ? data
          : []
      );


    } catch (err) {

      console.error(
        "Failed to load payments:",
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
          "You do not have permission to access this company's payments."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load payments."
        );

      }


      setPayments([]);

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    loadPayments();

  }, []);


  // =====================================================
  // FILTER PAYMENTS
  // =====================================================

  const filteredPayments =
    useMemo(() => {

      return payments.filter(
        (payment) => {

          const searchText =
            search
              .toLowerCase()
              .trim();


          const matchesSearch =
            !searchText ||
            payment.paymentNumber
              ?.toLowerCase()
              .includes(searchText) ||
            payment.invoiceNumber
              ?.toLowerCase()
              .includes(searchText) ||
            payment.customerName
              ?.toLowerCase()
              .includes(searchText) ||
            payment.referenceNumber
              ?.toLowerCase()
              .includes(searchText);


          const matchesMethod =
            method === "ALL" ||
            payment.paymentMethod === method;


          return (
            matchesSearch &&
            matchesMethod
          );

        }
      );

    }, [
      payments,
      search,
      method
    ]);


  // =====================================================
  // TOTAL AMOUNT
  // =====================================================

  const totalAmount =
    payments.reduce(
      (sum, payment) =>
        sum +
        Number(
          payment.amount || 0
        ),
      0
    );


  // =====================================================
  // RAZORPAY AMOUNT
  // =====================================================

  const razorpayAmount =
    payments
      .filter(
        payment =>
          payment.paymentMethod ===
          "RAZORPAY"
      )
      .reduce(
        (sum, payment) =>
          sum +
          Number(
            payment.amount || 0
          ),
        0
      );


  // =====================================================
  // FORMAT CURRENCY
  // =====================================================

  const formatCurrency =
    (amount) => {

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


  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate =
    (date) => {

      if (!date) {
        return "-";
      }


      const parsedDate =
        new Date(date);


      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {

        return "-";

      }


      return parsedDate.toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      );

    };


  // =====================================================
  // PAYMENT METHOD STYLE
  // =====================================================

  const getMethodStyle =
    (paymentMethod) => {

      switch (paymentMethod) {

        case "RAZORPAY":

          return "bg-blue-50 text-blue-700";


        case "BANK_TRANSFER":

          return "bg-violet-50 text-violet-700";


        case "UPI":

          return "bg-emerald-50 text-emerald-700";


        case "CARD":

          return "bg-indigo-50 text-indigo-700";


        case "CASH":

          return "bg-amber-50 text-amber-700";


        default:

          return "bg-slate-100 text-slate-600";

      }

    };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <OwnerLayout>

        <div className="flex min-h-[500px] items-center justify-center">

          <div className="text-center">

            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading payments...
            </p>

          </div>

        </div>

      </OwnerLayout>

    );

  }


  // =====================================================
  // UI
  // =====================================================

  return (

    <OwnerLayout>

      {/* Header */}

      <section className="mb-8">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="mb-2 text-sm font-semibold text-blue-600">
              FINANCE
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Payments
            </h1>

            <p className="mt-2 text-slate-500">
              Track and manage all customer payments.
            </p>

          </div>

        </div>

      </section>


      {/* Summary cards */}

      <section className="grid gap-5 md:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <p className="text-sm font-medium text-slate-500">
            Total Received
          </p>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {formatCurrency(totalAmount)}
          </p>

          <p className="mt-2 text-xs text-emerald-600">
            All recorded payments
          </p>

        </div>


        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <p className="text-sm font-medium text-slate-500">
            Razorpay Payments
          </p>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {formatCurrency(razorpayAmount)}
          </p>

          <p className="mt-2 text-xs text-blue-600">
            Online payments
          </p>

        </div>


        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <p className="text-sm font-medium text-slate-500">
            Transactions
          </p>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {payments.length}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Recorded transactions
          </p>

        </div>

      </section>


      {/* Payment table */}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">


        {/* Toolbar */}

        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <h2 className="font-bold text-slate-900">
              Payment History
            </h2>

            <p className="mt-1 text-sm text-slate-400">

              {filteredPayments.length} transaction
              {filteredPayments.length !== 1
                ? "s"
                : ""}

            </p>

          </div>


          <div className="flex flex-col gap-3 sm:flex-row">

            <input
              type="text"
              placeholder="Search payments..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />


            <select
              value={method}
              onChange={(e) =>
                setMethod(
                  e.target.value
                )
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >

              <option value="ALL">
                All Methods
              </option>

              <option value="RAZORPAY">
                Razorpay
              </option>

              <option value="BANK_TRANSFER">
                Bank Transfer
              </option>

              <option value="UPI">
                UPI
              </option>

              <option value="CARD">
                Card
              </option>

              <option value="CASH">
                Cash
              </option>

            </select>

          </div>

        </div>


        {/* Error */}

        {error && (

          <div className="border-b border-red-100 bg-red-50 p-4">

            <div className="flex items-start gap-3">

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold text-red-600">
                !
              </div>

              <div>

                <p className="font-semibold text-red-800">
                  Unable to load payments
                </p>

                <p className="mt-1 text-sm text-red-700">
                  {error}
                </p>

              </div>

            </div>

          </div>

        )}


        {/* Empty */}

        {!error &&
          filteredPayments.length === 0 && (

            <div className="p-12 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-400">
                ₹
              </div>

              <p className="mt-4 font-semibold text-slate-900">
                No payments found
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filter.
              </p>

            </div>

          )}


        {/* Desktop table */}

        {!error &&
          filteredPayments.length > 0 && (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[900px]">

                <thead className="bg-slate-50">

                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400">

                    <th className="px-6 py-4">
                      Payment
                    </th>

                    <th className="px-6 py-4">
                      Customer
                    </th>

                    <th className="px-6 py-4">
                      Invoice
                    </th>

                    <th className="px-6 py-4">
                      Date
                    </th>

                    <th className="px-6 py-4">
                      Method
                    </th>

                    <th className="px-6 py-4 text-right">
                      Amount
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-slate-100">

                  {filteredPayments.map(
                    (payment) => (

                      <tr
                        key={payment.id}
                        className="transition hover:bg-slate-50"
                      >

                        <td className="px-6 py-5">

                          <div>

                            <p className="font-semibold text-slate-900">
                              {payment.paymentNumber}
                            </p>

                            <p className="mt-1 max-w-[220px] truncate text-xs text-slate-400">
                              {payment.referenceNumber ||
                                "No reference"}
                            </p>

                          </div>

                        </td>


                        <td className="px-6 py-5">

                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">

                              {payment.customerName
                                ?.charAt(0)
                                ?.toUpperCase() ||
                                "C"}

                            </div>

                            <span className="font-medium text-slate-700">
                              {payment.customerName ||
                                "-"}
                            </span>

                          </div>

                        </td>


                        <td className="px-6 py-5">

                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {payment.invoiceNumber ||
                              "-"}
                          </span>

                        </td>


                        <td className="px-6 py-5 text-sm text-slate-600">

                          {formatDate(
                            payment.paymentDate
                          )}

                        </td>


                        <td className="px-6 py-5">

                          <span
                            className={`
                              inline-flex
                              rounded-full
                              px-3
                              py-1.5
                              text-xs
                              font-semibold
                              ${getMethodStyle(
                                payment.paymentMethod
                              )}
                            `}
                          >

                            {payment.paymentMethod
                              ?.replaceAll(
                                "_",
                                " "
                              )}

                          </span>

                        </td>


                        <td className="px-6 py-5 text-right">

                          <p className="font-bold text-slate-900">

                            {formatCurrency(
                              payment.amount
                            )}

                          </p>

                          <p className="mt-1 text-xs font-medium text-emerald-600">
                            RECEIVED
                          </p>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

      </section>

    </OwnerLayout>

  );

}