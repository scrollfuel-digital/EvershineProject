// src/services/userService.js
import axios from "axios";
import { API_BASE_URL, getCachedUserInfo, setCachedUserInfo } from "./authService";
import { fetchWithCache, getCachedValue, invalidateCachedPrefix } from "../lib/cache";

const USER_BASE_URL = `${API_BASE_URL}/api/user`;

function usersPageKey(page = 0, size = 10, sortBy = "name", ascending = true) {
  return `users_page_${page}_${size}_${sortBy}_${ascending}`;
}

export function getCachedAvailableUsers(
  page = 0,
  size = 10,
  sortBy = "name",
  ascending = true
) {
  return getCachedValue(usersPageKey(page, size, sortBy, ascending));
}

export function invalidateUsersCache() {
  invalidateCachedPrefix("users_page_");
}

/**
 * Admin: Fetch paginated available users (GET /api/user/available-users)
 */
export async function fetchAvailableUsers({
  page = 0,
  size = 10,
  sortBy = "name",
  ascending = true,
  force = false,
} = {}) {
  const cacheKey = usersPageKey(page, size, sortBy, ascending);
  return fetchWithCache(
    cacheKey,
    async () => {
      const { data } = await axios.get(`${USER_BASE_URL}/available-users`, {
        params: { page, size, sortBy, ascending },
        headers: { accept: "*/*" },
      });

      return {
        content: Array.isArray(data?.content) ? data.content : [],
        page: data?.page ?? page,
        size: data?.size ?? size,
        numberOfElements: data?.numberOfElements ?? (Array.isArray(data?.content) ? data.content.length : 0),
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
 * Authenticated User: Update own profile (PUT /api/user/update)
 * @param {{ name: string, address: string, phoneNum: string }} payload
 */
export async function updateCurrentUserProfile({ name, address, phoneNum }) {
  const trimmed = {
    name: String(name || "").trim(),
    address: String(address || "").trim(),
    phoneNum: String(phoneNum || "").trim(),
  };
  const { data } = await axios.put(`${USER_BASE_URL}/update`, trimmed, {
    headers: { accept: "*/*", "Content-Type": "application/json" },
  });
  invalidateUsersCache();
  setCachedUserInfo({
    ...(getCachedUserInfo() || {}),
    name: trimmed.name,
    address: trimmed.address,
    phoneNo: trimmed.phoneNum,
  });
  return data;
}

/**
 * Authenticated User: Delete own account (DELETE /api/user/delete)
 */
export async function deleteCurrentUserAccount() {
  const { data } = await axios.delete(`${USER_BASE_URL}/delete`, {
    headers: { accept: "*/*" },
  });
  invalidateUsersCache();
  return data;
}
