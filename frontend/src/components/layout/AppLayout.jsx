import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const menuItems = [
  {
    section: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: "⌂"
      }
    ]
  },
  {
    section: "BUSINESS",
    items: [
      {
        name: "Customers",
        path: "/customers",
        icon: "♙"
      },
      {
        name: "Invoices",
        path: "/invoices",
        icon: "▤"
      },
      {
        name: "Payments",
        path: "/payments",
        icon: "₹"
      },
      {
        name: "Sales Orders",
        path: "/sales-orders",
        icon: "◫"
      }
    ]
  },
  {
    section: "ANALYTICS",
    items: [
      {
        name: "Reports",
        path: "/reports",
        icon: "◒"
      }
    ]
  }
];

export default function AppLayout({ children }) {

  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("tokenType");

    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-72
          border-r border-slate-200
          bg-white
          transition-transform duration-300
          lg:translate-x-0
          ${sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"}
        `}
      >

        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-lg shadow-blue-600/20">
            B
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              BizPilot
            </h1>

            <p className="text-xs text-slate-400">
              Business management
            </p>
          </div>

        </div>

        {/* Navigation */}
        <nav className="px-4 py-6">

          {menuItems.map((section) => (

            <div
              key={section.section}
              className="mb-7"
            >

              <p className="mb-3 px-3 text-[11px] font-bold tracking-widest text-slate-400">
                {section.section}
              </p>

              <div className="space-y-1">

                {section.items.map((item) => (

                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `
                      group flex items-center gap-3
                      rounded-xl px-3 py-3
                      text-sm font-medium
                      transition-all duration-200
                      ${
                        isActive
                          ? "bg-blue-50 text-blue-700 shadow-sm"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }
                      `
                    }
                  >

                    {({ isActive }) => (
                      <>
                        <span
                          className={`
                            flex h-9 w-9 items-center justify-center
                            rounded-lg text-sm
                            ${
                              isActive
                                ? "bg-blue-600 text-white"
                                : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                            }
                          `}
                        >
                          {item.icon}
                        </span>

                        <span>
                          {item.name}
                        </span>
                      </>
                    )}

                  </NavLink>

                ))}

              </div>

            </div>

          ))}

        </nav>

        {/* User section */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-100 bg-white p-4">

          <div className="flex items-center gap-3 rounded-xl p-2">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-semibold">
                {user.name || "User"}
              </p>

              <p className="truncate text-xs text-slate-400">
                {user.email || "user@example.com"}
              </p>

            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              title="Logout"
            >
              ↪
            </button>

          </div>

        </div>

      </aside>

      {/* Main area */}
      <div className="lg:pl-72">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 lg:hidden"
          >
            ☰
          </button>

          <div className="hidden lg:block">

            <p className="text-sm text-slate-400">
              Business workspace
            </p>

            <p className="text-sm font-semibold">
              Welcome back, {user.name || "User"}
            </p>

          </div>

          <div className="ml-auto flex items-center gap-3">

            {/* Search */}
            <button className="hidden items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-400 transition hover:border-slate-300 hover:bg-slate-50 sm:flex">
              <span>⌕</span>
              <span>Search</span>
              <span className="ml-4 rounded bg-slate-100 px-2 py-0.5 text-xs">
                Ctrl K
              </span>
            </button>

            {/* Notification */}
            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50">
              ♢

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
            </button>

            {/* Avatar */}
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

          </div>

        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-5rem)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>

    </div>
  );
}