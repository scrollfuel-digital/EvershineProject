// src/services/blogService.js
import axios from "axios";
import { API_BASE_URL } from "./authService";
import {
  fetchWithCache,
  getCachedValue,
  invalidateCachedPrefix,
  invalidateCachedValue,
  setCachedValue,
} from "../lib/cache";

const BLOGS_BASE_URL = `${API_BASE_URL}/api/blogs`;

export function formatBlogDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function pageKey(pageNo = 0, size = 6, sortBy = "createdAt", sortDir = "desc") {
  return `blogs_page_${pageNo}_${size}_${sortBy}_${sortDir}`;
}

function slugKey(slug) {
  return `blogs_slug_${slug}`;
}

function searchKey(keyword = "") {
  return `blogs_search_${keyword.trim().toLowerCase()}`;
}

export function getCachedBlogsPage(pageNo = 0, size = 6, sortBy = "createdAt", sortDir = "desc") {
  return getCachedValue(pageKey(pageNo, size, sortBy, sortDir));
}

export function getCachedBlogBySlug(slug) {
  return slug ? getCachedValue(slugKey(slug)) : null;
}

export function getCachedBlogSearch(keyword = "") {
  const trimmed = keyword.trim();
  return trimmed ? getCachedValue(searchKey(trimmed)) : null;
}

export function invalidateBlogsCache(slug = null) {
  invalidateCachedPrefix("blogs_page_");
  invalidateCachedPrefix("blogs_search_");
  if (slug) {
    invalidateCachedValue(slugKey(slug));
  }
}

/**
 * Fetch paginated light blog list (GET /api/blogs)
 */
export async function fetchBlogsPage({
  pageNo = 0,
  size = 6,
  sortBy = "createdAt",
  sortDir = "desc",
  force = false,
} = {}) {
  const cacheKey = pageKey(pageNo, size, sortBy, sortDir);
  return fetchWithCache(
    cacheKey,
    async () => {
      const { data } = await axios.get(BLOGS_BASE_URL, {
        params: { pageNo, size, sortBy, sortDir },
        headers: { accept: "*/*" },
      });

      return {
        content: Array.isArray(data?.content) ? data.content : [],
        page: data?.page ?? pageNo,
        size: data?.size ?? size,
        totalElements: data?.totalElements ?? (Array.isArray(data?.content) ? data.content.length : 0),
        totalPages: Math.max(1, data?.totalPages ?? 1),
        first: Boolean(data?.first),
        last: Boolean(data?.last),
        hasNext: Boolean(data?.hasNext),
        hasPrevious: Boolean(data?.hasPrevious),
      };
    },
    { force }
  );
}

/**
 * Fetch full blog details by slug (GET /api/blogs/{slug})
 */
export async function fetchBlogBySlug(slug, force = false) {
  if (!slug) throw new Error("Blog slug is required.");
  const data = await fetchWithCache(
    slugKey(slug),
    async () => {
      const res = await axios.get(`${BLOGS_BASE_URL}/${encodeURIComponent(slug)}`, {
        headers: { accept: "*/*" },
      });
      return res.data;
    },
    { force }
  );

  if (data?.slug && data.slug !== slug) {
    setCachedValue(slugKey(data.slug), data);
  }
  return data;
}

/**
 * Search blogs by keyword (GET /api/blogs/search?keyword=...)
 */
export async function searchBlogsByKeyword(keyword = "", force = false) {
  const trimmed = keyword.trim();
  if (!trimmed) return [];
  return fetchWithCache(
    searchKey(trimmed),
    async () => {
      const { data } = await axios.get(`${BLOGS_BASE_URL}/search`, {
        params: { keyword: trimmed },
        headers: { accept: "*/*" },
      });
      return Array.isArray(data) ? data : [];
    },
    { force }
  );
}

/**
 * Create a new blog post (POST /api/blogs)
 */
export async function createBlog(payload) {
  const { data } = await axios.post(BLOGS_BASE_URL, payload, {
    headers: { accept: "*/*", "Content-Type": "application/json" },
  });
  invalidateBlogsCache();
  if (data?.slug) {
    setCachedValue(slugKey(data.slug), data);
  }
  return data;
}

/**
 * Update an existing blog post by id (PUT /api/blogs/{id})
 */
export async function updateBlog(id, payload, oldSlug = null) {
  const { data } = await axios.put(`${BLOGS_BASE_URL}/${id}`, payload, {
    headers: { accept: "*/*", "Content-Type": "application/json" },
  });
  invalidateBlogsCache(oldSlug);
  if (data?.slug) {
    setCachedValue(slugKey(data.slug), data);
  }
  return data;
}

/**
 * Delete a blog post by id (DELETE /api/blogs/{id})
 */
export async function deleteBlog(id, slug = null) {
  const { data } = await axios.delete(`${BLOGS_BASE_URL}/${id}`, {
    headers: { accept: "*/*" },
  });
  invalidateBlogsCache(slug);
  return data;
}
