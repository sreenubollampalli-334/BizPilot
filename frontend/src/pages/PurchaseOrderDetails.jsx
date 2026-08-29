import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getPurchaseOrder,
  confirmPurchaseOrder,
  receivePurchaseOrder,
  cancelPurchaseOrder
} from "../api/purchaseOrderApi";

export default function PurchaseOrderDetails() {

  const navigate = useNavigate();

  const { purchaseOrderId } = useParams();

  const [order, setOrder] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  const getCompanyId = () => {

    const user =
      JSON.parse(
        localStorage.getItem("user") || "null"
      );

    return (
      user?.companyId ||
      localStorage.getItem("companyId")
    );
  };


  const loadOrder = async () => {

    try {

      setLoading(true);

      setError("");

      const companyId =
        getCompanyId();

      if (!companyId) {

        throw new Error(
          "Company information not found"
        );
      }


      const data =
        await getPurchaseOrder(
          companyId,
          purchaseOrderId
        );


      setOrder(data);

    } catch (err) {

      console.error(
        "Failed to load purchase order:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load purchase order"
      );

    } finally {

      setLoading(false);
    }
  };


  useEffect(() => {

    loadOrder();

  }, [purchaseOrderId]);


  const executeAction = async (
    action
  ) => {

    try {

      setActionLoading(true);

      setError("");

      const companyId =
        getCompanyId();


      let response;


      if (action === "confirm") {

        response =
          await confirmPurchaseOrder(
            companyId,
            purchaseOrderId
          );

      } else if (action === "receive") {

        const confirmed =
          window.confirm(
            "Receive this purchase order? Product stock will be increased."
          );

        if (!confirmed) {
          return;
        }

        response =
          await receivePurchaseOrder(
            companyId,
            purchaseOrderId
          );

      } else if (action === "cancel") {

        const confirmed =
          window.confirm(
            "Cancel this purchase order?"
          );

        if (!confirmed) {
          return;
        }

        response =
          await cancelPurchaseOrder(
            companyId,
            purchaseOrderId
          );
      }


      setOrder(response);

    } catch (err) {

      console.error(
        "Purchase order action failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to perform action"
      );

    } finally {

      setActionLoading(false);
    }
  };


  const formatCurrency = (value) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR"
      }
    ).format(value || 0);
  };


  if (loading) {

    return (
      <div className="p-8">
        Loading purchase order...
      </div>
    );
  }


  if (error && !order) {

    return (
      <div className="p-8">

        <div className="rounded-xl bg-red-50 p-6">

          <p className="mb-4 text-red-600">
            {error}
          </p>

          <button
            onClick={loadOrder}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          >
            Try Again
          </button>

        </div>

      </div>
    );
  }


  if (!order) {
    return null;
  }


  return (
    <div className="p-8">

      {/* HEADER */}

      <div className="mb-8">

        <button
          onClick={() =>
            navigate("/purchase-orders")
          }
          className="mb-4 text-sm text-blue-600"
        >
          ← Back to Purchase Orders
        </button>


        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="text-3xl font-bold">
              {order.purchaseOrderNumber}
            </h1>

            <p className="mt-1 text-gray-500">
              Purchase Order
            </p>

          </div>


          <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold">
            {order.status}
          </span>

        </div>

      </div>


      {error && (

        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>

      )}


      {/* ACTIONS */}

      <div className="mb-6 flex flex-wrap gap-3">

        {order.status === "DRAFT" && (

          <button
            disabled={actionLoading}
            onClick={() =>
              executeAction("confirm")
            }
            className="rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
          >
            {actionLoading
              ? "Processing..."
              : "Confirm Purchase"}
          </button>

        )}


        {order.status === "CONFIRMED" && (

          <button
            disabled={actionLoading}
            onClick={() =>
              executeAction("receive")
            }
            className="rounded-lg bg-green-600 px-5 py-3 text-white disabled:opacity-50"
          >
            {actionLoading
              ? "Receiving..."
              : "Receive Purchase"}
          </button>

        )}


        {(
          order.status === "DRAFT" ||
          order.status === "CONFIRMED"
        ) && (

          <button
            disabled={actionLoading}
            onClick={() =>
              executeAction("cancel")
            }
            className="rounded-lg bg-red-50 px-5 py-3 text-red-600 disabled:opacity-50"
          >
            Cancel Purchase
          </button>

        )}

      </div>


      {/* SUPPLIER */}

      <div className="mb-6 rounded-xl border bg-white p-6">

        <h2 className="mb-5 text-xl font-semibold">
          Supplier Information
        </h2>

        <div className="grid gap-5 md:grid-cols-3">

          <div>

            <p className="text-sm text-gray-500">
              Supplier
            </p>

            <p className="mt-1 font-semibold">
              {order.supplierName}
            </p>

          </div>


          <div>

            <p className="text-sm text-gray-500">
              Email
            </p>

            <p className="mt-1">
              {order.supplierEmail || "-"}
            </p>

          </div>


          <div>

            <p className="text-sm text-gray-500">
              Order Date
            </p>

            <p className="mt-1">
              {order.orderDate}
            </p>

          </div>


          <div>

            <p className="text-sm text-gray-500">
              Expected Delivery
            </p>

            <p className="mt-1">
              {order.expectedDeliveryDate || "-"}
            </p>

          </div>

        </div>

      </div>


      {/* ITEMS */}

      <div className="mb-6 overflow-hidden rounded-xl border bg-white">

        <div className="border-b p-6">

          <h2 className="text-xl font-semibold">
            Purchase Items
          </h2>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full">

            <thead className="bg-gray-50">

              <tr>

                <th className="px-6 py-4 text-left">
                  Product
                </th>

                <th className="px-6 py-4 text-right">
                  Quantity
                </th>

                <th className="px-6 py-4 text-right">
                  Unit Price
                </th>

                <th className="px-6 py-4 text-right">
                  Tax
                </th>

                <th className="px-6 py-4 text-right">
                  Total
                </th>

              </tr>

            </thead>


            <tbody className="divide-y">

              {order.items?.map(
                (item) => (

                  <tr key={item.id}>

                    <td className="px-6 py-4">

                      <div className="font-medium">
                        {item.productName}
                      </div>

                      <div className="text-sm text-gray-500">
                        {item.sku}
                      </div>

                    </td>


                    <td className="px-6 py-4 text-right">
                      {item.quantity} {item.unit}
                    </td>


                    <td className="px-6 py-4 text-right">
                      {formatCurrency(
                        item.unitPrice
                      )}
                    </td>


                    <td className="px-6 py-4 text-right">
                      {formatCurrency(
                        item.taxAmount
                      )}
                    </td>


                    <td className="px-6 py-4 text-right font-semibold">
                      {formatCurrency(
                        item.lineTotal
                      )}
                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* TOTAL */}

      <div className="mb-6 flex justify-end">

        <div className="w-full max-w-md rounded-xl border bg-white p-6">

          <div className="space-y-4">

            <div className="flex justify-between">

              <span>
                Subtotal
              </span>

              <span>
                {formatCurrency(
                  order.subtotal
                )}
              </span>

            </div>


            <div className="flex justify-between">

              <span>
                Discount
              </span>

              <span>
                -{" "}
                {formatCurrency(
                  order.discountAmount
                )}
              </span>

            </div>


            <div className="flex justify-between">

              <span>
                Tax
              </span>

              <span>
                {formatCurrency(
                  order.taxAmount
                )}
              </span>

            </div>


            <div className="border-t pt-4">

              <div className="flex justify-between text-xl font-bold">

                <span>
                  Grand Total
                </span>

                <span>
                  {formatCurrency(
                    order.grandTotal
                  )}
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* NOTES */}

      {order.notes && (

        <div className="rounded-xl border bg-white p-6">

          <h2 className="mb-2 font-semibold">
            Notes
          </h2>

          <p className="text-gray-600">
            {order.notes}
          </p>

        </div>

      )}

    </div>
  );
}