// src/services/productService.js
// Centralized service for fetching, creating, and managing products via the backend API.
import axios from "axios";
import {
  fetchWithCache,
  getCachedValue,
  invalidateCachedPrefix,
  invalidateCachedValue,
} from "../lib/cache";

export const PRODUCTS_API_URL = "https://evershine-backend-1.onrender.com/api/products";
export const LIGHT_PRODUCTS_API_URL = "https://evershine-backend-1.onrender.com/api/products/all-light-products";
export const ACTIVE_PRODUCTS_API_URL = "https://evershine-backend-1.onrender.com/api/products/status/active";

const ACTIVE_PRODUCTS_KEY = "products_active";
const LIGHT_PRODUCTS_KEY = "products_light";
const ALL_PRODUCTS_KEY = "products_all";

function invalidateAllProductCaches() {
  invalidateCachedValue(ACTIVE_PRODUCTS_KEY);
  invalidateCachedValue(LIGHT_PRODUCTS_KEY);
  invalidateCachedValue(ALL_PRODUCTS_KEY);
  invalidateCachedPrefix("product_id_");
  invalidateCachedPrefix("product_slug_");
}

/**
 * Fetch all active products for the public product catalogue.
 * GET https://evershine-backend-1.onrender.com/api/products/status/active
 * @param {boolean} forceRefresh - If true, re-fetches from backend.
 * @returns {Promise<Array>}
 */
export async function fetchActiveProducts(forceRefresh = false) {
  try {
    return await fetchWithCache(
      ACTIVE_PRODUCTS_KEY,
      async () => {
        const response = await axios.get(ACTIVE_PRODUCTS_API_URL, {
          headers: { Accept: "application/json" },
          timeout: 10000,
        });
        return Array.isArray(response.data) ? response.data : [];
      },
      { force: forceRefresh }
    );
  } catch (err) {
    console.warn("Active products API error:", err.message);
    return getCachedValue(ACTIVE_PRODUCTS_KEY) || [];
  }
}

/**
 * Fetch all light products for catalogue listings.
 * @param {boolean} forceRefresh - If true, re-fetches from backend.
 * @returns {Promise<Array>}
 */
export async function fetchLightProducts(forceRefresh = false) {
  try {
    return await fetchWithCache(
      LIGHT_PRODUCTS_KEY,
      async () => {
        const response = await axios.get(LIGHT_PRODUCTS_API_URL, {
          headers: { Accept: "application/json" },
        });
        return Array.isArray(response.data) ? response.data : [];
      },
      { force: forceRefresh }
    );
  } catch (err) {
    console.warn("Light products API error:", err.message);
    return getCachedValue(LIGHT_PRODUCTS_KEY) || [];
  }
}

/**
 * Fetch products from the backend API with persistent TTL caching.
 * @param {boolean} forceRefresh - If true, re-fetches from backend.
 * @returns {Promise<Array>} List of products.
 */
export async function fetchProducts(forceRefresh = false) {
  try {
    return await fetchWithCache(
      ALL_PRODUCTS_KEY,
      async () => {
        const response = await axios.get(PRODUCTS_API_URL, {
          headers: { Accept: "application/json" },
        });
        return Array.isArray(response.data) ? response.data : [];
      },
      { force: forceRefresh }
    );
  } catch (err) {
    console.warn("Products API fetch error:", err.message);
    return getCachedValue(ALL_PRODUCTS_KEY) || [];
  }
}

/**
 * Fetch a single product by ID (cached).
 * @param {string} id - Product UUID.
 * @param {boolean} [forceRefresh=false]
 * @returns {Promise<Object>}
 */
export async function getProductById(id, forceRefresh = false) {
  if (!id) throw new Error("Product ID is required.");
  return fetchWithCache(
    `product_id_${id}`,
    async () => {
      const response = await axios.get(`${PRODUCTS_API_URL}/${id}`, {
        headers: { Accept: "application/json" },
      });
      return response.data;
    },
    { force: forceRefresh }
  );
}

/**
 * Create a new product using the ProductRequestDto schema.
 * @param {Object} productDto - The validated ProductRequestDto.
 * @returns {Promise<Object>} Created product data from backend.
 */
export async function createProduct(productDto) {
  const response = await axios.post(PRODUCTS_API_URL, productDto, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  invalidateAllProductCaches();
  return response.data;
}

/**
 * Update an existing product by ID.
 * PUT https://evershine-backend-1.onrender.com/api/products/update/{id}
 * @param {string} id - Product UUID.
 * @param {Object} productDto - Product payload.
 * @returns {Promise<Object>} Updated product data from backend.
 */
export async function updateProduct(id, productDto) {
  const response = await axios.put(`${PRODUCTS_API_URL}/update/${id}`, productDto, {
    headers: {
      "Content-Type": "application/json",
      Accept: "*/*",
    },
  });

  invalidateAllProductCaches();
  return response.data;
}

/**
 * Fetch a single product by slug from the backend API (cached).
 * GET https://evershine-backend-1.onrender.com/api/products/slug/{slug}
 * @param {string} slug - Product slug.
 * @param {AbortSignal} [signal] - Optional abort signal.
 * @returns {Promise<Object>}
 */
export async function fetchProductBySlug(slug) {
  if (!slug) throw new Error("Product slug is required.");

  const cacheKey = `product_slug_${slug}`;
  const cached = getCachedValue(cacheKey);
  if (cached) return cached;

  return fetchWithCache(cacheKey, async () => {
    const response = await fetch(
      `https://evershine-backend-1.onrender.com/api/products/slug/${encodeURIComponent(slug)}`,
      {
        headers: { Accept: "*/*" },
      }
    );

    if (response.ok) {
      return response.json();
    }

    if (response.status === 404) {
      throw new Error("Product not found.");
    }

    throw new Error("Unable to load product. Please try again.");
  });
}
