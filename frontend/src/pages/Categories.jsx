import {
  useEffect,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import OwnerLayout
  from "../components/layout/OwnerLayout";

import {
  getCompanyCategories,
  createCategory,
  updateCategory,
  deactivateCategory,
  reactivateCategory
} from "../services/productService";


// =====================================================
// COMPANY ID
// =====================================================

const getCompanyId = () => {

  const storedCompanyId =
    localStorage.getItem(
      "companyId"
    );

  if (
    storedCompanyId &&
    Number.isInteger(
      Number(storedCompanyId)
    ) &&
    Number(storedCompanyId) > 0
  ) {

    return Number(
      storedCompanyId
    );

  }


  try {

    const storedUser =
      localStorage.getItem(
        "user"
      );

    if (!storedUser) {
      return null;
    }

    const user =
      JSON.parse(
        storedUser
      );

    const companyId =
      user?.companyId ??
      user?.company?.id;

    if (
      companyId &&
      Number.isInteger(
        Number(companyId)
      ) &&
      Number(companyId) > 0
    ) {

      localStorage.setItem(
        "companyId",
        String(companyId)
      );

      return Number(
        companyId
      );

    }

  } catch (error) {

    console.error(
      "Unable to read user:",
      error
    );

  }

  return null;
};


// =====================================================
// COMPONENT
// =====================================================

export default function Categories() {

  const navigate =
    useNavigate();


  const [companyId] =
    useState(
      getCompanyId
    );


  const [
    categories,
    setCategories
  ] =
    useState([]);


  const [
    loading,
    setLoading
  ] =
    useState(true);


  const [
    saving,
    setSaving
  ] =
    useState(false);


  const [
    error,
    setError
  ] =
    useState("");


  const [
    success,
    setSuccess
  ] =
    useState("");


  const [
    showForm,
    setShowForm
  ] =
    useState(false);


  const [
    editingId,
    setEditingId
  ] =
    useState(null);


  const [
    form,
    setForm
  ] =
    useState({
      name: "",
      description: ""
    });


  // =====================================================
  // LOAD CATEGORIES
  // =====================================================

  const loadCategories =
    async () => {

      try {

        setLoading(true);
        setError("");

        if (!companyId) {

          setError(
            "Company information not found. Please login again."
          );

          return;
        }


        const data =
          await getCompanyCategories(
            companyId
          );


        setCategories(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (err) {

        console.error(
          "Failed to load categories:",
          err
        );

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Unable to load categories."
        );

      } finally {

        setLoading(false);

      }

    };


  useEffect(() => {

    loadCategories();

  }, []);


  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange =
    (event) => {

      const {
        name,
        value
      } =
        event.target;

      setForm(
        previous => ({
          ...previous,
          [name]: value
        })
      );

    };


  // =====================================================
  // OPEN CREATE
  // =====================================================

  const openCreate =
    () => {

      setEditingId(
        null
      );

      setForm({
        name: "",
        description: ""
      });

      setError("");
      setSuccess("");

      setShowForm(
        true
      );

    };


  // =====================================================
  // OPEN EDIT
  // =====================================================

  const openEdit =
    (category) => {

      setEditingId(
        category.id
      );

      setForm({
        name:
          category.name ||
          "",
        description:
          category.description ||
          ""
      });

      setError("");
      setSuccess("");

      setShowForm(
        true
      );

    };


  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm =
    () => {

      if (saving) {
        return;
      }

      setShowForm(
        false
      );

      setEditingId(
        null
      );

      setForm({
        name: "",
        description: ""
      });

    };


  // =====================================================
  // SAVE CATEGORY
  // =====================================================

  const handleSubmit =
    async (event) => {

      event.preventDefault();

      setError("");
      setSuccess("");


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;
      }


      const name =
        form.name.trim();


      const description =
        form.description.trim();


      if (!name) {

        setError(
          "Category name is required."
        );

        return;
      }


      try {

        setSaving(
          true
        );


        const payload = {

          name,

          description:
            description ||
            null

        };


        if (editingId) {

          await updateCategory(
            companyId,
            editingId,
            payload
          );

          setSuccess(
            "Category updated successfully."
          );

        } else {

          await createCategory(
            companyId,
            payload
          );

          setSuccess(
            "Category created successfully."
          );

        }


        closeForm();

        await loadCategories();

      } catch (err) {

        console.error(
          "Category save failed:",
          err
        );

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Unable to save category."
        );

      } finally {

        setSaving(
          false
        );

      }

    };


  // =====================================================
  // DEACTIVATE
  // =====================================================

  const handleDeactivate =
    async (category) => {

      const confirmed =
        window.confirm(
          `Deactivate "${category.name}"?`
        );

      if (!confirmed) {
        return;
      }


      try {

        setError("");
        setSuccess("");


        await deactivateCategory(
          companyId,
          category.id
        );


        setSuccess(
          "Category deactivated successfully."
        );


        await loadCategories();

      } catch (err) {

        console.error(
          "Deactivate failed:",
          err
        );

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Unable to deactivate category."
        );

      }

    };


  // =====================================================
  // REACTIVATE
  // =====================================================

  const handleReactivate =
    async (category) => {

      try {

        setError("");
        setSuccess("");


        await reactivateCategory(
          companyId,
          category.id
        );


        setSuccess(
          "Category reactivated successfully."
        );


        await loadCategories();

      } catch (err) {

        console.error(
          "Reactivate failed:",
          err
        );

        setError(
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Unable to reactivate category."
        );

      }

    };


  // =====================================================
  // UI
  // =====================================================

  return (

    <OwnerLayout>

      <div className="mx-auto max-w-6xl space-y-7">

        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="text-sm font-medium text-blue-600">
              Products
            </p>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Categories
            </h1>

            <p className="mt-2 text-gray-500">
              Create and manage categories for your products.
            </p>

          </div>


          <div className="flex gap-3">

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/products"
                )
              }
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium text-gray-700 hover:bg-gray-50"
            >
              Products
            </button>


            <button
              type="button"
              onClick={
                openCreate
              }
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              + Create Category
            </button>

          </div>

        </div>


        {/* ERROR */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            {error}

          </div>

        )}


        {/* SUCCESS */}

        {success && (

          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">

            {success}

          </div>

        )}


        {/* FORM */}

        {showForm && (

          <form
            onSubmit={
              handleSubmit
            }
            className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
          >

            <div className="flex items-start justify-between">

              <div>

                <h2 className="text-lg font-semibold text-gray-900">

                  {editingId
                    ? "Edit Category"
                    : "Create Category"}

                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add a category for your products.
                </p>

              </div>


              <button
                type="button"
                onClick={
                  closeForm
                }
                disabled={saving}
                className="text-sm font-medium text-gray-500 hover:text-gray-800"
              >
                Cancel
              </button>

            </div>


            <div className="mt-6 grid gap-5 md:grid-cols-2">

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category Name *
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
                  maxLength={100}
                  required
                  placeholder="Electronics"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <input
                  type="text"
                  name="description"
                  value={
                    form.description
                  }
                  onChange={
                    handleChange
                  }
                  maxLength={500}
                  placeholder="Electronic products and accessories"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

            </div>


            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={
                  closeForm
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>


              <button
                type="submit"
                disabled={
                  saving
                }
                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Create Category"}

              </button>

            </div>

          </form>

        )}


        {/* CATEGORY TABLE */}

        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">

          <div className="border-b px-6 py-5">

            <h2 className="text-lg font-semibold text-gray-900">
              Categories
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage the categories used by your products.
            </p>

          </div>


          {loading ? (

            <div className="flex items-center justify-center p-12">

              <div className="flex items-center gap-3 text-gray-600">

                <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />

                Loading categories...

              </div>

            </div>

          ) : categories.length === 0 ? (

            <div className="p-12 text-center">

              <h3 className="text-lg font-semibold text-gray-900">
                No categories yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Create your first category before adding products.
              </p>

              <button
                type="button"
                onClick={
                  openCreate
                }
                className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Create Your First Category
              </button>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="min-w-full">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Category
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Description
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                  {categories.map(
                    category => (

                      <tr
                        key={
                          category.id
                        }
                        className="hover:bg-gray-50"
                      >

                        <td className="px-6 py-4">

                          <div className="font-semibold text-gray-900">
                            {category.name}
                          </div>

                          <div className="mt-1 text-xs text-gray-400">
                            ID: {category.id}
                          </div>

                        </td>


                        <td className="px-6 py-4 text-sm text-gray-600">

                          {category.description ||
                            "—"}

                        </td>


                        <td className="px-6 py-4">

                          <span
                            className={
                              category.status ===
                              "ACTIVE"
                                ? "inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
                                : "inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600"
                            }
                          >

                            {category.status}

                          </span>

                        </td>


                        <td className="px-6 py-4">

                          <div className="flex justify-end gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                openEdit(
                                  category
                                )
                              }
                              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              Edit
                            </button>


                            {category.status ===
                            "ACTIVE" ? (

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeactivate(
                                    category
                                  )
                                }
                                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                              >
                                Deactivate
                              </button>

                            ) : (

                              <button
                                type="button"
                                onClick={() =>
                                  handleReactivate(
                                    category
                                  )
                                }
                                className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-600 hover:bg-green-50"
                              >
                                Reactivate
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

      </div>

    </OwnerLayout>

  );
}