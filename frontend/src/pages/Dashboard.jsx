import {
  useEffect,
  useMemo,
  useState
} from "react";

import { Link } from "react-router-dom";

import FinancialAnalytics
  from "../components/FinancialAnalytics";

import OwnerLayout
  from "../components/layout/OwnerLayout";

import {
  getCompanyCustomers,
  getCompanyInvoices,
  getCompanyPayments
} from "../services/companyService";

import {
  getSalesOrders
} from "../services/salesOrderService";


export default function Dashboard() {

  // =====================================================
  // COMPANY
  // =====================================================

// =====================================================
// COMPANY
// =====================================================

const getStoredCompanyId = () => {
  const storedCompanyId =
    localStorage.getItem("companyId");

  if (storedCompanyId) {
    const parsedCompanyId =
      Number(storedCompanyId);

    if (
      Number.isInteger(parsedCompanyId) &&
      parsedCompanyId > 0
    ) {
      return parsedCompanyId;
    }
  }

  // Fallback to the companyId stored
  // inside the authenticated user object.
  try {
    const storedUser =
      localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    const user =
      JSON.parse(storedUser);

    const parsedCompanyId =
      Number(user?.companyId);

    if (
      Number.isInteger(parsedCompanyId) &&
      parsedCompanyId > 0
    ) {
      return parsedCompanyId;
    }

  } catch (error) {

    console.error(
      "Unable to read logged-in user:",
      error
    );

  }

  return null;
};

const companyId =
  getStoredCompanyId();

  // =====================================================
  // STATE
  // =====================================================

  const [customers, setCustomers] =
    useState([]);

  const [invoices, setInvoices] =
    useState([]);

  const [payments, setPayments] =
    useState([]);

  const [salesOrders, setSalesOrders] =
    useState([]);


  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // =====================================================
  // USER
  // =====================================================

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );


  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  useEffect(() => {

  const loadDashboard = async () => {

    // =====================================================
    // VALIDATE COMPANY
    // =====================================================

    if (!companyId) {

      console.error(
        "Dashboard: companyId not found."
      );

      setError(
        "Your company information could not be found. Please login again."
      );

      setLoading(false);

      return;
    }

    try {

      setLoading(true);
      setError("");

      console.log(
        "Loading owner dashboard for company:",
        companyId
      );

      // ===================================================
      // LOAD ALL DASHBOARD DATA
      // ===================================================

      const [
        customersData,
        invoicesData,
        paymentsData,
        salesOrdersData
      ] = await Promise.all([

        getCompanyCustomers(
          companyId
        ),

        getCompanyInvoices(
          companyId
        ),

        getCompanyPayments(
          companyId
        ),

        getSalesOrders(
          companyId
        )

      ]);

      // ===================================================
      // UPDATE STATE
      // ===================================================

      setCustomers(
        Array.isArray(customersData)
          ? customersData
          : []
      );

      setInvoices(
        Array.isArray(invoicesData)
          ? invoicesData
          : []
      );

      setPayments(
        Array.isArray(paymentsData)
          ? paymentsData
          : []
      );

      setSalesOrders(
        Array.isArray(salesOrdersData)
          ? salesOrdersData
          : []
      );

    } catch (err) {

      console.error(
        "Dashboard loading error:",
        err
      );

      console.error(
        "Dashboard status:",
        err?.response?.status
      );

      console.error(
        "Dashboard response:",
        err?.response?.data
      );

      // ===================================================
      // AUTHORIZATION
      // ===================================================

      if (
        err?.response?.status === 401
      ) {

        setError(
          "Your session has expired. Please login again."
        );

        return;
      }

      if (
        err?.response?.status === 403
      ) {

        setError(
          "You do not have permission to access this company's dashboard."
        );

        return;
      }

      setError(
        err?.response?.data?.message ||
        "Unable to load dashboard data."
      );

    } finally {

      setLoading(false);

    }

  };

  loadDashboard();

}, [companyId]);


  // =====================================================
  // TOTAL REVENUE
  // =====================================================

  const totalRevenue = useMemo(() => {

    return payments.reduce(
      (
        total,
        payment
      ) =>
        total +
        Number(
          payment.amount || 0
        ),
      0
    );

  }, [payments]);


  // =====================================================
  // TOTAL INVOICE VALUE
  // =====================================================

  const invoiceTotal = useMemo(() => {

    return invoices
      .filter(
        invoice =>
          invoice.status !==
          "CANCELLED"
      )
      .reduce(
        (
          total,
          invoice
        ) =>
          total +
          Number(
            invoice.grandTotal || 0
          ),
        0
      );

  }, [invoices]);


  // =====================================================
  // OUTSTANDING
  //
  // NOTE:
  // This remains for the quick dashboard summary.
  // FinancialAnalytics provides the authoritative
  // invoice-by-invoice outstanding calculation.
  // =====================================================

  const outstanding = useMemo(() => {

    let total = 0;


    invoices
      .filter(
        invoice =>
          invoice.status !==
          "CANCELLED"
      )
      .forEach(
        invoice => {

          const invoicePayments =
            payments
              .filter(
                payment =>
                  Number(
                    payment.invoiceId
                  ) ===
                  Number(
                    invoice.id
                  )
              )
              .reduce(
                (
                  sum,
                  payment
                ) =>
                  sum +
                  Number(
                    payment.amount || 0
                  ),
                0
              );


          const remaining =
            Number(
              invoice.grandTotal || 0
            ) -
            invoicePayments;


          if (
            remaining > 0
          ) {

            total +=
              remaining;

          }

        }
      );


    return Math.max(
      total,
      0
    );

  }, [
    invoices,
    payments
  ]);


  // =====================================================
  // PAID INVOICES
  // =====================================================

  const paidInvoices =
    invoices.filter(
      invoice =>
        invoice.paymentStatus ===
        "PAID"
    ).length;


  // =====================================================
  // UNPAID INVOICES
  // =====================================================

  const unpaidInvoices =
    invoices.filter(
      invoice =>
        invoice.paymentStatus ===
        "UNPAID"
    ).length;


  // =====================================================
  // PARTIAL INVOICES
  // =====================================================

  const partialInvoices =
    invoices.filter(
      invoice =>
        invoice.paymentStatus ===
        "PARTIALLY_PAID"
    ).length;


  // =====================================================
  // ACTIVE CUSTOMERS
  // =====================================================

  const activeCustomers =
    customers.filter(
      customer =>
        customer.status ===
        "ACTIVE"
    ).length;


  // =====================================================
  // ACTIVE / VALID SALES ORDERS
  // =====================================================

  const validSalesOrders =
    salesOrders.filter(
      order =>
        order.status !==
        "CANCELLED"
    );


  // =====================================================
  // CURRENCY
  // =====================================================

  const formatCurrency = (
    value
  ) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(
      Number(value || 0)
    );

  };


  // =====================================================
  // RECENT PAYMENTS
  // =====================================================

  const recentPayments =
    [...payments]
      .sort(
        (
          a,
          b
        ) =>
          new Date(
            b.createdAt ||
            b.paymentDate
          ) -
          new Date(
            a.createdAt ||
            a.paymentDate
          )
      )
      .slice(
        0,
        5
      );


  // =====================================================
  // RECENT ORDERS
  // =====================================================

  const recentOrders =
    [...validSalesOrders]
      .sort(
        (
          a,
          b
        ) =>
          new Date(
            b.orderDate ||
            b.createdAt
          ) -
          new Date(
            a.orderDate ||
            a.createdAt
          )
      )
      .slice(
        0,
        5
      );


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <OwnerLayout>

        <div className="flex min-h-[60vh] items-center justify-center">

          <div className="text-center">

            <div
              className="
                mx-auto
                h-10
                w-10
                animate-spin
                rounded-full
                border-4
                border-slate-200
                border-t-blue-600
              "
            />

            <p className="mt-4 text-sm text-slate-500">

              Loading your business dashboard...

            </p>

          </div>

        </div>

      </OwnerLayout>

    );

  }


  // =====================================================
  // ERROR
  // =====================================================

  if (error) {

    return (

      <OwnerLayout>

        <div className="
          rounded-2xl
          border
          border-red-200
          bg-red-50
          p-8
          text-center
        ">

          <h2 className="
            text-lg
            font-bold
            text-red-700
          ">

            Dashboard unavailable

          </h2>


          <p className="
            mt-2
            text-sm
            text-red-600
          ">

            {error}

          </p>


          <button
            onClick={() =>
              window.location.reload()
            }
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

            Retry

          </button>

        </div>

      </OwnerLayout>

    );

  }


  // =====================================================
  // DASHBOARD
  // =====================================================

  return (

    <OwnerLayout>


      {/* =================================================
          HEADER
      ================================================= */}

      <section className="mb-8">

        <div className="
          flex
          flex-col
          gap-5
          sm:flex-row
          sm:items-end
          sm:justify-between
        ">


          <div>

            <p className="
              mb-2
              text-sm
              font-semibold
              tracking-wide
              text-blue-600
            ">

              BUSINESS OVERVIEW

            </p>


            <h1 className="
              text-3xl
              font-bold
              tracking-tight
              text-slate-900
              sm:text-4xl
            ">

              Good morning,{" "}
              {user.name || "there"} 👋

            </h1>


            <p className="
              mt-2
              text-slate-500
            ">

              Here's what's happening
              with your business.

            </p>

          </div>


          <div className="
            flex
            flex-wrap
            gap-3
          ">


            <Link
              to="/customers"
              className="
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
                transition
                hover:border-blue-200
                hover:bg-blue-50
                hover:text-blue-700
              "
            >

              View Customers

            </Link>


            <Link
              to="/invoices"
              className="
                rounded-xl
                bg-blue-600
                px-5
                py-3
                text-center
                text-sm
                font-semibold
                text-white
                shadow-lg
                shadow-blue-600/20
                transition
                hover:bg-blue-700
              "
            >

              + Create Invoice

            </Link>

          </div>

        </div>

      </section>


      {/* =================================================
          MAIN KPI CARDS
      ================================================= */}

      <section className="
        grid
        gap-5
        sm:grid-cols-2
        xl:grid-cols-4
      ">


        <StatCard
          title="Total Revenue"
          value={formatCurrency(
            totalRevenue
          )}
          subtitle={`
            ${payments.length}
            recorded payments
          `}
          icon="₹"
          iconClass="
            bg-blue-50
            text-blue-600
          "
        />


        <StatCard
          title="Outstanding"
          value={formatCurrency(
            outstanding
          )}
          subtitle={
            outstanding === 0
              ? "All invoices paid"
              : "Amount to be collected"
          }
          icon="◉"
          iconClass="
            bg-amber-50
            text-amber-600
          "
        />


        <StatCard
          title="Invoices"
          value={invoices.length}
          subtitle={`
            ${paidInvoices}
            paid
          `}
          icon="▤"
          iconClass="
            bg-violet-50
            text-violet-600
          "
        />


        <StatCard
          title="Customers"
          value={customers.length}
          subtitle={
            activeCustomers ===
            customers.length
              ? "Registered customers"
              : `${activeCustomers} active`
          }
          icon="♙"
          iconClass="
            bg-emerald-50
            text-emerald-600
          "
        />

      </section>


      {/* =================================================
          FINANCIAL ANALYTICS
      ================================================= */}

      <section className="mt-8">

        <FinancialAnalytics
          companyId={companyId}
        />

      </section>


      {/* =================================================
          MAIN BUSINESS GRID
      ================================================= */}

      <section className="
        mt-8
        grid
        gap-6
        xl:grid-cols-3
      ">


        {/* ===============================================
            BUSINESS REVENUE
        =============================================== */}

        <div className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-6
          shadow-sm
          xl:col-span-2
        ">


          <div className="
            flex
            items-center
            justify-between
          ">

            <div>

              <h2 className="
                text-lg
                font-bold
                text-slate-900
              ">

                Business Revenue

              </h2>


              <p className="
                mt-1
                text-sm
                text-slate-400
              ">

                Total money received
                from customers

              </p>

            </div>


            <span className="
              rounded-lg
              bg-emerald-50
              px-3
              py-2
              text-xs
              font-semibold
              text-emerald-700
            ">

              LIVE DATA

            </span>

          </div>


          <div className="mt-10">

            <p className="
              text-4xl
              font-bold
              text-slate-900
            ">

              {formatCurrency(
                totalRevenue
              )}

            </p>


            <p className="
              mt-2
              text-sm
              text-slate-400
            ">

              Across{" "}
              {payments.length}{" "}
              payment
              {payments.length !== 1
                ? "s"
                : ""}

            </p>

          </div>


          <div className="
            mt-8
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-3
          ">


            <MiniMetric
              label="Invoice Value"
              value={formatCurrency(
                invoiceTotal
              )}
              className="
                bg-slate-50
                text-slate-900
              "
            />


            <MiniMetric
              label="Collected"
              value={formatCurrency(
                totalRevenue
              )}
              className="
                bg-emerald-50
                text-emerald-700
              "
            />


            <MiniMetric
              label="Outstanding"
              value={formatCurrency(
                outstanding
              )}
              className="
                bg-red-50
                text-red-600
              "
            />

          </div>

        </div>


        {/* ===============================================
            INVOICE STATUS
        =============================================== */}

        <div className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-6
          shadow-sm
        ">


          <h2 className="
            text-lg
            font-bold
            text-slate-900
          ">

            Invoice Status

          </h2>


          <p className="
            mt-1
            text-sm
            text-slate-400
          ">

            Payment health

          </p>


          <div className="
            mt-8
            space-y-5
          ">


            <StatusRow
              label="Paid"
              count={paidInvoices}
              total={invoices.length}
              className="bg-emerald-500"
              textClass="text-emerald-600"
            />


            <StatusRow
              label="Partially Paid"
              count={partialInvoices}
              total={invoices.length}
              className="bg-amber-500"
              textClass="text-amber-600"
            />


            <StatusRow
              label="Unpaid"
              count={unpaidInvoices}
              total={invoices.length}
              className="bg-red-500"
              textClass="text-red-600"
            />

          </div>


          <Link
            to="/invoices"
            className="
              mt-8
              block
              rounded-xl
              bg-slate-50
              py-3
              text-center
              text-sm
              font-semibold
              text-slate-700
              transition
              hover:bg-blue-50
              hover:text-blue-700
            "
          >

            View all invoices →

          </Link>

        </div>

      </section>


      {/* =================================================
          QUICK ACCESS
      ================================================= */}

      <section className="
        mt-6
        grid
        gap-5
        md:grid-cols-3
      ">


        <QuickAccessCard
          to="/invoices"
          category="FINANCE"
          title="Invoices"
          description="
            View and manage customer invoices.
          "
          color="blue"
        />


        <QuickAccessCard
          to="/customers"
          category="RELATIONSHIPS"
          title="Customers"
          description="
            Manage your customers and contacts.
          "
          color="emerald"
        />


        <QuickAccessCard
          to="/payments"
          category="FINANCE"
          title="Payments"
          description="
            Track all customer payments.
          "
          color="violet"
        />

      </section>


      {/* =================================================
          RECENT PAYMENTS
      ================================================= */}

      <section className="
        mt-6
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        shadow-sm
      ">


        <div className="
          flex
          items-center
          justify-between
          border-b
          border-slate-100
          p-6
        ">


          <div>

            <h2 className="
              font-bold
              text-slate-900
            ">

              Recent Payments

            </h2>


            <p className="
              mt-1
              text-sm
              text-slate-400
            ">

              Latest customer transactions

            </p>

          </div>


          <Link
            to="/payments"
            className="
              text-sm
              font-semibold
              text-blue-600
              hover:text-blue-700
            "
          >

            View all →

          </Link>

        </div>


        {recentPayments.length === 0 ? (

          <div className="
            p-10
            text-center
            text-sm
            text-slate-400
          ">

            No payments recorded yet.

          </div>

        ) : (

          <div className="
            divide-y
            divide-slate-100
          ">

            {recentPayments.map(
              payment => (

                <div
                  key={payment.id}
                  className="
                    flex
                    items-center
                    justify-between
                    p-5
                    transition
                    hover:bg-slate-50
                  "
                >


                  <div className="
                    flex
                    items-center
                    gap-3
                  ">


                    <div className="
                      flex
                      h-10
                      w-10
                      items-center
                      justify-center
                      rounded-full
                      bg-blue-50
                      font-bold
                      text-blue-600
                    ">

                      {payment.customerName
                        ?.charAt(0)
                        ?.toUpperCase()
                        || "P"}

                    </div>


                    <div>

                      <p className="
                        font-semibold
                        text-slate-900
                      ">

                        {payment.paymentNumber}

                      </p>


                      <p className="
                        text-xs
                        text-slate-400
                      ">

                        {payment.customerName ||
                          "Customer"}

                        {" · "}

                        {payment.invoiceNumber ||
                          "Invoice"}

                      </p>

                    </div>

                  </div>


                  <div className="
                    text-right
                  ">

                    <p className="
                      font-bold
                      text-slate-900
                    ">

                      {formatCurrency(
                        payment.amount
                      )}

                    </p>


                    <p className="
                      text-xs
                      font-medium
                      text-emerald-600
                    ">

                      {payment.paymentMethod}

                    </p>

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </section>


      {/* =================================================
          RECENT SALES ORDERS
      ================================================= */}

      <section className="
        mt-6
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        shadow-sm
      ">


        <div className="
          flex
          items-center
          justify-between
          border-b
          border-slate-100
          p-6
        ">


          <div>

            <h2 className="
              font-bold
              text-slate-900
            ">

              Recent Sales Orders

            </h2>


            <p className="
              mt-1
              text-sm
              text-slate-400
            ">

              Latest orders from your customers

            </p>

          </div>


          <Link
            to="/sales-orders"
            className="
              text-sm
              font-semibold
              text-blue-600
              hover:text-blue-700
            "
          >

            View all →

          </Link>

        </div>


        {recentOrders.length === 0 ? (

          <div className="
            p-10
            text-center
            text-sm
            text-slate-400
          ">

            No sales orders recorded yet.

          </div>

        ) : (

          <div className="
            divide-y
            divide-slate-100
          ">

            {recentOrders.map(
              order => (

                <div
                  key={order.id}
                  className="
                    flex
                    items-center
                    justify-between
                    p-5
                    transition
                    hover:bg-slate-50
                  "
                >


                  <div>

                    <p className="
                      font-semibold
                      text-slate-900
                    ">

                      {order.orderNumber}

                    </p>


                    <p className="
                      mt-1
                      text-xs
                      text-slate-400
                    ">

                      {order.customerName ||
                        "Customer"}

                      {" · "}

                      {order.orderDate ||
                        "No date"}

                    </p>

                  </div>


                  <div className="
                    text-right
                  ">

                    <p className="
                      font-bold
                      text-slate-900
                    ">

                      {formatCurrency(
                        order.grandTotal
                      )}

                    </p>


                    <span
                      className={`
                        mt-1
                        inline-block
                        rounded-full
                        px-2.5
                        py-1
                        text-[10px]
                        font-semibold
                        ${
                          order.status ===
                          "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700"
                            : order.status ===
                              "CANCELLED"
                              ? "bg-red-50 text-red-700"
                              : "bg-blue-50 text-blue-700"
                        }
                      `}
                    >

                      {order.status}

                    </span>

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </section>

    </OwnerLayout>

  );
}


/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconClass
}) {

  return (

    <div className="
      rounded-2xl
      border
      border-slate-200
      bg-white
      p-6
      shadow-sm
      transition
      hover:-translate-y-1
      hover:shadow-lg
    ">


      <div className="
        flex
        items-start
        justify-between
      ">


        <div>

          <p className="
            text-sm
            font-medium
            text-slate-500
          ">

            {title}

          </p>


          <h2 className="
            mt-3
            text-3xl
            font-bold
            text-slate-900
          ">

            {value}

          </h2>


          <p className="
            mt-2
            text-xs
            text-slate-400
          ">

            {subtitle}

          </p>

        </div>


        <div
          className={`
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-xl
            ${iconClass}
          `}
        >

          {icon}

        </div>

      </div>

    </div>

  );
}


/* =========================================================
   MINI METRIC
========================================================= */

function MiniMetric({
  label,
  value,
  className
}) {

  return (

    <div
      className={`
        rounded-xl
        p-4
        ${className}
      `}
    >

      <p className="
        text-xs
        opacity-70
      ">

        {label}

      </p>


      <p className="
        mt-2
        font-bold
      ">

        {value}

      </p>

    </div>

  );
}


/* =========================================================
   QUICK ACCESS CARD
========================================================= */

function QuickAccessCard({
  to,
  category,
  title,
  description,
  color
}) {

  const colors = {

    blue: {
      text: "text-blue-600",
      bg: "bg-blue-50",
      hoverBg:
        "group-hover:bg-blue-600",
      border:
        "hover:border-blue-200"
    },

    emerald: {
      text: "text-emerald-600",
      bg: "bg-emerald-50",
      hoverBg:
        "group-hover:bg-emerald-600",
      border:
        "hover:border-emerald-200"
    },

    violet: {
      text: "text-violet-600",
      bg: "bg-violet-50",
      hoverBg:
        "group-hover:bg-violet-600",
      border:
        "hover:border-violet-200"
    }

  };


  const selected =
    colors[color] ||
    colors.blue;


  return (

    <Link
      to={to}
      className={`
        group
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-6
        shadow-sm
        transition
        hover:-translate-y-1
        hover:shadow-lg
        ${selected.border}
      `}
    >


      <div className="
        flex
        items-start
        justify-between
      ">


        <div>

          <p
            className={`
              text-sm
              font-semibold
              ${selected.text}
            `}
          >

            {category}

          </p>


          <h3 className="
            mt-2
            text-xl
            font-bold
            text-slate-900
          ">

            {title}

          </h3>


          <p className="
            mt-2
            text-sm
            text-slate-500
          ">

            {description}

          </p>

        </div>


        <div
          className={`
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-xl
            ${selected.bg}
            ${selected.text}
            ${selected.hoverBg}
            transition
            group-hover:text-white
          `}
        >

          →

        </div>

      </div>

    </Link>

  );
}


/* =========================================================
   STATUS ROW
========================================================= */

function StatusRow({
  label,
  count,
  total,
  className,
  textClass
}) {

  const percentage =
    total === 0
      ? 0
      : Math.round(
          (
            count /
            total
          ) *
          100
        );


  return (

    <div>


      <div className="
        mb-2
        flex
        justify-between
        text-sm
      ">


        <span className="
          font-medium
          text-slate-600
        ">

          {label}

        </span>


        <span
          className={`
            font-bold
            ${textClass}
          `}
        >

          {count}

        </span>

      </div>


      <div className="
        h-2
        overflow-hidden
        rounded-full
        bg-slate-100
      ">


        <div
          className={`
            h-full
            rounded-full
            ${className}
          `}
          style={{
            width:
              `${percentage}%`
          }}
        />

      </div>

    </div>

  );
}