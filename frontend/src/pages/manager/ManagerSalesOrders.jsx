import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function ManagerSalesOrders() {

  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);

  const [selectedStatus, setSelectedStatus] =
    useState("ALL");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ==========================================
  // FETCH SALES ORDERS
  // ==========================================

  const fetchOrders = async () => {

    try {

      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };


      // ========================================
      // SUMMARY
      // ========================================

      const summaryResponse =
        await axios.get(
          `${API_URL}/api/manager/sales-orders/summary`,
          config
        );

      setSummary(
        summaryResponse.data
      );


      // ========================================
      // ORDERS
      // ========================================

      let url =
        `${API_URL}/api/manager/sales-orders`;

      if (selectedStatus !== "ALL") {

        url =
          `${API_URL}/api/manager/sales-orders/status/${selectedStatus}`;

      }


      const ordersResponse =
        await axios.get(
          url,
          config
        );

      setOrders(
        ordersResponse.data || []
      );

    } catch (err) {

      console.error(
        "Sales orders error:",
        err
      );

      if (
        err.response?.status === 403
      ) {

        setError(
          "You do not have permission to access sales orders."
        );

      } else {

        setError(
          "Unable to load sales orders."
        );
      }

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

    fetchOrders();

  }, [selectedStatus]);


  // ==========================================
  // CURRENCY
  // ==========================================

  const formatCurrency = (amount) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(amount || 0);

  };


  // ==========================================
  // STATUS LABEL
  // ==========================================

  const formatStatus = (status) => {

    if (!status) {
      return "Unknown";
    }

    return status
      .toLowerCase()
      .replace(
        /_/g,
        " "
      )
      .replace(
        /\b\w/g,
        (char) =>
          char.toUpperCase()
      );
  };


  // ==========================================
  // STATUS STYLE
  // ==========================================

  const getStatusClass = (status) => {

    switch (status) {

      case "DRAFT":
        return "bg-gray-100 text-gray-700";

      case "CONFIRMED":
        return "bg-blue-50 text-blue-700";

      case "DELIVERED":
        return "bg-purple-50 text-purple-700";

      case "COMPLETED":
        return "bg-green-50 text-green-700";

      case "CANCELLED":
        return "bg-red-50 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };


  // ==========================================
  // SUMMARY CARDS
  // ==========================================

  const summaryCards = useMemo(() => [

    {
      title: "Total Orders",
      value: summary?.total || 0,
      icon: "🛒",
      color: "blue"
    },

    {
      title: "Draft",
      value: summary?.draft || 0,
      icon: "📝",
      color: "gray"
    },

    {
      title: "Confirmed",
      value: summary?.confirmed || 0,
      icon: "✅",
      color: "blue"
    },

    {
      title: "Delivered",
      value: summary?.delivered || 0,
      icon: "🚚",
      color: "purple"
    },

    {
      title: "Completed",
      value: summary?.completed || 0,
      icon: "🎉",
      color: "green"
    },

    {
      title: "Cancelled",
      value: summary?.cancelled || 0,
      icon: "❌",
      color: "red"
    }

  ], [summary]);


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="
        flex
        min-h-[70vh]
        items-center
        justify-center
      ">

        <div className="text-center">

          <div className="
            mx-auto
            mb-4
            h-10
            w-10
            animate-spin
            rounded-full
            border-4
            border-blue-200
            border-t-blue-600
          " />

          <p className="
            text-gray-500
          ">
            Loading sales orders...
          </p>

        </div>

      </div>

    );
  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error) {

    return (

      <div className="
        flex
        min-h-[70vh]
        items-center
        justify-center
      ">

        <div className="
          max-w-md
          rounded-2xl
          border
          border-red-200
          bg-red-50
          p-8
          text-center
        ">

          <div className="
            mb-3
            text-4xl
          ">
            ⚠️
          </div>

          <h2 className="
            mb-2
            text-xl
            font-semibold
            text-red-700
          ">
            Unable to Load Sales Orders
          </h2>

          <p className="
            mb-5
            text-red-600
          ">
            {error}
          </p>

          <button
            onClick={fetchOrders}
            className="
              rounded-lg
              bg-red-600
              px-5
              py-2.5
              font-medium
              text-white
              hover:bg-red-700
            "
          >
            Try Again
          </button>

        </div>

      </div>

    );
  }


  return (

    <div className="
      space-y-8
    ">


      {/* =====================================
          HEADER
      ===================================== */}

      <div>

        <p className="
          text-sm
          font-medium
          text-blue-600
        ">
          Manager Portal
        </p>

        <h1 className="
          mt-1
          text-3xl
          font-bold
          text-gray-900
        ">
          Sales Orders
        </h1>

        <p className="
          mt-2
          text-gray-500
        ">
          Monitor customer orders and their
          current fulfillment status.
        </p>

      </div>


      {/* =====================================
          SUMMARY
      ===================================== */}

      <div className="
        grid
        grid-cols-1
        gap-5
        sm:grid-cols-2
        lg:grid-cols-3
        xl:grid-cols-6
      ">

        {summaryCards.map(
          (card) => (

            <div
              key={card.title}
              className="
                rounded-2xl
                border
                border-gray-100
                bg-white
                p-5
                shadow-sm
                transition
                hover:-translate-y-1
                hover:shadow-md
              "
            >

              <div className="
                mb-4
                flex
                items-center
                justify-between
              ">

                <div className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-gray-50
                  text-xl
                ">
                  {card.icon}
                </div>

              </div>

              <p className="
                text-sm
                font-medium
                text-gray-500
              ">
                {card.title}
              </p>

              <p className="
                mt-1
                text-2xl
                font-bold
                text-gray-900
              ">
                {card.value}
              </p>

            </div>

          )
        )}

      </div>


      {/* =====================================
          FILTER
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-gray-100
        bg-white
        p-5
        shadow-sm
      ">

        <div className="
          flex
          flex-col
          gap-4
          lg:flex-row
          lg:items-center
          lg:justify-between
        ">

          <div>

            <h2 className="
              text-lg
              font-semibold
              text-gray-900
            ">
              Order Management
            </h2>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              Filter orders by their current status.
            </p>

          </div>


          <div className="
            flex
            flex-wrap
            gap-2
          ">

            {[
              "ALL",
              "DRAFT",
              "CONFIRMED",
              "DELIVERED",
              "COMPLETED",
              "CANCELLED"
            ].map(
              (status) => (

                <button
                  key={status}
                  onClick={() =>
                    setSelectedStatus(
                      status
                    )
                  }
                  className={`
                    rounded-lg
                    px-4
                    py-2
                    text-sm
                    font-medium
                    transition

                    ${
                      selectedStatus === status
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }
                  `}
                >
                  {status === "ALL"
                    ? "All"
                    : formatStatus(status)}
                </button>

              )
            )}

          </div>

        </div>

      </div>


      {/* =====================================
          TABLE
      ===================================== */}

      <div className="
        overflow-hidden
        rounded-2xl
        border
        border-gray-100
        bg-white
        shadow-sm
      ">

        <div className="
          border-b
          border-gray-100
          px-6
          py-5
        ">

          <h2 className="
            text-lg
            font-semibold
            text-gray-900
          ">
            Sales Order List
          </h2>

          <p className="
            mt-1
            text-sm
            text-gray-500
          ">
            {orders.length} order
            {orders.length !== 1
              ? "s"
              : ""}
            found
          </p>

        </div>


        {orders.length === 0 ? (

          <div className="
            px-6
            py-16
            text-center
          ">

            <div className="
              mb-3
              text-5xl
            ">
              🛒
            </div>

            <h3 className="
              text-lg
              font-semibold
              text-gray-800
            ">
              No sales orders found
            </h3>

            <p className="
              mt-1
              text-sm
              text-gray-500
            ">
              There are no orders with the
              selected status.
            </p>

          </div>

        ) : (

          <div className="
            overflow-x-auto
          ">

            <table className="
              w-full
              min-w-[900px]
            ">

              <thead>

                <tr className="
                  border-b
                  border-gray-100
                  bg-gray-50
                  text-left
                ">

                  <th className="
                    px-6
                    py-4
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Order
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Customer
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Order Date
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Total
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Status
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wide
                    text-gray-500
                  ">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {orders.map(
                  (order) => (

                    <tr
                      key={order.id}
                      className="
                        border-b
                        border-gray-50
                        last:border-0
                        transition
                        hover:bg-gray-50
                      "
                    >

                      {/* ORDER */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <p className="
                          font-semibold
                          text-gray-900
                        ">
                          {order.orderNumber}
                        </p>

                        <p className="
                          mt-1
                          text-xs
                          text-gray-400
                        ">
                          ID #{order.id}
                        </p>

                      </td>


                      {/* CUSTOMER */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <p className="
                          text-sm
                          font-medium
                          text-gray-700
                        ">
                          {order.customerName}
                        </p>

                      </td>


                      {/* DATE */}

                      <td className="
                        px-6
                        py-4
                        text-sm
                        text-gray-600
                      ">

                        {order.orderDate || "—"}

                      </td>


                      {/* TOTAL */}

                      <td className="
                        px-6
                        py-4
                        text-sm
                        font-semibold
                        text-gray-900
                      ">

                        {formatCurrency(
                          order.grandTotal
                        )}

                      </td>


                      {/* STATUS */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <span
                          className={`
                            inline-flex
                            rounded-full
                            px-3
                            py-1
                            text-xs
                            font-semibold
                            ${getStatusClass(
                              order.status
                            )}
                          `}
                        >
                          {formatStatus(
                            order.status
                          )}
                        </span>

                      </td>


                      {/* ACTION */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <button
                          onClick={() =>
                            navigate(
                              `/sales-orders/${order.id}`
                            )
                          }
                          className="
                            rounded-lg
                            border
                            border-gray-200
                            px-3
                            py-2
                            text-sm
                            font-medium
                            text-gray-700
                            transition
                            hover:border-blue-200
                            hover:bg-blue-50
                            hover:text-blue-600
                          "
                        >
                          View
                        </button>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =====================================
          INFORMATION
      ===================================== */}

      <div className="
        rounded-2xl
        border
        border-blue-100
        bg-blue-50
        p-5
      ">

        <div className="
          flex
          gap-3
        ">

          <div className="
            text-xl
          ">
            ℹ️
          </div>

          <div>

            <p className="
              font-medium
              text-blue-800
            ">
              Sales Order Workflow
            </p>

            <p className="
              mt-1
              text-sm
              leading-6
              text-blue-700
            ">
              Orders currently display their
              existing status. Status transitions
              will be added next with validation
              for Draft → Confirmed → Delivered
              → Completed.
            </p>

          </div>

        </div>

      </div>

    </div>

  );
}