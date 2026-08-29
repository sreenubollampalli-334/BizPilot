import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getExpense,
  updateExpense
} from "../services/expense";

const PAYMENT_METHODS = [
  "CASH",
  "BANK_TRANSFER",
  "CARD",
  "UPI",
  "CHEQUE",
  "OTHER"
];

export default function EditExpense() {

  const { expenseId } =
    useParams();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    category: "",
    amount: "",
    expenseDate: "",
    paymentMethod: "CASH",
    description: "",
    reference: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => {

    const loadExpense = async () => {

      try {

        setLoading(true);
        setError("");

        const companyId =
          getCompanyId();

        if (!companyId) {
          throw new Error(
            "Company information not found."
          );
        }

        const data =
          await getExpense(
            companyId,
            expenseId
          );

        setForm({
          category:
            data.category || "",

          amount:
            data.amount ?? "",

          expenseDate:
            data.expenseDate || "",

          paymentMethod:
            data.paymentMethod ||
            "CASH",

          description:
            data.description || "",

          reference:
            data.reference || ""
        });

      } catch (err) {

        console.error(
          "Failed to load expense:",
          err
        );

        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load expense."
        );

      } finally {

        setLoading(false);

      }
    };

    loadExpense();

  }, [expenseId]);

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      setSaving(true);
      setError("");

      const companyId =
        getCompanyId();

      if (!companyId) {
        throw new Error(
          "Company information not found."
        );
      }

      await updateExpense(
        companyId,
        expenseId,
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
        "Failed to update expense:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update expense."
      );

    } finally {

      setSaving(false);

    }
  };

  if (loading) {

    return (
      <div className="min-h-screen bg-slate-50 p-6">

        <div className="mx-auto max-w-3xl">

          <div className="h-96 animate-pulse rounded-2xl bg-white shadow-sm" />

        </div>

      </div>
    );
  }

  if (error && !form.category) {

    return (
      <div className="min-h-screen bg-slate-50 p-6">

        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6">

          <h2 className="font-semibold text-red-700">
            Unable to load expense
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={() =>
              navigate("/expenses")
            }
            className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
          >
            Back to Expenses
          </button>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">

      <div className="mx-auto max-w-3xl">

        <button
          onClick={() =>
            navigate("/expenses")
          }
          className="mb-5 text-sm font-medium text-blue-600"
        >
          ← Back to Expenses
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h1 className="text-2xl font-bold text-slate-900">
              Edit Expense
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Update the expense information.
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
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Updating..."
                  : "Update Expense"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}