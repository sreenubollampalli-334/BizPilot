import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  Menu,
  Package,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";

const features = [
  {
    icon: Users,
    title: "Customer Management",
    description:
      "Keep customer information, contacts and account activity organized in one place.",
  },
  {
    icon: Package,
    title: "Sales Orders",
    description:
      "Create, track and manage orders from confirmation through delivery.",
  },
  {
    icon: FileText,
    title: "Smart Invoicing",
    description:
      "Create professional invoices and keep your billing workflow connected.",
  },
  {
    icon: CreditCard,
    title: "Online Payments",
    description:
      "Let customers pay invoices securely through your Razorpay integration.",
  },
  {
    icon: BarChart3,
    title: "Business Analytics",
    description:
      "Understand revenue, orders, invoices and outstanding payments at a glance.",
  },
  {
    icon: Bell,
    title: "Customer Notifications",
    description:
      "Keep customers informed about orders, invoices and successful payments.",
  },
];

const portals = [
  {
    label: "OWNER",
    title: "See the whole business.",
    description:
      "Get control over your company's performance, revenue, customers and team.",
    icon: "👑",
  },
  {
    label: "MANAGER",
    title: "Keep operations moving.",
    description:
      "Manage customers, orders, invoices and payments from one operational workspace.",
    icon: "💼",
  },
  {
    label: "CUSTOMER",
    title: "Give customers their own workspace.",
    description:
      "Customers can view orders, invoices, payments and notifications without accessing your internal operations.",
    icon: "👤",
  },
];

