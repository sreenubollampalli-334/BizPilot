import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  Sparkles,
} from "lucide-react";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080";

export default function Register() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    phone: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(false);

  // =========================================================
  // HANDLE INPUT
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  // =========================================================
  // STEP 1 VALIDATION
  // =========================================================

  const continueStep = (event) => {
    event.preventDefault();

    setError("");

    const name = form.name.trim();
    const email = form.email.trim();
    const password = form.password;
    const confirmPassword =
      form.confirmPassword;

    if (!name) {
      setError("Please enter your full name.");
      return;
    }

    if (name.length < 2) {
      setError(
        "Name must be at least 2 characters."
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
      )
    ) {
      setError(
        "Please enter a valid email address."
      );
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    setStep(2);
  };

  // =========================================================
  // REGISTER
  // =========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    const companyName =
      form.companyName.trim();

    if (!companyName) {
      setError(
        "Please enter your company name."
      );
      return;
    }

    if (companyName.length < 2) {
      setError(
        "Company name must be at least 2 characters."
      );
      return;
    }

    if (companyName.length > 150) {
      setError(
        "Company name cannot exceed 150 characters."
      );
      return;
    }

    try {
      setLoading(true);

      /*
       * IMPORTANT
       *
       * This body exactly matches:
       *
       * RegisterRequest.java
       *
       * name
       * email
       * password
       * phone
       * companyName
       */

      const response = await axios.post(
        `${API_URL}/api/auth/register`,
        {
          name: form.name.trim(),

          email: form.email
            .trim()
            .toLowerCase(),

          password: form.password,

          phone:
            form.phone.trim() || null,

          companyName:
            form.companyName.trim(),
        }
      );

      console.log(
        "Registration successful:",
        response.data
      );

      /*
       * Backend returns UserResponse,
       * NOT AuthResponse.
       *
       * Therefore there is no JWT here.
       */

      setSuccess(true);

      /*
       * Give the user a moment to see
       * the successful registration state.
       */

      setTimeout(() => {
        navigate("/login", {
          state: {
            message:
              "Your BizPilot account was created successfully. Please sign in.",
            email: form.email
              .trim()
              .toLowerCase(),
          },
        });
      }, 1500);

    } catch (err) {
      console.error(
        "Registration error:",
        err
      );

      let message =
        "Unable to create your BizPilot account.";

      if (err.response) {
        const data =
          err.response.data;

        /*
         * Spring validation errors
         */

        if (
          data?.errors &&
          typeof data.errors === "object"
        ) {
          const firstError =
            Object.values(data.errors)[0];

          if (firstError) {
            message = firstError;
          }
        }

        /*
         * Standard message
         */

        else if (
          typeof data?.message ===
          "string"
        ) {
          message = data.message;
        }

        /*
         * Backend sometimes returns
         * plain text
         */

        else if (
          typeof data === "string"
        ) {
          message = data;
        }

        /*
         * Common Spring validation format
         */

        else if (
          data?.detail
        ) {
          message = data.detail;
        }
      } else if (
        err.request
      ) {
        message =
          "Cannot connect to the BizPilot server. Please make sure the backend is running.";
      }

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // SUCCESS SCREEN
  // =========================================================

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5">

        <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-8 text-center text-white shadow-2xl backdrop-blur-xl">

          <div className="absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />

          <div className="relative">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 className="h-10 w-10 text-emerald-400" />
            </div>

            <h1 className="mt-6 text-3xl font-black">
              Welcome to BizPilot 🎉
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Your business account has been
              successfully created.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-left">

              <p className="text-xs text-slate-500">
                Business
              </p>

              <p className="mt-1 font-bold">
                {form.companyName}
              </p>

              <p className="mt-3 text-xs text-slate-500">
                Account
              </p>

              <p className="mt-1 text-sm font-semibold">
                {form.email}
              </p>

            </div>

            <p className="mt-6 text-xs text-slate-500">
              Redirecting you to login...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* =================================================
            LEFT SIDE
        ================================================= */}

        <div className="relative hidden overflow-hidden lg:flex">

          <div className="absolute inset-0 bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-950" />

          <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-400/20 blur-[120px]" />

          <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-400/20 blur-[120px]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">

            {/* Logo */}

            <Link
              to="/"
              className="flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-black text-blue-700 shadow-lg">
                B
              </div>

              <div>
                <p className="text-xl font-black">
                  BizPilot
                </p>

                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-blue-200">
                  Business OS
                </p>
              </div>
            </Link>

            {/* Main message */}

            <div className="max-w-xl">

              <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-4 py-2 text-xs font-bold text-blue-100">
                <Sparkles className="h-3.5 w-3.5" />
                Start growing smarter
              </div>

              <h1 className="mt-6 text-5xl font-black leading-tight xl:text-6xl">
                Your business.
                <br />
                One powerful
                <br />

                <span className="text-cyan-300">
                  workspace.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 text-blue-100">
                Set up BizPilot once and bring
                customers, orders, invoices,
                payments and insights together.
              </p>

              <div className="mt-8 space-y-4">

                {[
                  "Customer and order management",
                  "Connected invoicing and payments",
                  "Owner, Manager and Customer portals",
                  "Business analytics and notifications",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm font-semibold"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-300" />

                    {item}
                  </div>
                ))}

              </div>
            </div>

            <p className="text-xs text-blue-200/70">
              Run your business. Not the paperwork.
            </p>
          </div>
        </div>

        {/* =================================================
            RIGHT SIDE
        ================================================= */}

        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-950 sm:px-8">

          <div className="w-full max-w-lg">

            {/* Mobile logo */}

            <Link
              to="/"
              className="mb-10 flex items-center gap-3 lg:hidden"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 font-black text-white">
                B
              </div>

              <span className="text-xl font-black">
                BizPilot
              </span>
            </Link>

            {/* Heading */}

            <div>

              <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
                Create your business
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                Let's get you started.
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create your account and set up your
                business in a few simple steps.
              </p>

            </div>

            {/* Progress */}

            <div className="mt-8 flex items-center gap-3">

              <StepIndicator
                number="1"
                label="Account"
                active={step === 1}
                completed={step > 1}
              />

              <div className="h-px flex-1 bg-slate-200" />

              <StepIndicator
                number="2"
                label="Business"
                active={step === 2}
                completed={false}
              />

            </div>

            {/* Error */}

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-5 text-red-700">
                {error}
              </div>
            )}

            {/* =================================================
                STEP 1
            ================================================= */}

            {step === 1 ? (

              <form
                onSubmit={continueStep}
                className="mt-8 space-y-5"
              >

                <Input
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  icon={<User />}
                />

                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  icon={<Mail />}
                />

                <Input
                  label="Password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  icon={<Lock />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (current) =>
                            !current
                        )
                      }
                      className="outline-none"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                />

                <Input
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  value={
                    form.confirmPassword
                  }
                  onChange={handleChange}
                  placeholder="Enter password again"
                  icon={<Lock />}
                />

                <button
                  type="submit"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  Continue

                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </button>

              </form>

            ) : (

              /* =================================================
                 STEP 2
              ================================================= */

              <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
              >

                <Input
                  label="Company Name"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Your company name"
                  icon={<Building2 />}
                />

                <Input
                  label="Phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  icon={<Phone />}
                />

                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">

                  <p className="text-sm font-bold text-blue-900">
                    You're almost there.
                  </p>

                  <p className="mt-1 text-xs leading-5 text-blue-700">
                    BizPilot will create your company
                    account and you will become its
                    first user.
                  </p>

                </div>

                <div className="flex gap-3">

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setStep(1);
                      setError("");
                    }}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {loading
                      ? "Creating..."
                      : "Create My Business"}

                    {!loading && (
                      <ArrowRight className="h-4 w-4" />
                    )}

                  </button>

                </div>

              </form>
            )}

            {/* Login */}

            <p className="mt-8 text-center text-sm text-slate-500">
              Already have an account?{" "}

              <Link
                to="/login"
                className="font-bold text-blue-600 hover:text-blue-700"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-5 text-center text-[11px] leading-5 text-slate-400">
              By creating an account, you agree to
              BizPilot's terms and privacy policy.
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// INPUT
// =========================================================

function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  icon,
  rightIcon,
}) {
  return (
    <div>

      <label className="mb-2 block text-xs font-bold text-slate-700">
        {label}
      </label>

      <div className="relative">

        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </span>

        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-11 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        />

        {rightIcon && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            {rightIcon}
          </span>
        )}

      </div>
    </div>
  );
}

// =========================================================
// STEP INDICATOR
// =========================================================

function StepIndicator({
  number,
  label,
  active,
  completed,
}) {
  return (
    <div className="flex items-center gap-2">

      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${
          completed
            ? "bg-emerald-500 text-white"
            : active
            ? "bg-blue-600 text-white"
            : "bg-slate-200 text-slate-500"
        }`}
      >
        {completed
          ? "✓"
          : number}
      </div>

      <span
        className={`hidden text-xs font-bold sm:block ${
          active
            ? "text-slate-900"
            : "text-slate-400"
        }`}
      >
        {label}
      </span>

    </div>
  );
}