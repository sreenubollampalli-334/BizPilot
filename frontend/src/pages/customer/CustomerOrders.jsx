import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CustomerOrders() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {

    try {

      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError(
          "Your session has expired. Please login again."
        );
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/customer/orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setOrders(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {

      console.error(
        "Customer orders error:",
        err
      );

      if (err.response?.status === 401) {

        setError(
          "Your session has expired. Please login again."
        );

      } else if (err.response?.status === 403) {

        setError(
          "You do not have permission to view your orders."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load your orders."
        );
      }

    } finally {

      setLoading(false);

    }
  };

  // =========================================================
  // FORMAT CURRENCY
  // =========================================================

  const formatCurrency = (value) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(value || 0);

  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );

  };

  // =========================================================
  // ORDER STATUS
  // =========================================================

  const getStatusClasses = (status) => {

    switch (status) {

      case "CONFIRMED":
        return "bg-blue-50 text-blue-700";

      case "DELIVERED":
        return "bg-purple-50 text-purple-700";

      case "COMPLETED":
        return "bg-green-50 text-green-700";

      case "CANCELLED":
        return "bg-red-50 text-red-700";

      case "DRAFT":
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // =========================================================
  // PAYMENT STATUS
  // =========================================================

  const getPaymentClasses = (status) => {

    switch (status) {

      case "PAID":
        return "bg-green-50 text-green-700";

      case "PARTIALLY_PAID":
        return "bg-yellow-50 text-yellow-700";

      case "UNPAID":
      default:
        return "bg-red-50 text-red-700";
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <div className="
        flex
        min-h-[400px]
        items-center
        justify-center
      ">

        <div className="text-center">

          <div className="
            mx-auto
            h-10
            w-10
            animate-spin
            rounded-full
            border-4
            border-gray-200
            border-t-blue-600
          " />

          <p className="
            mt-4
            text-sm
            text-gray-500
          ">
            Loading your orders...
          </p>

        </div>

      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error) {

    return (
      <div className="
        rounded-2xl
        border
        border-red-200
        bg-red-50
        p-6
      ">

        <h2 className="
          text-lg
          font-semibold
          text-red-700
        ">
          Unable to load orders
        </h2>

        <p className="
          mt-2
          text-sm
          text-red-600
        ">
          {error}
        </p>

        <button
          onClick={fetchOrders}
          className="
            mt-4
            rounded-lg
            bg-red-600
            px-4
            py-2
            text-sm
            font-medium
            text-white
            hover:bg-red-700
          "
        >
          Try Again
        </button>

      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <div>

        <p className="
          text-sm
          font-medium
          text-blue-600
        ">
          Customer Portal
        </p>

        <div className="
          mt-1
          flex
          flex-col
          justify-between
          gap-3
          sm:flex-row
          sm:items-center
        ">

          <div>

            <h1 className="
              text-3xl
              font-bold
              tracking-tight
              text-gray-900
            ">
              My Orders
            </h1>

            <p className="
              mt-2
              text-gray-500
            ">
              View and track all your orders.
            </p>

          </div>

          <div className="
            rounded-xl
            bg-blue-50
            px-4
            py-2
            text-sm
            font-medium
            text-blue-700
          ">
            {orders.length}{" "}
            {orders.length === 1
              ? "Order"
              : "Orders"}
          </div>

        </div>

      </div>


      {/* =====================================================
          EMPTY STATE
      ===================================================== */}

      {orders.length === 0 ? (

        <div className="
          rounded-2xl
          border
          bg-white
          px-6
          py-16
          text-center
          shadow-sm
        ">

          <div className="text-5xl">
            🛒
          </div>

          <h2 className="
            mt-4
            text-xl
            font-semibold
            text-gray-900
          ">
            No orders yet
          </h2>

          <p className="
            mx-auto
            mt-2
            max-w-md
            text-sm
            text-gray-500
          ">
            You don't have any orders yet.
            Your orders will appear here once
            they are created.
          </p>

          <Link
            to="/customer/dashboard"
            className="
              mt-6
              inline-flex
              rounded-xl
              bg-blue-600
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              shadow-sm
              hover:bg-blue-700
            "
          >
            Back to Dashboard
          </Link>

        </div>

      ) : (

        <>

          {/* =================================================
              DESKTOP TABLE
          ================================================= */}

          <div className="
            hidden
            overflow-hidden
            rounded-2xl
            border
            bg-white
            shadow-sm
            md:block
          ">

            <div className="
              overflow-x-auto
            ">

              <table className="
                min-w-full
                divide-y
                divide-gray-200
              ">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="
                      px-6
                      py-4
                      text-left
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">
                      Order
                    </th>

                    <th className="
                      px-6
                      py-4
                      text-left
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">
                      Date
                    </th>

                    <th className="
                      px-6
                      py-4
                      text-left
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">
                      Items
                    </th>

                    <th className="
                      px-6
                      py-4
                      text-left
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">
                      Status
                    </th>

                    <th className="
                      px-6
                      py-4
                      text-left
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">
                      Payment
                    </th>

                    <th className="
                      px-6
                      py-4
                      text-right
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-gray-500
                    ">
                      Total
                    </th>

                  </tr>

                </thead>

                <tbody className="
                  divide-y
                  divide-gray-100
                ">

                  {orders.map((order) => (

                    <tr
                      key={order.id}
                      className="
                        transition
                        hover:bg-gray-50
                      "
                    >

                      {/* ORDER */}

                      <td className="px-6 py-5">

                        <Link
                          to={`/customer/orders/${order.id}`}
                          className="
                            font-semibold
                            text-blue-600
                            hover:text-blue-800
                            hover:underline
                          "
                        >
                          {order.orderNumber}
                        </Link>

                        <p className="
                          mt-1
                          text-xs
                          text-gray-400
                        ">
                          #{order.id}
                        </p>

                      </td>

                      {/* DATE */}

                      <td className="
                        whitespace-nowrap
                        px-6
                        py-5
                        text-sm
                        text-gray-600
                      ">
                        {formatDate(
                          order.orderDate
                        )}
                      </td>

                      {/* ITEMS */}

                      <td className="
                        px-6
                        py-5
                        text-sm
                        text-gray-600
                      ">
                        {order.items?.length || 0}
                      </td>

                      {/* STATUS */}

                      <td className="px-6 py-5">

                        <span className={`
                          inline-flex
                          rounded-full
                          px-3
                          py-1
                          text-xs
                          font-semibold
                          ${getStatusClasses(
                            order.status
                          )}
                        `}>
                          {order.status}
                        </span>

                      </td>

                      {/* PAYMENT */}

                      <td className="px-6 py-5">

                        <span className={`
                          inline-flex
                          rounded-full
                          px-3
                          py-1
                          text-xs
                          font-semibold
                          ${getPaymentClasses(
                            order.paymentStatus
                          )}
                        `}>
                          {order.paymentStatus}
                        </span>

                      </td>

                      {/* TOTAL */}

                      <td className="
                        whitespace-nowrap
                        px-6
                        py-5
                        text-right
                        text-sm
                        font-bold
                        text-gray-900
                      ">
                        {formatCurrency(
                          order.grandTotal
                        )}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>


          {/* =================================================
              MOBILE CARDS
          ================================================= */}

          <div className="
            space-y-4
            md:hidden
          ">

            {orders.map((order) => (

              <div
                key={order.id}
                className="
                  rounded-2xl
                  border
                  bg-white
                  p-5
                  shadow-sm
                "
              >

                <div className="
                  flex
                  items-start
                  justify-between
                  gap-4
                ">

                  <div>

                    <Link
                      to={`/customer/orders/${order.id}`}
                      className="
                        font-bold
                        text-blue-600
                        hover:text-blue-800
                      "
                    >
                      {order.orderNumber}
                    </Link>

                    <p className="
                      mt-1
                      text-xs
                      text-gray-400
                    ">
                      {formatDate(
                        order.orderDate
                      )}
                    </p>

                  </div>

                  <p className="
                    text-lg
                    font-bold
                    text-gray-900
                  ">
                    {formatCurrency(
                      order.grandTotal
                    )}
                  </p>

                </div>

                <div className="
                  mt-4
                  flex
                  flex-wrap
                  gap-2
                ">

                  <span className={`
                    rounded-full
                    px-3
                    py-1
                    text-xs
                    font-semibold
                    ${getStatusClasses(
                      order.status
                    )}
                  `}>
                    {order.status}
                  </span>

                  <span className={`
                    rounded-full
                    px-3
                    py-1
                    text-xs
                    font-semibold
                    ${getPaymentClasses(
                      order.paymentStatus
                    )}
                  `}>
                    {order.paymentStatus}
                  </span>

                </div>

                <div className="
                  mt-4
                  flex
                  items-center
                  justify-between
                  border-t
                  pt-4
                  text-sm
                  text-gray-500
                ">

                  <span>
                    {order.items?.length || 0}
                    {" "}
                    {order.items?.length === 1
                      ? "item"
                      : "items"}
                  </span>

                  <Link
                    to={`/customer/orders/${order.id}`}
                    className="
                      font-medium
                      text-blue-600
                      hover:text-blue-800
                    "
                  >
                    View Details →
                  </Link>

                </div>

              </div>

            ))}

          </div>

        </>

      )}

    </div>
  );
}