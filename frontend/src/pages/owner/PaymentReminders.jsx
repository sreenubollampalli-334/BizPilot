import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  getPaymentReminders
} from "../../services/paymentService";


export default function PaymentReminders() {

  const navigate = useNavigate();


  // ==========================================
  // USER / COMPANY
  // ==========================================

 const user = JSON.parse(
  localStorage.getItem("user") || "null"
);

console.log(
  "================================"
);

console.log(
  "PAYMENT REMINDER USER:",
  user
);

console.log(
  "LOCAL STORAGE COMPANY ID:",
  localStorage.getItem("companyId")
);

console.log(
  "LOCAL STORAGE:",
  { ...localStorage }
);

console.log(
  "================================"
);

const companyId =
  user?.companyId ||
  user?.company?.id ||
  localStorage.getItem("companyId");

  // ==========================================
  // STATE
  // ==========================================

  const [
    reminders,
    setReminders
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState("");

  const [
    activeFilter,
    setActiveFilter
  ] = useState("ALL");


  // ==========================================
  // LOAD REMINDERS
  // ==========================================

  const loadReminders = async () => {

    if (!companyId) {

      setError(
        "Company information not found."
      );

      setLoading(false);

      return;
    }

    try {

      setLoading(true);

      setError("");

      console.log(
        "Loading payment reminders for company:",
        companyId
      );

      const data =
        await getPaymentReminders(
          companyId
        );

      console.log(
        "Payment reminders response:",
        data
      );

      setReminders(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(
        "Failed to load payment reminders:",
        err
      );

      console.error(
        "Status:",
        err?.response?.status
      );

      console.error(
        "Response:",
        err?.response?.data
      );

      setError(
        err?.response?.data?.message ||
        "Unable to load payment reminders."
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadReminders();

  }, [companyId]);


  // ==========================================
  // AUTO REFRESH
  // ==========================================

  useEffect(() => {

    const interval =
      setInterval(
        loadReminders,
        60000
      );

    return () => {

      clearInterval(interval);

    };

  }, [companyId]);


  // ==========================================
  // OVERDUE COUNT
  // ==========================================

  const overdueCount =
    reminders.filter(
      reminder =>
        reminder.reminderType ===
        "OVERDUE"
    ).length;


  // ==========================================
  // DUE TODAY COUNT
  // ==========================================

  const dueTodayCount =
    reminders.filter(
      reminder =>
        reminder.reminderType ===
        "DUE_TODAY"
    ).length;


  // ==========================================
  // DUE THIS WEEK COUNT
  // ==========================================

  const dueThisWeekCount =
    reminders.filter(
      reminder =>
        reminder.reminderType ===
        "DUE_THIS_WEEK"
    ).length;


  // ==========================================
  // FILTERED REMINDERS
  // ==========================================

  const filteredReminders =
    useMemo(() => {

      if (
        activeFilter ===
        "ALL"
      ) {

        return reminders;

      }

      return reminders.filter(
        reminder =>
          reminder.reminderType ===
          activeFilter
      );

    }, [
      reminders,
      activeFilter
    ]);


  // ==========================================
  // TOTAL OUTSTANDING
  // ==========================================

  const totalOutstanding =
    reminders.reduce(
      (
        total,
        reminder
      ) => {

        return (
          total +
          Number(
            reminder.outstandingAmount ||
            0
          )
        );

      },
      0
    );


  // ==========================================
  // CURRENCY FORMAT
  // ==========================================

  const formatCurrency = (
    value
  ) => {

    return Number(
      value || 0
    ).toLocaleString(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    );

  };


  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (
    value
  ) => {

    if (!value) {

      return "-";

    }

    try {

      return new Date(
        `${value}T00:00:00`
      ).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      );

    } catch {

      return value;

    }

  };


  // ==========================================
  // VIEW INVOICE
  // ==========================================

  const viewInvoice = (
    invoiceId
  ) => {

    if (!invoiceId) {

      return;

    }

    navigate(
      `/invoices/${invoiceId}`
    );

  };


  // ==========================================
  // REMINDER CONFIG
  // ==========================================

  const getConfig = (
    type
  ) => {

    switch (type) {

      // ======================================
      // OVERDUE
      // ======================================

      case "OVERDUE":

        return {

          icon: "🔴",

          label: "Overdue",

          bg: "bg-red-50",

          border: "border-red-100",

          text: "text-red-700",

          badge:
            "bg-red-100 text-red-700"

        };


      // ======================================
      // DUE TODAY
      // ======================================

      case "DUE_TODAY":

        return {

          icon: "🟠",

          label: "Due Today",

          bg: "bg-orange-50",

          border:
            "border-orange-100",

          text:
            "text-orange-700",

          badge:
            "bg-orange-100 text-orange-700"

        };


      // ======================================
      // DUE THIS WEEK
      // ======================================

      case "DUE_THIS_WEEK":

        return {

          icon: "🔵",

          label: "Due This Week",

          bg: "bg-blue-50",

          border:
            "border-blue-100",

          text:
            "text-blue-700",

          badge:
            "bg-blue-100 text-blue-700"

        };


      // ======================================
      // DEFAULT
      // ======================================

      default:

        return {

          icon: "🔔",

          label: "Reminder",

          bg: "bg-gray-50",

          border:
            "border-gray-100",

          text:
            "text-gray-700",

          badge:
            "bg-gray-100 text-gray-700"

        };

    }

  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="space-y-6">

        <div className="
          h-8
          w-64
          animate-pulse
          rounded-lg
          bg-gray-200
        " />


        <div className="
          grid
          gap-4
          md:grid-cols-3
        ">

          {[1, 2, 3].map(
            item => (

              <div
                key={item}
                className="
                  h-28
                  animate-pulse
                  rounded-2xl
                  bg-gray-100
                "
              />

            )
          )}

        </div>


        <div className="
          h-96
          animate-pulse
          rounded-2xl
          bg-gray-100
        " />

      </div>

    );

  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error) {

    return (

      <div className="
        rounded-2xl
        border
        border-red-100
        bg-red-50
        p-8
        text-center
      ">

        <div className="text-3xl">
          ⚠️
        </div>


        <h2 className="
          mt-3
          font-bold
          text-red-800
        ">

          Unable to load reminders

        </h2>


        <p className="
          mt-2
          text-sm
          text-red-600
        ">

          {error}

        </p>


        <button
          onClick={loadReminders}
          className="
            mt-5
            rounded-xl
            bg-red-600
            px-5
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


  // ==========================================
  // MAIN UI
  // ==========================================

  return (

    <div className="
      space-y-6
    ">


      {/* ======================================
          HEADER
      ====================================== */}

      <div className="
        flex
        flex-col
        justify-between
        gap-4
        md:flex-row
        md:items-center
      ">

        <div>

          <div className="
            flex
            items-center
            gap-3
          ">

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


            <div>

              <h1 className="
                text-2xl
                font-bold
                tracking-tight
                text-gray-900
              ">

                Payment Reminders

              </h1>


              <p className="
                mt-1
                text-sm
                text-gray-500
              ">

                Stay on top of invoices
                that need payment.

              </p>

            </div>

          </div>

        </div>


        {/* REFRESH */}

        <button
          onClick={loadReminders}
          className="
            rounded-xl
            border
            border-gray-200
            bg-white
            px-4
            py-2.5
            text-sm
            font-semibold
            text-gray-700
            shadow-sm
            transition
            hover:bg-gray-50
          "
        >

          ↻ Refresh

        </button>

      </div>


      {/* ======================================
          SUMMARY CARDS
      ====================================== */}

      <div className="
        grid
        gap-4
        md:grid-cols-3
      ">


        {/* ====================================
            OVERDUE
        ==================================== */}

        <button
          onClick={() =>
            setActiveFilter(
              activeFilter ===
              "OVERDUE"
                ? "ALL"
                : "OVERDUE"
            )
          }
          className="
            rounded-2xl
            border
            border-red-100
            bg-red-50
            p-5
            text-left
            transition
            hover:-translate-y-0.5
            hover:shadow-md
          "
        >

          <div className="
            flex
            items-center
            justify-between
          ">

            <span className="
              text-sm
              font-semibold
              text-red-700
            ">

              Overdue

            </span>


            <span className="text-xl">

              🔴

            </span>

          </div>


          <p className="
            mt-4
            text-3xl
            font-bold
            text-red-800
          ">

            {overdueCount}

          </p>


          <p className="
            mt-1
            text-xs
            text-red-600
          ">

            invoices need attention

          </p>

        </button>


        {/* ====================================
            DUE TODAY
        ==================================== */}

        <button
          onClick={() =>
            setActiveFilter(
              activeFilter ===
              "DUE_TODAY"
                ? "ALL"
                : "DUE_TODAY"
            )
          }
          className="
            rounded-2xl
            border
            border-orange-100
            bg-orange-50
            p-5
            text-left
            transition
            hover:-translate-y-0.5
            hover:shadow-md
          "
        >

          <div className="
            flex
            items-center
            justify-between
          ">

            <span className="
              text-sm
              font-semibold
              text-orange-700
            ">

              Due Today

            </span>


            <span className="text-xl">

              🟠

            </span>

          </div>


          <p className="
            mt-4
            text-3xl
            font-bold
            text-orange-800
          ">

            {dueTodayCount}

          </p>


          <p className="
            mt-1
            text-xs
            text-orange-600
          ">

            invoices due today

          </p>

        </button>


        {/* ====================================
            DUE THIS WEEK
        ==================================== */}

        <button
          onClick={() =>
            setActiveFilter(
              activeFilter ===
              "DUE_THIS_WEEK"
                ? "ALL"
                : "DUE_THIS_WEEK"
            )
          }
          className="
            rounded-2xl
            border
            border-blue-100
            bg-blue-50
            p-5
            text-left
            transition
            hover:-translate-y-0.5
            hover:shadow-md
          "
        >

          <div className="
            flex
            items-center
            justify-between
          ">

            <span className="
              text-sm
              font-semibold
              text-blue-700
            ">

              Due This Week

            </span>


            <span className="text-xl">

              🔵

            </span>

          </div>


          <p className="
            mt-4
            text-3xl
            font-bold
            text-blue-800
          ">

            {dueThisWeekCount}

          </p>


          <p className="
            mt-1
            text-xs
            text-blue-600
          ">

            invoices due this week

          </p>

        </button>

      </div>


      {/* ======================================
          OUTSTANDING
      ====================================== */}

      <div className="
        rounded-2xl
        border
        border-indigo-100
        bg-indigo-50
        p-5
      ">

        <div className="
          flex
          flex-col
          gap-2
          sm:flex-row
          sm:items-center
          sm:justify-between
        ">

          <div>

            <p className="
              text-sm
              font-semibold
              text-indigo-700
            ">

              Total Outstanding

            </p>


            <p className="
              mt-1
              text-xs
              text-indigo-500
            ">

              Across all active payment
              reminders

            </p>

          </div>


          <p className="
            text-2xl
            font-bold
            text-indigo-800
          ">

            {formatCurrency(
              totalOutstanding
            )}

          </p>

        </div>

      </div>


      {/* ======================================
          FILTERS
      ====================================== */}

      <div className="
        flex
        flex-wrap
        gap-2
      ">

        {[
          {
            key: "ALL",
            label:
              `All (${reminders.length})`
          },

          {
            key: "OVERDUE",
            label:
              `Overdue (${overdueCount})`
          },

          {
            key: "DUE_TODAY",
            label:
              `Due Today (${dueTodayCount})`
          },

          {
            key: "DUE_THIS_WEEK",
            label:
              `Due This Week (${dueThisWeekCount})`
          }

        ].map(
          filter => (

            <button
              key={filter.key}
              onClick={() =>
                setActiveFilter(
                  filter.key
                )
              }
              className={`
                rounded-xl
                px-4
                py-2
                text-sm
                font-semibold
                transition

                ${
                  activeFilter ===
                  filter.key

                    ? "bg-gray-900 text-white"

                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }
              `}
            >

              {filter.label}

            </button>

          )
        )}

      </div>


      {/* ======================================
          REMINDER LIST
      ====================================== */}

      <section className="
        overflow-hidden
        rounded-2xl
        border
        border-gray-200
        bg-white
        shadow-sm
      ">


        {/* SECTION HEADER */}

        <div className="
          border-b
          border-gray-100
          px-6
          py-5
        ">

          <div className="
            flex
            items-center
            justify-between
          ">

            <div>

              <h2 className="
                font-bold
                text-gray-900
              ">

                Invoices Requiring
                Attention

              </h2>


              <p className="
                mt-1
                text-xs
                text-gray-400
              ">

                Based on invoice due dates
                and actual payments.

              </p>

            </div>


            <span className="
              rounded-full
              bg-gray-100
              px-3
              py-1
              text-xs
              font-semibold
              text-gray-600
            ">

              {filteredReminders.length}

            </span>

          </div>

        </div>


        {/* ====================================
            EMPTY STATE
        ==================================== */}

        {filteredReminders.length === 0 ? (

          <div className="
            px-6
            py-16
            text-center
          ">

            <div className="
              mx-auto
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-full
              bg-emerald-50
              text-2xl
            ">

              ✓

            </div>


            <h3 className="
              mt-4
              font-semibold
              text-gray-900
            ">

              No reminders

            </h3>


            <p className="
              mx-auto
              mt-1
              max-w-sm
              text-sm
              text-gray-400
            ">

              There are no invoices in
              this category requiring
              attention.

            </p>

          </div>

        ) : (

          /* ==================================
             REMINDER LIST
          ================================== */

          <div className="
            divide-y
            divide-gray-100
          ">

            {filteredReminders.map(
              reminder => {

                const config =
                  getConfig(
                    reminder.reminderType
                  );


                return (

                  <div
                    key={
                      reminder.invoiceId
                    }
                    className="
                      p-5
                      transition
                      hover:bg-gray-50
                      sm:px-6
                    "
                  >

                    <div className="
                      flex
                      flex-col
                      gap-4
                      lg:flex-row
                      lg:items-center
                      lg:justify-between
                    ">


                      {/* =========================
                          LEFT
                      ========================= */}

                      <div className="
                        flex
                        min-w-0
                        items-start
                        gap-4
                      ">


                        <div className={`
                          flex
                          h-11
                          w-11
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          ${config.bg}
                        `}>

                          {config.icon}

                        </div>


                        <div className="
                          min-w-0
                        ">

                          <div className="
                            flex
                            flex-wrap
                            items-center
                            gap-2
                          ">

                            <h3 className="
                              font-bold
                              text-gray-900
                            ">

                              {reminder.invoiceNumber}

                            </h3>


                            <span className={`
                              rounded-full
                              px-2.5
                              py-1
                              text-[11px]
                              font-semibold
                              ${config.badge}
                            `}>

                              {config.label}

                            </span>

                          </div>


                          <p className="
                            mt-1
                            text-sm
                            font-medium
                            text-gray-700
                          ">

                            {reminder.customerName ||
                              "Unknown Customer"}

                          </p>


                          <p className="
                            mt-1
                            text-xs
                            text-gray-400
                          ">

                            Due:

                            {" "}

                            {formatDate(
                              reminder.dueDate
                            )}

                            {" · "}

                            {reminder.message ||
                              "Payment required"}

                          </p>

                        </div>

                      </div>


                      {/* =========================
                          RIGHT
                      ========================= */}

                      <div className="
                        flex
                        items-center
                        justify-between
                        gap-6
                        lg:justify-end
                      ">


                        <div className="
                          text-left
                          lg:text-right
                        ">

                          <p className="
                            text-xs
                            text-gray-400
                          ">

                            Outstanding

                          </p>


                          <p className="
                            mt-1
                            text-lg
                            font-bold
                            text-gray-900
                          ">

                            {formatCurrency(
                              reminder.outstandingAmount
                            )}

                          </p>

                        </div>


                        <button
                          onClick={() =>
                            viewInvoice(
                              reminder.invoiceId
                            )
                          }
                          className="
                            rounded-xl
                            bg-gray-900
                            px-4
                            py-2.5
                            text-xs
                            font-semibold
                            text-white
                            transition
                            hover:bg-gray-700
                          "
                        >

                          View Invoice

                        </button>

                      </div>

                    </div>

                  </div>

                );

              }
            )}

          </div>

        )}

      </section>


      {/* ======================================
          INFORMATION NOTE
      ====================================== */}

      <div className="
        rounded-xl
        border
        border-blue-100
        bg-blue-50
        px-5
        py-4
      ">

        <p className="
          text-xs
          leading-5
          text-blue-700
        ">

          <strong>
            Payment reminders
          </strong>

          {" "}
          are generated dynamically
          from invoice due dates and
          actual customer payments.

          {" "}
          Overdue invoices, invoices due
          today, and invoices due this week
          are shown automatically.

        </p>

      </div>

    </div>

  );
}