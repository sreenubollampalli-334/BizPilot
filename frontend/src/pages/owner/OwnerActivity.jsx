import React, { useEffect, useMemo, useState } from "react";
import {
  getCompanyAuditLogs
} from "../../services/auditService";

import {
  Activity,
  Search,
  RefreshCw,
  UserPlus,
  UserCog,
  UserX,
  UserCheck,
  Package,
  PackagePlus,
  PackageMinus,
  FileText,
  FileCheck,
  FileX,
  ShoppingCart,
  CheckCircle,
  Truck,
  XCircle,
  CreditCard,
  SlidersHorizontal
} from "lucide-react";

import "./OwnerActivity.css";


const OwnerActivity = () => {

  // =======================================================
  // COMPANY
  // =======================================================

  const companyId =
    localStorage.getItem("companyId") || "1";


  // =======================================================
  // STATE
  // =======================================================

  const [activities, setActivities] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState("ALL");

  const [error, setError] =
    useState("");


  // =======================================================
  // LOAD ACTIVITIES
  // =======================================================

  const loadActivities = async () => {

    try {

      setError("");

      const data =
        await getCompanyAuditLogs(
          companyId
        );

      setActivities(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(
        "Failed to load activity:",
        err
      );

      setError(
        "Unable to load activity"
      );

    } finally {

      setLoading(false);
      setRefreshing(false);
    }
  };


  // =======================================================
  // INITIAL LOAD
  // =======================================================

  useEffect(() => {

    loadActivities();

  }, [companyId]);


  // =======================================================
  // REFRESH
  // =======================================================

  const handleRefresh = async () => {

    setRefreshing(true);

    await loadActivities();
  };


  // =======================================================
  // ACTION CATEGORY
  // =======================================================

  const getCategory = (action) => {

    if (!action) {
      return "OTHER";
    }

    if (
      action.startsWith("CUSTOMER_")
    ) {
      return "CUSTOMER";
    }

    if (
      action.startsWith("PRODUCT_")
    ) {
      return "PRODUCT";
    }

    if (
      action.startsWith("STOCK_")
    ) {
      return "INVENTORY";
    }

    if (
      action.startsWith("SALES_ORDER_")
    ) {
      return "SALES_ORDER";
    }

    if (
      action.startsWith("INVOICE_")
    ) {
      return "INVOICE";
    }

    if (
      action.startsWith("PAYMENT_")
    ) {
      return "PAYMENT";
    }

    return "OTHER";
  };


  // =======================================================
  // FILTER ACTIVITIES
  // =======================================================

  const filteredActivities =
    useMemo(() => {

      return activities.filter(
        (activity) => {

          const category =
            getCategory(
              activity.action
            );

          const matchesFilter =
            filter === "ALL" ||
            category === filter;

          const searchText =
            search
              .trim()
              .toLowerCase();

          if (!searchText) {
            return matchesFilter;
          }

          const searchable =
            [
              activity.action,
              activity.entityType,
              activity.description,
              activity.performedBy
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();

          return (
            matchesFilter &&
            searchable.includes(
              searchText
            )
          );
        }
      );

    }, [
      activities,
      filter,
      search
    ]);


  // =======================================================
  // ICON
  // =======================================================

  const getActivityIcon = (
    action
  ) => {

    switch (action) {

      case "CUSTOMER_CREATED":
        return <UserPlus />;

      case "CUSTOMER_UPDATED":
        return <UserCog />;

      case "CUSTOMER_DEACTIVATED":
        return <UserX />;

      case "CUSTOMER_REACTIVATED":
        return <UserCheck />;

      case "PRODUCT_CREATED":
        return <PackagePlus />;

      case "PRODUCT_UPDATED":
        return <Package />;

      case "PRODUCT_DEACTIVATED":
        return <PackageMinus />;

      case "PRODUCT_REACTIVATED":
        return <Package />;

      case "STOCK_INCREASED":
        return <PackagePlus />;

      case "STOCK_DECREASED":
        return <PackageMinus />;

      case "STOCK_RETURNED":
        return <PackagePlus />;

      case "STOCK_ADJUSTED":
        return <SlidersHorizontal />;

      case "SALES_ORDER_CREATED":
        return <ShoppingCart />;

      case "SALES_ORDER_UPDATED":
        return <ShoppingCart />;

      case "SALES_ORDER_CONFIRMED":
        return <CheckCircle />;

      case "SALES_ORDER_DELIVERED":
        return <Truck />;

      case "SALES_ORDER_COMPLETED":
        return <CheckCircle />;

      case "SALES_ORDER_CANCELLED":
        return <XCircle />;

      case "INVOICE_CREATED":
        return <FileText />;

      case "INVOICE_ISSUED":
        return <FileCheck />;

      case "INVOICE_CANCELLED":
        return <FileX />;

      case "PAYMENT_RECEIVED":
        return <CreditCard />;

      default:
        return <Activity />;
    }
  };


  // =======================================================
  // TITLE
  // =======================================================

  const getTitle = (
    action
  ) => {

    if (!action) {
      return "Activity";
    }

    return action
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, char =>
        char.toUpperCase()
      );
  };


  // =======================================================
  // TIME
  // =======================================================

  const formatDate = (
    value
  ) => {

    if (!value) {
      return "";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return date.toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  };


  // =======================================================
  // CATEGORY LABEL
  // =======================================================

  const getCategoryLabel = (
    category
  ) => {

    switch (category) {

      case "CUSTOMER":
        return "Customers";

      case "PRODUCT":
        return "Products";

      case "INVENTORY":
        return "Inventory";

      case "SALES_ORDER":
        return "Sales Orders";

      case "INVOICE":
        return "Invoices";

      case "PAYMENT":
        return "Payments";

      default:
        return "Other";
    }
  };


  // =======================================================
  // RENDER
  // =======================================================

  return (

    <div className="owner-activity-page">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="activity-header">

        <div>

          <div className="activity-title-row">

            <div className="activity-title-icon">
              <Activity size={24} />
            </div>

            <div>

              <h1>
                Activity
              </h1>

              <p>
                Track everything happening
                in your business
              </p>

            </div>

          </div>

        </div>


        <button
          className="activity-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >

          <RefreshCw
            size={18}
            className={
              refreshing
                ? "activity-spin"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}

        </button>

      </div>


      {/* ================================================= */}
      {/* SUMMARY */}
      {/* ================================================= */}

      <div className="activity-summary">

        <div className="activity-summary-card">

          <div className="summary-icon">
            <Activity size={20} />
          </div>

          <div>

            <span>
              Total Activity
            </span>

            <strong>
              {activities.length}
            </strong>

          </div>

        </div>


        <div className="activity-summary-card">

          <div className="summary-icon">
            <UserPlus size={20} />
          </div>

          <div>

            <span>
              Customers
            </span>

            <strong>
              {
                activities.filter(
                  a =>
                    getCategory(
                      a.action
                    ) === "CUSTOMER"
                ).length
              }
            </strong>

          </div>

        </div>


        <div className="activity-summary-card">

          <div className="summary-icon">
            <Package size={20} />
          </div>

          <div>

            <span>
              Inventory
            </span>

            <strong>
              {
                activities.filter(
                  a =>
                    getCategory(
                      a.action
                    ) === "INVENTORY"
                ).length
              }
            </strong>

          </div>

        </div>


        <div className="activity-summary-card">

          <div className="summary-icon">
            <CreditCard size={20} />
          </div>

          <div>

            <span>
              Payments
            </span>

            <strong>
              {
                activities.filter(
                  a =>
                    getCategory(
                      a.action
                    ) === "PAYMENT"
                ).length
              }
            </strong>

          </div>

        </div>

      </div>


      {/* ================================================= */}
      {/* FILTER BAR */}
      {/* ================================================= */}

      <div className="activity-toolbar">

        <div className="activity-search">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search activity..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
          />

        </div>


        <div className="activity-filters">

          {[
            "ALL",
            "CUSTOMER",
            "PRODUCT",
            "INVENTORY",
            "SALES_ORDER",
            "INVOICE",
            "PAYMENT"
          ].map(
            (item) => (

              <button
                key={item}
                className={
                  filter === item
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter(item)
                }
              >

                {
                  item === "ALL"
                    ? "All"
                    : getCategoryLabel(
                        item
                      )
                }

              </button>

            )
          )}

        </div>

      </div>


      {/* ================================================= */}
      {/* ERROR */}
      {/* ================================================= */}

      {error && (

        <div className="activity-error">

          {error}

          <button
            onClick={loadActivities}
          >
            Try Again
          </button>

        </div>

      )}


      {/* ================================================= */}
      {/* LOADING */}
      {/* ================================================= */}

      {loading ? (

        <div className="activity-loading">

          <div className="activity-loader"></div>

          <p>
            Loading activity...
          </p>

        </div>

      ) : (

        /* ================================================= */
        /* ACTIVITY LIST */
        /* ================================================= */

        <div className="activity-list">

          {filteredActivities.length === 0 ? (

            <div className="activity-empty">

              <div className="empty-icon">
                <Activity size={28} />
              </div>

              <h3>
                No activity found
              </h3>

              <p>
                There are no activities
                matching your current filters.
              </p>

            </div>

          ) : (

            filteredActivities.map(
              (activity, index) => {

                const category =
                  getCategory(
                    activity.action
                  );

                return (

                  <div
                    className="activity-item"
                    key={
                      activity.id ||
                      index
                    }
                  >

                    <div
                      className={
                        `activity-icon activity-${category.toLowerCase()}`
                      }
                    >

                      {
                        getActivityIcon(
                          activity.action
                        )
                      }

                    </div>


                    <div className="activity-content">

                      <div className="activity-item-top">

                        <div>

                          <h3>
                            {
                              getTitle(
                                activity.action
                              )
                            }
                          </h3>

                          <span className="activity-category">

                            {
                              getCategoryLabel(
                                category
                              )
                            }

                          </span>

                        </div>

                        <span className="activity-time">

                          {
                            formatDate(
                              activity.createdAt
                            )
                          }

                        </span>

                      </div>


                      <p>
                        {
                          activity.description ||
                          "Activity recorded"
                        }
                      </p>


                      {
                        activity.performedBy && (

                          <span className="activity-user">

                            By{" "}
                            {
                              activity.performedBy
                            }

                          </span>

                        )
                      }

                    </div>

                  </div>

                );
              }
            )

          )}

        </div>

      )}

    </div>
  );
};

export default OwnerActivity;