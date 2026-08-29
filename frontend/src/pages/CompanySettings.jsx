import { useEffect, useState } from "react";
import {
  getCompany,
  updateCompany
} from "../api/companyApi";


// ==========================================
// MAIN COMPONENT
// ==========================================

export default function CompanySettings() {

  const [companyId, setCompanyId] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");


  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: ""
  });


  // ==========================================
  // GET COMPANY ID
  // ==========================================

  const getStoredCompanyId = () => {

    const user =
      JSON.parse(
        localStorage.getItem("user") || "{}"
      );

    return (
      user.companyId ||
      localStorage.getItem("companyId")
    );
  };


  // ==========================================
  // LOAD COMPANY
  // ==========================================

  const loadCompany = async () => {

    try {

      setLoading(true);

      setError("");

      const id =
        getStoredCompanyId();

      console.log(
        "COMPANY SETTINGS ID:",
        id
      );

      if (!id) {

        throw new Error(
          "Company information not found."
        );
      }

      setCompanyId(id);

      const data =
        await getCompany(id);

      console.log(
        "COMPANY SETTINGS DATA:",
        data
      );


      setForm({

        name:
          data.name || "",

        email:
          data.email || "",

        phone:
          data.phone || "",

        address:
          data.address || "",

        city:
          data.city || "",

        state:
          data.state || "",

        postalCode:
          data.postalCode || "",

        country:
          data.country || ""

      });

    } catch (err) {

      console.error(
        "Unable to load company:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load company information."
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {

    loadCompany();

  }, []);


  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setForm(
      previous => ({
        ...previous,
        [name]: value
      })
    );

    setSuccess("");

  };


  // ==========================================
  // SAVE
  // ==========================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    setSuccess("");

    if (!companyId) {

      setError(
        "Company information not found."
      );

      return;
    }


    try {

      setSaving(true);

      const updated =
        await updateCompany(
          companyId,
          form
        );


      setForm({

        name:
          updated.name || "",

        email:
          updated.email || "",

        phone:
          updated.phone || "",

        address:
          updated.address || "",

        city:
          updated.city || "",

        state:
          updated.state || "",

        postalCode:
          updated.postalCode || "",

        country:
          updated.country || ""

      });


      setSuccess(
        "Company settings updated successfully."
      );


      // Update locally stored company data
      const storedUser =
        JSON.parse(
          localStorage.getItem("user") || "{}"
        );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          companyId:
            updated.id
        })
      );


    } catch (err) {

      console.error(
        "Unable to update company:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update company settings."
      );

    } finally {

      setSaving(false);

    }

  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="p-6">

        <div className="animate-pulse space-y-5">

          <div className="h-8 w-64 rounded bg-gray-200" />

          <div className="h-32 rounded-xl bg-gray-200" />

          <div className="h-96 rounded-xl bg-gray-200" />

        </div>

      </div>

    );

  }


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="p-6 max-w-5xl">

      {/* HEADER */}

      <div className="mb-6">

        <h1 className="text-2xl font-bold text-gray-900">
          Company Settings
        </h1>

        <p className="mt-1 text-gray-500">
          Manage your company's business information
        </p>

      </div>


      {/* ERROR */}

      {error && (

        <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">

          <span>
            {error}
          </span>

          <button
            onClick={() =>
              setError("")
            }
            className="text-lg font-bold"
          >
            ×
          </button>

        </div>

      )}


      {/* SUCCESS */}

      {success && (

        <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-700">

          {success}

        </div>

      )}


      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* COMPANY INFORMATION */}

        <div className="rounded-xl border bg-white shadow-sm">

          <div className="border-b px-6 py-5">

            <h2 className="text-lg font-semibold text-gray-900">
              Company Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Basic information about your business
            </p>

          </div>


          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">

            {/* COMPANY NAME */}

            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Company Name *
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={150}
                placeholder="Enter company name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* EMAIL */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Company Email *
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                maxLength={150}
                placeholder="company@example.com"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* PHONE */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone
              </label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={20}
                placeholder="+91 9876543210"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

          </div>

        </div>


        {/* ADDRESS */}

        <div className="rounded-xl border bg-white shadow-sm">

          <div className="border-b px-6 py-5">

            <h2 className="text-lg font-semibold text-gray-900">
              Business Address
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your company's registered business address
            </p>

          </div>


          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">

            {/* ADDRESS */}

            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Address
              </label>

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                maxLength={255}
                placeholder="Enter business address"
                className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* CITY */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                City
              </label>

              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                maxLength={100}
                placeholder="Hyderabad"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* STATE */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                State
              </label>

              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                maxLength={100}
                placeholder="Telangana"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* POSTAL CODE */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Postal Code
              </label>

              <input
                type="text"
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
                maxLength={20}
                placeholder="500001"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* COUNTRY */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Country
              </label>

              <input
                type="text"
                name="country"
                value={form.country}
                onChange={handleChange}
                maxLength={100}
                placeholder="India"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

          </div>

        </div>


        {/* STATUS */}

        <div className="rounded-xl border bg-white shadow-sm">

          <div className="flex items-center justify-between px-6 py-5">

            <div>

              <h2 className="text-lg font-semibold text-gray-900">
                Company Status
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Current status of your company account
              </p>

            </div>

            <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
              Active
            </span>

          </div>

        </div>


        {/* SAVE */}

        <div className="flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {saving
              ? "Saving..."
              : "Save Changes"}

          </button>

        </div>

      </form>

    </div>

  );
}