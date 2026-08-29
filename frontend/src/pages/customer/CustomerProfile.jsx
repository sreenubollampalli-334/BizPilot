import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CustomerProfile() {

  const [profile, setProfile] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [form, setForm] =
    useState({
      name: "",
      businessName: "",
      email: "",
      phone: "",
      alternatePhone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: ""
    });


  const getHeaders = () => {

    const token =
      localStorage.getItem("token");

    return {
      Authorization:
        `Bearer ${token}`,
      "Content-Type":
        "application/json",
      Accept:
        "application/json"
    };
  };


  // =====================================================
  // LOAD PROFILE
  // =====================================================

  const loadProfile = async () => {

    try {

      setLoading(true);
      setError("");

      const response =
        await axios.get(
          `${API_URL}/api/customer/profile`,
          {
            headers:
              getHeaders()
          }
        );

      const data =
        response.data;

      setProfile(data);

      setForm({
        name:
          data.name || "",

        businessName:
          data.businessName || "",

        email:
          data.email || "",

        phone:
          data.phone || "",

        alternatePhone:
          data.alternatePhone || "",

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
        "Profile loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load your profile."
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadProfile();

  }, []);


  // =====================================================
  // CHANGE
  // =====================================================

  const handleChange =
    (e) => {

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

    };


  // =====================================================
  // SAVE
  // =====================================================

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      setError("");
      setSuccess("");

      try {

        setSaving(true);

        const response =
          await axios.put(
            `${API_URL}/api/customer/profile`,
            form,
            {
              headers:
                getHeaders()
            }
          );

        setProfile(
          response.data
        );

        setSuccess(
          "Profile updated successfully."
        );

      } catch (err) {

        console.error(
          "Profile update error:",
          err
        );

        setError(
          err.response?.data?.message ||
          "Unable to update your profile."
        );

      } finally {

        setSaving(false);

      }

    };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <div className="flex min-h-[400px] items-center justify-center">

        <div className="text-center">

          <div className="
            mx-auto
            h-10
            w-10
            animate-spin
            rounded-full
            border-4
            border-gray-200
            border-t-blue-600
          " />

          <p className="
            mt-4
            text-sm
            text-gray-500
          ">
            Loading your profile...
          </p>

        </div>

      </div>

    );

  }


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <div className="mx-auto max-w-4xl space-y-7">

      {/* HEADER */}

      <div>

        <p className="
          text-sm
          font-medium
          text-blue-600
        ">
          Customer Portal
        </p>

        <h1 className="
          mt-1
          text-3xl
          font-bold
          text-gray-900
        ">
          My Profile
        </h1>

        <p className="
          mt-2
          text-gray-500
        ">
          Manage your customer information.
        </p>

      </div>


      {/* ERROR */}

      {error && (

        <div className="
          rounded-xl
          border
          border-red-200
          bg-red-50
          p-4
          text-sm
          text-red-700
        ">
          {error}
        </div>

      )}


      {/* SUCCESS */}

      {success && (

        <div className="
          rounded-xl
          border
          border-green-200
          bg-green-50
          p-4
          text-sm
          text-green-700
        ">
          {success}
        </div>

      )}


      {/* PROFILE CARD */}

      <div className="
        rounded-2xl
        bg-white
        shadow-sm
        ring-1
        ring-gray-100
      ">

        {/* ACCOUNT INFO */}

        <div className="
          border-b
          p-6
        ">

          <div className="
            flex
            items-center
            gap-4
          ">

            <div className="
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-full
              bg-blue-100
              text-xl
              font-bold
              text-blue-600
            ">
              {form.name
                ?.charAt(0)
                ?.toUpperCase() || "C"}
            </div>

            <div>

              <h2 className="
                font-semibold
                text-gray-900
              ">
                {form.name ||
                  "Customer"}
              </h2>

              <p className="
                text-sm
                text-gray-500
              ">
                Customer Code:{" "}
                {profile?.customerCode ||
                  "—"}
              </p>

            </div>

          </div>

        </div>


        {/* FORM */}

        <form
          onSubmit={
            handleSubmit
          }
        >

          <div className="
            grid
            gap-5
            p-6
            md:grid-cols-2
          ">

            {/* NAME */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Name *
              </label>

              <input
                type="text"
                name="name"
                value={
                  form.name
                }
                onChange={
                  handleChange
                }
                required
                maxLength={150}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* BUSINESS NAME */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Business Name
              </label>

              <input
                type="text"
                name="businessName"
                value={
                  form.businessName
                }
                onChange={
                  handleChange
                }
                maxLength={200}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* EMAIL */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={
                  form.email
                }
                onChange={
                  handleChange
                }
                maxLength={150}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* PHONE */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Phone
              </label>

              <input
                type="text"
                name="phone"
                value={
                  form.phone
                }
                onChange={
                  handleChange
                }
                maxLength={20}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* ALTERNATE PHONE */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Alternate Phone
              </label>

              <input
                type="text"
                name="alternatePhone"
                value={
                  form.alternatePhone
                }
                onChange={
                  handleChange
                }
                maxLength={20}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* COUNTRY */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Country
              </label>

              <input
                type="text"
                name="country"
                value={
                  form.country
                }
                onChange={
                  handleChange
                }
                maxLength={100}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* ADDRESS */}

            <div className="md:col-span-2">

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Address
              </label>

              <textarea
                name="address"
                value={
                  form.address
                }
                onChange={
                  handleChange
                }
                maxLength={300}
                rows={3}
                className="
                  w-full
                  resize-none
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* CITY */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                City
              </label>

              <input
                type="text"
                name="city"
                value={
                  form.city
                }
                onChange={
                  handleChange
                }
                maxLength={100}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* STATE */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                State
              </label>

              <input
                type="text"
                name="state"
                value={
                  form.state
                }
                onChange={
                  handleChange
                }
                maxLength={100}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>


            {/* POSTAL */}

            <div>

              <label className="
                mb-2
                block
                text-sm
                font-medium
                text-gray-700
              ">
                Postal Code
              </label>

              <input
                type="text"
                name="postalCode"
                value={
                  form.postalCode
                }
                onChange={
                  handleChange
                }
                maxLength={20}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  px-4
                  py-3
                  outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-100
                "
              />

            </div>

          </div>


          {/* ACTIONS */}

          <div className="
            flex
            justify-end
            border-t
            bg-gray-50
            p-6
          ">

            <button
              type="submit"
              disabled={
                saving
              }
              className="
                rounded-lg
                bg-blue-600
                px-6
                py-3
                font-semibold
                text-white
                hover:bg-blue-700
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

    </div>

  );
}