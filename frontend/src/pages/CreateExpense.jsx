import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createExpense } from "../services/expense";

const PAYMENT_METHODS = [
  "CASH",
  "BANK_TRANSFER",
  "CARD",
  "UPI",
  "CHEQUE",
  "OTHER"
];

export default function CreateExpense() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    category: "",
    amount: "",
    expenseDate:
      new Date().toISOString().split("T")[0],
    paymentMethod: "CASH",
    description: "",
    reference: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getCompanyId = () => {

    const user =
      JSON.parse(
        localStorage.getItem("user") || "null"
      );

    return (
      user?.companyId ||
      user?.company?.id ||
      localStorage.getItem("companyId")
    );
  };

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    const companyId =
      getCompanyId();

    if (!companyId) {
      setError(
        "Company information not found."
      );
      return;
    }

    if (
      !form.category.trim() ||
      !form.amount ||
      Number(form.amount) <= 0 ||
      !form.expenseDate ||
      !form.paymentMethod
    ) {
      setError(
        "Please fill all required fields correctly."
      );
      return;
    }

    try {

      setLoading(true);

      await createExpense(
        companyId,
        {
          category:
            form.category.trim(),

          amount:
            Number(form.amount),

          expenseDate:
            form.expenseDate,

          paymentMethod:
            form.paymentMethod,

          description:
            form.description.trim() ||
            null,

          reference:
            form.reference.trim() ||
            null
        }
      );

      navigate("/expenses");

    } catch (err) {

      console.error(
        "Failed to create expense:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to create expense."
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">

      <div className="mx-auto max-w-3xl">

        <button
          onClick={() =>
            navigate("/expenses")
          }
          className="mb-5 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to Expenses
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h1 className="text-2xl font-bold text-slate-900">
              Add Expense
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Record a business expense.
            </p>

          </div>

          {error && (

            <div className="mx-6 mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>

          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-6"
          >

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category *
                </label>

                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Rent, Utilities, Travel..."
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Amount *
                </label>

                <input
                  type="number"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Expense Date *
                </label>

                <input
                  type="date"
                  name="expenseDate"
                  value={form.expenseDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Payment Method *
                </label>

                <select
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >

                  {PAYMENT_METHODS.map(
                    (method) => (

                      <option
                        key={method}
                        value={method}
                      >
                        {method.replaceAll(
                          "_",
                          " "
                        )}
                      </option>

                    )
                  )}

                </select>

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
                maxLength={500}
                placeholder="Describe the expense..."
                className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Reference
              </label>

              <input
                name="reference"
                value={form.reference}
                onChange={handleChange}
                maxLength={100}
                placeholder="Receipt number, transaction ID..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() =>
                  navigate("/expenses")
                }
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Saving..."
                  : "Save Expense"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}