import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getCompanyCustomers,
  getCompanyInvoices,
  getCompanyPayments
} from "../services/companyService";

import {
  getCompanyProducts
} from "../services/productService";

import {
  getSalesOrders
} from "../services/salesOrderService";


export default function OwnerReports() {

  // Get the company ID of the currently logged-in owner.
  // Supports the common storage formats used by the app.
  const getCompanyId = () => {

    const directCompanyId =
      localStorage.getItem("companyId");

    if (
      directCompanyId &&
      !Number.isNaN(Number(directCompanyId))
    ) {
      return Number(directCompanyId);
    }

    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {

      try {

        const user =
          JSON.parse(storedUser);

        const userCompanyId =
          user?.companyId ??
          user?.company?.id;

        if (
          userCompanyId !== null &&
          userCompanyId !== undefined &&
          !Number.isNaN(Number(userCompanyId))
        ) {
          return Number(userCompanyId);
        }

      } catch (err) {

        console.error(
          "Unable to read stored user:",
          err
        );

      }

    }

    return null;
  };

  const COMPANY_ID = getCompanyId();

  // =====================================================
  // STATE
  // =====================================================

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reportType, setReportType] =
    useState("OVERVIEW");

  // =====================================================
  // DATE FILTER STATE
  // =====================================================

  const [dateFilter, setDateFilter] =
    useState("THIS_MONTH");

  const [customFrom, setCustomFrom] =
    useState("");

  const [customTo, setCustomTo] =
    useState("");


  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadReports = async () => {

    try {

      setLoading(true);
      setError("");

      if (!COMPANY_ID) {
        setError(
          "Company information not found. Please login again."
        );
        return;
      }

      const [
        customersData,
        productsData,
        salesOrdersData,
        invoicesData,
        paymentsData
      ] = await Promise.all([

        getCompanyCustomers(COMPANY_ID),

        getCompanyProducts(COMPANY_ID),

        getSalesOrders(COMPANY_ID),

        getCompanyInvoices(COMPANY_ID),

        getCompanyPayments(COMPANY_ID)

      ]);

      setCustomers(
        Array.isArray(customersData)
          ? customersData
          : []
      );

      setProducts(
        Array.isArray(productsData)
          ? productsData
          : []
      );

      setSalesOrders(
        Array.isArray(salesOrdersData)
          ? salesOrdersData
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

    } catch (err) {

      console.error(
        "Reports loading error:",
        err
      );

      setError(
        err?.response?.data?.message ||
        "Unable to load reports."
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {
    loadReports();
  }, [COMPANY_ID]);


  // =====================================================
  // FORMAT CURRENCY
  // =====================================================

  const formatCurrency = (value) => {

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
  // DATE HELPERS
  // =====================================================

  const getDateOnly = (value) => {

    if (!value) {
      return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

  };


  // =====================================================
  // GET SELECTED DATE RANGE
  // =====================================================

  const getFilterRange = () => {

    const today = new Date();

    const end = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    let start = new Date(end);


    if (dateFilter === "TODAY") {

      start = new Date(end);

    }

    else if (dateFilter === "THIS_WEEK") {

      const day =
        end.getDay();

      const diff =
        day === 0
          ? 6
          : day - 1;

      start.setDate(
        end.getDate() - diff
      );

    }

    else if (dateFilter === "THIS_MONTH") {

      start = new Date(
        end.getFullYear(),
        end.getMonth(),
        1
      );

    }

    else if (dateFilter === "THIS_YEAR") {

      start = new Date(
        end.getFullYear(),
        0,
        1
      );

    }

    else if (dateFilter === "CUSTOM") {

      if (customFrom) {

        const from =
          new Date(
            customFrom + "T00:00:00"
          );

        if (
          !Number.isNaN(
            from.getTime()
          )
        ) {

          start = from;

        }

      }

      if (customTo) {

        const to =
          new Date(
            customTo + "T00:00:00"
          );

        if (
          !Number.isNaN(
            to.getTime()
          )
        ) {

          end.setTime(
            to.getTime()
          );

        }

      }

    }


    return {
      start,
      end
    };

  };


  // =====================================================
  // CHECK DATE
  // =====================================================

  const isDateInRange = (dateValue) => {

    const date =
      getDateOnly(dateValue);

    if (!date) {
      return false;
    }

    const {
      start,
      end
    } = getFilterRange();

    return (
      date >= start &&
      date <= end
    );

  };


  // =====================================================
  // FILTERED SALES ORDERS
  // =====================================================

  const filteredSalesOrders = useMemo(() => {

    return salesOrders.filter(
      order =>
        isDateInRange(
          order.orderDate ||
          order.createdAt
        )
    );

  }, [
    salesOrders,
    dateFilter,
    customFrom,
    customTo
  ]);


  // =====================================================
  // FILTERED INVOICES
  // =====================================================

  const filteredInvoices = useMemo(() => {

    return invoices.filter(
      invoice =>
        isDateInRange(
          invoice.invoiceDate ||
          invoice.createdAt
        )
    );

  }, [
    invoices,
    dateFilter,
    customFrom,
    customTo
  ]);


  // =====================================================
  // FILTERED PAYMENTS
  // =====================================================

  const filteredPayments = useMemo(() => {

    return payments.filter(
      payment =>
        isDateInRange(
          payment.paymentDate ||
          payment.createdAt
        )
    );

  }, [
    payments,
    dateFilter,
    customFrom,
    customTo
  ]);


  // =====================================================
  // REVENUE
  // =====================================================

  const totalRevenue = useMemo(() => {

    return filteredPayments.reduce(
      (total, payment) => {

        return total +
          Number(
            payment.amount ||
            payment.paidAmount ||
            payment.totalAmount ||
            0
          );

      },
      0
    );

  }, [filteredPayments]);


  // =====================================================
  // SALES ORDER VALUE
  // =====================================================

  const totalSalesValue = useMemo(() => {

    return filteredSalesOrders.reduce(
      (total, order) => {

        if (
          order.status === "CANCELLED"
        ) {
          return total;
        }

        return total +
          Number(
            order.grandTotal || 0
          );

      },
      0
    );

  }, [filteredSalesOrders]);


  // =====================================================
  // INVOICE VALUE
  // =====================================================

  const totalInvoiceValue = useMemo(() => {

    return filteredInvoices.reduce(
      (total, invoice) => {

        if (
          invoice.status === "CANCELLED"
        ) {
          return total;
        }

        return total +
          Number(
            invoice.grandTotal || 0
          );

      },
      0
    );

  }, [filteredInvoices]);


  // =====================================================
  // OUTSTANDING
  // =====================================================

  const outstanding = useMemo(() => {

    return filteredInvoices.reduce(
      (total, invoice) => {

        if (
          invoice.status === "CANCELLED"
        ) {
          return total;
        }

        if (
          invoice.paymentStatus === "PAID"
        ) {
          return total;
        }

        return total +
          Number(
            invoice.grandTotal || 0
          );

      },
      0
    );

  }, [filteredInvoices]);


  // =====================================================
  // PAID INVOICES
  // =====================================================

  const paidInvoices = useMemo(() => {

    return filteredInvoices.filter(
      invoice =>
        invoice.paymentStatus === "PAID"
    );

  }, [filteredInvoices]);


  // =====================================================
  // UNPAID INVOICES
  // =====================================================

  const unpaidInvoices = useMemo(() => {

    return filteredInvoices.filter(
      invoice =>
        invoice.paymentStatus === "UNPAID"
    );

  }, [filteredInvoices]);


  // =====================================================
  // PARTIALLY PAID
  // =====================================================

  const partiallyPaidInvoices = useMemo(() => {

    return filteredInvoices.filter(
      invoice =>
        invoice.paymentStatus ===
        "PARTIALLY_PAID"
    );

  }, [filteredInvoices]);


  // =====================================================
  // LOW STOCK
  // =====================================================

  const lowStockProducts = useMemo(() => {

    return products.filter(
      product =>
        product.lowStock === true
    );

  }, [products]);


  // =====================================================
  // INVENTORY UNITS
  // =====================================================

  const inventoryUnits = useMemo(() => {

    return products.reduce(
      (total, product) => {

        return total +
          Number(
            product.currentStock || 0
          );

      },
      0
    );

  }, [products]);


  // =====================================================
  // INVENTORY VALUE
  // =====================================================

  const inventoryValue = useMemo(() => {

    return products.reduce(
      (total, product) => {

        return total +
          (
            Number(
              product.currentStock || 0
            ) *
            Number(
              product.purchasePrice || 0
            )
          );

      },
      0
    );

  }, [products]);


  // =====================================================
  // ORDER STATUS COUNTS
  // =====================================================

  const orderStats = useMemo(() => {

    return {

      total:
        filteredSalesOrders.length,

      draft:
        filteredSalesOrders.filter(
          order =>
            order.status === "DRAFT"
        ).length,

      confirmed:
        filteredSalesOrders.filter(
          order =>
            order.status === "CONFIRMED"
        ).length,

      delivered:
        filteredSalesOrders.filter(
          order =>
            order.status === "DELIVERED"
        ).length,

      completed:
        filteredSalesOrders.filter(
          order =>
            order.status === "COMPLETED"
        ).length,

      cancelled:
        filteredSalesOrders.filter(
          order =>
            order.status === "CANCELLED"
        ).length

    };

  }, [filteredSalesOrders]);


  // =====================================================
  // TOP PRODUCTS
  // =====================================================

  const topProducts = useMemo(() => {

    const productMap = {};

    filteredSalesOrders.forEach(order => {

      if (
        order.status === "CANCELLED"
      ) {
        return;
      }

      if (
        !Array.isArray(order.items)
      ) {
        return;
      }

      order.items.forEach(item => {

        const id =
          item.productId;

        if (!id) {
          return;
        }

        if (!productMap[id]) {

          productMap[id] = {

            productId:
              item.productId,

            productName:
              item.productName ||
              "Unknown Product",

            quantity: 0,

            revenue: 0

          };

        }

        productMap[id].quantity +=
          Number(
            item.quantity || 0
          );

        productMap[id].revenue +=
          Number(
            item.totalAmount || 0
          );

      });

    });


    return Object.values(
      productMap
    )
      .sort(
        (a, b) =>
          b.quantity -
          a.quantity
      )
      .slice(0, 5);

  }, [filteredSalesOrders]);


  // =====================================================
  // RECENT PAYMENTS
  // =====================================================

  const recentPayments = useMemo(() => {

    return [...filteredPayments]
      .sort(
        (a, b) =>
          new Date(
            b.createdAt ||
            b.paymentDate ||
            0
          ) -
          new Date(
            a.createdAt ||
            a.paymentDate ||
            0
          )
      )
      .slice(0, 5);

  }, [filteredPayments]);


  // =====================================================
  // CSV EXPORT HELPER
  // =====================================================

  const downloadCSV = (
    filename,
    headers,
    rows
  ) => {

    const escapeCSV = (value) => {

      if (
        value === null ||
        value === undefined
      ) {
        return "";
      }

      const text =
        String(value);

      if (
        text.includes(",") ||
        text.includes('"') ||
        text.includes("\n") ||
        text.includes("\r")
      ) {

        return `"${text.replace(
          /"/g,
          '""'
        )}"`;

      }

      return text;

    };


    const csvContent = [

      headers
        .map(escapeCSV)
        .join(","),

      ...rows.map(row =>
        row
          .map(escapeCSV)
          .join(",")
      )

    ].join("\n");


    const blob = new Blob(
      [csvContent],
      {
        type:
          "text/csv;charset=utf-8;"
      }
    );


    const url =
      URL.createObjectURL(blob);


    const link =
      document.createElement("a");


    link.href = url;
    link.download = filename;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);


    URL.revokeObjectURL(url);

  };


  // =====================================================
  // EXPORT SALES
  // =====================================================

  const exportSalesReport = () => {

    if (
      filteredSalesOrders.length === 0
    ) {

      alert(
        "No sales orders available for the selected period."
      );

      return;

    }


    const headers = [

      "Order Number",
      "Customer",
      "Order Date",
      "Status",
      "Payment Status",
      "Subtotal",
      "Discount",
      "Tax",
      "Grand Total"

    ];


    const rows =
      filteredSalesOrders.map(order => [

        order.orderNumber || "",

        order.customerName || "",

        order.orderDate || "",

        order.status || "",

        order.paymentStatus || "",

        order.subtotal || 0,

        order.discountAmount || 0,

        order.taxAmount || 0,

        order.grandTotal || 0

      ]);


    downloadCSV(
      "bizpilot-sales-report.csv",
      headers,
      rows
    );

  };


  // =====================================================
  // EXPORT INVOICES
  // =====================================================

  const exportInvoiceReport = () => {

    if (
      filteredInvoices.length === 0
    ) {

      alert(
        "No invoices available for the selected period."
      );

      return;

    }


    const headers = [

      "Invoice Number",
      "Customer",
      "Invoice Date",
      "Due Date",
      "Status",
      "Payment Status",
      "Subtotal",
      "Discount",
      "Tax",
      "Grand Total"

    ];


    const rows =
      filteredInvoices.map(invoice => [

        invoice.invoiceNumber || "",

        invoice.customerName || "",

        invoice.invoiceDate || "",

        invoice.dueDate || "",

        invoice.status || "",

        invoice.paymentStatus || "",

        invoice.subtotal || 0,

        invoice.discountAmount || 0,

        invoice.taxAmount || 0,

        invoice.grandTotal || 0

      ]);


    downloadCSV(
      "bizpilot-invoice-report.csv",
      headers,
      rows
    );

  };


  // =====================================================
  // EXPORT INVENTORY
  // =====================================================

  const exportInventoryReport = () => {

    if (
      products.length === 0
    ) {

      alert(
        "No products available to export."
      );

      return;

    }


    const headers = [

      "SKU",
      "Product",
      "Category",
      "Unit",
      "Current Stock",
      "Minimum Stock",
      "Purchase Price",
      "Selling Price",
      "Stock Value",
      "Status"

    ];


    const rows =
      products.map(product => {

        const stock =
          Number(
            product.currentStock || 0
          );


        const stockValue =
          stock *
          Number(
            product.purchasePrice || 0
          );


        let status =
          "Healthy";


        if (stock === 0) {

          status =
            "Out of Stock";

        }

        else if (
          product.lowStock
        ) {

          status =
            "Low Stock";

        }


        return [

          product.sku || "",

          product.name || "",

          product.categoryName || "",

          product.unit || "",

          stock,

          product.minimumStock || 0,

          product.purchasePrice || 0,

          product.sellingPrice || 0,

          stockValue,

          status

        ];

      });


    downloadCSV(
      "bizpilot-inventory-report.csv",
      headers,
      rows
    );

  };


  // =====================================================
  // EXPORT CUSTOMERS
  // =====================================================

  const exportCustomerReport = () => {

    if (
      customers.length === 0
    ) {

      alert(
        "No customers available to export."
      );

      return;

    }


    const headers = [

      "Customer",
      "Business Name",
      "Email",
      "Phone",
      "Customer Type",
      "Status"

    ];


    const rows =
      customers.map(customer => [

        customer.name || "",

        customer.businessName || "",

        customer.email || "",

        customer.phone || "",

        customer.customerType || "",

        customer.status || "ACTIVE"

      ]);


    downloadCSV(
      "bizpilot-customer-report.csv",
      headers,
      rows
    );

  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <OwnerLayout>

        <div className="flex min-h-[600px] items-center justify-center">

          <div className="flex items-center gap-3 rounded-2xl bg-white px-7 py-5 shadow-sm ring-1 ring-slate-200">

            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />

            <span className="font-medium text-slate-600">
              Loading reports...
            </span>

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

      <div className="space-y-7">


        {/* HEADER */}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">

              <Link
                to="/dashboard"
                className="hover:text-blue-600"
              >
                Dashboard
              </Link>

              <span>/</span>

              <span className="text-slate-600">
                Reports
              </span>

            </div>


            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Reports & Analytics
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Understand your business performance using your live BizPilot data.
            </p>

          </div>


          <div className="flex gap-3">

            <button
              onClick={loadReports}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              ↻ Refresh
            </button>

          </div>

        </div>


        {/* DATE FILTER */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

            <div>

              <h2 className="font-semibold text-slate-900">
                Report Period
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Choose the period you want to analyze.
              </p>

            </div>


            <div className="flex flex-wrap gap-2">

              <DateFilterButton
                label="Today"
                value="TODAY"
                active={dateFilter}
                onClick={setDateFilter}
              />

              <DateFilterButton
                label="This Week"
                value="THIS_WEEK"
                active={dateFilter}
                onClick={setDateFilter}
              />

              <DateFilterButton
                label="This Month"
                value="THIS_MONTH"
                active={dateFilter}
                onClick={setDateFilter}
              />

              <DateFilterButton
                label="This Year"
                value="THIS_YEAR"
                active={dateFilter}
                onClick={setDateFilter}
              />

              <DateFilterButton
                label="Custom"
                value="CUSTOM"
                active={dateFilter}
                onClick={setDateFilter}
              />

            </div>

          </div>


          {dateFilter === "CUSTOM" && (

            <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-end">

              <div>

                <label className="mb-2 block text-xs font-semibold text-slate-500">
                  From
                </label>

                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) =>
                    setCustomFrom(
                      e.target.value
                    )
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              <div>

                <label className="mb-2 block text-xs font-semibold text-slate-500">
                  To
                </label>

                <input
                  type="date"
                  value={customTo}
                  onChange={(e) =>
                    setCustomTo(
                      e.target.value
                    )
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {customFrom &&
                customTo &&
                new Date(customFrom) >
                  new Date(customTo) && (

                <p className="pb-2 text-sm font-medium text-red-600">
                  From date cannot be after To date.
                </p>

              )}

            </div>

          )}

        </section>


        {/* ERROR */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            ⚠️ {error}
          </div>

        )}


        {/* REPORT NAVIGATION + EXPORT */}

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm xl:flex-row xl:items-center xl:justify-between">

          <div className="flex flex-wrap gap-2">

            <ReportTab
              label="Overview"
              value="OVERVIEW"
              active={reportType}
              onClick={setReportType}
            />

            <ReportTab
              label="Sales"
              value="SALES"
              active={reportType}
              onClick={setReportType}
            />

            <ReportTab
              label="Invoices"
              value="INVOICES"
              active={reportType}
              onClick={setReportType}
            />

            <ReportTab
              label="Inventory"
              value="INVENTORY"
              active={reportType}
              onClick={setReportType}
            />

            <ReportTab
              label="Customers"
              value="CUSTOMERS"
              active={reportType}
              onClick={setReportType}
            />

          </div>


          <div className="flex flex-wrap gap-2 px-1 pb-1 xl:pb-0">

            {reportType === "SALES" && (

              <ExportButton
                label="Export Sales"
                onClick={exportSalesReport}
              />

            )}


            {reportType === "INVOICES" && (

              <ExportButton
                label="Export Invoices"
                onClick={exportInvoiceReport}
              />

            )}


            {reportType === "INVENTORY" && (

              <ExportButton
                label="Export Inventory"
                onClick={exportInventoryReport}
              />

            )}


            {reportType === "CUSTOMERS" && (

              <ExportButton
                label="Export Customers"
                onClick={exportCustomerReport}
              />

            )}

          </div>

        </div>


        {/* KPI CARDS */}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <MetricCard
            title="Revenue"
            value={formatCurrency(totalRevenue)}
            subtitle={`${filteredPayments.length} payments`}
            icon="₹"
            iconClass="bg-blue-50 text-blue-600"
          />

          <MetricCard
            title="Sales Value"
            value={formatCurrency(totalSalesValue)}
            subtitle={`${filteredSalesOrders.length} orders`}
            icon="↗"
            iconClass="bg-violet-50 text-violet-600"
          />

          <MetricCard
            title="Invoice Value"
            value={formatCurrency(totalInvoiceValue)}
            subtitle={`${filteredInvoices.length} invoices`}
            icon="▣"
            iconClass="bg-purple-50 text-purple-600"
          />

          <MetricCard
            title="Outstanding"
            value={formatCurrency(outstanding)}
            subtitle={`${unpaidInvoices.length} unpaid`}
            icon="◉"
            iconClass="bg-orange-50 text-orange-600"
          />

        </div>


        {/* OVERVIEW */}

        {reportType === "OVERVIEW" && (

          <>

            <section className="grid gap-6 xl:grid-cols-2">

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <SectionHeader
                  title="Sales Performance"
                  subtitle="Selected period sales-order breakdown"
                  link="/sales-orders"
                  linkText="View orders"
                />

                <div className="mt-6 space-y-4">

                  <ProgressRow
                    label="Completed"
                    value={orderStats.completed}
                    total={orderStats.total}
                    type="success"
                  />

                  <ProgressRow
                    label="Delivered"
                    value={orderStats.delivered}
                    total={orderStats.total}
                    type="info"
                  />

                  <ProgressRow
                    label="Confirmed"
                    value={orderStats.confirmed}
                    total={orderStats.total}
                    type="primary"
                  />

                  <ProgressRow
                    label="Draft"
                    value={orderStats.draft}
                    total={orderStats.total}
                    type="warning"
                  />

                  <ProgressRow
                    label="Cancelled"
                    value={orderStats.cancelled}
                    total={orderStats.total}
                    type="danger"
                  />

                </div>

              </div>


              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <SectionHeader
                  title="Payment Collection"
                  subtitle="Selected period invoice payment status"
                  link="/invoices"
                  linkText="View invoices"
                />

                <div className="mt-6 grid grid-cols-3 gap-3">

                  <SmallMetric
                    label="Paid"
                    value={paidInvoices.length}
                    className="bg-emerald-50"
                  />

                  <SmallMetric
                    label="Partial"
                    value={partiallyPaidInvoices.length}
                    className="bg-amber-50"
                  />

                  <SmallMetric
                    label="Unpaid"
                    value={unpaidInvoices.length}
                    className="bg-red-50"
                  />

                </div>


                <div className="mt-6 rounded-xl bg-slate-50 p-5">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-slate-500">
                      Collected
                    </span>

                    <span className="font-bold text-emerald-600">
                      {formatCurrency(totalRevenue)}
                    </span>

                  </div>


                  <div className="mt-4 flex items-center justify-between">

                    <span className="text-sm text-slate-500">
                      Outstanding
                    </span>

                    <span className="font-bold text-orange-600">
                      {formatCurrency(outstanding)}
                    </span>

                  </div>

                </div>

              </div>

            </section>


            <TopProducts
              products={topProducts}
              formatCurrency={formatCurrency}
            />

          </>

        )}


        {/* SALES REPORT */}

        {reportType === "SALES" && (

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <SectionTitle
              title="Sales Report"
              subtitle="Sales orders for the selected period"
            />


            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">

              <SmallMetric
                label="Total Orders"
                value={orderStats.total}
                className="bg-slate-50"
              />

              <SmallMetric
                label="Completed"
                value={orderStats.completed}
                className="bg-emerald-50"
              />

              <SmallMetric
                label="Pending"
                value={
                  orderStats.draft +
                  orderStats.confirmed +
                  orderStats.delivered
                }
                className="bg-blue-50"
              />

              <SmallMetric
                label="Sales Value"
                value={formatCurrency(totalSalesValue)}
                className="bg-violet-50"
              />

            </div>


            <SalesTable
              orders={filteredSalesOrders}
              formatCurrency={formatCurrency}
            />

          </section>

        )}


        {/* INVOICE REPORT */}

        {reportType === "INVOICES" && (

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <SectionTitle
              title="Invoice Report"
              subtitle="Invoices for the selected period"
            />


            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">

              <SmallMetric
                label="Invoices"
                value={filteredInvoices.length}
                className="bg-slate-50"
              />

              <SmallMetric
                label="Paid"
                value={paidInvoices.length}
                className="bg-emerald-50"
              />

              <SmallMetric
                label="Unpaid"
                value={unpaidInvoices.length}
                className="bg-red-50"
              />

              <SmallMetric
                label="Outstanding"
                value={formatCurrency(outstanding)}
                className="bg-orange-50"
              />

            </div>


            <InvoiceTable
              invoices={filteredInvoices}
              formatCurrency={formatCurrency}
            />

          </section>

        )}


        {/* INVENTORY REPORT */}

        {reportType === "INVENTORY" && (

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <SectionTitle
              title="Inventory Report"
              subtitle="Current stock and inventory value"
            />


            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">

              <SmallMetric
                label="Products"
                value={products.length}
                className="bg-blue-50"
              />

              <SmallMetric
                label="Units"
                value={inventoryUnits.toLocaleString("en-IN")}
                className="bg-green-50"
              />

              <SmallMetric
                label="Low Stock"
                value={lowStockProducts.length}
                className="bg-orange-50"
              />

              <SmallMetric
                label="Inventory Value"
                value={formatCurrency(inventoryValue)}
                className="bg-violet-50"
              />

            </div>


            <InventoryTable
              products={products}
              formatCurrency={formatCurrency}
            />

          </section>

        )}


        {/* CUSTOMER REPORT */}

        {reportType === "CUSTOMERS" && (

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <SectionTitle
              title="Customer Report"
              subtitle="Customer overview"
            />


            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">

              <SmallMetric
                label="Total Customers"
                value={customers.length}
                className="bg-blue-50"
              />

              <SmallMetric
                label="Sales Orders"
                value={filteredSalesOrders.length}
                className="bg-violet-50"
              />

              <SmallMetric
                label="Invoices"
                value={filteredInvoices.length}
                className="bg-emerald-50"
              />

            </div>


            <CustomerTable
              customers={customers}
            />

          </section>

        )}


        {/* FOOTER */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">

          <span className="font-semibold text-slate-800">
            BizPilot Reports
          </span>

          {" "}
          — Reports are calculated from your existing
          customers, products, sales orders, invoices and
          Razorpay payment data.

        </div>

      </div>

    </OwnerLayout>

  );

}


// =========================================================
// EXPORT BUTTON
// =========================================================

function ExportButton({
  label,
  onClick
}) {

  return (

    <button
      onClick={onClick}
      className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
    >

      <span className="text-base">
        ↓
      </span>

      {label}

    </button>

  );

}


// =========================================================
// DATE FILTER BUTTON
// =========================================================

function DateFilterButton({
  label,
  value,
  active,
  onClick
}) {

  const isActive =
    active === value;


  return (

    <button
      onClick={() => onClick(value)}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
        isActive
          ? "bg-blue-600 text-white shadow-sm"
          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      }`}
    >
      {label}
    </button>

  );

}


// =========================================================
// METRIC CARD
// =========================================================

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  iconClass
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            {subtitle}
          </p>

        </div>


        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold ${iconClass}`}
        >
          {icon}
        </div>

      </div>

    </div>

  );

}


// =========================================================
// REPORT TAB
// =========================================================

function ReportTab({
  label,
  value,
  active,
  onClick
}) {

  const isActive =
    active === value;


  return (

    <button
      onClick={() => onClick(value)}
      className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
        isActive
          ? "bg-blue-600 text-white shadow-sm"
          : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      {label}
    </button>

  );

}


// =========================================================
// SECTION HEADER
// =========================================================

function SectionHeader({
  title,
  subtitle,
  link,
  linkText
}) {

  return (

    <div className="flex items-center justify-between">

      <div>

        <h2 className="text-lg font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          {subtitle}
        </p>

      </div>


      {link && (

        <Link
          to={link}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          {linkText} →
        </Link>

      )}

    </div>

  );

}


// =========================================================
// SECTION TITLE
// =========================================================

function SectionTitle({
  title,
  subtitle
}) {

  return (

    <div className="border-b border-slate-100 p-6">

      <h2 className="text-xl font-bold text-slate-900">
        {title}
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        {subtitle}
      </p>

    </div>

  );

}


// =========================================================
// SMALL METRIC
// =========================================================

function SmallMetric({
  label,
  value,
  className
}) {

  return (

    <div className={`rounded-xl p-5 ${className}`}>

      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value}
      </p>

    </div>

  );

}


// =========================================================
// PROGRESS ROW
// =========================================================

function ProgressRow({
  label,
  value,
  total,
  type
}) {

  const percentage =
    total === 0
      ? 0
      : Math.min(
          (value / total) * 100,
          100
        );


  const colors = {

    success: "bg-emerald-500",

    info: "bg-cyan-500",

    primary: "bg-blue-500",

    warning: "bg-orange-500",

    danger: "bg-red-500"

  };


  return (

    <div>

      <div className="flex items-center justify-between">

        <span className="text-sm font-medium text-slate-600">
          {label}
        </span>

        <span className="text-sm font-bold text-slate-900">
          {value}
        </span>

      </div>


      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">

        <div
          className={`h-full rounded-full ${colors[type]}`}
          style={{
            width: `${percentage}%`
          }}
        />

      </div>

    </div>

  );

}


// =========================================================
// TOP PRODUCTS
// =========================================================

function TopProducts({
  products,
  formatCurrency
}) {

  return (

    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="border-b border-slate-100 p-6">

        <h2 className="text-lg font-bold text-slate-900">
          Top Selling Products
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Products ranked by quantity sold in the selected period
        </p>

      </div>


      {products.length === 0 ? (

        <div className="p-8 text-center text-sm text-slate-400">
          No sales item data available for this period.
        </div>

      ) : (

        <div className="divide-y divide-slate-100">

          {products.map(
            (product, index) => (

              <div
                key={product.productId}
                className="flex items-center justify-between p-5"
              >

                <div className="flex items-center gap-4">

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-600">
                    {index + 1}
                  </div>

                  <div>

                    <p className="font-semibold text-slate-900">
                      {product.productName}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {product.quantity} units sold
                    </p>

                  </div>

                </div>


                <p className="font-semibold text-slate-900">
                  {formatCurrency(
                    product.revenue
                  )}
                </p>

              </div>

            )
          )}

        </div>

      )}

    </section>

  );

}


// =========================================================
// SALES TABLE
// =========================================================

function SalesTable({
  orders,
  formatCurrency
}) {

  return (

    <div className="overflow-x-auto">

      <table className="w-full min-w-[750px]">

        <thead className="bg-slate-50">

          <tr>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Order
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Customer
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Date
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Status
            </th>

            <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-500">
              Amount
            </th>

          </tr>

        </thead>


        <tbody className="divide-y divide-slate-100">

          {orders.length === 0 ? (

            <tr>

              <td
                colSpan="5"
                className="px-6 py-10 text-center text-sm text-slate-400"
              >
                No sales orders found for this period.
              </td>

            </tr>

          ) : (

            orders.map(order => (

              <tr
                key={order.id}
                className="hover:bg-slate-50"
              >

                <td className="px-6 py-4 font-semibold text-slate-900">
                  {order.orderNumber}
                </td>

                <td className="px-6 py-4 text-sm text-slate-600">
                  {order.customerName}
                </td>

                <td className="px-6 py-4 text-sm text-slate-500">
                  {order.orderDate || "-"}
                </td>

                <td className="px-6 py-4">

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {order.status}
                  </span>

                </td>

                <td className="px-6 py-4 text-right font-semibold">
                  {formatCurrency(
                    order.grandTotal
                  )}
                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>

  );

}


// =========================================================
// INVOICE TABLE
// =========================================================

function InvoiceTable({
  invoices,
  formatCurrency
}) {

  return (

    <div className="overflow-x-auto">

      <table className="w-full min-w-[750px]">

        <thead className="bg-slate-50">

          <tr>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Invoice
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Customer
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Status
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Payment
            </th>

            <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-500">
              Amount
            </th>

          </tr>

        </thead>


        <tbody className="divide-y divide-slate-100">

          {invoices.length === 0 ? (

            <tr>

              <td
                colSpan="5"
                className="px-6 py-10 text-center text-sm text-slate-400"
              >
                No invoices found for this period.
              </td>

            </tr>

          ) : (

            invoices.map(invoice => (

              <tr
                key={invoice.id}
                className="hover:bg-slate-50"
              >

                <td className="px-6 py-4 font-semibold text-slate-900">
                  {invoice.invoiceNumber}
                </td>

                <td className="px-6 py-4 text-sm text-slate-600">
                  {invoice.customerName}
                </td>

                <td className="px-6 py-4">

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {invoice.status}
                  </span>

                </td>

                <td className="px-6 py-4">

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      invoice.paymentStatus === "PAID"
                        ? "bg-emerald-50 text-emerald-700"
                        : invoice.paymentStatus === "PARTIALLY_PAID"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {invoice.paymentStatus}
                  </span>

                </td>

                <td className="px-6 py-4 text-right font-semibold">
                  {formatCurrency(
                    invoice.grandTotal
                  )}
                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>

  );

}


// =========================================================
// INVENTORY TABLE
// =========================================================

function InventoryTable({
  products,
  formatCurrency
}) {

  return (

    <div className="overflow-x-auto">

      <table className="w-full min-w-[800px]">

        <thead className="bg-slate-50">

          <tr>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Product
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Category
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Stock
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Minimum
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Status
            </th>

            <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-slate-500">
              Value
            </th>

          </tr>

        </thead>


        <tbody className="divide-y divide-slate-100">

          {products.length === 0 ? (

            <tr>

              <td
                colSpan="6"
                className="px-6 py-10 text-center text-sm text-slate-400"
              >
                No products available.
              </td>

            </tr>

          ) : (

            products.map(product => {

              const stock =
                Number(
                  product.currentStock || 0
                );

              const value =
                stock *
                Number(
                  product.purchasePrice || 0
                );


              return (

                <tr
                  key={product.id}
                  className="hover:bg-slate-50"
                >

                  <td className="px-6 py-4">

                    <p className="font-semibold text-slate-900">
                      {product.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {product.sku}
                    </p>

                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {product.categoryName ||
                      "Uncategorized"}
                  </td>

                  <td className="px-6 py-4 font-semibold">
                    {stock} {product.unit}
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">
                    {product.minimumStock}
                  </td>

                  <td className="px-6 py-4">

                    {stock === 0 ? (

                      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                        Out of Stock
                      </span>

                    ) : product.lowStock ? (

                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                        Low Stock
                      </span>

                    ) : (

                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Healthy
                      </span>

                    )}

                  </td>

                  <td className="px-6 py-4 text-right font-semibold">
                    {formatCurrency(value)}
                  </td>

                </tr>

              );

            })

          )}

        </tbody>

      </table>

    </div>

  );

}


// =========================================================
// CUSTOMER TABLE
// =========================================================

function CustomerTable({
  customers
}) {

  return (

    <div className="overflow-x-auto">

      <table className="w-full min-w-[650px]">

        <thead className="bg-slate-50">

          <tr>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Customer
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Business
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Email
            </th>

            <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-slate-500">
              Status
            </th>

          </tr>

        </thead>


        <tbody className="divide-y divide-slate-100">

          {customers.length === 0 ? (

            <tr>

              <td
                colSpan="4"
                className="px-6 py-10 text-center text-sm text-slate-400"
              >
                No customers found.
              </td>

            </tr>

          ) : (

            customers.map(customer => (

              <tr
                key={customer.id}
                className="hover:bg-slate-50"
              >

                <td className="px-6 py-4 font-semibold text-slate-900">
                  {customer.name}
                </td>

                <td className="px-6 py-4 text-sm text-slate-600">
                  {customer.businessName ||
                    "-"}
                </td>

                <td className="px-6 py-4 text-sm text-slate-500">
                  {customer.email ||
                    "-"}
                </td>

                <td className="px-6 py-4">

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {customer.status ||
                      "ACTIVE"}
                  </span>

                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>

  );

}