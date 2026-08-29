import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  createPurchaseOrder
} from "../api/purchaseOrderApi";

import axios from "axios";

const API_URL = "http://localhost:8080";

export default function CreatePurchaseOrder() {

  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState([]);

  const [products, setProducts] = useState([]);

  const [supplierId, setSupplierId] = useState("");

  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [expectedDeliveryDate, setExpectedDeliveryDate] =
    useState("");

  const [discountAmount, setDiscountAmount] =
    useState(0);

  const [taxAmount, setTaxAmount] =
    useState(0);

  const [notes, setNotes] =
    useState("");

  const [items, setItems] = useState([
    {
      productId: "",
      quantity: 1,
      unitPrice: 0,
      discountAmount: 0,
      taxAmount: 0
    }
  ]);

  const [loading, setLoading] =
    useState(false);

  const [pageLoading, setPageLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  const getCompanyId = () => {

    const user =
      JSON.parse(
        localStorage.getItem("user") || "null"
      );

    return (
      user?.companyId ||
      localStorage.getItem("companyId")
    );
  };


  const getHeaders = () => {

    return {
      Authorization:
        `Bearer ${localStorage.getItem("token")}`
    };
  };


  useEffect(() => {

    const loadData = async () => {

      try {

        const companyId =
          getCompanyId();

        if (!companyId) {
          throw new Error(
            "Company information not found"
          );
        }

        const [supplierResponse, productResponse] =
          await Promise.all([

            axios.get(
              `${API_URL}/api/companies/${companyId}/suppliers`,
              {
                headers: getHeaders()
              }
            ),

            axios.get(
              `${API_URL}/api/companies/${companyId}/products`,
              {
                headers: getHeaders()
              }
            )

          ]);

        setSuppliers(
          supplierResponse.data || []
        );

        setProducts(
          productResponse.data || []
        );

      } catch (err) {

        console.error(
          "Failed to load purchase data:",
          err
        );

        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load suppliers and products"
        );

      } finally {

        setPageLoading(false);
      }
    };


    loadData();

  }, []);


  const addItem = () => {

    setItems([
      ...items,
      {
        productId: "",
        quantity: 1,
        unitPrice: 0,
        discountAmount: 0,
        taxAmount: 0
      }
    ]);
  };


  const removeItem = (index) => {

    if (items.length === 1) {
      return;
    }

    setItems(
      items.filter(
        (_, i) => i !== index
      )
    );
  };


  const updateItem = (
    index,
    field,
    value
  ) => {

    const updated =
      [...items];

    updated[index][field] =
      value;

    if (
      field === "productId" &&
      value
    ) {

      const product =
        products.find(
          (p) =>
            String(p.id) ===
            String(value)
        );

      if (product) {

        updated[index].unitPrice =
          product.purchasePrice || 0;
      }
    }

    setItems(updated);
  };


  const calculateLineTotal = (item) => {

    const quantity =
      Number(item.quantity) || 0;

    const unitPrice =
      Number(item.unitPrice) || 0;

    const discount =
      Number(item.discountAmount) || 0;

    const tax =
      Number(item.taxAmount) || 0;

    return (
      quantity * unitPrice -
      discount +
      tax
    );
  };


  const subtotal =
    items.reduce(
      (sum, item) =>
        sum +
        (
          (Number(item.quantity) || 0) *
          (Number(item.unitPrice) || 0)
        ),
      0
    );


  const grandTotal =
    subtotal -
    (Number(discountAmount) || 0) +
    (Number(taxAmount) || 0);


  const handleSubmit = async (e) => {

    e.preventDefault();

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


      if (!supplierId) {

        throw new Error(
          "Please select a supplier"
        );
      }


      const validItems =
        items.every(
          (item) =>
            item.productId &&
            Number(item.quantity) > 0 &&
            Number(item.unitPrice) >= 0
        );


      if (!validItems) {

        throw new Error(
          "Please complete all purchase items"
        );
      }


      const payload = {

        supplierId:
          Number(supplierId),

        orderDate,

        expectedDeliveryDate:
          expectedDeliveryDate ||
          null,

        discountAmount:
          Number(discountAmount) || 0,

        taxAmount:
          Number(taxAmount) || 0,

        notes:
          notes.trim() || null,

        items:
          items.map((item) => ({
            productId:
              Number(item.productId),

            quantity:
              Number(item.quantity),

            unitPrice:
              Number(item.unitPrice),

            discountAmount:
              Number(item.discountAmount) || 0,

            taxAmount:
              Number(item.taxAmount) || 0
          }))
      };


      const response =
        await createPurchaseOrder(
          companyId,
          payload
        );


      navigate(
        `/purchase-orders/${response.id}`
      );

    } catch (err) {

      console.error(
        "Create purchase order failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create purchase order"
      );

    } finally {

      setLoading(false);
    }
  };


  if (pageLoading) {

    return (
      <div className="p-8">
        Loading...
      </div>
    );
  }


  return (
    <div className="p-8">

      <div className="mb-8">

        <button
          onClick={() =>
            navigate("/purchase-orders")
          }
          className="mb-4 text-sm text-blue-600"
        >
          ← Back to Purchase Orders
        </button>

        <h1 className="text-3xl font-bold">
          Create Purchase Order
        </h1>

        <p className="mt-1 text-gray-500">
          Create a new purchase from a supplier.
        </p>

      </div>


      {error && (

        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>

      )}


      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* BASIC INFORMATION */}

        <div className="rounded-xl border bg-white p-6">

          <h2 className="mb-5 text-xl font-semibold">
            Purchase Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">

            <div>

              <label className="mb-2 block font-medium">
                Supplier
              </label>

              <select
                value={supplierId}
                onChange={(e) =>
                  setSupplierId(e.target.value)
                }
                className="w-full rounded-lg border p-3"
                required
              >

                <option value="">
                  Select supplier
                </option>

                {suppliers.map(
                  (supplier) => (

                    <option
                      key={supplier.id}
                      value={supplier.id}
                    >
                      {supplier.name}
                    </option>

                  )
                )}

              </select>

            </div>


            <div>

              <label className="mb-2 block font-medium">
                Order Date
              </label>

              <input
                type="date"
                value={orderDate}
                onChange={(e) =>
                  setOrderDate(e.target.value)
                }
                className="w-full rounded-lg border p-3"
                required
              />

            </div>


            <div>

              <label className="mb-2 block font-medium">
                Expected Delivery
              </label>

              <input
                type="date"
                value={expectedDeliveryDate}
                onChange={(e) =>
                  setExpectedDeliveryDate(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border p-3"
              />

            </div>

          </div>

        </div>


        {/* ITEMS */}

        <div className="rounded-xl border bg-white p-6">

          <div className="mb-5 flex items-center justify-between">

            <h2 className="text-xl font-semibold">
              Purchase Items
            </h2>

            <button
              type="button"
              onClick={addItem}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              + Add Item
            </button>

          </div>


          <div className="space-y-4">

            {items.map(
              (item, index) => (

                <div
                  key={index}
                  className="rounded-lg border p-4"
                >

                  <div className="grid gap-4 md:grid-cols-6">

                    <div className="md:col-span-2">

                      <label className="mb-1 block text-sm font-medium">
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
                        className="w-full rounded-lg border p-2.5"
                        required
                      >

                        <option value="">
                          Select product
                        </option>

                        {products.map(
                          (product) => (

                            <option
                              key={product.id}
                              value={product.id}
                            >
                              {product.name} ({product.sku})
                            </option>

                          )
                        )}

                      </select>

                    </div>


                    <div>

                      <label className="mb-1 block text-sm font-medium">
                        Quantity
                      </label>

                      <input
                        type="number"
                        min="0.001"
                        step="0.001"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "quantity",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border p-2.5"
                        required
                      />

                    </div>


                    <div>

                      <label className="mb-1 block text-sm font-medium">
                        Unit Price
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "unitPrice",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border p-2.5"
                        required
                      />

                    </div>


                    <div>

                      <label className="mb-1 block text-sm font-medium">
                        Tax
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.taxAmount}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "taxAmount",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border p-2.5"
                      />

                    </div>


                    <div className="flex items-end">

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(index)
                        }
                        className="w-full rounded-lg bg-red-50 px-3 py-2.5 text-red-600"
                      >
                        Remove
                      </button>

                    </div>

                  </div>


                  <div className="mt-3 text-right text-sm text-gray-500">

                    Line Total:{" "}

                    <span className="font-semibold text-gray-800">

                      ₹
                      {calculateLineTotal(
                        item
                      ).toLocaleString(
                        "en-IN",
                        {
                          minimumFractionDigits: 2
                        }
                      )}

                    </span>

                  </div>

                </div>

              )
            )}

          </div>

        </div>


        {/* TOTALS */}

        <div className="grid gap-6 md:grid-cols-2">

          <div className="rounded-xl border bg-white p-6">

            <label className="mb-2 block font-medium">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              rows="5"
              className="w-full rounded-lg border p-3"
              placeholder="Optional notes..."
            />

          </div>


          <div className="rounded-xl border bg-white p-6">

            <div className="space-y-4">

              <div className="flex justify-between">

                <span>
                  Subtotal
                </span>

                <span className="font-medium">
                  ₹
                  {subtotal.toLocaleString(
                    "en-IN",
                    {
                      minimumFractionDigits: 2
                    }
                  )}
                </span>

              </div>


              <div>

                <label className="mb-1 block text-sm">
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
                  className="w-full rounded-lg border p-2.5"
                />

              </div>


              <div>

                <label className="mb-1 block text-sm">
                  Order Tax
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={taxAmount}
                  onChange={(e) =>
                    setTaxAmount(
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border p-2.5"
                />

              </div>


              <div className="border-t pt-4">

                <div className="flex justify-between text-xl font-bold">

                  <span>
                    Grand Total
                  </span>

                  <span>
                    ₹
                    {Math.max(
                      grandTotal,
                      0
                    ).toLocaleString(
                      "en-IN",
                      {
                        minimumFractionDigits: 2
                      }
                    )}
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* SUBMIT */}

        <div className="flex justify-end gap-3">

          <button
            type="button"
            onClick={() =>
              navigate("/purchase-orders")
            }
            className="rounded-lg border px-5 py-3"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
          >
            {loading
              ? "Creating..."
              : "Create Purchase Order"}
          </button>

        </div>

      </form>

    </div>
  );
}