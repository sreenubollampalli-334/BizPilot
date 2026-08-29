import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getCompanyCustomers,
  deactivateCustomer,
  reactivateCustomer,
  createCustomerAccount
} from "../services/companyService";


// =========================================================
// GET LOGGED-IN COMPANY ID
// =========================================================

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

        const companyId =
          Number(userCompanyId);

        // Keep localStorage synchronized
        localStorage.setItem(
          "companyId",
          String(companyId)
        );

        return companyId;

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


// =========================================================
// CUSTOMERS PAGE
// =========================================================

export default function Customers() {

  const companyId =
    getCompanyId();


  // =======================================================
  // CUSTOMERS
  // =======================================================

  const [
    customers,
    setCustomers
  ] = useState([]);


  const [
    loading,
    setLoading
  ] = useState(true);


  const [
    error,
    setError
  ] = useState("");


  // =======================================================
  // FILTERS
  // =======================================================

  const [
    search,
    setSearch
  ] = useState("");


  const [
    status,
    setStatus
  ] = useState("");


  const [
    customerType,
    setCustomerType
  ] = useState("");


  // =======================================================
  // STATUS ACTION
  // =======================================================

  const [
    actionLoading,
    setActionLoading
  ] = useState(null);


  // =======================================================
  // CUSTOMER ACCOUNT MODAL
  // =======================================================

  const [
    accountModalOpen,
    setAccountModalOpen
  ] = useState(false);


  const [
    selectedCustomer,
    setSelectedCustomer
  ] = useState(null);


  const [
    accountPassword,
    setAccountPassword
  ] = useState("");


  const [
    accountPasswordConfirm,
    setAccountPasswordConfirm
  ] = useState("");


  const [
    accountLoading,
    setAccountLoading
  ] = useState(false);


  const [
    accountError,
    setAccountError
  ] = useState("");


  const [
    accountSuccess,
    setAccountSuccess
  ] = useState("");


  // =========================================================
  // LOAD CUSTOMERS
  // =========================================================

  const loadCustomers = async () => {

    try {

      setLoading(true);
      setError("");


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;

      }


      console.log(
        "Loading customers for company:",
        companyId
      );


      const data =
        await getCompanyCustomers(
          companyId,
          search,
          status,
          customerType
        );


      setCustomers(
        Array.isArray(data)
          ? data
          : []
      );


    } catch (err) {

      console.error(
        "Failed to load customers:",
        err
      );


      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load customers."
      );


    } finally {

      setLoading(false);

    }

  };


  // =========================================================
  // LOAD WHEN FILTER CHANGES
  // =========================================================

  useEffect(() => {

    loadCustomers();

  }, [
    search,
    status,
    customerType,
    companyId
  ]);


  // =========================================================
  // STATISTICS
  // =========================================================

  const activeCustomers =
    customers.filter(
      customer =>
        customer.status === "ACTIVE"
    ).length;


  const inactiveCustomers =
    customers.filter(
      customer =>
        customer.status === "INACTIVE"
    ).length;


  const businessCustomers =
    customers.filter(
      customer =>
        customer.customerType === "BUSINESS"
    ).length;


  // =========================================================
  // TOGGLE CUSTOMER STATUS
  // =========================================================

  const handleToggleStatus =
    async (customer) => {

      try {

        setActionLoading(
          customer.id
        );


        if (!companyId) {

          alert(
            "Company information not found. Please login again."
          );

          return;

        }


        if (
          customer.status ===
          "ACTIVE"
        ) {

          await deactivateCustomer(
            companyId,
            customer.id
          );

        } else {

          await reactivateCustomer(
            companyId,
            customer.id
          );

        }


        await loadCustomers();


      } catch (err) {

        console.error(
          "Customer status update failed:",
          err
        );


        alert(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to update customer."
        );


      } finally {

        setActionLoading(
          null
        );

      }

    };


  // =========================================================
  // OPEN CREATE ACCOUNT MODAL
  // =========================================================

  const openAccountModal =
    (customer) => {

      setSelectedCustomer(
        customer
      );

      setAccountPassword("");
      setAccountPasswordConfirm("");
      setAccountError("");
      setAccountSuccess("");

      setAccountModalOpen(
        true
      );

    };


  // =========================================================
  // CLOSE CREATE ACCOUNT MODAL
  // =========================================================

  const closeAccountModal =
    () => {

      if (accountLoading) {
        return;
      }

      setAccountModalOpen(
        false
      );

      setSelectedCustomer(
        null
      );

      setAccountPassword("");
      setAccountPasswordConfirm("");
      setAccountError("");
      setAccountSuccess("");

    };


  // =========================================================
  // CREATE CUSTOMER ACCOUNT
  // =========================================================

  const handleCreateCustomerAccount =
    async (e) => {

      e.preventDefault();


      setAccountError("");
      setAccountSuccess("");


      // -----------------------------------------------------
      // COMPANY
      // -----------------------------------------------------

      if (!companyId) {

        setAccountError(
          "Company information not found. Please login again."
        );

        return;

      }


      // -----------------------------------------------------
      // CUSTOMER
      // -----------------------------------------------------

      if (!selectedCustomer?.id) {

        setAccountError(
          "Customer information is missing."
        );

        return;

      }


      // -----------------------------------------------------
      // EMAIL
      // -----------------------------------------------------

      if (!selectedCustomer?.email) {

        setAccountError(
          "This customer does not have an email address. Add an email before creating a login account."
        );

        return;

      }


      // -----------------------------------------------------
      // PASSWORD
      // -----------------------------------------------------

      if (
        accountPassword.length < 8
      ) {

        setAccountError(
          "Password must be at least 8 characters."
        );

        return;

      }


      if (
        accountPassword.length > 100
      ) {

        setAccountError(
          "Password cannot exceed 100 characters."
        );

        return;

      }


      // -----------------------------------------------------
      // CONFIRM PASSWORD
      // -----------------------------------------------------

      if (
        accountPassword !==
        accountPasswordConfirm
      ) {

        setAccountError(
          "Passwords do not match."
        );

        return;

      }


      // -----------------------------------------------------
      // CREATE ACCOUNT
      // -----------------------------------------------------

      try {

        setAccountLoading(
          true
        );


        console.log(
          "Creating customer login:",
          {
            companyId,
            customerId:
              selectedCustomer.id,
            email:
              selectedCustomer.email
          }
        );


        await createCustomerAccount(
          companyId,
          selectedCustomer.id,
          {
            password:
              accountPassword
          }
        );


        setAccountSuccess(
          "Customer login account created successfully."
        );


        setAccountPassword("");
        setAccountPasswordConfirm("");


        // Keep modal open briefly so user sees success
        setTimeout(() => {

          closeAccountModal();

        }, 1500);


      } catch (err) {

        console.error(
          "Customer account creation failed:",
          err
        );


        setAccountError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to create customer login account."
        );


      } finally {

        setAccountLoading(
          false
        );

      }

    };


  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate =
    (date) => {

      if (!date) {
        return "-";
      }


      return new Date(
        date
      ).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      );

    };


  // =========================================================
  // RENDER
  // =========================================================

  return (

    <OwnerLayout>

      {/* ===================================================
          HEADER
      =================================================== */}

      <section className="mb-8">

        <div className="
          flex
          flex-col
          gap-5
          sm:flex-row
          sm:items-end
          sm:justify-between
        ">

          <div>

            <p className="
              mb-2
              text-sm
              font-semibold
              text-blue-600
            ">
              RELATIONSHIPS
            </p>


            <h1 className="
              text-3xl
              font-bold
              tracking-tight
              text-slate-900
              sm:text-4xl
            ">
              Customers
            </h1>


            <p className="
              mt-2
              text-slate-500
            ">
              Manage your customer relationships
              and business information.
            </p>

          </div>


          <Link
            to="/customers/new"
            className="
              rounded-xl
              bg-blue-600
              px-5
              py-3
              text-center
              text-sm
              font-semibold
              text-white
              shadow-lg
              shadow-blue-600/20
              transition
              hover:bg-blue-700
            "
          >
            + Add Customer
          </Link>

        </div>

      </section>


      {/* ===================================================
          STATISTICS
      =================================================== */}

      <section className="
        grid
        gap-5
        sm:grid-cols-2
        xl:grid-cols-4
      ">

        <StatCard
          title="Total Customers"
          value={customers.length}
          subtitle="All customers"
          icon="♙"
          iconClass="bg-blue-50 text-blue-600"
        />


        <StatCard
          title="Active"
          value={activeCustomers}
          subtitle="Currently active"
          icon="✓"
          iconClass="bg-emerald-50 text-emerald-600"
        />


        <StatCard
          title="Inactive"
          value={inactiveCustomers}
          subtitle="Currently inactive"
          icon="−"
          iconClass="bg-red-50 text-red-600"
        />


        <StatCard
          title="Business"
          value={businessCustomers}
          subtitle="Business customers"
          icon="◆"
          iconClass="bg-violet-50 text-violet-600"
        />

      </section>


      {/* ===================================================
          CUSTOMER TABLE
      =================================================== */}

      <section className="
        mt-6
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        shadow-sm
      ">

        {/* TOOLBAR */}

        <div className="
          flex
          flex-col
          gap-4
          border-b
          border-slate-100
          p-5
          lg:flex-row
          lg:items-center
          lg:justify-between
        ">

          <div>

            <h2 className="
              font-bold
              text-slate-900
            ">
              Customer Directory
            </h2>


            <p className="
              mt-1
              text-sm
              text-slate-400
            ">
              Search and manage your customers
            </p>

          </div>


          <div className="
            flex
            flex-col
            gap-3
            sm:flex-row
          ">

            <input
              type="text"
              value={search}
              onChange={
                (e) =>
                  setSearch(
                    e.target.value
                  )
              }
              placeholder="Search customers..."
              className="
                rounded-xl
                border
                border-slate-200
                px-4
                py-2.5
                text-sm
                outline-none
                transition
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
              "
            />


            <select
              value={status}
              onChange={
                (e) =>
                  setStatus(
                    e.target.value
                  )
              }
              className="
                rounded-xl
                border
                border-slate-200
                bg-white
                px-4
                py-2.5
                text-sm
                outline-none
                focus:border-blue-500
              "
            >

              <option value="">
                All Status
              </option>

              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>

            </select>


            <select
              value={customerType}
              onChange={
                (e) =>
                  setCustomerType(
                    e.target.value
                  )
              }
              className="
                rounded-xl
                border
                border-slate-200
                bg-white
                px-4
                py-2.5
                text-sm
                outline-none
                focus:border-blue-500
              "
            >

              <option value="">
                All Types
              </option>

              <option value="BUSINESS">
                Business
              </option>

              <option value="INDIVIDUAL">
                Individual
              </option>

            </select>

          </div>

        </div>


        {/* LOADING */}

        {loading && (

          <div className="
            p-12
            text-center
          ">

            <div className="
              mx-auto
              h-9
              w-9
              animate-spin
              rounded-full
              border-4
              border-slate-200
              border-t-blue-600
            " />

            <p className="
              mt-4
              text-sm
              text-slate-500
            ">
              Loading customers...
            </p>

          </div>

        )}


        {/* ERROR */}

        {!loading &&
          error && (

            <div className="
              p-12
              text-center
            ">

              <div className="
                mx-auto
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-full
                bg-red-50
                text-red-600
              ">
                !
              </div>


              <h3 className="
                mt-4
                font-semibold
                text-slate-900
              ">
                Unable to load customers
              </h3>


              <p className="
                mt-1
                text-sm
                text-slate-500
              ">
                {error}
              </p>


              <button
                onClick={
                  loadCustomers
                }
                className="
                  mt-5
                  rounded-lg
                  bg-blue-600
                  px-4
                  py-2
                  text-sm
                  font-semibold
                  text-white
                "
              >
                Try Again
              </button>

            </div>

          )}


        {/* EMPTY */}

        {!loading &&
          !error &&
          customers.length === 0 && (

            <div className="
              p-14
              text-center
            ">

              <div className="
                mx-auto
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-full
                bg-blue-50
                text-2xl
                text-blue-600
              ">
                ♙
              </div>


              <h3 className="
                mt-5
                text-lg
                font-bold
                text-slate-900
              ">
                No customers found
              </h3>


              <p className="
                mt-2
                text-sm
                text-slate-500
              ">
                Add your first customer to start
                managing your relationships.
              </p>


              <Link
                to="/customers/new"
                className="
                  mt-5
                  inline-block
                  rounded-xl
                  bg-blue-600
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-white
                "
              >
                Add Customer
              </Link>

            </div>

          )}


        {/* =================================================
            TABLE
        ================================================= */}

        {!loading &&
          !error &&
          customers.length > 0 && (

            <div className="
              overflow-x-auto
            ">

              <table className="
                w-full
                min-w-[1150px]
              ">

                <thead className="
                  bg-slate-50
                ">

                  <tr className="
                    text-left
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-400
                  ">

                    <th className="px-6 py-4">
                      Customer
                    </th>


                    <th className="px-6 py-4">
                      Contact
                    </th>


                    <th className="px-6 py-4">
                      Type
                    </th>


                    <th className="px-6 py-4">
                      Status
                    </th>


                    <th className="px-6 py-4">
                      Created
                    </th>


                    <th className="px-6 py-4">
                      Login
                    </th>


                    <th className="
                      px-6
                      py-4
                      text-right
                    ">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody className="
                  divide-y
                  divide-slate-100
                ">

                  {customers.map(
                    customer => (

                      <tr
                        key={
                          customer.id
                        }
                        className="
                          transition
                          hover:bg-slate-50
                        "
                      >

                        {/* CUSTOMER */}

                        <td className="
                          px-6
                          py-5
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
                              items-center
                              justify-center
                              rounded-full
                              bg-blue-50
                              font-bold
                              text-blue-600
                            ">

                              {customer.name
                                ?.charAt(0)
                                ?.toUpperCase() ||
                                "C"}

                            </div>


                            <div>

                              <p className="
                                font-semibold
                                text-slate-900
                              ">
                                {customer.name}
                              </p>


                              <p className="
                                mt-1
                                text-xs
                                text-slate-400
                              ">
                                {customer.customerCode ||
                                  "No code"}
                              </p>

                            </div>

                          </div>

                        </td>


                        {/* CONTACT */}

                        <td className="
                          px-6
                          py-5
                        ">

                          <p className="
                            text-sm
                            text-slate-700
                          ">
                            {customer.email ||
                              "-"}
                          </p>


                          <p className="
                            mt-1
                            text-xs
                            text-slate-400
                          ">
                            {customer.phone ||
                              "-"}
                          </p>

                        </td>


                        {/* TYPE */}

                        <td className="
                          px-6
                          py-5
                        ">

                          <span className="
                            rounded-lg
                            bg-slate-100
                            px-3
                            py-1.5
                            text-xs
                            font-semibold
                            text-slate-600
                          ">

                            {customer.customerType
                              ?.replaceAll(
                                "_",
                                " "
                              ) ||
                              "-"}

                          </span>

                        </td>


                        {/* STATUS */}

                        <td className="
                          px-6
                          py-5
                        ">

                          <span
                            className={
                              customer.status ===
                              "ACTIVE"

                                ? "rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"

                                : "rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                            }
                          >

                            {customer.status}

                          </span>

                        </td>


                        {/* DATE */}

                        <td className="
                          px-6
                          py-5
                          text-sm
                          text-slate-600
                        ">

                          {formatDate(
                            customer.createdAt
                          )}

                        </td>


                        {/* LOGIN */}

                        <td className="
                          px-6
                          py-5
                        ">

                          {customer.email ? (

                            <button
                              type="button"
                              onClick={() =>
                                openAccountModal(
                                  customer
                                )
                              }
                              disabled={
                                customer.status !==
                                "ACTIVE"
                              }
                              className="
                                rounded-lg
                                bg-blue-50
                                px-3
                                py-2
                                text-xs
                                font-semibold
                                text-blue-700
                                transition
                                hover:bg-blue-100
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                              "
                            >
                              Create Login
                            </button>

                          ) : (

                            <span className="
                              text-xs
                              font-medium
                              text-slate-400
                            ">
                              Email required
                            </span>

                          )}

                        </td>


                        {/* ACTIONS */}

                        <td className="
                          px-6
                          py-5
                        ">

                          <div className="
                            flex
                            items-center
                            justify-end
                            gap-2
                          ">

                            <Link
                              to={`/customers/${customer.id}`}
                              className="
                                rounded-lg
                                bg-slate-100
                                px-3
                                py-2
                                text-xs
                                font-semibold
                                text-slate-700
                                hover:bg-blue-50
                                hover:text-blue-700
                              "
                            >
                              View
                            </Link>


                            <button
                              disabled={
                                actionLoading ===
                                customer.id
                              }
                              onClick={() =>
                                handleToggleStatus(
                                  customer
                                )
                              }
                              className={
                                customer.status ===
                                "ACTIVE"

                                  ? "rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"

                                  : "rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 disabled:opacity-50"
                              }
                            >

                              {actionLoading ===
                              customer.id

                                ? "..."

                                : customer.status ===
                                  "ACTIVE"

                                ? "Deactivate"

                                : "Activate"}

                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

      </section>


      {/* ===================================================
          CREATE CUSTOMER LOGIN MODAL
      =================================================== */}

      {accountModalOpen && (

        <div className="
          fixed
          inset-0
          z-50
          flex
          items-center
          justify-center
          bg-slate-900/50
          p-4
        ">

          <div className="
            w-full
            max-w-md
            rounded-2xl
            bg-white
            p-6
            shadow-2xl
          ">

            {/* MODAL HEADER */}

            <div className="
              mb-6
              flex
              items-start
              justify-between
            ">

              <div>

                <h2 className="
                  text-xl
                  font-bold
                  text-slate-900
                ">
                  Create Customer Login
                </h2>


                <p className="
                  mt-1
                  text-sm
                  text-slate-500
                ">
                  Create a login account for this customer.
                </p>

              </div>


              <button
                type="button"
                onClick={
                  closeAccountModal
                }
                disabled={
                  accountLoading
                }
                className="
                  rounded-lg
                  p-2
                  text-slate-400
                  hover:bg-slate-100
                  hover:text-slate-700
                "
              >
                ✕
              </button>

            </div>


            {/* CUSTOMER INFO */}

            <div className="
              mb-5
              rounded-xl
              bg-slate-50
              p-4
            ">

              <p className="
                text-xs
                font-semibold
                uppercase
                tracking-wide
                text-slate-400
              ">
                Customer
              </p>


              <p className="
                mt-1
                font-semibold
                text-slate-900
              ">
                {selectedCustomer?.name}
              </p>


              <p className="
                mt-1
                text-sm
                text-slate-500
              ">
                {selectedCustomer?.email}
              </p>

            </div>


            {/* ERROR */}

            {accountError && (

              <div className="
                mb-4
                rounded-xl
                border
                border-red-200
                bg-red-50
                p-3
                text-sm
                text-red-700
              ">
                {accountError}
              </div>

            )}


            {/* SUCCESS */}

            {accountSuccess && (

              <div className="
                mb-4
                rounded-xl
                border
                border-emerald-200
                bg-emerald-50
                p-3
                text-sm
                text-emerald-700
              ">
                {accountSuccess}
              </div>

            )}


            {/* FORM */}

            <form
              onSubmit={
                handleCreateCustomerAccount
              }
              className="space-y-4"
            >

              {/* PASSWORD */}

              <div>

                <label className="
                  mb-2
                  block
                  text-sm
                  font-medium
                  text-slate-700
                ">
                  Password *
                </label>


                <input
                  type="password"
                  value={
                    accountPassword
                  }
                  onChange={
                    (e) =>
                      setAccountPassword(
                        e.target.value
                      )
                  }
                  minLength={8}
                  maxLength={100}
                  placeholder="Minimum 8 characters"
                  disabled={
                    accountLoading
                  }
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-200
                    px-4
                    py-3
                    outline-none
                    transition
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                    disabled:bg-slate-100
                  "
                />

              </div>


              {/* CONFIRM PASSWORD */}

              <div>

                <label className="
                  mb-2
                  block
                  text-sm
                  font-medium
                  text-slate-700
                ">
                  Confirm Password *
                </label>


                <input
                  type="password"
                  value={
                    accountPasswordConfirm
                  }
                  onChange={
                    (e) =>
                      setAccountPasswordConfirm(
                        e.target.value
                      )
                  }
                  minLength={8}
                  maxLength={100}
                  placeholder="Re-enter password"
                  disabled={
                    accountLoading
                  }
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-200
                    px-4
                    py-3
                    outline-none
                    transition
                    focus:border-blue-500
                    focus:ring-2
                    focus:ring-blue-100
                    disabled:bg-slate-100
                  "
                />

              </div>


              {/* NOTE */}

              <div className="
                rounded-xl
                border
                border-blue-100
                bg-blue-50
                p-3
              ">

                <p className="
                  text-xs
                  leading-5
                  text-blue-700
                ">
                  Give this password to the customer securely.
                  They can use their email address and this
                  password to log in to BizPilot.
                </p>

              </div>


              {/* BUTTONS */}

              <div className="
                flex
                justify-end
                gap-3
                pt-2
              ">

                <button
                  type="button"
                  onClick={
                    closeAccountModal
                  }
                  disabled={
                    accountLoading
                  }
                  className="
                    rounded-xl
                    border
                    border-slate-200
                    bg-white
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-slate-700
                    hover:bg-slate-50
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  disabled={
                    accountLoading
                  }
                  className="
                    rounded-xl
                    bg-blue-600
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-white
                    shadow-lg
                    shadow-blue-600/20
                    hover:bg-blue-700
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >

                  {accountLoading
                    ? "Creating..."
                    : "Create Login"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </OwnerLayout>

  );
}


// =========================================================
// STAT CARD
// =========================================================

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconClass
}) {

  return (

    <div className="
      rounded-2xl
      border
      border-slate-200
      bg-white
      p-6
      shadow-sm
      transition
      hover:-translate-y-1
      hover:shadow-lg
    ">

      <div className="
        flex
        items-start
        justify-between
      ">

        <div>

          <p className="
            text-sm
            font-medium
            text-slate-500
          ">
            {title}
          </p>


          <p className="
            mt-3
            text-3xl
            font-bold
            text-slate-900
          ">
            {value}
          </p>


          <p className="
            mt-2
            text-xs
            text-slate-400
          ">
            {subtitle}
          </p>

        </div>


        <div
          className={`
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-xl
            ${iconClass}
          `}
        >
          {icon}
        </div>

      </div>

    </div>

  );
}