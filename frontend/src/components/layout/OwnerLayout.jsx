import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import axios from "axios";


export default function OwnerLayout({ children }) {

  const location = useLocation();
  const navigate = useNavigate();

  const [
    mobileMenuOpen,
    setMobileMenuOpen
  ] = useState(false);

  const [
    notificationsOpen,
    setNotificationsOpen
  ] = useState(false);

  const [
    profileOpen,
    setProfileOpen
  ] = useState(false);

  const [
    businessAlerts,
    setBusinessAlerts
  ] = useState([]);

  const [
    alertsLoading,
    setAlertsLoading
  ] = useState(false);

  const notificationRef =
    useRef(null);

  const profileRef =
    useRef(null);


  // ==========================================
  // USER
  // ==========================================

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );


  // ==========================================
  // COMPANY ID
  // ==========================================

  const companyId =
    user?.companyId ||
    user?.company?.id ||
    localStorage.getItem("companyId");


  // ==========================================
  // GET AUTH HEADERS
  // ==========================================

  const getHeaders = () => {

    const token =
      localStorage.getItem("token");

    if (!token) {
      return {};
    }

    return {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    };
  };


  // ==========================================
  // LOAD BUSINESS ALERTS
  // ==========================================

  const loadBusinessAlerts = async () => {

    if (!companyId) {
      setBusinessAlerts([]);
      return;
    }

    try {

      setAlertsLoading(true);

      const response =
        await axios.get(
          `http://localhost:8080/api/companies/${companyId}/business-alerts`,
          {
            headers: getHeaders()
          }
        );

      setBusinessAlerts(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (error) {

      console.error(
        "Failed to load business alerts:",
        error
      );

      setBusinessAlerts([]);

    } finally {

      setAlertsLoading(false);

    }
  };


  // ==========================================
  // INITIAL ALERT LOAD
  // ==========================================

  useEffect(() => {

    loadBusinessAlerts();

  }, [companyId]);


  // ==========================================
  // AUTO REFRESH
  // ==========================================

  useEffect(() => {

    if (!companyId) {
      return;
    }

    const interval =
      setInterval(() => {

        loadBusinessAlerts();

      }, 60000);


    return () => {

      clearInterval(interval);

    };

  }, [companyId]);


  // ==========================================
  // CLOSE DROPDOWNS WHEN CLICKING OUTSIDE
  // ==========================================

  useEffect(() => {

    const handleClickOutside = (
      event
    ) => {

      // Notification dropdown

      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {

        setNotificationsOpen(false);

      }


      // Profile dropdown

      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target
        )
      ) {

        setProfileOpen(false);

      }

    };


    document.addEventListener(
      "mousedown",
      handleClickOutside
    );


    return () => {

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

    };

  }, []);


  // ==========================================
  // ALERT COUNT
  // ==========================================

  const alertCount =
    businessAlerts.length;


  // ==========================================
  // ALERT CONFIGURATION
  // ==========================================

  const getAlertConfig = (
    type
  ) => {

    switch (type) {

      case "OVERDUE_INVOICE":

        return {
          icon: "🔴",
          title: "Overdue invoices",
          description: "Invoices need attention",
          path: "/invoices",
          bg: "bg-red-50",
          hover: "hover:bg-red-100",
          border: "border-red-100"
        };


      case "LOW_STOCK":

        return {
          icon: "🟠",
          title: "Low stock",
          description: "Products need restocking",
          path: "/inventory",
          bg: "bg-orange-50",
          hover: "hover:bg-orange-100",
          border: "border-orange-100"
        };


      case "OUTSTANDING":

        return {
          icon: "🟠",
          title: "Outstanding amount",
          description: "Payments need collection",
          path: "/invoices",
          bg: "bg-amber-50",
          hover: "hover:bg-amber-100",
          border: "border-amber-100"
        };


      case "DUE_THIS_WEEK":

        return {
          icon: "🔵",
          title: "Invoices due this week",
          description: "Upcoming collections",
          path: "/invoices",
          bg: "bg-blue-50",
          hover: "hover:bg-blue-100",
          border: "border-blue-100"
        };


      case "PAYMENT_RECEIVED":

        return {
          icon: "🟢",
          title: "Payment received",
          description: "New customer payment",
          path: "/payments",
          bg: "bg-emerald-50",
          hover: "hover:bg-emerald-100",
          border: "border-emerald-100"
        };


      default:

        return {
          icon: "🔔",
          title: "Business alert",
          description: "Review business activity",
          path: "/dashboard",
          bg: "bg-gray-50",
          hover: "hover:bg-gray-100",
          border: "border-gray-100"
        };

    }

  };


  // ==========================================
  // NAVIGATION
  // ==========================================

  const navigation = [

    // ==========================================
    // OVERVIEW
    // ==========================================

    {
      section: "Overview",

      items: [

        {
          name: "Dashboard",
          path: "/dashboard",
          icon: "▦"
        },

        {
          name: "Reports & Analytics",
          path: "/reports",
          icon: "📊"
        },

        {
          name: "Activity",
          path: "/activity",
          icon: "◷"
        }

      ]
    },


    // ==========================================
    // BUSINESS
    // ==========================================

    {
      section: "Business",

      items: [

        {
          name: "Customers",
          path: "/customers",
          icon: "◉"
        },

        {
          name: "Products",
          path: "/products",
          icon: "□"
        },

        {
          name: "Inventory",
          path: "/inventory",
          icon: "▤"
        }

      ]
    },


    // ==========================================
    // PURCHASING
    // ==========================================

    {
      section: "Purchasing",

      items: [

        {
          name: "Suppliers",
          path: "/suppliers",
          icon: "◌"
        },

        {
          name: "Purchase Orders",
          path: "/purchase-orders",
          icon: "🛒"
        },

        {
          name: "Supplier Payments",
          path: "/supplier-payments",
          icon: "₹"
        }

      ]

    },


    // ==========================================
    // SALES
    // ==========================================

    {
      section: "Sales",

      items: [

        {
          name: "Sales Orders",
          path: "/sales-orders",
          icon: "☷"
        },

        {
          name: "Invoices",
          path: "/invoices",
          icon: "▣"
        },

        {
          name: "Payments",
          path: "/payments",
          icon: "₹"
        },

        {
          name: "Payment Reminders",
          path: "/payment-reminders",
          icon: "🔔"
        }

      ]
    },


    // ==========================================
    // FINANCE
    // ==========================================

    {
      section: "Finance",

      items: [

        {
          name: "Expenses",
          path: "/expenses",
          icon: "💰"
        },

        {
          name: "Cash Flow",
          path: "/cash-flow",
          icon: "📈"
        }

      ]
    }

  ];


  // ==========================================
  // ACTIVE ROUTE
  // ==========================================

  const isActive = (path) => {

    if (path === "/dashboard") {

      return (
        location.pathname ===
        "/dashboard"
      );

    }

    return location.pathname.startsWith(
      path
    );

  };


  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    localStorage.removeItem(
      "tokenType"
    );

    localStorage.removeItem(
      "companyId"
    );

    navigate("/login");

  };


  // ==========================================
  // HANDLE ALERT CLICK
  // ==========================================

  const handleAlertClick = (
    alert
  ) => {

    const config =
      getAlertConfig(
        alert.type
      );

    setNotificationsOpen(false);

    navigate(config.path);

  };


  // ==========================================
  // OPEN COMPANY SETTINGS
  // ==========================================

  const handleCompanySettings = () => {

    setProfileOpen(false);

    navigate("/settings/company");

  };


  // ==========================================
  // SIDEBAR
  // ==========================================

  const Sidebar = () => (

    <aside className="
      flex
      h-full
      w-72
      flex-col
      border-r
      border-gray-200
      bg-white
    ">


      {/* ======================================
          BRAND
      ====================================== */}

      <div className="
        flex
        h-20
        items-center
        border-b
        border-gray-100
        px-6
      ">

        <Link
          to="/dashboard"
          className="
            flex
            items-center
            gap-3
          "
          onClick={() =>
            setMobileMenuOpen(false)
          }
        >

          <div className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            bg-blue-600
            text-lg
            font-bold
            text-white
            shadow-sm
          ">

            B

          </div>


          <div>

            <h1 className="
              text-xl
              font-bold
              tracking-tight
              text-gray-900
            ">

              BizPilot

            </h1>


            <p className="
              text-[11px]
              font-medium
              uppercase
              tracking-wider
              text-gray-400
            ">

              Business Management

            </p>

          </div>

        </Link>

      </div>


      {/* ======================================
          NAVIGATION
      ====================================== */}

      <nav className="
        flex-1
        overflow-y-auto
        px-4
        py-6
      ">

        {navigation.map(
          (section) => (

            <div
              key={section.section}
              className="mb-7"
            >

              <p className="
                mb-2
                px-3
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-gray-400
              ">

                {section.section}

              </p>


              <div className="space-y-1">

                {section.items.map(
                  (item) => {

                    const active =
                      isActive(
                        item.path
                      );

                    return (

                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() =>
                          setMobileMenuOpen(
                            false
                          )
                        }
                        className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                          active
                            ? "bg-blue-50 text-blue-700"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        }`}
                      >

                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg text-base ${
                            active
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                          }`}
                        >

                          {item.icon}

                        </span>


                        <span className="flex-1">

                          {item.name}

                        </span>


                        {active && (

                          <span className="
                            h-2
                            w-2
                            rounded-full
                            bg-blue-600
                          " />

                        )}

                      </Link>

                    );

                  }
                )}

              </div>

            </div>

          )
        )}


        {/* ======================================
            INVENTORY QUICK CARD
        ====================================== */}

        <div className="
          mt-2
          rounded-2xl
          bg-gray-900
          p-4
        ">

          <div className="
            mb-3
            flex
            items-center
            justify-between
          ">

            <span className="
              text-sm
              font-semibold
              text-white
            ">

              Inventory

            </span>


            <span className="text-lg">

              📦

            </span>

          </div>


          <p className="
            text-xs
            leading-5
            text-gray-400
          ">

            Keep track of your stock levels and avoid running out of products.

          </p>


          <Link
            to="/inventory"
            onClick={() =>
              setMobileMenuOpen(
                false
              )
            }
            className="
              mt-4
              block
              rounded-lg
              bg-white
              px-3
              py-2
              text-center
              text-xs
              font-semibold
              text-gray-900
              transition
              hover:bg-gray-100
            "
          >

            Manage Inventory

          </Link>

        </div>

      </nav>


      {/* ======================================
          USER SECTION
      ====================================== */}

      <div className="
        border-t
        border-gray-100
        p-4
      ">

        <div className="
          flex
          items-center
          gap-3
          rounded-xl
          bg-gray-50
          p-3
        ">

          <div className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-full
            bg-blue-100
            font-bold
            text-blue-700
          ">

            {user?.name
              ? user.name
                  .charAt(0)
                  .toUpperCase()
              : "O"}

          </div>


          <div className="
            min-w-0
            flex-1
          ">

            <p className="
              truncate
              text-sm
              font-semibold
              text-gray-900
            ">

              {user?.name ||
                user?.email ||
                "Owner"}

            </p>


            <p className="
              truncate
              text-xs
              text-gray-500
            ">

              {user?.email ||
                "Business Owner"}

            </p>

          </div>

        </div>


        <button
          onClick={handleLogout}
          className="
            mt-3
            flex
            w-full
            items-center
            gap-3
            rounded-xl
            px-3
            py-2.5
            text-sm
            font-medium
            text-gray-500
            transition
            hover:bg-red-50
            hover:text-red-600
          "
        >

          <span className="text-base">

            ↪

          </span>

          Logout

        </button>

      </div>

    </aside>

  );


  // ==========================================
  // HEADER TITLE
  // ==========================================

  const getPageTitle = () => {

    if (
      location.pathname.startsWith(
        "/reports"
      )
    ) {

      return "Reports & Analytics";

    }


    if (
      location.pathname.startsWith(
        "/activity"
      )
    ) {

      return "Activity";

    }


    if (
      location.pathname.startsWith(
        "/customers"
      )
    ) {

      return "Customers";

    }


    if (
      location.pathname.startsWith(
        "/products"
      )
    ) {

      return "Products";

    }


    if (
      location.pathname.startsWith(
        "/inventory"
      )
    ) {

      return "Inventory";

    }


    if (
      location.pathname.startsWith(
        "/suppliers"
      )
    ) {

      return "Suppliers";

    }


    if (
      location.pathname.startsWith(
        "/purchase-orders"
      )
    ) {

      return "Purchase Orders";

    }


    if (
      location.pathname.startsWith(
        "/supplier-payments"
      )
    ) {

      return "Supplier Payments";

    }


    if (
      location.pathname.startsWith(
        "/sales-orders"
      )
    ) {

      return "Sales Orders";

    }


    if (
      location.pathname.startsWith(
        "/invoices"
      )
    ) {

      return "Invoices";

    }


    if (
      location.pathname.startsWith(
        "/payments"
      )
    ) {

      return "Payments";

    }


    if (
      location.pathname.startsWith(
        "/payment-reminders"
      )
    ) {

      return "Payment Reminders";

    }


    // ==========================================
    // EXPENSES
    // ==========================================

    if (
      location.pathname.startsWith(
        "/expenses"
      )
    ) {

      return "Expenses";

    }


    // ==========================================
    // CASH FLOW
    // ==========================================

    if (
      location.pathname.startsWith(
        "/cash-flow"
      )
    ) {

      return "Cash Flow";

    }


    // ==========================================
    // COMPANY SETTINGS
    // ==========================================

    if (
      location.pathname.startsWith(
        "/settings/company"
      )
    ) {

      return "Company Settings";

    }


    return "Dashboard";

  };


  // ==========================================
  // MAIN LAYOUT
  // ==========================================

  return (

    <div className="
      min-h-screen
      bg-gray-50
    ">


      {/* ======================================
          DESKTOP SIDEBAR
      ====================================== */}

      <div className="
        fixed
        inset-y-0
        left-0
        z-40
        hidden
        lg:block
      ">

        <Sidebar />

      </div>


      {/* ======================================
          MOBILE SIDEBAR
      ====================================== */}

      {mobileMenuOpen && (

        <>

          <div
            className="
              fixed
              inset-0
              z-40
              bg-black/40
              lg:hidden
            "
            onClick={() =>
              setMobileMenuOpen(
                false
              )
            }
          />


          <div className="
            fixed
            inset-y-0
            left-0
            z-50
            lg:hidden
          ">

            <Sidebar />

          </div>

        </>

      )}


      {/* ======================================
          CONTENT
      ====================================== */}

      <div className="lg:pl-72">


        {/* ====================================
            TOP HEADER
        ==================================== */}

        <header className="
          sticky
          top-0
          z-30
          flex
          h-20
          items-center
          justify-between
          border-b
          border-gray-200
          bg-white/95
          px-4
          backdrop-blur
          sm:px-6
          lg:px-8
        ">


          {/* MOBILE MENU */}

          <div className="
            flex
            items-center
            gap-3
          ">

            <button
              onClick={() =>
                setMobileMenuOpen(
                  true
                )
              }
              className="
                rounded-lg
                border
                border-gray-200
                p-2
                text-gray-600
                hover:bg-gray-50
                lg:hidden
              "
            >

              ☰

            </button>


            <div>

              <h2 className="
                text-lg
                font-bold
                text-gray-900
              ">

                {getPageTitle()}

              </h2>


              <p className="
                hidden
                text-xs
                text-gray-400
                sm:block
              ">

                Manage your business efficiently

              </p>

            </div>

          </div>


          {/* RIGHT SIDE */}

          <div className="
            flex
            items-center
            gap-3
          ">


            {/* COMPANY */}

            <div className="
              hidden
              items-center
              gap-2
              rounded-xl
              border
              border-gray-200
              px-3
              py-2
              sm:flex
            ">

              <div className="
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-lg
                bg-blue-50
                text-xs
                font-bold
                text-blue-600
              ">

                B

              </div>


              <span className="
                text-sm
                font-medium
                text-gray-700
              ">

                My Company

              </span>

            </div>


            {/* =================================
                NOTIFICATION
            ================================= */}

            <div
              ref={notificationRef}
              className="relative"
            >

              <button
                onClick={() =>
                  setNotificationsOpen(
                    !notificationsOpen
                  )
                }
                className="
                  relative
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-gray-200
                  text-gray-500
                  transition
                  hover:bg-gray-50
                  hover:text-gray-700
                "
                title="Business Alerts"
                aria-label="Business Alerts"
              >

                <span className="text-lg">
                  🔔
                </span>


                {/* ALERT BADGE */}

                {alertCount > 0 && (

                  <span className="
                    absolute
                    -right-1
                    -top-1
                    flex
                    h-5
                    min-w-5
                    items-center
                    justify-center
                    rounded-full
                    bg-red-500
                    px-1
                    text-[10px]
                    font-bold
                    text-white
                    ring-2
                    ring-white
                  ">

                    {alertCount > 9
                      ? "9+"
                      : alertCount}

                  </span>

                )}

              </button>


              {/* =================================
                  ALERT DROPDOWN
              ================================= */}

              {notificationsOpen && (

                <div className="
                  absolute
                  right-0
                  top-14
                  z-50
                  w-[360px]
                  max-w-[calc(100vw-2rem)]
                  overflow-hidden
                  rounded-2xl
                  border
                  border-gray-200
                  bg-white
                  shadow-xl
                ">


                  {/* HEADER */}

                  <div className="
                    flex
                    items-center
                    justify-between
                    border-b
                    border-gray-100
                    px-5
                    py-4
                  ">

                    <div>

                      <h3 className="
                        text-sm
                        font-bold
                        text-gray-900
                      ">

                        Business Alerts

                      </h3>


                      <p className="
                        mt-0.5
                        text-xs
                        text-gray-400
                      ">

                        Important things that need your attention

                      </p>

                    </div>


                    {alertCount > 0 && (

                      <span className="
                        rounded-full
                        bg-red-50
                        px-2.5
                        py-1
                        text-[11px]
                        font-semibold
                        text-red-600
                      ">

                        {alertCount}
                        {" "}
                        {alertCount === 1
                          ? "alert"
                          : "alerts"}

                      </span>

                    )}

                  </div>


                  {/* CONTENT */}

                  <div className="
                    max-h-[420px]
                    overflow-y-auto
                    p-2
                  ">


                    {/* LOADING */}

                    {alertsLoading && (

                      <div className="
                        space-y-2
                        p-2
                      ">

                        {[1, 2, 3].map(
                          (item) => (

                            <div
                              key={item}
                              className="
                                animate-pulse
                                rounded-xl
                                bg-gray-50
                                p-4
                              "
                            >

                              <div className="
                                h-3
                                w-40
                                rounded
                                bg-gray-200
                              " />

                              <div className="
                                mt-2
                                h-2
                                w-56
                                rounded
                                bg-gray-100
                              " />

                            </div>

                          )
                        )}

                      </div>

                    )}


                    {/* EMPTY */}

                    {!alertsLoading &&
                      alertCount === 0 && (

                        <div className="
                          px-5
                          py-10
                          text-center
                        ">

                          <div className="
                            mx-auto
                            flex
                            h-14
                            w-14
                            items-center
                            justify-center
                            rounded-full
                            bg-emerald-50
                            text-2xl
                          ">

                            ✓

                          </div>


                          <p className="
                            mt-4
                            text-sm
                            font-semibold
                            text-gray-900
                          ">

                            All caught up!

                          </p>


                          <p className="
                            mt-1
                            text-xs
                            leading-5
                            text-gray-400
                          ">

                            There are no business alerts requiring your attention.

                          </p>

                        </div>

                      )}


                    {/* ALERTS */}

                    {!alertsLoading &&
                      businessAlerts.map(
                        (alert, index) => {

                          const config =
                            getAlertConfig(
                              alert.type
                            );


                          return (

                            <button
                              key={`
                                ${alert.type}-
                                ${alert.referenceId || index}
                              `}
                              onClick={() =>
                                handleAlertClick(
                                  alert
                                )
                              }
                              className={`
                                mb-1
                                flex
                                w-full
                                items-start
                                gap-3
                                rounded-xl
                                border
                                p-3
                                text-left
                                transition
                                ${config.bg}
                                ${config.border}
                                ${config.hover}
                              `}
                            >


                              {/* ICON */}

                              <div className="
                                flex
                                h-9
                                w-9
                                shrink-0
                                items-center
                                justify-center
                                rounded-lg
                                bg-white
                                text-base
                                shadow-sm
                              ">

                                {config.icon}

                              </div>


                              {/* TEXT */}

                              <div className="
                                min-w-0
                                flex-1
                              ">

                                <p className="
                                  text-sm
                                  font-semibold
                                  text-gray-900
                                ">

                                  {alert.title ||
                                    config.title}

                                </p>


                                <p className="
                                  mt-0.5
                                  text-xs
                                  leading-5
                                  text-gray-600
                                ">

                                  {alert.message ||
                                    config.description}

                                </p>


                                {/* AMOUNT */}

                                {alert.amount && (

                                  <p className="
                                    mt-1
                                    text-xs
                                    font-bold
                                    text-gray-800
                                  ">

                                    ₹
                                    {Number(
                                      alert.amount
                                    ).toLocaleString(
                                      "en-IN",
                                      {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                      }
                                    )}

                                  </p>

                                )}


                                {/* CUSTOMER */}

                                {alert.customerName && (

                                  <p className="
                                    mt-1
                                    text-[11px]
                                    text-gray-500
                                  ">

                                    {alert.customerName}

                                    {alert.referenceNumber
                                      ? ` · ${alert.referenceNumber}`
                                      : ""}

                                  </p>

                                )}

                              </div>


                              {/* ARROW */}

                              <span className="
                                mt-2
                                shrink-0
                                text-gray-400
                              ">

                                →

                              </span>

                            </button>

                          );

                        }
                      )}

                  </div>


                  {/* FOOTER */}

                  {!alertsLoading &&
                    alertCount > 0 && (

                      <div className="
                        border-t
                        border-gray-100
                        p-3
                      ">

                        <button
                          onClick={() => {

                            setNotificationsOpen(
                              false
                            );

                            navigate(
                              "/dashboard"
                            );

                          }}
                          className="
                            w-full
                            rounded-lg
                            px-3
                            py-2
                            text-xs
                            font-semibold
                            text-blue-600
                            transition
                            hover:bg-blue-50
                          "
                        >

                          View dashboard

                        </button>

                      </div>

                    )}

                </div>

              )}

            </div>


            {/* =================================
                PROFILE
            ================================= */}

            <div
              ref={profileRef}
              className="relative"
            >

              {/* PROFILE BUTTON */}

              <button
                onClick={() => {

                  setProfileOpen(
                    !profileOpen
                  );

                  // Close notification
                  setNotificationsOpen(
                    false
                  );

                }}
                className="
                  hidden
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-full
                  bg-blue-100
                  font-bold
                  text-blue-700
                  transition
                  hover:ring-2
                  hover:ring-blue-200
                  sm:flex
                "
                title="Profile"
                aria-label="Profile"
              >

                {user?.name
                  ? user.name
                      .charAt(0)
                      .toUpperCase()
                  : "O"}

              </button>


              {/* PROFILE DROPDOWN */}

              {profileOpen && (

                <div className="
                  absolute
                  right-0
                  top-14
                  z-50
                  w-64
                  overflow-hidden
                  rounded-2xl
                  border
                  border-gray-200
                  bg-white
                  shadow-xl
                ">


                  {/* USER INFORMATION */}

                  <div className="
                    border-b
                    border-gray-100
                    px-4
                    py-4
                  ">

                    <div className="
                      flex
                      items-center
                      gap-3
                    ">

                      {/* AVATAR */}

                      <div className="
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        bg-blue-100
                        font-bold
                        text-blue-700
                      ">

                        {user?.name
                          ? user.name
                              .charAt(0)
                              .toUpperCase()
                          : "O"}

                      </div>


                      {/* USER DETAILS */}

                      <div className="
                        min-w-0
                      ">

                        <p className="
                          truncate
                          text-sm
                          font-semibold
                          text-gray-900
                        ">

                          {user?.name ||
                            "Owner"}

                        </p>


                        <p className="
                          truncate
                          text-xs
                          text-gray-500
                        ">

                          {user?.email ||
                            "Business Owner"}

                        </p>

                      </div>

                    </div>

                  </div>


                  {/* COMPANY SETTINGS */}

                  <button
                    onClick={
                      handleCompanySettings
                    }
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      px-4
                      py-3
                      text-left
                      text-sm
                      font-medium
                      text-gray-700
                      transition
                      hover:bg-gray-50
                    "
                  >

                    <span className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-lg
                      bg-gray-100
                      text-base
                    ">

                      ⚙️

                    </span>


                    <span>
                      Company Settings
                    </span>

                  </button>
                  <button
  onClick={() => {
    setProfileOpen(false);
    navigate("/settings/team");
  }}
  className="
    flex
    w-full
    items-center
    gap-3
    px-4
    py-3
    text-left
    text-sm
    font-medium
    text-gray-700
    transition
    hover:bg-gray-50
  "
>

  <span className="
    flex
    h-9
    w-9
    items-center
    justify-center
    rounded-lg
    bg-gray-100
    text-base
  ">

    👥

  </span>

  <span>
    Team Management
  </span>

</button>


                  {/* DIVIDER */}

                  <div className="
                    border-t
                    border-gray-100
                  " />


                  {/* LOGOUT */}

                  <button
                    onClick={() => {

                      setProfileOpen(
                        false
                      );

                      handleLogout();

                    }}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      px-4
                      py-3
                      text-left
                      text-sm
                      font-medium
                      text-red-600
                      transition
                      hover:bg-red-50
                    "
                  >

                    <span className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-lg
                      bg-red-50
                      text-base
                    ">

                      ↪

                    </span>


                    <span>
                      Logout
                    </span>

                  </button>

                </div>

              )}

            </div>

          </div>

        </header>


        {/* ====================================
            PAGE CONTENT
        ==================================== */}

        <main className="
          min-h-[calc(100vh-5rem)]
          p-4
          sm:p-6
          lg:p-8
        ">

          {children}

        </main>

      </div>

    </div>

  );

}