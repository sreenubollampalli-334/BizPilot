import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function ManagerLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // ==========================================
  // USER
  // ==========================================

  const storedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const managerName = storedUser?.name || "Manager";

  const companyName =
    storedUser?.companyName ||
    localStorage.getItem("companyName") ||
    "BizPilot";

  const managerInitial =
    managerName.charAt(0).toUpperCase();

  // ==========================================
  // MENU
  // ==========================================

  const menuSections = [
    {
      title: "Overview",
      items: [
        {
          name: "Dashboard",
          path: "/manager/dashboard",
          icon: "📊"
        }
      ]
    },
    {
      title: "Business",
      items: [
        {
          name: "Customers",
          path: "/customers",
          icon: "👥"
        },
        {
          name: "Sales Orders",
          path: "/sales-orders",
          icon: "🛒"
        },
        {
          name: "Invoices",
          path: "/invoices",
          icon: "🧾"
        },
        {
          name: "Payments",
          path: "/payments",
          icon: "💳"
        }
      ]
    },
    {
      title: "Inventory",
      items: [
        {
          name: "Products",
          path: "/products",
          icon: "📦"
        },
        {
          name: "Inventory",
          path: "/inventory",
          icon: "📊"
        },
        {
          name: "Suppliers",
          path: "/suppliers",
          icon: "🏭"
        },
        {
          name: "Purchase Orders",
          path: "/purchase-orders",
          icon: "🛍️"
        }
      ]
    },
    {
      title: "Insights",
      items: [
        {
          name: "Reports",
          path: "/reports",
          icon: "📈"
        }
      ]
    }
  ];

  // ==========================================
  // ACTIVE
  // ==========================================

  const isActive = (path) => {
    return (
      location.pathname === path ||
      location.pathname.startsWith(path + "/")
    );
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("user");
    localStorage.removeItem("companyId");
    localStorage.removeItem("companyName");

    navigate("/login");
  };

  // ==========================================
  // PROFILE
  // ==========================================

  const handleProfile = () => {
    setProfileOpen(false);
    navigate("/manager/profile");
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col " +
          "border-r border-slate-200 bg-white shadow-xl " +
          "transition-transform duration-300 lg:translate-x-0 " +
          (sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full")
        }
      >

        <div className="flex h-full flex-col">

          {/* LOGO */}

          <div className="flex h-20 shrink-0 items-center border-b border-slate-100 px-6">

            <Link
              to="/manager/dashboard"
              className="flex items-center gap-3"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-bold text-white shadow-lg">
                B
              </div>

              <div>

                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  BizPilot
                </h1>

                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Business Platform
                </p>

              </div>

            </Link>

          </div>


          {/* COMPANY */}

          <div className="mx-4 mt-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-4">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
                🏢
              </div>

              <div className="min-w-0">

                <p className="truncate text-sm font-bold text-slate-800">
                  {companyName}
                </p>

                <div className="mt-1 flex items-center gap-2">

                  <span className="h-2 w-2 rounded-full bg-emerald-500" />

                  <span className="text-xs font-medium text-slate-500">
                    Manager Workspace
                  </span>

                </div>

              </div>

            </div>

          </div>


          {/* NAVIGATION */}

          <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">

            {menuSections.map((section) => (
              <div key={section.title}>

                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                  {section.title}
                </p>

                <div className="space-y-1">

                  {section.items.map((item) => {

                    const active = isActive(item.path);

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={
                          "group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 " +
                          (
                            active
                              ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                              : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                          )
                        }
                      >

                        {active && (
                          <span className="absolute left-0 h-6 w-1 rounded-r-full bg-white" />
                        )}

                        <span
                          className={
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg " +
                            (
                              active
                                ? "bg-white/15"
                                : "bg-slate-50 group-hover:bg-blue-50"
                            )
                          }
                        >
                          {item.icon}
                        </span>

                        <span>
                          {item.name}
                        </span>

                        {active && (
                          <span className="ml-auto">
                            →
                          </span>
                        )}

                      </Link>
                    );
                  })}

                </div>

              </div>
            ))}

          </nav>


          {/* PROFILE */}

          <div className="shrink-0 border-t border-slate-100 p-4">

            {profileOpen && (
              <div className="mb-2 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">

                <button
                  onClick={handleProfile}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                >
                  <span>👤</span>
                  My Profile
                </button>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <span>🚪</span>
                  Logout
                </button>

              </div>
            )}

            <button
              onClick={() =>
                setProfileOpen(!profileOpen)
              }
              className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-slate-50"
            >

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
                {managerInitial}
              </div>

              <div className="min-w-0 flex-1">

                <p className="truncate text-sm font-semibold text-slate-800">
                  {managerName}
                </p>

                <p className="truncate text-xs text-slate-400">
                  Manager
                </p>

              </div>

              <span className="text-slate-400">
                ⋮
              </span>

            </button>

          </div>

        </div>

      </aside>


      {/* MAIN */}

      <div className="min-w-0 lg:ml-72">

        {/* HEADER */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

          {/* LEFT */}

          <div className="flex items-center gap-4">

            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              ☰
            </button>

            <div>

              <p className="hidden text-xs font-medium text-slate-400 sm:block">
                Manager Workspace
              </p>

              <h2 className="text-sm font-semibold text-slate-800 sm:text-base">
                {location.pathname === "/manager/dashboard"
                  ? "Business Overview"
                  : "Business Operations"}
              </h2>

            </div>

          </div>


          {/* RIGHT */}

          <div className="flex items-center gap-3">

            {/* ONLINE */}

            <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 sm:flex">

              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-xs font-semibold text-emerald-700">
                Online
              </span>

            </div>


            {/* NOTIFICATIONS */}

            <button
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg transition hover:border-blue-200 hover:bg-blue-50"
              title="Notifications"
            >

              🔔

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />

            </button>


            {/* PROFILE */}

            <button
              onClick={() =>
                navigate("/manager/profile")
              }
              className="flex items-center gap-3 rounded-xl p-1.5 pr-2 transition hover:bg-slate-50"
            >

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
                {managerInitial}
              </div>

              <div className="hidden text-left md:block">

                <p className="max-w-[120px] truncate text-sm font-semibold text-slate-800">
                  {managerName}
                </p>

                <p className="text-xs text-slate-400">
                  Manager
                </p>

              </div>

            </button>

          </div>

        </header>


        {/* CONTENT */}

        <main className="min-h-[calc(100vh-5rem)] bg-slate-50 p-4 sm:p-6 lg:p-8">
          {children}
        </main>


        {/* FOOTER */}

        <footer className="border-t border-slate-200 bg-white px-6 py-4">

          <div className="flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">

            <p>
              © 2026 BizPilot
            </p>

            <p>
              Manager Workspace
            </p>

          </div>

        </footer>

      </div>

    </div>
  );
}