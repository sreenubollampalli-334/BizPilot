import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";

import {
  getCompanyProducts,
  increaseProductStock,
  decreaseProductStock,
  adjustProductStock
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


  // Fallback to saved user
  try {

    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {

      const user =
        JSON.parse(storedUser);

      const companyId =
        Number(user?.companyId);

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


export default function OwnerInventory() {

  const [products, setProducts] =
    useState([]);


  const [loading, setLoading] =
    useState(true);


  const [actionLoading, setActionLoading] =
    useState(null);


  const [error, setError] =
    useState("");


  const [success, setSuccess] =
    useState("");


  const [search, setSearch] =
    useState("");


  const [statusFilter, setStatusFilter] =
    useState("ALL");


  const [stockFilter, setStockFilter] =
    useState("ALL");


  // ==========================================
  // LOAD PRODUCTS
  // ==========================================

  const loadInventory = async () => {

    try {

      setLoading(true);
      setError("");


      const companyId =
        getCompanyId();


      if (!companyId) {

        setError(
          "Company information not found. Please login again."
        );

        setProducts([]);

        return;
      }


      console.log(
        "Loading inventory for company:",
        companyId
      );


      const data =
        await getCompanyProducts(
          companyId
        );


      setProducts(
        Array.isArray(data)
          ? data
          : []
      );


    } catch (err) {

      console.error(
        "Inventory loading failed:",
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
          "You do not have permission to access this company's inventory."
        );

      } else {

        setError(
          err.response?.data?.message ||
          "Unable to load inventory"
        );

      }

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadInventory();

  }, []);


  // ==========================================
  // CLEAR SUCCESS MESSAGE
  // ==========================================

  const showSuccess = (message) => {

    setSuccess(message);


    setTimeout(() => {

      setSuccess("");

    }, 3000);

  };


  // ==========================================
  // FILTER PRODUCTS
  // ==========================================

  const filteredProducts =
    useMemo(() => {

      return products.filter(
        product => {

          const searchText =
            search
              .toLowerCase()
              .trim();


          const matchesSearch =
            !searchText ||
            product.name
              ?.toLowerCase()
              .includes(searchText) ||
            product.sku
              ?.toLowerCase()
              .includes(searchText) ||
            product.categoryName
              ?.toLowerCase()
              .includes(searchText);


          const matchesStatus =
            statusFilter === "ALL" ||
            product.status ===
              statusFilter;


          let matchesStock = true;


          if (
            stockFilter === "LOW"
          ) {

            matchesStock =
              product.lowStock === true;

          }


          if (
            stockFilter === "HEALTHY"
          ) {

            matchesStock =
              product.lowStock === false;

          }


          if (
            stockFilter === "OUT"
          ) {

            matchesStock =
              Number(
                product.currentStock || 0
              ) === 0;

          }


          return (
            matchesSearch &&
            matchesStatus &&
            matchesStock
          );

        }
      );

    }, [
      products,
      search,
      statusFilter,
      stockFilter
    ]);


  // ==========================================
  // STATISTICS
  // ==========================================

  const totalProducts =
    products.length;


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


  const outOfStockProducts =
    products.filter(
      product =>
        Number(
          product.currentStock || 0
        ) === 0
    ).length;


  const totalUnits =
    products.reduce(
      (total, product) =>
        total +
        Number(
          product.currentStock || 0
        ),
      0
    );


  // ==========================================
  // STOCK VALUE
  // ==========================================

  const inventoryValue =
    products.reduce(
      (total, product) =>
        total +
        (
          Number(
            product.currentStock || 0
          ) *
          Number(
            product.purchasePrice || 0
          )
        ),
      0
    );


  // ==========================================
  // CURRENCY
  // ==========================================

  const formatCurrency = (
    value
  ) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(
      Number(value || 0)
    );

  };


  // ==========================================
  // STOCK PERCENTAGE
  // ==========================================

  const getStockPercentage = (
    current,
    minimum
  ) => {

    current =
      Number(current || 0);

    minimum =
      Number(minimum || 0);


    if (minimum <= 0) {
      return 100;
    }


    const percentage =
      (current / minimum) * 100;


    return Math.min(
      percentage,
      100
    );

  };


  // ==========================================
  // INCREASE STOCK
  // ==========================================

  const handleIncrease = async (
    product
  ) => {

    const quantity =
      window.prompt(
        `Current stock: ${product.currentStock || 0}\n\nEnter quantity to add:`,
        "1"
      );


    if (quantity === null) {
      return;
    }


    const parsedQuantity =
      Number(quantity);


    if (
      !Number.isFinite(
        parsedQuantity
      ) ||
      parsedQuantity <= 0
    ) {

      alert(
        "Please enter a valid quantity."
      );

      return;

    }


    const reason =
      window.prompt(
        "Reason for stock increase:",
        "Stock purchase"
      );


    if (
      reason === null ||
      !reason.trim()
    ) {

      return;

    }


    try {

      setActionLoading(
        `increase-${product.id}`
      );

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
        "Increasing stock:",
        {
          companyId,
          productId: product.id,
          quantity: parsedQuantity
        }
      );


      await increaseProductStock(
        companyId,
        product.id,
        parsedQuantity,
        reason.trim()
      );


      showSuccess(
        `${product.name} stock increased successfully.`
      );


      await loadInventory();


    } catch (err) {

      console.error(
        "Increase stock failed:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to increase stock"
      );


    } finally {

      setActionLoading(null);

    }

  };


  // ==========================================
  // DECREASE STOCK
  // ==========================================

  const handleDecrease = async (
    product
  ) => {

    const currentStock =
      Number(
        product.currentStock || 0
      );


    if (currentStock <= 0) {

      alert(
        "This product has no stock available."
      );

      return;

    }


    const quantity =
      window.prompt(
        `Current stock: ${currentStock}\n\nEnter quantity to remove:`,
        "1"
      );


    if (quantity === null) {
      return;
    }


    const parsedQuantity =
      Number(quantity);


    if (
      !Number.isFinite(
        parsedQuantity
      ) ||
      parsedQuantity <= 0
    ) {

      alert(
        "Please enter a valid quantity."
      );

      return;

    }


    if (
      parsedQuantity >
      currentStock
    ) {

      alert(
        "Quantity cannot exceed current stock."
      );

      return;

    }


    const reason =
      window.prompt(
        "Reason for stock decrease:",
        "Manual stock adjustment"
      );


    if (
      reason === null ||
      !reason.trim()
    ) {

      return;

    }


    try {

      setActionLoading(
        `decrease-${product.id}`
      );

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
        "Decreasing stock:",
        {
          companyId,
          productId: product.id,
          quantity: parsedQuantity
        }
      );


      await decreaseProductStock(
        companyId,
        product.id,
        parsedQuantity,
        reason.trim()
      );


      showSuccess(
        `${product.name} stock decreased successfully.`
      );


      await loadInventory();


    } catch (err) {

      console.error(
        "Decrease stock failed:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to decrease stock"
      );


    } finally {

      setActionLoading(null);

    }

  };


  // ==========================================
  // ADJUST STOCK
  // ==========================================

  const handleAdjust = async (
    product
  ) => {

    const currentStock =
      Number(
        product.currentStock || 0
      );


    const newStock =
      window.prompt(
        `Current stock: ${currentStock}\n\nEnter the new actual stock:`,
        currentStock
      );


    if (newStock === null) {
      return;
    }


    const parsedStock =
      Number(newStock);


    if (
      !Number.isFinite(
        parsedStock
      ) ||
      parsedStock < 0
    ) {

      alert(
        "Please enter a valid stock quantity."
      );

      return;

    }


    const reason =
      window.prompt(
        "Reason for adjustment:",
        "Physical stock count"
      );


    if (
      reason === null ||
      !reason.trim()
    ) {

      return;

    }


    try {

      setActionLoading(
        `adjust-${product.id}`
      );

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
        "Adjusting stock:",
        {
          companyId,
          productId: product.id,
          newStock: parsedStock
        }
      );


      await adjustProductStock(
        companyId,
        product.id,
        parsedStock,
        reason.trim()
      );


      showSuccess(
        `${product.name} stock adjusted successfully.`
      );


      await loadInventory();


    } catch (err) {

      console.error(
        "Adjust stock failed:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to adjust stock"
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

          <div className="flex items-center gap-3 rounded-2xl bg-white px-7 py-5 shadow-sm ring-1 ring-gray-100">

            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />

            <span className="font-medium text-gray-700">
              Loading inventory...
            </span>

          </div>

        </div>

      </OwnerLayout>

    );

  }


  // ==========================================
  // MAIN UI
  // ==========================================

  return (

    <OwnerLayout>

      <div className="space-y-7">


        {/* =====================================
            HEADER
        ====================================== */}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">

              <Link
                to="/dashboard"
                className="hover:text-blue-600"
              >
                Dashboard
              </Link>

              <span>
                /
              </span>

              <span className="text-gray-600">
                Inventory
              </span>

            </div>


            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Inventory Management
            </h1>


            <p className="mt-2 max-w-2xl text-gray-500">
              Monitor stock levels, manage inventory and keep your products available for customers.
            </p>

          </div>


          <Link
            to="/products"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Product
          </Link>

        </div>


        {/* =====================================
            ALERTS
        ====================================== */}

        {error && (

          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            <span>
              ⚠️
            </span>

            <div>

              <p className="font-semibold">
                Something went wrong
              </p>

              <p className="mt-1 text-sm">
                {error}
              </p>

            </div>

          </div>

        )}


        {success && (

          <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">

            <span className="text-lg">
              ✓
            </span>

            <span className="font-medium">
              {success}
            </span>

          </div>

        )}


        {/* =====================================
            KPI CARDS
        ====================================== */}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-gray-500">
                  Total Products
                </p>

                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {totalProducts}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  {activeProducts} active products
                </p>

              </div>


              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                📦
              </div>

            </div>

          </div>


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-gray-500">
                  Units in Stock
                </p>

                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {totalUnits.toLocaleString("en-IN")}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Across all products
                </p>

              </div>


              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl">
                📊
              </div>

            </div>

          </div>


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-gray-500">
                  Low Stock
                </p>

                <p className="mt-2 text-3xl font-bold text-orange-600">
                  {lowStockProducts}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Need attention
                </p>

              </div>


              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                ⚠️
              </div>

            </div>

          </div>


          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-gray-500">
                  Inventory Value
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {formatCurrency(
                    inventoryValue
                  )}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Based on purchase price
                </p>

              </div>


              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-xl">
                ₹
              </div>

            </div>

          </div>

        </div>


        {/* =====================================
            LOW STOCK ALERT
        ====================================== */}

        {lowStockProducts > 0 && (

          <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50 p-6">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

              <div className="flex items-start gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-xl">
                  ⚠️
                </div>

                <div>

                  <h3 className="font-bold text-orange-900">

                    {lowStockProducts} product
                    {lowStockProducts !== 1
                      ? "s"
                      : ""}{" "}
                    need attention

                  </h3>

                  <p className="mt-1 text-sm text-orange-700">
                    Some products have reached or fallen below their minimum stock level.
                  </p>

                </div>

              </div>


              <button
                onClick={() =>
                  setStockFilter("LOW")
                }
                className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                View Low Stock
              </button>

            </div>

          </div>

        )}


        {/* =====================================
            FILTER BAR
        ====================================== */}

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">


            <div className="relative w-full xl:max-w-md">

              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                🔍
              </span>


              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
                placeholder="Search product, SKU or category..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

            </div>


            <div className="flex flex-col gap-3 sm:flex-row">

              <select
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(
                    e.target.value
                  )
                }
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-blue-500"
              >

                <option value="ALL">
                  All Stock
                </option>

                <option value="LOW">
                  Low Stock
                </option>

                <option value="OUT">
                  Out of Stock
                </option>

                <option value="HEALTHY">
                  Healthy
                </option>

              </select>


              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-blue-500"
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


              {(search ||
                stockFilter !== "ALL" ||
                statusFilter !== "ALL") && (

                <button
                  onClick={() => {

                    setSearch("");
                    setStockFilter("ALL");
                    setStatusFilter("ALL");

                  }}
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Clear
                </button>

              )}

            </div>

          </div>


          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">

            <p className="text-sm text-gray-500">

              Showing{" "}
              <span className="font-semibold text-gray-900">
                {filteredProducts.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-900">
                {products.length}
              </span>{" "}
              products

            </p>


            {outOfStockProducts > 0 && (

              <p className="text-sm font-medium text-red-600">

                {outOfStockProducts} out of stock

              </p>

            )}

          </div>

        </div>


        {/* =====================================
            PRODUCT TABLE
        ====================================== */}

        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">


          <div className="flex items-center justify-between border-b border-gray-100 p-6">

            <div>

              <h2 className="text-lg font-bold text-gray-900">
                Stock Overview
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Monitor stock levels for every product.
              </p>

            </div>

          </div>


          {filteredProducts.length === 0 ? (

            <div className="px-6 py-16 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-3xl">
                📦
              </div>

              <h3 className="mt-5 font-semibold text-gray-900">
                No products found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                Try changing your search or filters, or create a new product.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1000px]">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Product
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Category
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Stock Level
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Value
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                  {filteredProducts.map(
                    product => {

                      const current =
                        Number(
                          product.currentStock || 0
                        );


                      const minimum =
                        Number(
                          product.minimumStock || 0
                        );


                      const percentage =
                        getStockPercentage(
                          current,
                          minimum
                        );


                      const isOut =
                        current === 0;


                      const loadingIncrease =
                        actionLoading ===
                        `increase-${product.id}`;


                      const loadingDecrease =
                        actionLoading ===
                        `decrease-${product.id}`;


                      const loadingAdjust =
                        actionLoading ===
                        `adjust-${product.id}`;


                      return (

                        <tr
                          key={product.id}
                          className="transition hover:bg-gray-50"
                        >


                          {/* PRODUCT */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-3">

                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">

                                {product.name
                                  ?.charAt(0)
                                  ?.toUpperCase() ||
                                  "P"}

                              </div>


                              <div>

                                <Link
                                  to={`/products/${product.id}`}
                                  className="font-semibold text-gray-900 hover:text-blue-600"
                                >
                                  {product.name}
                                </Link>


                                <p className="mt-1 text-xs text-gray-500">
                                  SKU: {product.sku}
                                </p>

                              </div>

                            </div>

                          </td>


                          {/* CATEGORY */}

                          <td className="px-6 py-5">

                            <span className="text-sm text-gray-600">
                              {product.categoryName ||
                                "Uncategorized"}
                            </span>

                          </td>


                          {/* STOCK */}

                          <td className="px-6 py-5">

                            <div className="w-52">

                              <div className="mb-2 flex items-end justify-between">

                                <div>

                                  <span className="text-lg font-bold text-gray-900">
                                    {current}
                                  </span>

                                  <span className="ml-1 text-xs text-gray-400">
                                    {product.unit}
                                  </span>

                                </div>


                                <span className="text-xs text-gray-500">
                                  Min: {minimum}
                                </span>

                              </div>


                              <div className="h-2 overflow-hidden rounded-full bg-gray-100">

                                <div
                                  className={`h-full rounded-full transition-all ${
                                    isOut
                                      ? "bg-red-500"
                                      : product.lowStock
                                      ? "bg-orange-500"
                                      : "bg-green-500"
                                  }`}
                                  style={{
                                    width: `${percentage}%`
                                  }}
                                />

                              </div>


                              <p className="mt-1 text-[11px] text-gray-400">

                                {isOut
                                  ? "No stock available"
                                  : product.lowStock
                                  ? "Below recommended level"
                                  : "Stock level is healthy"}

                              </p>

                            </div>

                          </td>


                          {/* STATUS */}

                          <td className="px-6 py-5">

                            {isOut ? (

                              <span className="inline-flex rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                                Out of Stock
                              </span>

                            ) : product.lowStock ? (

                              <span className="inline-flex rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                                ⚠ Low Stock
                              </span>

                            ) : (

                              <span className="inline-flex rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                ✓ Healthy
                              </span>

                            )}

                          </td>


                          {/* VALUE */}

                          <td className="px-6 py-5 text-right">

                            <p className="font-semibold text-gray-900">
                              {formatCurrency(
                                current *
                                Number(
                                  product.purchasePrice || 0
                                )
                              )}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              Cost value
                            </p>

                          </td>


                          {/* ACTIONS */}

                          <td className="px-6 py-5">

                            <div className="flex justify-end gap-2">


                              <button
                                onClick={() =>
                                  handleIncrease(
                                    product
                                  )
                                }
                                disabled={
                                  actionLoading !== null ||
                                  product.status !== "ACTIVE"
                                }
                                title="Increase stock"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 font-bold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >

                                {loadingIncrease
                                  ? "..."
                                  : "+"}

                              </button>


                              <button
                                onClick={() =>
                                  handleDecrease(
                                    product
                                  )
                                }
                                disabled={
                                  actionLoading !== null ||
                                  product.status !== "ACTIVE" ||
                                  current <= 0
                                }
                                title="Decrease stock"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >

                                {loadingDecrease
                                  ? "..."
                                  : "−"}

                              </button>


                              <button
                                onClick={() =>
                                  handleAdjust(
                                    product
                                  )
                                }
                                disabled={
                                  actionLoading !== null ||
                                  product.status !== "ACTIVE"
                                }
                                title="Adjust stock"
                                className="rounded-lg bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >

                                {loadingAdjust
                                  ? "..."
                                  : "Adjust"}

                              </button>


                              <Link
                                to={`/products/${product.id}`}
                                className="flex items-center rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                              >
                                View
                              </Link>

                            </div>

                          </td>

                        </tr>

                      );

                    }
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>


        {/* =====================================
            FOOTER INFO
        ====================================== */}

        <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
              💡
            </div>

            <div>

              <p className="text-sm font-semibold text-gray-800">
                Inventory tip
              </p>

              <p className="text-xs text-gray-500">
                Keep stock above the minimum level to avoid interruptions in sales.
              </p>

            </div>

          </div>


          <Link
            to="/products"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Manage Products →
          </Link>

        </div>

      </div>

    </OwnerLayout>

  );
}