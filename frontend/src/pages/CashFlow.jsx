import { useEffect, useMemo, useState } from "react";
import {
  getCurrentMonthCashFlow,
  getCurrentYearCashFlow,
  getCashFlow
} from "../services/cashFlow";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
};

const formatDate = (value) => {
  if (!value) return "-";

  return new Date(`${value}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
};

const getCompanyId = () => {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  return (
    user?.companyId ||
    user?.company?.id ||
    localStorage.getItem("companyId")
  );
};

const getToday = () => {
  return new Date().toISOString().split("T")[0];
};

const getMonthStart = () => {
  const date = new Date();

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  )
    .toISOString()
    .split("T")[0];
};

const getYearStart = () => {
  const date = new Date();

  return new Date(
    date.getFullYear(),
    0,
    1
  )
    .toISOString()
    .split("T")[0];
};

export default function CashFlow() {

  const [cashFlow, setCashFlow] = useState(null);

  const [period, setPeriod] =
    useState("MONTH");

  const [startDate, setStartDate] =
    useState(getMonthStart());

  const [endDate, setEndDate] =
    useState(getToday());

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [customLoading, setCustomLoading] =
    useState(false);


  // ==========================================
  // LOAD CURRENT MONTH
  // ==========================================

  const loadCurrentMonth = async () => {

    try {

      setLoading(true);
      setError("");

      const companyId =
        getCompanyId();

      if (!companyId) {

        throw new Error(
          "Company information not found."
        );

      }

      const data =
        await getCurrentMonthCashFlow(
          companyId
        );

      setCashFlow(data);

      setStartDate(
        data.startDate || getMonthStart()
      );

      setEndDate(
        data.endDate || getToday()
      );

    } catch (err) {

      console.error(
        "Failed to load monthly cash flow:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load cash flow."
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // LOAD CURRENT YEAR
  // ==========================================

  const loadCurrentYear = async () => {

    try {

      setLoading(true);
      setError("");

      const companyId =
        getCompanyId();

      if (!companyId) {

        throw new Error(
          "Company information not found."
        );

      }

      const data =
        await getCurrentYearCashFlow(
          companyId
        );

      setCashFlow(data);

      setStartDate(
        data.startDate || getYearStart()
      );

      setEndDate(
        data.endDate || getToday()
      );

    } catch (err) {

      console.error(
        "Failed to load yearly cash flow:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load cash flow."
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // LOAD CUSTOM RANGE
  // ==========================================

  const loadCustomRange = async () => {

    if (!startDate || !endDate) {

      setError(
        "Please select both start date and end date."
      );

      return;
    }

    if (startDate > endDate) {

      setError(
        "Start date cannot be after end date."
      );

      return;
    }

    try {

      setCustomLoading(true);
      setError("");

      const companyId =
        getCompanyId();

      if (!companyId) {

        throw new Error(
          "Company information not found."
        );

      }

      const data =
        await getCashFlow(
          companyId,
          startDate,
          endDate
        );

      setCashFlow(data);

    } catch (err) {

      console.error(
        "Failed to load custom cash flow:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load cash flow."
      );

    } finally {

      setCustomLoading(false);

    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadCurrentMonth();

  }, []);


  // ==========================================
  // PERIOD CHANGE
  // ==========================================

  const handlePeriodChange = (value) => {

    setPeriod(value);

    setError("");

    if (value === "MONTH") {

      loadCurrentMonth();

      return;
    }

    if (value === "YEAR") {

      loadCurrentYear();

      return;
    }

  };


  // ==========================================
  // NET CASH FLOW
  // ==========================================

  const netCashFlow =
    Number(
      cashFlow?.netCashFlow || 0
    );


  const cashIn =
    Number(
      cashFlow?.cashIn || 0
    );


  const cashOut =
    Number(
      cashFlow?.cashOut || 0
    );


  // ==========================================
  // CASH FLOW RATIO
  // ==========================================

  const totalMovement =
    cashIn + cashOut;

  const cashInPercentage =
    totalMovement > 0
      ? (cashIn / totalMovement) * 100
      : 0;

  const cashOutPercentage =
    totalMovement > 0
      ? (cashOut / totalMovement) * 100
      : 0;


  // ==========================================
  // STATUS
  // ==========================================

  const flowStatus = useMemo(() => {

    if (netCashFlow > 0) {

      return {
        label: "Positive Cash Flow",
        text: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        icon: "↑"
      };

    }

    if (netCashFlow < 0) {

      return {
        label: "Negative Cash Flow",
        text: "text-red-700",
        bg: "bg-red-50",
        border: "border-red-200",
        icon: "↓"
      };

    }

    return {
      label: "Break Even",
      text: "text-gray-700",
      bg: "bg-gray-50",
      border: "border-gray-200",
      icon: "→"
    };

  }, [netCashFlow]);


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (
      <div className="min-h-screen bg-slate-50">

        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">

          <div className="animate-pulse">

            <div className="h-8 w-48 rounded bg-slate-200" />

            <div className="mt-2 h-4 w-80 rounded bg-slate-200" />

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">

              {[1, 2, 3].map((item) => (

                <div
                  key={item}
                  className="h-36 rounded-2xl bg-white shadow-sm"
                />

              ))}

            </div>

            <div className="mt-6 h-96 rounded-2xl bg-white shadow-sm" />

          </div>

        </div>

      </div>
    );
  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error && !cashFlow) {

    return (
      <div className="min-h-screen bg-slate-50 p-6">

        <div className="mx-auto max-w-3xl">

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">

            <h2 className="text-lg font-semibold text-red-700">
              Unable to load cash flow
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={loadCurrentMonth}
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>

          </div>

        </div>

      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">

        {/* ======================================
            HEADER
        ====================================== */}

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Cash Flow
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track money coming into and going out of your business.
            </p>

          </div>


          {/* PERIOD SELECTOR */}

          <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">

            <button
              onClick={() =>
                handlePeriodChange("MONTH")
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                period === "MONTH"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              This Month
            </button>


            <button
              onClick={() =>
                handlePeriodChange("YEAR")
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                period === "YEAR"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              This Year
            </button>


            <button
              onClick={() =>
                setPeriod("CUSTOM")
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                period === "CUSTOM"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Custom
            </button>

          </div>

        </div>


        {/* ======================================
            CUSTOM DATE RANGE
        ====================================== */}

        {period === "CUSTOM" && (

          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Start Date
                </label>

                <input
                  type="date"
                  value={startDate}
                  onChange={(e) =>
                    setStartDate(
                      e.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  End Date
                </label>

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) =>
                    setEndDate(
                      e.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              <button
                onClick={loadCustomRange}
                disabled={customLoading}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {customLoading
                  ? "Loading..."
                  : "Apply Date Range"}

              </button>

            </div>

          </div>

        )}


        {/* ======================================
            ERROR BANNER
        ====================================== */}

        {error && (

          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

            {error}

          </div>

        )}


        {/* ======================================
            DATE RANGE
        ====================================== */}

        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">

          <span>
            Period:
          </span>

          <span className="font-semibold text-slate-700">
            {formatDate(
              cashFlow?.startDate
            )}
          </span>

          <span>
            →
          </span>

          <span className="font-semibold text-slate-700">
            {formatDate(
              cashFlow?.endDate
            )}
          </span>

        </div>


        {/* ======================================
            SUMMARY CARDS
        ====================================== */}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">


          {/* CASH IN */}

          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Cash In
                </p>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {formatCurrency(
                    cashIn
                  )}
                </p>

              </div>


              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
                ↑
              </div>

            </div>


            <p className="mt-3 text-xs text-slate-400">
              Customer payments received
            </p>

          </div>


          {/* CASH OUT */}

          <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Cash Out
                </p>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {formatCurrency(
                    cashOut
                  )}
                </p>

              </div>


              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-red-600">
                ↓
              </div>

            </div>


            <p className="mt-3 text-xs text-slate-400">
              Business expenses paid
            </p>

          </div>


          {/* NET */}

          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Net Cash Flow
                </p>

                <p
                  className={`mt-3 text-2xl font-bold ${
                    netCashFlow >= 0
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >

                  {formatCurrency(
                    netCashFlow
                  )}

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
                text-blue-600
              ">

                ₹

              </div>

            </div>


            <p className="mt-3 text-xs text-slate-400">
              Cash In − Cash Out
            </p>

          </div>

        </div>


        {/* ======================================
            STATUS
        ====================================== */}

        <div
          className={`
            mt-6
            flex
            flex-col
            gap-3
            rounded-2xl
            border
            p-5
            sm:flex-row
            sm:items-center
            sm:justify-between
            ${flowStatus.bg}
            ${flowStatus.border}
          `}
        >

          <div className="flex items-center gap-3">

            <div className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-white
              text-lg
            ">

              {flowStatus.icon}

            </div>


            <div>

              <p className={`
                text-sm
                font-bold
                ${flowStatus.text}
              `}>

                {flowStatus.label}

              </p>

              <p className="mt-0.5 text-xs text-slate-500">

                {netCashFlow > 0
                  ? "Your business received more cash than it spent during this period."
                  : netCashFlow < 0
                    ? "Your business spent more cash than it received during this period."
                    : "Cash received and cash spent are currently balanced."
                }

              </p>

            </div>

          </div>


          <div className="text-sm font-semibold text-slate-700">

            {formatCurrency(
              netCashFlow
            )}

          </div>

        </div>


        {/* ======================================
            CASH MOVEMENT VISUALIZATION
        ====================================== */}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">


          {/* FLOW DISTRIBUTION */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

            <div className="mb-6">

              <h2 className="text-lg font-bold text-slate-900">
                Cash Movement
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Comparison of money received and money spent.
              </p>

            </div>


            {/* CASH IN BAR */}

            <div className="mb-7">

              <div className="mb-2 flex items-center justify-between">

                <span className="text-sm font-medium text-slate-700">
                  Cash In
                </span>

                <span className="text-sm font-bold text-emerald-600">
                  {formatCurrency(cashIn)}
                </span>

              </div>


              <div className="h-4 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${cashInPercentage}%`
                  }}
                />

              </div>

            </div>


            {/* CASH OUT BAR */}

            <div>

              <div className="mb-2 flex items-center justify-between">

                <span className="text-sm font-medium text-slate-700">
                  Cash Out
                </span>

                <span className="text-sm font-bold text-red-600">
                  {formatCurrency(cashOut)}
                </span>

              </div>


              <div className="h-4 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-red-500 transition-all duration-500"
                  style={{
                    width: `${cashOutPercentage}%`
                  }}
                />

              </div>

            </div>


            {/* LEGEND */}

            <div className="mt-8 flex flex-wrap gap-6">

              <div className="flex items-center gap-2">

                <span className="h-3 w-3 rounded-full bg-emerald-500" />

                <span className="text-xs text-slate-500">
                  Cash received
                </span>

              </div>


              <div className="flex items-center gap-2">

                <span className="h-3 w-3 rounded-full bg-red-500" />

                <span className="text-xs text-slate-500">
                  Cash spent
                </span>

              </div>

            </div>

          </div>


          {/* NET SUMMARY */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-slate-900">
              Net Position
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current cash-flow position
            </p>


            <div className="mt-8 text-center">

              <div
                className={`
                  mx-auto
                  flex
                  h-28
                  w-28
                  items-center
                  justify-center
                  rounded-full
                  border-8
                  ${
                    netCashFlow >= 0
                      ? "border-emerald-100 bg-emerald-50"
                      : "border-red-100 bg-red-50"
                  }
                `}
              >

                <span
                  className={`
                    text-2xl
                    font-bold
                    ${
                      netCashFlow >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }
                  `}
                >

                  {netCashFlow >= 0
                    ? "↑"
                    : "↓"}

                </span>

              </div>


              <p
                className={`
                  mt-5
                  text-xl
                  font-bold
                  ${
                    netCashFlow >= 0
                      ? "text-emerald-600"
                      : "text-red-600"
                  }
                `}
              >

                {formatCurrency(
                  netCashFlow
                )}

              </p>


              <p className="mt-1 text-xs text-slate-400">
                Net cash movement
              </p>

            </div>

          </div>

        </div>


        {/* ======================================
            EXPLANATION
        ====================================== */}

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-bold text-slate-900">
            Cash Flow Summary
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">

            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Cash In
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Money actually received from customers through recorded payments.
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Cash Out
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Money actually spent on business expenses recorded in the system.
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Net Cash Flow
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                The difference between cash received and cash spent during the selected period.
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}