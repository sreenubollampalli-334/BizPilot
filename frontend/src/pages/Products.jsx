import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getCompanyProducts,
  getCompanyCategories,
  deactivateProduct,
  reactivateProduct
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

        // Keep localStorage synchronized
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


export default function Products() {

  const [products, setProducts] =
    useState([]);

  const [categories, setCategories] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [categoryFilter, setCategoryFilter] =
    useState("ALL");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState(null);


  // ==========================================
  // LOAD DATA
  // ==========================================

  const loadData = async () => {

    try {

      setLoading(true);
      setError("");


      // --------------------------------------
      // GET CURRENT COMPANY
      // --------------------------------------

      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        setProducts([]);
        setCategories([]);

        return;
      }


      console.log(
        "Loading products for company:",
        companyId
      );


      // --------------------------------------
      // LOAD PRODUCTS + CATEGORIES
      // --------------------------------------

      const [
        productData,
        categoryData
      ] = await Promise.all([

        getCompanyProducts(
          companyId
        ),

        getCompanyCategories(
          companyId
        )

      ]);


      setProducts(
        Array.isArray(productData)
          ? productData
          : []
      );

      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : []
      );


    } catch (err) {

      console.error(
        "Products loading error:",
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
          "You do not have permission to access this company's products."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load products"
        );

      }

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadData();

  }, []);


  // ==========================================
  // FILTER PRODUCTS
  // ==========================================

  const filteredProducts = useMemo(() => {

    return products.filter(
      (product) => {

        const searchValue =
          search
            .toLowerCase()
            .trim();


        const matchesSearch =
          !searchValue ||
          product.name
            ?.toLowerCase()
            .includes(searchValue) ||
          product.sku
            ?.toLowerCase()
            .includes(searchValue);


        const matchesStatus =
          statusFilter === "ALL" ||
          product.status === statusFilter;


        const matchesCategory =
          categoryFilter === "ALL" ||
          String(product.categoryId) ===
          String(categoryFilter);


        return (
          matchesSearch &&
          matchesStatus &&
          matchesCategory
        );

      }
    );

  }, [
    products,
    search,
    statusFilter,
    categoryFilter
  ]);


  // ==========================================
  // STATISTICS
  // ==========================================

  const activeProducts =
    products.filter(
      product =>
        product.status === "ACTIVE"
    ).length;


  const lowStockProducts =
    products.filter(
      product =>
        product.lowStock
    ).length;


  const inactiveProducts =
    products.filter(
      product =>
        product.status !== "ACTIVE"
    ).length;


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
  // DEACTIVATE
  // ==========================================

  const handleDeactivate = async (
    product
  ) => {

    const confirmed =
      window.confirm(
        `Deactivate ${product.name}?`
      );


    if (!confirmed) {
      return;
    }


    try {

      setActionLoading(
        product.id
      );


      // IMPORTANT:
      // Read company ID dynamically
      const companyId =
        getCompanyId();


      if (!companyId) {

        alert(
          "Company information not found. Please login again."
        );

        return;
      }


      console.log(
        "Deactivating product:",
        {
          companyId,
          productId: product.id
        }
      );


      await deactivateProduct(
        companyId,
        product.id
      );


      await loadData();


    } catch (err) {

      console.error(
        "Deactivate product failed:",
        err
      );


      alert(
        err.response?.data?.message ||
        "Unable to deactivate product"
      );


    } finally {

      setActionLoading(null);

    }

  };


  // ==========================================
  // REACTIVATE
  // ==========================================

  const handleReactivate = async (
    product
  ) => {

    try {

      setActionLoading(
        product.id
      );


      // IMPORTANT:
      // Read company ID dynamically
      const companyId =
        getCompanyId();


      if (!companyId) {

        alert(
          "Company information not found. Please login again."
        );

        return;
      }


      console.log(
        "Reactivating product:",
        {
          companyId,
          productId: product.id
        }
      );


      await reactivateProduct(
        companyId,
        product.id
      );


      await loadData();


    } catch (err) {

      console.error(
        "Reactivate product failed:",
        err
      );


      alert(
        err.response?.data?.message ||
        "Unable to reactivate product"
      );


    } finally {

      setActionLoading(null);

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

            <span className="text-gray-600">
              Loading products...
            </span>

          </div>

        </div>

      </OwnerLayout>

    );

  }


  return (

    <OwnerLayout>

      <div className="space-y-7">


        {/* ===================================
            HEADER
        ==================================== */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <p className="text-sm font-medium text-blue-600">
              Inventory
            </p>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Products
            </h1>

            <p className="mt-2 text-gray-500">
              Manage products, pricing and inventory.
            </p>

          </div>


          <Link
            to="/products/create"
            className="w-fit rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Product
          </Link>

        </div>


        {/* ===================================
            ERROR
        ==================================== */}

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            {error}

          </div>

        )}


        {/* ===================================
            SUMMARY CARDS
        ==================================== */}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <p className="text-sm font-medium text-gray-500">
              Total Products
            </p>

            <p className="mt-3 text-3xl font-bold text-gray-900">
              {products.length}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              All products
            </p>

          </div>


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <p className="text-sm font-medium text-gray-500">
              Active Products
            </p>

            <p className="mt-3 text-3xl font-bold text-green-600">
              {activeProducts}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Currently available
            </p>

          </div>


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <p className="text-sm font-medium text-gray-500">
              Low Stock
            </p>

            <p className="mt-3 text-3xl font-bold text-orange-600">
              {lowStockProducts}
            </p>

            <p className="mt-2 text-sm text-orange-600">
              Needs attention
            </p>

          </div>


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <p className="text-sm font-medium text-gray-500">
              Inactive
            </p>

            <p className="mt-3 text-3xl font-bold text-gray-500">
              {inactiveProducts}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Deactivated products
            </p>

          </div>

        </div>


        {/* ===================================
            LOW STOCK ALERT
        ==================================== */}

        {lowStockProducts > 0 && (

          <div className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-5">

            <div className="rounded-xl bg-orange-100 p-3 text-2xl">
              ⚠️
            </div>

            <div>

              <h3 className="font-semibold text-orange-900">
                Low stock alert
              </h3>

              <p className="mt-1 text-sm text-orange-700">

                {lowStockProducts} product
                {lowStockProducts !== 1
                  ? "s are"
                  : " is"}{" "}
                at or below the minimum stock level.

              </p>

            </div>

          </div>

        )}


        {/* ===================================
            FILTERS
        ==================================== */}

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">

          <div className="grid gap-4 md:grid-cols-3">


            {/* SEARCH */}

            <div className="md:col-span-1">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Search
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
                placeholder="Search by name or SKU..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>


            {/* STATUS */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
              >

                <option value="ALL">
                  All Statuses
                </option>

                <option value="ACTIVE">
                  Active
                </option>

                <option value="INACTIVE">
                  Inactive
                </option>

              </select>

            </div>


            {/* CATEGORY */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Category
              </label>

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
              >

                <option value="ALL">
                  All Categories
                </option>

                {categories.map(
                  (category) => (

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

          </div>

        </div>


        {/* ===================================
            PRODUCTS TABLE
        ==================================== */}

        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">

          <div className="border-b px-6 py-5">

            <h2 className="font-semibold text-gray-900">
              Product Inventory
            </h2>

            <p className="mt-1 text-sm text-gray-500">

              {filteredProducts.length} product
              {filteredProducts.length !== 1
                ? "s"
                : ""}{" "}
              displayed

            </p>

          </div>


          {filteredProducts.length === 0 ? (

            <div className="p-12 text-center">

              <div className="text-5xl">
                📦
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                No products found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filters.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[900px]">

                <thead className="border-b bg-gray-50">

                  <tr>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Product
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Category
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Selling Price
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Stock
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredProducts.map(
                    (product) => (

                      <tr
                        key={product.id}
                        className="border-b last:border-0 hover:bg-gray-50"
                      >

                        <td className="px-6 py-5">

                          <Link
                            to={`/products/${product.id}`}
                            className="font-semibold text-gray-900 hover:text-blue-600"
                          >
                            {product.name}
                          </Link>

                          <p className="mt-1 text-sm text-gray-500">
                            SKU: {product.sku}
                          </p>

                        </td>


                        <td className="px-6 py-5">

                          <span className="text-sm text-gray-700">
                            {product.categoryName ||
                              "Uncategorized"}
                          </span>

                        </td>


                        <td className="px-6 py-5">

                          <p className="font-semibold text-gray-900">
                            {formatCurrency(
                              product.sellingPrice
                            )}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            Cost:{" "}
                            {formatCurrency(
                              product.purchasePrice
                            )}
                          </p>

                        </td>


                        <td className="px-6 py-5">

                          <div className="flex items-center gap-2">

                            <span
                              className={`font-semibold ${
                                product.lowStock
                                  ? "text-orange-600"
                                  : "text-gray-900"
                              }`}
                            >
                              {product.currentStock}
                            </span>

                            <span className="text-sm text-gray-500">
                              {product.unit}
                            </span>

                          </div>

                          <p className="mt-1 text-xs text-gray-400">
                            Min: {product.minimumStock}
                          </p>

                          {product.lowStock && (

                            <span className="mt-2 inline-block rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700">
                              Low Stock
                            </span>

                          )}

                        </td>


                        <td className="px-6 py-5">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              product.status === "ACTIVE"
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {product.status}
                          </span>

                        </td>


                        <td className="px-6 py-5">

                          <div className="flex justify-end gap-2">

                            <Link
                              to={`/products/${product.id}`}
                              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              View
                            </Link>


                            {product.status === "ACTIVE" ? (

                              <button
                                onClick={() =>
                                  handleDeactivate(
                                    product
                                  )
                                }
                                disabled={
                                  actionLoading ===
                                  product.id
                                }
                                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >

                                {actionLoading ===
                                product.id
                                  ? "..."
                                  : "Deactivate"}

                              </button>

                            ) : (

                              <button
                                onClick={() =>
                                  handleReactivate(
                                    product
                                  )
                                }
                                disabled={
                                  actionLoading ===
                                  product.id
                                }
                                className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-600 hover:bg-green-50 disabled:opacity-50"
                              >

                                {actionLoading ===
                                product.id
                                  ? "..."
                                  : "Reactivate"}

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