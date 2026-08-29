import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CustomerNotificationBell from "@/pages/customer/CustomerNotificationBell";

export default function CustomerLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const companyName =
    localStorage.getItem("companyName") ||
    user?.companyName ||
    "Your Business";

  // =========================================================
  // NAVIGATION
  // =========================================================

  const menuItems = [
    {
      name: "Dashboard",
      path: "/customer/dashboard",
      icon: "⌂",
      description: "Overview",
    },
    {
      name: "My Orders",
      path: "/customer/orders",
      icon: "🛒",
      description: "Track orders",
    },
    {
      name: "My Invoices",
      path: "/customer/invoices",
      icon: "▤",
      description: "View invoices",
    },
    {
      name: "Payments",
      path: "/customer/payments",
      icon: "◈",
      description: "Payment history",
    },
    {
      name: "Profile",
      path: "/customer/profile",
      icon: "♙",
      description: "Account settings",
    },
  ];

  // =========================================================
  // ACTIVE ROUTE
  // =========================================================

  const isActive = (path) => {
    return (
      location.pathname === path ||
      location.pathname.startsWith(path + "/")
    );
  };

  // =========================================================
  // USER INFO
  // =========================================================

  const displayName =
    user?.name || "Customer";

  const email =
    user?.email || "";

  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .join("")
      .substring(0, 2)
      .toUpperCase();

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("user");
    localStorage.removeItem("companyId");
    localStorage.removeItem("companyName");

    navigate("/login");
  };

  // =========================================================
  // CLOSE SIDEBAR
  // =========================================================

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* =====================================================
          MOBILE OVERLAY
      ===================================================== */}

      {sidebarOpen && (
        <div
          className="
            fixed
            inset-0
            z-40
            bg-slate-950/50
            backdrop-blur-sm
            lg:hidden
          "
          onClick={closeSidebar}
        />
      )}

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside
        className={`
          fixed
          inset-y-0
          left-0
          z-50
          flex
          w-[285px]
          flex-col
          overflow-hidden
          border-r
          border-slate-200
          bg-white
          shadow-xl
          shadow-slate-200/40
          transition-transform
          duration-300
          ease-out
          lg:translate-x-0
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* =================================================
            BRAND
        ================================================= */}

        <div
          className="
            relative
            border-b
            border-slate-100
            px-6
            py-5
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-10
              -top-10
              h-28
              w-28
              rounded-full
              bg-blue-100/60
              blur-2xl
            "
          />

          <Link
            to="/customer/dashboard"
            onClick={closeSidebar}
            className="relative flex items-center gap-3"
          >
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-br
                from-blue-600
                to-indigo-600
                text-lg
                font-black
                text-white
                shadow-lg
                shadow-blue-500/20
              "
            >
              B
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-xl
                  font-extrabold
                  tracking-tight
                  text-slate-900
                "
              >
                BizPilot
              </p>

              <p
                className="
                  text-[11px]
                  font-medium
                  uppercase
                  tracking-[0.16em]
                  text-blue-600
                "
              >
                Customer Portal
              </p>
            </div>
          </Link>
        </div>

        {/* =================================================
            CUSTOMER CARD
        ================================================= */}

        <div className="px-4 pt-5">
          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
              border
              border-blue-100
              bg-gradient-to-br
              from-blue-50
              via-white
              to-indigo-50
              p-4
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-8
                -top-8
                h-24
                w-24
                rounded-full
                bg-blue-100/70
              "
            />

            <div className="relative flex items-center gap-3">

              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-gradient-to-br
                  from-blue-600
                  to-indigo-600
                  text-sm
                  font-bold
                  text-white
                  shadow-md
                  shadow-blue-500/20
                "
              >
                {initials}
              </div>

              <div className="min-w-0">
                <p
                  className="
                    truncate
                    text-sm
                    font-bold
                    text-slate-900
                  "
                >
                  {displayName}
                </p>

                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className="
                      h-2
                      w-2
                      rounded-full
                      bg-emerald-500
                    "
                  />

                  <span
                    className="
                      text-xs
                      font-medium
                      text-slate-500
                    "
                  >
                    Active customer
                  </span>
                </div>
              </div>
            </div>

            <div
              className="
                relative
                mt-3
                truncate
                border-t
                border-blue-100
                pt-3
                text-xs
                text-slate-500
              "
            >
              {companyName}
            </div>
          </div>
        </div>

        {/* =================================================
            NAVIGATION
        ================================================= */}

        <nav
          className="
            flex-1
            overflow-y-auto
            px-4
            py-6
          "
        >
          <p
            className="
              mb-3
              px-3
              text-[10px]
              font-bold
              uppercase
              tracking-[0.18em]
              text-slate-400
            "
          >
            Workspace
          </p>

          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={`
                    group
                    relative
                    flex
                    items-center
                    gap-3
                    rounded-2xl
                    px-3
                    py-3
                    transition-all
                    duration-200
                    ${
                      active
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }
                  `}
                >
                  {active && (
                    <span
                      className="
                        absolute
                        -left-4
                        top-1/2
                        h-7
                        w-1
                        -translate-y-1/2
                        rounded-r-full
                        bg-blue-600
                        lg:-left-[17px]
                      "
                    />
                  )}

                  <span
                    className={`
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      text-lg
                      transition
                      ${
                        active
                          ? "bg-white/15 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600"
                      }
                    `}
                  >
                    {item.icon}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {item.name}
                    </p>

                    <p
                      className={`
                        mt-0.5
                        text-[11px]
                        ${
                          active
                            ? "text-blue-100"
                            : "text-slate-400"
                        }
                      `}
                    >
                      {item.description}
                    </p>
                  </div>

                  <span
                    className={`
                      text-sm
                      transition-transform
                      ${
                        active
                          ? "translate-x-0 text-white/80"
                          : "-translate-x-1 text-slate-300 group-hover:translate-x-0 group-hover:text-slate-500"
                      }
                    `}
                  >
                    ›
                  </span>
                </Link>
              );
            })}
          </div>

          {/* =================================================
              HELP CARD
          ================================================= */}

          <div
            className="
              mt-8
              rounded-2xl
              border
              border-slate-200
              bg-slate-50
              p-4
            "
          >
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                bg-white
                text-lg
                shadow-sm
              "
            >
              💡
            </div>

            <p className="mt-3 text-sm font-bold text-slate-800">
              Need help?
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-slate-500
              "
            >
              Contact the business team if you
              need assistance with your orders
              or invoices.
            </p>
          </div>
        </nav>

        {/* =================================================
            PROFILE / LOGOUT
        ================================================= */}

        <div
          className="
            relative
            border-t
            border-slate-100
            bg-white
            p-4
          "
        >
          {profileOpen && (
            <div
              className="
                absolute
                bottom-[88px]
                left-4
                right-4
                overflow-hidden
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-2
                shadow-2xl
                shadow-slate-900/10
              "
            >
              <Link
                to="/customer/profile"
                onClick={() => setProfileOpen(false)}
                className="
                  flex
                  items-center
                  gap-3
                  rounded-xl
                  px-3
                  py-3
                  text-sm
                  font-medium
                  text-slate-700
                  hover:bg-slate-50
                "
              >
                <span>👤</span>
                My Profile
              </Link>

              <button
                onClick={handleLogout}
                className="
                  mt-1
                  flex
                  w-full
                  items-center
                  gap-3
                  rounded-xl
                  px-3
                  py-3
                  text-left
                  text-sm
                  font-medium
                  text-red-600
                  hover:bg-red-50
                "
              >
                <span>↪</span>
                Sign Out
              </button>
            </div>
          )}

          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="
              flex
              w-full
              items-center
              gap-3
              rounded-2xl
              border
              border-transparent
              p-2
              text-left
              transition
              hover:border-slate-200
              hover:bg-slate-50
            "
          >
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-blue-100
                text-sm
                font-bold
                text-blue-700
              "
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="
                  truncate
                  text-sm
                  font-bold
                  text-slate-800
                "
              >
                {displayName}
              </p>

              <p
                className="
                  truncate
                  text-xs
                  text-slate-400
                "
              >
                {email || "Customer account"}
              </p>
            </div>

            <span className="text-lg text-slate-400">
              ⋮
            </span>
          </button>
        </div>
      </aside>

      {/* =====================================================
          MAIN AREA
      ===================================================== */}

      <div
        className="
          flex
          min-w-0
          flex-1
          flex-col
          lg:ml-[285px]
        "
      >
        {/* =================================================
            TOP HEADER
        ================================================= */}

        <header
          className="
            sticky
            top-0
            z-30
            flex
            h-[72px]
            items-center
            justify-between
            border-b
            border-slate-200/80
            bg-white/90
            px-4
            backdrop-blur-xl
            lg:px-8
          "
        >
          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
            "
          >
            {/* Mobile menu */}

            <button
              onClick={() => setSidebarOpen(true)}
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-slate-200
                bg-white
                text-lg
                text-slate-600
                shadow-sm
                hover:bg-slate-50
                lg:hidden
              "
            >
              ☰
            </button>

            {/* Page context */}

            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-sm
                  font-bold
                  text-slate-800
                "
              >
                Customer Portal
              </p>

              <p
                className="
                  hidden
                  truncate
                  text-xs
                  text-slate-400
                  sm:block
                "
              >
                Manage your orders, invoices and payments
              </p>
            </div>
          </div>

          {/* =================================================
              HEADER ACTIONS
          ================================================= */}

          <div
            className="
              flex
              items-center
              gap-2
              sm:gap-3
            "
          >
            {/* REAL NOTIFICATION BELL */}

            <CustomerNotificationBell />

            {/* Divider */}

            <div
              className="
                hidden
                h-8
                w-px
                bg-slate-200
                sm:block
              "
            />

            {/* Profile */}

            <Link
              to="/customer/profile"
              className="
                flex
                items-center
                gap-2
                rounded-xl
                p-1
                pr-2
                transition
                hover:bg-slate-50
              "
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-br
                  from-blue-600
                  to-indigo-600
                  text-xs
                  font-bold
                  text-white
                "
              >
                {initials}
              </div>

              <div
                className="
                  hidden
                  max-w-[120px]
                  sm:block
                "
              >
                <p
                  className="
                    truncate
                    text-xs
                    font-bold
                    text-slate-800
                  "
                >
                  {displayName}
                </p>

                <p className="text-[10px] text-slate-400">
                  Customer
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* =================================================
            CONTENT
        ================================================= */}

        <main
          className="
            relative
            flex-1
            overflow-hidden
          "
        >
          {/* Background decoration */}

          <div
            className="
              pointer-events-none
              absolute
              -right-32
              -top-32
              h-80
              w-80
              rounded-full
              bg-blue-100/40
              blur-3xl
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -left-32
              bottom-0
              h-72
              w-72
              rounded-full
              bg-indigo-100/30
              blur-3xl
            "
          />

          <div
            className="
              relative
              p-4
              lg:p-8
            "
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}