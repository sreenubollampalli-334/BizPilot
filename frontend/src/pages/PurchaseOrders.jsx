import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getPurchaseOrders
} from "../api/purchaseOrderApi";

export default function PurchaseOrders() {

  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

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


  const loadOrders = async () => {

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
        await getPurchaseOrders(
          companyId
        );

      setOrders(data || []);

    } catch (err) {

      console.error(
        "Failed to load purchase orders:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load purchase orders"
      );

    } finally {

      setLoading(false);
    }
  };


  useEffect(() => {

    loadOrders();

  }, []);


  const formatCurrency = (value) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR"
      }
    ).format(value || 0);
  };


  const statusClass = (status) => {

    switch (status) {

      case "DRAFT":
        return "bg-gray-100 text-gray-700";

      case "CONFIRMED":
        return "bg-blue-100 text-blue-700";

      case "RECEIVED":
        return "bg-green-100 text-green-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };


  if (loading) {

    return (
      <div className="p-8">
        <p className="text-gray-500">
          Loading purchase orders...
        </p>
      </div>
    );
  }


  if (error) {

    return (
      <div className="p-8">

        <div className="rounded-xl bg-red-50 p-6">

          <p className="text-red-600 mb-4">
            {error}
          </p>

          <button
            onClick={loadOrders}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          >
            Try Again
          </button>

        </div>

      </div>
    );
  }


  return (
    <div className="p-8">

      {/* HEADER */}

      <div className="mb-8 flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            Purchase Orders
          </h1>

          <p className="mt-1 text-gray-500">
            Manage supplier purchases and inventory receiving.
          </p>

        </div>

        <button
          onClick={() =>
            navigate("/purchase-orders/new")
          }
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          + Create Purchase
        </button>

      </div>


      {/* EMPTY */}

      {orders.length === 0 ? (

        <div className="rounded-xl border bg-white p-12 text-center">

          <h2 className="text-xl font-semibold text-gray-800">
            No purchase orders
          </h2>

          <p className="mt-2 text-gray-500">
            Create your first purchase order.
          </p>

          <button
            onClick={() =>
              navigate("/purchase-orders/new")
            }
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            Create Purchase Order
          </button>

        </div>

      ) : (

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-gray-50">

                <tr>

                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    PO Number
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Supplier
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Order Date
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Total
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right text-sm font-semibold">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y">

                {orders.map((order) => (

                  <tr
                    key={order.id}
                    className="hover:bg-gray-50"
                  >

                    <td className="px-6 py-4 font-medium text-blue-600">
                      {order.purchaseOrderNumber}
                    </td>

                    <td className="px-6 py-4">

                      <div className="font-medium">
                        {order.supplierName}
                      </div>

                      <div className="text-sm text-gray-500">
                        {order.supplierEmail}
                      </div>

                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {order.orderDate}
                    </td>

                    <td className="px-6 py-4 font-medium">
                      {formatCurrency(
                        order.grandTotal
                      )}
                    </td>

                    <td className="px-6 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>

                    </td>

                    <td className="px-6 py-4 text-right">

                      <button
                        onClick={() =>
                          navigate(
                            `/purchase-orders/${order.id}`
                          )
                        }
                        className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                      >
                        View
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      )}

    </div>
  );
}