function AnimatedCounter({
  value,
  suffix = "",
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const steps = 40;
    const increment = value / steps;

    const timer = setInterval(() => {
      start += increment;

      if (start >= value) {
        start = value;
        clearInterval(timer);
      }

      setDisplay(Math.floor(start));
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <>
      {display.toLocaleString()}
      {suffix}
    </>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [mobileMenu, setMobileMenu] =
    useState(false);

  const { scrollYProgress } = useScroll();

  const heroY = useTransform(
    scrollYProgress,
    [0, 0.3],
    [0, -80]
  );

  const heroOpacity = useTransform(
    scrollYProgress,
    [0, 0.25],
    [1, 0.15]
  );

  const scrollToSection = (id) => {
    setMobileMenu(false);

    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
      });
  };

  return (
    <div className="min-h-screen overflow-hidden bg-slate-950 text-white">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">

          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 font-black shadow-lg shadow-blue-500/20">
              B
            </div>

            <div>
              <p className="text-lg font-black tracking-tight">
                BizPilot
              </p>

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-blue-300">
                Business OS
              </p>
            </div>
          </Link>

          {/* Desktop navigation */}

          <nav className="hidden items-center gap-8 md:flex">
            <button
              onClick={() =>
                scrollToSection("features")
              }
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Features
            </button>

            <button
              onClick={() =>
                scrollToSection("workflow")
              }
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              How it works
            </button>

            <button
              onClick={() =>
                scrollToSection("portals")
              }
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Solutions
            </button>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => navigate("/login")}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Sign In
            </button>

            <button
              onClick={() => navigate("/register")}
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Get Started
            </button>
          </div>

          {/* Mobile menu */}

          <button
            onClick={() =>
              setMobileMenu(!mobileMenu)
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 md:hidden"
          >
            {mobileMenu ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-white/5 bg-slate-950 px-5 py-5 md:hidden">
            <div className="space-y-2">
              <button
                onClick={() =>
                  scrollToSection("features")
                }
                className="block w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-300 hover:bg-white/5"
              >
                Features
              </button>

              <button
                onClick={() =>
                  scrollToSection("workflow")
                }
                className="block w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-300 hover:bg-white/5"
              >
                How it works
              </button>

              <button
                onClick={() =>
                  scrollToSection("portals")
                }
                className="block w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-300 hover:bg-white/5"
              >
                Solutions
              </button>

              <div className="border-t border-white/5 pt-3">
                <button
                  onClick={() =>
                    navigate("/login")
                  }
                  className="w-full rounded-xl px-4 py-3 text-sm font-bold text-slate-300"
                >
                  Sign In
                </button>

                <button
                  onClick={() =>
                    navigate("/register")
                  }
                  className="mt-2 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-950"
                >
                  Create Your Business
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative min-h-screen overflow-hidden pt-32">

        {/* Animated background */}

        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[650px] w-[650px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[140px]" />

          <motion.div
            animate={{
              x: [0, 80, -40, 0],
              y: [0, -30, 60, 0],
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -left-32 top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]"
          />

          <motion.div
            animate={{
              x: [0, -60, 40, 0],
              y: [0, 50, -30, 0],
            }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-32 top-60 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]"
          />

          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        <motion.div
          style={{
            y: heroY,
            opacity: heroOpacity,
          }}
          className="relative mx-auto max-w-7xl px-5 lg:px-8"
        >
          <div className="mx-auto max-w-4xl text-center">

            {/* Badge */}

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
              }}
              className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-bold text-blue-200"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Your business, one intelligent workspace
            </motion.div>

            {/* Heading */}

            <motion.h1
              initial={{
                opacity: 0,
                y: 25,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.1,
              }}
              className="text-5xl font-black leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-8xl"
            >
              Run your business.
              <br />

              <span className="bg-gradient-to-r from-blue-300 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
                Not the paperwork.
              </span>
            </motion.h1>

            <motion.p
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.25,
              }}
              className="mx-auto mt-7 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8"
            >
              BizPilot brings customers, orders,
              invoices, payments and business
              insights into one powerful workspace —
              so you can spend less time managing
              your business and more time growing it.
            </motion.p>

            {/* CTA */}

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.4,
              }}
              className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"
            >
              <button
                onClick={() =>
                  navigate("/register")
                }
                className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black text-slate-950 shadow-2xl shadow-blue-500/10 transition hover:-translate-y-1"
              >
                Make Your Business Easier
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </button>

              <button
                onClick={() =>
                  scrollToSection("workflow")
                }
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
              >
                See How It Works
                <ChevronDown className="h-4 w-4" />
              </button>
            </motion.div>

            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              transition={{
                delay: 0.8,
                duration: 0.8,
              }}
              className="mt-5 text-xs text-slate-500"
            >
              No complicated setup. Built for growing businesses.
            </motion.div>
          </div>

          {/* =================================================
              DASHBOARD VISUAL
          ================================================= */}

          <motion.div
            initial={{
              opacity: 0,
              y: 80,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            transition={{
              duration: 1,
              delay: 0.5,
              ease: "easeOut",
            }}
            className="relative mx-auto mt-20 max-w-6xl"
          >
            {/* Glow */}

            <div className="absolute inset-x-20 bottom-0 h-40 rounded-full bg-blue-500/30 blur-[100px]" />

            {/* Dashboard */}

            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.06] p-2 shadow-2xl shadow-blue-950/50 backdrop-blur-xl">

              <div className="overflow-hidden rounded-[22px] border border-white/10 bg-slate-900">

                {/* Browser header */}

                <div className="flex h-12 items-center gap-2 border-b border-white/5 px-5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />

                  <div className="ml-5 h-6 max-w-sm flex-1 rounded-lg bg-white/5" />
                </div>

                <div className="grid min-h-[420px] grid-cols-12">

                  {/* Sidebar */}

                  <div className="hidden border-r border-white/5 bg-slate-950/70 p-5 sm:col-span-3 sm:block">
                    <div className="mb-8 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-black">
                        B
                      </div>
                      <span className="text-sm font-bold">
                        BizPilot
                      </span>
                    </div>

                    {[
                      "Dashboard",
                      "Customers",
                      "Orders",
                      "Invoices",
                      "Payments",
                    ].map((item, index) => (
                      <div
                        key={item}
                        className={`mb-2 rounded-xl px-3 py-2.5 text-xs ${
                          index === 0
                            ? "bg-blue-600/20 font-bold text-blue-300"
                            : "text-slate-500"
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>

                  {/* Main dashboard */}

                  <div className="col-span-12 p-5 sm:col-span-9 sm:p-7">

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500">
                          Business overview
                        </p>

                        <h3 className="mt-1 text-xl font-black">
                          Good morning 👋
                        </h3>
                      </div>

                      <div className="hidden rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-400 sm:block">
                        This month
                      </div>
                    </div>

                    {/* KPI cards */}

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">

                      <DashboardCard
                        label="Revenue"
                        value="₹8.42L"
                        growth="+18.4%"
                      />

                      <DashboardCard
                        label="Orders"
                        value="128"
                        growth="+12.8%"
                      />

                      <DashboardCard
                        label="Outstanding"
                        value="₹1.24L"
                        growth="8 invoices"
                      />
                    </div>

                    {/* Chart */}

                    <div className="mt-4 rounded-2xl border border-white/5 bg-white/[0.025] p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-300">
                          Revenue overview
                        </p>

                        <p className="text-[10px] text-emerald-400">
                          ↑ 18.4%
                        </p>
                      </div>

                      <div className="mt-8 flex h-40 items-end gap-2 sm:gap-4">
                        {[35, 48, 42, 65, 58, 76, 70, 88, 78, 95, 82, 100].map(
                          (height, index) => (
                            <motion.div
                              key={index}
                              initial={{
                                height: 0,
                              }}
                              animate={{
                                height: `${height}%`,
                              }}
                              transition={{
                                duration: 0.8,
                                delay:
                                  0.8 +
                                  index * 0.06,
                              }}
                              className="flex-1 rounded-t-lg bg-gradient-to-t from-blue-600/80 to-cyan-400/80"
                            />
                          )
                        )}
                      </div>
                    </div>

                    {/* Activity */}

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <Activity
                        icon="✓"
                        title="Payment received"
                        text="₹48,500 · INV-042"
                      />

                      <Activity
                        icon="↗"
                        title="New order"
                        text="SO-128 · Confirmed"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating cards */}

            <FloatingCard
              className="-left-5 top-24 hidden lg:block"
              icon="✓"
              title="Payment received"
              text="₹48,500"
            />

            <FloatingCard
              className="-right-5 top-36 hidden lg:block"
              icon="🧾"
              title="New invoice"
              text="INV-042 · ₹24,800"
            />

            <FloatingCard
              className="-bottom-7 left-16 hidden lg:block"
              icon="📦"
              title="Order confirmed"
              text="SO-128"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-white/5 sm:grid-cols-4">
          <Stat
            value={128}
            label="Orders tracked"
          />

          <Stat
            value={94}
            label="Invoices managed"
          />

          <Stat
            value={3}
            label="Connected portals"
          />

          <Stat
            value={24}
            suffix="/7"
            label="Business visibility"
          />
        </div>
      </section>

      {/* =====================================================
          FEATURES
      ===================================================== */}

      <section
        id="features"
        className="relative bg-white py-28 text-slate-950"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">

          <SectionHeading
            eyebrow="Everything connected"
            title="One workspace for your entire business."
            description="BizPilot connects the everyday pieces of your business so information flows naturally from customer to order, invoice and payment."
          />

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(
              (feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={{
                      opacity: 0,
                      y: 25,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{
                      once: true,
                      amount: 0.2,
                    }}
                    transition={{
                      delay: index * 0.07,
                    }}
                    whileHover={{
                      y: -6,
                    }}
                    className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/10"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3 className="mt-6 text-lg font-black">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {feature.description}
                    </p>

                    <div className="mt-5 flex items-center gap-1 text-xs font-bold text-blue-600 opacity-0 transition group-hover:opacity-100">
                      Explore
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </motion.div>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          WORKFLOW
      ===================================================== */}

      <section
        id="workflow"
        className="relative overflow-hidden bg-slate-900 py-28"
      >
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">

          <SectionHeading
            dark
            eyebrow="Connected workflow"
            title="From order to payment. Without the chaos."
            description="Every important business event stays connected, giving you and your customers a clear view of what's happening."
          />

          <div className="relative mt-20">

            <div className="absolute left-[10%] right-[10%] top-14 hidden h-px bg-gradient-to-r from-blue-500/20 via-blue-400 to-indigo-500/20 lg:block" />

            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
              <WorkflowStep
                number="01"
                icon={<Users />}
                title="Customer"
                text="Create and manage customer relationships."
              />

              <WorkflowStep
                number="02"
                icon={<Package />}
                title="Order"
                text="Create and track sales orders."
              />

              <WorkflowStep
                number="03"
                icon={<FileText />}
                title="Invoice"
                text="Generate connected invoices."
              />

              <WorkflowStep
                number="04"
                icon={<CreditCard />}
                title="Payment"
                text="Accept secure online payments."
              />

              <WorkflowStep
                number="05"
                icon={<BarChart3 />}
                title="Insights"
                text="Turn activity into business visibility."
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          PORTALS
      ===================================================== */}

      <section
        id="portals"
        className="bg-slate-50 py-28 text-slate-950"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">

          <SectionHeading
            eyebrow="Built for every role"
            title="One platform. Three powerful experiences."
            description="Everyone gets exactly the tools they need — without exposing the parts of the business they shouldn't see."
          />

          <div className="mt-16 grid gap-5 lg:grid-cols-3">
            {portals.map(
              (portal, index) => (
                <motion.div
                  key={portal.label}
                  initial={{
                    opacity: 0,
                    y: 30,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                  }}
                  transition={{
                    delay: index * 0.1,
                  }}
                  className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm"
                >
                  <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-blue-50 blur-2xl" />

                  <div className="relative">
                    <div className="text-4xl">
                      {portal.icon}
                    </div>

                    <p className="mt-8 text-[10px] font-black tracking-[0.2em] text-blue-600">
                      {portal.label}
                    </p>

                    <h3 className="mt-2 text-2xl font-black tracking-tight">
                      {portal.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {portal.description}
                    </p>

                    <div className="mt-8 flex items-center gap-2 text-xs font-bold text-slate-700">
                      Role-based access
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          CUSTOMER EXPERIENCE
      ===================================================== */}

      <section className="bg-white py-28 text-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2 lg:px-8">

          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
              Customer experience
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
              Give customers visibility.
              <span className="text-blue-600">
                {" "}Keep control.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-500">
              Your customers get their own secure portal
              to track orders, view invoices, make payments
              and receive important notifications.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Dedicated customer dashboard",
                "Order and invoice visibility",
                "Secure Razorpay payments",
                "Payment history",
                "Real-time notifications",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm font-semibold text-slate-700"
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <CustomerPreview />
        </div>
      </section>

      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="relative overflow-hidden bg-slate-950 py-32">
        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-[140px]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-5 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-400/10">
            <Zap className="h-6 w-6 text-blue-300" />
          </div>

          <h2 className="mt-7 text-4xl font-black tracking-tight sm:text-6xl">
            Ready to make your
            <br />
            business easier?
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-400">
            Bring your customers, orders, invoices and
            payments together with BizPilot.
          </p>

          <button
            onClick={() =>
              navigate("/register")
            }
            className="group mt-9 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-black text-slate-950 shadow-2xl transition hover:-translate-y-1"
          >
            Create Your Business
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="border-t border-white/5 bg-slate-950">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-black">
                B
              </div>

              <div>
                <p className="font-black">
                  BizPilot
                </p>

                <p className="text-[10px] text-slate-500">
                  Run your business. Not the paperwork.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-semibold text-slate-500">
              <button
                onClick={() =>
                  scrollToSection("features")
                }
                className="hover:text-white"
              >
                Features
              </button>

              <button
                onClick={() =>
                  scrollToSection("workflow")
                }
                className="hover:text-white"
              >
                How it works
              </button>

              <button
                onClick={() =>
                  navigate("/login")
                }
                className="hover:text-white"
              >
                Sign In
              </button>

              <button
                onClick={() =>
                  navigate("/register")
                }
                className="hover:text-white"
              >
                Get Started
              </button>
            </div>
          </div>

          <div className="mt-8 border-t border-white/5 pt-6 text-center text-xs text-slate-600 md:text-left">
            © 2026 BizPilot. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

// =========================================================
// COMPONENTS
// =========================================================

function DashboardCard({
  label,
  value,
  growth,
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-4">
      <p className="text-[10px] text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-lg font-black">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-emerald-400">
        {growth}
      </p>
    </div>
  );
}

function Activity({
  icon,
  title,
  text,
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.025] p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-sm text-emerald-400">
        {icon}
      </div>

      <div>
        <p className="text-xs font-bold text-slate-300">
          {title}
        </p>

        <p className="mt-1 text-[10px] text-slate-500">
          {text}
        </p>
      </div>
    </div>
  );
}

function FloatingCard({
  className,
  icon,
  title,
  text,
}) {
  return (
    <motion.div
      animate={{
        y: [0, -10, 0],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={`absolute z-10 rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-2xl backdrop-blur-xl ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-sm">
          {icon}
        </div>

        <div>
          <p className="text-xs font-bold text-white">
            {title}
          </p>

          <p className="mt-1 text-[10px] text-slate-500">
            {text}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function Stat({
  value,
  suffix = "",
  label,
}) {
  return (
    <div className="px-5 py-8 text-center">
      <p className="text-2xl font-black sm:text-3xl">
        <AnimatedCounter
          value={value}
          suffix={suffix}
        />
      </p>

      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p
        className={`text-xs font-black uppercase tracking-[0.2em] ${
          dark
            ? "text-blue-300"
            : "text-blue-600"
        }`}
      >
        {eyebrow}
      </p>

      <h2
        className={`mt-4 text-4xl font-black tracking-tight sm:text-5xl ${
          dark
            ? "text-white"
            : "text-slate-950"
        }`}
      >
        {title}
      </h2>

      <p
        className={`mt-5 text-base leading-7 ${
          dark
            ? "text-slate-400"
            : "text-slate-500"
        }`}
      >
        {description}
      </p>
    </div>
  );
}

function WorkflowStep({
  number,
  icon,
  title,
  text,
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
      }}
      className="relative text-center"
    >
      <div className="relative z-10 mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-blue-400/20 bg-slate-900 shadow-xl shadow-blue-500/10">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-300">
          {icon}
        </div>
      </div>

      <p className="mt-5 text-[10px] font-black tracking-[0.2em] text-blue-400">
        {number}
      </p>

      <h3 className="mt-2 font-black text-white">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-[180px] text-xs leading-5 text-slate-500">
        {text}
      </p>
    </motion.div>
  );
}

function CustomerPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">

      <div className="absolute -inset-8 rounded-[40px] bg-blue-500/10 blur-3xl" />

      <div className="relative overflow-hidden rounded-[30px] border border-slate-200 bg-slate-950 p-2 shadow-2xl">

        <div className="rounded-[24px] bg-white p-5">

          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                Customer portal
              </p>

              <h3 className="mt-1 text-lg font-black text-slate-950">
                Welcome back, Ravi
              </h3>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-xs font-bold text-white">
              RK
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 p-5 text-white">
            <p className="text-[10px] text-blue-100">
              Outstanding
            </p>

            <p className="mt-1 text-2xl font-black">
              ₹1,61,904
            </p>

            <div className="mt-4 flex items-center justify-between text-[10px] text-blue-100">
              <span>3 invoices</span>
              <span>View invoices →</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <MiniStat
              value="12"
              label="Orders"
            />

            <MiniStat
              value="8"
              label="Invoices"
            />

            <MiniStat
              value="6"
              label="Payments"
            />
          </div>

          <div className="mt-4 space-y-2">
            <MiniActivity
              icon="📦"
              title="SO-009"
              status="Confirmed"
            />

            <MiniActivity
              icon="💳"
              title="Payment received"
              status="₹48,500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({
  value,
  label,
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center">
      <p className="font-black text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-[9px] font-bold text-slate-400">
        {label}
      </p>
    </div>
  );
}

function MiniActivity({
  icon,
  title,
  status,
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
      <div className="flex items-center gap-2">
        <span className="text-sm">
          {icon}
        </span>

        <span className="text-xs font-bold text-slate-700">
          {title}
        </span>
      </div>

      <span className="text-[10px] font-bold text-emerald-600">
        {status}
      </span>
    </div>
  );
}