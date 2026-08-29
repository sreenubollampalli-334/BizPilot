import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getCompanyInvoices
} from "../services/invoiceService";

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

export default function Invoices() {

  const COMPANY_ID = getCurrentCompanyId();

    const [invoices, setInvoices] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [paymentFilter, setPaymentFilter] =
    useState("ALL");


  // ==========================================
  // LOAD INVOICES
  // ==========================================

  const loadInvoices = async () => {

    try {

      setLoading(true);
      setError("");

      if (!COMPANY_ID) {
        setError(
          "Company information not found. Please login again."
        );
        return;
      }

      const data =
        await getCompanyInvoices(
          COMPANY_ID
        );

      console.log(
        "Invoices loaded:",
        data
      );

      setInvoices(data || []);

    } catch (err) {

      console.error(
        "Failed to load invoices:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load invoices"
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

    loadInvoices();

  }, [COMPANY_ID]);


  // ==========================================
  // FILTER INVOICES
  // ==========================================

  const filteredInvoices = useMemo(() => {

    return invoices.filter((invoice) => {

      const searchText =
        search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        invoice.invoiceNumber
          ?.toLowerCase()
          .includes(searchText) ||
        invoice.customerName
          ?.toLowerCase()
          .includes(searchText);


      const matchesStatus =
        statusFilter === "ALL" ||
        invoice.status === statusFilter;


      const matchesPayment =
        paymentFilter === "ALL" ||
        invoice.paymentStatus === paymentFilter;


      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment
      );

    });

  }, [
    invoices,
    search,
    statusFilter,
    paymentFilter
  ]);


  // ==========================================
  // STATUS BADGE
  // ==========================================

  const getInvoiceStatusClass = (
    status
  ) => {

    switch (status) {

      case "DRAFT":
        return "bg-yellow-100 text-yellow-700";

      case "ISSUED":
        return "bg-blue-100 text-blue-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };


  const getPaymentStatusClass = (
    status
  ) => {

    switch (status) {

      case "UNPAID":
        return "bg-red-100 text-red-700";

      case "PARTIALLY_PAID":
        return "bg-orange-100 text-orange-700";

      case "PAID":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };


  // ==========================================
  // FORMAT MONEY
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
      <OwnerLayout>

        <div className="flex min-h-[400px] items-center justify-center">

          <div className="text-gray-500">
            Loading invoices...
          </div>

        </div>

      </OwnerLayout>
    );

  }


  // ==========================================
  // PAGE
  // ==========================================

  return (

    <OwnerLayout>

      <div className="space-y-6">

        {/* HEADER */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <h1 className="text-3xl font-bold text-gray-900">
              Invoices
            </h1>

            <p className="mt-1 text-gray-500">
              Manage invoices, payments and outstanding balances.
            </p>

          </div>


          <Link
            to="/invoices/create"
            className="rounded-lg bg-blue-600 px-5 py-3 text-center font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + Create Invoice
          </Link>

        </div>


        {/* ERROR */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            {error}

          </div>

        )}


        {/* SUMMARY CARDS */}

        <div className="grid gap-4 md:grid-cols-4">

          <div className="rounded-xl bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Total Invoices
            </p>

            <p className="mt-2 text-2xl font-bold">
              {invoices.length}
            </p>

          </div>


          <div className="rounded-xl bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Draft
            </p>

            <p className="mt-2 text-2xl font-bold text-yellow-600">

              {
                invoices.filter(
                  invoice =>
                    invoice.status === "DRAFT"
                ).length
              }

            </p>

          </div>


          <div className="rounded-xl bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Issued
            </p>

            <p className="mt-2 text-2xl font-bold text-blue-600">

              {
                invoices.filter(
                  invoice =>
                    invoice.status === "ISSUED"
                ).length
              }

            </p>

          </div>


          <div className="rounded-xl bg-white p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Paid
            </p>

            <p className="mt-2 text-2xl font-bold text-green-600">

              {
                invoices.filter(
                  invoice =>
                    invoice.paymentStatus === "PAID"
                ).length
              }

            </p>

          </div>

        </div>


        {/* FILTERS */}

        <div className="rounded-xl bg-white p-5 shadow-sm">

          <div className="grid gap-4 md:grid-cols-3">

            {/* SEARCH */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Search
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Invoice number or customer..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* INVOICE STATUS */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Invoice Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
              >

                <option value="ALL">
                  All Statuses
                </option>

                <option value="DRAFT">
                  Draft
                </option>

                <option value="ISSUED">
                  Issued
                </option>

                <option value="CANCELLED">
                  Cancelled
                </option>

              </select>

            </div>


            {/* PAYMENT STATUS */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Payment Status
              </label>

              <select
                value={paymentFilter}
                onChange={(e) =>
                  setPaymentFilter(e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
              >

                <option value="ALL">
                  All Payments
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

        </div>


        {/* TABLE */}

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">

          {filteredInvoices.length === 0 ? (

            <div className="p-12 text-center">

              <div className="text-4xl">
                📄
              </div>

              <h3 className="mt-4 text-lg font-semibold">
                No invoices found
              </h3>

              <p className="mt-1 text-gray-500">
                Try changing your filters or create a new invoice.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="border-b bg-gray-50">

                  <tr>

                    <th className="whitespace-nowrap px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      Invoice
                    </th>

                    <th className="whitespace-nowrap px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      Customer
                    </th>

                    <th className="whitespace-nowrap px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      Date
                    </th>

                    <th className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-gray-600">
                      Amount
                    </th>

                    <th className="whitespace-nowrap px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      Invoice Status
                    </th>

                    <th className="whitespace-nowrap px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      Payment
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredInvoices.map(
                    (invoice) => (

                      <tr
                        key={invoice.id}
                        className="border-b last:border-0 hover:bg-gray-50"
                      >

                        {/* INVOICE */}

                        <td className="px-6 py-4">

                          <p className="font-semibold text-gray-900">
                            {invoice.invoiceNumber}
                          </p>

                          <p className="text-xs text-gray-400">
                            ID #{invoice.id}
                          </p>

                        </td>


                        {/* CUSTOMER */}

                        <td className="px-6 py-4">

                          <p className="font-medium text-gray-800">
                            {invoice.customerName}
                          </p>

                        </td>


                        {/* DATE */}

                        <td className="px-6 py-4 text-sm text-gray-600">

                          {invoice.invoiceDate}

                        </td>


                        {/* AMOUNT */}

                        <td className="px-6 py-4 text-right font-semibold">

                          {formatCurrency(
                            invoice.grandTotal
                          )}

                        </td>


                        {/* INVOICE STATUS */}

                        <td className="px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getInvoiceStatusClass(
                              invoice.status
                            )}`}
                          >

                            {invoice.status}

                          </span>

                        </td>


                        {/* PAYMENT STATUS */}

                        <td className="px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusClass(
                              invoice.paymentStatus
                            )}`}
                          >

                            {invoice.paymentStatus
                              ?.replace(
                                "_",
                                " "
                              )}

                          </span>

                        </td>


                        {/* ACTION */}

                        <td className="px-6 py-4">

                          <Link
                            to={`/invoices/${invoice.id}`}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                          >
                            View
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


        {/* RESULTS COUNT */}

        <p className="text-sm text-gray-500">

          Showing{" "}
          <strong>
            {filteredInvoices.length}
          </strong>{" "}
          of{" "}
          <strong>
            {invoices.length}
          </strong>{" "}
          invoices

        </p>

      </div>

    </OwnerLayout>

  );

}