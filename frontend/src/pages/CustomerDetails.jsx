import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";
import {
  getCustomer,
  getCompanyInvoices,
  getCompanyPayments,
  deactivateCustomer,
  reactivateCustomer
} from "../services/companyService";

const getCompanyId = () => {

  const storedCompanyId =
    localStorage.getItem("companyId");

  if (
    storedCompanyId &&
    !Number.isNaN(Number(storedCompanyId)) &&
    Number(storedCompanyId) > 0
  ) {
    return Number(storedCompanyId);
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
        !Number.isNaN(Number(userCompanyId)) &&
        Number(userCompanyId) > 0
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

export default function CustomerDetails() {

  const { customerId } = useParams();
  const navigate = useNavigate();

  const companyId = getCompanyId();

  const [customer, setCustomer] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const loadCustomer = async () => {

    try {

      setLoading(true);
      setError("");

      if (!companyId) {
        setError(
          "Company information not found. Please login again."
        );
        return;
      }

      const [
        customerData,
        invoiceData,
        paymentData
      ] = await Promise.all([
        getCustomer(
          companyId,
          customerId
        ),
        getCompanyInvoices(companyId),
        getCompanyPayments(companyId)
      ]);

      setCustomer(customerData);

      setInvoices(
        (invoiceData || []).filter(
          invoice =>
            Number(invoice.customerId) ===
            Number(customerId)
        )
      );

      setPayments(
        (paymentData || []).filter(
          payment =>
            Number(payment.customerId) ===
            Number(customerId)
        )
      );

    } catch (err) {

      console.error(
        "Customer details error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load customer."
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    loadCustomer();
  }, [customerId, companyId]);


  const formatCurrency = (value) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(Number(value || 0));

  };


  const formatDate = (date) => {

    if (!date) return "-";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );

  };


  const totalInvoiced = invoices.reduce(
    (sum, invoice) =>
      sum + Number(invoice.grandTotal || 0),
    0
  );


  const totalPaid = payments.reduce(
    (sum, payment) =>
      sum + Number(payment.amount || 0),
    0
  );


  const outstanding = Math.max(
    totalInvoiced - totalPaid,
    0
  );


  const handleToggleStatus = async () => {

    if (!customer) return;

    try {

      setActionLoading(true);

      if (customer.status === "ACTIVE") {

        await deactivateCustomer(
          companyId,
          customer.id
        );

      } else {

        await reactivateCustomer(
          companyId,
          customer.id
        );

      }

      await loadCustomer();

    } catch (err) {

      console.error(
        "Status update failed:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to update customer status."
      );

    } finally {

      setActionLoading(false);

    }
  };


  if (loading) {

    return (
      <OwnerLayout>

        <div className="flex min-h-[60vh] items-center justify-center">

          <div className="text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading customer...
            </p>

          </div>

        </div>

      </OwnerLayout>
    );
  }


  if (error || !customer) {

    return (
      <OwnerLayout>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

          <h2 className="font-bold text-red-700">
            Customer not found
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "This customer does not exist."}
          </p>

          <Link
            to="/customers"
            className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Customers
          </Link>

        </div>

      </OwnerLayout>
    );
  }


  return (
    <OwnerLayout>

      {/* HEADER */}

      <div className="mb-8">

        <Link
          to="/customers"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Customers
        </Link>


        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-4">

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-600">

              {customer.name
                ?.charAt(0)
                ?.toUpperCase() || "C"}

            </div>


            <div>

              <div className="flex flex-wrap items-center gap-3">

                <h1 className="text-3xl font-bold text-slate-900">
                  {customer.name}
                </h1>

                <span
                  className={
                    customer.status === "ACTIVE"
                      ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                      : "rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
                  }
                >
                  {customer.status}
                </span>

              </div>

              <p className="mt-1 text-sm text-slate-500">

                {customer.customerCode || "Customer"}

                {customer.businessName &&
                  ` • ${customer.businessName}`}

              </p>

            </div>

          </div>


          <div className="flex gap-3">

            <Link
              to={`/customers/${customer.id}/edit`}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit Customer
            </Link>


            <button
              onClick={handleToggleStatus}
              disabled={actionLoading}
              className={
                customer.status === "ACTIVE"
                  ? "rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  : "rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              }
            >
              {actionLoading
                ? "Updating..."
                : customer.status === "ACTIVE"
                ? "Deactivate"
                : "Activate"}
            </button>

          </div>

        </div>

      </div>


      {/* FINANCIAL SUMMARY */}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Total Invoiced"
          value={formatCurrency(totalInvoiced)}
          icon="₹"
          className="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          title="Total Paid"
          value={formatCurrency(totalPaid)}
          icon="✓"
          className="bg-emerald-50 text-emerald-600"
        />

        <SummaryCard
          title="Outstanding"
          value={formatCurrency(outstanding)}
          icon="!"
          className="bg-amber-50 text-amber-600"
        />

        <SummaryCard
          title="Invoices"
          value={invoices.length}
          icon="▤"
          className="bg-violet-50 text-violet-600"
        />

      </div>


      {/* CUSTOMER INFORMATION */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Customer Information
          </h2>

        </div>


        <div className="grid gap-6 p-6 md:grid-cols-2 lg:grid-cols-3">

          <InfoItem
            label="Customer Name"
            value={customer.name}
          />

          <InfoItem
            label="Business Name"
            value={customer.businessName}
          />

          <InfoItem
            label="Customer Type"
            value={customer.customerType}
          />

          <InfoItem
            label="Email"
            value={customer.email}
          />

          <InfoItem
            label="Phone"
            value={customer.phone}
          />

          <InfoItem
            label="Alternate Phone"
            value={customer.alternatePhone}
          />

          <InfoItem
            label="GSTIN"
            value={customer.gstin}
          />

          <InfoItem
            label="City"
            value={customer.city}
          />

          <InfoItem
            label="State"
            value={customer.state}
          />

          <InfoItem
            label="Postal Code"
            value={customer.postalCode}
          />

          <InfoItem
            label="Country"
            value={customer.country}
          />

          <InfoItem
            label="Address"
            value={customer.address}
          />

        </div>

      </section>


      {/* INVOICES */}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 p-6">

          <div>

            <h2 className="text-lg font-bold text-slate-900">
              Invoices
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Invoices associated with this customer
            </p>

          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600">
            {invoices.length} invoices
          </span>

        </div>


        {invoices.length === 0 ? (

          <div className="p-10 text-center text-sm text-slate-400">
            No invoices found for this customer.
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[750px]">

              <thead className="bg-slate-50">

                <tr className="text-left text-xs uppercase tracking-wide text-slate-400">

                  <th className="px-6 py-4">
                    Invoice
                  </th>

                  <th className="px-6 py-4">
                    Date
                  </th>

                  <th className="px-6 py-4">
                    Total
                  </th>

                  <th className="px-6 py-4">
                    Paid
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody className="divide-y divide-slate-100">

                {invoices.map(invoice => (

                  <tr
                    key={invoice.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {invoice.invoiceNumber}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatDate(invoice.invoiceDate)}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {formatCurrency(invoice.grandTotal)}
                    </td>

                    <td className="px-6 py-4 text-sm text-emerald-600">
                      {formatCurrency(invoice.totalPaid)}
                    </td>

                    <td className="px-6 py-4">

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {invoice.paymentStatus}
                      </span>

                    </td>

                    <td className="px-6 py-4 text-right">

                      <Link
                        to={`/invoices/${invoice.id}`}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        View →
                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* PAYMENTS */}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 p-6">

          <div>

            <h2 className="text-lg font-bold text-slate-900">
              Payment History
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Payments received from this customer
            </p>

          </div>

          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            {payments.length} payments
          </span>

        </div>


        {payments.length === 0 ? (

          <div className="p-10 text-center text-sm text-slate-400">
            No payments found for this customer.
          </div>

        ) : (

          <div className="divide-y divide-slate-100">

            {payments.map(payment => (

              <div
                key={payment.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50"
              >

                <div>

                  <p className="font-semibold text-slate-900">
                    {payment.paymentNumber}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">

                    {payment.invoiceNumber || "Invoice"}

                    {" • "}

                    {formatDate(payment.paymentDate)}

                  </p>

                </div>


                <div className="flex items-center gap-8">

                  <div className="text-right">

                    <p className="font-bold text-slate-900">
                      {formatCurrency(payment.amount)}
                    </p>

                    <p className="text-xs font-semibold text-emerald-600">
                      {payment.paymentMethod}
                    </p>

                  </div>


                  {payment.referenceNumber && (

                    <div className="hidden text-right md:block">

                      <p className="text-xs text-slate-400">
                        Reference
                      </p>

                      <p className="mt-1 max-w-[180px] truncate text-xs font-medium text-slate-600">
                        {payment.referenceNumber}
                      </p>

                    </div>

                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </OwnerLayout>
  );
}


/* =========================================
   SUMMARY CARD
========================================= */

function SummaryCard({
  title,
  value,
  icon,
  className
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-sm text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {value}
          </p>

        </div>


        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${className}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
}


/* =========================================
   INFO ITEM
========================================= */

function InfoItem({
  label,
  value
}) {

  return (

    <div>

      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-medium text-slate-700">
        {value || "Not provided"}
      </p>

    </div>
  );
}