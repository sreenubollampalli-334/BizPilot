import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CustomerOrderDetails() {

  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // FETCH ORDER
  // =========================================================

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {

    try {

      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError(
          "Your session has expired. Please login again."
        );
        setLoading(false);
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/customer/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setOrder(response.data);

    } catch (err) {

      console.error(
        "Customer order details error:",
        err
      );

      if (err.response?.status === 401) {

        setError(
          "Your session has expired. Please login again."
        );

      } else if (err.response?.status === 403) {

        setError(
          "You do not have permission to view this order."
        );

      } else if (err.response?.status === 404) {

        setError(
          "Order not found."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load order details."
        );
      }

    } finally {

      setLoading(false);

    }
  };

  // =========================================================
  // CURRENCY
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
  // DATE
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
  // STATUS COLORS
  // =========================================================

  const getStatusClasses = (status) => {

    switch (status) {

      case "CONFIRMED":
        return "bg-blue-50 text-blue-700 border-blue-100";

      case "DELIVERED":
        return "bg-purple-50 text-purple-700 border-purple-100";

      case "COMPLETED":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "CANCELLED":
        return "bg-red-50 text-red-700 border-red-100";

      case "DRAFT":
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  // =========================================================
  // PAYMENT COLORS
  // =========================================================

  const getPaymentClasses = (status) => {

    switch (status) {

      case "PAID":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "PARTIALLY_PAID":
        return "bg-yellow-50 text-yellow-700 border-yellow-100";

      case "UNPAID":
      default:
        return "bg-red-50 text-red-700 border-red-100";
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <div className="
        flex
        min-h-[500px]
        items-center
        justify-center
      ">

        <div className="text-center">

          <div className="
            mx-auto
            h-11
            w-11
            animate-spin
            rounded-full
            border-4
            border-slate-200
            border-t-blue-600
          " />

          <p className="
            mt-4
            text-sm
            font-medium
            text-slate-500
          ">
            Loading order details...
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
        mx-auto
        max-w-3xl
        py-10
      ">

        <div className="
          rounded-2xl
          border
          border-red-200
          bg-red-50
          p-6
        ">

          <div className="
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-xl
            bg-red-100
            text-xl
          ">
            !
          </div>

          <h2 className="
            mt-4
            text-lg
            font-bold
            text-red-800
          ">
            Unable to load order
          </h2>

          <p className="
            mt-2
            text-sm
            text-red-600
          ">
            {error}
          </p>

          <div className="
            mt-5
            flex
            flex-wrap
            gap-3
          ">

            <button
              onClick={fetchOrder}
              className="
                rounded-xl
                bg-red-600
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                hover:bg-red-700
              "
            >
              Try Again
            </button>

            <button
              onClick={() =>
                navigate("/customer/orders")
              }
              className="
                rounded-xl
                border
                border-slate-200
                bg-white
                px-4
                py-2.5
                text-sm
                font-semibold
                text-slate-700
                hover:bg-slate-50
              "
            >
              Back to Orders
            </button>

          </div>

        </div>

      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (

    <div className="mx-auto max-w-7xl space-y-6">

      {/* =====================================================
          BREADCRUMB
      ===================================================== */}

      <div className="
        flex
        flex-wrap
        items-center
        gap-2
        text-sm
      ">

        <Link
          to="/customer/dashboard"
          className="
            text-slate-400
            hover:text-blue-600
          "
        >
          Dashboard
        </Link>

        <span className="text-slate-300">
          /
        </span>

        <Link
          to="/customer/orders"
          className="
            text-slate-400
            hover:text-blue-600
          "
        >
          My Orders
        </Link>

        <span className="text-slate-300">
          /
        </span>

        <span className="
          font-medium
          text-slate-700
        ">
          {order.orderNumber}
        </span>

      </div>


      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="
        rounded-3xl
        border
        border-blue-100
        bg-gradient-to-br
        from-blue-600
        via-blue-600
        to-indigo-700
        p-6
        text-white
        shadow-xl
        shadow-blue-500/10
        lg:p-8
      ">

        <div className="
          flex
          flex-col
          gap-6
          lg:flex-row
          lg:items-center
          lg:justify-between
        ">

          <div>

            <div className="
              flex
              items-center
              gap-2
            ">

              <span className="
                rounded-lg
                bg-white/10
                px-3
                py-1
                text-xs
                font-semibold
                uppercase
                tracking-wider
                text-blue-100
              ">
                Sales Order
              </span>

            </div>

            <h1 className="
              mt-3
              text-3xl
              font-black
              tracking-tight
              lg:text-4xl
            ">
              {order.orderNumber}
            </h1>

            <p className="
              mt-2
              text-sm
              text-blue-100
            ">
              Placed on {formatDate(order.orderDate)}
            </p>

          </div>


          <div className="
            flex
            flex-wrap
            gap-2
          ">

            <span className={`
              rounded-full
              border
              px-4
              py-2
              text-xs
              font-bold
              ${getStatusClasses(order.status)}
            `}>
              {order.status}
            </span>

            <span className={`
              rounded-full
              border
              px-4
              py-2
              text-xs
              font-bold
              ${getPaymentClasses(order.paymentStatus)}
            `}>
              {order.paymentStatus}
            </span>

          </div>

        </div>

      </div>


      {/* =====================================================
          ORDER SUMMARY
      ===================================================== */}

      <div className="
        grid
        gap-4
        sm:grid-cols-2
        lg:grid-cols-4
      ">

        {/* CUSTOMER */}

        <div className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-bold
            uppercase
            tracking-wider
            text-slate-400
          ">
            Customer
          </p>

          <p className="
            mt-3
            truncate
            text-lg
            font-bold
            text-slate-900
          ">
            {order.customerName}
          </p>

          <p className="
            mt-1
            text-xs
            text-slate-400
          ">
            Customer #{order.customerId}
          </p>

        </div>


        {/* ORDER DATE */}

        <div className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-bold
            uppercase
            tracking-wider
            text-slate-400
          ">
            Order Date
          </p>

          <p className="
            mt-3
            text-lg
            font-bold
            text-slate-900
          ">
            {formatDate(order.orderDate)}
          </p>

          <p className="
            mt-1
            text-xs
            text-slate-400
          ">
            Order #{order.id}
          </p>

        </div>


        {/* ITEMS */}

        <div className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-bold
            uppercase
            tracking-wider
            text-slate-400
          ">
            Items
          </p>

          <p className="
            mt-3
            text-lg
            font-bold
            text-slate-900
          ">
            {order.items?.length || 0}
          </p>

          <p className="
            mt-1
            text-xs
            text-slate-400
          ">
            Products in this order
          </p>

        </div>


        {/* TOTAL */}

        <div className="
          rounded-2xl
          border
          border-blue-100
          bg-blue-50
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-bold
            uppercase
            tracking-wider
            text-blue-500
          ">
            Grand Total
          </p>

          <p className="
            mt-3
            text-xl
            font-black
            text-blue-700
          ">
            {formatCurrency(
              order.grandTotal
            )}
          </p>

          <p className="
            mt-1
            text-xs
            text-blue-400
          ">
            Total order value
          </p>

        </div>

      </div>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <div className="
        grid
        gap-6
        lg:grid-cols-[1fr_360px]
      ">


        {/* ===================================================
            ITEMS
        =================================================== */}

        <div className="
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
            px-6
            py-5
          ">

            <div>

              <h2 className="
                text-lg
                font-bold
                text-slate-900
              ">
                Order Items
              </h2>

              <p className="
                mt-1
                text-xs
                text-slate-400
              ">
                Products included in this order
              </p>

            </div>

            <div className="
              rounded-xl
              bg-slate-100
              px-3
              py-1.5
              text-xs
              font-semibold
              text-slate-600
            ">
              {order.items?.length || 0} items
            </div>

          </div>


          {/* DESKTOP TABLE */}

          <div className="
            hidden
            overflow-x-auto
            md:block
          ">

            <table className="
              min-w-full
            ">

              <thead className="
                border-b
                border-slate-100
                bg-slate-50
              ">

                <tr>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Product
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-center
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Qty
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-right
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Unit Price
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-right
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Tax
                  </th>

                  <th className="
                    px-6
                    py-4
                    text-right
                    text-xs
                    font-bold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">
                    Total
                  </th>

                </tr>

              </thead>


              <tbody className="
                divide-y
                divide-slate-100
              ">

                {order.items?.map((item) => (

                  <tr
                    key={item.id}
                    className="
                      transition
                      hover:bg-slate-50
                    "
                  >

                    {/* PRODUCT */}

                    <td className="
                      px-6
                      py-5
                    ">

                      <div className="
                        flex
                        items-center
                        gap-3
                      ">

                        <div className="
                          flex
                          h-11
                          w-11
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          bg-blue-50
                          text-lg
                        ">
                          📦
                        </div>

                        <div>

                          <p className="
                            font-semibold
                            text-slate-900
                          ">
                            {item.productName}
                          </p>

                          <p className="
                            mt-1
                            text-xs
                            text-slate-400
                          ">
                            Product #{item.productId}
                          </p>

                        </div>

                      </div>

                    </td>


                    {/* QUANTITY */}

                    <td className="
                      px-6
                      py-5
                      text-center
                    ">

                      <span className="
                        inline-flex
                        min-w-10
                        justify-center
                        rounded-lg
                        bg-slate-100
                        px-2
                        py-1.5
                        text-sm
                        font-bold
                        text-slate-700
                      ">
                        {item.quantity}
                      </span>

                    </td>


                    {/* UNIT PRICE */}

                    <td className="
                      whitespace-nowrap
                      px-6
                      py-5
                      text-right
                      text-sm
                      font-medium
                      text-slate-700
                    ">
                      {formatCurrency(
                        item.unitPrice
                      )}
                    </td>


                    {/* TAX */}

                    <td className="
                      px-6
                      py-5
                      text-right
                    ">

                      <p className="
                        text-sm
                        font-semibold
                        text-slate-700
                      ">
                        {formatCurrency(
                          item.taxAmount
                        )}
                      </p>

                      <p className="
                        mt-1
                        text-xs
                        text-slate-400
                      ">
                        {item.taxRate ?? 0}%
                      </p>

                    </td>


                    {/* TOTAL */}

                    <td className="
                      whitespace-nowrap
                      px-6
                      py-5
                      text-right
                      text-sm
                      font-bold
                      text-slate-900
                    ">
                      {formatCurrency(
                        item.totalAmount
                      )}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>


          {/* MOBILE ITEMS */}

          <div className="
            divide-y
            divide-slate-100
            md:hidden
          ">

            {order.items?.map((item) => (

              <div
                key={item.id}
                className="p-5"
              >

                <div className="
                  flex
                  items-start
                  justify-between
                  gap-4
                ">

                  <div className="
                    flex
                    min-w-0
                    items-center
                    gap-3
                  ">

                    <div className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-blue-50
                    ">
                      📦
                    </div>

                    <div className="min-w-0">

                      <p className="
                        truncate
                        font-semibold
                        text-slate-900
                      ">
                        {item.productName}
                      </p>

                      <p className="
                        mt-1
                        text-xs
                        text-slate-400
                      ">
                        Product #{item.productId}
                      </p>

                    </div>

                  </div>

                  <p className="
                    whitespace-nowrap
                    font-bold
                    text-slate-900
                  ">
                    {formatCurrency(
                      item.totalAmount
                    )}
                  </p>

                </div>

                <div className="
                  mt-4
                  grid
                  grid-cols-3
                  gap-3
                ">

                  <div>

                    <p className="
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-wider
                      text-slate-400
                    ">
                      Quantity
                    </p>

                    <p className="
                      mt-1
                      text-sm
                      font-semibold
                      text-slate-700
                    ">
                      {item.quantity}
                    </p>

                  </div>

                  <div>

                    <p className="
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-wider
                      text-slate-400
                    ">
                      Unit Price
                    </p>

                    <p className="
                      mt-1
                      text-sm
                      font-semibold
                      text-slate-700
                    ">
                      {formatCurrency(
                        item.unitPrice
                      )}
                    </p>

                  </div>

                  <div>

                    <p className="
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-wider
                      text-slate-400
                    ">
                      Tax
                    </p>

                    <p className="
                      mt-1
                      text-sm
                      font-semibold
                      text-slate-700
                    ">
                      {item.taxRate ?? 0}%
                    </p>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </div>


        {/* ===================================================
            ORDER SUMMARY
        =================================================== */}

        <div className="
          h-fit
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-sm
        ">

          <div className="
            border-b
            border-slate-100
            px-6
            py-5
          ">

            <h2 className="
              text-lg
              font-bold
              text-slate-900
            ">
              Order Summary
            </h2>

            <p className="
              mt-1
              text-xs
              text-slate-400
            ">
              Financial breakdown
            </p>

          </div>

          <div className="p-6">

            {/* SUBTOTAL */}

            <div className="
              flex
              items-center
              justify-between
              text-sm
            ">

              <span className="text-slate-500">
                Subtotal
              </span>

              <span className="
                font-semibold
                text-slate-800
              ">
                {formatCurrency(
                  order.subtotal
                )}
              </span>

            </div>


            {/* DISCOUNT */}

            <div className="
              mt-4
              flex
              items-center
              justify-between
              text-sm
            ">

              <span className="text-slate-500">
                Discount
              </span>

              <span className="
                font-semibold
                text-emerald-600
              ">
                - {formatCurrency(
                  order.discountAmount
                )}
              </span>

            </div>


            {/* TAX */}

            <div className="
              mt-4
              flex
              items-center
              justify-between
              text-sm
            ">

              <span className="text-slate-500">
                Tax
              </span>

              <span className="
                font-semibold
                text-slate-800
              ">
                {formatCurrency(
                  order.taxAmount
                )}
              </span>

            </div>


            {/* DIVIDER */}

            <div className="
              my-5
              border-t
              border-dashed
              border-slate-200
            " />


            {/* TOTAL */}

            <div className="
              rounded-2xl
              bg-blue-50
              p-4
            ">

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
                  Grand Total
                </span>

                <span className="
                  text-xl
                  font-black
                  text-blue-700
                ">
                  {formatCurrency(
                    order.grandTotal
                  )}
                </span>

              </div>

            </div>


            {/* PAYMENT */}

            <div className="
              mt-5
              rounded-xl
              border
              border-slate-100
              bg-slate-50
              p-4
            ">

              <div className="
                flex
                items-center
                justify-between
              ">

                <span className="
                  text-sm
                  text-slate-500
                ">
                  Payment Status
                </span>

                <span className={`
                  rounded-full
                  border
                  px-2.5
                  py-1
                  text-xs
                  font-bold
                  ${getPaymentClasses(
                    order.paymentStatus
                  )}
                `}>
                  {order.paymentStatus}
                </span>

              </div>

            </div>


            {/* NOTES */}

            {order.notes && (

              <div className="
                mt-5
                rounded-xl
                border
                border-amber-100
                bg-amber-50
                p-4
              ">

                <p className="
                  text-xs
                  font-bold
                  uppercase
                  tracking-wider
                  text-amber-600
                ">
                  Notes
                </p>

                <p className="
                  mt-2
                  text-sm
                  leading-6
                  text-amber-800
                ">
                  {order.notes}
                </p>

              </div>

            )}

          </div>

        </div>

      </div>


      {/* =====================================================
          FOOTER ACTIONS
      ===================================================== */}

      <div className="
        flex
        flex-col-reverse
        gap-3
        sm:flex-row
        sm:items-center
        sm:justify-between
      ">

        <Link
          to="/customer/orders"
          className="
            inline-flex
            items-center
            justify-center
            gap-2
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
          ← Back to Orders
        </Link>

        <Link
          to="/customer/dashboard"
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-gradient-to-r
            from-blue-600
            to-indigo-600
            px-5
            py-3
            text-sm
            font-semibold
            text-white
            shadow-lg
            shadow-blue-500/20
            transition
            hover:from-blue-700
            hover:to-indigo-700
          "
        >
          Go to Dashboard
        </Link>

      </div>

    </div>
  );
}