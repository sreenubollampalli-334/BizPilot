import {
  useEffect,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import axios from "axios";


const API_URL =
  "http://localhost:8080";


export default function Suppliers() {

  const navigate =
    useNavigate();


  // ==========================================
  // STATE
  // ==========================================

  const [
    suppliers,
    setSuppliers
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState("");

  const [
    search,
    setSearch
  ] = useState("");

  const [
    statusFilter,
    setStatusFilter
  ] = useState("ALL");

  const [
    showForm,
    setShowForm
  ] = useState(false);

  const [
    editingSupplier,
    setEditingSupplier
  ] = useState(null);

  const [
    formLoading,
    setFormLoading
  ] = useState(false);


  // ==========================================
  // FORM
  // ==========================================

  const [
    form,
    setForm
  ] = useState({

    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    notes: ""

  });


  // ==========================================
  // COMPANY ID
  // ==========================================

  const getCompanyId = () => {

    const user =
      JSON.parse(
        localStorage.getItem(
          "user"
        ) || "null"
      );


    return (
      user?.companyId ||
      user?.company?.id ||
      localStorage.getItem(
        "companyId"
      )
    );

  };


  // ==========================================
  // HEADERS
  // ==========================================

  const getHeaders = () => {

    const token =
      localStorage.getItem(
        "token"
      );


    if (!token) {

      throw new Error(
        "Authentication token not found"
      );

    }


    return {

      Authorization:
        `Bearer ${token}`,

      "Content-Type":
        "application/json",

      Accept:
        "application/json"

    };

  };


  // ==========================================
  // LOAD SUPPLIERS
  // ==========================================

  const loadSuppliers = async () => {

    try {

      setLoading(true);

      setError("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        throw new Error(
          "Company information not found"
        );

      }


      const response =
        await axios.get(

          `${API_URL}/api/companies/${companyId}/suppliers`,

          {
            headers:
              getHeaders()
          }

        );


      setSuppliers(
        Array.isArray(
          response.data
        )
          ? response.data
          : []
      );


    } catch (err) {

      console.error(
        "Failed to load suppliers:",
        err
      );


      setError(

        err.response?.data?.message ||

        err.message ||

        "Unable to load suppliers"

      );


    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadSuppliers();

  }, []);


  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {

    setForm({

      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      notes: ""

    });


    setEditingSupplier(null);

  };


  // ==========================================
  // OPEN CREATE FORM
  // ==========================================

  const openCreateForm = () => {

    resetForm();

    setShowForm(true);

  };


  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const openEditForm = (
    supplier
  ) => {

    setEditingSupplier(
      supplier
    );


    setForm({

      name:
        supplier.name || "",

      email:
        supplier.email || "",

      phone:
        supplier.phone || "",

      address:
        supplier.address || "",

      city:
        supplier.city || "",

      state:
        supplier.state || "",

      postalCode:
        supplier.postalCode || "",

      country:
        supplier.country || "",

      notes:
        supplier.notes || ""

    });


    setShowForm(true);

  };


  // ==========================================
  // HANDLE FORM CHANGE
  // ==========================================

  const handleChange = (
    e
  ) => {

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


  // ==========================================
  // CREATE / UPDATE
  // ==========================================

  const handleSubmit = async (
    e
  ) => {

    e.preventDefault();


    try {

      setFormLoading(true);

      setError("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        throw new Error(
          "Company information not found"
        );

      }


      if (!form.name.trim()) {

        throw new Error(
          "Supplier name is required"
        );

      }


      const payload = {

        name:
          form.name.trim(),

        email:
          form.email.trim() ||
          null,

        phone:
          form.phone.trim() ||
          null,

        address:
          form.address.trim() ||
          null,

        city:
          form.city.trim() ||
          null,

        state:
          form.state.trim() ||
          null,

        postalCode:
          form.postalCode.trim() ||
          null,

        country:
          form.country.trim() ||
          null,

        notes:
          form.notes.trim() ||
          null

      };


      let response;


      if (editingSupplier) {

        response =
          await axios.put(

            `${API_URL}/api/companies/${companyId}/suppliers/${editingSupplier.id}`,

            payload,

            {
              headers:
                getHeaders()
            }

          );

      } else {

        response =
          await axios.post(

            `${API_URL}/api/companies/${companyId}/suppliers`,

            payload,

            {
              headers:
                getHeaders()
            }

          );

      }


      const savedSupplier =
        response.data;


      if (editingSupplier) {

        setSuppliers(
          previous =>
            previous.map(
              supplier =>
                supplier.id ===
                savedSupplier.id
                  ? savedSupplier
                  : supplier
            )
        );

      } else {

        setSuppliers(
          previous => [
            savedSupplier,
            ...previous
          ]
        );

      }


      setShowForm(false);

      resetForm();


    } catch (err) {

      console.error(
        "Failed to save supplier:",
        err
      );


      setError(

        err.response?.data?.message ||

        err.message ||

        "Unable to save supplier"

      );

    } finally {

      setFormLoading(false);

    }

  };


  // ==========================================
  // DEACTIVATE SUPPLIER
  // ==========================================

  const deactivateSupplier = async (
    supplier
  ) => {

    const confirmed =
      window.confirm(

        `Deactivate ${supplier.name}?`

      );


    if (!confirmed) {
      return;
    }


    try {

      const companyId =
        getCompanyId();


      if (!companyId) {

        throw new Error(
          "Company information not found"
        );

      }


      await axios.delete(

        `${API_URL}/api/companies/${companyId}/suppliers/${supplier.id}`,

        {
          headers:
            getHeaders()
        }

      );


      setSuppliers(

        previous =>

          previous.map(
            item =>

              item.id ===
              supplier.id

                ? {
                    ...item,
                    status:
                      "INACTIVE"
                  }

                : item
          )

      );


    } catch (err) {

      console.error(
        "Failed to deactivate supplier:",
        err
      );


      setError(

        err.response?.data?.message ||

        err.message ||

        "Unable to deactivate supplier"

      );

    }

  };


  // ==========================================
  // FILTER SUPPLIERS
  // ==========================================

  const filteredSuppliers =
    suppliers.filter(
      supplier => {

        const searchText =
          search
            .toLowerCase()
            .trim();


        const matchesSearch =

          !searchText ||

          supplier.name
            ?.toLowerCase()
            .includes(
              searchText
            ) ||

          supplier.email
            ?.toLowerCase()
            .includes(
              searchText
            ) ||

          supplier.phone
            ?.toLowerCase()
            .includes(
              searchText
            );


        const matchesStatus =

          statusFilter ===
          "ALL" ||

          supplier.status ===
          statusFilter;


        return (
          matchesSearch &&
          matchesStatus
        );

      }
    );


  // ==========================================
  // STATUS STYLE
  // ==========================================

  const getStatusStyle = (
    status
  ) => {

    if (
      status === "ACTIVE"
    ) {

      return (
        "bg-emerald-50 " +
        "text-emerald-700"
      );

    }


    return (
      "bg-gray-100 " +
      "text-gray-600"
    );

  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="p-8">

        <div className="
          animate-pulse
          space-y-5
        ">

          <div className="
            h-8
            w-48
            rounded
            bg-gray-200
          " />

          <div className="
            h-20
            rounded-xl
            bg-gray-200
          " />

          <div className="
            h-64
            rounded-xl
            bg-gray-200
          " />

        </div>

      </div>

    );

  }


  // ==========================================
  // PAGE
  // ==========================================

  return (

    <div className="
      space-y-6
    ">


      {/* ======================================
          HEADER
      ====================================== */}

      <div className="
        flex
        flex-col
        gap-4
        sm:flex-row
        sm:items-center
        sm:justify-between
      ">

        <div>

          <h1 className="
            text-3xl
            font-bold
            tracking-tight
            text-gray-900
          ">

            Suppliers

          </h1>


          <p className="
            mt-1
            text-sm
            text-gray-500
          ">

            Manage your suppliers and purchasing partners.

          </p>

        </div>


        <button
          onClick={
            openCreateForm
          }
          className="
            rounded-xl
            bg-blue-600
            px-5
            py-3
            text-sm
            font-semibold
            text-white
            shadow-sm
            transition
            hover:bg-blue-700
          "
        >

          + Add Supplier

        </button>

      </div>


      {/* ======================================
          ERROR
      ====================================== */}

      {error && (

        <div className="
          flex
          items-center
          justify-between
          rounded-xl
          border
          border-red-100
          bg-red-50
          px-5
          py-4
          text-sm
          text-red-700
        ">

          <span>
            {error}
          </span>


          <button
            onClick={
              loadSuppliers
            }
            className="
              font-semibold
              underline
            "
          >

            Try Again

          </button>

        </div>

      )}


      {/* ======================================
          SUMMARY CARDS
      ====================================== */}

      <div className="
        grid
        gap-4
        sm:grid-cols-2
        lg:grid-cols-4
      ">

        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-semibold
            uppercase
            tracking-wider
            text-gray-400
          ">

            Total Suppliers

          </p>


          <p className="
            mt-2
            text-3xl
            font-bold
            text-gray-900
          ">

            {suppliers.length}

          </p>

        </div>


        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-semibold
            uppercase
            tracking-wider
            text-gray-400
          ">

            Active

          </p>


          <p className="
            mt-2
            text-3xl
            font-bold
            text-emerald-600
          ">

            {
              suppliers.filter(
                supplier =>
                  supplier.status ===
                  "ACTIVE"
              ).length
            }

          </p>

        </div>


        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-semibold
            uppercase
            tracking-wider
            text-gray-400
          ">

            Inactive

          </p>


          <p className="
            mt-2
            text-3xl
            font-bold
            text-gray-500
          ">

            {
              suppliers.filter(
                supplier =>
                  supplier.status !==
                  "ACTIVE"
              ).length
            }

          </p>

        </div>


        <div className="
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
        ">

          <p className="
            text-xs
            font-semibold
            uppercase
            tracking-wider
            text-gray-400
          ">

            Purchasing

          </p>


          <p className="
            mt-2
            text-3xl
          ">

            🛒

          </p>

        </div>

      </div>


      {/* ======================================
          FILTERS
      ====================================== */}

      <div className="
        flex
        flex-col
        gap-3
        rounded-2xl
        border
        bg-white
        p-4
        sm:flex-row
      ">

        <div className="
          relative
          flex-1
        ">

          <span className="
            pointer-events-none
            absolute
            left-3
            top-1/2
            -translate-y-1/2
            text-gray-400
          ">

            🔍

          </span>


          <input
            value={search}
            onChange={
              e =>
                setSearch(
                  e.target.value
                )
            }
            placeholder="Search suppliers..."
            className="
              w-full
              rounded-xl
              border
              border-gray-200
              py-3
              pl-10
              pr-4
              text-sm
              outline-none
              transition
              focus:border-blue-500
              focus:ring-2
              focus:ring-blue-100
            "
          />

        </div>


        <select
          value={statusFilter}
          onChange={
            e =>
              setStatusFilter(
                e.target.value
              )
          }
          className="
            rounded-xl
            border
            border-gray-200
            px-4
            py-3
            text-sm
            outline-none
            focus:border-blue-500
          "
        >

          <option value="ALL">
            All Status
          </option>

          <option value="ACTIVE">
            Active
          </option>

          <option value="INACTIVE">
            Inactive
          </option>

        </select>

      </div>


      {/* ======================================
          SUPPLIER TABLE
      ====================================== */}

      <div className="
        overflow-hidden
        rounded-2xl
        border
        bg-white
        shadow-sm
      ">

        {filteredSuppliers.length === 0 ? (

          <div className="
            px-6
            py-16
            text-center
          ">

            <div className="
              mx-auto
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-2xl
              bg-blue-50
              text-2xl
            ">

              🏢

            </div>


            <h2 className="
              mt-5
              text-lg
              font-semibold
              text-gray-900
            ">

              No suppliers found

            </h2>


            <p className="
              mx-auto
              mt-2
              max-w-md
              text-sm
              text-gray-500
            ">

              {search
                ? "Try changing your search or filter."
                : "Add your first supplier to start managing purchases."}

            </p>


            {!search && (

              <button
                onClick={
                  openCreateForm
                }
                className="
                  mt-5
                  rounded-xl
                  bg-blue-600
                  px-5
                  py-2.5
                  text-sm
                  font-semibold
                  text-white
                  hover:bg-blue-700
                "
              >

                + Add Supplier

              </button>

            )}

          </div>

        ) : (

          <div className="
            overflow-x-auto
          ">

            <table className="
              w-full
              min-w-[900px]
            ">

              <thead className="
                border-b
                bg-gray-50
              ">

                <tr>

                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-500
                  ">

                    Supplier

                  </th>


                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-500
                  ">

                    Contact

                  </th>


                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-500
                  ">

                    Location

                  </th>


                  <th className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-500
                  ">

                    Status

                  </th>


                  <th className="
                    px-6
                    py-4
                    text-right
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-500
                  ">

                    Actions

                  </th>

                </tr>

              </thead>


              <tbody className="
                divide-y
                divide-gray-100
              ">

                {filteredSuppliers.map(
                  supplier => (

                    <tr
                      key={
                        supplier.id
                      }
                      className="
                        transition
                        hover:bg-gray-50
                      "
                    >


                      {/* SUPPLIER */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <div className="
                          flex
                          items-center
                          gap-3
                        ">

                          <div className="
                            flex
                            h-10
                            w-10
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-blue-50
                            font-bold
                            text-blue-600
                          ">

                            {supplier.name
                              ?.charAt(
                                0
                              )
                              .toUpperCase()}

                          </div>


                          <div>

                            <p className="
                              font-semibold
                              text-gray-900
                            ">

                              {supplier.name}

                            </p>


                            {supplier.reference && (

                              <p className="
                                mt-0.5
                                text-xs
                                text-gray-400
                              ">

                                {supplier.reference}

                              </p>

                            )}

                          </div>

                        </div>

                      </td>


                      {/* CONTACT */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <div className="
                          space-y-1
                        ">

                          <p className="
                            text-sm
                            text-gray-700
                          ">

                            {supplier.email ||
                              "-"}

                          </p>


                          <p className="
                            text-xs
                            text-gray-500
                          ">

                            {supplier.phone ||
                              "-"}

                          </p>

                        </div>

                      </td>


                      {/* LOCATION */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <p className="
                          text-sm
                          text-gray-700
                        ">

                          {[
                            supplier.city,
                            supplier.state
                          ]
                            .filter(
                              Boolean
                            )
                            .join(
                              ", "
                            ) ||
                            "-"}

                        </p>


                        {supplier.country && (

                          <p className="
                            mt-1
                            text-xs
                            text-gray-400
                          ">

                            {supplier.country}

                          </p>

                        )}

                      </td>


                      {/* STATUS */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <span
                          className={`
                            inline-flex
                            rounded-full
                            px-3
                            py-1
                            text-xs
                            font-semibold
                            ${getStatusStyle(
                              supplier.status
                            )}
                          `}
                        >

                          {supplier.status ||
                            "ACTIVE"}

                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td className="
                        px-6
                        py-4
                      ">

                        <div className="
                          flex
                          justify-end
                          gap-2
                        ">

                          <button
                            onClick={() =>
                              openEditForm(
                                supplier
                              )
                            }
                            className="
                              rounded-lg
                              border
                              border-gray-200
                              px-3
                              py-2
                              text-xs
                              font-semibold
                              text-gray-700
                              hover:bg-gray-50
                            "
                          >

                            Edit

                          </button>


                          {supplier.status ===
                            "ACTIVE" && (

                            <button
                              onClick={() =>
                                deactivateSupplier(
                                  supplier
                                )
                              }
                              className="
                                rounded-lg
                                bg-red-50
                                px-3
                                py-2
                                text-xs
                                font-semibold
                                text-red-600
                                hover:bg-red-100
                              "
                            >

                              Deactivate

                            </button>

                          )}

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ======================================
          CREATE / EDIT MODAL
      ====================================== */}

      {showForm && (

        <div className="
          fixed
          inset-0
          z-50
          flex
          items-center
          justify-center
          bg-black/40
          p-4
        ">

          <div className="
            max-h-[90vh]
            w-full
            max-w-2xl
            overflow-y-auto
            rounded-2xl
            bg-white
            shadow-2xl
          ">


            {/* MODAL HEADER */}

            <div className="
              sticky
              top-0
              z-10
              flex
              items-center
              justify-between
              border-b
              bg-white
              px-6
              py-5
            ">

              <div>

                <h2 className="
                  text-xl
                  font-bold
                  text-gray-900
                ">

                  {editingSupplier
                    ? "Edit Supplier"
                    : "Add Supplier"}

                </h2>


                <p className="
                  mt-1
                  text-xs
                  text-gray-500
                ">

                  {editingSupplier
                    ? "Update supplier information."
                    : "Add a supplier for purchase management."}

                </p>

              </div>


              <button
                type="button"
                onClick={() => {

                  setShowForm(
                    false
                  );

                  resetForm();

                }}
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  text-gray-500
                  hover:bg-gray-100
                "
              >

                ✕

              </button>

            </div>


            {/* FORM */}

            <form
              onSubmit={
                handleSubmit
              }
              className="
                space-y-5
                p-6
              "
            >


              {/* NAME */}

              <div>

                <label className="
                  mb-2
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Supplier Name *

                </label>


                <input
                  name="name"
                  value={
                    form.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="ABC Technologies"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                  required
                />

              </div>


              {/* EMAIL + PHONE */}

              <div className="
                grid
                gap-4
                md:grid-cols-2
              ">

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
                    placeholder="supplier@example.com"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-gray-200
                      px-4
                      py-3
                      text-sm
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />

                </div>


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
                    name="phone"
                    value={
                      form.phone
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="+91 9876543210"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-gray-200
                      px-4
                      py-3
                      text-sm
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />

                </div>

              </div>


              {/* ADDRESS */}

              <div>

                <label className="
                  mb-2
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Address

                </label>


                <input
                  name="address"
                  value={
                    form.address
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Supplier address"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />

              </div>


              {/* LOCATION */}

              <div className="
                grid
                gap-4
                sm:grid-cols-2
              ">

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
                    name="city"
                    value={
                      form.city
                    }
                    onChange={
                      handleChange
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-gray-200
                      px-4
                      py-3
                      text-sm
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />

                </div>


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
                    name="state"
                    value={
                      form.state
                    }
                    onChange={
                      handleChange
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-gray-200
                      px-4
                      py-3
                      text-sm
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />

                </div>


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
                    name="postalCode"
                    value={
                      form.postalCode
                    }
                    onChange={
                      handleChange
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-gray-200
                      px-4
                      py-3
                      text-sm
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />

                </div>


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
                    name="country"
                    value={
                      form.country
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="India"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-gray-200
                      px-4
                      py-3
                      text-sm
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                    "
                  />

                </div>

              </div>


              {/* NOTES */}

              <div>

                <label className="
                  mb-2
                  block
                  text-sm
                  font-medium
                  text-gray-700
                ">

                  Notes

                </label>


                <textarea
                  name="notes"
                  value={
                    form.notes
                  }
                  onChange={
                    handleChange
                  }
                  rows="3"
                  placeholder="Additional supplier information..."
                  className="
                    w-full
                    resize-none
                    rounded-xl
                    border
                    border-gray-200
                    px-4
                    py-3
                    text-sm
                    outline-none
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                  "
                />

              </div>


              {/* ACTIONS */}

              <div className="
                flex
                justify-end
                gap-3
                border-t
                pt-5
              ">

                <button
                  type="button"
                  onClick={() => {

                    setShowForm(
                      false
                    );

                    resetForm();

                  }}
                  className="
                    rounded-xl
                    border
                    border-gray-200
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-gray-700
                    hover:bg-gray-50
                  "
                >

                  Cancel

                </button>


                <button
                  type="submit"
                  disabled={
                    formLoading
                  }
                  className="
                    rounded-xl
                    bg-blue-600
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-white
                    hover:bg-blue-700
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >

                  {formLoading
                    ? "Saving..."
                    : editingSupplier
                      ? "Update Supplier"
                      : "Add Supplier"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );
}