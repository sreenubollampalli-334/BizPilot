import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";
import { createCustomer } from "../services/companyService";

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

export default function CreateCustomer() {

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
    country: "India",
    gstin: "",
    customerType: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");

    if (!companyId) {
      setError(
        "Company information not found. Please login again."
      );
      return;
    }

    if (!form.name.trim()) {
      setError("Customer name is required.");
      return;
    }

    if (!form.customerType) {
      setError("Please select a customer type.");
      return;
    }

    setLoading(true);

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


      await createCustomer(
        companyId,
        payload
      );


      setSuccess(
        "Customer created successfully."
      );


      setTimeout(() => {
        navigate("/customers");
      }, 800);

    } catch (err) {

      console.error(
        "Create customer error:",
        err
      );

      console.error(
        "Response:",
        err.response?.data
      );

      const backendMessage =
        err.response?.data?.message;

      const validationErrors =
        err.response?.data?.errors;

      if (validationErrors) {

        const firstError =
          Object.values(validationErrors)[0];

        setError(
          typeof firstError === "string"
            ? firstError
            : "Please check the form."
        );

      } else {

        setError(
          backendMessage ||
          "Unable to create customer."
        );

      }

    } finally {

      setLoading(false);

    }

  };


  return (
    <OwnerLayout>

      {/* HEADER */}

      <div className="mb-8">

        <Link
          to="/customers"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Customers
        </Link>

        <div className="mt-5">

          <p className="text-sm font-semibold tracking-wide text-blue-600">
            CUSTOMER MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Create Customer
          </h1>

          <p className="mt-2 text-slate-500">
            Add a new customer to your business.
          </p>

        </div>

      </div>


      {/* FORM */}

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
              Basic information about the customer.
            </p>

          </div>


          <div className="grid gap-6 p-6 md:grid-cols-2">

            <InputField
              label="Customer Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Rahul Kumar"
            />


            <InputField
              label="Business Name"
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
              placeholder="Rahul Enterprises"
            />


            <InputField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="rahul@example.com"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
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
              placeholder="22AAAAA0000A1Z5"
              maxLength={15}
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

            <p className="mt-1 text-sm text-slate-400">
              Customer billing and contact address.
            </p>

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
                placeholder="Enter customer address"
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />

            </div>


            <InputField
              label="City"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Bengaluru"
            />


            <InputField
              label="State"
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="Karnataka"
            />


            <InputField
              label="Postal Code"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              placeholder="560001"
            />


            <InputField
              label="Country"
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="India"
            />

          </div>

        </section>


        {/* ERROR */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4">

            <p className="text-sm font-medium text-red-700">
              {error}
            </p>

          </div>

        )}


        {/* SUCCESS */}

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
            to="/customers"
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>


          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {loading
              ? "Creating Customer..."
              : "Create Customer"}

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
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
      />

    </div>

  );
}