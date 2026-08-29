import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getCustomer,
  updateCustomer
} from "../services/companyService";

const getCompanyId = () => {

  const storedCompanyId =
    localStorage.getItem("companyId");

  if (
    storedCompanyId &&
    !Number.isNaN(Number(storedCompanyId)) &&
    Number(storedCompanyId) > 0
  ) {
    return Number(storedCompanyId);
  }

  const storedUser =
    localStorage.getItem("user");

  if (storedUser) {

    try {

      const user =
        JSON.parse(storedUser);

      const userCompanyId =
        user?.companyId ??
        user?.company?.id;

      if (
        userCompanyId !== null &&
        userCompanyId !== undefined &&
        !Number.isNaN(Number(userCompanyId)) &&
        Number(userCompanyId) > 0
      ) {
        return Number(userCompanyId);
      }

    } catch (err) {

      console.error(
        "Unable to read stored user:",
        err
      );

    }
  }

  return null;
};

export default function EditCustomer() {

  const { customerId } = useParams();
  const navigate = useNavigate();

  const companyId = getCompanyId();

  const [form, setForm] = useState({
    name: "",
    businessName: "",
    email: "",
    phone: "",
    alternatePhone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    gstin: "",
    customerType: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {

    const loadCustomer = async () => {

      try {

        setLoading(true);
        setError("");

        if (!companyId) {
          setError(
            "Company information not found. Please login again."
          );
          return;
        }

        const data = await getCustomer(
          companyId,
          customerId
        );

        setForm({
          name: data.name || "",
          businessName: data.businessName || "",
          email: data.email || "",
          phone: data.phone || "",
          alternatePhone: data.alternatePhone || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          postalCode: data.postalCode || "",
          country: data.country || "",
          gstin: data.gstin || "",
          customerType: data.customerType || ""
        });

      } catch (err) {

        console.error(
          "Load customer error:",
          err
        );

        setError(
          err.response?.data?.message ||
          "Unable to load customer."
        );

      } finally {

        setLoading(false);

      }
    };

    loadCustomer();

  }, [customerId, companyId]);


  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {

      setError(
        "Customer name is required."
      );

      return;
    }

    if (!form.customerType) {

      setError(
        "Customer type is required."
      );

      return;
    }

    if (!companyId) {
      setError(
        "Company information not found. Please login again."
      );
      return;
    }

    setSaving(true);

    try {

      const payload = {

        name: form.name.trim(),

        businessName:
          form.businessName.trim() || null,

        email:
          form.email.trim() || null,

        phone:
          form.phone.trim() || null,

        alternatePhone:
          form.alternatePhone.trim() || null,

        address:
          form.address.trim() || null,

        city:
          form.city.trim() || null,

        state:
          form.state.trim() || null,

        postalCode:
          form.postalCode.trim() || null,

        country:
          form.country.trim() || null,

        gstin:
          form.gstin.trim() || "",

        customerType:
          form.customerType
      };

      await updateCustomer(
        companyId,
        customerId,
        payload
      );

      setSuccess(
        "Customer updated successfully."
      );

      setTimeout(() => {

        navigate(
          `/customers/${customerId}`
        );

      }, 700);

    } catch (err) {

      console.error(
        "Update customer error:",
        err
      );

      console.error(
        "Response:",
        err.response?.data
      );

      const validationErrors =
        err.response?.data?.errors;

      if (validationErrors) {

        const firstError =
          Object.values(
            validationErrors
          )[0];

        setError(
          typeof firstError === "string"
            ? firstError
            : "Please check the form."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to update customer."
        );

      }

    } finally {

      setSaving(false);

    }

  };


  if (loading) {

    return (
      <OwnerLayout>

        <div className="flex min-h-[60vh] items-center justify-center">

          <div className="text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading customer...
            </p>

          </div>

        </div>

      </OwnerLayout>
    );
  }


  if (error && !form.name) {

    return (
      <OwnerLayout>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

          <h2 className="font-bold text-red-700">
            Unable to load customer
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>

          <Link
            to="/customers"
            className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Customers
          </Link>

        </div>

      </OwnerLayout>
    );
  }


  return (
    <OwnerLayout>

      {/* HEADER */}

      <div className="mb-8">

        <Link
          to={`/customers/${customerId}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Customer
        </Link>

        <div className="mt-5">

          <p className="text-sm font-semibold tracking-wide text-blue-600">
            CUSTOMER MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Edit Customer
          </h1>

          <p className="mt-2 text-slate-500">
            Update customer information and business details.
          </p>

        </div>

      </div>


      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* CUSTOMER INFORMATION */}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-6">

            <h2 className="text-lg font-bold text-slate-900">
              Customer Information
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Update the customer's basic information.
            </p>

          </div>


          <div className="grid gap-6 p-6 md:grid-cols-2">

            <InputField
              label="Customer Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Customer name"
            />

            <InputField
              label="Business Name"
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
              placeholder="Business name"
            />

            <InputField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="customer@example.com"
            />

            <InputField
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
            />

            <InputField
              label="Alternate Phone"
              name="alternatePhone"
              value={form.alternatePhone}
              onChange={handleChange}
              placeholder="+91 9876543211"
            />


            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-700">

                Customer Type

                <span className="ml-1 text-red-500">
                  *
                </span>

              </label>

              <select
                name="customerType"
                value={form.customerType}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              >

                <option value="">
                  Select customer type
                </option>

                <option value="INDIVIDUAL">
                  Individual
                </option>

                <option value="BUSINESS">
                  Business
                </option>

              </select>

            </div>


            <InputField
              label="GSTIN"
              name="gstin"
              value={form.gstin}
              onChange={handleChange}
              maxLength={15}
              placeholder="22AAAAA0000A1Z5"
              className="md:col-span-2"
            />

          </div>

        </section>


        {/* ADDRESS */}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-6">

            <h2 className="text-lg font-bold text-slate-900">
              Address Information
            </h2>

          </div>


          <div className="grid gap-6 p-6 md:grid-cols-2">

            <div className="md:col-span-2">

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Address
              </label>

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                maxLength={300}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                placeholder="Customer address"
              />

            </div>


            <InputField
              label="City"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="City"
            />

            <InputField
              label="State"
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="State"
            />

            <InputField
              label="Postal Code"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              placeholder="Postal code"
            />

            <InputField
              label="Country"
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="Country"
            />

          </div>

        </section>


        {/* MESSAGES */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4">

            <p className="text-sm font-medium text-red-700">
              {error}
            </p>

          </div>

        )}


        {success && (

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">

            <p className="text-sm font-medium text-emerald-700">
              {success}
            </p>

          </div>

        )}


        {/* ACTIONS */}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

          <Link
            to={`/customers/${customerId}`}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>


          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Saving Changes..."
              : "Save Changes"}
          </button>

        </div>

      </form>

    </OwnerLayout>
  );
}


/* =========================================
   INPUT FIELD
========================================= */

function InputField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  maxLength,
  className = ""
}) {

  return (

    <div className={className}>

      <label className="mb-2 block text-sm font-semibold text-slate-700">

        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}

      </label>


      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
      />

    </div>
  );
}