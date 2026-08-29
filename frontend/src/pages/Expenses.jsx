import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCompanyExpenses,
  deleteExpense
} from "../services/expense";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
};

const formatDate = (value) => {
  if (!value) return "-";

  return new Date(`${value}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
};

export default function Expenses() {

  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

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

  const loadExpenses = async () => {

    try {

      setLoading(true);
      setError("");

      const companyId = getCompanyId();

      if (!companyId) {
        throw new Error(
          "Company information not found."
        );
      }

      const data =
        await getCompanyExpenses(companyId);

      setExpenses(
        Array.isArray(data) ? data : []
      );

    } catch (err) {

      console.error(
        "Failed to load expenses:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load expenses."
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const categories = useMemo(() => {

    const unique =
      [...new Set(
        expenses
          .map((expense) => expense.category)
          .filter(Boolean)
      )];

    return unique.sort();

  }, [expenses]);

  const filteredExpenses =
    useMemo(() => {

      const keyword =
        search.trim().toLowerCase();

      return expenses.filter(
        (expense) => {

          const matchesSearch =
            !keyword ||
            expense.category
              ?.toLowerCase()
              .includes(keyword) ||
            expense.description
              ?.toLowerCase()
              .includes(keyword) ||
            expense.reference
              ?.toLowerCase()
              .includes(keyword);

          const matchesCategory =
            category === "ALL" ||
            expense.category === category;

          return (
            matchesSearch &&
            matchesCategory
          );
        }
      );

    }, [
      expenses,
      search,
      category
    ]);

  const totalExpenses =
    filteredExpenses.reduce(
      (total, expense) =>
        total +
        Number(expense.amount || 0),
      0
    );

  const handleDelete = async (expense) => {

    const confirmed =
      window.confirm(
        `Delete this expense of ${formatCurrency(
          expense.amount
        )}?`
      );

    if (!confirmed) return;

    try {

      setDeleting(true);

      const companyId =
        getCompanyId();

      await deleteExpense(
        companyId,
        expense.id
      );

      setExpenses(
        (previous) =>
          previous.filter(
            (item) =>
              item.id !== expense.id
          )
      );

    } catch (err) {

      console.error(
        "Failed to delete expense:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to delete expense."
      );

    } finally {

      setDeleting(false);

    }
  };

  if (loading) {

    return (
      <div className="min-h-screen bg-slate-50 p-6">

        <div className="mx-auto max-w-7xl">

          <div className="mb-6 h-8 w-48 animate-pulse rounded bg-slate-200" />

          <div className="h-24 animate-pulse rounded-2xl bg-white shadow-sm" />

          <div className="mt-6 h-96 animate-pulse rounded-2xl bg-white shadow-sm" />

        </div>

      </div>
    );
  }

  if (error) {

    return (
      <div className="min-h-screen bg-slate-50 p-6">

        <div className="mx-auto max-w-3xl">

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">

            <h2 className="text-lg font-semibold text-red-700">
              Unable to load expenses
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={loadExpenses}
              className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
            >
              Try Again
            </button>

          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Expenses
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage and track your business expenses.
            </p>

          </div>

          <button
            onClick={() =>
              navigate("/expenses/new")
            }
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Expense
          </button>

        </div>

        {/* SUMMARY */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <p className="text-sm font-medium text-slate-500">
              Total Expenses
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(totalExpenses)}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Based on current filters
            </p>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <p className="text-sm font-medium text-slate-500">
              Expense Records
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {filteredExpenses.length}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Showing matching expenses
            </p>

          </div>

        </div>

        {/* FILTERS */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

            <div>

              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Search
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search category, description or reference..."
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div>

              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </label>

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option value="ALL">
                  All Categories
                </option>

                {categories.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

        </div>

        {/* TABLE */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 px-5 py-4">

            <h2 className="font-semibold text-slate-900">
              Expense History
            </h2>

          </div>

          {filteredExpenses.length === 0 ? (

            <div className="px-6 py-16 text-center">

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                ₹
              </div>

              <h3 className="font-semibold text-slate-900">
                No expenses found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Add an expense or change your filters.
              </p>

              <button
                onClick={() =>
                  navigate("/expenses/new")
                }
                className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Add Expense
              </button>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="min-w-full">

                <thead className="bg-slate-50">

                  <tr>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Date
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Category
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Description
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Payment
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Amount
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredExpenses.map(
                    (expense) => (

                      <tr
                        key={expense.id}
                        className="transition hover:bg-slate-50"
                      >

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                          {formatDate(
                            expense.expenseDate
                          )}
                        </td>

                        <td className="px-5 py-4">

                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            {expense.category}
                          </span>

                        </td>

                        <td className="max-w-xs px-5 py-4">

                          <p className="truncate text-sm font-medium text-slate-800">
                            {expense.description ||
                              "—"}
                          </p>

                          {expense.reference && (
                            <p className="mt-1 text-xs text-slate-400">
                              Ref:{" "}
                              {expense.reference}
                            </p>
                          )}

                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                          {expense.paymentMethod
                            ?.replaceAll(
                              "_",
                              " "
                            )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-slate-900">
                          {formatCurrency(
                            expense.amount
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right">

                          <button
                            onClick={() =>
                              navigate(
                                `/expenses/${expense.id}/edit`
                              )
                            }
                            className="mr-3 text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            Edit
                          </button>

                          <button
                            disabled={deleting}
                            onClick={() =>
                              handleDelete(
                                expense
                              )
                            }
                            className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            Delete
                          </button>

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

    </div>
  );
}