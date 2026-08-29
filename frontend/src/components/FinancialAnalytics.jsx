import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  getFinancialAnalytics
} from "../services/financialAnalyticsService";


const FinancialAnalytics = ({
  companyId
}) => {

  // =====================================================
  // STATE
  // =====================================================

  const [range, setRange] =
    useState("THIS_MONTH");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  const [data, setData] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (
    date
  ) => {

    const year =
      date.getFullYear();

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, "0");

    const day =
      String(
        date.getDate()
      ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };


  // =====================================================
  // GET RANGE
  // =====================================================

  const getRangeDates = (
    selectedRange
  ) => {

    const today =
      new Date();

    let start =
      new Date(today);

    let end =
      new Date(today);


    // TODAY

    if (
      selectedRange === "TODAY"
    ) {

      start =
        new Date(today);

      end =
        new Date(today);
    }


    // THIS WEEK

    else if (
      selectedRange === "THIS_WEEK"
    ) {

      const day =
        today.getDay();

      const difference =
        day === 0
          ? 6
          : day - 1;

      start =
        new Date(today);

      start.setDate(
        today.getDate() -
        difference
      );

      end =
        new Date(today);

    }


    // THIS MONTH

    else if (
      selectedRange === "THIS_MONTH"
    ) {

      start =
        new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        );

      end =
        new Date(today);

    }


    // LAST MONTH

    else if (
      selectedRange === "LAST_MONTH"
    ) {

      start =
        new Date(
          today.getFullYear(),
          today.getMonth() - 1,
          1
        );

      end =
        new Date(
          today.getFullYear(),
          today.getMonth(),
          0
        );

    }


    // THIS YEAR

    else if (
      selectedRange === "THIS_YEAR"
    ) {

      start =
        new Date(
          today.getFullYear(),
          0,
          1
        );

      end =
        new Date(today);

    }


    return {
      start: formatDate(start),
      end: formatDate(end)
    };
  };


  // =====================================================
  // INITIAL RANGE
  // =====================================================

  useEffect(() => {

    if (
      range !== "CUSTOM"
    ) {

      const dates =
        getRangeDates(
          range
        );

      setStartDate(
        dates.start
      );

      setEndDate(
        dates.end
      );
    }

  }, [range]);


  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadAnalytics = async () => {

    if (
      !companyId ||
      !startDate ||
      !endDate
    ) {
      return;
    }

    try {

      setLoading(true);
      setError("");

      const result =
        await getFinancialAnalytics(
          companyId,
          startDate,
          endDate
        );

      setData(result);

    } catch (err) {

      console.error(
        "Financial analytics error:",
        err
      );

      console.error(
        "Status:",
        err.response?.status
      );

      console.error(
        "Response:",
        err.response?.data
      );

      setError(
        err.response?.data?.message ||
        "Unable to load financial analytics"
      );

    } finally {

      setLoading(false);

    }
  };


  // =====================================================
  // LOAD WHEN DATES CHANGE
  // =====================================================

  useEffect(() => {

    loadAnalytics();

  }, [
    companyId,
    startDate,
    endDate
  ]);


  // =====================================================
  // CURRENCY
  // =====================================================

  const formatCurrency = (
    value
  ) => {

    const amount =
      Number(value || 0);

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(amount);
  };


  // =====================================================
  // CHART MAX
  // =====================================================

  const chartMax =
    useMemo(() => {

      if (
        !data?.monthlyData ||
        data.monthlyData.length === 0
      ) {
        return 1;
      }

      const values =
        data.monthlyData.flatMap(
          item => [
            Number(item.sales || 0),
            Number(item.invoiced || 0),
            Number(item.payments || 0)
          ]
        );

      return Math.max(
        ...values,
        1
      );

    }, [data]);


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <div className="space-y-6">

        <div className="flex items-center justify-between">

          <div>

            <div className="h-6 w-48 animate-pulse rounded bg-gray-200" />

            <div className="mt-2 h-4 w-64 animate-pulse rounded bg-gray-100" />

          </div>

          <div className="h-10 w-40 animate-pulse rounded-xl bg-gray-200" />

        </div>


        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

          {[1, 2, 3, 4].map(
            item => (

              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl bg-white shadow-sm"
              />

            )
          )}

        </div>

      </div>

    );
  }


  // =====================================================
  // ERROR
  // =====================================================

  if (error) {

    return (

      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">

        <h2 className="font-semibold text-red-800">
          Financial Analytics
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>

        <button
          onClick={loadAnalytics}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>

      </div>

    );
  }


  return (

    <div className="space-y-6">


      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

        <div>

          <h2 className="text-xl font-bold text-gray-900">
            Financial Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Real financial performance from your business data
          </p>

        </div>


        {/* RANGE */}

        <div className="flex flex-wrap items-center gap-2">

          <select
            value={range}
            onChange={(e) =>
              setRange(
                e.target.value
              )
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 outline-none focus:border-blue-500"
          >

            <option value="TODAY">
              Today
            </option>

            <option value="THIS_WEEK">
              This Week
            </option>

            <option value="THIS_MONTH">
              This Month
            </option>

            <option value="LAST_MONTH">
              Last Month
            </option>

            <option value="THIS_YEAR">
              This Year
            </option>

            <option value="CUSTOM">
              Custom Range
            </option>

          </select>


          {range === "CUSTOM" && (

            <>

              <input
                type="date"
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value
                  )
                }
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
              />

              <span className="text-gray-400">
                to
              </span>

              <input
                type="date"
                value={endDate}
                onChange={(e) =>
                  setEndDate(
                    e.target.value
                  )
                }
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
              />

            </>

          )}

        </div>

      </div>


      {/* ================================================= */}
      {/* FINANCIAL CARDS */}
      {/* ================================================= */}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">


        {/* SALES */}

        <div className="rounded-2xl border border-gray-200 bg-white p-5">

          <div className="flex items-center justify-between">

            <span className="text-sm font-medium text-gray-500">
              Total Sales
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              ₹
            </span>

          </div>

          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(data?.totalSales)}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            {data?.salesOrderCount || 0} sales orders
          </p>

        </div>


        {/* INVOICED */}

        <div className="rounded-2xl border border-gray-200 bg-white p-5">

          <div className="flex items-center justify-between">

            <span className="text-sm font-medium text-gray-500">
              Total Invoiced
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              ▣
            </span>

          </div>

          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(data?.totalInvoiced)}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            {data?.invoiceCount || 0} invoices
          </p>

        </div>


        {/* PAYMENTS */}

        <div className="rounded-2xl border border-gray-200 bg-white p-5">

          <div className="flex items-center justify-between">

            <span className="text-sm font-medium text-gray-500">
              Payments Received
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
              ✓
            </span>

          </div>

          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(data?.paymentsReceived)}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Money received in selected period
          </p>

        </div>


        {/* OUTSTANDING */}

        <div className="rounded-2xl border border-gray-200 bg-white p-5">

          <div className="flex items-center justify-between">

            <span className="text-sm font-medium text-gray-500">
              Outstanding
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              !
            </span>

          </div>

          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(data?.outstandingAmount)}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Current balance for selected invoices
          </p>

        </div>

      </div>


      {/* ================================================= */}
      {/* CHART + INVOICE STATUS */}
      {/* ================================================= */}

      <div className="grid gap-6 xl:grid-cols-3">


        {/* CHART */}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2">

          <div className="flex items-center justify-between">

            <div>

              <h3 className="font-semibold text-gray-900">
                Financial Trend
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Sales, invoices and payments
              </p>

            </div>

          </div>


          {/* LEGEND */}

          <div className="mt-5 flex flex-wrap gap-5 text-xs">

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              Sales
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
              Invoiced
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              Payments
            </div>

          </div>


          {/* BAR CHART */}

          <div className="mt-8 flex h-64 items-end gap-3 overflow-x-auto border-b border-gray-100 pb-2">

            {data?.monthlyData?.map(
              (item, index) => {

                const sales =
                  Number(
                    item.sales || 0
                  );

                const invoiced =
                  Number(
                    item.invoiced || 0
                  );

                const payments =
                  Number(
                    item.payments || 0
                  );

                const salesHeight =
                  Math.max(
                    (sales / chartMax) * 100,
                    sales > 0 ? 3 : 0
                  );

                const invoiceHeight =
                  Math.max(
                    (invoiced / chartMax) * 100,
                    invoiced > 0 ? 3 : 0
                  );

                const paymentHeight =
                  Math.max(
                    (payments / chartMax) * 100,
                    payments > 0 ? 3 : 0
                  );

                return (

                  <div
                    key={index}
                    className="flex min-w-[65px] flex-1 flex-col items-center justify-end"
                  >

                    <div className="flex h-52 items-end gap-1">

                      <div
                        title={`Sales: ${formatCurrency(sales)}`}
                        className="w-3 rounded-t bg-blue-500"
                        style={{
                          height: `${salesHeight}%`
                        }}
                      />

                      <div
                        title={`Invoiced: ${formatCurrency(invoiced)}`}
                        className="w-3 rounded-t bg-purple-500"
                        style={{
                          height: `${invoiceHeight}%`
                        }}
                      />

                      <div
                        title={`Payments: ${formatCurrency(payments)}`}
                        className="w-3 rounded-t bg-green-500"
                        style={{
                          height: `${paymentHeight}%`
                        }}
                      />

                    </div>


                    <span className="mt-3 whitespace-nowrap text-[10px] text-gray-400">
                      {item.month}
                    </span>

                  </div>

                );
              }
            )}

          </div>

        </div>


        {/* INVOICE STATUS */}

        <div className="rounded-2xl border border-gray-200 bg-white p-6">

          <h3 className="font-semibold text-gray-900">
            Invoice Status
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Selected date range
          </p>


          <div className="mt-6 space-y-4">


            <div className="flex items-center justify-between">

              <span className="text-sm text-gray-600">
                Paid
              </span>

              <span className="font-semibold text-green-600">
                {data?.paidInvoiceCount || 0}
              </span>

            </div>


            <div className="h-2 overflow-hidden rounded-full bg-gray-100">

              <div
                className="h-full rounded-full bg-green-500"
                style={{
                  width: `${
                    data?.invoiceCount
                      ? (
                          data.paidInvoiceCount /
                          data.invoiceCount
                        ) * 100
                      : 0
                  }%`
                }}
              />

            </div>


            <div className="flex items-center justify-between">

              <span className="text-sm text-gray-600">
                Partially Paid
              </span>

              <span className="font-semibold text-orange-600">
                {data?.partiallyPaidInvoiceCount || 0}
              </span>

            </div>


            <div className="h-2 overflow-hidden rounded-full bg-gray-100">

              <div
                className="h-full rounded-full bg-orange-500"
                style={{
                  width: `${
                    data?.invoiceCount
                      ? (
                          data.partiallyPaidInvoiceCount /
                          data.invoiceCount
                        ) * 100
                      : 0
                  }%`
                }}
              />

            </div>


            <div className="flex items-center justify-between">

              <span className="text-sm text-gray-600">
                Unpaid
              </span>

              <span className="font-semibold text-red-600">
                {data?.unpaidInvoiceCount || 0}
              </span>

            </div>


            <div className="h-2 overflow-hidden rounded-full bg-gray-100">

              <div
                className="h-full rounded-full bg-red-500"
                style={{
                  width: `${
                    data?.invoiceCount
                      ? (
                          data.unpaidInvoiceCount /
                          data.invoiceCount
                        ) * 100
                      : 0
                  }%`
                }}
              />

            </div>


            <div className="mt-6 rounded-xl bg-red-50 p-4">

              <div className="flex items-center justify-between">

                <span className="text-sm font-medium text-red-700">
                  Overdue
                </span>

                <span className="text-xl font-bold text-red-700">
                  {data?.overdueInvoiceCount || 0}
                </span>

              </div>

              <p className="mt-1 text-xs text-red-500">
                Unpaid invoices past their due date
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>

  );
};

export default FinancialAnalytics;