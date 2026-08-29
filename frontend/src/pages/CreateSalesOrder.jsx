import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import OwnerLayout from "../components/layout/OwnerLayout";
import { getCompanyCustomers } from "../services/companyService";
import { getCompanyProducts } from "../services/productService";
import { createSalesOrder } from "../services/salesOrderService";

// Resolve the company belonging to the currently logged-in user.
// No company ID is hardcoded here.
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

export default function CreateSalesOrder() {

  const navigate = useNavigate();

  const COMPANY_ID = getCompanyId();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [discountAmount, setDiscountAmount] = useState(0);
  const [notes, setNotes] = useState("");

  const [items, setItems] = useState([
    {
      productId: "",
      quantity: 1,
      discountAmount: 0,
      taxRate: 0
    }
  ]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");


  /* ========================================
     LOAD CUSTOMERS + PRODUCTS
  ======================================== */

  useEffect(() => {

    const loadData = async () => {

      try {

        setLoading(true);
        setError("");

        if (!COMPANY_ID) {
          setError(
            "Company information not found. Please login again."
          );
          return;
        }

        const [
          customerData,
          productData
        ] = await Promise.all([

          getCompanyCustomers(
            COMPANY_ID
          ),

          getCompanyProducts(
            COMPANY_ID
          )

        ]);

        setCustomers(customerData || []);
        setProducts(productData || []);

      } catch (err) {

        console.error(
          "Failed to load sales order data:",
          err
        );

        setError(
          err.response?.data?.message ||
          "Unable to load customers and products."
        );

      } finally {

        setLoading(false);

      }

    };

    loadData();

  }, [COMPANY_ID]);


  /* ========================================
     PRODUCT LOOKUP
  ======================================== */

  const getProduct = (productId) => {

    return products.find(
      product =>
        String(product.id) ===
        String(productId)
    );

  };


  /* ========================================
     ITEM CALCULATION
  ======================================== */

  const calculateItem = (item) => {

    const product =
      getProduct(item.productId);

    if (!product) {

      return {
        subtotal: 0,
        discount: 0,
        taxable: 0,
        tax: 0,
        total: 0
      };

    }

    const quantity =
      Number(item.quantity || 0);

    const price =
      Number(product.sellingPrice || 0);

    const subtotal =
      price * quantity;

    const discount =
      Number(item.discountAmount || 0);

    const taxable =
      Math.max(
        subtotal - discount,
        0
      );

    const taxRate =
      Number(item.taxRate || 0);

    const tax =
      taxable * taxRate / 100;

    const total =
      taxable + tax;

    return {
      subtotal,
      discount,
      taxable,
      tax,
      total
    };

  };


  /* ========================================
     ORDER TOTALS
  ======================================== */

  const totals = useMemo(() => {

    let subtotal = 0;
    let itemDiscount = 0;
    let tax = 0;

    items.forEach(item => {

      const calculated =
        calculateItem(item);

      subtotal += calculated.subtotal;
      itemDiscount += calculated.discount;
      tax += calculated.tax;

    });

    const orderDiscount =
      Number(discountAmount || 0);

    const grandTotal =
      Math.max(
        subtotal -
          itemDiscount -
          orderDiscount +
          tax,
        0
      );

    return {
      subtotal,
      itemDiscount,
      orderDiscount,
      tax,
      grandTotal
    };

  }, [
    items,
    discountAmount,
    products
  ]);


  /* ========================================
     ADD ITEM
  ======================================== */

  const addItem = () => {

    setItems([
      ...items,
      {
        productId: "",
        quantity: 1,
        discountAmount: 0,
        taxRate: 0
      }
    ]);

  };


  /* ========================================
     REMOVE ITEM
  ======================================== */

  const removeItem = (index) => {

    if (items.length === 1) {
      return;
    }

    setItems(
      items.filter(
        (_, itemIndex) =>
          itemIndex !== index
      )
    );

  };


  /* ========================================
     UPDATE ITEM
  ======================================== */

  const updateItem = (
    index,
    field,
    value
  ) => {

    setItems(
      items.map((item, itemIndex) => {

        if (itemIndex !== index) {
          return item;
        }

        return {
          ...item,
          [field]: value
        };

      })
    );

  };


  /* ========================================
     CREATE ORDER
  ======================================== */

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    if (!customerId) {

      setError(
        "Please select a customer."
      );

      return;

    }


    const validItems =
      items.filter(
        item =>
          item.productId &&
          Number(item.quantity) >= 1
      );


    if (validItems.length === 0) {

      setError(
        "Please add at least one valid product."
      );

      return;

    }


    try {

      setSaving(true);

      const request = {

        customerId:
          Number(customerId),

        orderDate,

        discountAmount:
          Number(discountAmount || 0),

        notes,

        items:
          validItems.map(item => ({

            productId:
              Number(item.productId),

            quantity:
              Number(item.quantity),

            discountAmount:
              Number(
                item.discountAmount || 0
              ),

            taxRate:
              Number(
                item.taxRate || 0
              )

          }))

      };


      console.log(
        "Creating sales order:",
        request
      );


      const createdOrder =
        await createSalesOrder(
          COMPANY_ID,
          request
        );


      console.log(
        "Sales order created:",
        createdOrder
      );


      navigate(
        `/sales-orders/${createdOrder.id}`
      );

    } catch (err) {

      console.error(
        "Create sales order failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to create sales order."
      );

    } finally {

      setSaving(false);

    }

  };


  /* ========================================
     CURRENCY
  ======================================== */

  const formatCurrency = (amount) => {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }
    ).format(Number(amount || 0));

  };


  /* ========================================
     LOADING
  ======================================== */

  if (loading) {

    return (

      <OwnerLayout>

        <div className="flex min-h-[500px] items-center justify-center">

          <div className="text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading customers and products...
            </p>

          </div>

        </div>

      </OwnerLayout>

    );

  }


  return (

    <OwnerLayout>

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="mb-8">

        <Link
          to="/sales-orders"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Sales Orders
        </Link>


        <div className="mt-4">

          <p className="text-sm font-semibold tracking-wide text-blue-600">
            SALES
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Create Sales Order
          </h1>

          <p className="mt-2 text-slate-500">
            Create a new customer order with products and pricing.
          </p>

        </div>

      </div>


      {/* ========================================
          ERROR
      ======================================== */}

      {error && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">

          <p className="text-sm font-medium text-red-700">
            {error}
          </p>

        </div>

      )}


      <form onSubmit={handleSubmit}>

        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">


          {/* ========================================
              LEFT SIDE
          ======================================== */}

          <div className="space-y-6">


            {/* ORDER INFORMATION */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6">

                <h2 className="text-lg font-bold text-slate-900">
                  Order Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Select the customer and order date.
                </p>

              </div>


              <div className="grid gap-5 md:grid-cols-2">


                {/* CUSTOMER */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Customer *
                  </label>

                  <select
                    value={customerId}
                    onChange={(e) =>
                      setCustomerId(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                    required
                  >

                    <option value="">
                      Select customer
                    </option>

                    {customers.map(customer => (

                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {customer.name}
                        {customer.businessName
                          ? ` — ${customer.businessName}`
                          : ""}
                      </option>

                    ))}

                  </select>

                </div>


                {/* ORDER DATE */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Order Date *
                  </label>

                  <input
                    type="date"
                    value={orderDate}
                    onChange={(e) =>
                      setOrderDate(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                    required
                  />

                </div>

              </div>

            </section>


            {/* PRODUCTS */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex items-center justify-between border-b border-slate-100 p-6">

                <div>

                  <h2 className="text-lg font-bold text-slate-900">
                    Order Items
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add products to this order.
                  </p>

                </div>


                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100"
                >
                  + Add Product
                </button>

              </div>


              <div className="space-y-4 p-6">

                {items.map((item, index) => {

                  const product =
                    getProduct(
                      item.productId
                    );

                  const calculated =
                    calculateItem(item);


                  return (

                    <div
                      key={index}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >

                      <div className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">


                        {/* PRODUCT */}

                        <div>

                          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Product
                          </label>

                          <select
                            value={item.productId}
                            onChange={(e) =>
                              updateItem(
                                index,
                                "productId",
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                          >

                            <option value="">
                              Select product
                            </option>

                            {products
                              .filter(
                                product =>
                                  product.status !==
                                  "INACTIVE"
                              )
                              .map(product => (

                                <option
                                  key={product.id}
                                  value={product.id}
                                >
                                  {product.name}
                                  {" — "}
                                  {formatCurrency(
                                    product.sellingPrice
                                  )}
                                </option>

                              ))}

                          </select>


                          {product && (

                            <div className="mt-2 flex justify-between text-xs text-slate-400">

                              <span>
                                SKU: {product.sku}
                              </span>

                              <span>
                                Stock: {product.currentStock}
                              </span>

                            </div>

                          )}

                        </div>


                        {/* QUANTITY */}

                        <div>

                          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Quantity
                          </label>

                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(
                                index,
                                "quantity",
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                          />

                        </div>


                        {/* DISCOUNT */}

                        <div>

                          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Discount
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={
                              item.discountAmount
                            }
                            onChange={(e) =>
                              updateItem(
                                index,
                                "discountAmount",
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                          />

                        </div>


                        {/* TAX */}

                        <div>

                          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Tax %
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={
                              item.taxRate
                            }
                            onChange={(e) =>
                              updateItem(
                                index,
                                "taxRate",
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                          />

                        </div>


                        {/* REMOVE */}

                        <div className="flex items-end">

                          <button
                            type="button"
                            onClick={() =>
                              removeItem(index)
                            }
                            disabled={
                              items.length === 1
                            }
                            className="rounded-xl px-3 py-3 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            ✕
                          </button>

                        </div>

                      </div>


                      {/* ITEM TOTAL */}

                      {product && (

                        <div className="mt-4 flex justify-end border-t border-slate-200 pt-4">

                          <div className="text-right">

                            <p className="text-xs text-slate-400">
                              Item Total
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {formatCurrency(
                                calculated.total
                              )}
                            </p>

                          </div>

                        </div>

                      )}

                    </div>

                  );

                })}

              </div>

            </section>


            {/* NOTES */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Notes
              </h2>

              <textarea
                value={notes}
                onChange={(e) =>
                  setNotes(e.target.value)
                }
                rows="4"
                placeholder="Add notes for this sales order..."
                className="mt-4 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />

            </section>

          </div>


          {/* ========================================
              RIGHT SUMMARY
          ======================================== */}

          <div>

            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Order Summary
              </h2>


              <div className="mt-6 space-y-4">


                <SummaryRow
                  label="Subtotal"
                  value={formatCurrency(
                    totals.subtotal
                  )}
                />


                <SummaryRow
                  label="Item Discounts"
                  value={`-${formatCurrency(
                    totals.itemDiscount
                  )}`}
                />


                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Order Discount
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountAmount}
                    onChange={(e) =>
                      setDiscountAmount(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />

                </div>


                <SummaryRow
                  label="Tax"
                  value={formatCurrency(
                    totals.tax
                  )}
                />


                <div className="border-t border-slate-200 pt-5">

                  <div className="flex items-end justify-between">

                    <div>

                      <p className="text-sm text-slate-500">
                        Grand Total
                      </p>

                      <p className="mt-1 text-3xl font-bold text-slate-900">
                        {formatCurrency(
                          totals.grandTotal
                        )}
                      </p>

                    </div>

                  </div>

                </div>


                <div className="rounded-xl bg-blue-50 p-4">

                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
                    Initial Status
                  </p>

                  <p className="mt-1 font-bold text-blue-700">
                    DRAFT
                  </p>

                  <p className="mt-1 text-xs leading-5 text-blue-600">
                    The order will be created as a draft.
                    You can confirm it from the order details.
                  </p>

                </div>


                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Creating Order..."
                    : "Create Sales Order"}
                </button>


                <Link
                  to="/sales-orders"
                  className="block w-full rounded-xl border border-slate-200 px-5 py-3.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </Link>

              </div>

            </div>

          </div>

        </div>

      </form>

    </OwnerLayout>
  );
}


/* ========================================
   SUMMARY ROW
======================================== */

function SummaryRow({
  label,
  value
}) {

  return (

    <div className="flex items-center justify-between">

      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-800">
        {value}
      </span>

    </div>

  );

}