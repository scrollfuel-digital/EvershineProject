// src/services/orderService.js
// Centralized service for Customer & Admin Order APIs with TTL caching and deduplication.
import axios from "axios";
import { API_BASE_URL, getStoredToken } from "./authService";
import {
  fetchWithCache,
  getCachedValue,
  invalidateCachedPrefix,
  setCachedValue,
} from "../lib/cache";

export const ORDERS_API_URL = `${API_BASE_URL}/api/orders`;

const MY_ORDERS_PREFIX = "my_orders_page_";
const ADMIN_ORDERS_PREFIX = "admin_orders_page_";

function myOrdersKey(page = 0) {
  return `${MY_ORDERS_PREFIX}${page}`;
}

function adminOrdersKey(page = 0) {
  return `${ADMIN_ORDERS_PREFIX}${page}`;
}

export function getCachedMyOrdersPage(page = 0) {
  return getCachedValue(myOrdersKey(page));
}

export function getCachedAdminOrdersPage(page = 0) {
  return getCachedValue(adminOrdersKey(page));
}

export function invalidateOrdersCache() {
  invalidateCachedPrefix(MY_ORDERS_PREFIX);
  invalidateCachedPrefix(ADMIN_ORDERS_PREFIX);
}

/**
 * Build an O(1) lookup Map from a list of products (active or light products).
 * @param {Array} products
 * @returns {Map<string, Object>}
 */
export function buildProductLookupMap(products = []) {
  const map = new Map();
  if (!Array.isArray(products)) return map;
  for (const p of products) {
    const id = p?.id || p?._id;
    if (id) map.set(String(id), p);
  }
  return map;
}

/**
 * Match an order's productIds against the product lookup Map.
 * @param {string[]} productIds
 * @param {Map<string, Object>} productMap
 * @returns {Array<{ id: string, title: string, slug: string, imageUrl: string, matched: boolean }>}
 */
export function getMatchedProductsByIds(productIds = [], productMap) {
  if (!Array.isArray(productIds) || productIds.length === 0) return [];
  return productIds.map((rawId) => {
    const id = String(rawId || "");
    const p = productMap?.get(id);
    if (!p) {
      return { id, title: `Product (${id.slice(0, 8)}...)`, slug: "", imageUrl: "", matched: false };
    }
    return {
      id,
      title: p.title || p.productName || p.name || "Product",
      slug: p.slug || "",
      imageUrl: p.imageUrl || p.image || (Array.isArray(p.images) ? p.images[0] : "") || "",
      matched: true,
    };
  });
}

export function removeOrderFromAdminCache(currentPage = 0, updatedPageData = null) {
  if (updatedPageData) {
    setCachedValue(adminOrdersKey(currentPage), updatedPageData);
  }
  invalidateCachedPrefix(MY_ORDERS_PREFIX);
}

export function formatOrderDate(dateStr) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizePagedOrders(data, page) {
  const content = Array.isArray(data)
    ? data
    : Array.isArray(data?.content)
      ? data.content
      : [];
  return {
    content,
    page: data?.page ?? page,
    size: data?.size ?? 10,
    numberOfElements: data?.numberOfElements ?? content.length,
    totalElements: data?.totalElements ?? content.length,
    totalPages: Math.max(1, data?.totalPages ?? 1),
    first: Boolean(data?.first ?? page === 0),
    last: Boolean(data?.last ?? true),
    hasNext: Boolean(data?.hasNext),
    hasPrevious: Boolean(data?.hasPrevious),
  };
}

/**
 * Place a new order for selected cart items (POST /api/orders).
 * @param {Array} orderItems
 * @returns {Promise<{ orderId: string, customerName: string, phone: string, productIds: string[], createdAt: string }>}
 */
export async function createOrder(orderItems) {
  const token = getStoredToken();
  if (!token) {
    const err = new Error("Please sign in to place an order.");
    err.response = { status: 401, data: { message: "Please sign in to place an order." } };
    throw err;
  }

  const payload = (Array.isArray(orderItems) ? orderItems : []).map((item) => ({
    productId: String(item.productId || "").trim(),
    productSlug: String(item.productSlug || "").trim(),
    productName: String(item.productName || "").trim(),
    selectedAttributes: Array.isArray(item.selectedAttributes)
      ? item.selectedAttributes.map((attr) => ({
          label: String(attr.label || "").trim(),
          unit: String(attr.unit || "").trim(),
          value: String(attr.value || "").trim(),
        }))
      : [],
    quantity: Math.max(1, Number(item.quantity) || 1),
  }));

  const { data } = await axios.post(ORDERS_API_URL, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "*/*",
    },
    timeout: 15000,
  });

  invalidateOrdersCache();
  return data;
}

/**
 * Fetch paginated orders for the logged-in user (GET /api/orders/my-orders?page=0).
 */
export async function fetchMyOrders({ page = 0, force = false } = {}) {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Please sign in to view your orders.");
  }

  return fetchWithCache(
    myOrdersKey(page),
    async () => {
      const { data } = await axios.get(`${ORDERS_API_URL}/my-orders`, {
        params: { page },
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "*/*",
        },
        timeout: 15000,
      });
      return normalizePagedOrders(data, page);
    },
    { force }
  );
}

/**
 * Admin: Fetch paginated orders across all customers (GET /api/orders/admin/all?page=0).
 */
export async function fetchAdminOrders({ page = 0, force = false } = {}) {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Admin authentication required.");
  }

  return fetchWithCache(
    adminOrdersKey(page),
    async () => {
      const { data } = await axios.get(`${ORDERS_API_URL}/admin/all`, {
        params: { page },
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "*/*",
        },
        timeout: 15000,
      });
      return normalizePagedOrders(data, page);
    },
    { force }
  );
}

/**
 * Admin: Delete an order by ID (DELETE /api/orders/admin/{id}).
 */
export async function deleteAdminOrder(orderId) {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Admin authentication required.");
  }
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const { data } = await axios.delete(`${ORDERS_API_URL}/admin/${encodeURIComponent(orderId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "*/*",
    },
    timeout: 15000,
  });

  return data;
}
