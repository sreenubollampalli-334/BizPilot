import axios from "axios";

const API_URL = "http://localhost:8080";

// =====================================================
// AUTH HEADERS
// =====================================================

const getHeaders = () => {

  const token =
    localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "Authentication token not found"
    );
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json"
  };
};


// =====================================================
// COMPANY ID
// =====================================================

const getCurrentCompanyId = () => {

  const storedCompanyId =
    localStorage.getItem("companyId");

  if (
    storedCompanyId &&
    Number.isInteger(
      Number(storedCompanyId)
    ) &&
    Number(storedCompanyId) > 0
  ) {

    return Number(
      storedCompanyId
    );

  }


  const storedUser =
    localStorage.getItem("user");

  if (storedUser) {

    try {

      const user =
        JSON.parse(
          storedUser
        );

      const companyId =
        user?.companyId ??
        user?.company?.id;

      if (
        companyId &&
        Number.isInteger(
          Number(companyId)
        ) &&
        Number(companyId) > 0
      ) {

        localStorage.setItem(
          "companyId",
          String(companyId)
        );

        return Number(
          companyId
        );

      }

    } catch (error) {

      console.error(
        "Unable to read user:",
        error
      );

    }

  }

  return null;
};


const requireCompanyId = (
  companyId
) => {

  const id =
    companyId ??
    getCurrentCompanyId();

  if (
    !id ||
    !Number.isInteger(
      Number(id)
    ) ||
    Number(id) <= 0
  ) {

    throw new Error(
      "Company information not found. Please login again."
    );

  }

  return Number(id);
};


// =====================================================
// PRODUCTS
// =====================================================

// GET ALL PRODUCTS

export const getCompanyProducts =
  async (
    companyId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/products`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// GET SINGLE PRODUCT

export const getProduct =
  async (
    companyId,
    productId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/products/${productId}`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// CREATE PRODUCT

export const createProduct =
  async (
    companyId,
    productData
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.post(
        `${API_URL}/api/companies/${id}/products`,
        productData,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// UPDATE PRODUCT

export const updateProduct =
  async (
    companyId,
    productId,
    productData
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.put(
        `${API_URL}/api/companies/${id}/products/${productId}`,
        productData,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// DEACTIVATE PRODUCT

export const deactivateProduct =
  async (
    companyId,
    productId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.patch(
        `${API_URL}/api/companies/${id}/products/${productId}/deactivate`,
        {},
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// REACTIVATE PRODUCT

export const reactivateProduct =
  async (
    companyId,
    productId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.patch(
        `${API_URL}/api/companies/${id}/products/${productId}/reactivate`,
        {},
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// =====================================================
// CATEGORIES
// =====================================================

// GET ALL CATEGORIES

export const getCompanyCategories =
  async (
    companyId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/categories`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// CREATE CATEGORY

export const createCategory =
  async (
    companyId,
    categoryData
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.post(
        `${API_URL}/api/companies/${id}/categories`,
        categoryData,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// GET SINGLE CATEGORY

export const getCategory =
  async (
    companyId,
    categoryId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/categories/${categoryId}`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// UPDATE CATEGORY

export const updateCategory =
  async (
    companyId,
    categoryId,
    categoryData
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.put(
        `${API_URL}/api/companies/${id}/categories/${categoryId}`,
        categoryData,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// DEACTIVATE CATEGORY

export const deactivateCategory =
  async (
    companyId,
    categoryId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.patch(
        `${API_URL}/api/companies/${id}/categories/${categoryId}/deactivate`,
        {},
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// REACTIVATE CATEGORY

export const reactivateCategory =
  async (
    companyId,
    categoryId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.patch(
        `${API_URL}/api/companies/${id}/categories/${categoryId}/reactivate`,
        {},
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// =====================================================
// INVENTORY
// =====================================================

// GET INVENTORY

export const getProductInventory =
  async (
    companyId,
    productId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/inventory/products/${productId}`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// ADJUST STOCK

export const adjustProductStock =
  async (
    companyId,
    productId,
    adjustedStock,
    reason
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.post(
        `${API_URL}/api/companies/${id}/inventory/products/${productId}/adjust`,
        {
          adjustedStock:
            Number(
              adjustedStock
            ),
          reason
        },
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// INCREASE STOCK

export const increaseProductStock =
  async (
    companyId,
    productId,
    quantity,
    reason,
    reference = ""
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.post(
        `${API_URL}/api/companies/${id}/inventory/products/${productId}/increase`,
        {
          quantity:
            Number(
              quantity
            ),
          reason,
          reference
        },
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// DECREASE STOCK

export const decreaseProductStock =
  async (
    companyId,
    productId,
    quantity,
    reason,
    reference = ""
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.post(
        `${API_URL}/api/companies/${id}/inventory/products/${productId}/decrease`,
        {
          quantity:
            Number(
              quantity
            ),
          reason,
          reference
        },
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// MOVEMENT HISTORY

export const getStockMovements =
  async (
    companyId,
    productId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/inventory/products/${productId}/movements`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };


// LOW STOCK PRODUCTS

export const getLowStockProducts =
  async (
    companyId
  ) => {

    const id =
      requireCompanyId(
        companyId
      );

    const response =
      await axios.get(
        `${API_URL}/api/companies/${id}/inventory/low-stock`,
        {
          headers:
            getHeaders()
        }
      );

    return response.data;
  };