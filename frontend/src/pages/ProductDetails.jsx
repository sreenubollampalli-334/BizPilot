import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getProduct,
  getCompanyCategories,
  updateProduct,
  deactivateProduct,
  reactivateProduct,
  getProductInventory,
  adjustProductStock,
  getStockMovements
} from "../services/productService";


// =========================================================
// GET LOGGED-IN COMPANY ID
// =========================================================

const getCompanyId = () => {

  // Primary source: saved during login
  const storedCompanyId =
    localStorage.getItem("companyId");

  if (storedCompanyId) {

    const id =
      Number(storedCompanyId);

    if (
      Number.isInteger(id) &&
      id > 0
    ) {
      return id;
    }
  }


  // Fallback: read from saved user
  try {

    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {

      const user =
        JSON.parse(storedUser);

      const id =
        Number(user?.companyId);

      if (
        Number.isInteger(id) &&
        id > 0
      ) {

        localStorage.setItem(
          "companyId",
          String(id)
        );

        return id;
      }
    }

  } catch (error) {

    console.error(
      "Unable to read user information:",
      error
    );

  }

  return null;
};


export default function ProductDetails() {

  const { productId } =
    useParams();

  const navigate =
    useNavigate();


  const [product, setProduct] =
    useState(null);

  const [categories, setCategories] =
    useState([]);

  const [inventory, setInventory] =
    useState(null);

  const [movements, setMovements] =
    useState([]);

  const [editing, setEditing] =
    useState(false);

  const [showStockForm, setShowStockForm] =
    useState(false);

  const [stockValue, setStockValue] =
    useState("");

  const [stockReason, setStockReason] =
    useState("");

  const [stockSaving, setStockSaving] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [inventoryLoading, setInventoryLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");


  // ==========================================
  // FORM
  // ==========================================

  const [form, setForm] = useState({

    categoryId: "",
    sku: "",
    name: "",
    description: "",
    unit: "",
    purchasePrice: "",
    sellingPrice: "",
    minimumStock: ""

  });


  // ==========================================
  // LOAD PRODUCT
  // ==========================================

  const loadProduct = async () => {

    try {

      setLoading(true);
      setError("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;
      }


      console.log(
        "Loading product:",
        {
          companyId,
          productId
        }
      );


      const data =
        await getProduct(
          companyId,
          productId
        );


      setProduct(data);


      setForm({

        categoryId:
          data.categoryId || "",

        sku:
          data.sku || "",

        name:
          data.name || "",

        description:
          data.description || "",

        unit:
          data.unit || "",

        purchasePrice:
          data.purchasePrice ?? "",

        sellingPrice:
          data.sellingPrice ?? "",

        minimumStock:
          data.minimumStock ?? ""

      });


    } catch (err) {

      console.error(
        "Product loading failed:",
        err
      );


      if (
        err?.response?.status === 401
      ) {

        setError(
          "Your session has expired. Please login again."
        );

      } else if (
        err?.response?.status === 403
      ) {

        setError(
          "You do not have permission to access this product."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load product"
        );

      }

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // LOAD CATEGORIES
  // ==========================================

  const loadCategories = async () => {

    try {

      const companyId =
        getCompanyId();


      if (!companyId) {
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
        "Category loading failed:",
        err
      );

    }

  };


  // ==========================================
  // LOAD INVENTORY
  // ==========================================

  const loadInventory = async () => {

    try {

      setInventoryLoading(true);


      const companyId =
        getCompanyId();


      if (!companyId) {
        return;
      }


      const data =
        await getProductInventory(
          companyId,
          productId
        );


      setInventory(data);


      setStockValue(
        data.currentStock ?? 0
      );


      // Keep product stock synchronized
      setProduct(previous => {

        if (!previous) {
          return previous;
        }

        return {

          ...previous,

          currentStock:
            data.currentStock,

          minimumStock:
            data.minimumStock,

          lowStock:
            data.lowStock

        };

      });


    } catch (err) {

      console.error(
        "Inventory loading failed:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to load inventory"
      );


    } finally {

      setInventoryLoading(false);

    }

  };


  // ==========================================
  // LOAD STOCK MOVEMENTS
  // ==========================================

  const loadMovements = async () => {

    try {

      const companyId =
        getCompanyId();


      if (!companyId) {
        return;
      }


      const data =
        await getStockMovements(
          companyId,
          productId
        );


      setMovements(
        Array.isArray(data)
          ? data
          : []
      );


    } catch (err) {

      console.error(
        "Movement history loading failed:",
        err
      );

    }

  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadProduct();
    loadCategories();
    loadInventory();
    loadMovements();

  }, [productId]);


  // ==========================================
  // HANDLE FORM CHANGE
  // ==========================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;


    setForm(previous => ({

      ...previous,

      [name]: value

    }));

  };


  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  const handleUpdate = async (e) => {

    e.preventDefault();


    try {

      setSaving(true);
      setError("");
      setSuccess("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;
      }


      const productData = {

        categoryId:
          Number(form.categoryId),

        sku:
          form.sku.trim(),

        name:
          form.name.trim(),

        description:
          form.description.trim(),

        unit:
          form.unit.trim(),

        purchasePrice:
          Number(form.purchasePrice),

        sellingPrice:
          Number(form.sellingPrice),

        minimumStock:
          Number(form.minimumStock)

      };


      console.log(
        "Updating product:",
        {
          companyId,
          productId
        }
      );


      const updated =
        await updateProduct(
          companyId,
          productId,
          productData
        );


      setProduct(updated);


      setForm({

        categoryId:
          updated.categoryId || "",

        sku:
          updated.sku || "",

        name:
          updated.name || "",

        description:
          updated.description || "",

        unit:
          updated.unit || "",

        purchasePrice:
          updated.purchasePrice ?? "",

        sellingPrice:
          updated.sellingPrice ?? "",

        minimumStock:
          updated.minimumStock ?? ""

      });


      setEditing(false);


      // Reload inventory because
      // minimum stock may have changed
      await loadInventory();


      setSuccess(
        "Product updated successfully."
      );


    } catch (err) {

      console.error(
        "Update product failed:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to update product"
      );


    } finally {

      setSaving(false);

    }

  };


  // ==========================================
  // DEACTIVATE / REACTIVATE
  // ==========================================

  const handleStatusChange = async () => {

    const isActive =
      product.status === "ACTIVE";


    if (isActive) {

      const confirmed =
        window.confirm(
          `Deactivate ${product.name}?`
        );


      if (!confirmed) {
        return;
      }

    }


    try {

      setActionLoading(true);
      setError("");
      setSuccess("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        return;
      }


      let updated;


      if (isActive) {

        console.log(
          "Deactivating product:",
          {
            companyId,
            productId: product.id
          }
        );


        updated =
          await deactivateProduct(
            companyId,
            product.id
          );

      } else {

        console.log(
          "Reactivating product:",
          {
            companyId,
            productId: product.id
          }
        );


        updated =
          await reactivateProduct(
            companyId,
            product.id
          );

      }


      setProduct(updated);


      setSuccess(

        isActive
          ? "Product deactivated successfully."
          : "Product reactivated successfully."

      );


    } catch (err) {

      console.error(
        "Product status update failed:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to update product status"
      );


    } finally {

      setActionLoading(false);

    }

  };


  // ==========================================
  // ADJUST STOCK
  // ==========================================

  const handleStockAdjustment =
    async (e) => {

      e.preventDefault();

      setError("");
      setSuccess("");


      if (stockValue === "") {

        setError(
          "Please enter the stock quantity."
        );

        return;
      }


      if (Number(stockValue) < 0) {

        setError(
          "Stock cannot be negative."
        );

        return;
      }


      if (!stockReason.trim()) {

        setError(
          "Please provide a reason for the stock adjustment."
        );

        return;
      }


      try {

        setStockSaving(true);


        const companyId =
          getCompanyId();


        if (!companyId) {

          setError(
            "Company information not found. Please login again."
          );

          return;
        }


        console.log(
          "Adjusting stock:",
          {
            companyId,
            productId,
            stockValue
          }
        );


        const updatedInventory =
          await adjustProductStock(
            companyId,
            productId,
            stockValue,
            stockReason
          );


        setInventory(
          updatedInventory
        );


        setProduct(previous => ({

          ...previous,

          currentStock:
            updatedInventory.currentStock,

          minimumStock:
            updatedInventory.minimumStock,

          lowStock:
            updatedInventory.lowStock

        }));


        setStockValue(
          updatedInventory.currentStock
        );


        setStockReason("");


        setShowStockForm(false);


        await loadMovements();


        setSuccess(
          "Stock updated successfully."
        );


      } catch (err) {

        console.error(
          "Stock adjustment failed:",
          err
        );


        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to update stock"
        );


      } finally {

        setStockSaving(false);

      }

    };


  // ==========================================
  // CURRENCY
  // ==========================================

  const formatCurrency = (
    amount
  ) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(
      Number(amount || 0)
    );

  };


  // ==========================================
  // MOVEMENT TYPE LABEL
  // ==========================================

  const getMovementLabel = (
    type
  ) => {

    switch (type) {

      case "PURCHASE":
        return "Purchase";

      case "SALE":
        return "Sale";

      case "SALE_RETURN":
        return "Sale Return";

      case "ADJUSTMENT":
        return "Adjustment";

      default:
        return type || "Unknown";

    }

  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <OwnerLayout>

        <div className="flex min-h-[500px] items-center justify-center">

          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-5 shadow">

            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />

            Loading product...

          </div>

        </div>

      </OwnerLayout>

    );

  }


  // ==========================================
  // PRODUCT NOT FOUND
  // ==========================================

  if (!product) {

    return (

      <OwnerLayout>

        <div className="rounded-xl bg-white p-8 shadow">

          <p className="text-red-600">
            {error || "Product not found"}
          </p>

          <Link
            to="/products"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            ← Back to Products
          </Link>

        </div>

      </OwnerLayout>

    );

  }


  // ==========================================
  // MAIN UI
  // ==========================================

  return (

    <OwnerLayout>

      <div className="mx-auto max-w-5xl space-y-7">


        {/* HEADER */}

        <div>

          <button
            onClick={() =>
              navigate("/products")
            }
            className="mb-4 text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Products
          </button>


          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>

              <p className="text-sm font-medium text-blue-600">
                Inventory
              </p>


              <div className="mt-1 flex items-center gap-3">

                <h1 className="text-3xl font-bold text-gray-900">
                  {product.name}
                </h1>


                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    product.status === "ACTIVE"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {product.status}
                </span>

              </div>


              <p className="mt-2 text-gray-500">
                SKU: {product.sku}
              </p>

            </div>


            <div className="flex gap-3">

              <button
                onClick={() =>
                  setEditing(!editing)
                }
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
              >
                {editing
                  ? "Cancel Edit"
                  : "Edit Product"}
              </button>


              <button
                onClick={handleStatusChange}
                disabled={actionLoading}
                className={`rounded-lg px-5 py-2.5 font-semibold text-white disabled:opacity-50 ${
                  product.status === "ACTIVE"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >

                {actionLoading
                  ? "Processing..."
                  : product.status === "ACTIVE"
                  ? "Deactivate"
                  : "Reactivate"}

              </button>

            </div>

          </div>

        </div>


        {/* ALERTS */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>

        )}


        {success && (

          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
            {success}
          </div>

        )}


        {editing ? (

          /* ===================================
             EDIT FORM
          ==================================== */

          <form
            onSubmit={handleUpdate}
            className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-100"
          >

            <div className="border-b p-6">

              <h2 className="text-xl font-semibold">
                Edit Product
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Update product information.
              </p>

            </div>


            <div className="grid gap-5 p-6 md:grid-cols-2">


              <div>

                <label className="mb-2 block text-sm font-medium">
                  Product Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium">
                  SKU
                </label>

                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium">
                  Category
                </label>

                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:border-blue-500"
                >

                  <option value="">
                    Select category
                  </option>

                  {categories.map(
                    category => (

                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>

                    )
                  )}

                </select>

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium">
                  Unit
                </label>

                <input
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>


              <div className="md:col-span-2">

                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium">
                  Purchase Price
                </label>

                <input
                  type="number"
                  name="purchasePrice"
                  value={form.purchasePrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium">
                  Selling Price
                </label>

                <input
                  type="number"
                  name="sellingPrice"
                  value={form.sellingPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>


              <div>

                <label className="mb-2 block text-sm font-medium">
                  Minimum Stock
                </label>

                <input
                  type="number"
                  name="minimumStock"
                  value={form.minimumStock}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                />

              </div>

            </div>


            <div className="flex justify-end gap-3 border-t bg-gray-50 p-6">

              <button
                type="button"
                onClick={() =>
                  setEditing(false)
                }
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>


              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>

            </div>

          </form>

        ) : (

          /* ===================================
             PRODUCT DETAILS
          ==================================== */

          <>

            {/* STOCK WARNING */}

            {product.lowStock && (

              <div className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-5">

                <div className="rounded-xl bg-orange-100 p-3 text-2xl">
                  ⚠️
                </div>

                <div>

                  <h3 className="font-semibold text-orange-900">
                    Low Stock Alert
                  </h3>

                  <p className="mt-1 text-sm text-orange-700">
                    Current stock is at or below the minimum stock level.
                  </p>

                </div>

              </div>

            )}


            {/* MAIN DETAILS */}

            <div className="grid gap-6 md:grid-cols-2">


              {/* PRODUCT INFORMATION */}

              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

                <h2 className="mb-6 text-lg font-semibold">
                  Product Information
                </h2>


                <div className="space-y-5">

                  <div>

                    <p className="text-sm text-gray-500">
                      Product Name
                    </p>

                    <p className="mt-1 font-semibold">
                      {product.name}
                    </p>

                  </div>


                  <div>

                    <p className="text-sm text-gray-500">
                      SKU
                    </p>

                    <p className="mt-1 font-semibold">
                      {product.sku}
                    </p>

                  </div>


                  <div>

                    <p className="text-sm text-gray-500">
                      Category
                    </p>

                    <p className="mt-1 font-semibold">
                      {product.categoryName ||
                        "Uncategorized"}
                    </p>

                  </div>


                  <div>

                    <p className="text-sm text-gray-500">
                      Unit
                    </p>

                    <p className="mt-1 font-semibold">
                      {product.unit}
                    </p>

                  </div>


                  <div>

                    <p className="text-sm text-gray-500">
                      Description
                    </p>

                    <p className="mt-1 text-gray-700">
                      {product.description ||
                        "No description provided."}
                    </p>

                  </div>

                </div>

              </div>


              {/* PRICING */}

              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

                <h2 className="mb-6 text-lg font-semibold">
                  Pricing
                </h2>


                <div className="space-y-5">

                  <div>

                    <p className="text-sm text-gray-500">
                      Purchase Price
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-900">
                      {formatCurrency(
                        product.purchasePrice
                      )}
                    </p>

                  </div>


                  <div>

                    <p className="text-sm text-gray-500">
                      Selling Price
                    </p>

                    <p className="mt-1 text-2xl font-bold text-blue-600">
                      {formatCurrency(
                        product.sellingPrice
                      )}
                    </p>

                  </div>


                  <div>

                    <p className="text-sm text-gray-500">
                      Potential Margin
                    </p>

                    <p className="mt-1 text-xl font-bold text-green-600">

                      {formatCurrency(
                        Number(
                          product.sellingPrice
                        ) -
                        Number(
                          product.purchasePrice
                        )
                      )}

                    </p>

                  </div>

                </div>

              </div>


              {/* INVENTORY */}

              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 md:col-span-2">

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                  <div>

                    <h2 className="text-lg font-semibold">
                      Inventory
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Manage current stock for this product.
                    </p>

                  </div>


                  <button
                    type="button"
                    disabled={
                      inventoryLoading ||
                      product.status !== "ACTIVE"
                    }
                    onClick={() => {

                      setStockValue(
                        inventory?.currentStock ??
                        product.currentStock ??
                        0
                      );

                      setStockReason("");

                      setShowStockForm(true);

                    }}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Adjust Stock
                  </button>

                </div>


                <div className="mt-6 grid gap-6 sm:grid-cols-3">


                  <div className="rounded-xl bg-gray-50 p-5">

                    <p className="text-sm text-gray-500">
                      Current Stock
                    </p>

                    <p
                      className={`mt-2 text-3xl font-bold ${
                        product.lowStock
                          ? "text-orange-600"
                          : "text-gray-900"
                      }`}
                    >
                      {inventoryLoading
                        ? "..."
                        : inventory?.currentStock ??
                          product.currentStock ??
                          0}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {product.unit}
                    </p>

                  </div>


                  <div className="rounded-xl bg-gray-50 p-5">

                    <p className="text-sm text-gray-500">
                      Minimum Stock
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                      {inventoryLoading
                        ? "..."
                        : inventory?.minimumStock ??
                          product.minimumStock ??
                          0}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {product.unit}
                    </p>

                  </div>


                  <div className="rounded-xl bg-gray-50 p-5">

                    <p className="text-sm text-gray-500">
                      Stock Status
                    </p>

                    <p className="mt-2 text-xl font-bold">

                      {(inventory?.lowStock ??
                        product.lowStock) ? (

                        <span className="text-orange-600">
                          ⚠ Low Stock
                        </span>

                      ) : (

                        <span className="text-green-600">
                          ✓ Healthy
                        </span>

                      )}

                    </p>

                  </div>

                </div>


                {/* STOCK ADJUSTMENT FORM */}

                {showStockForm && (

                  <form
                    onSubmit={
                      handleStockAdjustment
                    }
                    className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5"
                  >

                    <div className="mb-5">

                      <h3 className="font-semibold text-gray-900">
                        Adjust Inventory
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Set the actual current stock for this product.
                      </p>

                    </div>


                    <div className="grid gap-5 md:grid-cols-2">


                      <div>

                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          New Stock Quantity
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={stockValue}
                          onChange={(e) =>
                            setStockValue(
                              e.target.value
                            )
                          }
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>


                      <div>

                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Reason
                        </label>

                        <input
                          type="text"
                          value={stockReason}
                          onChange={(e) =>
                            setStockReason(
                              e.target.value
                            )
                          }
                          placeholder="Initial inventory"
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                    </div>


                    <div className="mt-5 flex justify-end gap-3">

                      <button
                        type="button"
                        onClick={() =>
                          setShowStockForm(false)
                        }
                        className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>


                      <button
                        type="submit"
                        disabled={stockSaving}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {stockSaving
                          ? "Updating..."
                          : "Update Stock"}
                      </button>

                    </div>

                  </form>

                )}

              </div>


              {/* STOCK MOVEMENT HISTORY */}

              <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 md:col-span-2">

                <div className="border-b p-6">

                  <h2 className="text-lg font-semibold">
                    Stock Movement History
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Track every inventory change for this product.
                  </p>

                </div>


                {movements.length === 0 ? (

                  <div className="p-8 text-center">

                    <div className="text-4xl">
                      📦
                    </div>

                    <p className="mt-3 font-medium text-gray-700">
                      No stock movements yet
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Stock changes will appear here.
                    </p>

                  </div>

                ) : (

                  <div className="overflow-x-auto">

                    <table className="w-full">

                      <thead className="border-b bg-gray-50">

                        <tr>

                          <th className="whitespace-nowrap p-4 text-left text-sm font-semibold text-gray-600">
                            Date
                          </th>

                          <th className="whitespace-nowrap p-4 text-left text-sm font-semibold text-gray-600">
                            Type
                          </th>

                          <th className="whitespace-nowrap p-4 text-right text-sm font-semibold text-gray-600">
                            Quantity
                          </th>

                          <th className="whitespace-nowrap p-4 text-right text-sm font-semibold text-gray-600">
                            Previous
                          </th>

                          <th className="whitespace-nowrap p-4 text-right text-sm font-semibold text-gray-600">
                            New Stock
                          </th>

                          <th className="whitespace-nowrap p-4 text-left text-sm font-semibold text-gray-600">
                            Reason
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {movements.map(
                          movement => (

                            <tr
                              key={movement.id}
                              className="border-b last:border-b-0"
                            >

                              <td className="whitespace-nowrap p-4 text-sm text-gray-600">

                                {movement.createdAt
                                  ? new Date(
                                      movement.createdAt
                                    ).toLocaleString(
                                      "en-IN"
                                    )
                                  : "-"}

                              </td>


                              <td className="p-4">

                                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">

                                  {getMovementLabel(
                                    movement.movementType
                                  )}

                                </span>

                              </td>


                              <td className="p-4 text-right">

                                <span
                                  className={
                                    Number(
                                      movement.quantity
                                    ) >= 0
                                      ? "font-semibold text-green-600"
                                      : "font-semibold text-red-600"
                                  }
                                >

                                  {Number(
                                    movement.quantity
                                  ) >= 0
                                    ? "+"
                                    : ""}

                                  {movement.quantity}

                                </span>

                              </td>


                              <td className="p-4 text-right text-gray-600">
                                {movement.previousStock}
                              </td>


                              <td className="p-4 text-right font-semibold text-gray-900">
                                {movement.newStock}
                              </td>


                              <td className="p-4 text-sm text-gray-600">
                                {movement.reason || "-"}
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

          </>

        )}

      </div>

    </OwnerLayout>

  );
}