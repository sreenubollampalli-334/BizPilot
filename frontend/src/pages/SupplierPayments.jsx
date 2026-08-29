import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getSupplierPayments,
  createSupplierPayment
} from "../api/supplierPaymentApi";

import axios from "axios";

const API_URL = "http://localhost:8080";


// ==========================================
// HEADERS
// ==========================================

const getHeaders = () => {

  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Authentication token not found");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json"
  };
};


// ==========================================
// FORMAT MONEY
// ==========================================

const formatCurrency = (value) => {

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }
  ).format(Number(value || 0));
};


// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SupplierPayments() {

  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);

  const [suppliers, setSuppliers] = useState([]);

  const [purchaseOrders, setPurchaseOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");

  const [selectedPO, setSelectedPO] = useState(null);


  const [form, setForm] = useState({

    supplierId: "",

    purchaseOrderId: "",

    paymentNumber: "",

    paymentDate:
      new Date()
        .toISOString()
        .split("T")[0],

    amount: "",

    paymentMethod: "BANK_TRANSFER",

    referenceNumber: "",

    notes: ""

  });


  // ==========================================
  // COMPANY ID
  // ==========================================

  const getCompanyId = () => {

    const user =
      JSON.parse(
        localStorage.getItem("user") || "{}"
      );

    return (
      user.companyId ||
      localStorage.getItem("companyId")
    );
  };


  const companyId = getCompanyId();


  // ==========================================
  // LOAD PAYMENTS
  // ==========================================

  const loadPayments = async () => {

    try {

      setLoading(true);

      setError("");

      if (!companyId) {

        throw new Error(
          "Company information not found."
        );
      }

      const data =
        await getSupplierPayments(
          companyId
        );

      setPayments(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(
        "Failed to load supplier payments:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load supplier payments."
      );

    } finally {

      setLoading(false);
    }
  };


  // ==========================================
  // LOAD SUPPLIERS
  // ==========================================

  const loadSuppliers = async () => {

    try {

      const response =
        await axios.get(
          `${API_URL}/api/companies/${companyId}/suppliers`,
          {
            headers: getHeaders()
          }
        );

      setSuppliers(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {

      console.error(
        "Unable to load suppliers:",
        err
      );
    }
  };


  // ==========================================
  // LOAD PURCHASE ORDERS
  // ==========================================

  const loadPurchaseOrders = async () => {

    try {

      const response =
        await axios.get(
          `${API_URL}/api/companies/${companyId}/purchase-orders`,
          {
            headers: getHeaders()
          }
        );

      setPurchaseOrders(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {

      console.error(
        "Unable to load purchase orders:",
        err
      );
    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    if (!companyId) {

      setError(
        "Company information not found."
      );

      setLoading(false);

      return;
    }

    loadPayments();

    loadSuppliers();

    loadPurchaseOrders();

  }, [companyId]);


  // ==========================================
  // CHANGE FORM
  // ==========================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setForm(
      previous => ({
        ...previous,
        [name]: value
      })
    );


    // Purchase order selected
    if (
      name === "purchaseOrderId"
    ) {

      const po =
        purchaseOrders.find(
          item =>
            String(item.id) ===
            String(value)
        );

      setSelectedPO(po || null);

      if (po) {

        setForm(
          previous => ({
            ...previous,

            purchaseOrderId:
              value,

            supplierId:
              po.supplierId ||
              po.supplier?.id ||
              ""
          })
        );
      }
    }
  };


  // ==========================================
  // OPEN MODAL
  // ==========================================

  const openCreateModal = () => {

    setForm({

      supplierId: "",

      purchaseOrderId: "",

      paymentNumber:
        `SP-${Date.now()}`,

      paymentDate:
        new Date()
          .toISOString()
          .split("T")[0],

      amount: "",

      paymentMethod:
        "BANK_TRANSFER",

      referenceNumber: "",

      notes: ""

    });

    setSelectedPO(null);

    setShowModal(true);
  };


  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const closeModal = () => {

    if (!saving) {

      setShowModal(false);
    }
  };


  // ==========================================
  // CREATE PAYMENT
  // ==========================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    if (!form.purchaseOrderId) {

      setError(
        "Please select a purchase order."
      );

      return;
    }

    if (!form.supplierId) {

      setError(
        "Supplier information is missing."
      );

      return;
    }

    if (
      !form.amount ||
      Number(form.amount) <= 0
    ) {

      setError(
        "Please enter a valid payment amount."
      );

      return;
    }


    try {

      setSaving(true);

      await createSupplierPayment(

        companyId,

        form.purchaseOrderId,

        {
          supplierId:
            Number(form.supplierId),

          purchaseOrderId:
            Number(form.purchaseOrderId),

          paymentNumber:
            form.paymentNumber,

          paymentDate:
            form.paymentDate,

          amount:
            Number(form.amount),

          paymentMethod:
            form.paymentMethod,

          referenceNumber:
            form.referenceNumber,

          notes:
            form.notes
        }

      );


      setShowModal(false);

      await loadPayments();

    } catch (err) {

      console.error(
        "Payment creation failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create supplier payment."
      );

    } finally {

      setSaving(false);
    }
  };


  // ==========================================
  // FILTER
  // ==========================================

  const filteredPayments =
    useMemo(() => {

      const query =
        search
          .toLowerCase()
          .trim();

      if (!query) {

        return payments;
      }

      return payments.filter(
        payment =>
          payment.paymentNumber
            ?.toLowerCase()
            .includes(query) ||

          payment.supplierName
            ?.toLowerCase()
            .includes(query) ||

          payment.purchaseOrderNumber
            ?.toLowerCase()
            .includes(query)
      );

    }, [
      payments,
      search
    ]);


  // ==========================================
  // SUMMARY
  // ==========================================

  const totalPaid =
    payments.reduce(
      (sum, payment) =>
        sum +
        Number(payment.amount || 0),
      0
    );


  const outstanding =
    payments.reduce(
      (sum, payment) =>
        sum +
        Number(
          payment.outstandingAmount || 0
        ),
      0
    );


  const uniquePOs =
    new Set(
      payments.map(
        payment =>
          payment.purchaseOrderId
      )
    ).size;


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (
      <div className="p-6">

        <div className="animate-pulse">

          <div className="h-8 w-64 rounded bg-gray-200 mb-6" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {[1, 2, 3].map(
              item => (
                <div
                  key={item}
                  className="h-28 rounded-xl bg-gray-200"
                />
              )
            )}

          </div>

        </div>

      </div>
    );
  }


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="p-6">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

        <div>

          <h1 className="text-2xl font-bold text-gray-900">
            Supplier Payments
          </h1>

          <p className="text-gray-500 mt-1">
            Track payments made to your suppliers
          </p>

        </div>


        <button
          onClick={openCreateModal}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          + Record Payment
        </button>

      </div>


      {/* ERROR */}

      {error && (

        <div className="mb-5 flex items-center justify-between rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-700">

          <span>{error}</span>

          <button
            onClick={() => setError("")}
            className="font-bold"
          >
            ×
          </button>

        </div>
      )}


      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

        <div className="rounded-xl bg-white border p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Total Paid
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {formatCurrency(totalPaid)}
          </h2>

          <p className="text-sm text-green-600 mt-2">
            Payments recorded
          </p>

        </div>


        <div className="rounded-xl bg-white border p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Outstanding
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {formatCurrency(outstanding)}
          </h2>

          <p className="text-sm text-orange-600 mt-2">
            Across recorded purchase orders
          </p>

        </div>


        <div className="rounded-xl bg-white border p-5 shadow-sm">

          <p className="text-sm text-gray-500">
            Purchase Orders Paid
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {uniquePOs}
          </h2>

          <p className="text-sm text-blue-600 mt-2">
            With payment activity
          </p>

        </div>

      </div>


      {/* SEARCH */}

      <div className="mb-5">

        <input
          type="text"
          value={search}
          onChange={
            e =>
              setSearch(
                e.target.value
              )
          }
          placeholder="Search payment, supplier or purchase order..."
          className="w-full md:w-96 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

      </div>


      {/* TABLE */}

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">

        {filteredPayments.length === 0 ? (

          <div className="p-12 text-center">

            <div className="text-4xl mb-3">
              💳
            </div>

            <h3 className="font-semibold text-gray-900">
              No supplier payments
            </h3>

            <p className="text-gray-500 mt-1">
              Record your first supplier payment to see it here.
            </p>

            <button
              onClick={openCreateModal}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700"
            >
              Record Payment
            </button>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-gray-50 border-b">

                <tr>

                  <th className="text-left px-5 py-4 text-sm font-semibold text-gray-600">
                    Payment
                  </th>

                  <th className="text-left px-5 py-4 text-sm font-semibold text-gray-600">
                    Supplier
                  </th>

                  <th className="text-left px-5 py-4 text-sm font-semibold text-gray-600">
                    Purchase Order
                  </th>

                  <th className="text-right px-5 py-4 text-sm font-semibold text-gray-600">
                    Amount
                  </th>

                  <th className="text-left px-5 py-4 text-sm font-semibold text-gray-600">
                    Method
                  </th>

                  <th className="text-left px-5 py-4 text-sm font-semibold text-gray-600">
                    Date
                  </th>

                  <th className="text-right px-5 py-4 text-sm font-semibold text-gray-600">
                    Outstanding
                  </th>

                </tr>

              </thead>


              <tbody className="divide-y">

                {filteredPayments.map(
                  payment => (

                    <tr
                      key={payment.id}
                      className="hover:bg-gray-50"
                    >

                      <td className="px-5 py-4">

                        <p className="font-medium text-gray-900">
                          {payment.paymentNumber}
                        </p>

                        {payment.referenceNumber && (

                          <p className="text-xs text-gray-500 mt-1">
                            Ref: {payment.referenceNumber}
                          </p>

                        )}

                      </td>


                      <td className="px-5 py-4">

                        <p className="font-medium">
                          {payment.supplierName}
                        </p>

                      </td>


                      <td className="px-5 py-4">

                        <p className="text-blue-600 font-medium">
                          {payment.purchaseOrderNumber}
                        </p>

                        <p className="text-xs text-gray-500">
                          Total:{" "}
                          {formatCurrency(
                            payment.purchaseOrderTotal
                          )}
                        </p>

                      </td>


                      <td className="px-5 py-4 text-right">

                        <span className="font-semibold text-green-600">
                          {formatCurrency(
                            payment.amount
                          )}
                        </span>

                      </td>


                      <td className="px-5 py-4">

                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                          {payment.paymentMethod
                            ?.replaceAll(
                              "_",
                              " "
                            )}
                        </span>

                      </td>


                      <td className="px-5 py-4 text-sm text-gray-600">
                        {payment.paymentDate}
                      </td>


                      <td className="px-5 py-4 text-right">

                        <span
                          className={
                            Number(
                              payment.outstandingAmount
                            ) === 0

                              ? "font-semibold text-green-600"

                              : "font-semibold text-orange-600"
                          }
                        >
                          {formatCurrency(
                            payment.outstandingAmount
                          )}
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* CREATE PAYMENT MODAL */}

      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between border-b px-6 py-5">

              <div>

                <h2 className="text-xl font-bold">
                  Record Supplier Payment
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Record a payment against a purchase order
                </p>

              </div>

              <button
                onClick={closeModal}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>

            </div>


            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5"
            >

              {/* PURCHASE ORDER */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Purchase Order *
                </label>

                <select
                  name="purchaseOrderId"
                  value={form.purchaseOrderId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-4 py-3"
                >

                  <option value="">
                    Select purchase order
                  </option>

                  {purchaseOrders
                    .filter(
                      po =>
                        po.status !==
                        "CANCELLED"
                    )
                    .map(po => (

                      <option
                        key={po.id}
                        value={po.id}
                      >
                        {po.purchaseOrderNumber}
                        {" — "}
                        {po.supplierName ||
                          po.supplier?.name ||
                          "Supplier"}
                        {" — "}
                        {formatCurrency(
                          po.grandTotal
                        )}
                      </option>

                    ))}

                </select>

              </div>


              {/* SELECTED PO INFO */}

              {selectedPO && (

                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                    <div>

                      <p className="text-xs text-gray-500">
                        Supplier
                      </p>

                      <p className="font-semibold">
                        {selectedPO.supplierName ||
                          selectedPO.supplier?.name}
                      </p>

                    </div>


                    <div>

                      <p className="text-xs text-gray-500">
                        PO Total
                      </p>

                      <p className="font-semibold">
                        {formatCurrency(
                          selectedPO.grandTotal
                        )}
                      </p>

                    </div>


                    <div>

                      <p className="text-xs text-gray-500">
                        Status
                      </p>

                      <p className="font-semibold">
                        {selectedPO.status}
                      </p>

                    </div>

                  </div>

                </div>

              )}


              {/* PAYMENT NUMBER */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Payment Number *
                </label>

                <input
                  type="text"
                  name="paymentNumber"
                  value={form.paymentNumber}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-4 py-3"
                />

              </div>


              {/* DATE + AMOUNT */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Payment Date *
                  </label>

                  <input
                    type="date"
                    name="paymentDate"
                    value={form.paymentDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border px-4 py-3"
                  />

                </div>


                <div>

                  <label className="block text-sm font-medium mb-2">
                    Amount *
                  </label>

                  <input
                    type="number"
                    name="amount"
                    value={form.amount}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                    className="w-full rounded-lg border px-4 py-3"
                    placeholder="0.00"
                  />

                </div>

              </div>


              {/* PAYMENT METHOD */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Payment Method *
                </label>

                <select
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-4 py-3"
                >

                  <option value="BANK_TRANSFER">
                    Bank Transfer
                  </option>

                  <option value="UPI">
                    UPI
                  </option>

                  <option value="CASH">
                    Cash
                  </option>

                  <option value="CARD">
                    Card
                  </option>

                  <option value="CHEQUE">
                    Cheque
                  </option>

                </select>

              </div>


              {/* REFERENCE */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Reference Number
                </label>

                <input
                  type="text"
                  name="referenceNumber"
                  value={form.referenceNumber}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-4 py-3"
                  placeholder="Transaction / cheque reference"
                />

              </div>


              {/* NOTES */}

              <div>

                <label className="block text-sm font-medium mb-2">
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  className="w-full rounded-lg border px-4 py-3"
                  placeholder="Optional notes"
                />

              </div>


              {/* ACTIONS */}

              <div className="flex justify-end gap-3 pt-3 border-t">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border px-5 py-2.5 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : "Record Payment"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}