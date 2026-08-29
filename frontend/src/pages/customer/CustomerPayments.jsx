import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  FileText,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  WalletCards,
  X,
  XCircle,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080";

const PAGE_SIZE = 8;

const formatCurrency = (value) => {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getMethodLabel = (method) => {
  if (!method) return "Payment";

  return String(method)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getMethodClass = (method) => {
  const value = String(method || "").toUpperCase();

  if (value === "RAZORPAY") {
    return "bg-indigo-50 text-indigo-700 border-indigo-100";
  }

  if (value === "BANK_TRANSFER") {
    return "bg-blue-50 text-blue-700 border-blue-100";
  }

  if (value === "CASH") {
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  }

  return "bg-slate-50 text-slate-700 border-slate-200";
};

const getStatusClass = (status) => {
  const value = String(status || "").toUpperCase();

  if (value === "PAID") {
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  }

  if (value === "PARTIALLY_PAID") {
    return "bg-amber-50 text-amber-700 border-amber-100";
  }

  return "bg-slate-50 text-slate-600 border-slate-200";
};

export default function CustomerPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [selectedPayment, setSelectedPayment] = useState(null);

  // =========================================================
  // LOAD PAYMENTS
  // =========================================================

  const fetchPayments = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError(
          "Your session has expired. Please login again."
        );
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/customer/payments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            _t: Date.now(),
          },
        }
      );

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      // Newest first
      data.sort((a, b) => {
        const dateA = new Date(
          a.paymentDate || a.createdAt || 0
        ).getTime();

        const dateB = new Date(
          b.paymentDate || b.createdAt || 0
        ).getTime();

        return dateB - dateA;
      });

      setPayments(data);
      setPage(1);
    } catch (err) {
      console.error(
        "Customer payments loading error:",
        err
      );

      if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (err.response?.status === 403) {
        setError(
          "You do not have permission to view payments."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load payment history."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // =========================================================
  // FILTERED PAYMENTS
  // =========================================================

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesMethod =
        methodFilter === "ALL" ||
        String(payment.paymentMethod || "").toUpperCase() ===
          methodFilter;

      if (!query) {
        return matchesMethod;
      }

      const searchableText = [
        payment.paymentNumber,
        payment.invoiceNumber,
        payment.referenceNumber,
        payment.customerName,
        payment.paymentMethod,
        payment.amount,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesMethod &&
        searchableText.includes(query)
      );
    });
  }, [payments, search, methodFilter]);

  // =========================================================
  // PAGINATION
  // =========================================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredPayments.length / PAGE_SIZE
    )
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // =========================================================
  // ANALYTICS
  // =========================================================

  const totalPaid = useMemo(() => {
    return payments.reduce(
      (sum, payment) =>
        sum + Number(payment.amount || 0),
      0
    );
  }, [payments]);

  const razorpayPayments = useMemo(() => {
    return payments.filter(
      (payment) =>
        String(payment.paymentMethod || "")
          .toUpperCase() === "RAZORPAY"
    ).length;
  }, [payments]);

  const thisMonthPaid = useMemo(() => {
    const now = new Date();

    return payments.reduce((sum, payment) => {
      if (!payment.paymentDate) {
        return sum;
      }

      const date = new Date(payment.paymentDate);

      if (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      ) {
        return sum + Number(payment.amount || 0);
      }

      return sum;
    }, 0);
  }, [payments]);

  const largestPayment = useMemo(() => {
    if (!payments.length) return 0;

    return Math.max(
      ...payments.map((payment) =>
        Number(payment.amount || 0)
      )
    );
  }, [payments]);

  // =========================================================
  // DOWNLOAD PAYMENT RECEIPT
  // =========================================================

  const downloadReceipt = (payment) => {
    const content = `
BIZPILOT
PAYMENT RECEIPT
----------------------------------------
Payment Number : ${payment.paymentNumber || "—"}
Invoice Number : ${payment.invoiceNumber || "—"}
Payment Date   : ${formatDate(payment.paymentDate)}
Payment Method : ${getMethodLabel(payment.paymentMethod)}
Reference      : ${payment.referenceNumber || "—"}
Amount         : ${formatCurrency(payment.amount)}
Customer       : ${payment.customerName || "—"}
----------------------------------------
Thank you for your payment.
    `.trim();

    const blob = new Blob(
      [content],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download =
      `${payment.paymentNumber || "payment"}-receipt.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-10 w-72 rounded-xl bg-slate-200" />

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-32 rounded-2xl bg-white shadow-sm"
                />
              )
            )}
          </div>

          <div className="h-96 rounded-2xl bg-white shadow-sm" />
        </div>
      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center">
          <div className="w-full rounded-3xl border border-red-100 bg-white p-10 text-center shadow-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Unable to load payments
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              onClick={() => fetchPayments()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              <WalletCards className="h-4 w-4" />
              Financial Center
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Payment History
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Track your payments, invoices and
              transaction references in one secure place.
            </p>
          </div>

          <button
            onClick={() => fetchPayments(false)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing
                  ? "animate-spin"
                  : ""
              }`}
            />
            Refresh
          </button>
        </div>

        {/* ================================================= */}
        {/* STAT CARDS */}
        {/* ================================================= */}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {/* Total paid */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-indigo-50 transition group-hover:scale-125" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50">
                  <WalletCards className="h-5 w-5 text-indigo-600" />
                </div>

                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">
                  Lifetime
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                Total Paid
              </p>

              <p className="mt-1 text-2xl font-black text-slate-950">
                {formatCurrency(totalPaid)}
              </p>
            </div>
          </div>

          {/* Payment count */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-50 transition group-hover:scale-125" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>

                <span className="text-xs font-semibold text-slate-400">
                  Transactions
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                Payments
              </p>

              <p className="mt-1 text-2xl font-black text-slate-950">
                {payments.length}
              </p>
            </div>
          </div>

          {/* This month */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-50 transition group-hover:scale-125" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>

                <span className="text-xs font-semibold text-slate-400">
                  This month
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                Monthly Payments
              </p>

              <p className="mt-1 text-2xl font-black text-slate-950">
                {formatCurrency(thisMonthPaid)}
              </p>
            </div>
          </div>

          {/* Largest */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-amber-50 transition group-hover:scale-125" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                  <TrendingUp className="h-5 w-5 text-amber-600" />
                </div>

                <span className="text-xs font-semibold text-slate-400">
                  Largest
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                Largest Payment
              </p>

              <p className="mt-1 text-2xl font-black text-slate-950">
                {formatCurrency(largestPayment)}
              </p>
            </div>
          </div>
        </div>

        {/* ================================================= */}
        {/* SECURITY BANNER */}
        {/* ================================================= */}

        <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-5 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-slate-900">
              Your payments are securely recorded
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Razorpay transactions and payment
              references are linked to your invoices
              for easy verification.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            Secure payments
          </div>
        </div>

        {/* ================================================= */}
        {/* PAYMENT TABLE */}
        {/* ================================================= */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Toolbar */}
          <div className="border-b border-slate-100 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  All Payments
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredPayments.length} payment
                  {filteredPayments.length !== 1
                    ? "s"
                    : ""}{" "}
                  found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">

                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search payments..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 sm:w-64"
                  />
                </div>

                {/* Method */}
                <select
                  value={methodFilter}
                  onChange={(e) => {
                    setMethodFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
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
                  <option value="CASH">
                    Cash
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Empty */}
          {filteredPayments.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <WalletCards className="h-7 w-7 text-slate-400" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                No payments found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                {payments.length === 0
                  ? "Your successful payments will appear here."
                  : "Try changing your search or payment method filter."}
              </p>

              {(search ||
                methodFilter !== "ALL") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setMethodFilter("ALL");
                    setPage(1);
                  }}
                  className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Payment
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Invoice
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Date
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Method
                      </th>

                      <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                        Amount
                      </th>

                      <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedPayments.map(
                      (payment) => (
                        <tr
                          key={payment.id}
                          className="group border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              </div>

                              <div>
                                <p className="font-bold text-slate-900">
                                  {payment.paymentNumber ||
                                    "Payment"}
                                </p>

                                <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-400">
                                  {payment.referenceNumber ||
                                    "No reference"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-slate-400" />

                              <span className="text-sm font-semibold text-slate-700">
                                {payment.invoiceNumber ||
                                  "—"}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <CalendarDays className="h-4 w-4 text-slate-400" />
                              {formatDate(
                                payment.paymentDate
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${getMethodClass(
                                payment.paymentMethod
                              )}`}
                            >
                              {getMethodLabel(
                                payment.paymentMethod
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <p className="font-black text-slate-950">
                              {formatCurrency(
                                payment.amount
                              )}
                            </p>

                            <span
                              className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${getStatusClass(
                                "PAID"
                              )}`}
                            >
                              PAID
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() =>
                                setSelectedPayment(
                                  payment
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                            >
                              Details
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {paginatedPayments.map(
                  (payment) => (
                    <button
                      key={payment.id}
                      onClick={() =>
                        setSelectedPayment(payment)
                      }
                      className="block w-full p-4 text-left transition hover:bg-slate-50"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-bold text-slate-900">
                              {payment.paymentNumber ||
                                "Payment"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {payment.invoiceNumber ||
                                "No invoice"}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 font-black text-slate-950">
                          {formatCurrency(
                            payment.amount
                          )}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          {formatDate(
                            payment.paymentDate
                          )}
                        </span>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getMethodClass(
                            payment.paymentMethod
                          )}`}
                        >
                          {getMethodLabel(
                            payment.paymentMethod
                          )}
                        </span>
                      </div>
                    </button>
                  )
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 px-4 py-4 sm:px-5">
                  <p className="text-xs font-medium text-slate-500">
                    Page {currentPage} of{" "}
                    {totalPages}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentPage === 1}
                      onClick={() =>
                        setPage((value) =>
                          Math.max(1, value - 1)
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <button
                      disabled={
                        currentPage === totalPages
                      }
                      onClick={() =>
                        setPage((value) =>
                          Math.min(
                            totalPages,
                            value + 1
                          )
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ================================================= */}
        {/* PAYMENT COUNT FOOTER */}
        {/* ================================================= */}

        {payments.length > 0 && (
          <div className="flex flex-col gap-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing{" "}
              <span className="font-bold text-slate-600">
                {paginatedPayments.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-600">
                {filteredPayments.length}
              </span>{" "}
              payments
            </p>

            <div className="flex items-center gap-2">
              <Clock3 className="h-3.5 w-3.5" />
              Razorpay payments:{" "}
              <span className="font-bold text-slate-600">
                {razorpayPayments}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* =================================================== */}
      {/* PAYMENT DETAILS MODAL */}
      {/* =================================================== */}

      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() =>
            setSelectedPayment(null)
          }
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {/* Modal header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 to-indigo-950 p-6 text-white">
              <button
                onClick={() =>
                  setSelectedPayment(null)
                }
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <CheckCircle2 className="h-6 w-6 text-emerald-300" />
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-indigo-200">
                Payment Successful
              </p>

              <h2 className="mt-1 text-2xl font-black">
                {formatCurrency(
                  selectedPayment.amount
                )}
              </h2>

              <p className="mt-1 text-sm text-slate-300">
                {selectedPayment.paymentNumber ||
                  "Payment"}
              </p>
            </div>

            {/* Details */}
            <div className="space-y-4 p-6">

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Invoice
                  </p>

                  <p className="mt-1 font-bold text-slate-900">
                    {selectedPayment.invoiceNumber ||
                      "—"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Date
                  </p>

                  <p className="mt-1 font-bold text-slate-900">
                    {formatDate(
                      selectedPayment.paymentDate
                    )}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-slate-500">
                    Payment method
                  </span>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${getMethodClass(
                      selectedPayment.paymentMethod
                    )}`}
                  >
                    {getMethodLabel(
                      selectedPayment.paymentMethod
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 py-3">
                  <span className="text-sm text-slate-500">
                    Payment number
                  </span>

                  <span className="text-sm font-bold text-slate-900">
                    {selectedPayment.paymentNumber ||
                      "—"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-5 border-t border-slate-100 py-3">
                  <span className="text-sm text-slate-500">
                    Reference
                  </span>

                  <span className="max-w-[230px] break-all text-right text-sm font-semibold text-slate-900">
                    {selectedPayment.referenceNumber ||
                      "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 py-3">
                  <span className="text-sm text-slate-500">
                    Status
                  </span>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${getStatusClass(
                      "PAID"
                    )}`}
                  >
                    PAID
                  </span>
                </div>
              </div>

              {selectedPayment.notes && (
                <div className="rounded-2xl bg-indigo-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                    Notes
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {selectedPayment.notes}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() =>
                    downloadReceipt(
                      selectedPayment
                    )
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  Receipt
                </button>

                <button
                  onClick={() =>
                    setSelectedPayment(null)
                  }
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}