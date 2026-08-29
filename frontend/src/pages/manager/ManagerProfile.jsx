import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function ManagerProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD MANAGER PROFILE
  // ==========================================

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await axios.get(
          `${API_URL}/api/manager/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        console.log(
          "MANAGER PROFILE:",
          response.data
        );

        const data = response.data;

        setUser(data);

        setName(data.name || "");
        setPhone(data.phone || "");
      } catch (err) {
        console.error(
          "MANAGER PROFILE ERROR:",
          err
        );

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("tokenType");

          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load manager profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      const token =
        localStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/api/manager/profile`,
        {
          name: name.trim(),
          phone: phone.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      console.log(
        "UPDATED MANAGER PROFILE:",
        response.data
      );

      const updatedUser =
        response.data;

      setUser(updatedUser);

      setName(
        updatedUser.name || ""
      );

      setPhone(
        updatedUser.phone || ""
      );

      // ========================================
      // UPDATE LOCAL STORAGE
      // ========================================

      const storedUser =
        JSON.parse(
          localStorage.getItem("user") || "{}"
        );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...updatedUser
        })
      );

      setSuccess(
        "Profile updated successfully."
      );
    } catch (err) {
      console.error(
        "UPDATE MANAGER PROFILE ERROR:",
        err
      );

      if (err.response?.status === 403) {
        setError(
          "You do not have permission to update this profile."
        );
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to update profile."
        );
      }
    } finally {
      setSaving(false);
    }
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
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>

          <p className="mt-4 text-sm text-gray-500">
            Loading your profile...
          </p>

        </div>
      </div>
    );
  }

  // ==========================================
  // USER DATA
  // ==========================================

  const managerName =
    user?.name || "Manager";

  const managerEmail =
    user?.email || "—";

  const companyName =
    user?.companyName || "—";

  const companyId =
    user?.companyId || "—";

  const status =
    user?.status || "ACTIVE";

  const initial =
    managerName
      .charAt(0)
      .toUpperCase();

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>

          <p className="text-sm font-semibold text-blue-600">
            Manager Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal account information.
          </p>

        </div>

        <button
          onClick={() =>
            navigate("/manager/dashboard")
          }
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          ← Dashboard
        </button>

      </div>


      {/* ======================================
          ALERTS
      ====================================== */}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>✓</span>
          <span>{success}</span>
        </div>
      )}


      {/* ======================================
          PROFILE HERO
      ====================================== */}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

        {/* COVER */}

        <div className="h-36 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
        </div>


        {/* PROFILE */}

        <div className="px-6 pb-8 sm:px-8">

          <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end">

            {/* AVATAR */}

            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl font-bold text-white shadow-lg">
              {initial}
            </div>


            {/* NAME */}

            <div className="flex-1">

              <h2 className="text-2xl font-bold text-slate-900">
                {managerName}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {managerEmail}
              </p>

            </div>


            {/* ROLE */}

            <div>

              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                👔 Manager
              </span>

            </div>

          </div>

        </div>

      </div>


      {/* ======================================
          CONTENT GRID
      ====================================== */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">


        {/* ====================================
            PERSONAL INFORMATION
        ==================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

          <div className="mb-6 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
              👤
            </div>

            <div>

              <h2 className="font-semibold text-slate-900">
                Personal Information
              </h2>

              <p className="text-xs text-slate-400">
                Update your personal details
              </p>

            </div>

          </div>


          <form
            onSubmit={handleSave}
            className="space-y-5"
          >

            {/* NAME */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Enter your name"
              />

            </div>


            {/* EMAIL */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                value={managerEmail}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
              />

              <p className="mt-1 text-xs text-slate-400">
                Email cannot be changed from this page.
              </p>

            </div>


            {/* PHONE */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Enter your phone number"
              />

            </div>


            {/* SAVE */}

            <div className="flex justify-end pt-2">

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>

            </div>

          </form>

        </div>


        {/* ====================================
            BUSINESS INFORMATION
        ==================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl">
              🏢
            </div>

            <div>

              <h2 className="font-semibold text-slate-900">
                Business
              </h2>

              <p className="text-xs text-slate-400">
                Workspace information
              </p>

            </div>

          </div>


          <div className="space-y-5">

            {/* COMPANY */}

            <div>

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Company
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {companyName}
              </p>

            </div>


            {/* COMPANY ID */}

            <div>

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Company ID
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {companyId}
              </p>

            </div>


            {/* ROLE */}

            <div>

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Role
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                Manager
              </p>

            </div>


            {/* STATUS */}

            <div>

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Account Status
              </p>

              <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">

                <span className="h-2 w-2 rounded-full bg-green-500">
                </span>

                {status}

              </span>

            </div>

          </div>

        </div>

      </div>


      {/* ======================================
          SECURITY / ACCESS CARD
      ====================================== */}

      <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">

        <div className="flex items-start gap-4">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
            🔐
          </div>

          <div>

            <h2 className="font-semibold text-slate-900">
              Manager Account
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              You can update your own personal information.
              Company settings and team administration remain
              restricted to the company owner.
            </p>

          </div>

        </div>

      </div>


      {/* ======================================
          ACCOUNT ACTIONS
      ====================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-900">
          Account Actions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage your current BizPilot session.
        </p>


        <div className="mt-5 flex flex-wrap gap-3">

          <button
            onClick={() =>
              navigate("/manager/dashboard")
            }
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            ← Back to Dashboard
          </button>


          <button
            onClick={handleLogout}
            className="rounded-xl bg-red-50 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
          >
            Logout
          </button>

        </div>

      </div>

    </div>
  );
}