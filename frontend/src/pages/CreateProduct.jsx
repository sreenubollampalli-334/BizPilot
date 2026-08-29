import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  createProduct,
  getCompanyCategories
} from "../services/productService";


// =========================================================
// GET LOGGED-IN COMPANY ID
// =========================================================

const getCompanyId = () => {

  const storedCompanyId =
    localStorage.getItem("companyId");

  if (storedCompanyId) {

    const companyId =
      Number(storedCompanyId);

    if (
      Number.isInteger(companyId) &&
      companyId > 0
    ) {

      return companyId;

    }

  }


  try {

    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {

      const user =
        JSON.parse(storedUser);

      const companyId =
        Number(
          user?.companyId ??
          user?.company?.id
        );

      if (
        Number.isInteger(companyId) &&
        companyId > 0
      ) {

        localStorage.setItem(
          "companyId",
          String(companyId)
        );

        return companyId;

      }

    }

  } catch (error) {

    console.error(
      "Unable to read logged-in user:",
      error
    );

  }

  return null;
};


// =========================================================
// CREATE PRODUCT
// =========================================================

export default function CreateProduct() {

  const navigate =
    useNavigate();


  // =======================================================
  // COMPANY
  // =======================================================

  const [
    companyId
  ] = useState(
    getCompanyId
  );


  // =======================================================
  // CATEGORIES
  // =======================================================

  const [
    categories,
    setCategories
  ] = useState([]);


  const [
    loadingCategories,
    setLoadingCategories
  ] = useState(true);


  // =======================================================
  // FORM
  // =======================================================

  const [
    form,
    setForm
  ] = useState({

    categoryId: "",
    sku: "",
    name: "",
    description: "",
    unit: "",
    purchasePrice: "",
    sellingPrice: "",
    minimumStock: ""

  });


  // =======================================================
  // STATES
  // =======================================================

  const [
    saving,
    setSaving
  ] = useState(false);


  const [
    error,
    setError
  ] = useState("");


  const [
    success,
    setSuccess
  ] = useState("");


  // =======================================================
  // LOAD CATEGORIES
  // =======================================================

  useEffect(() => {

    const loadCategories =
      async () => {

        try {

          setLoadingCategories(
            true
          );

          setError("");


          if (!companyId) {

            setError(
              "Company information not found. Please login again."
            );

            return;

          }


          console.log(
            "Loading categories for company:",
            companyId
          );


          const data =
            await getCompanyCategories(
              companyId
            );


          const activeCategories =
            Array.isArray(data)
              ? data.filter(
                  category =>
                    category?.status ===
                    "ACTIVE"
                )
              : [];


          setCategories(
            activeCategories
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

          setLoadingCategories(
            false
          );

        }

      };


    loadCategories();

  }, [companyId]);


  // =======================================================
  // HANDLE INPUT
  // =======================================================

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


  // =======================================================
  // SUBMIT
  // =======================================================

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      setError("");
      setSuccess("");


      // ---------------------------------------------------
      // COMPANY
      // ---------------------------------------------------

      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;

      }


      // ---------------------------------------------------
      // CATEGORY
      // ---------------------------------------------------

      if (!form.categoryId) {

        setError(
          "Please select a category."
        );

        return;

      }


      // ---------------------------------------------------
      // SKU
      // ---------------------------------------------------

      if (!form.sku.trim()) {

        setError(
          "SKU is required."
        );

        return;

      }


      // ---------------------------------------------------
      // NAME
      // ---------------------------------------------------

      if (!form.name.trim()) {

        setError(
          "Product name is required."
        );

        return;

      }


      // ---------------------------------------------------
      // UNIT
      // ---------------------------------------------------

      if (!form.unit.trim()) {

        setError(
          "Unit is required."
        );

        return;

      }


      // ---------------------------------------------------
      // PRICES
      // ---------------------------------------------------

      const purchasePrice =
        Number(
          form.purchasePrice
        );

      const sellingPrice =
        Number(
          form.sellingPrice
        );

      const minimumStock =
        Number(
          form.minimumStock
        );


      if (
        Number.isNaN(
          purchasePrice
        ) ||
        purchasePrice < 0
      ) {

        setError(
          "Please enter a valid purchase price."
        );

        return;

      }


      if (
        Number.isNaN(
          sellingPrice
        ) ||
        sellingPrice < 0
      ) {

        setError(
          "Please enter a valid selling price."
        );

        return;

      }


      if (
        Number.isNaN(
          minimumStock
        ) ||
        minimumStock < 0
      ) {

        setError(
          "Please enter a valid minimum stock."
        );

        return;

      }


      // ---------------------------------------------------
      // CREATE
      // ---------------------------------------------------

      try {

        setSaving(
          true
        );


        const productData = {

          categoryId:
            Number(
              form.categoryId
            ),

          sku:
            form.sku.trim(),

          name:
            form.name.trim(),

          description:
            form.description.trim(),

          unit:
            form.unit.trim(),

          purchasePrice,

          sellingPrice,

          minimumStock

        };


        console.log(
          "Creating product:",
          {
            companyId,
            productData
          }
        );


        const createdProduct =
          await createProduct(
            companyId,
            productData
          );


        console.log(
          "Product created:",
          createdProduct
        );


        setSuccess(
          "Product created successfully!"
        );


        setTimeout(
          () => {

            navigate(
              "/products"
            );

          },
          700
        );


      } catch (err) {

        console.error(
          "Create product failed:",
          err
        );


        setError(
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Unable to create product."
        );


      } finally {

        setSaving(
          false
        );

      }

    };


  // =======================================================
  // UI
  // =======================================================

  return (

    <OwnerLayout>

      <div className="mx-auto max-w-4xl space-y-7">


        {/* HEADER */}

        <div>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/products"
              )
            }
            className="mb-4 text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Products
          </button>


          <p className="text-sm font-medium text-blue-600">
            Inventory
          </p>


          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Add Product
          </h1>


          <p className="mt-2 text-gray-500">
            Add a new product to your inventory.
          </p>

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

        <form
          onSubmit={
            handleSubmit
          }
          className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100"
        >


          {/* BASIC INFORMATION */}

          <div className="border-b p-6">

            <h2 className="text-lg font-semibold text-gray-900">
              Basic Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the basic details of your product.
            </p>


            <div className="mt-6 grid gap-5 md:grid-cols-2">


              {/* PRODUCT NAME */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product Name *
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
                  placeholder="Business Laptop"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* SKU */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  SKU *
                </label>

                <input
                  type="text"
                  name="sku"
                  value={
                    form.sku
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="LAP-001"
                  maxLength={50}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 uppercase outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* CATEGORY */}

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label className="block text-sm font-medium text-gray-700">
                    Category *
                  </label>


                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/categories"
                      )
                    }
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Manage Categories
                  </button>

                </div>


                <select
                  name="categoryId"
                  value={
                    form.categoryId
                  }
                  onChange={
                    handleChange
                  }
                  required
                  disabled={
                    loadingCategories
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                >

                  <option value="">

                    {loadingCategories
                      ? "Loading categories..."
                      : "Select category"}

                  </option>


                  {categories.map(
                    category => (

                      <option
                        key={
                          category.id
                        }
                        value={
                          category.id
                        }
                      >
                        {
                          category.name
                        }
                      </option>

                    )
                  )}

                </select>


                {!loadingCategories &&
                  categories.length === 0 && (

                    <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3">

                      <p className="text-sm text-orange-700">
                        No active categories found.
                        Create a category before adding a product.
                      </p>


                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            "/categories"
                          )
                        }
                        className="mt-2 text-sm font-semibold text-blue-600 hover:underline"
                      >
                        + Create Category
                      </button>

                    </div>

                  )}

              </div>


              {/* UNIT */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Unit *
                </label>

                <input
                  type="text"
                  name="unit"
                  value={
                    form.unit
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="piece"
                  maxLength={20}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* DESCRIPTION */}

              <div className="md:col-span-2">

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={
                    form.description
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter a short description..."
                  maxLength={500}
                  rows={4}
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {
                    form.description.length
                  }/500
                </p>

              </div>

            </div>

          </div>


          {/* PRICING */}

          <div className="border-b p-6">

            <h2 className="text-lg font-semibold text-gray-900">
              Pricing
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure purchase and selling prices.
            </p>


            <div className="mt-6 grid gap-5 md:grid-cols-2">


              {/* PURCHASE PRICE */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Purchase Price *
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    name="purchasePrice"
                    value={
                      form.purchasePrice
                    }
                    onChange={
                      handleChange
                    }
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    required
                    className="w-full rounded-lg border border-gray-300 py-3 pl-9 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                </div>

              </div>


              {/* SELLING PRICE */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Selling Price *
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    ₹
                  </span>

                  <input
                    type="number"
                    name="sellingPrice"
                    value={
                      form.sellingPrice
                    }
                    onChange={
                      handleChange
                    }
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    required
                    className="w-full rounded-lg border border-gray-300 py-3 pl-9 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                </div>

              </div>

            </div>

          </div>


          {/* INVENTORY */}

          <div className="p-6">

            <h2 className="text-lg font-semibold text-gray-900">
              Inventory Settings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Define when this product should trigger a low-stock warning.
            </p>


            <div className="mt-6 max-w-md">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Minimum Stock *
              </label>

              <input
                type="number"
                name="minimumStock"
                value={
                  form.minimumStock
                }
                onChange={
                  handleChange
                }
                min="0"
                step="0.01"
                placeholder="5"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-gray-500">
                A low-stock warning appears when current stock reaches this level.
              </p>

            </div>

          </div>


          {/* ACTIONS */}

          <div className="flex flex-col-reverse gap-3 border-t bg-gray-50 p-6 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/products"
                )
              }
              disabled={
                saving
              }
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>


            <button
              type="submit"
              disabled={
                saving ||
                loadingCategories ||
                categories.length === 0
              }
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {
                saving
                  ? "Creating Product..."
                  : "Create Product"
              }

            </button>

          </div>

        </form>

      </div>

    </OwnerLayout>

  );
}