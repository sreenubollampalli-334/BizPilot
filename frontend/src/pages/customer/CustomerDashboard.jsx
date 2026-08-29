import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CustomerDashboard() {

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchDashboard = async () => {

      try {

        setLoading(true);
        setError("");

        const token =
          localStorage.getItem("token");

        const response =
          await axios.get(
            `${API_URL}/api/customer/dashboard`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`
              }
            }
          );

        setDashboard(response.data);

      } catch (err) {

        console.error(
          "Customer dashboard error:",
          err
        );

        if (err.response?.status === 401) {
          setError("Your session has expired. Please login again.");
        } else if (err.response?.status === 403) {
          setError("You do not have permission to access the customer portal.");
        } else {
          setError(
            err.response?.data?.message ||
            "Unable to load customer dashboard."
          );
        }

      } finally {

        setLoading(false);

      }
    };

    fetchDashboard();

  }, []);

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

  if (loading) {

    return (
      <div className="flex min-h-[400px] items-center justify-center">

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
            Loading your dashboard...
          </p>

        </div>

      </div>
    );
  }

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
          Unable to load dashboard
        </h2>

        <p className="
          mt-2
          text-sm
          text-red-600
        ">
          {error}
        </p>

      </div>
    );
  }

  if (!dashboard) {
    return null;
  }

  return (
    <div className="space-y-8">

      {/* ==========================================
          WELCOME
      ========================================== */}

      <div>

        <p className="
          text-sm
          font-medium
          text-blue-600
        ">
          Customer Portal
        </p>

        <h1 className="
          mt-1
          text-3xl
          font-bold
          tracking-tight
          text-gray-900
        ">
          Welcome, {dashboard.customerName}
        </h1>

        <p className="
          mt-2
          text-gray-500
        ">
          Here's an overview of your business activity.
        </p>

      </div>


      {/* ==========================================
          BUSINESS CARD
      ========================================== */}

      <div className="
        rounded-2xl
        bg-blue-600
        p-6
        text-white
        shadow-sm
      ">

        <p className="text-sm text-blue-100">
          Business
        </p>

        <h2 className="
          mt-1
          text-2xl
          font-bold
        ">
          {dashboard.businessName || "Your Business"}
        </h2>

        <p className="
          mt-2
          text-sm
          text-blue-100
        ">
          {dashboard.email}
        </p>

      </div>


      {/* ==========================================
          STATISTICS
      ========================================== */}

      <div className="
        grid
        gap-4
        sm:grid-cols-2
        lg:grid-cols-4
      ">

        {/* ORDERS */}

        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <div className="
            flex
            items-center
            justify-between
          ">

            <p className="
              text-sm
              font-medium
              text-gray-500
            ">
              Total Orders
            </p>

            <span className="
              rounded-xl
              bg-blue-50
              p-2
              text-lg
            ">
              🛒
            </span>

          </div>

          <p className="
            mt-4
            text-3xl
            font-bold
            text-gray-900
          ">
            {dashboard.totalOrders}
          </p>

          <p className="
            mt-1
            text-xs
            text-gray-400
          ">
            {dashboard.pendingOrders} pending
          </p>

        </div>


        {/* INVOICES */}

        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <div className="
            flex
            items-center
            justify-between
          ">

            <p className="
              text-sm
              font-medium
              text-gray-500
            ">
              Total Invoices
            </p>

            <span className="
              rounded-xl
              bg-purple-50
              p-2
              text-lg
            ">
              🧾
            </span>

          </div>

          <p className="
            mt-4
            text-3xl
            font-bold
            text-gray-900
          ">
            {dashboard.totalInvoices}
          </p>

          <p className="
            mt-1
            text-xs
            text-gray-400
          ">
            {dashboard.pendingInvoices} pending
          </p>

        </div>


        {/* OUTSTANDING */}

        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <div className="
            flex
            items-center
            justify-between
          ">

            <p className="
              text-sm
              font-medium
              text-gray-500
            ">
              Outstanding
            </p>

            <span className="
              rounded-xl
              bg-red-50
              p-2
              text-lg
            ">
              💰
            </span>

          </div>

          <p className="
            mt-4
            text-2xl
            font-bold
            text-gray-900
          ">
            {formatCurrency(
              dashboard.totalOutstanding
            )}
          </p>

          <p className="
            mt-1
            text-xs
            text-gray-400
          ">
            Amount due
          </p>

        </div>


        {/* PENDING */}

        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <div className="
            flex
            items-center
            justify-between
          ">

            <p className="
              text-sm
              font-medium
              text-gray-500
            ">
              Pending Activity
            </p>

            <span className="
              rounded-xl
              bg-yellow-50
              p-2
              text-lg
            ">
              ⏳
            </span>

          </div>

          <p className="
            mt-4
            text-3xl
            font-bold
            text-gray-900
          ">
            {
              dashboard.pendingOrders +
              dashboard.pendingInvoices
            }
          </p>

          <p className="
            mt-1
            text-xs
            text-gray-400
          ">
            Orders + invoices
          </p>

        </div>

      </div>


      {/* ==========================================
          RECENT ACTIVITY
      ========================================== */}

      <div className="
        grid
        gap-6
        lg:grid-cols-2
      ">

        {/* RECENT ORDERS */}

        <div className="
          rounded-2xl
          border
          bg-white
          shadow-sm
        ">

          <div className="
            flex
            items-center
            justify-between
            border-b
            px-6
            py-5
          ">

            <div>

              <h2 className="
                font-semibold
                text-gray-900
              ">
                Recent Orders
              </h2>

              <p className="
                mt-1
                text-xs
                text-gray-400
              ">
                Your latest sales orders
              </p>

            </div>

          </div>

          {dashboard.recentOrders?.length === 0 ? (

            <div className="
              px-6
              py-12
              text-center
            ">

              <div className="text-4xl">
                🛒
              </div>

              <p className="
                mt-3
                font-medium
                text-gray-700
              ">
                No orders yet
              </p>

              <p className="
                mt-1
                text-sm
                text-gray-400
              ">
                Your orders will appear here.
              </p>

            </div>

          ) : (

            <div className="divide-y">

              {dashboard.recentOrders.map(
                (order, index) => (

                  <div
                    key={
                      order.id || index
                    }
                    className="
                      flex
                      items-center
                      justify-between
                      px-6
                      py-4
                    "
                  >

                    <div>

                      <p className="
                        font-medium
                        text-gray-800
                      ">
                        {order.orderNumber}
                      </p>

                      <p className="
                        mt-1
                        text-xs
                        text-gray-400
                      ">
                        {order.orderDate}
                      </p>

                    </div>

                    <p className="
                      font-semibold
                      text-gray-900
                    ">
                      {formatCurrency(
                        order.grandTotal
                      )}
                    </p>

                  </div>

                )
              )}

            </div>

          )}

        </div>


        {/* RECENT INVOICES */}

        <div className="
          rounded-2xl
          border
          bg-white
          shadow-sm
        ">

          <div className="
            border-b
            px-6
            py-5
          ">

            <h2 className="
              font-semibold
              text-gray-900
            ">
              Recent Invoices
            </h2>

            <p className="
              mt-1
              text-xs
              text-gray-400
            ">
              Your latest invoices
            </p>

          </div>

          {dashboard.recentInvoices?.length === 0 ? (

            <div className="
              px-6
              py-12
              text-center
            ">

              <div className="text-4xl">
                🧾
              </div>

              <p className="
                mt-3
                font-medium
                text-gray-700
              ">
                No invoices yet
              </p>

              <p className="
                mt-1
                text-sm
                text-gray-400
              ">
                Your invoices will appear here.
              </p>

            </div>

          ) : (

            <div className="divide-y">

              {dashboard.recentInvoices.map(
                (invoice, index) => (

                  <div
                    key={
                      invoice.id || index
                    }
                    className="
                      flex
                      items-center
                      justify-between
                      px-6
                      py-4
                    "
                  >

                    <div>

                      <p className="
                        font-medium
                        text-gray-800
                      ">
                        {invoice.invoiceNumber}
                      </p>

                      <p className="
                        mt-1
                        text-xs
                        text-gray-400
                      ">
                        {invoice.invoiceDate}
                      </p>

                    </div>

                    <p className="
                      font-semibold
                      text-gray-900
                    ">
                      {formatCurrency(
                        invoice.grandTotal
                      )}
                    </p>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}